# Variáveis de Ambiente - DesenvolveBem Backend

Este arquivo documenta todas as variáveis de ambiente necessárias para o funcionamento do backend.

## 📋 Configuração Básica

Crie um arquivo `.env` na raiz do diretório `backend/` com as seguintes variáveis:

```env
# ============================================
# SERVER CONFIGURATION
# ============================================
PORT=3000
NODE_ENV=development
API_URL=http://localhost:3000

# ============================================
# DATABASE CONFIGURATION
# ============================================
DB_HOST=localhost
DB_NAME=db_desenvbem
DB_USER=db_desenvbem
DB_PASSWORD=SUA_SENHA_AQUI
DB_PORT=3306

# ============================================
# JWT CONFIGURATION
# ============================================
JWT_SECRET=GERE_UM_SECRET_SEGURO_AQUI
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=GERE_UM_REFRESH_SECRET_SEGURO_AQUI
JWT_REFRESH_EXPIRES_IN=30d

# ============================================
# CORS CONFIGURATION
# ============================================
CORS_ORIGIN=http://localhost:8080

# ============================================
# RATE LIMITING
# ============================================
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# ============================================
# MERCADO PAGO CONFIGURATION
# ============================================
# Access Token do Mercado Pago (obtido em https://www.mercadopago.com.br/developers/panel)
MERCADOPAGO_ACCESS_TOKEN=YOUR_ACCESS_TOKEN_HERE

# Public Key do Mercado Pago (para uso no frontend)
MERCADOPAGO_PUBLIC_KEY=YOUR_PUBLIC_KEY_HERE

# Webhook Secret (opcional, para validação de webhooks)
MERCADOPAGO_WEBHOOK_SECRET=YOUR_WEBHOOK_SECRET_HERE

# ============================================
# FRONTEND URL (para redirecionamentos após pagamento)
# ============================================
FRONTEND_URL=http://localhost:8080

# ============================================
# OPENAI CONFIGURATION
# ============================================
# API Key da OpenAI (obtido em https://platform.openai.com/api-keys)
OPENAI_API_KEY=YOUR_OPENAI_API_KEY_HERE
```

## 🔑 Como Obter as Credenciais do Mercado Pago

1. Acesse https://www.mercadopago.com.br/developers/panel
2. Faça login com sua conta Mercado Pago
3. Crie uma nova aplicação ou selecione uma existente
4. Na seção "Credenciais de teste" ou "Credenciais de produção":
   - **Access Token**: Token de acesso para operações no backend
   - **Public Key**: Chave pública para uso no frontend (opcional, se você quiser usar o SDK do Mercado Pago no frontend)
   - **Webhook Secret**: Secret para validar webhooks (opcional)

### Modo de Teste vs Produção

- **Teste**: Use as credenciais de teste para desenvolvimento. Os pagamentos não serão reais.
- **Produção**: Use as credenciais de produção quando estiver pronto para receber pagamentos reais.

## ⚠️ Segurança

- **NUNCA** commite o arquivo `.env` no controle de versão
- Mantenha as credenciais seguras e não as compartilhe
- Use diferentes credenciais para desenvolvimento e produção
- Rotacione as credenciais periodicamente em produção

## 🔑 Como Obter a API Key da OpenAI

1. Acesse https://platform.openai.com/api-keys
2. Faça login ou crie uma conta
3. Crie uma nova API Key
4. Copie a chave gerada (começa com `sk-`)
5. Adicione ao arquivo `.env` como `OPENAI_API_KEY`

**Nota**: A API Key é necessária para gerar relatórios detalhados por IA após o pagamento das triagens.

## 📝 Notas

- O `JWT_SECRET` deve ser uma string aleatória e segura em produção
- O `CORS_ORIGIN` deve apontar para a URL do seu frontend
- O `FRONTEND_URL` é usado para redirecionamentos após pagamentos
- O `API_URL` é usado para webhooks do Mercado Pago
- O `OPENAI_API_KEY` é usado para gerar relatórios por IA (veja `OPENAI_INTEGRATION.md` para mais detalhes)
