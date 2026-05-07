# 📝 Exemplos de Arquivos de Ambiente

## Frontend (.env.production)

Crie o arquivo `.env.production` na raiz do projeto:

```env
VITE_API_URL=https://desenvolvebem.com.br/api
```

## Backend (backend/.env)

Crie o arquivo `.env` na pasta `backend/`:

```env
# Ambiente
NODE_ENV=production
PORT=3001
HOST=0.0.0.0

# Banco de Dados
DB_HOST=localhost
DB_NAME=db_desenvbem
DB_USER=db_desenvbem
DB_PASSWORD=sua_senha_segura_aqui
DB_PORT=3306

# JWT
JWT_SECRET=seu_jwt_secret_super_seguro_aqui_2024
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=seu_refresh_secret_super_seguro_aqui_2024
JWT_REFRESH_EXPIRES_IN=30d

# CORS - IMPORTANTE: Use seu domínio real
CORS_ORIGIN=https://desenvolvebem.com.br

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Mercado Pago (Produção)
MERCADOPAGO_ACCESS_TOKEN=seu_access_token_producao
MERCADOPAGO_PUBLIC_KEY=sua_public_key_producao
MERCADOPAGO_WEBHOOK_SECRET=seu_webhook_secret

# OpenAI
OPENAI_API_KEY=sk-sua_chave_openai_aqui

# Trust Proxy (importante para rate limiting)
TRUST_PROXY=1
```

## ⚠️ Importante

- **NUNCA** commite arquivos `.env` ou `.env.production` no Git
- Use senhas fortes e seguras
- Em produção, use variáveis de ambiente do sistema ou serviços de gerenciamento de secrets
- Atualize `CORS_ORIGIN` com seu domínio real
- Use certificados SSL em produção
