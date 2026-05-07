-- ============================================
-- MIGRATION: Add Access Code Field to Assessments
-- Date: 2026-01-21
-- Description: Adds access_code field to assessments table for public consultation
-- ============================================

-- Add access_code column to assessments table
-- Note: This will fail if column already exists, which is safe to ignore
ALTER TABLE assessments 
ADD COLUMN access_code VARCHAR(50) NULL UNIQUE COMMENT 'Public access code for consultation (e.g., TDAH-2026-001)' AFTER id;

-- Add index for access_code lookup
-- Note: This will fail if index already exists, which is safe to ignore
CREATE INDEX idx_access_code ON assessments(access_code);

-- ============================================
-- Migration completed successfully
-- ============================================
