import User from '../models/User.js';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import Vendor from '../models/Vendor.js';
import Review from '../models/Review.js';
import ApiError from '../utils/ApiError.js';

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalEvents,
      totalBookings,
      totalVendors,
      revenueData,
      recentUsers,
      recentBookings,
    ] = await Promise.all([
      User.countDocuments(),
      Event.countDocuments(),
      Booking.countDocuments(),
      Vendor.countDocuments(),
      Payment.aggregate([
        { $match: { status: 'completed', type: 'booking' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      User.find().sort('-createdAt').limit(5).select('firstName lastName email role createdAt'),
      Booking.find()
        .sort('-createdAt')
        .limit(5)
        .populate('user', 'firstName lastName')
        .populate('event', 'title'),
    ]);

    const activeUsers = await User.countDocuments({ isActive: true });
    const suspendedUsers = await User.countDocuments({ isSuspended: true });
    const publishedEvents = await Event.countDocuments({ status: 'published' });
    const pendingVendors = await Vendor.countDocuments({ isApproved: false });

    // Monthly revenue for chart
    const monthlyRevenue = await Payment.aggregate([
      { $match: { status: 'completed', type: 'booking' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          activeUsers,
          suspendedUsers,
          totalEvents,
          publishedEvents,
          totalBookings,
          totalVendors,
          pendingVendors,
          totalRevenue: revenueData[0]?.total || 0,
        },
        monthlyRevenue,
        recentUsers,
        recentBookings,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
export const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search, status } = req.query;
    const query = {};

    if (role) query.role = role;
    if (status === 'active') query.isActive = true;
    if (status === 'suspended') query.isSuspended = true;
    if (search) {
      query.$or = [
        { firstName: new RegExp(search, 'i') },
        { lastName: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [users, total] = await Promise.all([
      User.find(query)
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        users,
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

// @desc    Update user status (activate/suspend)
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
export const updateUserStatus = async (req, res, next) => {
  try {
    const { action } = req.body; // 'activate', 'suspend', 'deactivate'

    const user = await User.findById(req.params.id);
    if (!user) {
      return next(ApiError.notFound('User not found'));
    }

    if (user.role === 'admin') {
      return next(ApiError.forbidden('Cannot modify admin accounts'));
    }

    switch (action) {
      case 'activate':
        user.isActive = true;
        user.isSuspended = false;
        break;
      case 'suspend':
        user.isSuspended = true;
        break;
      case 'deactivate':
        user.isActive = false;
        break;
      default:
        return next(ApiError.badRequest('Invalid action'));
    }

    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: `User ${action}d successfully`,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all events (admin)
// @route   GET /api/admin/events
// @access  Private (Admin)
export const getAllEvents = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, category } = req.query;
    const query = {};

    if (status) query.status = status;
    if (category) query.category = category;

    const skip = (Number(page) - 1) * Number(limit);

    const [events, total] = await Promise.all([
      Event.find(query)
        .populate('organizer', 'firstName lastName email')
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

// @desc    Moderate event (approve/reject)
// @route   PUT /api/admin/events/:id/moderate
// @access  Private (Admin)
export const moderateEvent = async (req, res, next) => {
  try {
    const { action } = req.body; // 'approve', 'reject'

    const event = await Event.findById(req.params.id);
    if (!event) {
      return next(ApiError.notFound('Event not found'));
    }

    if (action === 'approve') {
      event.status = 'published';
    } else if (action === 'reject') {
      event.status = 'draft';
    } else {
      return next(ApiError.badRequest('Invalid action'));
    }

    await event.save();

    res.json({
      success: true,
      message: `Event ${action}d successfully`,
      data: { event },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve/Reject vendor
// @route   PUT /api/admin/vendors/:id/approve
// @access  Private (Admin)
export const approveVendor = async (req, res, next) => {
  try {
    const { approved } = req.body;

    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return next(ApiError.notFound('Vendor not found'));
    }

    vendor.isApproved = approved;
    await vendor.save();

    res.json({
      success: true,
      message: `Vendor ${approved ? 'approved' : 'rejected'} successfully`,
      data: { vendor },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get pending vendors
// @route   GET /api/admin/vendors/pending
// @access  Private (Admin)
export const getPendingVendors = async (req, res, next) => {
  try {
    const vendors = await Vendor.find({ isApproved: false })
      .populate('user', 'firstName lastName email')
      .sort('-createdAt')
      .lean();

    res.json({
      success: true,
      data: { vendors },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get flagged reviews
// @route   GET /api/admin/reviews/flagged
// @access  Private (Admin)
export const getFlaggedReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ isFlagged: true })
      .populate('user', 'firstName lastName')
      .populate('event', 'title')
      .populate('vendor')
      .sort('-createdAt')
      .lean();

    res.json({
      success: true,
      data: { reviews },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Moderate review
// @route   PUT /api/admin/reviews/:id/moderate
// @access  Private (Admin)
export const moderateReview = async (req, res, next) => {
  try {
    const { action } = req.body; // 'approve', 'remove'

    const review = await Review.findById(req.params.id);
    if (!review) {
      return next(ApiError.notFound('Review not found'));
    }

    if (action === 'approve') {
      review.isFlagged = false;
      review.isApproved = true;
      await review.save();
    } else if (action === 'remove') {
      await Review.findByIdAndDelete(req.params.id);
      if (review.event) await Review.calcAverageRating(review.event, 'event');
      if (review.vendor) await Review.calcAverageRating(review.vendor, 'vendor');
    }

    res.json({
      success: true,
      message: `Review ${action}d successfully`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get revenue analytics
// @route   GET /api/admin/analytics/revenue
// @access  Private (Admin)
export const getRevenueAnalytics = async (req, res, next) => {
  try {
    const { period = '12months' } = req.query;

    let startDate;
    switch (period) {
      case '7days':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30days':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '12months':
      default:
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
    }

    const revenue = await Payment.aggregate([
      {
        $match: {
          status: 'completed',
          type: 'booking',
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: period === '7days' || period === '30days' ? { $dayOfMonth: '$createdAt' } : undefined,
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
    ]);

    const topEvents = await Event.find()
      .sort('-totalRevenue')
      .limit(10)
      .select('title totalRevenue currentAttendees')
      .lean();

    res.json({
      success: true,
      data: { revenue, topEvents },
    });
  } catch (error) {
    next(error);
  }
};
