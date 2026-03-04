import Event from '../models/Event.js';
import ApiError from '../utils/ApiError.js';
import cloudinary from '../config/cloudinary.js';

// @desc    Create event
// @route   POST /api/events
// @access  Private (Planner, Admin)
export const createEvent = async (req, res, next) => {
  try {
    req.body.organizer = req.user._id;

    const event = await Event.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: { event },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all events (public)
// @route   GET /api/events
// @access  Public
export const getEvents = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      type,
      search,
      minPrice,
      maxPrice,
      startDate,
      endDate,
      city,
      sort = '-createdAt',
      featured,
    } = req.query;

    const query = { status: 'published' };

    // Filters
    if (category) query.category = category;
    if (type) query.type = type;
    if (featured === 'true') query.isFeatured = true;

    if (search) {
      query.$text = { $search: search };
    }

    if (startDate || endDate) {
      query.startDate = {};
      if (startDate) query.startDate.$gte = new Date(startDate);
      if (endDate) query.startDate.$lte = new Date(endDate);
    }

    if (city) {
      query['venue.address.city'] = new RegExp(city, 'i');
    }

    if (minPrice || maxPrice) {
      query['ticketTiers.price'] = {};
      if (minPrice) query['ticketTiers.price'].$gte = Number(minPrice);
      if (maxPrice) query['ticketTiers.price'].$lte = Number(maxPrice);
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [events, total] = await Promise.all([
      Event.find(query)
        .populate('organizer', 'firstName lastName avatar company')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Event.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        events,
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

// @desc    Get single event
// @route   GET /api/events/:slug
// @access  Public
export const getEvent = async (req, res, next) => {
  try {
    const event = await Event.findOne({ slug: req.params.slug })
      .populate('organizer', 'firstName lastName avatar company bio phone')
      .populate('vendors.vendor');

    if (!event) {
      return next(ApiError.notFound('Event not found'));
    }

    // Increment views
    event.views += 1;
    await event.save({ validateBeforeSave: false });

    res.json({
      success: true,
      data: { event },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get event by ID
// @route   GET /api/events/id/:id
// @access  Public
export const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'firstName lastName avatar company bio phone')
      .populate('vendors.vendor');

    if (!event) {
      return next(ApiError.notFound('Event not found'));
    }

    res.json({
      success: true,
      data: { event },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Owner, Admin)
export const updateEvent = async (req, res, next) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) {
      return next(ApiError.notFound('Event not found'));
    }

    // Check ownership
    if (
      event.organizer.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(ApiError.forbidden('Not authorized to update this event'));
    }

    event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Event updated successfully',
      data: { event },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Owner, Admin)
export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return next(ApiError.notFound('Event not found'));
    }

    // Check ownership
    if (
      event.organizer.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(ApiError.forbidden('Not authorized to delete this event'));
    }

    // Delete images from cloudinary
    if (event.coverImage?.publicId) {
      await cloudinary.uploader.destroy(event.coverImage.publicId);
    }
    for (const img of event.gallery) {
      if (img.publicId) {
        await cloudinary.uploader.destroy(img.publicId);
      }
    }

    await Event.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload event images
// @route   POST /api/events/:id/images
// @access  Private (Owner, Admin)
export const uploadEventImages = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return next(ApiError.notFound('Event not found'));
    }

    if (
      event.organizer.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(ApiError.forbidden('Not authorized'));
    }

    if (!req.files || req.files.length === 0) {
      return next(ApiError.badRequest('Please upload at least one image'));
    }

    const images = req.files.map((file) => ({
      url: file.path,
      publicId: file.filename,
    }));

    // Set first image as cover if no cover exists
    if (!event.coverImage?.url && images.length > 0) {
      event.coverImage = images[0];
      event.gallery.push(...images.slice(1));
    } else {
      event.gallery.push(...images);
    }

    await event.save();

    res.json({
      success: true,
      message: 'Images uploaded successfully',
      data: { event },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my events (planner)
// @route   GET /api/events/my-events
// @access  Private (Planner)
export const getMyEvents = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { organizer: req.user._id };

    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);

    const [events, total] = await Promise.all([
      Event.find(query)
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Event.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        events,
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

// @desc    Get featured events
// @route   GET /api/events/featured
// @access  Public
export const getFeaturedEvents = async (req, res, next) => {
  try {
    const events = await Event.find({
      status: 'published',
      isFeatured: true,
      startDate: { $gte: new Date() },
    })
      .populate('organizer', 'firstName lastName avatar')
      .sort('startDate')
      .limit(6)
      .lean();

    res.json({
      success: true,
      data: { events },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get event statistics
// @route   GET /api/events/:id/stats
// @access  Private (Owner, Admin)
export const getEventStats = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return next(ApiError.notFound('Event not found'));
    }

    if (
      event.organizer.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(ApiError.forbidden('Not authorized'));
    }

    const totalTickets = event.ticketTiers.reduce((sum, t) => sum + t.quantity, 0);
    const soldTickets = event.ticketTiers.reduce((sum, t) => sum + t.sold, 0);

    const stats = {
      views: event.views,
      totalTickets,
      soldTickets,
      availableTickets: totalTickets - soldTickets,
      occupancyRate: totalTickets > 0 ? ((soldTickets / totalTickets) * 100).toFixed(1) : 0,
      totalRevenue: event.totalRevenue,
      averageRating: event.averageRating,
      totalReviews: event.totalReviews,
    };

    res.json({
      success: true,
      data: { stats },
    });
  } catch (error) {
    next(error);
  }
};
