import { Router } from 'express';
import {
  getLeaderboard,
  getStreakLeaderboard,
  getMyRank,
} from '../controllers/leaderboardController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', getLeaderboard);
router.get('/streak', getStreakLeaderboard);
router.get('/my-rank', authMiddleware, getMyRank);

export default router;
