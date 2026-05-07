import { Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import type { StringValue } from 'ms';
import { config } from '../config/env';
import { UserModel } from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { sendWelcomeEmail, sendLoginNotificationEmail } from '../services/emailService';
import { SystemSettingsModel } from '../models/SystemSettings';

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, name, phone, role_id } = req.body;
      
      // Validation
      if (!email || !password || !name || !role_id) {
        res.status(400).json({ error: 'Dados obrigatórios não fornecidos' });
        return;
      }
      
      // Check if user exists
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        res.status(400).json({ error: 'Email já cadastrado' });
        return;
      }
      
      // Create user
      const user = await UserModel.create({
        email,
        password,
        name,
        phone,
        role_id,
      });
      
      // Generate token
      const jwtSecret: string = String(config.jwt.secret);
      const jwtExpiresIn: StringValue = String(config.jwt.expiresIn) as StringValue;
      const signOptions: SignOptions = { expiresIn: jwtExpiresIn };
      const token = jwt.sign(
        { userId: user.id, email: user.email, role_id: user.role_id },
        jwtSecret,
        signOptions
      );
      
      // Get user with role
      const userWithRole = await UserModel.findByEmail(email);
      
      // Send welcome email (async, don't wait)
      const settings = await SystemSettingsModel.getAsObject();
      if (settings.notifications_email_enabled === 'true') {
        sendWelcomeEmail({
          name: user.name,
          email: user.email,
          role: userWithRole?.role?.slug || 'user',
        }).catch(error => {
          console.error('[Auth Controller] Error sending welcome email:', error);
          // Don't fail registration if email fails
        });
      }
      
      res.status(201).json({
        message: 'Usuário criado com sucesso',
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: userWithRole?.role,
        },
      });
    } catch (error: any) {
      console.error('Register error:', error);
      res.status(500).json({ error: 'Erro ao criar usuário', details: error.message });
    }
  }
  
  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        res.status(400).json({ error: 'Email e senha são obrigatórios' });
        return;
      }
      
      // Find user
      const user = await UserModel.findByEmail(email);
      if (!user) {
        res.status(401).json({ error: 'Credenciais inválidas' });
        return;
      }
      
      // Verify password
      const isValidPassword = await UserModel.verifyPassword(user, password);
      if (!isValidPassword) {
        res.status(401).json({ error: 'Credenciais inválidas' });
        return;
      }
      
      // Check if user is active
      if (!user.is_active) {
        res.status(403).json({ error: 'Conta desativada' });
        return;
      }
      
      // Update last login
      await UserModel.updateLastLogin(user.id);
      
      // Generate token
      const jwtSecret: string = String(config.jwt.secret);
      const jwtExpiresIn: StringValue = String(config.jwt.expiresIn) as StringValue;
      const signOptions: SignOptions = { expiresIn: jwtExpiresIn };
      const token = jwt.sign(
        { userId: user.id, email: user.email, role_id: user.role_id },
        jwtSecret,
        signOptions
      );
      
      // Send login notification email (async, don't wait)
      const settings = await SystemSettingsModel.getAsObject();
      if (settings.notifications_email_enabled === 'true') {
        // Get client IP and user agent
        // req.ip is available when trust proxy is enabled
        let clientIp = req.ip || 
                      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || 
                      req.socket.remoteAddress || 
                      'Desconhecido';
        
        // Clean IP (remove IPv6 prefix if present)
        if (clientIp.startsWith('::ffff:')) {
          clientIp = clientIp.replace('::ffff:', '');
        }
        
        const userAgent = req.headers['user-agent'] || 'Desconhecido';
        const timestamp = new Date().toLocaleString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          timeZone: 'America/Sao_Paulo',
        });

        console.log('[Auth Controller] Sending login notification email to:', user.email);
        console.log('[Auth Controller] IP:', clientIp);
        console.log('[Auth Controller] User Agent:', userAgent);

        sendLoginNotificationEmail({
          name: user.name,
          email: user.email,
          ip: clientIp,
          userAgent: userAgent,
          timestamp: timestamp,
        }).catch(error => {
          console.error('[Auth Controller] Error sending login notification email:', error);
          // Don't fail login if email fails
        });
      }
      
      res.json({
        message: 'Login realizado com sucesso',
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          avatar: user.avatar,
          role: user.role,
        },
      });
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Erro ao fazer login', details: error.message });
    }
  }
  
  static async me(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }
      
      const user = await UserModel.findByEmail(req.user.email);
      if (!user) {
        res.status(404).json({ error: 'Usuário não encontrado' });
        return;
      }
      
      res.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          avatar: user.avatar,
          role: user.role,
          is_active: user.is_active,
          is_verified: user.is_verified,
          created_at: user.created_at,
        },
      });
    } catch (error: any) {
      console.error('Me error:', error);
      res.status(500).json({ error: 'Erro ao buscar dados do usuário', details: error.message });
    }
  }
  
  static async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        res.status(400).json({ error: 'Refresh token não fornecido' });
        return;
      }
      
      try {
        const decoded: any = jwt.verify(refreshToken, config.jwt.refreshSecret);
        const user = await UserModel.findById(decoded.userId);
        
        if (!user || !user.is_active) {
          res.status(401).json({ error: 'Token inválido' });
          return;
        }
        
        const jwtSecret: string = String(config.jwt.secret);
        const jwtExpiresIn: StringValue = String(config.jwt.expiresIn) as StringValue;
        const signOptions: SignOptions = { expiresIn: jwtExpiresIn };
        const newToken = jwt.sign(
          { userId: user.id, email: user.email, role_id: user.role_id },
          jwtSecret,
          signOptions
        );
        
        res.json({ token: newToken });
      } catch (error) {
        res.status(401).json({ error: 'Refresh token inválido ou expirado' });
        return;
      }
    } catch (error: any) {
      console.error('Refresh token error:', error);
      res.status(500).json({ error: 'Erro ao atualizar token', details: error.message });
    }
  }
}
