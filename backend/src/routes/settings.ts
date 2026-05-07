import { Router } from 'express';
import {
  getAllSettings,
  getSettingsByCategory,
  getSettingByKey,
  updateSetting,
  updateMultipleSettings,
  testSMTP,
  testOpenAI,
} from '../controllers/settingsController';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/auth';

const router = Router();

// All settings routes require authentication and admin role
router.use(authenticate);
router.use((req, res, next) => {
  const user = (req as any).user;
  if (!user || !user.role || user.role.slug !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      error: 'Acesso negado. Apenas administradores podem acessar configurações do sistema.' 
    });
  }
  next();
});

// Get all settings
router.get('/', getAllSettings);

// Get settings by category
router.get('/category/:category', getSettingsByCategory);

// Get single setting
router.get('/:key', getSettingByKey);

// Update single setting
router.put('/:key', updateSetting);

// Update multiple settings
router.put('/', updateMultipleSettings);

// Test connections
router.post('/test/smtp', testSMTP);
router.post('/test/openai', testOpenAI);

export default router;
