import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { UserModel } from '../models/User';
import pool from '../config/database';

export class UserController {
  /**
   * Get all users (admin only)
   */
  static async getAllUsers(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userRole = req.user.role?.slug;
      
      // Only admin can access
      if (userRole !== 'admin') {
        res.status(403).json({ error: 'Acesso negado. Apenas administradores podem acessar.' });
        return;
      }

      console.log('[User Controller] Fetching all users for admin');
      
      // Get all users directly from database with a clean query
      const [usersRows] = await pool.query(
        `SELECT u.id, u.name, u.email, u.phone, u.avatar, u.is_active, u.is_verified, u.created_at,
                r.id as role_id, r.name as role_name, r.slug as role_slug
         FROM users u
         LEFT JOIN roles r ON u.role_id = r.id
         ORDER BY u.created_at DESC`
      ) as any[];

      console.log('[User Controller] Found users:', usersRows.length);

      // Get statistics for each user
      const usersWithStats = await Promise.all(
        usersRows.map(async (row: any) => {
          const userId = Number(row.id);
          
          // Get children count
          const [childrenRows] = await pool.query(
            `SELECT COUNT(*) as count FROM children WHERE parent_id = ? AND status = 'active'`,
            [userId]
          ) as any[];
          const childrenCount = Number(childrenRows[0]?.count || 0);

          // Get assessments count
          const [assessmentRows] = await pool.query(
            `SELECT COUNT(*) as count FROM assessments WHERE user_id = ?`,
            [userId]
          ) as any[];
          const assessmentsCount = Number(assessmentRows[0]?.count || 0);

          // Get completed and paid reports count
          const [reportRows] = await pool.query(
            `SELECT COUNT(*) as count FROM assessments 
             WHERE user_id = ? AND status = 'completed' AND is_paid = 1`,
            [userId]
          ) as any[];
          const reportsCount = Number(reportRows[0]?.count || 0);

          // Get last activity date
          const [lastActivityRows] = await pool.query(
            `SELECT MAX(GREATEST(
              COALESCE((SELECT MAX(completed_at) FROM assessments WHERE user_id = ?), '1970-01-01'),
              COALESCE((SELECT MAX(created_at) FROM assessments WHERE user_id = ?), '1970-01-01'),
              COALESCE((SELECT MAX(created_at) FROM children WHERE parent_id = ?), '1970-01-01')
            )) as last_activity FROM DUAL`,
            [userId, userId, userId]
          ) as any[];
          const lastActivity = lastActivityRows[0]?.last_activity || null;

          // Build clean, flat user object
          return {
            id: userId,
            name: String(row.name || ''),
            email: String(row.email || ''),
            phone: row.phone ? String(row.phone) : null,
            avatar: row.avatar ? String(row.avatar) : null,
            role: row.role_id ? {
              id: Number(row.role_id),
              name: String(row.role_name || ''),
              slug: String(row.role_slug || ''),
            } : null,
            is_active: Boolean(row.is_active === 1 || row.is_active === true),
            is_verified: Boolean(row.is_verified === 1 || row.is_verified === true),
            created_at: row.created_at ? new Date(row.created_at).toISOString() : null,
            childrenCount: childrenCount,
            assessmentsCount: assessmentsCount,
            reportsCount: reportsCount,
            lastActivity: lastActivity ? new Date(lastActivity).toISOString() : null,
          };
        })
      );

      console.log('[User Controller] Returning', usersWithStats.length, 'users');
      console.log('[User Controller] Sample user:', JSON.stringify(usersWithStats[0], null, 2));

      res.json({
        success: true,
        data: usersWithStats,
      });
    } catch (error: any) {
      console.error('Error fetching users:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar usuários',
        details: error.message,
      });
    }
  }

  /**
   * Get current user profile
   */
  static async getProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;

      const [userRows] = await pool.query(
        `SELECT u.id, u.name, u.email, u.phone, u.avatar, u.cep, u.street, u.address_number, 
                u.complement, u.neighborhood, u.city, u.state, u.country,
                u.is_active, u.is_verified, u.created_at, u.updated_at,
                r.id as role_id, r.name as role_name, r.slug as role_slug
         FROM users u
         LEFT JOIN roles r ON u.role_id = r.id
         WHERE u.id = ?`,
        [userId]
      ) as any[];

      if (userRows.length === 0) {
        res.status(404).json({ success: false, error: 'Usuário não encontrado' });
        return;
      }

      const user = userRows[0];

      res.json({
        success: true,
        data: {
          id: Number(user.id),
          name: String(user.name || ''),
          email: String(user.email || ''),
          phone: user.phone ? String(user.phone) : null,
          avatar: user.avatar ? String(user.avatar) : null,
          cep: user.cep ? String(user.cep) : null,
          street: user.street ? String(user.street) : null,
          addressNumber: user.address_number ? String(user.address_number) : null,
          complement: user.complement ? String(user.complement) : null,
          neighborhood: user.neighborhood ? String(user.neighborhood) : null,
          city: user.city ? String(user.city) : null,
          state: user.state ? String(user.state) : null,
          country: user.country ? String(user.country) : 'Brasil',
          role: user.role_id ? {
            id: Number(user.role_id),
            name: String(user.role_name || ''),
            slug: String(user.role_slug || ''),
          } : null,
          is_active: Boolean(user.is_active === 1 || user.is_active === true),
          is_verified: Boolean(user.is_verified === 1 || user.is_verified === true),
          created_at: user.created_at ? new Date(user.created_at).toISOString() : null,
          updated_at: user.updated_at ? new Date(user.updated_at).toISOString() : null,
        },
      });
    } catch (error: any) {
      console.error('Error fetching user profile:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar perfil do usuário',
        details: error.message,
      });
    }
  }

  /**
   * Update current user profile
   */
  static async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;
      const {
        name,
        email,
        phone,
        cep,
        street,
        addressNumber,
        complement,
        neighborhood,
        city,
        state,
        country,
      } = req.body;

      // Build update fields dynamically
      const updateFields: string[] = [];
      const updateValues: any[] = [];

      if (name !== undefined) {
        updateFields.push('name = ?');
        updateValues.push(name);
      }

      if (email !== undefined) {
        // Check if email is already taken by another user
        const [emailCheckRows] = await pool.query(
          `SELECT id FROM users WHERE email = ? AND id != ?`,
          [email, userId]
        ) as any[];

        if (emailCheckRows.length > 0) {
          res.status(400).json({ success: false, error: 'Este e-mail já está em uso por outro usuário' });
          return;
        }

        updateFields.push('email = ?');
        updateValues.push(email);
      }

      if (phone !== undefined) {
        updateFields.push('phone = ?');
        updateValues.push(phone);
      }

      // Address fields
      if (cep !== undefined) {
        updateFields.push('cep = ?');
        updateValues.push(cep);
      }

      if (street !== undefined) {
        updateFields.push('street = ?');
        updateValues.push(street);
      }

      if (addressNumber !== undefined) {
        updateFields.push('address_number = ?');
        updateValues.push(addressNumber);
      }

      if (complement !== undefined) {
        updateFields.push('complement = ?');
        updateValues.push(complement);
      }

      if (neighborhood !== undefined) {
        updateFields.push('neighborhood = ?');
        updateValues.push(neighborhood);
      }

      if (city !== undefined) {
        updateFields.push('city = ?');
        updateValues.push(city);
      }

      if (state !== undefined) {
        updateFields.push('state = ?');
        updateValues.push(state);
      }

      if (country !== undefined) {
        updateFields.push('country = ?');
        updateValues.push(country);
      }

      if (updateFields.length === 0) {
        res.status(400).json({ success: false, error: 'Nenhum campo para atualizar' });
        return;
      }

      updateValues.push(userId);

      const updateQuery = `
        UPDATE users 
        SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `;

      await pool.query(updateQuery, updateValues);

      res.json({
        success: true,
        message: 'Perfil atualizado com sucesso',
      });
    } catch (error: any) {
      console.error('Error updating user profile:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao atualizar perfil',
        details: error.message,
      });
    }
  }
}
