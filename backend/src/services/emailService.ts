import { SystemSettingsModel } from '../models/SystemSettings';
import nodemailer from 'nodemailer';
import { config } from '../config/env';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

interface AssessmentData {
  id: number;
  access_code?: string | null;
  assessment_type_id: number;
  user_data?: string | Record<string, unknown> | null;
  time_spent_seconds?: number | null;
  score?: number | null;
  total_score?: number | null;
  percentage?: number | null;
  risk_level?: string | null;
  ai_report?: string | null;
  completed_at?: Date | string | null;
  created_at?: Date | string | null;
}

interface AssessmentTypeData {
  id?: number;
  name?: string;
  full_name?: string;
  slug?: string;
}

interface AnswerData {
  question_id?: number;
  answer_value?: number | null;
  value?: number | null;
  category?: string | null;
}

interface SMTPConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  from_name: string;
  from_email: string;
}

/**
 * Get SMTP configuration from system settings
 */
async function getSMTPConfig(): Promise<SMTPConfig | null> {
  try {
    const settings = await SystemSettingsModel.getAsObject();
    
    // Check if SMTP is enabled
    if (settings.smtp_enabled !== 'true') {
      console.log('[Email Service] SMTP is disabled in system settings');
      return null;
    }

    const host = settings.smtp_host;
    const port = settings.smtp_port;
    const secureSetting = settings.smtp_secure;
    const user = settings.smtp_user;
    const password = settings.smtp_password;
    const from_name = settings.smtp_from_name || 'DesenvolveBem';
    const from_email = settings.smtp_from_email;

    if (!host || !port || !user || !password || !from_email) {
      console.log('[Email Service] SMTP configuration is incomplete');
      return null;
    }

    const portNumber = Number(port);
    const isSecure = secureSetting === 'true' || portNumber === 465;

    return {
      host,
      port: portNumber,
      secure: isSecure,
      user,
      password,
      from_name,
      from_email,
    };
  } catch (error) {
    console.error('[Email Service] Error loading SMTP config:', error);
    return null;
  }
}

/**
 * Create nodemailer transporter from SMTP config
 */
