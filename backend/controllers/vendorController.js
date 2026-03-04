import Vendor from '../models/Vendor.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';

// @desc    Create vendor profile
// @route   POST /api/vendors
// @access  Private (Vendor)
export const createVendorProfile = async (req, res, next) => {
  try {
    const existingVendor = await Vendor.findOne({ user: req.user._id });
    if (existingVendor) {
      return next(ApiError.conflict('Vendor profile already exists'));
    }

    const vendor = await Vendor.create({
      ...req.body,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Vendor profile created. Pending admin approval.',
      data: { vendor },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all vendors (public)
// @route   GET /api/vendors
// @access  Public
export const getVendors = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      businessType,
      city,
      search,
      sort = '-averageRating',
      minRating,
    } = req.query;

    const query = { isApproved: true, isActive: true };

    if (businessType) query.businessType = businessType;
    if (city) query['location.city'] = new RegExp(city, 'i');
    if (minRating) query.averageRating = { $gte: Number(minRating) };
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [vendors, total] = await Promise.all([
      Vendor.find(query)
        .populate('user', 'firstName lastName avatar')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Vendor.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        vendors,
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

// @desc    Get vendor by ID
// @route   GET /api/vendors/:id
// @access  Public
export const getVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id)
      .populate('user', 'firstName lastName avatar email phone');

    if (!vendor) {
      return next(ApiError.notFound('Vendor not found'));
    }

    res.json({
      success: true,
      data: { vendor },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update vendor profile
// @route   PUT /api/vendors/:id
// @access  Private (Owner, Admin)
export const updateVendor = async (req, res, next) => {
  try {
    let vendor = await Vendor.findById(req.params.id);

    if (!vendor) {
      return next(ApiError.notFound('Vendor not found'));
    }

    if (
      vendor.user.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(ApiError.forbidden('Not authorized'));
    }

    // Don't allow changing approval status through this endpoint
    delete req.body.isApproved;

    vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Vendor profile updated',
      data: { vendor },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my vendor profile
// @route   GET /api/vendors/me
// @access  Private (Vendor)
export const getMyVendorProfile = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ user: req.user._id })
      .populate('user', 'firstName lastName avatar email phone');

    if (!vendor) {
      return next(ApiError.notFound('Vendor profile not found'));
    }

    res.json({
      success: true,
      data: { vendor },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload portfolio images
// @route   POST /api/vendors/:id/portfolio
// @access  Private (Owner)
export const uploadPortfolio = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);

    if (!vendor) {
      return next(ApiError.notFound('Vendor not found'));
    }

    if (vendor.user.toString() !== req.user._id.toString()) {
      return next(ApiError.forbidden('Not authorized'));
    }

    if (!req.files || req.files.length === 0) {
      return next(ApiError.badRequest('Please upload at least one file'));
    }

    const portfolioItems = req.files.map((file) => ({
      url: file.path,
      publicId: file.filename,
      type: file.mimetype.startsWith('video') ? 'video' : 'image',
    }));

    vendor.portfolio.push(...portfolioItems);
    await vendor.save();

    res.json({
      success: true,
      message: 'Portfolio updated',
      data: { vendor },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get vendor earnings
// @route   GET /api/vendors/me/earnings
// @access  Private (Vendor)
export const getVendorEarnings = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ user: req.user._id });

    if (!vendor) {
      return next(ApiError.notFound('Vendor profile not found'));
    }

    res.json({
      success: true,
      data: {
        totalEarnings: vendor.totalEarnings,
        totalBookings: vendor.totalBookings,
        averageRating: vendor.averageRating,
        totalReviews: vendor.totalReviews,
      },
    });
  } catch (error) {
    next(error);
  }
};
