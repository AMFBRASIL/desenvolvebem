import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { AssessmentModel } from '../models/Assessment';
import { getPaymentStatus } from '../services/mercadoPago';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

// Webhook handler for Mercado Pago
export const mercadoPagoWebhook = asyncHandler(async (req: Request, res: Response) => {
  const { type, data } = req.body;

  console.log('Mercado Pago webhook received:', { type, data });

  if (type === 'payment') {
    const paymentId = data.id;
    
    try {
      // Get payment details
      const payment = await getPaymentStatus(paymentId);
      
      // Extract assessment ID from external_reference or metadata
      const externalRef = payment.external_reference || '';
      const assessmentIdMatch = externalRef.match(/assessment_(\d+)/);
      
      if (assessmentIdMatch) {
        const assessmentId = parseInt(assessmentIdMatch[1]);
        
        // Check payment status
        if (payment.status === 'approved') {
          // Mark assessment as paid and change status to completed
          await AssessmentModel.update(assessmentId, { 
            is_paid: true,
            status: 'completed', // Change status from 'pending' to 'completed' after payment
          });
          
          // AI report should already be generated when assessment was completed
          // No need to generate again here
          
          console.log(`Assessment ${assessmentId} marked as paid and completed`);
        }
      }
    } catch (error) {
      console.error('Error processing webhook:', error);
    }
  }

  res.status(200).json({ received: true });
});

