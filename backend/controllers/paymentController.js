import Stripe from 'stripe';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import Event from '../models/Event.js';
import Ticket from '../models/Ticket.js';
import Notification from '../models/Notification.js';
import ApiError from '../utils/ApiError.js';
import QRCode from 'qrcode';
import crypto from 'crypto';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// @desc    Create checkout session
// @route   POST /api/payments/create-checkout
// @access  Private
export const createCheckoutSession = async (req, res, next) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId).populate('event', 'title coverImage');

    if (!booking) {
      return next(ApiError.notFound('Booking not found'));
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return next(ApiError.forbidden('Not authorized'));
    }

    if (booking.paymentStatus === 'paid') {
      return next(ApiError.badRequest('Booking is already paid'));
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: req.user.email,
      client_reference_id: booking._id.toString(),
      line_items: booking.tickets.map((ticket) => ({
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${booking.event.title} - ${ticket.tier} Ticket`,
            description: `${ticket.quantity}x ${ticket.tier} ticket(s)`,
          },
          unit_amount: Math.round(ticket.pricePerTicket * 100),
        },
        quantity: ticket.quantity,
      })),
      metadata: {
        bookingId: booking._id.toString(),
        userId: req.user._id.toString(),
      },
      success_url: `${process.env.CLIENT_URL}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/booking/cancel?booking_id=${booking._id}`,
    });

    booking.stripeSessionId = session.id;
    await booking.save();

    res.json({
      success: true,
      data: { sessionId: session.id, url: session.url },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Stripe webhook handler
// @route   POST /api/payments/webhook
// @access  Public (Stripe)
export const stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      await handleSuccessfulPayment(session);
      break;
    }
    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object;
      await handleFailedPayment(paymentIntent);
      break;
    }
    default:
      break;
  }

  res.json({ received: true });
};

async function handleSuccessfulPayment(session) {
  try {
    const booking = await Booking.findById(session.metadata.bookingId)
      .populate('event')
      .populate('user');

    if (!booking) return;

    booking.status = 'confirmed';
    booking.paymentStatus = 'paid';
    booking.stripePaymentIntentId = session.payment_intent;
    await booking.save();

    // Create payment record
    await Payment.create({
      user: booking.user._id,
      booking: booking._id,
      type: 'booking',
      amount: booking.finalAmount,
      status: 'completed',
      stripePaymentIntentId: session.payment_intent,
      stripeSessionId: session.id,
      paymentMethod: 'card',
      description: `Booking for ${booking.event.title}`,
    });

    // Update event revenue
    await Event.findByIdAndUpdate(booking.event._id, {
      $inc: { totalRevenue: booking.finalAmount },
    });

    // Generate tickets
    for (const ticketDetail of booking.tickets) {
      for (let i = 0; i < ticketDetail.quantity; i++) {
        const qrData = crypto.randomBytes(32).toString('hex');
        const qrCode = await QRCode.toDataURL(qrData);

        const attendee = booking.attendees?.[i] || {
          firstName: booking.user.firstName,
          lastName: booking.user.lastName,
          email: booking.user.email,
        };

        await Ticket.create({
          booking: booking._id,
          event: booking.event._id,
          user: booking.user._id,
          tier: ticketDetail.tier,
          price: ticketDetail.pricePerTicket,
          attendeeName: `${attendee.firstName} ${attendee.lastName}`,
          attendeeEmail: attendee.email || booking.user.email,
          qrCode,
          qrData,
        });
      }
    }

    // Send notification
    await Notification.create({
      recipient: booking.user._id,
      type: 'payment_received',
      title: 'Payment Confirmed',
      message: `Your payment for "${booking.event.title}" has been confirmed. Your tickets are ready!`,
      data: { eventId: booking.event._id, bookingId: booking._id },
    });
  } catch (error) {
    console.error('Error handling successful payment:', error);
  }
}

async function handleFailedPayment(paymentIntent) {
  try {
    const booking = await Booking.findOne({
      stripePaymentIntentId: paymentIntent.id,
    });

    if (booking) {
      booking.paymentStatus = 'failed';
      await booking.save();

      await Payment.create({
        user: booking.user,
        booking: booking._id,
        type: 'booking',
        amount: booking.finalAmount,
        status: 'failed',
        stripePaymentIntentId: paymentIntent.id,
        failureReason: paymentIntent.last_payment_error?.message,
      });

      await Notification.create({
        recipient: booking.user,
        type: 'payment_failed',
        title: 'Payment Failed',
        message: 'Your payment could not be processed. Please try again.',
        data: { bookingId: booking._id },
      });
    }
  } catch (error) {
    console.error('Error handling failed payment:', error);
  }
}

// @desc    Process refund
// @route   POST /api/payments/refund/:bookingId
// @access  Private (Admin, Planner)
export const processRefund = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);

    if (!booking) {
      return next(ApiError.notFound('Booking not found'));
    }

    if (booking.paymentStatus !== 'paid') {
      return next(ApiError.badRequest('Booking has not been paid'));
    }

    const { amount, reason } = req.body;
    const refundAmount = amount || booking.finalAmount;

    // Process Stripe refund
    if (booking.stripePaymentIntentId) {
      await stripe.refunds.create({
        payment_intent: booking.stripePaymentIntentId,
        amount: Math.round(refundAmount * 100),
        reason: 'requested_by_customer',
      });
    }

    booking.paymentStatus = refundAmount >= booking.finalAmount ? 'refunded' : 'partial_refund';
    booking.status = 'refunded';
    booking.refundAmount = refundAmount;
    booking.refundedAt = new Date();
    await booking.save();

    // Create refund payment record
    await Payment.create({
      user: booking.user,
      booking: booking._id,
      type: 'refund',
      amount: refundAmount,
      status: 'completed',
      refundReason: reason,
      description: `Refund for booking ${booking.bookingReference}`,
    });

    // Cancel tickets
    await Ticket.updateMany(
      { booking: booking._id },
      { status: 'cancelled' }
    );

    // Notify user
    await Notification.create({
      recipient: booking.user,
      type: 'refund_processed',
      title: 'Refund Processed',
      message: `A refund of $${refundAmount.toFixed(2)} has been processed for your booking.`,
      data: { bookingId: booking._id },
    });

    res.json({
      success: true,
      message: 'Refund processed successfully',
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment history
// @route   GET /api/payments/history
// @access  Private
export const getPaymentHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, type } = req.query;
    const query = { user: req.user._id };
    if (type) query.type = type;

    const skip = (Number(page) - 1) * Number(limit);

    const [payments, total] = await Promise.all([
      Payment.find(query)
        .populate('booking', 'bookingReference event')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Payment.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        payments,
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
