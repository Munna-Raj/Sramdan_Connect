import mongoose from 'mongoose';

const participationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
    },
    status: {
      type: String,
      enum: ['joined', 'attended', 'completed', 'left'],
      default: 'joined',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    attendanceMarked: {
      type: Boolean,
      default: false,
    },
    attendanceDate: Date,
  },
  { timestamps: true }
);

participationSchema.index({ user: 1, campaign: 1 }, { unique: true });

const Participation = mongoose.model('Participation', participationSchema);
export default Participation;
