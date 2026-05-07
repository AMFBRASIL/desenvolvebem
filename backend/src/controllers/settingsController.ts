import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { SystemSettingsModel } from '../models/SystemSettings';

// Get all settings (grouped by category)
export const getAllSettings = asyncHandler(async (req: Request, res: Response) => {
  const settings = await SystemSettingsModel.findAll();
  
  // Group by category
  const grouped: Record<string, any[]> = {};
  settings.forEach(setting => {
    if (!grouped[setting.category]) {
      grouped[setting.category] = [];
    }
    grouped[setting.category].push(setting);
  });

  res.json({
    success: true,
    data: {
      settings,
      grouped,
    },
  });
});

// Get settings by category
export const getSettingsByCategory = asyncHandler(async (req: Request, res: Response) => {
  const { category } = req.params;
  const settings = await SystemSettingsModel.findByCategory(category);

  res.json({
    success: true,
    data: settings,
  });
});

// Get single setting by key
export const getSettingByKey = asyncHandler(async (req: Request, res: Response) => {
  const { key } = req.params;
  const setting = await SystemSettingsModel.findByKey(key);

  if (!setting) {
    return res.status(404).json({
      success: false,
      error: 'Setting not found',
    });
  }

  res.json({
    success: true,
    data: setting,
  });
});

// Update single setting
export const updateSetting = asyncHandler(async (req: Request, res: Response) => {
  const { key } = req.params;
  const { value } = req.body;

  if (value === undefined) {
    return res.status(400).json({
      success: false,
      error: 'Value is required',
    });
  }

  const setting = await SystemSettingsModel.findByKey(key);
  if (!setting) {
    return res.status(404).json({
      success: false,
      error: 'Setting not found',
    });
  }

  // Validate value type
  if (setting.setting_type === 'boolean' && typeof value !== 'boolean') {
    return res.status(400).json({
      success: false,
      error: 'Value must be a boolean',
    });
  }

  if (setting.setting_type === 'number' && isNaN(Number(value))) {
    return res.status(400).json({
      success: false,
      error: 'Value must be a number',
    });
  }

  const updated = await SystemSettingsModel.updateValue(key, value);
  
  if (!updated) {
    return res.status(500).json({
      success: false,
      error: 'Failed to update setting',
    });
  }

  const updatedSetting = await SystemSettingsModel.findByKey(key);

  res.json({
    success: true,
    data: updatedSetting,
    message: 'Setting updated successfully',
  });
});

// Update multiple settings
export const updateMultipleSettings = asyncHandler(async (req: Request, res: Response) => {
  const { settings } = req.body;

  if (!Array.isArray(settings) || settings.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Settings array is required',
    });
  }

  // Validate all settings exist
  const keys = settings.map((s: any) => s.key);
  const existingSettings = await SystemSettingsModel.findByKeys(keys);
  const existingKeys = existingSettings.map(s => s.setting_key);

  const invalidKeys = keys.filter((key: string) => !existingKeys.includes(key));
  if (invalidKeys.length > 0) {
    return res.status(400).json({
      success: false,
      error: `Invalid setting keys: ${invalidKeys.join(', ')}`,
    });
  }

  // Validate types
  for (const setting of settings) {
    const existing = existingSettings.find(s => s.setting_key === setting.key);
    if (existing) {
      if (existing.setting_type === 'boolean' && typeof setting.value !== 'boolean') {
        return res.status(400).json({
          success: false,
          error: `Setting ${setting.key} must be a boolean`,
        });
      }
      if (existing.setting_type === 'number' && isNaN(Number(setting.value))) {
        return res.status(400).json({
          success: false,
          error: `Setting ${setting.key} must be a number`,
        });
      }
    }
  }

  await SystemSettingsModel.updateMultiple(settings);
  const updatedSettings = await SystemSettingsModel.findByKeys(keys);

  res.json({
    success: true,
    data: updatedSettings,
    message: 'Settings updated successfully',
  });
});

