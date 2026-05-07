-- Add AI-generated report field to assessments table
ALTER TABLE assessments
ADD COLUMN ai_report TEXT NULL COMMENT 'AI-generated detailed analysis report' AFTER risk_level;

-- Add index for AI report queries (optional, for future filtering)
-- CREATE INDEX idx_ai_report ON assessments(ai_report(100));
