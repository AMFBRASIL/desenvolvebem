-- Migration: Make parent_id nullable in children table
-- This allows professionals to create patients without requiring a parent_id
-- Date: 2025-01-XX

-- Make parent_id nullable
ALTER TABLE children 
MODIFY COLUMN parent_id INT NULL;

-- Update foreign key constraint to allow NULL
-- Note: MySQL automatically handles this when column becomes nullable
-- But we need to ensure the constraint allows NULL values

-- Add comment to clarify the change
ALTER TABLE children 
MODIFY COLUMN parent_id INT NULL COMMENT 'Parent user ID. Can be NULL for patients created by professionals.';
