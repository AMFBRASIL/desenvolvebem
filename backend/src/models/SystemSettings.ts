import pool from '../config/database';

export interface SystemSetting {
  id: number;
  setting_key: string;
  setting_value: string | null;
  setting_type: 'string' | 'number' | 'boolean' | 'json' | 'email' | 'url' | 'password';
  category: string;
  label: string;
  description: string | null;
  is_public: boolean;
  is_encrypted: boolean;
  validation_rules: any | null;
  created_at: Date;
  updated_at: Date;
}

export class SystemSettingsModel {
  // Get all settings
  static async findAll(): Promise<SystemSetting[]> {
    const [rows]: any = await pool.query(
      `SELECT * FROM system_settings ORDER BY category, setting_key`
    );
    return rows as SystemSetting[];
  }

  // Get settings by category
  static async findByCategory(category: string): Promise<SystemSetting[]> {
    const [rows]: any = await pool.query(
      `SELECT * FROM system_settings WHERE category = ? ORDER BY setting_key`,
      [category]
    );
    return rows as SystemSetting[];
  }

  // Get setting by key
  static async findByKey(key: string): Promise<SystemSetting | null> {
    const [rows]: any = await pool.query(
      `SELECT * FROM system_settings WHERE setting_key = ?`,
      [key]
    );
    return rows.length > 0 ? rows[0] as SystemSetting : null;
  }

  // Get multiple settings by keys
  static async findByKeys(keys: string[]): Promise<SystemSetting[]> {
    if (keys.length === 0) return [];
    
    const placeholders = keys.map(() => '?').join(',');
    const [rows]: any = await pool.query(
      `SELECT * FROM system_settings WHERE setting_key IN (${placeholders})`,
      keys
    );
    return rows as SystemSetting[];
  }

  // Update setting value
  static async updateValue(key: string, value: string | number | boolean): Promise<boolean> {
    const [result]: any = await pool.query(
      `UPDATE system_settings 
       SET setting_value = ?, updated_at = NOW() 
       WHERE setting_key = ?`,
      [String(value), key]
    );
    return result.affectedRows > 0;
  }

  // Update multiple settings
  static async updateMultiple(settings: Array<{ key: string; value: string | number | boolean }>): Promise<boolean> {
    if (settings.length === 0) return true;

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      for (const setting of settings) {
        await connection.query(
          `UPDATE system_settings 
           SET setting_value = ?, updated_at = NOW() 
           WHERE setting_key = ?`,
          [String(setting.value), setting.key]
        );
      }

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Create new setting
  static async create(setting: {
    setting_key: string;
    setting_value?: string | number | boolean;
    setting_type?: SystemSetting['setting_type'];
    category: string;
    label: string;
    description?: string;
    is_public?: boolean;
    is_encrypted?: boolean;
    validation_rules?: any;
  }): Promise<SystemSetting> {
    const [result]: any = await pool.query(
      `INSERT INTO system_settings 
       (setting_key, setting_value, setting_type, category, label, description, is_public, is_encrypted, validation_rules)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        setting.setting_key,
        setting.setting_value !== undefined ? String(setting.setting_value) : null,
        setting.setting_type || 'string',
        setting.category,
        setting.label,
        setting.description || null,
        setting.is_public || false,
        setting.is_encrypted || false,
        setting.validation_rules ? JSON.stringify(setting.validation_rules) : null,
      ]
    );

    const [rows]: any = await pool.query(
      `SELECT * FROM system_settings WHERE id = ?`,
      [result.insertId]
    );
    return rows[0] as SystemSetting;
  }

  // Delete setting
  static async delete(key: string): Promise<boolean> {
    const [result]: any = await pool.query(
      `DELETE FROM system_settings WHERE setting_key = ?`,
      [key]
    );
    return result.affectedRows > 0;
  }

  // Get settings as key-value object (for easy access)
  static async getAsObject(): Promise<Record<string, string>> {
    const settings = await this.findAll();
    const obj: Record<string, string> = {};
    settings.forEach(setting => {
      if (setting.setting_value !== null) {
        obj[setting.setting_key] = setting.setting_value;
      }
    });
    return obj;
  }
}
