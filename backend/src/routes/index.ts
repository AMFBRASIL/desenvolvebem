import { Router } from 'express';
import authRoutes from './auth';
import assessmentRoutes from './assessments';
import paymentRoutes from './payments';
import settingsRoutes from './settings';
import dashboardRoutes from './dashboard';
import childrenRoutes from './children';
import supportRoutes from './support';
import usersRoutes from './users';
import assessmentTypesRoutes from './assessmentTypes';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'DesenvolveBem API'
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/assessments', assessmentRoutes);
router.use('/payments', paymentRoutes);
router.use('/settings', settingsRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/children', childrenRoutes);
router.use('/support', supportRoutes);
router.use('/users', usersRoutes);
router.use('/assessment-types', assessmentTypesRoutes);

export default router;
