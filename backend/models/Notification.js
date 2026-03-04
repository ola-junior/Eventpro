import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    type: {
      type: String,
      enum: [
        'booking_confirmed',
        'booking_cancelled',
        'payment_received',
        'payment_failed',
        'event_reminder',
        'event_updated',
        'event_cancelled',
        'review_received',
        'vendor_approved',
        'vendor_rejected',
        'message_received',
        'ticket_issued',
        'refund_processed',
        'system_announcement',
        'subscription_expiring',
        'new_booking_request',
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    data: {
      eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
      bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
      vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
      paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
      link: String,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: Date,
    isEmailSent: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ createdAt: -1 });

// Auto-delete old notifications (30 days)
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
