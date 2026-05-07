-- ============================================
-- MIGRATION: Add Price Field to Assessment Types and Payment Support
-- Date: 2026-01-21
-- Description: Adds price field to assessment_types table for Mercado Pago integration
-- ============================================

-- Add price column to assessment_types table
-- Note: This will fail if column already exists, which is safe to ignore
ALTER TABLE assessment_types 
ADD COLUMN price DECIMAL(10,2) DEFAULT 29.90 COMMENT 'Price in BRL' AFTER age_range_max;

-- Update existing assessment types with default price if price is NULL
UPDATE assessment_types 
SET price = 29.90 
WHERE price IS NULL;

-- ============================================
-- Optional: Add payment transaction reference to assessments table
-- This allows tracking which payment transaction was used
-- ============================================

-- Add payment transaction ID field (for tracking Mercado Pago payments)
-- Note: This will fail if column already exists, which is safe to ignore
ALTER TABLE assessments 
ADD COLUMN payment_transaction_id VARCHAR(255) NULL COMMENT 'Mercado Pago payment ID' AFTER paid_at;

-- Add payment preference ID field (for tracking Mercado Pago preferences)
-- Note: This will fail if column already exists, which is safe to ignore
ALTER TABLE assessments 
ADD COLUMN payment_preference_id VARCHAR(255) NULL COMMENT 'Mercado Pago preference ID' AFTER payment_transaction_id;

-- Add index for payment transaction lookup
-- Note: This will fail if index already exists, which is safe to ignore
CREATE INDEX idx_payment_transaction ON assessments(payment_transaction_id);

-- ============================================
-- Migration completed successfully
-- ============================================
