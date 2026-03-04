import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      maxlength: 2000,
    },
    images: [
      {
        url: String,
        publicId: String,
      },
    ],
    isVerified: {
      type: Boolean,
      default: false,
    },
    isApproved: {
      type: Boolean,
      default: true,
    },
    isFlagged: {
      type: Boolean,
      default: false,
    },
    flagReason: String,
    response: {
      text: String,
      respondedAt: Date,
      respondedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    },
    helpfulCount: {
      type: Number,
      default: 0,
    },
    helpfulBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes
reviewSchema.index({ event: 1, user: 1 }, { unique: true, sparse: true });
reviewSchema.index({ vendor: 1, user: 1 }, { unique: true, sparse: true });
reviewSchema.index({ rating: -1 });
reviewSchema.index({ createdAt: -1 });

// Ensure review is for either event or vendor, not both
reviewSchema.pre('validate', function (next) {
  if (!this.event && !this.vendor) {
    next(new Error('Review must be for either an event or a vendor'));
  }
  if (this.event && this.vendor) {
    next(new Error('Review cannot be for both an event and a vendor'));
  }
  next();
});

// Static method to calculate average rating for an event
reviewSchema.statics.calcAverageRating = async function (targetId, targetType) {
  const stats = await this.aggregate([
    {
      $match: {
        [targetType]: targetId,
        isApproved: true,
      },
    },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  const Model = targetType === 'event'
    ? mongoose.model('Event')
    : mongoose.model('Vendor');

  if (stats.length > 0) {
    await Model.findByIdAndUpdate(targetId, {
      averageRating: Math.round(stats[0].averageRating * 10) / 10,
      totalReviews: stats[0].totalReviews,
    });
  } else {
    await Model.findByIdAndUpdate(targetId, {
      averageRating: 0,
      totalReviews: 0,
    });
  }
};

// Update ratings after save
reviewSchema.post('save', async function () {
  if (this.event) {
    await this.constructor.calcAverageRating(this.event, 'event');
  }
  if (this.vendor) {
    await this.constructor.calcAverageRating(this.vendor, 'vendor');
  }
});

const Review = mongoose.model('Review', reviewSchema);
export default Review;
