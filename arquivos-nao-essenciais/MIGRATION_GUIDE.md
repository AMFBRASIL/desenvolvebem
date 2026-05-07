# Guia de Migração do Banco de Dados

Este guia explica como aplicar as migrações do banco de dados para adicionar suporte a pagamentos e preços nas triagens.

## 📋 Pré-requisitos

- MySQL 8.0+ instalado e rodando
- Acesso ao banco de dados `db_desenvbem`
- Credenciais de acesso ao banco

## 🚀 Opção 1: Usando o Script Node.js (Recomendado)

### Executar migração específica

```bash
cd backend
npm run migrate:001
```

### Executar todas as migrações

```bash
cd backend
npm run migrate:run
```

## 🚀 Opção 2: Usando MySQL CLI

### Executar migração específica

```bash
mysql -h localhost -u db_desenvbem -p db_desenvbem < src/database/migrations/001_add_assessment_price_and_payment_fields.sql
```

Você será solicitado a inserir a senha do banco de dados.

## 🚀 Opção 3: Usando um cliente MySQL (phpMyAdmin, MySQL Workbench, etc.)

1. Abra seu cliente MySQL favorito
2. Conecte-se ao banco `db_desenvbem`
3. Abra o arquivo `backend/src/database/migrations/001_add_assessment_price_and_payment_fields.sql`
4. Execute o conteúdo do arquivo

## 📝 O que a migração faz?

A migração `001_add_assessment_price_and_payment_fields.sql` adiciona:

1. **Campo `price` na tabela `assessment_types`**
   - Tipo: `DECIMAL(10,2)`
   - Valor padrão: `29.90`
   - Permite definir o preço de cada tipo de triagem

2. **Campos de rastreamento de pagamento na tabela `assessments`**
   - `payment_transaction_id`: ID da transação do Mercado Pago
   - `payment_preference_id`: ID da preferência de pagamento do Mercado Pago
   - Índice para busca rápida por transação

## ⚠️ Importante

- **Backup**: Sempre faça backup do banco antes de executar migrações em produção
- **Teste primeiro**: Execute em ambiente de desenvolvimento antes de produção
- **Erros esperados**: Se as colunas já existirem, você verá erros como "Duplicate column name". Isso é normal e pode ser ignorado
- **Idempotência**: A migração pode ser executada múltiplas vezes sem problemas

## 🔍 Verificar se a migração foi aplicada

Execute estas queries para verificar:

```sql
-- Verificar se a coluna price existe
DESCRIBE assessment_types;

-- Verificar se as colunas de pagamento existem
DESCRIBE assessments;

-- Verificar valores de preço
SELECT id, slug, name, price FROM assessment_types;
```

## 🐛 Solução de Problemas

### Erro: "Duplicate column name"
- **Causa**: A coluna já existe no banco
- **Solução**: Ignore o erro e continue. A migração foi parcialmente aplicada.

### Erro: "Access denied"
- **Causa**: Credenciais incorretas ou falta de permissões
- **Solução**: Verifique as credenciais no arquivo `.env` ou forneça credenciais com permissões adequadas

### Erro: "Table doesn't exist"
- **Causa**: O banco de dados não foi criado ainda
- **Solução**: Execute primeiro o script `migrate.ts` para criar todas as tabelas:
  ```bash
  npm run migrate
  ```

## 📚 Próximos Passos

Após aplicar a migração:

1. Configure as variáveis de ambiente do Mercado Pago no `.env`
2. Reinicie o servidor backend
3. Teste a criação de uma triagem e o fluxo de pagamento

## 📞 Suporte

Se encontrar problemas, verifique:
- Logs do servidor backend
- Logs do MySQL
- Arquivo `backend/src/database/migrations/README.md` para mais detalhes
