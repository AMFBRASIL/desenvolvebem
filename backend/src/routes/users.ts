import { Router } from 'express';
import { UserController } from '../controllers/userController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all users (admin only)
router.get('/', UserController.getAllUsers);

// Get current user profile
router.get('/profile', UserController.getProfile);

// Update current user profile
router.put('/profile', UserController.updateProfile);

// Log route registration
console.log('✅ Users routes registered: GET /api/users, GET /api/users/profile, PUT /api/users/profile');

export default router;
