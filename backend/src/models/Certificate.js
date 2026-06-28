import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    volunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
    },
    volunteerName: { type: String, required: true },
    campaignName: { type: String, required: true },
    completionDate: { type: Date, required: true },
    certificateNumber: {
      type: String,
      unique: true,
      required: true,
    },
    isVerified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Certificate = mongoose.model('Certificate', certificateSchema);
export default Certificate;
