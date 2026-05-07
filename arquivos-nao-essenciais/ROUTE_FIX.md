# 🔧 Correção de Rota - PIX Payment

## Problema

A rota `POST /api/assessments/:id/payment/pix` estava retornando 404 (Not Found).

## Causa

No Express.js, as rotas são processadas na ordem em que são definidas. A rota genérica `/:id` estava sendo definida antes da rota específica `/:id/payment/pix`, fazendo com que o Express tentasse fazer match com `/:id` primeiro, resultando em 404.

## Solução

Reorganizei as rotas em `backend/src/routes/assessments.ts` para que as rotas mais específicas venham **antes** das rotas genéricas:

```typescript
// ✅ CORRETO - Rotas específicas primeiro
router.get('/:id/payment/check', checkAssessmentPayment);
router.post('/:id/payment/pix', createAssessmentPixPayment);
router.post('/:id/payment', createAssessmentPayment);
router.put('/:id/answers', saveAssessmentAnswers);
router.post('/:id/mark-paid', markAssessmentAsPaid);

// ✅ Rota genérica por último
router.get('/:id', getAssessmentById);
```

## ⚠️ Importante

**Reinicie o servidor backend** para que as mudanças tenham efeito:

```bash
cd backend
npm run dev
```

Ou se estiver em produção:

```bash
cd backend
npm run build
npm start
```

## Verificação

Após reiniciar, teste a rota:

```bash
POST http://localhost:3000/api/assessments/1/payment/pix
Authorization: Bearer <token>
```

A rota deve funcionar corretamente agora.
