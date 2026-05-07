-- ============================================
-- MIGRATION: Make user_id nullable in assessments table
-- Date: 2026-01-XX
-- Description: Allows public assessments to be created without a user_id
-- ============================================

-- Make user_id nullable
ALTER TABLE assessments 
MODIFY COLUMN user_id INT NULL COMMENT 'User who created/administered the assessment. NULL for public assessments without authentication.';

-- Update foreign key constraint to allow NULL
-- Note: MySQL automatically handles this when column becomes nullable
-- The existing FOREIGN KEY constraint will still work with NULL values

-- ============================================
-- Migration completed successfully
-- ============================================
