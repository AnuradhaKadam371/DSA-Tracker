import mongoose from 'mongoose';

const problemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    leetcodeNumber: { type: Number, required: true },
    leetcodeUrl: String,
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    topics: [{ type: String }],
    companies: [{ type: String }],
    keyPoints: { type: String, default: '' },
    codeSnippet: { type: String, default: '' },
    language: { type: String, default: 'JavaScript' },
    timeTaken: { type: Number },
    mistakeNote: { type: String, default: '' },
    mistakeType: {
      type: String,
      enum: ['Wrong Approach', 'Silly Bug', 'Timeout', "Couldn't Solve", 'None'],
      default: 'None',
    },
    status: { type: String, enum: ['active', 'completed', 'archived'], default: 'active' },
    revisionDays: { type: [Number], default: [1, 3, 7, 15, 30, 60] },
    revisionsDone: [{ type: Number }],
    nextRevisionDate: { type: Date, index: true },
    firstSolvedAt: { type: Date, default: Date.now },
    solvedCount: { type: Number, default: 1 },
    isCompleted: { type: Boolean, default: false },
    rating: { type: Number, min: 1, max: 5 },
  },
  { timestamps: true }
);

problemSchema.index({ title: 'text' });
problemSchema.index({ user: 1, nextRevisionDate: 1 });
problemSchema.index({ user: 1, status: 1 });

export default mongoose.model('Problem', problemSchema);
