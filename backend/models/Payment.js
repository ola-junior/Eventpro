import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
    },
    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subscription',
    },
    type: {
      type: String,
      enum: ['booking', 'subscription', 'vendor_payout', 'refund'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'usd',
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled'],
      default: 'pending',
    },
    stripePaymentIntentId: String,
    stripeChargeId: String,
    stripeRefundId: String,
    stripeSessionId: String,
    paymentMethod: {
      type: String,
      enum: ['card', 'bank_transfer', 'free'],
    },
    cardLast4: String,
    cardBrand: String,
    receiptUrl: String,
    description: String,
    metadata: {
      type: Map,
      of: String,
    },
    refundAmount: {
      type: Number,
      default: 0,
    },
    refundReason: String,
    refundedAt: Date,
    failureReason: String,
    invoiceNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ booking: 1 });
paymentSchema.index({ stripePaymentIntentId: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ type: 1 });

// Generate invoice number
paymentSchema.pre('save', function (next) {
  if (!this.invoiceNumber && this.status === 'completed') {
    const prefix = 'INV';
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    this.invoiceNumber = `${prefix}-${date}-${random}`;
  }
  next();
});

const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;