async function createTransporter() {
  const config = await getSMTPConfig();
  
  if (!config) {
    return null;
  }

  const portNumber = Number(config.port);
  
  // Determine secure mode based on port
  let secureMode: boolean;
  let requireTLS: boolean | undefined;
  
  if (portNumber === 465) {
    secureMode = true; // SSL direct
    requireTLS = undefined;
  } else if (portNumber === 587) {
    secureMode = false; // STARTTLS
    requireTLS = true;
  } else {
    secureMode = config.secure;
    requireTLS = secureMode ? undefined : true;
  }

  return nodemailer.createTransport({
    host: config.host,
    port: portNumber,
    secure: secureMode,
    requireTLS: requireTLS,
    auth: {
      user: config.user,
      pass: config.password,
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 15000,
    tls: {
      rejectUnauthorized: process.env.NODE_ENV === 'production',
      minVersion: 'TLSv1.2',
    },
  });
}

/**
 * Send email using system SMTP configuration
 */
export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    const transporter = await createTransporter();
    
    if (!transporter) {
      console.log('[Email Service] Cannot send email: SMTP not configured or disabled');
      return false;
    }

    const config = await getSMTPConfig();
    if (!config) {
      return false;
    }

    const mailOptions = {
      from: `"${config.from_name}" <${config.from_email}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text || options.html.replace(/<[^>]*>/g, ''), // Strip HTML for text version
    };

    console.log('[Email Service] Sending email to:', options.to);
    console.log('[Email Service] Subject:', options.subject);

    const result = await transporter.sendMail(mailOptions);
    
    console.log('[Email Service] ✅ Email sent successfully');
    console.log('[Email Service] Message ID:', result.messageId);
    
    return true;
  } catch (error: unknown) {
    console.error('[Email Service] ❌ Error sending email:', error);
    if (error instanceof Error) {
      console.error('[Email Service] Error details:', error.message);
    }
    return false;
  }
}

/**
 * Send welcome email to new user
 */
export async function sendWelcomeEmail(userData: {
  name: string;
  email: string;
  role: string;
}) {
  const html = getWelcomeEmailTemplate(userData);
  
  return await sendEmail({
    to: userData.email,
    subject: 'Bem-vindo ao DesenvolveBem! 🎉',
    html,
  });
}

/**
 * Send login notification email
 */
export async function sendLoginNotificationEmail(userData: {
  name: string;
  email: string;
  ip: string;
  userAgent: string;
  timestamp: string;
}) {
  const html = getLoginNotificationEmailTemplate(userData);
  
  return await sendEmail({
    to: userData.email,
    subject: 'Notificação de Acesso - DesenvolveBem',
    html,
  });
}

/**
 * Welcome email HTML template
 */
function getWelcomeEmailTemplate(userData: { name: string; email: string; role: string }): string {
  const roleNames: Record<string, string> = {
    'admin': 'Administrador',
    'professional': 'Profissional',
    'parent': 'Responsável',
    'school': 'Escola',
  };

  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bem-vindo ao DesenvolveBem</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          <!-- Header with Gradient -->
          <tr>
            <td style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">
                🎉 Bem-vindo ao DesenvolveBem!
              </h1>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Olá <strong>${userData.name}</strong>,
              </p>
              
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                É um prazer ter você conosco! Sua conta foi criada com sucesso na plataforma DesenvolveBem.
              </p>

              <div style="background-color: #f0f9ff; border-left: 4px solid #3b82f6; padding: 20px; margin: 30px 0; border-radius: 4px;">
                <p style="margin: 0 0 10px 0; color: #1e40af; font-weight: 600; font-size: 14px;">
                  📋 DETALHES DA SUA CONTA
                </p>
                <p style="margin: 5px 0; color: #374151; font-size: 14px;">
                  <strong>Nome:</strong> ${userData.name}
                </p>
                <p style="margin: 5px 0; color: #374151; font-size: 14px;">
                  <strong>Email:</strong> ${userData.email}
                </p>
                <p style="margin: 5px 0; color: #374151; font-size: 14px;">
                  <strong>Perfil:</strong> ${roleNames[userData.role] || userData.role}
                </p>
              </div>

              <p style="margin: 30px 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Agora você pode acessar a plataforma e começar a utilizar todos os recursos disponíveis:
              </p>

              <ul style="margin: 20px 0; padding-left: 20px; color: #374151; font-size: 15px; line-height: 1.8;">
                <li>Realizar avaliações e triagens completas</li>
                <li>Acessar relatórios detalhados gerados por IA</li>
                <li>Utilizar jogos terapêuticos interativos</li>
                <li>Acompanhar o desenvolvimento e evolução</li>
                <li>Gerenciar múltiplos perfis e crianças</li>
              </ul>

              <!-- CTA Button -->
              <table role="presentation" style="width: 100%; margin: 30px 0;">
                <tr>
                  <td style="text-align: center;">
                    <a href="${config.cors.origin || process.env.FRONTEND_URL || 'http://localhost:8080'}/auth" 
                       style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
                      Acessar Plataforma
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 30px 0 0 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                Se você não criou esta conta, por favor, ignore este email ou entre em contato conosco.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                <strong>DesenvolveBem</strong>
              </p>
              <p style="margin: 0 0 10px 0; color: #9ca3af; font-size: 12px;">
                Plataforma de avaliação e desenvolvimento infantil
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                Este é um email automático. Por favor, não responda.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

/**
 * Login notification email HTML template
 */
function getLoginNotificationEmailTemplate(userData: {
  name: string;
  email: string;
  ip: string;
  userAgent: string;
  timestamp: string;
}): string {
  // Extract browser and OS from user agent
  const getBrowserInfo = (ua: string): string => {
    if (ua.includes('Chrome')) return 'Chrome';
    if (ua.includes('Firefox')) return 'Firefox';
    if (ua.includes('Safari')) return 'Safari';
    if (ua.includes('Edge')) return 'Edge';
    return 'Navegador desconhecido';
  };

  const browser = getBrowserInfo(userData.userAgent);
  const isMobile = /Mobile|Android|iPhone|iPad/.test(userData.userAgent);

  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Notificação de Acesso - DesenvolveBem</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 40px 30px; text-align: center;">
              <div style="width: 60px; height: 60px; margin: 0 auto 20px; background-color: rgba(255, 255, 255, 0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
                <span style="font-size: 30px;">🔐</span>
              </div>
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: bold;">
                Novo Acesso Detectado
              </h1>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Olá <strong>${userData.name}</strong>,
              </p>
              
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Detectamos um novo acesso à sua conta na plataforma DesenvolveBem.
              </p>

              <!-- Access Details Card -->
              <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; margin: 30px 0;">
                <h2 style="margin: 0 0 20px 0; color: #111827; font-size: 18px; font-weight: 600;">
                  📍 Detalhes do Acesso
                </h2>
                
                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Data e Hora:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${userData.timestamp}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Endereço IP:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px; font-family: monospace;">${userData.ip}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Navegador:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${browser}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Dispositivo:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${isMobile ? 'Mobile' : 'Desktop'}</span>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Security Alert -->
              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; margin: 30px 0; border-radius: 4px;">
                <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                  <strong>⚠️ Não foi você?</strong><br>
                  Se você não realizou este acesso, recomendamos que altere sua senha imediatamente e entre em contato conosco.
                </p>
              </div>

              <!-- CTA Button -->
              <table role="presentation" style="width: 100%; margin: 30px 0;">
                <tr>
                  <td style="text-align: center;">
                    <a href="${config.cors.origin || process.env.FRONTEND_URL || 'http://localhost:8080'}/dashboard/settings" 
                       style="display: inline-block; padding: 12px 24px; background-color: #6366f1; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; margin-right: 10px;">
                      Ver Configurações
                    </a>
                    <a href="${config.cors.origin || process.env.FRONTEND_URL || 'http://localhost:8080'}/dashboard" 
                       style="display: inline-block; padding: 12px 24px; background-color: #f3f4f6; color: #374151; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">
                      Ir para Dashboard
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 30px 0 0 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                Esta é uma notificação automática de segurança. Se você reconhece este acesso, pode ignorar este email.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                <strong>DesenvolveBem</strong>
              </p>
              <p style="margin: 0 0 10px 0; color: #9ca3af; font-size: 12px;">
                Protegendo sua conta e seus dados
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                Este é um email automático de segurança. Por favor, não responda.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

/**
 * Send assessment report email to user
 */
export async function sendAssessmentReportEmail(data: {
  userEmail: string;
  userName: string;
  assessment: AssessmentData;
  assessmentType: AssessmentTypeData;
  answers: AnswerData[];
  aiReport?: string | null;
}) {
  const html = getAssessmentReportEmailTemplate(data);
  
  return await sendEmail({
    to: data.userEmail,
    subject: `Relatório Completo - ${data.assessmentType?.full_name || 'Triagem'}`,
    html,
  });
}

/**
 * Generate assessment report email HTML template
 */
function getAssessmentReportEmailTemplate(data: {
  userName: string;
  assessment: AssessmentData;
  assessmentType: AssessmentTypeData;
  answers: AnswerData[];
  aiReport?: string | null;
}): string {
  const { userName, assessment, assessmentType, answers, aiReport } = data;
  
  // Parse user data
  let userData: Record<string, unknown> = {};
  if (assessment.user_data) {
    try {
      userData = typeof assessment.user_data === 'string' 
        ? JSON.parse(assessment.user_data) as Record<string, unknown>
        : assessment.user_data as Record<string, unknown>;
    } catch (e) {
      userData = {};
    }
  }
  
  const participantName = userData?.name || 'Participante';
  const participantAge = userData?.age || 'N/A';
  
  // Format dates
  const formatDate = (date: Date | string | null) => {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const formatTime = (seconds: number) => {
    if (!seconds) return '0 min';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} min ${secs}s`;
  };
  
  // Calculate risk level colors
  const getRiskLevelInfo = (riskLevel: string | null) => {
    if (!riskLevel) return { label: 'Não avaliado', color: '#6b7280', bgColor: '#f3f4f6' };
    
    const levels: Record<string, { label: string; color: string; bgColor: string }> = {
      'low': { label: 'Baixo', color: '#059669', bgColor: '#d1fae5' },
      'moderate': { label: 'Moderado', color: '#d97706', bgColor: '#fef3c7' },
      'elevated': { label: 'Elevado', color: '#ea580c', bgColor: '#fed7aa' },
      'high': { label: 'Alto', color: '#dc2626', bgColor: '#fee2e2' },
    };
    
    return levels[riskLevel.toLowerCase()] || { label: riskLevel, color: '#6b7280', bgColor: '#f3f4f6' };
  };
  
  const riskInfo = getRiskLevelInfo(assessment.risk_level || null);
  const percentage = assessment.percentage || 0;
  const score = assessment.score || 0;
  const totalScore = assessment.total_score || 0;
  
  // Calculate category scores from answers
  const categoryMap: Record<string, { score: number; count: number }> = {};
  answers.forEach((answer: AnswerData) => {
    const category = answer.category || 'geral';
    if (!categoryMap[category]) {
      categoryMap[category] = { score: 0, count: 0 };
    }
    const answerValue = Number(answer.answer_value ?? answer.value ?? 0);
    categoryMap[category].score += answerValue;
    categoryMap[category].count += 1;
  });
  
  const categoryScores = Object.entries(categoryMap).map(([key, data]) => {
    const maxScore = data.count * 4;
    const percentage = maxScore > 0 ? (data.score / maxScore) * 100 : 0;
    return {
      name: key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' '),
      score: data.score,
      maxScore,
      percentage: Math.round(percentage),
    };
  });
  
  const frontendUrl = process.env.FRONTEND_URL || 'https://desenvolvebem.com.br';
  const reportUrl = assessment.access_code 
    ? `${frontendUrl}/avaliacao/consultar?code=${assessment.access_code}`
    : `${frontendUrl}/avaliacao/relatorio/${assessment.id}`;
  
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Relatório Completo - ${assessmentType?.full_name || 'Triagem'}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 800px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">
                📊 Relatório Completo da Triagem
              </h1>
              <p style="margin: 10px 0 0 0; color: rgba(255, 255, 255, 0.9); font-size: 16px;">
                ${assessmentType?.full_name || assessmentType?.name || 'Triagem'}
              </p>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Olá <strong>${userName}</strong>,
              </p>
              
              <p style="margin: 0 0 30px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Segue o relatório completo da triagem vinculada à sua conta. Este documento contém todos os detalhes da avaliação realizada.
              </p>

              <!-- Participant Info -->
              <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 30px 0;">
                <h2 style="margin: 0 0 15px 0; color: #111827; font-size: 18px; font-weight: 600;">
                  👤 Informações do Participante
                </h2>
                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Nome:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${participantName}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Idade:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${participantAge} anos</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Data da Triagem:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${formatDate((assessment.completed_at ?? assessment.created_at) ?? null)}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Tempo de Resposta:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${formatTime(assessment.time_spent_seconds || 0)}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Código de Acesso:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px; font-family: monospace; font-weight: 600;">${assessment.access_code || assessment.id}</span>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Risk Level Card -->
              <div style="background-color: ${riskInfo.bgColor}; border: 2px solid ${riskInfo.color}; border-radius: 12px; padding: 30px; margin: 30px 0; text-align: center;">
                <div style="margin-bottom: 15px;">
                  <span style="display: inline-block; padding: 8px 20px; background-color: ${riskInfo.color}; color: #ffffff; border-radius: 20px; font-weight: 600; font-size: 18px;">
                    Indicação ${riskInfo.label}
                  </span>
                </div>
                <p style="margin: 15px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                  ${assessment.risk_level === 'low' 
                    ? 'Os resultados indicam um nível de risco baixo. Continue monitorando o desenvolvimento.' 
                    : assessment.risk_level === 'moderate'
                    ? 'Os resultados indicam um nível de risco moderado. Recomenda-se acompanhamento e observação contínua.'
                    : assessment.risk_level === 'elevated'
                    ? 'Os resultados indicam um nível de risco elevado. Recomenda-se buscar avaliação profissional.'
                    : 'Os resultados indicam um nível de risco alto. É altamente recomendável buscar avaliação profissional especializada.'}
                </p>
                <div style="margin-top: 20px;">
                  <p style="margin: 0; color: #6b7280; font-size: 14px;">
                    Pontuação: <strong style="color: ${riskInfo.color};">${score}</strong> de <strong>${totalScore}</strong> pontos
                  </p>
                  <p style="margin: 5px 0 0 0; color: #6b7280; font-size: 14px;">
                    Percentual: <strong style="color: ${riskInfo.color};">${Math.round(percentage)}%</strong>
                  </p>
                </div>
              </div>

              <!-- Category Scores -->
              ${categoryScores.length > 0 ? `
              <div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 25px; margin: 30px 0;">
                <h2 style="margin: 0 0 20px 0; color: #111827; font-size: 20px; font-weight: 600;">
                  📈 Pontuação por Categoria
                </h2>
                ${categoryScores.map(cat => `
                  <div style="margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #e5e7eb;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                      <span style="color: #374151; font-size: 15px; font-weight: 500;">${cat.name}</span>
                      <span style="color: #6366f1; font-size: 18px; font-weight: 600;">${cat.percentage}%</span>
                    </div>
                    <div style="background-color: #f3f4f6; border-radius: 4px; height: 8px; overflow: hidden; margin-bottom: 5px;">
                      <div style="background: linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%); height: 100%; width: ${cat.percentage}%;"></div>
                    </div>
                    <p style="margin: 0; color: #6b7280; font-size: 13px;">
                      ${cat.score} de ${cat.maxScore} pontos
                    </p>
                  </div>
                `).join('')}
              </div>
              ` : ''}

              <!-- AI Report -->
              ${aiReport ? `
              <div style="background: linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%); border: 2px solid #a78bfa; border-radius: 12px; padding: 25px; margin: 30px 0;">
                <div style="display: flex; align-items: center; margin-bottom: 20px;">
                  <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%); border-radius: 10px; display: flex; align-items: center; justify-content: center; margin-right: 15px;">
                    <span style="font-size: 20px;">🤖</span>
                  </div>
                  <div>
                    <h2 style="margin: 0; color: #111827; font-size: 20px; font-weight: 600;">
                      Análise Detalhada por Inteligência Artificial
                    </h2>
                    <p style="margin: 5px 0 0 0; color: #6b7280; font-size: 14px;">
                      Interpretação personalizada baseada nas respostas fornecidas
                    </p>
                  </div>
                </div>
                <div style="background-color: rgba(255, 255, 255, 0.7); border-radius: 8px; padding: 20px; border: 1px solid #c4b5fd;">
                  <div style="color: #374151; font-size: 14px; line-height: 1.8; white-space: pre-wrap;">
${aiReport}
                  </div>
                </div>
              </div>
              ` : ''}

              <!-- Recommendations -->
              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 30px 0; border-radius: 4px;">
                <h3 style="margin: 0 0 15px 0; color: #92400e; font-size: 16px; font-weight: 600;">
                  💡 Recomendações Importantes
                </h3>
                <ul style="margin: 0; padding-left: 20px; color: #78350f; font-size: 14px; line-height: 1.8;">
                  <li>Este relatório é uma ferramenta de triagem e não substitui uma avaliação profissional completa</li>
                  <li>Consulte um profissional qualificado (médico, psicólogo, neuropsicólogo) para uma avaliação detalhada</li>
                  <li>Mantenha este relatório para acompanhamento e discussão com profissionais de saúde</li>
                  <li>Continue monitorando o desenvolvimento e observe mudanças ao longo do tempo</li>
                </ul>
              </div>

              <!-- CTA Button -->
              <table role="presentation" style="width: 100%; margin: 30px 0;">
                <tr>
                  <td style="text-align: center;">
                    <a href="${reportUrl}" 
                       style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
                      Ver Relatório Completo Online
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 30px 0 0 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                Este relatório foi enviado automaticamente após a vinculação da triagem à sua conta. Você pode acessá-lo a qualquer momento através do link acima ou na seção "Minhas Triagens" do seu dashboard.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                <strong>DesenvolveBem</strong>
              </p>
              <p style="margin: 0 0 10px 0; color: #9ca3af; font-size: 12px;">
                Plataforma de avaliação e desenvolvimento infantil
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                Este é um email automático. Por favor, não responda.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}
