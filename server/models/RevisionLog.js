import mongoose from 'mongoose';

const revisionLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    problem: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
    revisionInterval: { type: Number, required: true },
    revisedAt: { type: Date, default: Date.now },
    timeTaken: Number,
    note: String,
    quality: { type: Number, min: 1, max: 5 },
  },
  { timestamps: true }
);

export default mongoose.model('RevisionLog', revisionLogSchema);
