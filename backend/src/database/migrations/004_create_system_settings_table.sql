-- ============================================
-- MIGRATION: Create System Settings Table
-- Date: 2026-01-21
-- Description: Creates table to store system-wide settings and configurations
-- ============================================

-- System settings table
CREATE TABLE IF NOT EXISTS system_settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  setting_key VARCHAR(100) NOT NULL UNIQUE COMMENT 'Unique key for the setting (e.g., site_name, smtp_host)',
  setting_value TEXT COMMENT 'Value of the setting (can be JSON for complex data)',
  setting_type ENUM('string', 'number', 'boolean', 'json', 'email', 'url', 'password') DEFAULT 'string' COMMENT 'Type of the setting value',
  category VARCHAR(50) NOT NULL COMMENT 'Category: general, email, payment, security, features, notifications',
  label VARCHAR(255) NOT NULL COMMENT 'Human-readable label',
  description TEXT COMMENT 'Description/help text for the setting',
  is_public BOOLEAN DEFAULT FALSE COMMENT 'Whether this setting can be accessed without auth',
  is_encrypted BOOLEAN DEFAULT FALSE COMMENT 'Whether the value should be encrypted (for passwords, API keys)',
  validation_rules JSON COMMENT 'Validation rules (min, max, pattern, etc)',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (category),
  INDEX idx_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, category, label, description) VALUES
-- General Settings
('site_name', 'DesenvolveBem', 'string', 'general', 'Nome do Site', 'Nome da plataforma exibido para os usuários'),
('site_description', 'Plataforma de avaliação e desenvolvimento infantil', 'string', 'general', 'Descrição do Site', 'Descrição curta da plataforma'),
('site_url', 'http://localhost:8080', 'url', 'general', 'URL do Site', 'URL principal da aplicação'),
('support_email', 'contato@desenvolvebem.com.br', 'email', 'general', 'Email de Suporte', 'Email para contato e suporte'),
('maintenance_mode', 'false', 'boolean', 'general', 'Modo de Manutenção', 'Ativa/desativa o modo de manutenção do sistema'),

-- Email/SMTP Settings
('smtp_enabled', 'false', 'boolean', 'email', 'Habilitar SMTP', 'Ativa o envio de emails via SMTP'),
('smtp_host', '', 'string', 'email', 'Servidor SMTP', 'Host do servidor SMTP (ex: smtp.gmail.com)'),
('smtp_port', '587', 'number', 'email', 'Porta SMTP', 'Porta do servidor SMTP (587 para TLS, 465 para SSL)'),
('smtp_secure', 'true', 'boolean', 'email', 'Conexão Segura', 'Usar TLS/SSL para conexão SMTP'),
('smtp_user', '', 'email', 'email', 'Usuário SMTP', 'Email/usuário para autenticação SMTP'),
('smtp_password', '', 'password', 'email', 'Senha SMTP', 'Senha para autenticação SMTP'),
('smtp_from_name', 'DesenvolveBem', 'string', 'email', 'Nome do Remetente', 'Nome exibido como remetente dos emails'),
('smtp_from_email', 'noreply@desenvolvebem.com.br', 'email', 'email', 'Email do Remetente', 'Email usado como remetente'),

-- Payment Settings (Mercado Pago)
('payment_mercadopago_enabled', 'true', 'boolean', 'payment', 'Habilitar Mercado Pago', 'Ativa integração com Mercado Pago'),
('payment_mercadopago_access_token', '', 'password', 'payment', 'Access Token Mercado Pago', 'Token de acesso do Mercado Pago'),
('payment_mercadopago_public_key', '', 'string', 'payment', 'Public Key Mercado Pago', 'Chave pública do Mercado Pago'),
('payment_mercadopago_webhook_secret', '', 'password', 'payment', 'Webhook Secret', 'Secret para validação de webhooks'),
('payment_test_mode', 'true', 'boolean', 'payment', 'Modo de Teste', 'Usa ambiente de testes do Mercado Pago'),

-- AI/OpenAI Settings
('ai_openai_enabled', 'true', 'boolean', 'ai', 'Habilitar OpenAI', 'Ativa geração de relatórios por IA'),
('ai_openai_api_key', '', 'password', 'ai', 'API Key OpenAI', 'Chave de API da OpenAI'),
('ai_openai_model', 'gpt-4o-mini', 'string', 'ai', 'Modelo OpenAI', 'Modelo da OpenAI a ser usado'),
('ai_openai_temperature', '0.7', 'number', 'ai', 'Temperatura', 'Temperatura para geração (0-2)'),
('ai_openai_max_tokens', '2000', 'number', 'ai', 'Max Tokens', 'Número máximo de tokens na resposta'),

-- Security Settings
('security_jwt_secret', '', 'password', 'security', 'JWT Secret', 'Chave secreta para tokens JWT'),
('security_jwt_expires_in', '7d', 'string', 'security', 'Expiração JWT', 'Tempo de expiração dos tokens JWT'),
('security_password_min_length', '8', 'number', 'security', 'Tamanho Mínimo Senha', 'Tamanho mínimo para senhas'),
('security_require_strong_password', 'true', 'boolean', 'security', 'Senha Forte Obrigatória', 'Exige senha forte (maiúsculas, números, símbolos)'),
('security_rate_limit_enabled', 'true', 'boolean', 'security', 'Habilitar Rate Limiting', 'Ativa limitação de requisições'),
('security_rate_limit_window', '900000', 'number', 'security', 'Janela Rate Limit (ms)', 'Janela de tempo para rate limiting'),
('security_rate_limit_max', '100', 'number', 'security', 'Máximo de Requisições', 'Número máximo de requisições por janela'),

-- Feature Flags
('feature_assessments_enabled', 'true', 'boolean', 'features', 'Avaliações Habilitadas', 'Permite criação de avaliações'),
('feature_games_enabled', 'true', 'boolean', 'features', 'Jogos Habilitados', 'Permite acesso aos jogos terapêuticos'),
('feature_affiliates_enabled', 'true', 'boolean', 'features', 'Afiliados Habilitados', 'Ativa sistema de afiliados'),
('feature_ai_reports_enabled', 'true', 'boolean', 'features', 'Relatórios IA Habilitados', 'Ativa geração de relatórios por IA'),
('feature_public_consultation', 'true', 'boolean', 'features', 'Consulta Pública', 'Permite consulta de triagens por código'),

-- Notification Settings
('notifications_email_enabled', 'true', 'boolean', 'notifications', 'Notificações por Email', 'Envia notificações por email'),
('notifications_payment_confirmation', 'true', 'boolean', 'notifications', 'Confirmação de Pagamento', 'Envia email ao confirmar pagamento'),
('notifications_assessment_complete', 'true', 'boolean', 'notifications', 'Avaliação Completa', 'Envia email ao completar avaliação'),
('notifications_ai_report_ready', 'true', 'boolean', 'notifications', 'Relatório IA Pronto', 'Envia email quando relatório IA está pronto')

ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- ============================================
-- Migration completed successfully
-- ============================================
