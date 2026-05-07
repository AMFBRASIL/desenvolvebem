import fs from 'fs';
import path from 'path';
import pool from '../config/database';

/**
 * Execute a specific migration file
 */
export async function runMigration(filename: string): Promise<void> {
  const migrationPath = path.join(__dirname, 'migrations', filename);
  
  if (!fs.existsSync(migrationPath)) {
    throw new Error(`Migration file not found: ${filename}`);
  }

  const sql = fs.readFileSync(migrationPath, 'utf-8');
  
  // Split by semicolons and filter empty statements
  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));

  console.log(`Running migration: ${filename}`);
  console.log(`Found ${statements.length} SQL statements`);

  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i];
    
    // Skip comments and empty lines
    if (statement.startsWith('--') || statement.length === 0) {
      continue;
    }

    try {
      console.log(`Executing statement ${i + 1}/${statements.length}...`);
      await pool.execute(statement);
      console.log(`✓ Statement ${i + 1} executed successfully`);
    } catch (error: any) {
      // Check if error is about column/table/index already existing (MySQL specific)
      const skipErrors = [
        'ER_DUP_FIELDNAME',      // Duplicate column name
        'ER_DUP_KEYNAME',        // Duplicate key name
        'ER_DUP_ENTRY',          // Duplicate entry
        'ER_CANT_DROP_FIELD_OR_KEY', // Cannot drop field/key (when trying to add existing)
      ];
      
      if (skipErrors.includes(error.code) || 
          error.message.includes('Duplicate column name') ||
          error.message.includes('Duplicate key name') ||
          error.message.includes('already exists')) {
        console.log(`⚠ Statement ${i + 1} skipped (already exists): ${error.message}`);
        continue;
      }
      
      console.error(`✗ Error executing statement ${i + 1}:`, error.message);
      console.error(`  Error code: ${error.code}`);
      throw error;
    }
  }

  console.log(`✓ Migration ${filename} completed successfully`);
}

/**
 * Run all migrations in order
 */
export async function runAllMigrations(): Promise<void> {
  const migrationsDir = path.join(__dirname, 'migrations');
  
  if (!fs.existsSync(migrationsDir)) {
    console.log('No migrations directory found');
    return;
  }

  const files = fs.readdirSync(migrationsDir)
    .filter(file => file.endsWith('.sql'))
    .sort(); // Sort alphabetically to ensure order

  console.log(`Found ${files.length} migration files`);

  for (const file of files) {
    await runMigration(file);
  }

  console.log('All migrations completed');
}

// Run if called directly
if (require.main === module) {
  const migrationFile = process.argv[2];
  
  if (migrationFile) {
    runMigration(migrationFile)
      .then(() => {
        console.log('Migration completed');
        process.exit(0);
      })
      .catch((error) => {
        console.error('Migration failed:', error);
        process.exit(1);
      });
  } else {
    runAllMigrations()
      .then(() => {
        console.log('All migrations completed');
        process.exit(0);
      })
      .catch((error) => {
        console.error('Migrations failed:', error);
        process.exit(1);
      });
  }
}
