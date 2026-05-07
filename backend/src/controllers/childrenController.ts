import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ChildModel } from '../models/Assessment';
import pool from '../config/database';

export class ChildrenController {
  /**
   * Get all children for the authenticated parent
   */
  static async getChildren(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;
      const userRole = req.user.role?.slug;
      
      console.log('[Children Controller] Fetching children for user:', userId, 'role:', userRole);
      
      // If admin, get all children. Otherwise, get only user's children
      const children = userRole === 'admin' 
        ? await ChildModel.findAll()
        : await ChildModel.findByParentId(userId);
      
      console.log('[Children Controller] Found children:', children.length, children.map((c: any) => ({ id: c.id, name: c.name, status: c.status })));

      // Get assessment counts for each child
      const childrenWithStats = await Promise.all(
        children.map(async (child: any) => {
          // Get total assessments for this child
          const [assessmentRows]: any = await pool.query(
            `SELECT COUNT(*) as count FROM assessments WHERE child_id = ?`,
            [child.id]
          );
          const triagesCount = assessmentRows[0]?.count || 0;

          // Get completed and paid reports count
          const [reportRows]: any = await pool.query(
            `SELECT COUNT(*) as count FROM assessments 
             WHERE child_id = ? AND status = 'completed' AND is_paid = 1`,
            [child.id]
          );
          const reportsCount = reportRows[0]?.count || 0;

          // Get last assessment date
          const [lastAssessmentRows]: any = await pool.query(
            `SELECT completed_at, created_at FROM assessments 
             WHERE child_id = ? 
             ORDER BY completed_at DESC, created_at DESC 
             LIMIT 1`,
            [child.id]
          );
          const lastTriage = lastAssessmentRows[0]?.completed_at || lastAssessmentRows[0]?.created_at || null;

          return {
            ...child,
            triagesCount,
            reportsCount,
            lastTriage: lastTriage ? new Date(lastTriage).toISOString() : null,
          };
        })
      );

      res.json({
        success: true,
        data: childrenWithStats,
      });
    } catch (error: any) {
      console.error('Error fetching children:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar filhos',
        details: error.message,
      });
    }
  }

  /**
   * Create a new child
   */
  static async createChild(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;
      const { name, birth_date, gender } = req.body;

      // Validation
      if (!name || !birth_date || !gender) {
        res.status(400).json({
          success: false,
          error: 'Nome, data de nascimento e gênero são obrigatórios',
        });
        return;
      }

      // Validate gender
      if (!['male', 'female', 'other'].includes(gender)) {
        res.status(400).json({
          success: false,
          error: 'Gênero inválido. Use: male, female ou other',
        });
        return;
      }

      // Validate birth date
      const birthDate = new Date(birth_date);
      if (isNaN(birthDate.getTime())) {
        res.status(400).json({
          success: false,
          error: 'Data de nascimento inválida',
        });
        return;
      }

      // Determine if user is a professional, school, or parent
      const userRole = req.user.role?.slug;
      
      // Set appropriate ID based on user role
      let childData: any = {
        name,
        birth_date: birthDate,
        gender,
      };

      if (userRole === 'professional') {
        // Professional creating a patient - ONLY set professional_id
        // parent_id can be provided in request if there's a parent, otherwise null
        childData.parent_id = req.body.parent_id || null; // Optional - can be null for professional patients
        childData.professional_id = userId; // This is the ONLY required field for professionals
        childData.school_id = null;
      } else if (userRole === 'school') {
        // School creating a student - ONLY set school_id
        // parent_id can be provided in request if there's a parent, otherwise null
        childData.parent_id = req.body.parent_id || null; // Optional - can be null for school students
        childData.professional_id = null;
        childData.school_id = userId; // This is the ONLY required field for schools
      } else {
        // Regular parent creating their child
        childData.parent_id = userId;
        childData.professional_id = null;
        childData.school_id = null;
      }

      // Create child
      const child = await ChildModel.create(childData);

      console.log('[Children Controller] ✅ Child created:', {
        id: child.id,
        name: child.name,
        parent_id: child.parent_id,
        professional_id: child.professional_id,
        status: child.status,
        userRole: userRole,
      });

      res.status(201).json({
        success: true,
        data: child,
      });
    } catch (error: any) {
      console.error('Error creating child:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao criar filho',
        details: error.message,
      });
    }
  }

  /**
   * Get a specific child by ID
   */
  static async getChildById(req: AuthRequest, res: Response): Promise<void> {
    try {
      console.log('[Children Controller] getChildById called with params:', req.params);
      
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;
      const userRole = req.user.role?.slug;
      const childId = parseInt(req.params.id);

      console.log('[Children Controller] getChildById - userId:', userId, 'userRole:', userRole, 'childId:', childId);

      if (isNaN(childId)) {
        res.status(400).json({
          success: false,
          error: 'ID inválido',
        });
        return;
      }

      // Get child
      const child = await ChildModel.findById(childId);
      if (!child) {
        res.status(404).json({
          success: false,
          error: 'Criança não encontrada',
        });
        return;
      }

      // Check access permissions
      if (userRole === 'admin') {
        // Admin can access any child
      } else if (userRole === 'professional') {
        // Professional can access if:
        // 1. child.professional_id = userId
        // 2. child has assessments created by this professional
        const [assessmentRows]: any = await pool.query(
          `SELECT COUNT(*) as count FROM assessments WHERE child_id = ? AND user_id = ?`,
          [childId, userId]
        );
        const hasAssessment = assessmentRows[0]?.count > 0;

        if (child.professional_id !== userId && !hasAssessment) {
          res.status(403).json({
            success: false,
            error: 'Acesso negado',
          });
          return;
        }
      } else if (userRole === 'school') {
        // School can access if:
        // 1. child.school_id = userId
        // 2. child has assessments created by this school
        const [assessmentRows]: any = await pool.query(
          `SELECT COUNT(*) as count FROM assessments WHERE child_id = ? AND user_id = ?`,
          [childId, userId]
        );
        const hasAssessment = assessmentRows[0]?.count > 0;

        if (child.school_id !== userId && !hasAssessment) {
          res.status(403).json({
            success: false,
            error: 'Acesso negado',
          });
          return;
        }
      } else {
        // Parent can only access their own children
        if (child.parent_id !== userId) {
          res.status(403).json({
            success: false,
            error: 'Acesso negado',
          });
          return;
        }
      }

      // Get parent info if available
      let parentInfo = null;
      if (child.parent_id) {
        const [parentRows]: any = await pool.query(
          `SELECT id, name, email, phone FROM users WHERE id = ?`,
          [child.parent_id]
        );
        if (parentRows.length > 0) {
          parentInfo = parentRows[0];
        }
      }

      res.json({
        success: true,
        data: {
          ...child,
          parent_name: parentInfo?.name || null,
          parent_email: parentInfo?.email || null,
          parent_phone: parentInfo?.phone || null,
        },
      });
    } catch (error: any) {
      console.error('Error fetching child:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar criança',
        details: error.message,
      });
    }
  }

  /**
   * Update a child
   */
  static async updateChild(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;
      const childId = parseInt(req.params.id);
      const { name, birth_date, gender } = req.body;

      // Verify child belongs to user
      const child = await ChildModel.findById(childId);
      if (!child || child.parent_id !== userId) {
        res.status(403).json({
          success: false,
          error: 'Filho não encontrado ou acesso negado',
        });
        return;
      }

      // Build update query
      const updates: string[] = [];
      const values: any[] = [];

      if (name !== undefined) {
        updates.push('name = ?');
        values.push(name);
      }

      if (birth_date !== undefined) {
        const birthDate = new Date(birth_date);
        if (isNaN(birthDate.getTime())) {
          res.status(400).json({
            success: false,
            error: 'Data de nascimento inválida',
          });
          return;
        }
        updates.push('birth_date = ?');
        values.push(birthDate);
      }

      if (gender !== undefined) {
        if (!['male', 'female', 'other'].includes(gender)) {
          res.status(400).json({
            success: false,
            error: 'Gênero inválido. Use: male, female ou other',
          });
          return;
        }
        updates.push('gender = ?');
        values.push(gender);
      }

      if (updates.length === 0) {
        res.status(400).json({
          success: false,
          error: 'Nenhum campo para atualizar',
        });
        return;
      }

      values.push(childId);

      // Update child
      await pool.query(
        `UPDATE children SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        values
      );

      // Get updated child
      const updatedChild = await ChildModel.findById(childId);

      res.json({
        success: true,
        data: updatedChild,
      });
    } catch (error: any) {
      console.error('Error updating child:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao atualizar filho',
        details: error.message,
      });
    }
  }

  /**
   * Delete a child (soft delete - set status to inactive)
   */
  static async deleteChild(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;
      const userRole = req.user.role?.slug;
      const childId = parseInt(req.params.id);

      // Get child
      const child = await ChildModel.findById(childId);
      if (!child) {
        res.status(404).json({
          success: false,
          error: 'Criança não encontrada',
        });
        return;
      }

      // Check access permissions based on user role
      if (userRole === 'admin') {
        // Admin can delete any child
      } else if (userRole === 'professional') {
        // Professional can delete if:
        // 1. child.professional_id = userId
        // 2. child has assessments created by this professional
        const [assessmentRows]: any = await pool.query(
          `SELECT COUNT(*) as count FROM assessments WHERE child_id = ? AND user_id = ?`,
          [childId, userId]
        );
        const hasAssessment = assessmentRows[0]?.count > 0;

        if (child.professional_id !== userId && !hasAssessment) {
          res.status(403).json({
            success: false,
            error: 'Acesso negado. Este paciente não está vinculado a você.',
          });
          return;
        }
      } else {
        // Parent can only delete their own children
        if (child.parent_id !== userId) {
          res.status(403).json({
            success: false,
            error: 'Filho não encontrado ou acesso negado',
          });
          return;
        }
      }

      // Soft delete (set status to inactive)
      await pool.query(
        `UPDATE children SET status = 'inactive', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [childId]
      );

      res.json({
        success: true,
        message: 'Filho removido com sucesso',
      });
    } catch (error: any) {
      console.error('Error deleting child:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao remover filho',
        details: error.message,
      });
    }
  }

  /**
   * Get all patients for the authenticated professional
   * Patients are children that have assessments created by this professional
   * or children directly linked to this professional
   */
  static async getPatients(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;
      const userRole = req.user.role?.slug;
      
      // Only professionals and schools can access this endpoint
      if (userRole !== 'professional' && userRole !== 'school') {
        res.status(403).json({ 
          success: false,
          error: 'Acesso negado. Apenas profissionais e escolas podem acessar esta rota.' 
        });
        return;
      }

      console.log('[Patients Controller] Fetching patients for:', userRole, userId);
      
      let patientRows: any[];
      
      if (userRole === 'school') {
        // For schools: get children linked by school_id
        [patientRows] = await pool.query(
          `SELECT DISTINCT c.*, 
                  u.name as parent_name, 
                  u.email as parent_email,
                  u.phone as parent_phone
           FROM children c
           LEFT JOIN users u ON c.parent_id = u.id
           WHERE c.status = 'active' 
             AND (
               c.school_id = ? 
               OR c.id IN (
                 SELECT DISTINCT child_id 
                 FROM assessments 
                 WHERE user_id = ?
               )
             )
           ORDER BY c.created_at DESC`,
          [userId, userId]
        ) as any[];
      } else {
        // For professionals: get children linked by professional_id
        [patientRows] = await pool.query(
          `SELECT DISTINCT c.*, 
                  u.name as parent_name, 
                  u.email as parent_email,
                  u.phone as parent_phone
           FROM children c
           LEFT JOIN users u ON c.parent_id = u.id
           WHERE c.status = 'active' 
             AND (
               c.professional_id = ? 
               OR c.id IN (
                 SELECT DISTINCT child_id 
                 FROM assessments 
                 WHERE user_id = ?
               )
             )
           ORDER BY c.created_at DESC`,
          [userId, userId]
        ) as any[];
      }

      console.log('[Patients Controller] Found patients:', patientRows.length);

      // Get detailed stats for each patient
      const patientsWithStats = await Promise.all(
        patientRows.map(async (patient: any) => {
          // Calculate age
          const birthDate = new Date(patient.birth_date);
          const today = new Date();
          let age = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();
          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
          }

          // Get total assessments
          const [assessmentRows]: any = await pool.query(
            `SELECT COUNT(*) as count 
             FROM assessments 
             WHERE child_id = ? AND user_id = ?`,
            [patient.id, userId]
          );
          const totalAssessments = assessmentRows[0]?.count || 0;

          // Get last assessment
          const [lastAssessmentRows]: any = await pool.query(
            `SELECT completed_at, created_at, risk_level, status
             FROM assessments 
             WHERE child_id = ? AND user_id = ?
             ORDER BY completed_at DESC, created_at DESC 
             LIMIT 1`,
            [patient.id, userId]
          );
          const lastAssessment = lastAssessmentRows[0] || null;

          // Use status from children table directly
          // Map database status to frontend status format
          let status: 'active' | 'inactive' | 'pending' = 'pending';
          if (patient.status === 'active') {
            status = 'active';
          } else if (patient.status === 'inactive') {
            status = 'inactive';
          } else if (patient.status === 'archived') {
            status = 'inactive';
          } else {
            // Default to pending if status is null or unknown
            status = 'pending';
          }

          // Determine risk level from last assessment
          let riskLevel: 'low' | 'moderate' | 'high' | null = null;
          if (lastAssessment?.risk_level) {
            const risk = lastAssessment.risk_level;
            if (risk === 'low') riskLevel = 'low';
            else if (risk === 'moderate' || risk === 'elevated') riskLevel = 'moderate';
            else if (risk === 'high') riskLevel = 'high';
          }

          // Get tags from assessment types
          const [tagsRows]: any = await pool.query(
            `SELECT DISTINCT at.name
             FROM assessments a
             JOIN assessment_types at ON a.assessment_type_id = at.id
             WHERE a.child_id = ? AND a.user_id = ?
             ORDER BY a.created_at DESC
             LIMIT 3`,
            [patient.id, userId]
          );
          const tags = tagsRows.map((row: any) => row.name);

          return {
            id: patient.id,
            name: patient.name,
            birthDate: patient.birth_date,
            age,
            gender: patient.gender === 'male' ? 'M' : patient.gender === 'female' ? 'F' : 'M',
            parentName: patient.parent_name || 'N/A',
            parentPhone: patient.parent_phone || 'N/A',
            parentEmail: patient.parent_email || 'N/A',
            address: '', // Not stored in children table
            status,
            riskLevel,
            lastAssessment: lastAssessment?.completed_at 
              ? new Date(lastAssessment.completed_at).toLocaleDateString('pt-BR')
              : null,
            totalAssessments,
            nextAppointment: null, // Not implemented yet
            notes: patient.notes || '',
            tags,
            createdAt: patient.created_at,
            avatar: patient.avatar || null,
          };
        })
      );

      res.json({
        success: true,
        data: patientsWithStats,
      });
    } catch (error: any) {
      console.error('Error fetching patients:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar pacientes',
        details: error.message,
      });
    }
  }
}
