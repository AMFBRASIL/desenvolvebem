# 🔧 Corrigir CORS no Backend - Aceitar Múltiplas Origens

## 🔍 Problema

O backend está configurado com `CORS_ORIGIN=https://desenvolvebem.com.br`, mas em desenvolvimento local precisa aceitar `http://localhost:8080`.

**Erro:**
```
Access-Control-Allow-Origin header has a value 'https://desenvolvebem.com.br' 
that is not equal to the supplied origin 'http://localhost:8080'
```

---

## ✅ Solução Aplicada

### 1. Modificado `backend/src/config/env.ts`

**ANTES:**
```typescript
cors: {
  origin: process.env.CORS_ORIGIN || 'http://localhost:8080',
},
```

**DEPOIS:**
```typescript
cors: {
  origin: process.env.CORS_ORIGIN 
    ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
    : ['http://localhost:8080', 'http://localhost:3000', 'https://desenvolvebem.com.br'],
},
```

**Benefícios:**
- ✅ Aceita múltiplas origens (desenvolvimento e produção)
- ✅ Se `CORS_ORIGIN` não estiver definido, usa lista padrão
- ✅ Se `CORS_ORIGIN` estiver definido, pode ser uma lista separada por vírgulas

---

## 📋 Configuração do Backend

### Opção 1: Usar Lista Padrão (Recomendado para Desenvolvimento)

**Não definir `CORS_ORIGIN` no `.env`** - O código usará a lista padrão:
- `http://localhost:8080` (frontend local)
- `http://localhost:3000` (alternativa)
- `https://desenvolvebem.com.br` (produção)

### Opção 2: Definir Múltiplas Origens no `.env`

**`backend/.env`:**
```env
CORS_ORIGIN=http://localhost:8080,https://desenvolvebem.com.br
```

### Opção 3: Apenas Produção

**`backend/.env` (produção):**
```env
CORS_ORIGIN=https://desenvolvebem.com.br
```

---

## 🔄 Reiniciar o Backend

Após a mudança, **reinicie o servidor backend**:

```bash
cd backend
# Parar o servidor (Ctrl+C)
npm run dev
```

**Deve mostrar:**
```
🚀 Server running on port 3001
📡 Environment: development
🌐 API: http://0.0.0.0:3001/api
🌐 Local: http://localhost:3001/api
```

---

## 🧪 Verificar se Funcionou

### 1. Testar Requisição no Console

No console do navegador (F12):
```javascript
fetch('http://localhost:3001/api/assessments/types/tdah')
  .then(r => r.json())
  .then(console.log)
  .catch(console.error)
```

**Deve retornar dados sem erro de CORS** ✅

### 2. Verificar Headers CORS

Na aba **Network** do DevTools:
- Verificar se `Access-Control-Allow-Origin: http://localhost:8080` está presente
- Não deve ter erro de CORS

---

## 📝 Arquivos Modificados

1. ✅ `backend/src/config/env.ts`
   - Modificado para aceitar múltiplas origens
   - Suporta lista separada por vírgulas

---

## ⚠️ Importante

1. **Reiniciar o backend** após a mudança
2. **Verificar** se o backend está rodando na porta 3001
3. **Testar** requisições do frontend local

---

## ✅ Resultado Final

Agora o backend aceita requisições de:
- ✅ `http://localhost:8080` (desenvolvimento)
- ✅ `https://desenvolvebem.com.br` (produção)
- ✅ Outras origens configuradas via `CORS_ORIGIN`

**Antes:** Apenas uma origem (produção)
**Depois:** Múltiplas origens (desenvolvimento + produção) ✅

---

**Última atualização:** Janeiro 2024
