import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import pool from '../config/database';

export class AssessmentTypeController {
  /**
   * Get all assessment types (admin only)
   */
  static async getAll(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, error: 'Não autenticado' });
        return;
      }

      const userRole = req.user.role?.slug;
      
      // Only admin can access
      if (userRole !== 'admin') {
        res.status(403).json({ success: false, error: 'Acesso negado. Apenas administradores podem visualizar os planos.' });
        return;
      }

      // Get all assessment types (including inactive)
      const [rows] = await pool.query(
        `SELECT * FROM assessment_types ORDER BY created_at DESC`
      ) as any[];

      res.json({
        success: true,
        data: rows.map((row: any) => ({
          id: Number(row.id),
          slug: String(row.slug || ''),
          name: String(row.name || ''),
          full_name: String(row.full_name || ''),
          description: row.description ? String(row.description) : null,
          short_description: row.short_description ? String(row.short_description) : null,
          icon: row.icon ? String(row.icon) : null,
          color: row.color ? String(row.color) : null,
          bg_color: row.bg_color ? String(row.bg_color) : null,
          gradient: row.gradient ? String(row.gradient) : null,
          duration_minutes: row.duration_minutes ? Number(row.duration_minutes) : null,
          age_range_min: row.age_range_min ? Number(row.age_range_min) : null,
          age_range_max: row.age_range_max ? Number(row.age_range_max) : null,
          price: Number(row.price || 0),
          is_active: Boolean(row.is_active === 1 || row.is_active === true),
          created_at: row.created_at ? new Date(row.created_at).toISOString() : null,
          updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : null,
        })),
      });
    } catch (error: any) {
      console.error('Error fetching assessment types:', error);
      res.status(500).json({ success: false, error: 'Erro ao buscar planos' });
    }
  }

  /**
   * Get assessment type by ID (admin only)
   */
  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, error: 'Não autenticado' });
        return;
      }

      const userRole = req.user.role?.slug;
      
      if (userRole !== 'admin') {
        res.status(403).json({ success: false, error: 'Acesso negado' });
        return;
      }

      const { id } = req.params;
      const [rows] = await pool.query(
        `SELECT * FROM assessment_types WHERE id = ?`,
        [id]
      ) as any[];

      if (rows.length === 0) {
        res.status(404).json({ success: false, error: 'Plano não encontrado' });
        return;
      }

      const row = rows[0];
      res.json({
        success: true,
        data: {
          id: Number(row.id),
          slug: String(row.slug || ''),
          name: String(row.name || ''),
          full_name: String(row.full_name || ''),
          description: row.description ? String(row.description) : null,
          short_description: row.short_description ? String(row.short_description) : null,
          icon: row.icon ? String(row.icon) : null,
          color: row.color ? String(row.color) : null,
          bg_color: row.bg_color ? String(row.bg_color) : null,
          gradient: row.gradient ? String(row.gradient) : null,
          duration_minutes: row.duration_minutes ? Number(row.duration_minutes) : null,
          age_range_min: row.age_range_min ? Number(row.age_range_min) : null,
          age_range_max: row.age_range_max ? Number(row.age_range_max) : null,
          price: Number(row.price || 0),
          is_active: Boolean(row.is_active === 1 || row.is_active === true),
          created_at: row.created_at ? new Date(row.created_at).toISOString() : null,
          updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : null,
        },
      });
    } catch (error: any) {
      console.error('Error fetching assessment type:', error);
      res.status(500).json({ success: false, error: 'Erro ao buscar plano' });
    }
  }

  /**
   * Create new assessment type (admin only)
   */
  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, error: 'Não autenticado' });
        return;
      }

      const userRole = req.user.role?.slug;
      
      if (userRole !== 'admin') {
        res.status(403).json({ success: false, error: 'Acesso negado' });
        return;
      }

      const {
        slug,
        name,
        full_name,
        description,
        short_description,
        icon,
        color,
        bg_color,
        gradient,
        duration_minutes,
        age_range_min,
        age_range_max,
        price,
        is_active,
      } = req.body;

      // Validate required fields
      if (!slug || !name || !full_name) {
        res.status(400).json({ success: false, error: 'Slug, nome e nome completo são obrigatórios' });
        return;
      }

      // Check if slug already exists
      const [existing] = await pool.query(
        `SELECT id FROM assessment_types WHERE slug = ?`,
        [slug]
      ) as any[];

      if (existing.length > 0) {
        res.status(400).json({ success: false, error: 'Já existe um plano com este slug' });
        return;
      }

      // Insert new assessment type
      const [result] = await pool.query(
        `INSERT INTO assessment_types (
          slug, name, full_name, description, short_description, icon, color, bg_color, gradient,
          duration_minutes, age_range_min, age_range_max, price, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          slug,
          name,
          full_name,
          description || null,
          short_description || null,
          icon || null,
          color || null,
          bg_color || null,
          gradient || null,
          duration_minutes || null,
          age_range_min || null,
          age_range_max || null,
          price || 0,
          is_active !== undefined ? (is_active ? 1 : 0) : 1,
        ]
      ) as any;

      res.status(201).json({
        success: true,
        data: { id: result.insertId },
        message: 'Plano criado com sucesso',
      });
    } catch (error: any) {
      console.error('Error creating assessment type:', error);
      res.status(500).json({ success: false, error: 'Erro ao criar plano' });
    }
  }

  /**
   * Update assessment type (admin only)
   */
  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, error: 'Não autenticado' });
        return;
      }

      const userRole = req.user.role?.slug;
      
      if (userRole !== 'admin') {
        res.status(403).json({ success: false, error: 'Acesso negado' });
        return;
      }

      const { id } = req.params;
      const {
        slug,
        name,
        full_name,
        description,
        short_description,
        icon,
        color,
        bg_color,
        gradient,
        duration_minutes,
        age_range_min,
        age_range_max,
        price,
        is_active,
      } = req.body;

      // Check if assessment type exists
      const [existing] = await pool.query(
        `SELECT id FROM assessment_types WHERE id = ?`,
        [id]
      ) as any[];

      if (existing.length === 0) {
        res.status(404).json({ success: false, error: 'Plano não encontrado' });
        return;
      }

      // If slug is being changed, check if new slug already exists
      if (slug) {
        const [slugCheck] = await pool.query(
          `SELECT id FROM assessment_types WHERE slug = ? AND id != ?`,
          [slug, id]
        ) as any[];

        if (slugCheck.length > 0) {
          res.status(400).json({ success: false, error: 'Já existe um plano com este slug' });
          return;
        }
      }

      // Build update query dynamically
      const updates: string[] = [];
      const values: any[] = [];

      if (slug !== undefined) updates.push('slug = ?'), values.push(slug);
      if (name !== undefined) updates.push('name = ?'), values.push(name);
      if (full_name !== undefined) updates.push('full_name = ?'), values.push(full_name);
      if (description !== undefined) updates.push('description = ?'), values.push(description);
      if (short_description !== undefined) updates.push('short_description = ?'), values.push(short_description);
      if (icon !== undefined) updates.push('icon = ?'), values.push(icon);
      if (color !== undefined) updates.push('color = ?'), values.push(color);
      if (bg_color !== undefined) updates.push('bg_color = ?'), values.push(bg_color);
      if (gradient !== undefined) updates.push('gradient = ?'), values.push(gradient);
      if (duration_minutes !== undefined) updates.push('duration_minutes = ?'), values.push(duration_minutes);
      if (age_range_min !== undefined) updates.push('age_range_min = ?'), values.push(age_range_min);
      if (age_range_max !== undefined) updates.push('age_range_max = ?'), values.push(age_range_max);
      if (price !== undefined) updates.push('price = ?'), values.push(Number(price));
      if (is_active !== undefined) updates.push('is_active = ?'), values.push(is_active ? 1 : 0);

      if (updates.length === 0) {
        res.status(400).json({ success: false, error: 'Nenhum campo para atualizar' });
        return;
      }

      values.push(id);

      await pool.query(
        `UPDATE assessment_types SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        values
      );

      res.json({
        success: true,
        message: 'Plano atualizado com sucesso',
      });
    } catch (error: any) {
      console.error('Error updating assessment type:', error);
      res.status(500).json({ success: false, error: 'Erro ao atualizar plano' });
    }
  }

  /**
   * Delete assessment type (admin only) - Soft delete by setting is_active = false
   */
  static async delete(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, error: 'Não autenticado' });
        return;
      }

      const userRole = req.user.role?.slug;
      
      if (userRole !== 'admin') {
        res.status(403).json({ success: false, error: 'Acesso negado' });
        return;
      }

      const { id } = req.params;

      // Check if assessment type exists
      const [existing] = await pool.query(
        `SELECT id FROM assessment_types WHERE id = ?`,
        [id]
      ) as any[];

      if (existing.length === 0) {
        res.status(404).json({ success: false, error: 'Plano não encontrado' });
        return;
      }

      // Soft delete - set is_active to false
      await pool.query(
        `UPDATE assessment_types SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [id]
      );

      res.json({
        success: true,
        message: 'Plano desativado com sucesso',
      });
    } catch (error: any) {
      console.error('Error deleting assessment type:', error);
      res.status(500).json({ success: false, error: 'Erro ao desativar plano' });
    }
  }
}
