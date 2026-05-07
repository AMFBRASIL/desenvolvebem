import { Router } from 'express';
import {
  getAssessmentTypes,
  getAssessmentTypeBySlug,
  createAssessment,
  createPublicAssessment,
  getUserAssessments,
  getAssessmentById,
  getAssessmentByIdPublic,
  getAssessmentByCode,
  saveAssessmentAnswers,
  saveAssessmentAnswersPublic,
  createAssessmentPayment,
  createAssessmentPixPayment,
  createAssessmentPixPaymentPublic,
  markAssessmentAsPaid,
  linkAssessmentByCode,
  getAssessmentRecommendation,
} from '../controllers/assessmentController';
import { checkAssessmentPayment, checkAssessmentPaymentPublic } from '../controllers/paymentController';
import { generateAssessmentAIReport, getAssessmentAIReport } from '../controllers/aiController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/types', getAssessmentTypes);
router.get('/types/:slug', getAssessmentTypeBySlug);
router.get('/consultar/:code', getAssessmentByCode); // Public endpoint for consultation by code
router.post('/public', createPublicAssessment); // Public endpoint for creating assessments without auth
router.post('/assistant/recommend', getAssessmentRecommendation); // Public endpoint for AI assistant recommendation
router.put('/:id/answers/public', saveAssessmentAnswersPublic); // Public endpoint for saving answers without auth
router.get('/:id/public', getAssessmentByIdPublic); // Public endpoint for getting assessment by ID without auth
router.post('/:id/payment/pix/public', createAssessmentPixPaymentPublic); // Public endpoint for creating PIX payment without auth
router.get('/:id/payment/check/public', checkAssessmentPaymentPublic); // Public endpoint for checking payment status without auth

// Protected routes
router.use(authenticate);

router.post('/', createAssessment);
router.post('/link', linkAssessmentByCode);
router.get('/', getUserAssessments);

// Specific routes must come before generic :id route
router.get('/:id/payment/check', checkAssessmentPayment);
router.post('/:id/payment/pix', createAssessmentPixPayment);
router.post('/:id/payment', createAssessmentPayment);

// LOG ANTES DE CHAMAR O HANDLER
router.put('/:id/answers', (req, res, next) => {
  console.log('\n');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log('████ [ROUTE] 🎯 PUT /:id/answers - ROTA INTERCEPTADA ████');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log(`[ROUTE] Timestamp: ${new Date().toISOString()}`);
  console.log(`[ROUTE] Method: ${req.method}`);
  console.log(`[ROUTE] URL: ${req.url}`);
  console.log(`[ROUTE] Path: ${req.path}`);
  console.log(`[ROUTE] Params:`, req.params);
  console.log(`[ROUTE] Body keys:`, Object.keys(req.body || {}));
  console.log(`[ROUTE] Has user:`, !!(req as any).user);
  console.log(`[ROUTE] User ID:`, (req as any).user?.id);
  console.log('');
  next();
}, saveAssessmentAnswers);
router.post('/:id/mark-paid', markAssessmentAsPaid);
router.post('/:id/ai-report', generateAssessmentAIReport);
router.get('/:id/ai-report', getAssessmentAIReport);

// Generic :id route must come last
router.get('/:id', getAssessmentById);

export default router;
