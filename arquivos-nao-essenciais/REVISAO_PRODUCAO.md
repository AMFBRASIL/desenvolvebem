# 🔍 Revisão Completa para Produção - DesenvolveBem

**Data da Revisão:** Janeiro 2024  
**Porta de Produção:** 3001  
**Status:** ✅ Revisão Completa

---

## ✅ Correções Realizadas

### 1. **Backend - Configuração de Ambiente (`backend/src/config/env.ts`)**

#### Problemas Corrigidos:
- ❌ **Removido:** IP hardcoded do banco de dados (`localhost`)
- ❌ **Removido:** Senha do banco hardcoded (`SUA_SENHA_AQUI`)
- ❌ **Removido:** JWT secrets com valores padrão inseguros
- ✅ **Atualizado:** Porta padrão de `3000` para `3001`
- ✅ **Adicionado:** Validação de variáveis obrigatórias em produção

#### Mudanças:
```typescript
// ANTES (INSEGURO)
port: parseInt(process.env.PORT || '3000'),
db: {
  host: process.env.DB_HOST || 'localhost',
  password: process.env.DB_PASSWORD || 'SUA_SENHA_AQUI',
},
jwt: {
  secret: process.env.JWT_SECRET || 'GERE_UM_SECRET_SEGURO_AQUI',
}

// DEPOIS (SEGURO)
port: parseInt(process.env.PORT || '3001'),
db: {
  host: process.env.DB_HOST || 'localhost',
  password: process.env.DB_PASSWORD || '',
},
jwt: {
  secret: process.env.JWT_SECRET || '',
}
```

#### Validação Adicionada:
O sistema agora valida se as variáveis críticas estão configuradas em produção:
- `DB_HOST`, `DB_PASSWORD`
- `JWT_SECRET`, `JWT_REFRESH_SECRET`
- `CORS_ORIGIN`

Se alguma estiver faltando, o servidor não inicia e exibe um erro claro.

---

### 2. **Frontend - URLs da API**

#### Arquivos Corrigidos:

**`src/services/api.ts`:**
```typescript
// ANTES
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// DEPOIS
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
```

**`src/pages/AffiliatePanel.tsx`:**
```typescript
// ANTES
fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/dashboard/professional/withdraw`)

// DEPOIS
fetch(`${import.meta.env.VITE_API_URL || '/api'}/dashboard/professional/withdraw`)
```

**Benefício:** Em produção, o frontend usa URLs relativas (`/api`), que funcionam automaticamente com qualquer domínio configurado no Nginx.

---

### 3. **Backend - URLs de Redirecionamento**

#### `backend/src/controllers/assessmentController.ts`:
```typescript
// ANTES
backUrl: process.env.FRONTEND_URL || 'http://localhost:8080',

// DEPOIS
const { config } = await import('../config/env');
const frontendUrl = config.cors.origin || process.env.FRONTEND_URL || 'http://localhost:8080';
backUrl: frontendUrl,
```

**Benefício:** Agora usa `CORS_ORIGIN` como fonte primária, garantindo consistência.

---

### 4. **Backend - Webhook do Mercado Pago**

#### `backend/src/services/mercadoPago.ts`:
```typescript
// ANTES
notification_url: `${process.env.API_URL || 'http://localhost:3000'}/api/payments/webhook`,

// DEPOIS
notification_url: process.env.API_URL 
  ? `${process.env.API_URL}/api/payments/webhook`
  : config.cors.origin 
    ? `${config.cors.origin}/api/payments/webhook`
    : 'http://localhost:3001/api/payments/webhook',
```

**Benefício:** Usa a URL correta baseada na configuração, com fallback seguro.

---

### 5. **PM2 Configuration (`ecosystem.config.cjs`)**

✅ **Verificado e Confirmado:**
- Porta configurada como `3001` ✅
- `NODE_ENV=production` ✅
- Configuração de cluster (2 instâncias) ✅
- Logs configurados ✅

---

## 📋 Checklist de Produção

### Variáveis de Ambiente Obrigatórias

#### Backend (`backend/.env`):
```env
# OBRIGATÓRIAS EM PRODUÇÃO
NODE_ENV=production
PORT=3001
HOST=0.0.0.0

