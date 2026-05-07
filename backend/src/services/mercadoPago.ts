import { MercadoPagoConfig, Payment, Preference } from 'mercadopago';
import { config } from '../config/env';

// Initialize Mercado Pago client
const client = new MercadoPagoConfig({
  accessToken: config.mercadoPago.accessToken,
  options: {
    timeout: 5000,
    // Removed fixed idempotencyKey to allow new payments each time
  },
});

const payment = new Payment(client);
const preference = new Preference(client);

export interface PaymentRequest {
  assessmentId: number;
  amount: number;
  description: string;
  payerEmail: string;
  payerName: string;
  backUrl?: string;
  successUrl?: string;
  failureUrl?: string;
  pendingUrl?: string;
}

export interface PaymentResponse {
  id: string;
  status: string;
  statusDetail: string;
  initPoint?: string;
  sandboxInitPoint?: string;
}

export interface PixPaymentRequest {
  assessmentId: number;
  amount: number;
  description: string;
  payerEmail: string;
  payerName: string;
  payerCpf?: string;
}

export interface PixPaymentResponse {
  id: string;
  status: string;
  statusDetail: string;
  qrCode: string; // Pix copy and paste code
  qrCodeBase64: string; // QR Code image in base64
  ticketUrl?: string;
  transactionAmount: number;
  dateCreated: string;
  dateOfExpiration?: string;
}

/**
 * Create a payment preference for an assessment
 */
export async function createPaymentPreference(
  data: PaymentRequest
): Promise<PaymentResponse> {
  try {
    const preferenceData = {
      items: [
        {
          id: `assessment_${data.assessmentId}`,
          title: data.description,
          quantity: 1,
          unit_price: typeof data.amount === 'string' ? parseFloat(data.amount) : Number(data.amount),
          currency_id: 'BRL',
        },
      ],
      payer: {
        name: data.payerName,
        email: data.payerEmail,
      },
      back_urls: {
        success: data.successUrl || `${data.backUrl}/success`,
        failure: data.failureUrl || `${data.backUrl}/failure`,
        pending: data.pendingUrl || `${data.backUrl}/pending`,
      },
      auto_return: 'approved',
      external_reference: `assessment_${data.assessmentId}`,
      notification_url: process.env.API_URL 
        ? `${process.env.API_URL}/api/payments/webhook`
        : config.cors.origin 
          ? `${config.cors.origin}/api/payments/webhook`
          : 'http://localhost:3001/api/payments/webhook',
      statement_descriptor: 'DESENVOLVEBEM',
      metadata: {
        assessment_id: data.assessmentId,
      },
    };

    const response = await preference.create({ body: preferenceData });

    return {
      id: response.id || '',
      status: 'pending',
      statusDetail: 'pending',
      initPoint: response.init_point,
      sandboxInitPoint: response.sandbox_init_point,
    };
  } catch (error: any) {
    console.error('Error creating Mercado Pago preference:', error);
    throw new Error(`Failed to create payment preference: ${error.message}`);
  }
}

/**
 * Get payment status by ID
 */
export async function getPaymentStatus(paymentId: string): Promise<any> {
  try {
    const response = await payment.get({ id: paymentId });
    return response;
  } catch (error: any) {
    console.error('Error getting payment status:', error);
    throw new Error(`Failed to get payment status: ${error.message}`);
  }
}

/**
 * Create a PIX payment and generate QR Code
 */
