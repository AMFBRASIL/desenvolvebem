import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { UserModel } from '../models/User';

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    name: string;
    role_id: number;
    role?: {
      id: number;
      name: string;
      slug: string;
    };
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  // Log para rotas de assessment
  if (req.path.includes('/assessments/') && req.method === 'PUT' && req.path.includes('/answers')) {
    console.log('\n');
    console.log('████████████████████████████████████████████████████████████████████████████');
    console.log('████ [AUTH MIDDLEWARE] 🔐 Autenticando requisição PUT /answers ████');
    console.log('████████████████████████████████████████████████████████████████████████████');
    console.log(`[AUTH] Path: ${req.path}`);
    console.log(`[AUTH] Method: ${req.method}`);
    console.log(`[AUTH] Has Authorization header:`, !!req.headers.authorization);
  }
  
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      if (req.path.includes('/assessments/') && req.method === 'PUT' && req.path.includes('/answers')) {
        console.error('[AUTH] ❌ Token não fornecido');
      }
      res.status(401).json({ error: 'Token de autenticação não fornecido' });
      return;
    }
    
    const token = authHeader.substring(7);
    
    try {
      const decoded: any = jwt.verify(token, config.jwt.secret);
      
      if (req.path.includes('/assessments/') && req.method === 'PUT' && req.path.includes('/answers')) {
        console.log(`[AUTH] ✅ Token válido, User ID: ${decoded.userId}`);
      }
      
      // Fetch user from database
      const user = await UserModel.findById(decoded.userId);
      
      if (!user || !user.is_active) {
        if (req.path.includes('/assessments/') && req.method === 'PUT' && req.path.includes('/answers')) {
          console.error(`[AUTH] ❌ Usuário não encontrado ou inativo: ${decoded.userId}`);
        }
        res.status(401).json({ error: 'Usuário não encontrado ou inativo' });
        return;
      }
      
      // Get role info
      const userWithRole = await UserModel.findByEmail(user.email);
      
      req.user = {
        id: user.id,
        email: user.email,
        role_id: user.role_id,
        role: userWithRole?.role,
        name: user.name, // Include user name
      };
      
      if (req.path.includes('/assessments/') && req.method === 'PUT' && req.path.includes('/answers')) {
        console.log(`[AUTH] ✅ Autenticação completa, chamando next()`);
        console.log('');
      }
      
      next();
    } catch (error) {
      if (req.path.includes('/assessments/') && req.method === 'PUT' && req.path.includes('/answers')) {
        console.error('[AUTH] ❌ Erro ao verificar token:', error);
      }
      res.status(401).json({ error: 'Token inválido ou expirado' });
      return;
    }
  } catch (error) {
    if (req.path.includes('/assessments/') && req.method === 'PUT' && req.path.includes('/answers')) {
      console.error('[AUTH] ❌ Erro geral na autenticação:', error);
    }
    res.status(500).json({ error: 'Erro na autenticação' });
    return;
  }
};

export const authorize = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Não autenticado' });
      return;
    }
    
    if (allowedRoles.length === 0) {
      next();
      return;
    }
    
    const userRole = req.user.role?.slug;
    
    if (!userRole || !allowedRoles.includes(userRole)) {
      res.status(403).json({ error: 'Acesso negado. Permissões insuficientes.' });
      return;
    }
    
    next();
  };
};
