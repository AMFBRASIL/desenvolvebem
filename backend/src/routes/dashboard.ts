import { Router } from 'express';
import { DashboardController } from '../controllers/dashboardController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get responsible dashboard data
router.get('/responsible', authenticate, DashboardController.getResponsibleDashboard);

// Professional routes - more specific routes first
// Get professional sales and commissions data
router.get('/professional/sales', authenticate, DashboardController.getProfessionalSales);

// Request professional withdrawal
router.post('/professional/withdraw', authenticate, DashboardController.requestWithdrawal);

// Register as affiliate (for professionals and parents)
router.post('/affiliate/register', authenticate, DashboardController.registerAsAffiliate);

// Get professional dashboard data (less specific, comes after specific routes)
router.get('/professional', authenticate, DashboardController.getProfessionalDashboard);

// Get school dashboard data
router.get('/school', authenticate, DashboardController.getSchoolDashboard);

// Get admin dashboard data
router.get('/admin', authenticate, DashboardController.getAdminDashboard);

export default router;
