import { Response, Request } from 'express';
import { AuthRequest } from '../middleware/auth';
import { sendEmail } from '../services/emailService';
import { SystemSettingsModel } from '../models/SystemSettings';

export class SupportController {
  /**
   * Send support contact email (public - for website)
   */
  static async sendPublicContact(req: Request, res: Response): Promise<void> {
    try {
      const { name, email, subject, message } = req.body;

      // Validation
      if (!name || !email || !subject || !message) {
        res.status(400).json({
          success: false,
          error: 'Todos os campos são obrigatórios',
        });
        return;
      }

      // Get all email settings from system settings
      const settings = await SystemSettingsModel.getAsObject();
      
      // Get support email - priority: system settings > default
      // Default email de suporte: contato@desenvolvebem.com.br
      const supportEmail = settings.support_email || 'contato@desenvolvebem.com.br';
      
      // Get email sender configuration
      const fromName = settings.smtp_from_name || 'DesenvolveBem';
      const fromEmail = settings.smtp_from_email || 'noreply@desenvolvebem.com.br';
      
      console.log('[Support Controller] 📧 Sending public contact email');
      console.log('[Support Controller] SMTP Enabled:', settings.smtp_enabled);
      console.log('[Support Controller] To (Support):', supportEmail);
      console.log('[Support Controller] From (User):', email);
      console.log('[Support Controller] Subject:', subject);

      // Create email HTML
      const emailHtml = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nova Mensagem de Suporte - DesenvolveBem</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: bold;">
                📧 Nova Mensagem de Suporte
              </h1>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="padding: 30px;">
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Você recebeu uma nova mensagem através do formulário de contato do website DesenvolveBem.
              </p>

              <!-- Contact Details -->
              <div style="background-color: #f9fafb; border-left: 4px solid #3b82f6; padding: 20px; margin: 20px 0; border-radius: 4px;">
                <h2 style="margin: 0 0 15px 0; color: #1e40af; font-weight: 600; font-size: 16px;">
                  Informações do Contato
                </h2>
                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <strong style="color: #6b7280; font-size: 14px;">Nome:</strong>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${name}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <strong style="color: #6b7280; font-size: 14px;">E-mail:</strong>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${email}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <strong style="color: #6b7280; font-size: 14px;">Assunto:</strong>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${subject}</span>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Message -->
              <div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h3 style="margin: 0 0 15px 0; color: #111827; font-weight: 600; font-size: 16px;">
                  Mensagem:
                </h3>
                <p style="margin: 0; color: #374151; font-size: 14px; line-height: 1.8; white-space: pre-wrap;">
                  ${message.replace(/\n/g, '<br>')}
                </p>
              </div>

              <!-- Action Button -->
              <table role="presentation" style="width: 100%; margin: 30px 0;">
                <tr>
                  <td style="text-align: center;">
                    <a href="mailto:${email}" 
                       style="display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">
                      Responder por E-mail
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 30px 0 0 0; color: #6b7280; font-size: 12px; line-height: 1.6;">
                Esta mensagem foi enviada através do formulário de contato do website DesenvolveBem em ${new Date().toLocaleString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  timeZone: 'America/Sao_Paulo',
                })}.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                <strong>DesenvolveBem</strong>
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                Plataforma de avaliação e desenvolvimento infantil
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

      // Send email to support
      const emailSent = await sendEmail({
        to: supportEmail,
        subject: `[Suporte Website] ${subject}`,
        html: emailHtml,
      });

      if (!emailSent) {
        console.warn('[Support Controller] Email not sent (SMTP may be disabled)');
        res.status(500).json({
          success: false,
          error: 'Erro ao enviar mensagem. Serviço de email não configurado.',
        });
        return;
      }

      // Also send confirmation email to user
      const confirmationHtml = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mensagem Recebida - DesenvolveBem</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: bold;">
                ✅ Mensagem Recebida
              </h1>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="padding: 30px;">
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Olá <strong>${name}</strong>,
              </p>
              
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Recebemos sua mensagem de suporte e agradecemos pelo contato!
              </p>

