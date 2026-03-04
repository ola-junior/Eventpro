import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    tickets: [
      {
        tier: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        pricePerTicket: {
          type: Number,
          required: true,
        },
        subtotal: {
          type: Number,
          required: true,
        },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    serviceFee: {
      type: Number,
      default: 0,
    },
    tax: {
      type: Number,
      default: 0,
    },
    discount: {
      type: Number,
      default: 0,
    },
    promoCode: {
      type: String,
    },
    finalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'refunded', 'completed'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded', 'partial_refund'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['stripe', 'free'],
      default: 'stripe',
    },
    stripePaymentIntentId: String,
    stripeSessionId: String,
    attendees: [
      {
        firstName: String,
        lastName: String,
        email: String,
        phone: String,
      },
    ],
    specialRequests: {
      type: String,
      maxlength: 1000,
    },
    checkedIn: {
      type: Boolean,
      default: false,
    },
    checkedInAt: Date,
    cancellationReason: String,
    cancelledAt: Date,
    refundAmount: {
      type: Number,
      default: 0,
    },
    refundedAt: Date,
    bookingReference: {
      type: String,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
bookingSchema.index({ user: 1, event: 1 });
bookingSchema.index({ bookingReference: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ createdAt: -1 });

// Generate booking reference before saving
bookingSchema.pre('save', function (next) {
  if (!this.bookingReference) {
    const prefix = 'EP';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.bookingReference = `${prefix}-${timestamp}-${random}`;
  }
  next();
});

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
