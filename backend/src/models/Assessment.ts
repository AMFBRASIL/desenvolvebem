import pool from '../config/database';

export interface Assessment {
  id: number;
  access_code?: string | null; // Public access code (e.g., TDAH-2026-001)
  assessment_type_id: number;
  child_id: number;
  user_id: number | null; // NULL for public assessments without authentication
  status: 'pending' | 'in_progress' | 'completed' | 'reviewed' | 'cancelled';
  user_data: any; // JSON
  time_spent_seconds: number;
  score?: number;
  total_score?: number;
  percentage?: number;
  risk_level?: 'low' | 'moderate' | 'elevated' | 'high';
  ai_report?: string; // AI-generated detailed analysis report
  is_paid: boolean;
  paid_at?: Date;
  payment_transaction_id?: string | null;
  payment_preference_id?: string | null;
  started_at?: Date;
  completed_at?: Date;
  reviewed_by?: number;
  reviewed_at?: Date;
  report_version: number;
  created_at: Date;
  updated_at: Date;
}

export interface AssessmentAnswer {
  id: number;
  assessment_id: number;
  question_id: number;
  question_text?: string;
  answer_value: number;
  category?: string;
  created_at: Date;
}

export interface AssessmentType {
  id: number;
  slug: string;
  name: string;
  full_name: string;
  description?: string;
  short_description?: string;
  icon?: string;
  color?: string;
  bg_color?: string;
  gradient?: string;
  duration_minutes?: number;
  age_range_min?: number;
  age_range_max?: number;
  is_active: boolean;
  price: number;
  created_at: Date;
  updated_at: Date;
}

