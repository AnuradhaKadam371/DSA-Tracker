import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  updatePreferences,
  changePassword,
  getStats,
  deleteAccount,
  exportData,
} from '../controllers/userController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/preferences', updatePreferences);
router.put('/change-password', changePassword);
router.get('/stats', getStats);
router.get('/export', exportData);
router.delete('/account', deleteAccount);

export default router;