export async function createPixPayment(
  data: PixPaymentRequest
): Promise<PixPaymentResponse> {
  try {
    // Validate required fields
    if (!data.payerName || !data.payerEmail) {
      console.error('[createPixPayment] ❌ Missing required fields:', {
        hasPayerName: !!data.payerName,
        hasPayerEmail: !!data.payerEmail,
      });
      throw new Error('Nome e e-mail do pagador são obrigatórios');
    }

    // Trim and validate email format
    const trimmedEmail = String(data.payerEmail).trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(trimmedEmail)) {
      console.error('[createPixPayment] ❌ Invalid email format:', trimmedEmail);
      throw new Error(`E-mail do pagador inválido: "${trimmedEmail}". Formato esperado: exemplo@dominio.com`);
    }

    console.log('[createPixPayment] ✅ Valid email:', trimmedEmail);

    // Ensure amount is a number and round to 2 decimal places (MercadoPago requirement)
    let amount = typeof data.amount === 'string' ? parseFloat(data.amount) : Number(data.amount);
    if (isNaN(amount) || amount <= 0) {
      throw new Error('Valor do pagamento deve ser um número positivo');
    }
    
    // Round to 2 decimal places to avoid floating point precision issues
    // MercadoPago requires exactly 2 decimal places
    amount = Math.round(amount * 100) / 100;
    
    // Validate amount is within MercadoPago limits (min 0.01, max 999999)
    if (amount < 0.01) {
      throw new Error('Valor do pagamento deve ser no mínimo R$ 0,01');
    }
    if (amount > 999999) {
      throw new Error('Valor do pagamento excede o limite máximo');
    }
    
    console.log('[createPixPayment] Amount processed:', {
      original: data.amount,
      parsed: amount,
      formatted: amount.toFixed(2),
    });

    // Split payer name into first and last name
    const payerName = data.payerName.trim() || 'Cliente';
    const nameParts = payerName.split(' ');
    const firstName = nameParts[0] || 'Cliente';
    const lastName = nameParts.slice(1).join(' ') || firstName;

    // Generate unique external reference with timestamp to ensure unique payments
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 15);
    const uniqueExternalRef = `assessment_${data.assessmentId}_${timestamp}_${randomSuffix}`;

    // Ensure amount is a valid number with exactly 2 decimal places for MercadoPago
    // MercadoPago requires transaction_amount to be a number (not string) with max 2 decimals
    const transactionAmount = Number(amount.toFixed(2));
    
    console.log('[createPixPayment] Final transaction amount for MercadoPago:', {
      amount,
      transactionAmount,
      type: typeof transactionAmount,
      isNumber: typeof transactionAmount === 'number',
      isFinite: Number.isFinite(transactionAmount),
      stringValue: transactionAmount.toString(),
    });

    const paymentData = {
      transaction_amount: transactionAmount,
      description: data.description,
      payment_method_id: 'pix',
      payer: {
        email: trimmedEmail, // Use validated and trimmed email
        first_name: firstName,
        last_name: lastName,
        ...(data.payerCpf && {
          identification: {
            type: 'CPF',
            number: data.payerCpf.replace(/\D/g, ''), // Remove non-digits
          },
        }),
      },
      external_reference: uniqueExternalRef,
      metadata: {
        assessment_id: data.assessmentId,
        timestamp: timestamp,
      },
    };

    // Generate unique idempotency key for each payment request
    // This ensures each call creates a new payment, not a duplicate
    const idempotencyKey = `pix_${data.assessmentId}_${timestamp}_${randomSuffix}`;
    
    console.log('Creating PIX payment with idempotency key:', idempotencyKey);
    
    const response = await payment.create({ 
      body: paymentData,
      requestOptions: {
        idempotencyKey: idempotencyKey,
      },
    });

    // Log response for debugging
    console.log('Mercado Pago PIX payment response:', JSON.stringify(response, null, 2));

    // Extract PIX QR Code data
    const pointOfInteraction = response.point_of_interaction;
    const transactionData = pointOfInteraction?.transaction_data;

    if (!transactionData) {
      console.error('PIX transaction data not found. Full response:', JSON.stringify(response, null, 2));
      throw new Error('PIX QR Code data not found in response. Verifique se a chave PIX está cadastrada no Mercado Pago.');
    }

    if (!transactionData.qr_code && !transactionData.qr_code_base64) {
      console.error('QR Code fields missing. Transaction data:', JSON.stringify(transactionData, null, 2));
      throw new Error('QR Code não foi gerado. Verifique as configurações do Mercado Pago.');
    }

    return {
      id: String(response.id || ''),
      status: response.status || '',
      statusDetail: response.status_detail || '',
      qrCode: transactionData.qr_code || '',
      qrCodeBase64: transactionData.qr_code_base64 || '',
      ticketUrl: transactionData.ticket_url || undefined,
      transactionAmount: response.transaction_amount || data.amount,
      dateCreated: response.date_created || new Date().toISOString(),
      dateOfExpiration: (transactionData as any).date_of_expiration || undefined,
    };
  } catch (error: any) {
    console.error('Error creating PIX payment:', error);
    console.error('Error details:', {
      message: error.message,
      cause: error.cause,
      stack: error.stack,
    });
    
    // Provide more helpful error messages
    if (error.message?.includes('split')) {
      throw new Error('Dados do pagador inválidos. Verifique se o nome está preenchido.');
    }
    
    if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
      throw new Error('Credenciais do Mercado Pago inválidas. Verifique o Access Token no arquivo .env');
    }
    
    throw new Error(`Failed to create PIX payment: ${error.message || 'Erro desconhecido'}`);
  }
}

/**
 * Verify webhook signature (if needed)
 */
export function verifyWebhookSignature(data: any, signature: string): boolean {
  // Implement webhook signature verification if needed
  // For now, we'll trust the webhook from Mercado Pago
  return true;
}