export class AssessmentModel {
  /**
   * Generate access code in format: TYPE-YYYY-NNN
   * Example: TDAH-2026-001
   */
  static async generateAccessCode(assessmentTypeId: number): Promise<string> {
    // Get assessment type slug from database
    const [typeRows]: any = await pool.query(
      `SELECT slug FROM assessment_types WHERE id = ?`,
      [assessmentTypeId]
    );

    if (typeRows.length === 0) {
      throw new Error(`Assessment type ${assessmentTypeId} not found`);
    }

    const slug = typeRows[0].slug;
    const year = new Date().getFullYear();
    const typePrefix = slug.toUpperCase().substring(0, 4); // First 4 chars, uppercase
    
    // Get the last assessment number for this type and year
    const [rows]: any = await pool.query(
      `SELECT access_code FROM assessments 
       WHERE access_code LIKE ? 
       ORDER BY id DESC 
       LIMIT 1`,
      [`${typePrefix}-${year}-%`]
    );

    let nextNumber = 1;
    if (rows.length > 0 && rows[0].access_code) {
      // Extract number from last code (e.g., "TDAH-2026-015" -> 15)
      const lastCode = rows[0].access_code;
      const match = lastCode.match(/-(\d+)$/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }

    // Format: TYPE-YYYY-NNN (with leading zeros)
    let code = `${typePrefix}-${year}-${String(nextNumber).padStart(3, '0')}`;
    
    // Ensure uniqueness (in case of race condition) - try up to 10 times
    let attempts = 0;
    while (attempts < 10) {
      const [existing]: any = await pool.query(
        `SELECT id FROM assessments WHERE access_code = ?`,
        [code]
      );

      if (existing.length === 0) {
        return code; // Code is unique
      }

      // Code exists, try next number
      nextNumber++;
      code = `${typePrefix}-${year}-${String(nextNumber).padStart(3, '0')}`;
      attempts++;
    }

    // Fallback: add timestamp if still not unique
    return `${typePrefix}-${year}-${String(nextNumber).padStart(3, '0')}-${Date.now().toString().slice(-4)}`;
  }

  // Create a new assessment
  static async create(data: {
    assessment_type_id: number;
    child_id: number;
    user_id: number | null; // NULL for public assessments
    user_data?: any;
  }): Promise<Assessment> {
    // Generate access code automatically
    let accessCode = null;
    try {
      accessCode = await this.generateAccessCode(data.assessment_type_id);
      console.log(`[Assessment Model] Generated access code: ${accessCode} for assessment type ${data.assessment_type_id}`);
    } catch (error) {
      console.error('[Assessment Model] Error generating access code:', error);
      // Continue without access code if generation fails (shouldn't happen, but safety first)
    }

    const [result]: any = await pool.query(
      `INSERT INTO assessments (access_code, assessment_type_id, child_id, user_id, user_data, status, started_at)
       VALUES (?, ?, ?, ?, ?, 'in_progress', NOW())`,
      [
        accessCode,
        data.assessment_type_id,
        data.child_id,
        data.user_id,
        data.user_data ? JSON.stringify(data.user_data) : null,
      ]
    );

    const created = await this.findById(result.insertId);
    if (!created) {
      throw new Error('Failed to create assessment');
    }
    return created;
  }

  // Find assessment by access code
  static async findByAccessCode(accessCode: string): Promise<Assessment | null> {
    const [rows]: any = await pool.query(
      `SELECT * FROM assessments WHERE access_code = ?`,
      [accessCode]
    );
    
    if (rows.length === 0) {
      return null;
    }

    const assessment = rows[0];
    
    // Parse JSON fields
    if (assessment.user_data) {
      try {
        assessment.user_data = typeof assessment.user_data === 'string' 
          ? JSON.parse(assessment.user_data) 
          : assessment.user_data;
      } catch (error) {
        console.error('Error parsing user_data:', error);
        assessment.user_data = null;
      }
    }

    return assessment as Assessment;
  }

  // Find assessment by ID
  static async findById(id: number): Promise<Assessment | null> {
    const [rows]: any = await pool.query(
      `SELECT a.*, 
              at.id as assessment_type_id_full,
              at.slug as assessment_type_slug,
              at.name as assessment_type_name,
              at.full_name as assessment_type_full_name,
              at.price as assessment_type_price,
              c.name as child_name,
              c.birth_date as child_birth_date
       FROM assessments a
       LEFT JOIN assessment_types at ON a.assessment_type_id = at.id
       LEFT JOIN children c ON a.child_id = c.id
       WHERE a.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      console.log(`[Assessment Model] findById: No assessment found with id ${id}`);
      return null;
    }

    const row = rows[0];
    const assessment: any = {
      id: row.id,
      access_code: row.access_code,
      assessment_type_id: row.assessment_type_id,
      child_id: row.child_id,
      user_id: row.user_id,
      status: row.status,
      user_data: row.user_data,
      time_spent_seconds: row.time_spent_seconds,
      score: row.score,
      total_score: row.total_score,
      percentage: row.percentage,
      risk_level: row.risk_level,
      ai_report: row.ai_report,
      is_paid: row.is_paid,
      paid_at: row.paid_at,
      payment_transaction_id: row.payment_transaction_id,
      payment_preference_id: row.payment_preference_id,
      started_at: row.started_at,
      completed_at: row.completed_at,
      reviewed_by: row.reviewed_by,
      reviewed_at: row.reviewed_at,
      report_version: row.report_version,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
    
    // Log all fields for debugging
    console.log(`[Assessment Model] findById ${id} - Fields returned:`, Object.keys(assessment));
    console.log(`[Assessment Model] findById ${id} - ai_report field exists:`, 'ai_report' in assessment);
    console.log(`[Assessment Model] findById ${id} - ai_report value:`, {
      isNull: assessment.ai_report === null,
      isUndefined: assessment.ai_report === undefined,
      type: typeof assessment.ai_report,
      length: assessment.ai_report?.length || 0,
    });
    
    if (assessment.user_data) {
      try {
        assessment.user_data = typeof assessment.user_data === 'string' 
          ? JSON.parse(assessment.user_data) 
          : assessment.user_data;
      } catch (error) {
        console.error('Error parsing user_data:', error);
      }
    }
    
    // Add related data
    if (row.assessment_type_name) {
      assessment.assessment_type_name = row.assessment_type_name;
      assessment.assessment_type_full_name = row.assessment_type_full_name;
      assessment.assessment_type_price = row.assessment_type_price;
    }
    
    if (row.child_name) {
      assessment.child_name = row.child_name;
      assessment.child_birth_date = row.child_birth_date;
    }
    
    // Log ai_report status for debugging
    if (assessment.ai_report) {
      console.log(`[Assessment Model] ✅ Assessment ${id} has ai_report (length: ${assessment.ai_report.length})`);
    } else {
      console.log(`[Assessment Model] ⚠️  Assessment ${id} does NOT have ai_report (value: ${assessment.ai_report})`);
    }
    
    return assessment;
  }

  // Find assessments by user
  static async findByUserId(userId: number, childId?: number): Promise<Assessment[]> {
    let query = `
      SELECT a.*, at.slug as assessment_type_slug, at.name as assessment_type_name,
             c.name as child_name, c.birth_date as child_birth_date
      FROM assessments a
      LEFT JOIN assessment_types at ON a.assessment_type_id = at.id
      LEFT JOIN children c ON a.child_id = c.id
      WHERE a.user_id = ?
    `;
    const params: any[] = [userId];

    if (childId) {
      query += ' AND a.child_id = ?';
      params.push(childId);
    }

    query += ' ORDER BY a.created_at DESC';

    const [rows]: any = await pool.query(query, params);

    return rows.map((row: any) => ({
      ...row,
      user_data: row.user_data ? JSON.parse(row.user_data) : null,
      access_code: row.access_code, // Include access_code
    }));
  }

  // Find assessments by school (all assessments for children linked to this school)
  static async findBySchoolId(schoolId: number, childId?: number): Promise<Assessment[]> {
    let query = `
      SELECT a.*, at.slug as assessment_type_slug, at.name as assessment_type_name,
             c.name as child_name, c.birth_date as child_birth_date
      FROM assessments a
      LEFT JOIN assessment_types at ON a.assessment_type_id = at.id
      LEFT JOIN children c ON a.child_id = c.id
      WHERE c.school_id = ?
    `;
    const params: any[] = [schoolId];

    if (childId) {
      query += ' AND a.child_id = ?';
      params.push(childId);
    }

    query += ' ORDER BY a.created_at DESC';

    const [rows]: any = await pool.query(query, params);

    return rows.map((row: any) => ({
      ...row,
      user_data: row.user_data ? JSON.parse(row.user_data) : null,
      access_code: row.access_code, // Include access_code
    }));
  }

  // Find all assessments (admin only)
  static async findAll(): Promise<Assessment[]> {
    const query = `
      SELECT a.*, at.slug as assessment_type_slug, at.name as assessment_type_name,
             c.name as child_name, c.birth_date as child_birth_date,
             u.name as user_name, u.email as user_email
      FROM assessments a
      LEFT JOIN assessment_types at ON a.assessment_type_id = at.id
      LEFT JOIN children c ON a.child_id = c.id
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY a.created_at DESC
    `;

    const [rows]: any = await pool.query(query);

    return rows.map((row: any) => ({
      ...row,
      user_data: row.user_data ? JSON.parse(row.user_data) : null,
      access_code: row.access_code, // Include access_code
    }));
  }

  // Update assessment
  static async update(
    id: number,
    data: {
      status?: string;
      time_spent_seconds?: number;
      score?: number;
      total_score?: number;
      percentage?: number;
      risk_level?: string;
      is_paid?: boolean;
      completed_at?: Date;
      payment_preference_id?: string;
      payment_transaction_id?: string;
      ai_report?: string;
      user_id?: number;
      child_id?: number;
    }
  ): Promise<Assessment | null> {
    const updates: string[] = [];
    const values: any[] = [];

    if (data.status !== undefined) {
      updates.push('status = ?');
      values.push(data.status);
    }
    if (data.time_spent_seconds !== undefined) {
      updates.push('time_spent_seconds = ?');
      values.push(data.time_spent_seconds);
    }
    if (data.score !== undefined) {
      updates.push('score = ?');
      values.push(data.score);
    }
    if (data.total_score !== undefined) {
      updates.push('total_score = ?');
      values.push(data.total_score);
    }
    if (data.percentage !== undefined) {
      updates.push('percentage = ?');
      values.push(data.percentage);
    }
    if (data.risk_level !== undefined) {
      updates.push('risk_level = ?');
      values.push(data.risk_level);
    }
    if (data.is_paid !== undefined) {
      updates.push('is_paid = ?');
      values.push(data.is_paid);
      if (data.is_paid) {
        updates.push('paid_at = NOW()');
      }
    }
    if (data.completed_at !== undefined) {
      updates.push('completed_at = ?');
      values.push(data.completed_at);
    }
    if (data.payment_preference_id !== undefined) {
      updates.push('payment_preference_id = ?');
      values.push(data.payment_preference_id);
    }
    if (data.payment_transaction_id !== undefined) {
      updates.push('payment_transaction_id = ?');
      values.push(data.payment_transaction_id);
    }
    if (data.ai_report !== undefined) {
      updates.push('ai_report = ?');
      values.push(data.ai_report);
    }
    if (data.user_id !== undefined) {
      updates.push('user_id = ?');
      values.push(data.user_id);
    }
    if (data.child_id !== undefined) {
      updates.push('child_id = ?');
      values.push(data.child_id);
    }

    if (updates.length === 0) return this.findById(id);

    updates.push('updated_at = NOW()');
    values.push(id);

    const query = `UPDATE assessments SET ${updates.join(', ')} WHERE id = ?`;
    console.log(`[Assessment Model] 📝 SQL Query:`, query);
    console.log(`[Assessment Model] 📝 Values count:`, values.length);
    console.log(`[Assessment Model] Updating assessment ${id} with fields: ${updates.filter(u => !u.includes('updated_at')).join(', ')}`);
    
    if (data.ai_report !== undefined) {
      console.log(`[Assessment Model] 📄 ai_report data:`, {
        length: data.ai_report.length,
        preview: data.ai_report.substring(0, 100) + '...',
        isNull: data.ai_report === null,
        isUndefined: data.ai_report === undefined,
      });
      console.log(`[Assessment Model] 📄 ai_report value type:`, typeof data.ai_report);
    }

    const [result]: any = await pool.query(query, values);
    
    console.log(`[Assessment Model] 📊 Update result for assessment ${id}:`, {
      affectedRows: result.affectedRows,
      changedRows: result.changedRows,
      insertId: result.insertId,
      warningCount: result.warningCount,
    });

    if (result.affectedRows === 0) {
      console.error(`[Assessment Model] ⚠️  No rows affected! Assessment ${id} may not exist.`);
    }

    // Wait a moment for database to commit
    await new Promise(resolve => setTimeout(resolve, 200));

    const updated = await this.findById(id);
    
    if (data.ai_report !== undefined) {
      console.log(`[Assessment Model] 🔍 Verification after update:`);
      console.log(`[Assessment Model]   - Updated assessment ID:`, updated?.id);
      console.log(`[Assessment Model]   - Has ai_report:`, !!updated?.ai_report);
      console.log(`[Assessment Model]   - ai_report length:`, updated?.ai_report?.length || 0);
      
      if (updated?.ai_report) {
        console.log(`[Assessment Model] ✅ ai_report confirmed saved for assessment ${id}`);
        console.log(`[Assessment Model] Preview: ${updated.ai_report.substring(0, 100)}...`);
      } else {
        console.error(`[Assessment Model] ❌ ai_report NOT found after update for assessment ${id}`);
        console.error(`[Assessment Model] Full updated object:`, JSON.stringify(updated, null, 2));
        
        // Try direct query to check
        const [directCheck]: any = await pool.query(
          'SELECT id, ai_report, LENGTH(ai_report) as report_len FROM assessments WHERE id = ?',
          [id]
        );
        console.log(`[Assessment Model] Direct SQL check:`, directCheck[0]);
      }
    }
    
    return updated;
  }

  // Save answers
  static async saveAnswers(
    assessmentId: number,
    answers: Array<{ question_id: number; question_text?: string; answer_value: number; category?: string }>
  ): Promise<void> {
    // Delete existing answers
    await pool.query('DELETE FROM assessment_answers WHERE assessment_id = ?', [assessmentId]);

    // Insert new answers
    if (answers.length > 0) {
      const values = answers.map(
        (answer) => [assessmentId, answer.question_id, answer.question_text || null, answer.answer_value, answer.category || null]
      );

      await pool.query(
        `INSERT INTO assessment_answers (assessment_id, question_id, question_text, answer_value, category)
         VALUES ?`,
        [values]
      );
    }
  }

  // Get answers for an assessment
  static async getAnswers(assessmentId: number): Promise<AssessmentAnswer[]> {
    const [rows]: any = await pool.query(
      `SELECT * FROM assessment_answers WHERE assessment_id = ? ORDER BY question_id`,
      [assessmentId]
    );

    return rows;
  }
}

export class AssessmentTypeModel {
  static async findAll(): Promise<AssessmentType[]> {
    const [rows]: any = await pool.query(
      `SELECT * FROM assessment_types WHERE is_active = true ORDER BY name`
    );

    return rows;
  }

  static async findBySlug(slug: string): Promise<AssessmentType | null> {
    const [rows]: any = await pool.query(
      `SELECT * FROM assessment_types WHERE slug = ? AND is_active = true`,
      [slug]
    );

    return rows.length > 0 ? rows[0] : null;
  }

  static async findById(id: number): Promise<AssessmentType | null> {
    const [rows]: any = await pool.query(
      `SELECT * FROM assessment_types WHERE id = ? AND is_active = true`,
      [id]
    );

    return rows.length > 0 ? rows[0] : null;
  }
}

export class ChildModel {
  static async create(data: {
    name: string;
    birth_date: Date;
    gender: 'male' | 'female' | 'other';
    parent_id?: number | null;
    professional_id?: number | null;
    school_id?: number | null;
  }): Promise<any> {
    const [result]: any = await pool.query(
      `INSERT INTO children (name, birth_date, gender, parent_id, professional_id, school_id, status)
       VALUES (?, ?, ?, ?, ?, ?, 'active')`,
      [
        data.name,
        data.birth_date,
        data.gender,
        data.parent_id || null,
        data.professional_id || null,
        data.school_id || null,
      ]
    );

    const [rows]: any = await pool.query('SELECT * FROM children WHERE id = ?', [result.insertId]);
    return rows[0];
  }

  static async findByParentId(parentId: number): Promise<any[]> {
    const [rows]: any = await pool.query(
      `SELECT * FROM children WHERE parent_id = ? AND status = 'active' ORDER BY created_at DESC`,
      [parentId]
    );

    return rows;
  }

  static async findById(id: number): Promise<any | null> {
    const [rows]: any = await pool.query('SELECT * FROM children WHERE id = ?', [id]);
    return rows.length > 0 ? rows[0] : null;
  }

  // Find all children (admin only)
  static async findAll(): Promise<any[]> {
    const [rows]: any = await pool.query(
      `SELECT c.*, u.name as parent_name, u.email as parent_email
       FROM children c
       LEFT JOIN users u ON c.parent_id = u.id
       WHERE c.status = 'active'
       ORDER BY c.created_at DESC`
    );
    return rows;
  }
}