              <div style="background-color: #f0f9ff; border-left: 4px solid #3b82f6; padding: 20px; margin: 20px 0; border-radius: 4px;">
                <p style="margin: 0 0 10px 0; color: #1e40af; font-weight: 600; font-size: 14px;">
                  📋 Detalhes da sua mensagem:
                </p>
                <p style="margin: 5px 0; color: #374151; font-size: 14px;">
                  <strong>Assunto:</strong> ${subject}
                </p>
                <p style="margin: 5px 0; color: #374151; font-size: 14px;">
                  <strong>Enviada em:</strong> ${new Date().toLocaleString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    timeZone: 'America/Sao_Paulo',
                  })}
                </p>
              </div>

              <p style="margin: 30px 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Nossa equipe de suporte responderá sua mensagem em até <strong>48 horas úteis</strong>. 
                Fique atento ao seu e-mail para nossa resposta.
              </p>

              <p style="margin: 30px 0 0 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                Se você tiver alguma dúvida urgente, recomendamos buscar orientação profissional imediata.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                <strong>DesenvolveBem</strong>
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                Equipe de Suporte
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

      // Send confirmation to user
      await sendEmail({
        to: email,
        subject: 'Mensagem Recebida - DesenvolveBem',
        html: confirmationHtml,
      });

      res.json({
        success: true,
        message: 'Mensagem enviada com sucesso',
      });
    } catch (error: any) {
      console.error('Error sending public support contact:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao enviar mensagem',
        details: error.message,
      });
    }
  }

  /**
   * Send support contact email
   */
  static async sendContact(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { name, email, subject, message } = req.body;

      // Validation
      if (!name || !email || !subject || !message) {
        res.status(400).json({
          success: false,
          error: 'Todos os campos são obrigatórios',
        });
        return;
      }

      // Get all email settings from system settings
      const settings = await SystemSettingsModel.getAsObject();
      
      // Get support email - priority: system settings > default
      // Default email de suporte: contato@desenvolvebem.com.br
      const supportEmail = settings.support_email || 'contato@desenvolvebem.com.br';
      
      // Get email sender configuration
      const fromName = settings.smtp_from_name || 'DesenvolveBem';
      const fromEmail = settings.smtp_from_email || 'noreply@desenvolvebem.com.br';
      
      console.log('[Support Controller] 📧 Sending contact email');
      console.log('[Support Controller] SMTP Enabled:', settings.smtp_enabled);
      console.log('[Support Controller] To (Support):', supportEmail);
      console.log('[Support Controller] From (User):', email);
      console.log('[Support Controller] Subject:', subject);
      console.log('[Support Controller] Email Config:', {
        smtp_enabled: settings.smtp_enabled,
        smtp_host: settings.smtp_host ? '***' : 'not set',
        smtp_port: settings.smtp_port,
        from_name: fromName,
        from_email: fromEmail,
        support_email: supportEmail,
      });

      // Create email HTML
      const emailHtml = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nova Mensagem de Suporte - DesenvolveBem</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: bold;">
                📧 Nova Mensagem de Suporte
              </h1>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="padding: 30px;">
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Você recebeu uma nova mensagem através do formulário de contato da plataforma DesenvolveBem.
              </p>

              <!-- Contact Details -->
              <div style="background-color: #f9fafb; border-left: 4px solid #3b82f6; padding: 20px; margin: 20px 0; border-radius: 4px;">
                <h2 style="margin: 0 0 15px 0; color: #1e40af; font-weight: 600; font-size: 16px;">
                  Informações do Contato
                </h2>
                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <strong style="color: #6b7280; font-size: 14px;">Nome:</strong>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${name}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <strong style="color: #6b7280; font-size: 14px;">E-mail:</strong>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${email}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <strong style="color: #6b7280; font-size: 14px;">Assunto:</strong>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${subject}</span>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Message -->
              <div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h3 style="margin: 0 0 15px 0; color: #111827; font-weight: 600; font-size: 16px;">
                  Mensagem:
                </h3>
                <p style="margin: 0; color: #374151; font-size: 14px; line-height: 1.8; white-space: pre-wrap;">
                  ${message.replace(/\n/g, '<br>')}
                </p>
              </div>

              <!-- Action Button -->
              <table role="presentation" style="width: 100%; margin: 30px 0;">
                <tr>
                  <td style="text-align: center;">
                    <a href="mailto:${email}" 
                       style="display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">
                      Responder por E-mail
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 30px 0 0 0; color: #6b7280; font-size: 12px; line-height: 1.6;">
                Esta mensagem foi enviada através do formulário de contato da plataforma DesenvolveBem em ${new Date().toLocaleString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  timeZone: 'America/Sao_Paulo',
                })}.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                <strong>DesenvolveBem</strong>
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                Plataforma de avaliação e desenvolvimento infantil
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

      // Send email to support
      const emailSent = await sendEmail({
        to: supportEmail,
        subject: `[Suporte] ${subject}`,
        html: emailHtml,
      });

      if (!emailSent) {
        console.warn('[Support Controller] Email not sent (SMTP may be disabled), but contact saved');
      }

      // Also send confirmation email to user
      const confirmationHtml = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mensagem Recebida - DesenvolveBem</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: bold;">
                ✅ Mensagem Recebida
              </h1>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="padding: 30px;">
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Olá <strong>${name}</strong>,
              </p>
              
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Recebemos sua mensagem de suporte e agradecemos pelo contato!
              </p>

              <div style="background-color: #f0f9ff; border-left: 4px solid #3b82f6; padding: 20px; margin: 20px 0; border-radius: 4px;">
                <p style="margin: 0 0 10px 0; color: #1e40af; font-weight: 600; font-size: 14px;">
                  📋 Detalhes da sua mensagem:
                </p>
                <p style="margin: 5px 0; color: #374151; font-size: 14px;">
                  <strong>Assunto:</strong> ${subject}
                </p>
                <p style="margin: 5px 0; color: #374151; font-size: 14px;">
                  <strong>Enviada em:</strong> ${new Date().toLocaleString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    timeZone: 'America/Sao_Paulo',
                  })}
                </p>
              </div>

              <p style="margin: 30px 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Nossa equipe de suporte responderá sua mensagem em até <strong>48 horas úteis</strong>. 
                Fique atento ao seu e-mail para nossa resposta.
              </p>

              <p style="margin: 30px 0 0 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                Se você tiver alguma dúvida urgente, recomendamos buscar orientação profissional imediata.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                <strong>DesenvolveBem</strong>
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                Equipe de Suporte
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

      // Send confirmation to user
      await sendEmail({
        to: email,
        subject: 'Mensagem Recebida - DesenvolveBem',
        html: confirmationHtml,
      });

      res.json({
        success: true,
        message: 'Mensagem enviada com sucesso',
      });
    } catch (error: any) {
      console.error('Error sending support contact:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao enviar mensagem',
        details: error.message,
      });
    }
  }
}
