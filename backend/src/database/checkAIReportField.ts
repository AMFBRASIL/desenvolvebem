/**
 * Script to check if ai_report field exists in assessments table
 * Run with: tsx src/database/checkAIReportField.ts
 */
import pool from '../config/database';

async function checkAIReportField() {
  try {
    console.log('Checking if ai_report field exists in assessments table...');
    
    const [columns]: any = await pool.query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'assessments'
      AND COLUMN_NAME = 'ai_report'
    `);

    if (columns.length === 0) {
      console.error('❌ Field ai_report does NOT exist in assessments table!');
      console.log('\nPlease run the migration:');
      console.log('npm run migrate:run 002_add_ai_report_field.sql');
      process.exit(1);
    } else {
      console.log('✅ Field ai_report exists in assessments table');
      console.log('Field details:', columns[0]);
    }

    // Check a sample assessment
    const [assessments]: any = await pool.query(`
      SELECT id, ai_report IS NULL as has_null_report, 
             LENGTH(ai_report) as report_length
      FROM assessments 
      LIMIT 5
    `);

    console.log('\nSample assessments:');
    assessments.forEach((a: any) => {
      console.log(`  Assessment ${a.id}: ${a.has_null_report ? 'NULL' : `Has report (${a.report_length} chars)`}`);
    });

    await pool.end();
    process.exit(0);
  } catch (error: any) {
    console.error('Error checking field:', error);
    process.exit(1);
  }
}

checkAIReportField();
