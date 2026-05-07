# Integração OpenAI - Geração de Relatórios por IA

Este documento descreve a integração da OpenAI GPT para gerar relatórios detalhados de triagens.

## 📋 Visão Geral

Quando uma triagem é finalizada e o pagamento é confirmado, o sistema automaticamente gera um relatório completo usando a API da OpenAI. O relatório é baseado em:

- Dados da triagem (respostas, pontuações, categorias)
- Tipo de triagem realizada
- Informações do participante
- Literatura científica sobre o tema

## 🔧 Configuração

### 1. Obter API Key da OpenAI

1. Acesse https://platform.openai.com/api-keys
2. Faça login ou crie uma conta
3. Crie uma nova API Key
4. Copie a chave gerada

### 2. Configurar Variável de Ambiente

Adicione a seguinte variável ao arquivo `.env` do backend:

```env
OPENAI_API_KEY=sk-...
```

### 3. Instalar Dependências

As dependências já estão incluídas no `package.json`. Execute:

```bash
cd backend
npm install
```

## 🚀 Como Funciona

### Fluxo Automático

1. **Triagem Finalizada**: Quando o usuário completa a triagem, os dados são salvos no banco com status `pending`
2. **Pagamento Confirmado**: Quando o pagamento é confirmado (via webhook ou verificação manual):
   - Status muda para `completed`
   - `is_paid` muda para `true`
   - **Geração automática do relatório por IA** (assíncrona, não bloqueia a confirmação)
3. **Relatório Gerado**: O relatório é salvo no campo `ai_report` da tabela `assessments`

### Geração Manual

O relatório também pode ser gerado manualmente através do endpoint:

```
POST /api/assessments/:id/ai-report
```

### Consulta do Relatório

Para buscar o relatório gerado:

```
GET /api/assessments/:id/ai-report
```

## 📝 Estrutura do Prompt

O prompt enviado para a IA inclui:

1. **Dados do Participante**: Nome, idade
2. **Tipo de Triagem**: Nome completo, descrição
3. **Resultados**: Pontuação total, percentual, nível de risco, tempo gasto
4. **Análise por Categoria**: Pontuações detalhadas por categoria
5. **Respostas Detalhadas**: Todas as respostas fornecidas

### Instruções para a IA

A IA recebe instruções para gerar um relatório com:

- **Resumo Executivo**: Visão geral dos resultados
- **Análise Detalhada por Categoria**: Interpretação de cada categoria
- **Interpretação dos Resultados**: Significado prático das pontuações
- **Recomendações Baseadas em Evidências**: Sugestões práticas e científicas
- **Observações Importantes**: Limitações e próximos passos

## 🎯 Modelo Utilizado

Atualmente, o sistema usa o modelo **GPT-4o-mini** da OpenAI, que oferece:

- Boa qualidade de análise
- Custo eficiente
- Respostas rápidas
- Suporte a português

Para usar o GPT-4 completo (maior qualidade, maior custo), altere em `backend/src/services/openaiService.ts`:

```typescript
model: 'gpt-4o-mini', // Mude para 'gpt-4' ou 'gpt-4-turbo'
```

## 💾 Armazenamento

O relatório gerado é armazenado no campo `ai_report` (TEXT) da tabela `assessments`. Isso permite:

- Acesso rápido sem precisar gerar novamente
- Histórico de relatórios
- Redução de custos (não gera novamente se já existe)

## 🔄 Cache

O sistema implementa cache automático:

- Se o relatório já existe, retorna o existente
- Se não existe, gera um novo
- O frontend pode forçar uma nova geração se necessário

## ⚠️ Tratamento de Erros

- Se a geração falhar, o erro é logado mas não bloqueia o fluxo de pagamento
- O usuário pode tentar gerar novamente manualmente
- Mensagens de erro são claras e informativas

## 📊 Exemplo de Uso no Frontend

```typescript
// Buscar relatório existente
const response = await assessmentApi.getAIReport(assessmentId);

// Gerar novo relatório
const response = await assessmentApi.generateAIReport(assessmentId);
```

## 🔐 Segurança

- A API Key da OpenAI é armazenada apenas no backend (`.env`)
- Nunca é exposta ao frontend
- Requer autenticação para gerar/buscar relatórios
- Verifica propriedade da triagem antes de gerar

## 💰 Custos

O uso da API da OpenAI gera custos baseados em:

- Modelo utilizado (GPT-4o-mini é mais barato)
- Tamanho do prompt (número de tokens)
- Tamanho da resposta gerada

**Estimativa**: Cada relatório custa aproximadamente $0.01 - $0.05 USD (dependendo do modelo e tamanho).

## 🛠️ Troubleshooting

### Erro: "OpenAI API key not configured"
- Verifique se `OPENAI_API_KEY` está no arquivo `.env`
- Reinicie o servidor após adicionar a variável

### Erro: "Error generating AI report"
- Verifique se a API Key é válida
- Verifique se há créditos na conta OpenAI
- Verifique os logs do servidor para mais detalhes

### Relatório não está sendo gerado automaticamente
- Verifique se o pagamento foi realmente confirmado
- Verifique os logs do servidor
- Tente gerar manualmente via endpoint

## 📚 Referências

- [OpenAI API Documentation](https://platform.openai.com/docs)
- [OpenAI Pricing](https://openai.com/pricing)
- [OpenAI API Keys](https://platform.openai.com/api-keys)
