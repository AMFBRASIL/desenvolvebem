import { Router } from 'express';
import { AssessmentTypeController } from '../controllers/assessmentTypeController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// CRUD routes
router.get('/', AssessmentTypeController.getAll);
router.get('/:id', AssessmentTypeController.getById);
router.post('/', AssessmentTypeController.create);
router.put('/:id', AssessmentTypeController.update);
router.delete('/:id', AssessmentTypeController.delete);

console.log('✅ Assessment types routes registered: GET, POST, PUT, DELETE /api/assessment-types');

export default router;