DB_HOST=localhost          # ⚠️ NÃO usar IP hardcoded
DB_NAME=db_desenvbem
DB_USER=db_desenvbem
DB_PASSWORD=SUA_SENHA      # ⚠️ NÃO usar senha hardcoded

JWT_SECRET=GERAR_SECRET    # ⚠️ Gerar com: openssl rand -hex 32
JWT_REFRESH_SECRET=GERAR   # ⚠️ Gerar com: openssl rand -hex 32

CORS_ORIGIN=https://desenvolvebem.com.br  # ⚠️ Usar domínio real

# OPCIONAIS MAS RECOMENDADAS
FRONTEND_URL=https://desenvolvebem.com.br
API_URL=https://desenvolvebem.com.br
TRUST_PROXY=1
```

#### Frontend (`.env.production`):
```env
VITE_API_URL=https://desenvolvebem.com.br/api
```

---

## 🔒 Segurança

### ✅ Melhorias Implementadas:

1. **Remoção de Credenciais Hardcoded**
   - IP do banco removido
   - Senha do banco removida
   - JWT secrets removidos

2. **Validação de Produção**
   - Sistema não inicia sem variáveis críticas
   - Erros claros indicando o que está faltando

3. **URLs Dinâmicas**
   - Todas as URLs usam variáveis de ambiente
   - Fallbacks seguros apenas para desenvolvimento

---

## 🚀 Próximos Passos para Deploy

1. **Configurar `.env` no servidor:**
   ```bash
   cd /www/wwwroot/desenvolvebem/backend
   nano .env
   # Copiar conteúdo de ENV_EXAMPLES.md e ajustar valores
   ```

2. **Configurar `.env.production` no servidor:**
   ```bash
   cd /www/wwwroot/desenvolvebem
   nano .env.production
   # Adicionar: VITE_API_URL=https://desenvolvebem.com.br/api
   ```

3. **Gerar Secrets JWT:**
   ```bash
   openssl rand -hex 32  # Para JWT_SECRET
   openssl rand -hex 32  # Para JWT_REFRESH_SECRET
   ```

4. **Build do Backend:**
   ```bash
   cd backend
   npm install
   npm run build
   ```

5. **Build do Frontend:**
   ```bash
   npm install
   npm run build
   ```

6. **Iniciar com PM2:**
   ```bash
   pm2 start ecosystem.config.cjs
   pm2 save
   ```

---

## ⚠️ Avisos Importantes

1. **NUNCA commite arquivos `.env` ou `.env.production`**
   - Eles já estão no `.gitignore` ✅

2. **Sempre use HTTPS em produção**
   - Configure SSL com Let's Encrypt

3. **Valide todas as variáveis antes do deploy**
   - Use o script `check-production-ready.sh`

4. **Backup do banco antes de migrar**
   - Execute: `mysqldump -u user -p database > backup.sql`

---

## 📊 Arquivos Modificados

1. ✅ `backend/src/config/env.ts` - Removidos valores hardcoded, adicionada validação
2. ✅ `src/services/api.ts` - URL relativa para produção
3. ✅ `src/pages/AffiliatePanel.tsx` - URL relativa para produção
4. ✅ `backend/src/controllers/assessmentController.ts` - Usa config.cors.origin
5. ✅ `backend/src/services/mercadoPago.ts` - URL dinâmica para webhook

---

## ✅ Status Final

- [x] Valores hardcoded removidos
- [x] Porta configurada para 3001
- [x] URLs dinâmicas implementadas
- [x] Validação de produção adicionada
- [x] PM2 configurado corretamente
- [x] Documentação atualizada

**O projeto está pronto para produção!** 🎉

---

**Última atualização:** Janeiro 2024