// Test SMTP connection
export const testSMTP = asyncHandler(async (req: Request, res: Response) => {
  const { host, port, secure, user, password, from_email } = req.body;

  if (!host || !port || !user || !password || !from_email) {
    return res.status(400).json({
      success: false,
      error: 'Configuração SMTP incompleta. Preencha todos os campos obrigatórios.',
    });
  }

  try {
    // Dynamic import of nodemailer
    const nodemailer = await import('nodemailer');
    
    const portNumber = Number(port);
    
    // Determine secure mode based on port and secure flag
    // Port 465 = SSL (secure: true)
    // Port 587 = STARTTLS (secure: false, requiresTLS: true)
    // Other ports = use secure flag as provided
    let secureMode: boolean;
    let requireTLS: boolean | undefined;
    
    if (portNumber === 465) {
      secureMode = true; // SSL direct
      requireTLS = undefined;
    } else if (portNumber === 587) {
      secureMode = false; // STARTTLS
      requireTLS = true;
    } else {
      // For other ports, use the secure flag provided
      secureMode = secure === true || secure === 'true';
      requireTLS = secureMode ? undefined : true;
    }
    
    console.log('[Settings Controller] SMTP Configuration:');
    console.log('[Settings Controller] Host:', host);
    console.log('[Settings Controller] Port:', portNumber);
    console.log('[Settings Controller] Secure (SSL):', secureMode);
    console.log('[Settings Controller] Require TLS:', requireTLS);
    console.log('[Settings Controller] User:', user);
    
    // Create transporter with proper SSL/TLS configuration
    const transporter = nodemailer.createTransport({
      host: host,
      port: portNumber,
      secure: secureMode, // true for 465, false for other ports (STARTTLS)
      requireTLS: requireTLS, // Force STARTTLS for port 587
      auth: {
        user: user,
        pass: password,
      },
      // Add timeout and connection test
      connectionTimeout: 15000, // 15 seconds
      greetingTimeout: 15000,
      socketTimeout: 15000,
      // Ignore certificate errors (useful for self-signed certs in development)
      tls: {
        rejectUnauthorized: process.env.NODE_ENV === 'production', // Only reject in production
        minVersion: 'TLSv1.2', // Minimum TLS version
      },
    });

    // Verify connection
    console.log('[Settings Controller] Testing SMTP connection...');
    console.log('[Settings Controller] Host:', host);
    console.log('[Settings Controller] Port:', port);
    console.log('[Settings Controller] Secure:', secure);
    console.log('[Settings Controller] User:', user);
    
    await transporter.verify();
    
    console.log('[Settings Controller] ✅ SMTP connection verified successfully');

    // Try to send a test email
    try {
      const testEmailResult = await transporter.sendMail({
        from: `"${from_email.split('@')[0]}" <${from_email}>`,
        to: from_email, // Send test email to the from_email address
        subject: 'Teste de Configuração SMTP - DesenvolveBem',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #6366f1;">✅ Teste de Conexão SMTP</h2>
            <p>Este é um email de teste enviado automaticamente para verificar a configuração SMTP do sistema DesenvolveBem.</p>
            <p><strong>Data/Hora:</strong> ${new Date().toLocaleString('pt-BR')}</p>
            <p><strong>Servidor:</strong> ${host}:${port}</p>
            <p style="margin-top: 20px; padding: 15px; background-color: #f0f9ff; border-left: 4px solid #3b82f6; border-radius: 4px;">
              Se você recebeu este email, significa que a configuração SMTP está funcionando corretamente! 🎉
            </p>
            <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 12px;">
              Este é um email automático de teste. Não é necessário responder.
            </p>
          </div>
        `,
        text: `Teste de Configuração SMTP - DesenvolveBem\n\nEste é um email de teste enviado automaticamente para verificar a configuração SMTP do sistema.\n\nData/Hora: ${new Date().toLocaleString('pt-BR')}\nServidor: ${host}:${port}\n\nSe você recebeu este email, significa que a configuração SMTP está funcionando corretamente!`,
      });

      console.log('[Settings Controller] ✅ Test email sent successfully');
      console.log('[Settings Controller] Message ID:', testEmailResult.messageId);

      res.json({
        success: true,
        message: 'Conexão SMTP testada com sucesso! Email de teste enviado.',
        data: {
          messageId: testEmailResult.messageId,
          accepted: testEmailResult.accepted,
          rejected: testEmailResult.rejected,
        },
      });
    } catch (emailError: any) {
      // Connection verified but email sending failed
      console.error('[Settings Controller] ⚠️  Connection verified but email sending failed:', emailError);
      res.status(400).json({
        success: false,
        error: `Conexão SMTP verificada, mas falha ao enviar email: ${emailError.message}`,
      });
    }
  } catch (error: any) {
    console.error('[Settings Controller] ❌ SMTP test failed:', error);
    
    let errorMessage = 'Erro ao testar conexão SMTP';
    
    if (error.code === 'ECONNREFUSED') {
      errorMessage = 'Não foi possível conectar ao servidor SMTP. Verifique o host e a porta.';
    } else if (error.code === 'EAUTH') {
      errorMessage = 'Falha na autenticação. Verifique o usuário e senha.';
    } else if (error.code === 'ETIMEDOUT') {
      errorMessage = 'Timeout ao conectar ao servidor SMTP. Verifique se o servidor está acessível.';
    } else if (error.message) {
      errorMessage = error.message;
    }

    res.status(400).json({
      success: false,
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// Test OpenAI connection
export const testOpenAI = asyncHandler(async (req: Request, res: Response) => {
  const { api_key } = req.body;

  if (!api_key) {
    return res.status(400).json({
      success: false,
      error: 'OpenAI API key is required',
    });
  }

  try {
    // Test OpenAI connection
    const { OpenAI } = await import('openai');
    const openai = new OpenAI({ apiKey: api_key });

    // Make a simple test request
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: 'Test' }],
      max_tokens: 5,
    });

    res.json({
      success: true,
      message: 'OpenAI connection successful',
      data: {
        model: response.model,
      },
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to connect to OpenAI',
    });
  }
});
