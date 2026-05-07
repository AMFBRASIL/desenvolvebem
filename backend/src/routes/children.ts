import { Router } from 'express';
import { ChildrenController } from '../controllers/childrenController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all children for the authenticated user
router.get('/', ChildrenController.getChildren);

// Get patients for professionals
router.get('/patients', ChildrenController.getPatients);

// Get a specific child by ID (must be after /patients to avoid route conflicts)
router.get('/:id', ChildrenController.getChildById);

// Create a new child
router.post('/', ChildrenController.createChild);

// Update a child
router.put('/:id', ChildrenController.updateChild);

// Delete a child (soft delete)
router.delete('/:id', ChildrenController.deleteChild);

// Log route registration
console.log('✅ Children routes registered: GET, POST /api/children, GET /api/children/patients, GET /api/children/:id, PUT, DELETE /api/children/:id');

export default router;
