import User from '../models/User.js';
import Problem from '../models/Problem.js';
import RevisionLog from '../models/RevisionLog.js';
import DailyActivity from '../models/DailyActivity.js';
import { paginate, getTodayString, addDays } from '../utils/helpers.js';

export const getPlatformStats = async (req, res, next) => {
  try {
    const today = getTodayString();
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const [totalUsers, totalProblems, totalRevisions, dauUsers, mauUsers] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Problem.countDocuments(),
      RevisionLog.countDocuments(),
      DailyActivity.distinct('user', { date: today, totalActivity: { $gte: 1 } }),
      DailyActivity.distinct('user', { createdAt: { $gte: monthStart }, totalActivity: { $gte: 1 } }),
    ]);

    const streakUsers = await User.countDocuments({ 'streak.current': { $gt: 7 }, isActive: true });
    const avgProblems = totalUsers > 0 ? Math.round(totalProblems / totalUsers) : 0;

    res.json({
      success: true,
      data: {
        totalUsers,
        totalProblems,
        totalRevisions,
        dau: dauUsers.length,
        mau: mauUsers.length,
        streakOver7Percent: totalUsers > 0 ? Math.round((streakUsers / totalUsers) * 100) : 0,
        avgProblemsPerUser: avgProblems,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = paginate(req.query.page, req.query.limit);
    const filter = {};

    if (req.query.search) {
      filter.$or = [
        { username: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
      ];
    }
    if (req.query.role) filter.role = req.query.role;
    if (req.query.status === 'active') filter.isActive = true;
    if (req.query.status === 'inactive') filter.isActive = false;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password -refreshToken')
        .sort('-createdAt')
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.json({ success: true, data: users, total, page, limit, hasMore: skip + users.length < total });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password -refreshToken');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const problemCount = await Problem.countDocuments({ user: user._id });
    res.json({ success: true, data: { user, problemCount } });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: req.body.role },
      { new: true }
    ).select('-password -refreshToken');

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: req.body.isActive },
      { new: true }
    ).select('-password -refreshToken');

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await Problem.deleteMany({ user: user._id });
    await RevisionLog.deleteMany({ user: user._id });
    await DailyActivity.deleteMany({ user: user._id });
    await User.findByIdAndDelete(user._id);

    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

export const getAllProblems = async (req, res, next) => {
  try {
    const { page, limit, skip } = paginate(req.query.page, req.query.limit);
    const [problems, total] = await Promise.all([
      Problem.find().populate('user', 'username email').sort('-createdAt').skip(skip).limit(limit),
      Problem.countDocuments(),
    ]);

    const topicStats = await Problem.aggregate([
      { $unwind: '$topics' },
      { $group: { _id: '$topics', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const difficultyStats = await Problem.aggregate([
      { $group: { _id: '$difficulty', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: problems,
      total,
      page,
      limit,
      stats: { topics: topicStats, difficulty: difficultyStats },
    });
  } catch (error) {
    next(error);
  }
};

export const getActivity = async (req, res, next) => {
  try {
    const days = 30;
    const start = addDays(new Date(), -days);
    const startStr = start.toISOString().split('T')[0];

    const dailyActivity = await DailyActivity.aggregate([
      { $match: { date: { $gte: startStr } } },
      {
        $group: {
          _id: '$date',
          activeUsers: { $addToSet: '$user' },
          totalActivity: { $sum: '$totalActivity' },
        },
      },
      {
        $project: {
          date: '$_id',
          dau: { $size: '$activeUsers' },
          totalActivity: 1,
          _id: 0,
        },
      },
      { $sort: { date: 1 } },
    ]);

    const signups = await User.aggregate([
      { $match: { createdAt: { $gte: start } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { date: '$_id', count: 1, _id: 0 } },
    ]);

    res.json({ success: true, data: { dailyActivity, signups } });
  } catch (error) {
    next(error);
  }
};

export const getGrowth = async (req, res, next) => {
  try {
    const growth = await User.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { month: '$_id', count: 1, _id: 0 } },
    ]);

    res.json({ success: true, data: growth });
  } catch (error) {
    next(error);
  }
};

export const getTopUsers = async (req, res, next) => {
  try {
    const users = await User.find({ isActive: true })
      .select('username avatar totalProblems streak')
      .sort({ totalProblems: -1 })
      .limit(10);

    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

export const seedAdmin = async (req, res, next) => {
  try {
    const existing = await User.findOne({ role: 'admin' });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Admin already exists' });
    }

    const user = await User.create({
      username: req.body.username || 'admin',
      email: req.body.email || 'admin@dsa-tracker.com',
      password: req.body.password || 'Admin@123',
      role: 'admin',
      isVerified: true,
    });

    res.status(201).json({
      success: true,
      message: 'Admin user created',
      data: { email: user.email, username: user.username },
    });
  } catch (error) {
    next(error);
  }
};
