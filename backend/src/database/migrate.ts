import pool from '../config/database';
import fs from 'fs';
import path from 'path';

async function migrate() {
  try {
    console.log('🔄 Starting database migration...');
    
    // Read SQL schema file
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Split by semicolons and execute each statement
    const statements = schema
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith('--'));
    
    const connection = await pool.getConnection();
    
    try {
      for (const statement of statements) {
        if (statement.trim().length > 0) {
          await connection.execute(statement);
          console.log(`✅ Executed: ${statement.substring(0, 50)}...`);
        }
      }
      
      console.log('✅ Migration completed successfully!');
    } finally {
      connection.release();
    }
  } catch (error: any) {
    console.error('❌ Migration failed:', error.message);
    throw error;
  }
}

// Run migration if called directly
if (require.main === module) {
  migrate()
    .then(() => {
      console.log('✨ Database setup complete!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Migration error:', error);
      process.exit(1);
    });
}

export default migrate;
