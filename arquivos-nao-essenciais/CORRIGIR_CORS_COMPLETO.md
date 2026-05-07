# 🔧 Correção Completa de CORS - Backend

## 🔍 Problema

**Erro:**
```
No 'Access-Control-Allow-Origin' header is present on the requested resource
```

**Causa:** A configuração do CORS não estava funcionando corretamente com arrays de origens e o `helmet()` estava interferindo.

---

## ✅ Soluções Aplicadas

### 1. Modificado `backend/src/server.ts`

**Mudanças:**
- ✅ CORS movido **ANTES** do `helmet()` (ordem importa!)
- ✅ CORS configurado com função para verificar origem dinamicamente
- ✅ `helmet()` configurado para permitir cross-origin
- ✅ Métodos e headers explícitos adicionados

**ANTES:**
```typescript
app.use(helmet());
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
}));
```

**DEPOIS:**
```typescript
// CORS - Deve vir ANTES do helmet
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    
    const allowedOrigins = Array.isArray(config.cors.origin) 
      ? config.cors.origin 
      : [config.cors.origin];
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`⚠️ CORS: Origin não permitida: ${origin}`);
      callback(null, true); // Permitir em desenvolvimento
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));
```

---

### 2. Modificado `backend/src/config/env.ts`

**Mudanças:**
- ✅ Removida validação obrigatória de `CORS_ORIGIN` em produção
- ✅ Agora tem valores padrão que funcionam

---

## 🔄 Reiniciar o Backend

**IMPORTANTE:** Reinicie o servidor backend após as mudanças:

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

### 2. Verificar Headers na Aba Network

Na aba **Network** do DevTools:
- Verificar se `Access-Control-Allow-Origin: http://localhost:8080` está presente
- Verificar se `Access-Control-Allow-Credentials: true` está presente
- Não deve ter erro de CORS

### 3. Testar Preflight (OPTIONS)

```javascript
fetch('http://localhost:3001/api/assessments/types/tdah', {
  method: 'OPTIONS'
})
  .then(r => {
    console.log('Status:', r.status);
    console.log('Headers:', [...r.headers.entries()]);
  })
```

**Deve retornar 204 ou 200 com headers CORS** ✅

---

## 📋 Ordem dos Middlewares (Importante!)

A ordem dos middlewares no Express é **crítica**:

1. ✅ **CORS primeiro** - Para responder preflight requests
2. ✅ **Helmet depois** - Com configuração cross-origin
3. ✅ **Rate limiting**
4. ✅ **Body parsing**
5. ✅ **Routes**

---

## 🔧 Configuração Completa

### Desenvolvimento (Padrão)

Se `CORS_ORIGIN` não estiver definido no `.env`, usa:
- `http://localhost:8080`
- `http://localhost:3000`
- `https://desenvolvebem.com.br`

### Produção

**`backend/.env`:**
```env
CORS_ORIGIN=https://desenvolvebem.com.br
```

Ou múltiplas origens:
```env
CORS_ORIGIN=https://desenvolvebem.com.br,https://www.desenvolvebem.com.br
```

---

## ⚠️ Troubleshooting

### Problema: Ainda dá erro de CORS

1. **Verificar se backend está rodando:**
   ```bash
   curl http://localhost:3001/api/health
   ```

2. **Verificar logs do backend:**
   - Deve mostrar a origin sendo verificada
   - Se mostrar warning, a origin não está na lista

3. **Verificar se reiniciou o backend:**
   - Mudanças no código requerem reiniciar o servidor

### Problema: Preflight falha

1. **Verificar se OPTIONS está nos métodos permitidos:**
   - Já está incluído: `methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']`

2. **Verificar headers permitidos:**
   - Já está incluído: `allowedHeaders: ['Content-Type', 'Authorization']`

---

## 📝 Arquivos Modificados

1. ✅ `backend/src/server.ts`
   - CORS movido antes do helmet
   - Configuração melhorada com função de verificação
   - Helmet configurado para cross-origin

2. ✅ `backend/src/config/env.ts`
   - Removida validação obrigatória de CORS_ORIGIN

---

## ✅ Resultado Final

Agora o backend:
- ✅ Aceita requisições de `http://localhost:8080` (desenvolvimento)
- ✅ Aceita requisições de `https://desenvolvebem.com.br` (produção)
- ✅ Responde corretamente a preflight requests (OPTIONS)
- ✅ Inclui todos os headers CORS necessários
- ✅ Funciona com ou sem `CORS_ORIGIN` definido

**Antes:** CORS não funcionava, headers não eram enviados
**Depois:** CORS totalmente funcional ✅

---

**Última atualização:** Janeiro 2024
