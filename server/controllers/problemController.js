import Problem from '../models/Problem.js';
import RevisionLog from '../models/RevisionLog.js';
import User from '../models/User.js';
import { buildLeetcodeUrl, paginate, endOfDay } from '../utils/helpers.js';
import {
  scheduleProblem,
  completeRevision,
  getCurrentRevisionInterval,
} from '../services/revisionScheduler.js';
import { incrementDailyActivity } from '../services/activityService.js';
import { recordActivityStreak } from '../services/streakService.js';

export const getProblems = async (req, res, next) => {
  try {
    const { page, limit, skip } = paginate(req.query.page, req.query.limit);
    const filter = { user: req.user._id };

    if (req.query.difficulty) filter.difficulty = req.query.difficulty;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.topic) filter.topics = req.query.topic;
    if (req.query.company) filter.companies = req.query.company;

    const sortField = req.query.sort || '-createdAt';
    const sortMap = {
      dateAdded: '-createdAt',
      nextRevision: 'nextRevisionDate',
      leetcodeNumber: 'leetcodeNumber',
      difficulty: 'difficulty',
    };
    const sort = sortMap[req.query.sortBy] || sortField;

    const [data, total] = await Promise.all([
      Problem.find(filter).sort(sort).skip(skip).limit(limit),
      Problem.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data,
      total,
      page,
      limit,
      hasMore: skip + data.length < total,
    });
  } catch (error) {
    next(error);
  }
};

export const createProblem = async (req, res, next) => {
  try {
    const firstSolvedAt = req.body.firstSolvedAt ? new Date(req.body.firstSolvedAt) : new Date();
    const schedule = scheduleProblem(firstSolvedAt, req.body.revisionDays);

    const problem = await Problem.create({
      ...req.body,
      user: req.user._id,
      leetcodeUrl: buildLeetcodeUrl(req.body.title, req.body.leetcodeNumber),
      firstSolvedAt,
      ...schedule,
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { totalProblems: 1 } });
    await incrementDailyActivity(req.user._id, { problemsAdded: 1 });

    const user = await User.findById(req.user._id);
    recordActivityStreak(user);
    await user.save();

    res.status(201).json({ success: true, data: problem });
  } catch (error) {
    next(error);
  }
};

export const getProblem = async (req, res, next) => {
  try {
    const problem = await Problem.findOne({ _id: req.params.id, user: req.user._id });
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    const revisionHistory = await RevisionLog.find({ problem: problem._id }).sort('-revisedAt');

    res.json({ success: true, data: { problem, revisionHistory } });
  } catch (error) {
    next(error);
  }
};

export const updateProblem = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.title) {
      updates.leetcodeUrl = buildLeetcodeUrl(updates.title, updates.leetcodeNumber);
    }

    const problem = await Problem.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    res.json({ success: true, data: problem });
  } catch (error) {
    next(error);
  }
};

export const deleteProblem = async (req, res, next) => {
  try {
    const problem = await Problem.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }
    await RevisionLog.deleteMany({ problem: problem._id });
    await User.findByIdAndUpdate(req.user._id, { $inc: { totalProblems: -1 } });
    res.json({ success: true, message: 'Problem deleted' });
  } catch (error) {
    next(error);
  }
};

export const getTodayRevisions = async (req, res, next) => {
  try {
    const today = endOfDay();
    const problems = await Problem.find({
      user: req.user._id,
      isCompleted: false,
      status: { $ne: 'archived' },
      nextRevisionDate: { $lte: today },
    }).sort('nextRevisionDate');

    const enriched = problems.map((p) => {
      const interval = getCurrentRevisionInterval(
        p.firstSolvedAt,
        p.revisionDays,
        p.revisionsDone
      );
      return {
        ...p.toObject(),
        currentRevisionInterval: interval,
      };
    });

    res.json({ success: true, data: enriched, count: enriched.length });
  } catch (error) {
    next(error);
  }
};

export const markRevision = async (req, res, next) => {
  try {
    const problem = await Problem.findOne({ _id: req.params.id, user: req.user._id });
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    if (problem.isCompleted) {
      return res.status(400).json({ success: false, message: 'All revisions already completed' });
    }

    const interval = getCurrentRevisionInterval(
      problem.firstSolvedAt,
      problem.revisionDays,
      problem.revisionsDone
    );

    if (!interval) {
      return res.status(400).json({ success: false, message: 'No pending revision' });
    }

    const { timeTaken, note, quality } = req.body;

    await RevisionLog.create({
      user: req.user._id,
      problem: problem._id,
      revisionInterval: interval,
      timeTaken,
      note,
      quality,
    });

    const updates = completeRevision(problem, interval);
    Object.assign(problem, updates);
    await problem.save();

    await User.findByIdAndUpdate(req.user._id, { $inc: { totalRevisions: 1 } });
    await incrementDailyActivity(req.user._id, { revisionsCompleted: 1 });

    const user = await User.findById(req.user._id);
    recordActivityStreak(user);
    await user.save();

    res.json({
      success: true,
      data: { problem, streak: user.streak, interval },
    });
  } catch (error) {
    next(error);
  }
};

export const getCompleted = async (req, res, next) => {
  try {
    const problems = await Problem.find({
      user: req.user._id,
      isCompleted: true,
    }).sort('-updatedAt');

    res.json({ success: true, data: problems });
  } catch (error) {
    next(error);
  }
};

export const getTopics = async (req, res, next) => {
  try {
    const result = await Problem.aggregate([
      { $match: { user: req.user._id } },
      { $unwind: '$topics' },
      { $group: { _id: '$topics', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { topic: '$_id', count: 1, _id: 0 } },
    ]);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const searchProblems = async (req, res, next) => {
  try {
    const q = req.query.q || '';
    const filter = { user: req.user._id };

    if (q) {
      const num = parseInt(q, 10);
      if (!isNaN(num)) {
        filter.$or = [{ leetcodeNumber: num }, { title: { $regex: q, $options: 'i' } }];
      } else {
        filter.$text = { $search: q };
      }
    }

    const problems = await Problem.find(filter).limit(50);
    res.json({ success: true, data: problems });
  } catch (error) {
    next(error);
  }
};
