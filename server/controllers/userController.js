import User from '../models/User.js';
import Problem from '../models/Problem.js';
import RevisionLog from '../models/RevisionLog.js';

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password -refreshToken');
    const completedCount = await Problem.countDocuments({ user: req.user._id, isCompleted: true });
    const totalCount = await Problem.countDocuments({ user: req.user._id, status: { $ne: 'archived' } });

    res.json({
      success: true,
      data: {
        user,
        stats: {
          totalProblems: user.totalProblems,
          totalRevisions: user.totalRevisions,
          completionRate: totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
          streak: user.streak,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { username, avatar } = req.body;
    const updates = {};
    if (username) updates.username = username;
    if (avatar !== undefined) updates.avatar = avatar;

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password -refreshToken');

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const updatePreferences = async (req, res, next) => {
  try {
    const { theme, accentColor } = req.body;
    const updates = {};
    if (theme) updates.theme = theme;
    if (accentColor) updates.accentColor = accentColor;

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select(
      '-password -refreshToken'
    );

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const problems = await Problem.find({ user: userId, status: { $ne: 'archived' } });

    const topicMap = {};
    problems.forEach((p) => {
      (p.topics || []).forEach((t) => {
        topicMap[t] = (topicMap[t] || 0) + 1;
      });
    });

    const difficultyMap = { Easy: 0, Medium: 0, Hard: 0 };
    problems.forEach((p) => {
      difficultyMap[p.difficulty] = (difficultyMap[p.difficulty] || 0) + 1;
    });

    const completed = problems.filter((p) => p.isCompleted).length;

    res.json({
      success: true,
      data: {
        totalProblems: problems.length,
        totalRevisions: req.user.totalRevisions,
        completedProblems: completed,
        completionRate: problems.length > 0 ? Math.round((completed / problems.length) * 100) : 0,
        streak: req.user.streak,
        topics: topicMap,
        difficulty: difficultyMap,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAccount = async (req, res, next) => {
  try {
    await Problem.deleteMany({ user: req.user._id });
    await RevisionLog.deleteMany({ user: req.user._id });
    await User.findByIdAndUpdate(req.user._id, { isActive: false, email: `deleted_${Date.now()}_${req.user.email}` });
    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const exportData = async (req, res, next) => {
  try {
    const problems = await Problem.find({ user: req.user._id });
    const revisions = await RevisionLog.find({ user: req.user._id }).populate('problem', 'title leetcodeNumber');
    res.json({
      success: true,
      data: { problems, revisions, exportedAt: new Date().toISOString() },
    });
  } catch (error) {
    next(error);
  }
};
