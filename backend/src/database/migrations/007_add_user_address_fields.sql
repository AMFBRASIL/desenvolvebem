-- Migration: Add address fields to users table
-- Description: Adds CEP, street, number, complement, neighborhood, city, and state fields to users table

ALTER TABLE users
ADD COLUMN IF NOT EXISTS cep VARCHAR(10) NULL AFTER phone,
ADD COLUMN IF NOT EXISTS street VARCHAR(255) NULL AFTER cep,
ADD COLUMN IF NOT EXISTS address_number VARCHAR(20) NULL AFTER street,
ADD COLUMN IF NOT EXISTS complement VARCHAR(255) NULL AFTER address_number,
ADD COLUMN IF NOT EXISTS neighborhood VARCHAR(255) NULL AFTER complement,
ADD COLUMN IF NOT EXISTS city VARCHAR(100) NULL AFTER neighborhood,
ADD COLUMN IF NOT EXISTS state VARCHAR(2) NULL AFTER city,
ADD COLUMN IF NOT EXISTS country VARCHAR(100) DEFAULT 'Brasil' NULL AFTER state;

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_cep ON users(cep);
CREATE INDEX IF NOT EXISTS idx_users_city ON users(city);
CREATE INDEX IF NOT EXISTS idx_users_state ON users(state);
