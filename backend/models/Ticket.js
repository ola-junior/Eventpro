import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    ticketNumber: {
      type: String,
      unique: true,
      required: true,
    },
    tier: {
      type: String,
      required: true,
      enum: ['early_bird', 'regular', 'vip', 'premium'],
    },
    price: {
      type: Number,
      required: true,
    },
    attendeeName: {
      type: String,
      required: true,
    },
    attendeeEmail: {
      type: String,
      required: true,
    },
    qrCode: {
      type: String, // Base64 encoded QR code
    },
    qrData: {
      type: String, // Data encoded in QR
    },
    status: {
      type: String,
      enum: ['valid', 'used', 'cancelled', 'expired'],
      default: 'valid',
    },
    checkedIn: {
      type: Boolean,
      default: false,
    },
    checkedInAt: Date,
    checkedInBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    seatNumber: String,
    specialAccess: [String],
  },
  {
    timestamps: true,
  }
);

// Indexes
ticketSchema.index({ ticketNumber: 1 });
ticketSchema.index({ booking: 1 });
ticketSchema.index({ event: 1 });
ticketSchema.index({ user: 1 });
ticketSchema.index({ qrData: 1 });

// Generate ticket number
ticketSchema.pre('save', function (next) {
  if (!this.ticketNumber) {
    const prefix = 'TKT';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    this.ticketNumber = `${prefix}-${timestamp}-${random}`;
  }
  next();
});

const Ticket = mongoose.model('Ticket', ticketSchema);
export default Ticket;
