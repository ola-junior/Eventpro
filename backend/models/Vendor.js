import mongoose from 'mongoose';

const vendorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
    },
    businessType: {
      type: String,
      required: true,
      enum: [
        'catering',
        'photography',
        'videography',
        'decoration',
        'music_dj',
        'venue',
        'florist',
        'lighting',
        'sound',
        'transportation',
        'security',
        'entertainment',
        'planning',
        'other',
      ],
    },
    description: {
      type: String,
      maxlength: 2000,
    },
    services: [
      {
        name: String,
        description: String,
        price: Number,
        priceType: {
          type: String,
          enum: ['fixed', 'hourly', 'per_event', 'custom'],
        },
      },
    ],
    portfolio: [
      {
        url: String,
        publicId: String,
        caption: String,
        type: {
          type: String,
          enum: ['image', 'video'],
        },
      },
    ],
    coverImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    location: {
      city: String,
      state: String,
      country: String,
      serviceRadius: Number, // in km
    },
    contactInfo: {
      phone: String,
      email: String,
      website: String,
      socialMedia: {
        instagram: String,
        facebook: String,
        twitter: String,
        linkedin: String,
      },
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    totalBookings: {
      type: Number,
      default: 0,
    },
    totalEarnings: {
      type: Number,
      default: 0,
    },
    availability: {
      type: Map,
      of: Boolean, // date string -> available
    },
    minimumNotice: {
      type: Number, // days
      default: 7,
    },
    cancellationPolicy: {
      type: String,
      maxlength: 1000,
    },
    insurance: {
      hasInsurance: { type: Boolean, default: false },
      provider: String,
      policyNumber: String,
    },
    tags: [String],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
vendorSchema.index({ businessType: 1, isApproved: 1 });
vendorSchema.index({ 'location.city': 1 });
vendorSchema.index({ averageRating: -1 });
vendorSchema.index({ businessName: 'text', description: 'text' });

const Vendor = mongoose.model('Vendor', vendorSchema);
export default Vendor;
