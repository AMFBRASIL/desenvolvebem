# 🔧 Corrigir CORS em Desenvolvimento Local

## 🔍 Problema

**Erro:**
```
Access to fetch at 'https://desenvolvebem.com.br/api/assessments/types/tdah' 
from origin 'http://localhost:8080' has been blocked by CORS policy
```

**Causa:** O frontend local está tentando acessar a API de produção, mas o backend de produção só aceita requisições de `https://desenvolvebem.com.br`, não de `http://localhost:8080`.

---

## ✅ Solução

### 1. Criar arquivo `.env.local` para desenvolvimento

O arquivo `.env.local` sobrescreve o `.env` em desenvolvimento e não é commitado no Git.

**Criar o arquivo na raiz do projeto:**

**Windows PowerShell:**
```powershell
cd d:\Projeto-NODE\desenvolvebem
echo "VITE_API_URL=http://localhost:3001/api" > .env.local
```

**Windows CMD:**
```cmd
cd d:\Projeto-NODE\desenvolvebem
echo VITE_API_URL=http://localhost:3001/api > .env.local
```

**Linux/Mac:**
```bash
cd /caminho/do/projeto
echo "VITE_API_URL=http://localhost:3001/api" > .env.local
```

**Ou criar manualmente:**
1. Criar arquivo `.env.local` na raiz do projeto
2. Adicionar:
```env
VITE_API_URL=http://localhost:3001/api
```

---

### 2. Verificar se o backend local está rodando

O backend deve estar rodando na porta 3001:

```bash
# No diretório backend/
cd backend
npm run dev
```

**Deve mostrar:**
```
Server running on port 3001
```

---

### 3. Verificar CORS no backend local

O backend local deve aceitar requisições de `http://localhost:8080`.

**Arquivo:** `backend/.env`

```env
CORS_ORIGIN=http://localhost:8080
```

**Ou para aceitar ambos (local e produção):**
```env
CORS_ORIGIN=http://localhost:8080,https://desenvolvebem.com.br
```

---

### 4. Reiniciar o servidor de desenvolvimento

Após criar o `.env.local`:

```bash
# Parar o servidor (Ctrl+C)
# Reiniciar
npm run dev
```

---

## 📋 Ordem de Prioridade do Vite

O Vite carrega variáveis de ambiente nesta ordem (maior prioridade primeiro):

1. `.env.local` - **Local para todas as máquinas** (não commitado)
2. `.env.[mode].local` - Ex: `.env.development.local`
3. `.env.[mode]` - Ex: `.env.development`
4. `.env` - **Valores padrão** (pode ser commitado)

**Para desenvolvimento:**
- `.env.local` → `VITE_API_URL=http://localhost:3001/api` ✅
- `.env` → `VITE_API_URL=https://desenvolvebem.com.br/api` (ignorado)

**Para produção (build):**
- `.env.production` → `VITE_API_URL=https://desenvolvebem.com.br/api` ✅

---

## 🧪 Verificar se Funcionou

### 1. Verificar variável carregada

No console do navegador (F12):
```javascript
console.log(import.meta.env.VITE_API_URL)
// Deve mostrar: http://localhost:3001/api
```

### 2. Verificar requisições

Na aba **Network** do DevTools:
- As requisições devem ir para `http://localhost:3001/api`
- **NÃO** devem ir para `https://desenvolvebem.com.br/api`

### 3. Testar uma requisição

```javascript
// No console do navegador
fetch('http://localhost:3001/api/assessments/types/tdah')
  .then(r => r.json())
  .then(console.log)
```

---

## 🔧 Configuração Completa

### Frontend (Raiz do projeto)

**`.env.local`** (desenvolvimento):
```env
VITE_API_URL=http://localhost:3001/api
```

**`.env.production`** (produção):
```env
VITE_API_URL=https://desenvolvebem.com.br/api
```

### Backend (`backend/.env`)

**Desenvolvimento:**
```env
CORS_ORIGIN=http://localhost:8080
PORT=3001
```

**Produção:**
```env
CORS_ORIGIN=https://desenvolvebem.com.br
PORT=3001
```

---

## ⚠️ Importante

1. **`.env.local`** está no `.gitignore` (não será commitado) ✅
2. **`.env.production`** também está no `.gitignore` ✅
3. **`.env.production.example`** pode ser commitado como exemplo ✅

---

## 📝 Resumo

1. ✅ Criar `.env.local` com `VITE_API_URL=http://localhost:3001/api`
2. ✅ Verificar backend local rodando na porta 3001
3. ✅ Verificar `CORS_ORIGIN=http://localhost:8080` no backend
4. ✅ Reiniciar servidor de desenvolvimento
5. ✅ Testar requisições

---

**Última atualização:** Janeiro 2024
