import mongoose from 'mongoose';

const ticketTierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    enum: ['early_bird', 'regular', 'vip', 'premium'],
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  sold: {
    type: Number,
    default: 0,
  },
  description: String,
  perks: [String],
});

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      maxlength: 5000,
    },
    shortDescription: {
      type: String,
      maxlength: 300,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'wedding',
        'corporate',
        'birthday',
        'concert',
        'conference',
        'exhibition',
        'festival',
        'private_party',
        'charity',
        'sports',
        'other',
      ],
    },
    type: {
      type: String,
      enum: ['in_person', 'virtual', 'hybrid'],
      default: 'in_person',
    },
    status: {
      type: String,
      enum: ['draft', 'pending', 'published', 'cancelled', 'completed', 'sold_out'],
      default: 'draft',
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    coverImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    gallery: [
      {
        url: String,
        publicId: String,
        caption: String,
      },
    ],
    videos: [
      {
        url: String,
        title: String,
      },
    ],
    venue: {
      name: { type: String },
      address: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
        country: String,
      },
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    virtualLink: {
      type: String,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    timezone: {
      type: String,
      default: 'UTC',
    },
    ticketTiers: [ticketTierSchema],
    isFree: {
      type: Boolean,
      default: false,
    },
    maxAttendees: {
      type: Number,
      min: 1,
    },
    currentAttendees: {
      type: Number,
      default: 0,
    },
    tags: [String],
    vendors: [
      {
        vendor: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Vendor',
        },
        service: String,
        status: {
          type: String,
          enum: ['pending', 'confirmed', 'declined'],
          default: 'pending',
        },
      },
    ],
    schedule: [
      {
        time: String,
        title: String,
        description: String,
        speaker: String,
      },
    ],
    faqs: [
      {
        question: String,
        answer: String,
      },
    ],
    refundPolicy: {
      type: String,
      enum: ['no_refund', 'full_refund', 'partial_refund'],
      default: 'no_refund',
    },
    refundDeadline: Date,
    isFeatured: {
      type: Boolean,
      default: false,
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
    totalRevenue: {
      type: Number,
      default: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
eventSchema.index({ title: 'text', description: 'text', tags: 'text' });
eventSchema.index({ category: 1, status: 1 });
eventSchema.index({ startDate: 1 });
eventSchema.index({ organizer: 1 });
eventSchema.index({ slug: 1 });
eventSchema.index({ 'venue.coordinates': '2dsphere' });

// Generate slug before saving
eventSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug =
      this.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now().toString(36);
  }
  next();
});

// Virtual for available tickets
eventSchema.virtual('availableTickets').get(function () {
  if (!this.ticketTiers || this.ticketTiers.length === 0) return 0;
  return this.ticketTiers.reduce(
    (total, tier) => total + (tier.quantity - tier.sold),
    0
  );
});

// Virtual for is sold out
eventSchema.virtual('isSoldOut').get(function () {
  if (this.isFree) return this.currentAttendees >= this.maxAttendees;
  return this.availableTickets <= 0;
});

// Virtual for lowest price
eventSchema.virtual('lowestPrice').get(function () {
  if (this.isFree || !this.ticketTiers || this.ticketTiers.length === 0) return 0;
  return Math.min(...this.ticketTiers.map((t) => t.price));
});

const Event = mongoose.model('Event', eventSchema);
export default Event;
