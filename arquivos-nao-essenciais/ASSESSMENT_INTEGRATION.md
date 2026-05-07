# Integração de Triagens com Banco de Dados e Mercado Pago

## 📋 Resumo

Este documento descreve a integração completa das triagens com o banco de dados MySQL e o sistema de pagamentos do Mercado Pago.

## 🗄️ Estrutura do Banco de Dados

### Tabelas Principais

1. **assessment_types**: Tipos de avaliação (TDAH, TEA, etc.)
   - Campo `price` adicionado para armazenar o preço de cada tipo

2. **assessments**: Sessões de avaliação realizadas
   - Armazena dados do usuário, status, pontuação, etc.
   - Campo `is_paid` indica se foi pago

3. **assessment_answers**: Respostas das questões
   - Vinculadas a uma assessment específica

## 🔌 Endpoints da API

### Assessments

- `GET /api/assessments/types` - Listar todos os tipos de avaliação
- `GET /api/assessments/types/:slug` - Obter tipo por slug
- `POST /api/assessments` - Criar nova avaliação
- `GET /api/assessments` - Listar avaliações do usuário
- `GET /api/assessments/:id` - Obter avaliação por ID
- `PUT /api/assessments/:id/answers` - Salvar respostas
- `POST /api/assessments/:id/payment` - Criar preferência de pagamento
- `POST /api/assessments/:id/mark-paid` - Marcar como pago

### Pagamentos

- `POST /api/payments/webhook` - Webhook do Mercado Pago
- `GET /api/payments/verify` - Verificar status do pagamento

## 💳 Integração Mercado Pago

### Configuração

1. Obter credenciais em https://www.mercadopago.com.br/developers/panel
2. Adicionar no `.env`:
   ```env
   MERCADOPAGO_ACCESS_TOKEN=seu_token_aqui
   MERCADOPAGO_PUBLIC_KEY=sua_chave_publica_aqui
   MERCADOPAGO_WEBHOOK_SECRET=seu_secret_aqui
   ```

### Fluxo de Pagamento

1. Usuário completa a triagem
2. Frontend chama `POST /api/assessments/:id/payment`
3. Backend cria preferência no Mercado Pago
4. Frontend redireciona para `initPoint` ou `sandboxInitPoint`
5. Usuário paga no Mercado Pago
6. Mercado Pago chama webhook `/api/payments/webhook`
7. Backend marca assessment como pago
8. Usuário é redirecionado de volta para a aplicação

## 🔄 Fluxo Completo

1. **Início da Triagem**
   - Usuário seleciona tipo de avaliação
   - Frontend cria assessment no backend via `POST /api/assessments`
   - Backend retorna ID da assessment

2. **Respondendo Questões**
   - Usuário responde questões
   - Respostas são armazenadas localmente no frontend

3. **Finalização**
   - Ao completar, frontend chama `PUT /api/assessments/:id/answers`
   - Backend salva respostas e calcula pontuação
   - Frontend mostra tela de pagamento

4. **Pagamento**
   - Frontend chama `POST /api/assessments/:id/payment`
   - Backend cria preferência no Mercado Pago
   - Usuário é redirecionado para pagamento
   - Após pagamento, webhook marca como pago

5. **Acesso ao Relatório**
   - Se `is_paid = true`, usuário pode ver relatório completo
   - Relatório é gerado com base nas respostas salvas

## 📝 Próximos Passos

1. Atualizar frontend para usar endpoints reais
2. Implementar cálculo de pontuação no backend
3. Criar sistema de geração de relatórios
4. Adicionar validações de segurança
5. Implementar sistema de códigos de acesso para vincular triagens antigas
