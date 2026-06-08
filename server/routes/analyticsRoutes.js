import { Router } from 'express';
import {
  getHeatmap,
  getStreak,
  getOverview,
  getTopicsBreakdown,
  getDifficultyBreakdown,
  getMonthlyTrend,
  getRevisionHealth,
  getPersonalRecords,
  getUpcomingRevisions,
  getRecentActivity,
} from '../controllers/analyticsController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/heatmap', getHeatmap);
router.get('/streak', getStreak);
router.get('/overview', getOverview);
router.get('/topics', getTopicsBreakdown);
router.get('/difficulty', getDifficultyBreakdown);
router.get('/monthly', getMonthlyTrend);
router.get('/revision-health', getRevisionHealth);
router.get('/records', getPersonalRecords);
router.get('/upcoming', getUpcomingRevisions);
router.get('/recent', getRecentActivity);

export default router;
