import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  unit: { type: String, default: 'units' },
});

const campaignSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Campaign title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    address: { type: String, required: true },
    district: { type: String, required: true },
    province: { type: String, required: true },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    requiredVolunteers: { type: Number, required: true, min: 1 },
    currentVolunteers: { type: Number, default: 0 },
    requiredMaterials: [materialSchema],
    banner: { type: String, default: '' },
    photos: [String],
    status: {
      type: String,
      enum: ['pending', 'approved', 'ongoing', 'completed', 'cancelled'],
      default: 'pending',
    },
    updates: [
      {
        message: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    rejectionReason: { type: String, default: '' },
  },
  { timestamps: true }
);

campaignSchema.index({ location: '2dsphere' });
campaignSchema.index({ title: 'text', description: 'text' });

const Campaign = mongoose.model('Campaign', campaignSchema);
export default Campaign;
