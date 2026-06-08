import { Router } from 'express';
import {
  getProblems,
  createProblem,
  getProblem,
  updateProblem,
  deleteProblem,
  getTodayRevisions,
  markRevision,
  getCompleted,
  getTopics,
  searchProblems,
} from '../controllers/problemController.js';
import { authMiddleware } from '../middleware/auth.js';
import { problemValidation, revisionValidation } from '../middleware/validators.js';

const router = Router();

router.use(authMiddleware);

router.get('/search', searchProblems);
router.get('/today', getTodayRevisions);
router.get('/completed', getCompleted);
router.get('/topics', getTopics);
router.get('/', getProblems);
router.post('/', problemValidation, createProblem);
router.get('/:id', getProblem);
router.put('/:id', updateProblem);
router.delete('/:id', deleteProblem);
router.post('/:id/revise', revisionValidation, markRevision);

export default router;
