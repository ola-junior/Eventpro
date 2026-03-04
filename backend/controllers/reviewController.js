import Review from '../models/Review.js';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import ApiError from '../utils/ApiError.js';

// @desc    Create review for event
// @route   POST /api/reviews/event/:eventId
// @access  Private
export const createEventReview = async (req, res, next) => {
  try {
    const { rating, title, comment } = req.body;
    const eventId = req.params.eventId;

    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return next(ApiError.notFound('Event not found'));
    }

    // Check if user has a confirmed booking for this event
    const booking = await Booking.findOne({
      user: req.user._id,
      event: eventId,
      status: { $in: ['confirmed', 'completed'] },
    });

    if (!booking) {
      return next(
        ApiError.badRequest('You can only review events you have attended')
      );
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({
      user: req.user._id,
      event: eventId,
    });

    if (existingReview) {
      return next(ApiError.conflict('You have already reviewed this event'));
    }

    const review = await Review.create({
      user: req.user._id,
      event: eventId,
      booking: booking._id,
      rating,
      title,
      comment,
      isVerified: true,
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: { review },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create review for vendor
// @route   POST /api/reviews/vendor/:vendorId
// @access  Private
export const createVendorReview = async (req, res, next) => {
  try {
    const { rating, title, comment } = req.body;
    const vendorId = req.params.vendorId;

    // Check if already reviewed
    const existingReview = await Review.findOne({
      user: req.user._id,
      vendor: vendorId,
    });

    if (existingReview) {
      return next(ApiError.conflict('You have already reviewed this vendor'));
    }

    const review = await Review.create({
      user: req.user._id,
      vendor: vendorId,
      rating,
      title,
      comment,
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: { review },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for event
// @route   GET /api/reviews/event/:eventId
// @access  Public
export const getEventReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [reviews, total] = await Promise.all([
      Review.find({ event: req.params.eventId, isApproved: true })
        .populate('user', 'firstName lastName avatar')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Review.countDocuments({ event: req.params.eventId, isApproved: true }),
    ]);

    res.json({
      success: true,
      data: {
        reviews,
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

// @desc    Get reviews for vendor
// @route   GET /api/reviews/vendor/:vendorId
// @access  Public
export const getVendorReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [reviews, total] = await Promise.all([
      Review.find({ vendor: req.params.vendorId, isApproved: true })
        .populate('user', 'firstName lastName avatar')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Review.countDocuments({ vendor: req.params.vendorId, isApproved: true }),
    ]);

    res.json({
      success: true,
      data: {
        reviews,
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

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private (Owner)
export const updateReview = async (req, res, next) => {
  try {
    let review = await Review.findById(req.params.id);

    if (!review) {
      return next(ApiError.notFound('Review not found'));
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return next(ApiError.forbidden('Not authorized'));
    }

    const { rating, title, comment } = req.body;
    review.rating = rating || review.rating;
    review.title = title || review.title;
    review.comment = comment || review.comment;
    await review.save();

    res.json({
      success: true,
      message: 'Review updated',
      data: { review },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private (Owner, Admin)
export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return next(ApiError.notFound('Review not found'));
    }

    if (
      review.user.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(ApiError.forbidden('Not authorized'));
    }

    await Review.findByIdAndDelete(req.params.id);

    // Recalculate ratings
    if (review.event) {
      await Review.calcAverageRating(review.event, 'event');
    }
    if (review.vendor) {
      await Review.calcAverageRating(review.vendor, 'vendor');
    }

    res.json({
      success: true,
      message: 'Review deleted',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark review as helpful
// @route   POST /api/reviews/:id/helpful
// @access  Private
export const markHelpful = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return next(ApiError.notFound('Review not found'));
    }

    const alreadyMarked = review.helpfulBy.includes(req.user._id);

    if (alreadyMarked) {
      review.helpfulBy.pull(req.user._id);
      review.helpfulCount -= 1;
    } else {
      review.helpfulBy.push(req.user._id);
      review.helpfulCount += 1;
    }

    await review.save();

    res.json({
      success: true,
      data: { helpfulCount: review.helpfulCount },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Flag review
// @route   POST /api/reviews/:id/flag
// @access  Private
export const flagReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return next(ApiError.notFound('Review not found'));
    }

    review.isFlagged = true;
    review.flagReason = req.body.reason;
    await review.save();

    res.json({
      success: true,
      message: 'Review flagged for moderation',
    });
  } catch (error) {
    next(error);
  }
};
