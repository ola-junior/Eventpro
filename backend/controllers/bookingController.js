import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import Ticket from '../models/Ticket.js';
import Payment from '../models/Payment.js';
import Notification from '../models/Notification.js';
import ApiError from '../utils/ApiError.js';
import QRCode from 'qrcode';
import crypto from 'crypto';

// @desc    Create booking
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res, next) => {
  try {
    const { eventId, tickets, attendees, specialRequests } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      return next(ApiError.notFound('Event not found'));
    }

    if (event.status !== 'published') {
      return next(ApiError.badRequest('Event is not available for booking'));
    }

    // Validate and calculate ticket prices
    let totalAmount = 0;
    const ticketDetails = [];

    for (const ticketReq of tickets) {
      const tier = event.ticketTiers.find((t) => t.name === ticketReq.tier);
      if (!tier) {
        return next(ApiError.badRequest(`Ticket tier '${ticketReq.tier}' not found`));
      }

      const available = tier.quantity - tier.sold;
      if (ticketReq.quantity > available) {
        return next(
          ApiError.badRequest(
            `Only ${available} tickets available for ${tier.name} tier`
          )
        );
      }

      const subtotal = tier.price * ticketReq.quantity;
      totalAmount += subtotal;

      ticketDetails.push({
        tier: ticketReq.tier,
        quantity: ticketReq.quantity,
        pricePerTicket: tier.price,
        subtotal,
      });
    }

    const serviceFee = Math.round(totalAmount * 0.05 * 100) / 100; // 5% service fee
    const tax = Math.round(totalAmount * 0.08 * 100) / 100; // 8% tax
    const finalAmount = totalAmount + serviceFee + tax;

    // Create booking
    const booking = await Booking.create({
      user: req.user._id,
      event: eventId,
      tickets: ticketDetails,
      totalAmount,
      serviceFee,
      tax,
      finalAmount,
      attendees,
      specialRequests,
      paymentMethod: event.isFree ? 'free' : 'stripe',
      status: event.isFree ? 'confirmed' : 'pending',
      paymentStatus: event.isFree ? 'paid' : 'pending',
    });

    // Update ticket counts on event
    for (const ticketReq of tickets) {
      const tier = event.ticketTiers.find((t) => t.name === ticketReq.tier);
      tier.sold += ticketReq.quantity;
    }
    event.currentAttendees += tickets.reduce((sum, t) => sum + t.quantity, 0);
    await event.save();

    // Generate tickets if free event
    if (event.isFree) {
      await generateTickets(booking, event, req.user);
    }

    // Create notification
    await Notification.create({
      recipient: event.organizer,
      sender: req.user._id,
      type: 'new_booking_request',
      title: 'New Booking',
      message: `${req.user.firstName} ${req.user.lastName} booked tickets for "${event.title}"`,
      data: { eventId: event._id, bookingId: booking._id },
    });

    res.status(201).json({
      success: true,
      message: event.isFree
        ? 'Booking confirmed!'
        : 'Booking created. Please complete payment.',
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

// Helper: Generate tickets for a booking
async function generateTickets(booking, event, user) {
  const tickets = [];

  for (const ticketDetail of booking.tickets) {
    for (let i = 0; i < ticketDetail.quantity; i++) {
      const qrData = crypto.randomBytes(32).toString('hex');
      const qrCode = await QRCode.toDataURL(qrData);

      const attendee = booking.attendees?.[tickets.length] || {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      };

      const ticket = await Ticket.create({
        booking: booking._id,
        event: event._id,
        user: user._id,
        tier: ticketDetail.tier,
        price: ticketDetail.pricePerTicket,
        attendeeName: `${attendee.firstName} ${attendee.lastName}`,
        attendeeEmail: attendee.email || user.email,
        qrCode,
        qrData,
      });

      tickets.push(ticket);
    }
  }

  return tickets;
}

// @desc    Get user bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
export const getMyBookings = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { user: req.user._id };

    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('event', 'title slug coverImage startDate endDate venue')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Booking.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        bookings,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get booking by ID
// @route   GET /api/bookings/:id
// @access  Private
export const getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('event', 'title slug coverImage startDate endDate venue organizer')
      .populate('user', 'firstName lastName email');

    if (!booking) {
      return next(ApiError.notFound('Booking not found'));
    }

    // Check authorization
    if (
      booking.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      // Check if user is the event organizer
      const event = await Event.findById(booking.event._id || booking.event);
      if (!event || event.organizer.toString() !== req.user._id.toString()) {
        return next(ApiError.forbidden('Not authorized'));
      }
    }

    res.json({
      success: true,
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return next(ApiError.notFound('Booking not found'));
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(ApiError.forbidden('Not authorized'));
    }

    if (['cancelled', 'refunded'].includes(booking.status)) {
      return next(ApiError.badRequest('Booking is already cancelled'));
    }

    booking.status = 'cancelled';
    booking.cancellationReason = req.body.reason || 'User requested cancellation';
    booking.cancelledAt = new Date();

    // Update event ticket counts
    const event = await Event.findById(booking.event);
    if (event) {
      for (const ticketDetail of booking.tickets) {
        const tier = event.ticketTiers.find((t) => t.name === ticketDetail.tier);
        if (tier) {
          tier.sold = Math.max(0, tier.sold - ticketDetail.quantity);
        }
      }
      event.currentAttendees = Math.max(
        0,
        event.currentAttendees -
          booking.tickets.reduce((sum, t) => sum + t.quantity, 0)
      );
      await event.save();
    }

    // Cancel tickets
    await Ticket.updateMany(
      { booking: booking._id },
      { status: 'cancelled' }
    );

    await booking.save();

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bookings for an event (planner)
// @route   GET /api/bookings/event/:eventId
// @access  Private (Planner, Admin)
export const getEventBookings = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return next(ApiError.notFound('Event not found'));
    }

    if (
      event.organizer.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(ApiError.forbidden('Not authorized'));
    }

    const { page = 1, limit = 20, status } = req.query;
    const query = { event: req.params.eventId };
    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('user', 'firstName lastName email phone')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Booking.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        bookings,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Validate ticket (check-in)
// @route   POST /api/bookings/validate-ticket
// @access  Private (Planner, Admin)
export const validateTicket = async (req, res, next) => {
  try {
    const { qrData, ticketNumber } = req.body;

    const query = qrData ? { qrData } : { ticketNumber };
    const ticket = await Ticket.findOne(query)
      .populate('event', 'title organizer')
      .populate('user', 'firstName lastName');

    if (!ticket) {
      return next(ApiError.notFound('Ticket not found'));
    }

    // Verify the user is the event organizer or admin
    if (
      ticket.event.organizer.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(ApiError.forbidden('Not authorized to validate this ticket'));
    }

    if (ticket.status === 'used') {
      return res.json({
        success: false,
        message: 'Ticket has already been used',
        data: { ticket, valid: false },
      });
    }

    if (ticket.status === 'cancelled') {
      return res.json({
        success: false,
        message: 'Ticket has been cancelled',
        data: { ticket, valid: false },
      });
    }

    // Mark as used
    ticket.status = 'used';
    ticket.checkedIn = true;
    ticket.checkedInAt = new Date();
    ticket.checkedInBy = req.user._id;
    await ticket.save();

    res.json({
      success: true,
      message: 'Ticket validated successfully',
      data: { ticket, valid: true },
    });
  } catch (error) {
    next(error);
  }
};
