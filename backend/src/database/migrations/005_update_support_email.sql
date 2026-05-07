-- ============================================
-- MIGRATION: Update Support Email
-- Date: 2026-01-21
-- Description: Updates support_email to contato@desenvolvebem.com.br
-- ============================================

-- Update support email setting
UPDATE system_settings 
SET setting_value = 'contato@desenvolvebem.com.br',
    updated_at = CURRENT_TIMESTAMP
WHERE setting_key = 'support_email';

-- If setting doesn't exist, create it
INSERT INTO system_settings (setting_key, setting_value, setting_type, category, label, description)
VALUES ('support_email', 'contato@desenvolvebem.com.br', 'email', 'general', 'Email de Suporte', 'Email para contato e suporte')
ON DUPLICATE KEY UPDATE 
  setting_value = 'contato@desenvolvebem.com.br',
  updated_at = CURRENT_TIMESTAMP;

-- ============================================
-- Migration completed successfully
-- ============================================
