import Problem from '../models/Problem.js';
import DailyActivity from '../models/DailyActivity.js';
import RevisionLog from '../models/RevisionLog.js';
import { addDays, getTodayString, endOfDay } from '../utils/helpers.js';

export const getHeatmap = async (req, res, next) => {
  try {
    const end = new Date();
    const start = addDays(end, -364);
    const startStr = start.toISOString().split('T')[0];

    const activities = await DailyActivity.find({
      user: req.user._id,
      date: { $gte: startStr },
    });

    const map = {};
    activities.forEach((a) => {
      map[a.date] = a.totalActivity;
    });

    const data = [];
    for (let i = 0; i < 365; i++) {
      const d = addDays(start, i);
      const dateStr = d.toISOString().split('T')[0];
      data.push({
        date: dateStr,
        count: map[dateStr] || 0,
        problemsAdded: activities.find((a) => a.date === dateStr)?.problemsAdded || 0,
        revisionsCompleted: activities.find((a) => a.date === dateStr)?.revisionsCompleted || 0,
      });
    }

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getStreak = async (req, res, next) => {
  try {
    const today = getTodayString();
    const todayActivity = await DailyActivity.findOne({ user: req.user._id, date: today });
    const activeToday = (todayActivity?.totalActivity || 0) >= 1;

    res.json({
      success: true,
      data: {
        current: req.user.streak?.current || 0,
        longest: req.user.streak?.longest || 0,
        activeToday,
        lastActiveDate: req.user.streak?.lastActiveDate,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getOverview = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const today = getTodayString();
    const problems = await Problem.find({ user: userId, status: { $ne: 'archived' } });
    const completed = problems.filter((p) => p.isCompleted).length;
    const avgTime =
      problems.length > 0
        ? Math.round(problems.reduce((s, p) => s + (p.timeTaken || 0), 0) / problems.length)
        : 0;

    const todayActivity = await DailyActivity.findOne({ user: userId, date: today });

    res.json({
      success: true,
      data: {
        totalProblems: problems.length,
        totalRevisions: req.user.totalRevisions,
        revisionsToday: todayActivity?.revisionsCompleted || 0,
        completedProblems: completed,
        completionRate: problems.length > 0 ? Math.round((completed / problems.length) * 100) : 0,
        avgTimeMinutes: avgTime,
        streak: req.user.streak,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getTopicsBreakdown = async (req, res, next) => {
  try {
    const result = await Problem.aggregate([
      { $match: { user: req.user._id, status: { $ne: 'archived' } } },
      { $unwind: '$topics' },
      { $group: { _id: '$topics', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { name: '$_id', value: '$count', _id: 0 } },
    ]);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getDifficultyBreakdown = async (req, res, next) => {
  try {
    const result = await Problem.aggregate([
      { $match: { user: req.user._id, status: { $ne: 'archived' } } },
      { $group: { _id: '$difficulty', count: { $sum: 1 } } },
      { $project: { name: '$_id', value: '$count', _id: 0 } },
    ]);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getMonthlyTrend = async (req, res, next) => {
  try {
    const result = await Problem.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { month: '$_id', count: 1, _id: 0 } },
    ]);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getRevisionHealth = async (req, res, next) => {
  try {
    const today = endOfDay();
    const weekEnd = addDays(today, 7);

    const [overdue, dueToday, dueThisWeek, completedAll] = await Promise.all([
      Problem.countDocuments({
        user: req.user._id,
        isCompleted: false,
        status: { $ne: 'archived' },
        nextRevisionDate: { $lt: new Date(new Date().setHours(0, 0, 0, 0)) },
      }),
      Problem.countDocuments({
        user: req.user._id,
        isCompleted: false,
        status: { $ne: 'archived' },
        nextRevisionDate: { $lte: today, $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      }),
      Problem.countDocuments({
        user: req.user._id,
        isCompleted: false,
        status: { $ne: 'archived' },
        nextRevisionDate: { $lte: weekEnd, $gt: today },
      }),
      Problem.countDocuments({ user: req.user._id, isCompleted: true }),
    ]);

    res.json({
      success: true,
      data: { overdue, dueToday, dueThisWeek, completedAll },
    });
  } catch (error) {
    next(error);
  }
};

export const getPersonalRecords = async (req, res, next) => {
  try {
    const activities = await DailyActivity.find({ user: req.user._id }).sort('-totalActivity').limit(1);
    const fastest = await RevisionLog.findOne({ user: req.user._id, timeTaken: { $gt: 0 } }).sort('timeTaken');
    const totalTime = await RevisionLog.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: null, total: { $sum: '$timeTaken' } } },
    ]);

    res.json({
      success: true,
      data: {
        mostProblemsInDay: activities[0]?.totalActivity || 0,
        mostProblemsDate: activities[0]?.date || null,
        fastestRevisionMinutes: fastest?.timeTaken || null,
        totalHoursSpent: Math.round((totalTime[0]?.total || 0) / 60),
        longestStreak: req.user.streak?.longest || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getUpcomingRevisions = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = [];

    for (let i = 0; i < 7; i++) {
      const d = addDays(today, i);
      const dayStart = new Date(d);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(d);
      dayEnd.setHours(23, 59, 59, 999);

      const count = await Problem.countDocuments({
        user: req.user._id,
        isCompleted: false,
        status: { $ne: 'archived' },
        nextRevisionDate: { $gte: dayStart, $lte: dayEnd },
      });

      days.push({ date: d.toISOString().split('T')[0], count });
    }

    res.json({ success: true, data: days });
  } catch (error) {
    next(error);
  }
};

export const getRecentActivity = async (req, res, next) => {
  try {
    const [recentProblems, recentRevisions] = await Promise.all([
      Problem.find({ user: req.user._id }).sort('-createdAt').limit(5).select('title leetcodeNumber createdAt isCompleted'),
      RevisionLog.find({ user: req.user._id }).sort('-revisedAt').limit(5).populate('problem', 'title leetcodeNumber'),
    ]);

    const activities = [
      ...recentProblems.map((p) => ({
        type: 'added',
        title: p.title,
        leetcodeNumber: p.leetcodeNumber,
        date: p.createdAt,
      })),
      ...recentRevisions.map((r) => ({
        type: 'revised',
        title: r.problem?.title,
        leetcodeNumber: r.problem?.leetcodeNumber,
        date: r.revisedAt,
        interval: r.revisionInterval,
      })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    res.json({ success: true, data: activities });
  } catch (error) {
    next(error);
  }
};
