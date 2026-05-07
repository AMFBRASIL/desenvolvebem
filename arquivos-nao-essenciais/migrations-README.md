# Migrações do Banco de Dados

Este diretório contém arquivos SQL de migração para atualizar o banco de dados incrementalmente.

## 📋 Como Usar

### Executar uma migração específica

```bash
# Usando MySQL CLI
mysql -h localhost -u db_desenvbem -p db_desenvbem < migrations/001_add_assessment_price_and_payment_fields.sql

# Ou usando o script Node.js (se disponível)
npm run migrate:001
```

### Executar todas as migrações

```bash
# Execute os arquivos SQL em ordem numérica
for file in migrations/*.sql; do
  mysql -h localhost -u db_desenvbem -p db_desenvbem < "$file"
done
```

## 📝 Convenções

- Arquivos devem seguir o padrão: `XXX_description.sql`
- Onde `XXX` é um número sequencial (001, 002, 003, etc.)
- Cada arquivo deve ser idempotente (pode ser executado múltiplas vezes sem erro)
- Use `IF NOT EXISTS` e `IF EXISTS` para evitar erros em execuções repetidas

## 🔄 Migrações Disponíveis

### 001_add_assessment_price_and_payment_fields.sql
- **Data**: 2026-01-21
- **Descrição**: Adiciona campo `price` na tabela `assessment_types` e campos de rastreamento de pagamento na tabela `assessments`
- **Alterações**:
  - Adiciona coluna `price` em `assessment_types`
  - Adiciona colunas `payment_transaction_id` e `payment_preference_id` em `assessments`
  - Adiciona índice para busca por transação de pagamento

### 002_add_ai_report_field.sql
- **Data**: 2026-01-21
- **Descrição**: Adiciona campo `ai_report` na tabela `assessments` para armazenar relatórios gerados por IA
- **Alterações**:
  - Adiciona coluna `ai_report TEXT` em `assessments`

### 003_add_access_code_field.sql
- **Data**: 2026-01-21
- **Descrição**: Adiciona campo `access_code` na tabela `assessments` para permitir consulta pública por código alfanumérico
- **Alterações**:
  - Adiciona coluna `access_code VARCHAR(50) UNIQUE` em `assessments`
  - Adiciona índice `idx_access_code` para busca rápida por código
  - Formato do código: `TIPO-ANO-NÚMERO` (ex: `TDAH-2026-001`)

## ⚠️ Importante

- Sempre faça backup do banco antes de executar migrações em produção
- Teste as migrações em ambiente de desenvolvimento primeiro
- Verifique se as migrações são compatíveis com a versão atual do MySQL
