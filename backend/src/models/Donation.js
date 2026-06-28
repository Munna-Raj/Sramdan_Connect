import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['monetary', 'material'],
      required: true,
    },
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
    },
    // Monetary fields
    amount: {
      type: Number,
      min: 0,
    },
    message: {
      type: String,
      default: '',
    },
    // Material fields
    materialName: String,
    quantity: Number,
    materialDescription: String,
    // Payment architecture (future integration)
    paymentMethod: {
      type: String,
      enum: ['manual', 'esewa', 'khalti', 'stripe'],
      default: 'manual',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'completed',
    },
    receiptNumber: {
      type: String,
      unique: true,
    },
  },
  { timestamps: true }
);

donationSchema.pre('save', function (next) {
  if (!this.receiptNumber) {
    this.receiptNumber = `SCR-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
  }
  next();
});

const Donation = mongoose.model('Donation', donationSchema);
export default Donation;
