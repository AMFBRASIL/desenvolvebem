# 💳 Integração PIX com Mercado Pago

## 📋 Resumo

A integração PIX foi implementada para gerar QR Codes reais através da API do Mercado Pago, permitindo pagamentos instantâneos para desbloquear relatórios de triagens.

## 🔌 Endpoints Criados

### Backend

**POST `/api/assessments/:id/payment/pix`**
- Cria um pagamento PIX para uma avaliação específica
- Retorna QR Code em base64 e código PIX para copiar/colar
- Requer autenticação

**Resposta:**
```json
{
  "success": true,
  "data": {
    "id": "123456789",
    "status": "pending",
    "statusDetail": "pending_waiting_payment",
    "qrCode": "00020126580014BR.GOV.BCB.PIX...",
    "qrCodeBase64": "iVBORw0KGgoAAAANSUhEUgAA...",
    "transactionAmount": 29.90,
    "dateCreated": "2026-01-21T10:00:00.000Z",
    "dateOfExpiration": "2026-01-21T11:00:00.000Z"
  }
}
```

## 🔄 Fluxo de Pagamento PIX

1. **Usuário completa a triagem**
   - Frontend cria assessment no backend
   - Respostas são salvas ao finalizar

2. **Usuário clica em "Desbloquear Resultado"**
   - Modal de benefícios é exibido
   - Usuário confirma e clica em "Gerar PIX"

3. **Geração do QR Code**
   - Frontend chama `POST /api/assessments/:id/payment/pix`
   - Backend cria pagamento PIX no Mercado Pago
   - QR Code e código PIX são retornados

4. **Exibição do QR Code**
   - QR Code é exibido como imagem (base64)
   - Código PIX disponível para copiar
   - Valor e data de expiração mostrados

5. **Verificação de Pagamento**
   - Frontend verifica status a cada 5 segundos
   - Quando pagamento é aprovado, relatório é liberado
   - Webhook do Mercado Pago também marca como pago

## 🎨 Interface do Usuário

O componente `AssessmentUnlockScreen` foi atualizado para:

- ✅ Exibir QR Code real do Mercado Pago
- ✅ Mostrar código PIX para copiar/colar
- ✅ Exibir valor e data de expiração
- ✅ Verificar pagamento automaticamente
- ✅ Instruções de como pagar
- ✅ Feedback visual durante o processo

## 🔧 Configuração Necessária

### 1. Credenciais do Mercado Pago

Adicione no arquivo `backend/.env`:

```env
MERCADOPAGO_ACCESS_TOKEN=seu_access_token_aqui
```

### 2. Chave PIX no Mercado Pago

⚠️ **IMPORTANTE**: Você precisa ter uma chave PIX cadastrada na sua conta do Mercado Pago para receber pagamentos PIX.

1. Acesse: https://www.mercadopago.com.br/developers/panel
2. Vá em "Configurações" > "Chaves PIX"
3. Cadastre uma chave PIX (CPF, CNPJ, e-mail, etc.)

## 📱 Como Funciona

### Geração do QR Code

```typescript
// Backend cria pagamento PIX
const paymentData = {
  transaction_amount: 29.90,
  description: "Triagem TDAH",
  payment_method_id: "pix",
  payer: {
    email: "user@email.com",
    first_name: "Nome",
    last_name: "Sobrenome",
  }
};

// Mercado Pago retorna QR Code
{
  qrCode: "00020126580014BR.GOV.BCB.PIX...",
  qrCodeBase64: "iVBORw0KGgoAAAANSUhEUgAA...",
  dateOfExpiration: "2026-01-21T11:00:00.000Z"
}
```

### Verificação Automática

O frontend verifica o status do pagamento a cada 5 segundos:

```typescript
// Polling automático
setInterval(async () => {
  const assessment = await assessmentApi.getById(assessmentId);
  if (assessment.data.is_paid) {
    // Liberar relatório
  }
}, 5000);
```

## 🔒 Segurança

- ✅ Pagamentos são processados diretamente pelo Mercado Pago
- ✅ Webhook valida pagamentos no servidor
- ✅ QR Codes expiram automaticamente
- ✅ Verificação dupla (polling + webhook)

## 🧪 Testes

### Modo Sandbox

Use credenciais de teste do Mercado Pago:
- Pagamentos não são reais
- QR Codes podem ser gerados
- Webhooks podem ser simulados

### Modo Produção

Use credenciais de produção:
- Pagamentos são reais
- Requer chave PIX cadastrada
- Webhooks devem estar configurados

## 📝 Notas Importantes

1. **Chave PIX**: É obrigatório ter uma chave PIX cadastrada no Mercado Pago
2. **Expiração**: QR Codes PIX expiram em 30 minutos por padrão
3. **Webhook**: Configure a URL do webhook no painel do Mercado Pago:
   - URL: `https://seu-dominio.com/api/payments/webhook`
4. **CPF Opcional**: O CPF do pagador é opcional, mas recomendado

## 🐛 Troubleshooting

### QR Code não aparece
- Verifique se o Access Token está correto
- Confirme se há chave PIX cadastrada
- Verifique logs do backend

### Pagamento não é confirmado
- Verifique se o webhook está configurado
- Confirme se a URL do webhook está acessível
- Verifique logs do webhook no Mercado Pago

### Erro ao gerar PIX
- Verifique credenciais no `.env`
- Confirme se o assessment existe
- Verifique se o usuário está autenticado
