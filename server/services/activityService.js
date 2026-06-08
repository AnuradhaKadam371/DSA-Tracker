import DailyActivity from '../models/DailyActivity.js';
import { getTodayString } from '../utils/helpers.js';

export const incrementDailyActivity = async (userId, { problemsAdded = 0, revisionsCompleted = 0 }) => {
  const date = getTodayString();
  const inc = {
    problemsAdded,
    revisionsCompleted,
    totalActivity: problemsAdded + revisionsCompleted,
  };

  return DailyActivity.findOneAndUpdate(
    { user: userId, date },
    { $inc: inc },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};
