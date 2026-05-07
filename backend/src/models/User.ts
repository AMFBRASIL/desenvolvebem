import pool from '../config/database';
import bcrypt from 'bcryptjs';

export interface User {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  phone?: string;
  avatar?: string;
  role_id: number;
  is_active: boolean;
  is_verified: boolean;
  verification_token?: string;
  reset_password_token?: string;
  reset_password_expires?: Date;
  last_login?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface UserWithRole extends User {
  role?: {
    id: number;
    name: string;
    slug: string;
  };
}

export class UserModel {
  static async create(data: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    role_id: number;
  }): Promise<User> {
    const password_hash = await bcrypt.hash(data.password, 10);
    
    const [result]: any = await pool.query(
      `INSERT INTO users (email, password_hash, name, phone, role_id) 
       VALUES (?, ?, ?, ?, ?)`,
      [data.email, password_hash, data.name, data.phone || null, data.role_id]
    );
    
    const created = await this.findById(result.insertId);
    if (!created) {
      throw new Error('Failed to create user');
    }
    return created;
  }
  
  static async findById(id: number): Promise<User | null> {
    const [rows]: any = await pool.query(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    
    return rows.length > 0 ? rows[0] : null;
  }
  
  static async findByEmail(email: string): Promise<UserWithRole | null> {
    const [rows]: any = await pool.query(
      `SELECT u.*, r.id as role_id_fk, r.name as role_name, r.slug as role_slug 
       FROM users u 
       LEFT JOIN roles r ON u.role_id = r.id 
       WHERE u.email = ?`,
      [email]
    );
    
    if (rows.length === 0) return null;
    
    const user = rows[0];
    return {
      ...user,
      role: user.role_id_fk ? {
        id: user.role_id_fk,
        name: user.role_name,
        slug: user.role_slug,
      } : undefined,
    };
  }
  
  static async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password_hash);
  }
  
  static async updateLastLogin(userId: number): Promise<void> {
    await pool.query(
      'UPDATE users SET last_login = NOW() WHERE id = ?',
      [userId]
    );
  }
  
  static async update(userId: number, data: Partial<User>): Promise<User> {
    const fields: string[] = [];
    const values: any[] = [];
    
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id') {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });
    
    if (fields.length === 0) {
      return this.findById(userId) as Promise<User>;
    }
    
    values.push(userId);
    await pool.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    
    return this.findById(userId) as Promise<User>;
  }
  
  static async findAll(filters?: {
    role_id?: number;
    is_active?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<UserWithRole[]> {
    let query = `
      SELECT u.*, r.id as role_id_fk, r.name as role_name, r.slug as role_slug 
      FROM users u 
      LEFT JOIN roles r ON u.role_id = r.id 
      WHERE 1=1
    `;
    const params: any[] = [];
    
    if (filters?.role_id) {
      query += ' AND u.role_id = ?';
      params.push(filters.role_id);
    }
    
    if (filters?.is_active !== undefined) {
      query += ' AND u.is_active = ?';
      params.push(filters.is_active);
    }
    
    query += ' ORDER BY u.created_at DESC';
    
    if (filters?.limit) {
      query += ' LIMIT ?';
      params.push(filters.limit);
      
      if (filters?.offset) {
        query += ' OFFSET ?';
        params.push(filters.offset);
      }
    }
    
    const [rows]: any = await pool.query(query, params);
    
    return rows.map((user: any) => ({
      ...user,
      role: user.role_id_fk ? {
        id: user.role_id_fk,
        name: user.role_name,
        slug: user.role_slug,
      } : undefined,
    }));
  }
}
