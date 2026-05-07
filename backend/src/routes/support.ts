import { Router } from 'express';
import { SupportController } from '../controllers/supportController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Public route for website contact form (no authentication required)
// IMPORTANT: This route must be defined BEFORE the authenticate middleware
router.post('/public/contact', SupportController.sendPublicContact);

// All routes below require authentication
router.use(authenticate);

// Send support contact email (authenticated users)
router.post('/contact', SupportController.sendContact);

// Log route registration
console.log('✅ Support routes registered:');
console.log('   - POST /api/support/public/contact (public)');
console.log('   - POST /api/support/contact (authenticated)');

export default router;
