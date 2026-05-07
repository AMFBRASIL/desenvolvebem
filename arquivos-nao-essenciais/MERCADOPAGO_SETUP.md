# 🔑 Configuração do Mercado Pago

## 📍 Onde está gravada a API KEY do Mercado Pago?

A API KEY (Access Token) do Mercado Pago está configurada através de **variáveis de ambiente** no arquivo `.env` localizado na raiz do diretório `backend/`.

## 📂 Estrutura de Arquivos

```
backend/
├── .env                    ← AQUI você configura as credenciais (não commitado)
├── .env.example            ← Template de exemplo (pode ser commitado)
├── src/
│   ├── config/
│   │   └── env.ts         ← Lê as variáveis de ambiente
│   └── services/
│       └── mercadoPago.ts ← Usa as credenciais
```

## 🔧 Como Configurar

### Passo 1: Criar/Editar arquivo `.env`

Crie um arquivo chamado `.env` na raiz do diretório `backend/` (se ainda não existir):

```bash
cd backend
# No Windows PowerShell:
New-Item -Path .env -ItemType File -Force

# No Linux/Mac:
touch .env
```

### Passo 2: Adicionar as credenciais

Abra o arquivo `.env` e adicione as seguintes variáveis:

```env
# ============================================
# MERCADO PAGO CONFIGURATION
# ============================================
MERCADOPAGO_ACCESS_TOKEN=seu_access_token_aqui
MERCADOPAGO_PUBLIC_KEY=sua_public_key_aqui
MERCADOPAGO_WEBHOOK_SECRET=seu_webhook_secret_aqui
```

### Passo 3: Obter as credenciais do Mercado Pago

1. Acesse: https://www.mercadopago.com.br/developers/panel
2. Faça login com sua conta Mercado Pago
3. Crie uma nova aplicação ou selecione uma existente
4. Vá em **"Credenciais"**
5. Copie:
   - **Access Token** → `MERCADOPAGO_ACCESS_TOKEN`
   - **Public Key** → `MERCADOPAGO_PUBLIC_KEY` (opcional)
   - **Webhook Secret** → `MERCADOPAGO_WEBHOOK_SECRET` (opcional)

### Passo 4: Colar no arquivo `.env`

```env
MERCADOPAGO_ACCESS_TOKEN=APP_USR-1234567890123456-123456-abcdef1234567890abcdef1234567890-123456789
MERCADOPAGO_PUBLIC_KEY=APP_USR-12345678-12345678-12345678-12345678-12345678-12345678-12345678-12345678
MERCADOPAGO_WEBHOOK_SECRET=seu_secret_aqui_se_houver
```

## 🔍 Como o Sistema Usa as Credenciais

### 1. Leitura das Variáveis (`src/config/env.ts`)

```typescript
export const config = {
  mercadoPago: {
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '',
    publicKey: process.env.MERCADOPAGO_PUBLIC_KEY || '',
    webhookSecret: process.env.MERCADOPAGO_WEBHOOK_SECRET || '',
  },
};
```

### 2. Uso no Serviço (`src/services/mercadoPago.ts`)

```typescript
import { config } from '../config/env';

const client = new MercadoPagoConfig({
  accessToken: config.mercadoPago.accessToken, // ← Usa a variável de ambiente
  options: {
    timeout: 5000,
  },
});
```

## ⚠️ Importante

1. **NUNCA commite o arquivo `.env`** no Git
   - Ele já está no `.gitignore`
   - Contém informações sensíveis

2. **Use credenciais diferentes para desenvolvimento e produção**
   - Desenvolvimento: Use credenciais de **teste**
   - Produção: Use credenciais de **produção**

3. **Modo de Teste vs Produção**
   - **Teste**: Pagamentos não são reais, use para desenvolvimento
   - **Produção**: Pagamentos reais, use apenas quando estiver pronto

## 🧪 Verificar se está Configurado

Após configurar, reinicie o servidor backend e verifique os logs:

```bash
cd backend
npm run dev
```

Se houver erro relacionado ao Mercado Pago, verifique:
- Se o arquivo `.env` existe
- Se as variáveis estão escritas corretamente (sem espaços extras)
- Se o Access Token está correto

## 📝 Exemplo Completo do `.env`

```env
# Server
PORT=3000
NODE_ENV=development
API_URL=http://localhost:3000

# Database
DB_HOST=localhost
DB_NAME=db_desenvbem
DB_USER=db_desenvbem
DB_PASSWORD=SUA_SENHA_AQUI
DB_PORT=3306

# JWT
JWT_SECRET=seu_jwt_secret_aqui
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:8080

# Mercado Pago
MERCADOPAGO_ACCESS_TOKEN=APP_USR-1234567890123456-123456-abcdef1234567890abcdef1234567890-123456789
MERCADOPAGO_PUBLIC_KEY=APP_USR-12345678-12345678-12345678-12345678-12345678-12345678-12345678-12345678
MERCADOPAGO_WEBHOOK_SECRET=seu_secret_aqui

# Frontend
FRONTEND_URL=http://localhost:8080
```

## 🔒 Segurança

- Mantenha o arquivo `.env` seguro
- Não compartilhe as credenciais
- Rotacione as credenciais periodicamente em produção
- Use variáveis de ambiente do sistema em produção (não arquivo .env)