// Verify payment status
export const verifyPayment = asyncHandler(async (req: Request, res: Response) => {
  const { payment_id, assessment_id } = req.query;

  if (!payment_id || !assessment_id) {
    return res.status(400).json({ success: false, error: 'Missing parameters' });
  }

  try {
    const payment = await getPaymentStatus(payment_id as string);
    const assessment = await AssessmentModel.findById(parseInt(assessment_id as string));

    if (!assessment) {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }

    // If payment is approved, mark assessment as paid and change status to completed
    if (payment.status === 'approved' && !assessment.is_paid) {
      await AssessmentModel.update(assessment.id, { 
        is_paid: true,
        status: 'completed', // Change status from 'pending' to 'completed' after payment
        payment_transaction_id: payment_id as string,
      });
      
      // AI report should already be generated when assessment was completed
      // No need to generate again here
    }

    // Get updated assessment
    const updatedAssessment = await AssessmentModel.findById(assessment.id);

    res.json({
      success: true,
      data: {
        payment_status: payment.status,
        assessment_paid: updatedAssessment?.is_paid || false,
        payment_authorized: payment.status === 'approved',
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Check assessment payment status (public - no authentication required)
export const checkAssessmentPaymentPublic = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const assessment = await AssessmentModel.findById(parseInt(id));
  
  if (!assessment) {
    return res.status(404).json({ success: false, error: 'Assessment not found' });
  }

  // No ownership verification for public access
  // If there's a payment preference ID, check with Mercado Pago
  if (assessment.payment_preference_id) {
    try {
      const payment = await getPaymentStatus(assessment.payment_preference_id);
      
      // If payment is approved but assessment not marked as paid, update it
      if (payment.status === 'approved' && !assessment.is_paid) {
        await AssessmentModel.update(assessment.id, { 
          is_paid: true,
          status: 'completed', // Change status from 'pending' to 'completed' after payment
          payment_transaction_id: String(payment.id || assessment.payment_preference_id),
        });
        
        // AI report should already be generated when assessment was completed
        // No need to generate again here
        
        // Get updated assessment
        const updatedAssessment = await AssessmentModel.findById(assessment.id);
        return res.json({
          success: true,
          data: {
            is_paid: true,
            payment_status: 'approved',
            payment_authorized: true,
            assessment: updatedAssessment,
          },
        });
      }
    } catch (error: any) {
      console.error('Error checking payment with Mercado Pago:', error);
      // Continue to return database status if Mercado Pago check fails
    }
  }

  res.json({
    success: true,
    data: {
      is_paid: assessment.is_paid,
      payment_status: assessment.is_paid ? 'approved' : 'pending',
      payment_authorized: assessment.is_paid,
      assessment: assessment,
    },
  });
});

// Check assessment payment status (authenticated)
export const checkAssessmentPayment = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const { id } = req.params;

  const assessment = await AssessmentModel.findById(parseInt(id));
  
  if (!assessment) {
    return res.status(404).json({ success: false, error: 'Assessment not found' });
  }

  // Verify ownership
  if (assessment.user_id !== userId) {
    return res.status(403).json({ success: false, error: 'Access denied' });
  }

  // If there's a payment preference ID, check with Mercado Pago
  if (assessment.payment_preference_id) {
    try {
      const payment = await getPaymentStatus(assessment.payment_preference_id);
      
      // If payment is approved but assessment not marked as paid, update it
      if (payment.status === 'approved' && !assessment.is_paid) {
        await AssessmentModel.update(assessment.id, { 
          is_paid: true,
          status: 'completed', // Change status from 'pending' to 'completed' after payment
          payment_transaction_id: String(payment.id || assessment.payment_preference_id),
        });
        
        // AI report should already be generated when assessment was completed
        // No need to generate again here
        
        // Get updated assessment
        const updatedAssessment = await AssessmentModel.findById(assessment.id);
        return res.json({
          success: true,
          data: {
            is_paid: true,
            payment_status: 'approved',
            payment_authorized: true,
            assessment: updatedAssessment,
          },
        });
      }
    } catch (error: any) {
      console.error('Error checking payment with Mercado Pago:', error);
      // Continue to return database status if Mercado Pago check fails
    }
  }

  res.json({
    success: true,
    data: {
      is_paid: assessment.is_paid,
      payment_status: assessment.is_paid ? 'approved' : 'pending',
      payment_authorized: assessment.is_paid,
      assessment: assessment,
    },
  });
});

// Get all payments (admin only)
export const getAllPayments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userRole = req.user?.role?.slug;
  
  // Only admin can access
  if (userRole !== 'admin') {
    return res.status(403).json({ success: false, error: 'Acesso negado. Apenas administradores podem visualizar todos os pagamentos.' });
  }

  try {
    // Get all paid assessments with related information
    const [payments] = await pool.query(`
      SELECT 
        a.id as assessment_id,
        a.payment_transaction_id,
        a.payment_preference_id,
        a.paid_at,
        a.created_at as assessment_created_at,
        a.status as assessment_status,
        a.access_code,
        at.name as assessment_type_name,
        at.slug as assessment_type_slug,
        at.price as assessment_price,
        c.name as child_name,
        c.birth_date as child_birth_date,
        u.id as user_id,
        u.name as user_name,
        u.email as user_email,
        u.phone as user_phone
      FROM assessments a
      LEFT JOIN assessment_types at ON a.assessment_type_id = at.id
      LEFT JOIN children c ON a.child_id = c.id
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.is_paid = 1 AND a.paid_at IS NOT NULL
      ORDER BY a.paid_at DESC
    `) as any[];

    // Format payments data
    const formattedPayments = payments.map((payment: any) => ({
      id: payment.assessment_id,
      assessmentId: payment.assessment_id,
      transactionId: payment.payment_transaction_id,
      preferenceId: payment.payment_preference_id,
      amount: Number(payment.assessment_price || 0),
      paidAt: payment.paid_at ? new Date(payment.paid_at).toISOString() : null,
      createdAt: payment.assessment_created_at ? new Date(payment.assessment_created_at).toISOString() : null,
      status: payment.assessment_status,
      accessCode: payment.access_code,
      assessmentType: {
        name: payment.assessment_type_name,
        slug: payment.assessment_type_slug,
      },
      child: {
        name: payment.child_name,
        birthDate: payment.child_birth_date,
      },
      user: {
        id: payment.user_id,
        name: payment.user_name,
        email: payment.user_email,
        phone: payment.user_phone,
      },
    }));

    res.json({
      success: true,
      data: formattedPayments,
    });
  } catch (error: any) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ success: false, error: 'Erro ao buscar pagamentos' });
  }
});
