import { Router } from 'express';
import {
  getPlatformStats,
  getUsers,
  getUserById,
  updateUserRole,
  updateUserStatus,
  deleteUser,
  getAllProblems,
  getActivity,
  getGrowth,
  getTopUsers,
  seedAdmin,
} from '../controllers/adminController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = Router();

router.post('/seed', seedAdmin);

router.use(authMiddleware, adminMiddleware);

router.get('/stats', getPlatformStats);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/problems', getAllProblems);
router.get('/activity', getActivity);
router.get('/growth', getGrowth);
router.get('/top-users', getTopUsers);

export default router;
