# 🚀 Guia de Instalação Rápida - Backend

## Passo 1: Instalar Dependências

```bash
cd backend
npm install
```

## Passo 2: Configurar Ambiente

As configurações já estão pré-configuradas com as credenciais do banco de dados:

- **HOST**: localhost
- **DBNAME**: db_desenvbem
- **DBUSER**: db_desenvbem
- **DBPASS**: (defina no arquivo .env)

O arquivo `.env` já está criado com essas configurações. Se precisar alterar, edite `backend/.env`.

## Passo 3: Criar Tabelas do Banco

Execute o script de migração para criar todas as tabelas:

```bash
npm run migrate
```

Isso criará todas as tabelas necessárias:
- users, roles, permissions
- children, assessments, assessment_types
- reports, games, affiliates
- e muito mais!

## Passo 4: Popular Dados Iniciais (Opcional)

Execute o seed para popular dados iniciais (roles, permissions, assessment_types, etc):

```bash
npm run seed
```

## Passo 5: Iniciar Servidor

### Desenvolvimento (com hot reload):
```bash
npm run dev
```

### Produção:
```bash
npm run build
npm start
```

O servidor estará rodando em: **http://localhost:3000**

## ✅ Verificar Instalação

1. **Health Check:**
   ```bash
   curl http://localhost:3000/api/health
   ```

2. **Testar Login:**
   Primeiro, crie um usuário via registro ou use o seed para criar usuários padrão.

## 📝 Criar Primeiro Usuário

Você pode criar o primeiro usuário (admin) manualmente ou via API:

```bash
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "email": "admin@desenvolvebem.com.br",
  "password": "senha123",
  "name": "Administrador",
  "role_id": 1
}
```

**Roles disponíveis:**
- 1 = Admin
- 2 = Professional
- 3 = Parent
- 4 = School

## 🔧 Solução de Problemas

### Erro de conexão com banco
- Verifique se o servidor MySQL está acessível
- Confirme as credenciais no `.env`
- Teste a conexão com o MySQL

### Erro ao executar migrate
- Certifique-se de que o banco `db_desenvbem` existe
- Verifique permissões do usuário do banco
- Tente criar o banco manualmente se necessário:
  ```sql
  CREATE DATABASE db_desenvbem;
  ```

### Erro ao instalar dependências
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📚 Próximos Passos

Após a instalação:
1. Configure as variáveis de ambiente se necessário
2. Execute as migrações
3. Popule os dados iniciais
4. Inicie o servidor
5. Teste a API usando Postman ou similar

## 🎯 Estrutura de Arquivos

```
backend/
├── src/
│   ├── config/       # Configurações
│   ├── controllers/  # Controllers
│   ├── database/     # Schema, migrations, seeds
│   ├── middleware/   # Middleware
│   ├── models/       # Models
│   ├── routes/       # Rotas
│   └── server.ts     # Servidor
├── .env              # Variáveis de ambiente
└── package.json
```

## 🔐 Segurança

⚠️ **IMPORTANTE**: Em produção, altere:
- JWT_SECRET no `.env`
- JWT_REFRESH_SECRET no `.env`
- Use senhas fortes
- Configure HTTPS

## 📞 Ajuda

Consulte o README.md principal para mais detalhes.
