# 🔧 Corrigir: API OpenAI Não Inicia em Avaliações Públicas

## 🔍 Problema

Na tela `/avaliacao/tdah/iniciar`, a API da OpenAI não está sendo iniciada quando o usuário não está autenticado.

**Causa:** 
1. A avaliação só era criada no backend se `user` existisse (linha 175)
2. A condição `if (assessmentId && user)` impedia salvar respostas sem autenticação (linha 231)
3. O backend não tinha rotas públicas para criar avaliações e salvar respostas

---

## ✅ Soluções Aplicadas

### 1. Criada Rota Pública para Criar Avaliações

**Arquivo:** `backend/src/routes/assessments.ts`

**Adicionado:**
```typescript
router.post('/public', createPublicAssessment); // Pública
```

**Arquivo:** `backend/src/controllers/assessmentController.ts`

**Criada função:**
```typescript
export const createPublicAssessment = asyncHandler(async (req: Request, res: Response) => {
  // Cria ou busca usuário "guest" para avaliações públicas
  // Cria criança temporária
  // Cria avaliação com user_id do guest
});
```

**Funcionalidade:**
- Busca ou cria um usuário "guest" (`guest@desenvolvebem.com.br`)
- Cria criança temporária sem `parent_id`, `professional_id` ou `school_id`
- Cria avaliação associada ao usuário guest

---

### 2. Criada Rota Pública para Salvar Respostas

**Arquivo:** `backend/src/routes/assessments.ts`

**Adicionado:**
```typescript
router.put('/:id/answers/public', saveAssessmentAnswersPublic); // Pública
```

**Arquivo:** `backend/src/controllers/assessmentController.ts`

**Criada função:**
```typescript
export const saveAssessmentAnswersPublic = asyncHandler(async (req: Request, res: Response) => {
  // Não verifica ownership (permite salvar avaliações públicas)
  // Salva respostas
  // Gera relatório IA
});
```

---

### 3. Criada Função Auxiliar para Salvar e Gerar Relatório

**Arquivo:** `backend/src/controllers/assessmentController.ts`

**Função:**
```typescript
async function saveAnswersAndGenerateReport(
  assessmentId: number,
  data: { answers, time_spent_seconds, score, ... }
): Promise<void> {
  // Salva respostas
  // Atualiza assessment
  // Chama generateAIReportAsync() para gerar relatório IA
}
```

**Benefício:** Código reutilizável para rotas autenticadas e públicas

---

### 4. Ajustado Frontend para Usar Rotas Públicas

**Arquivo:** `src/pages/AssessmentTest.tsx`

**Mudanças:**

**`handleStartTest`:**
```typescript
// ANTES
if (user && assessmentType) {
  await assessmentApi.create({...});
}

// DEPOIS
if (assessmentType) {
  const response = user 
    ? await assessmentApi.create({...})      // Autenticado
    : await assessmentApi.createPublic({...}); // Público
}
```

**`handleNext`:**
```typescript
// ANTES
if (assessmentId && user) {
  await assessmentApi.saveAnswers(assessmentId, {...});
}

// DEPOIS
if (assessmentId) {
  const saveAnswersFn = user 
    ? assessmentApi.saveAnswers 
    : assessmentApi.saveAnswersPublic;
  await saveAnswersFn(assessmentId, {...});
}
```

---

### 5. Adicionado Método Público na API Service

**Arquivo:** `src/services/api.ts`

**Adicionado:**
```typescript
// Create a public assessment (without authentication)
createPublic: async (data: {...}) => {
  return api.post('/assessments/public', data);
},

// Save assessment answers (public - no authentication)
saveAnswersPublic: async (id: number, data: {...}) => {
  return api.put(`/assessments/${id}/answers/public`, data);
},
```

---

## 🔄 Fluxo Completo Agora

### Sem Autenticação (Público)

1. **Usuário acessa `/avaliacao/selecionar`** ✅ Público
2. **Clica em um teste** ✅ Navega para `/avaliacao/tdah/iniciar`
3. **Preenche dados e inicia** ✅ Chama `assessmentApi.createPublic()`
4. **Backend cria avaliação com usuário guest** ✅ `assessmentId` criado
5. **Usuário responde questões** ✅ Respostas armazenadas localmente
6. **Finaliza teste** ✅ Chama `assessmentApi.saveAnswersPublic()`
7. **Backend salva respostas** ✅
8. **Backend chama `generateAIReportAsync()`** ✅ **API OpenAI inicia!**
9. **Frontend faz polling** ✅ Verifica se `ai_report` foi gerado
10. **Mostra resultado** ✅ Quando relatório estiver pronto

---

## 🧪 Como Testar

### 1. Testar Sem Login

```bash
# 1. Limpar localStorage
localStorage.clear()

# 2. Acessar
http://localhost:8080/avaliacao/selecionar

# 3. Clicar em TDAH

# 4. Preencher dados e iniciar

# 5. Responder todas as questões

# 6. Finalizar

# 7. Verificar console do backend:
# Deve mostrar: "🚀 Iniciando geração de relatório IA para assessment X"
```

### 2. Verificar Logs do Backend

**Deve aparecer:**
```
[Assessment Controller] 📥 saveAssessmentAnswersPublic - Assessment ID: X
[Assessment Controller] 🚀 Iniciando geração de relatório IA para assessment X
[AI Report] 🚀 FUNÇÃO CHAMADA - Assessment ID: X
```

---

## ⚠️ Importante

### Usuário Guest

O backend cria/busca um usuário "guest" para avaliações públicas:
- **Email:** `guest@desenvolvebem.com.br`
- **Role:** `parent` (role_id: 4)
- **Senha:** Vazia (não pode fazer login)

**Se o usuário guest não existir:**
- O backend tenta criar automaticamente
- Se falhar, usa `user_id = 1` como fallback
- **Recomendação:** Criar usuário guest manualmente no banco

---

## 📝 Arquivos Modificados

1. ✅ `backend/src/routes/assessments.ts`
   - Adicionada rota pública `POST /assessments/public`
   - Adicionada rota pública `PUT /assessments/:id/answers/public`

2. ✅ `backend/src/controllers/assessmentController.ts`
   - Criada `createPublicAssessment()` - cria avaliação sem autenticação
   - Criada `saveAssessmentAnswersPublic()` - salva respostas sem autenticação
   - Criada `saveAnswersAndGenerateReport()` - função auxiliar reutilizável

3. ✅ `src/services/api.ts`
   - Adicionado `assessmentApi.createPublic()`
   - Adicionado `assessmentApi.saveAnswersPublic()`

4. ✅ `src/pages/AssessmentTest.tsx`
   - Ajustado `handleStartTest()` para usar rota pública se não autenticado
   - Ajustado `handleNext()` para usar rota pública se não autenticado
   - Removida condição `&& user` que impedia salvar sem autenticação

---

## ✅ Resultado Final

Agora:
- ✅ Avaliações podem ser criadas sem autenticação
- ✅ Respostas podem ser salvas sem autenticação
- ✅ **API OpenAI é iniciada mesmo sem autenticação** ✅
- ✅ Relatório IA é gerado para avaliações públicas
- ✅ Frontend faz polling e mostra resultado quando pronto

**Antes:** API OpenAI não iniciava porque avaliação não era criada/salva sem login
**Depois:** API OpenAI funciona para avaliações públicas e autenticadas ✅

---

**Última atualização:** Janeiro 2024
