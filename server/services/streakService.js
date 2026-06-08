import { getTodayString, daysBetween } from '../utils/helpers.js';

export const updateUserStreak = (user) => {
  const today = getTodayString();
  const lastActive = user.streak?.lastActiveDate
    ? new Date(user.streak.lastActiveDate).toISOString().split('T')[0]
    : null;

  if (lastActive === today) {
    return user.streak;
  }

  let current = user.streak?.current || 0;
  const longest = user.streak?.longest || 0;

  if (!lastActive) {
    current = 1;
  } else {
    const gap = daysBetween(new Date(lastActive), new Date(today));
    if (gap === 1) {
      current += 1;
    } else if (gap > 1) {
      current = 1;
    }
  }

  const newLongest = Math.max(longest, current);

  return {
    current,
    longest: newLongest,
    lastActiveDate: new Date(),
  };
};

export const recordActivityStreak = (user) => {
  const streak = updateUserStreak(user);
  user.streak = streak;
  return streak;
};
