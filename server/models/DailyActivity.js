import mongoose from 'mongoose';

const dailyActivitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    problemsAdded: { type: Number, default: 0 },
    revisionsCompleted: { type: Number, default: 0 },
    totalActivity: { type: Number, default: 0 },
  },
  { timestamps: true }
);

dailyActivitySchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model('DailyActivity', dailyActivitySchema);
