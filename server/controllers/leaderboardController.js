import User from '../models/User.js';
import Problem from '../models/Problem.js';

const enrichUsers = async (users) => {
  return Promise.all(
    users.map(async (user, index) => {
      const totalProblems = user.totalProblems ?? (await Problem.countDocuments({ user: user._id }));
      const completed = await Problem.countDocuments({ user: user._id, isCompleted: true });
      const completionRate =
        totalProblems > 0 ? Math.round((completed / totalProblems) * 100) : 0;

      return {
        rank: index + 1,
        _id: user._id,
        username: user.username,
        avatar: user.avatar,
        totalProblems,
        streak: user.streak?.current || 0,
        longestStreak: user.streak?.longest || 0,
        completionRate,
        createdAt: user.createdAt,
      };
    })
  );
};

export const getLeaderboard = async (req, res, next) => {
  try {
    const users = await User.find({ isActive: true, isVerified: true })
      .select('username avatar totalProblems streak createdAt')
      .sort({ totalProblems: -1, 'streak.current': -1 })
      .limit(50);

    const data = await enrichUsers(users);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getStreakLeaderboard = async (req, res, next) => {
  try {
    const users = await User.find({ isActive: true, isVerified: true })
      .select('username avatar totalProblems streak createdAt')
      .sort({ 'streak.current': -1, totalProblems: -1 })
      .limit(50);

    const data = await enrichUsers(users);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getMyRank = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const myProblems = req.user.totalProblems;

    const rankByProblems = await User.countDocuments({
      isActive: true,
      isVerified: true,
      $or: [
        { totalProblems: { $gt: myProblems } },
        { totalProblems: myProblems, 'streak.current': { $gt: req.user.streak?.current || 0 } },
      ],
    });

    const rankByStreak = await User.countDocuments({
      isActive: true,
      isVerified: true,
      'streak.current': { $gt: req.user.streak?.current || 0 },
    });

    const completed = await Problem.countDocuments({ user: userId, isCompleted: true });
    const completionRate = myProblems > 0 ? Math.round((completed / myProblems) * 100) : 0;

    res.json({
      success: true,
      data: {
        rankByProblems: rankByProblems + 1,
        rankByStreak: rankByStreak + 1,
        totalProblems: myProblems,
        streak: req.user.streak?.current || 0,
        completionRate,
      },
    });
  } catch (error) {
    next(error);
  }
};
