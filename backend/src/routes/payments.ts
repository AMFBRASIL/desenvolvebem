import { Router } from 'express';
import { mercadoPagoWebhook, verifyPayment, getAllPayments } from '../controllers/paymentController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Webhook (no auth needed - Mercado Pago calls this)
router.post('/webhook', mercadoPagoWebhook);

// Verify payment status
router.get('/verify', verifyPayment);

// Get all payments (admin only)
router.get('/', authenticate, getAllPayments);

export default router;
