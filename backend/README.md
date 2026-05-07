# DesenvolveBem Backend API

Backend completo para a plataforma DesenvolveBem com MySQL, autenticação JWT e arquitetura robusta.

## 📋 Pré-requisitos

- Node.js 18+
- MySQL 8.0+
- npm ou yarn

## 🚀 Instalação

1. Instalar dependências:
```bash
cd backend
npm install
```

2. Configurar variáveis de ambiente:
```bash
cp .env.example .env
# Editar .env com suas configurações
```

3. Executar migrações:
```bash
npm run migrate
```

4. Popular dados iniciais (opcional):
```bash
npm run seed
```

## 🏃 Executar

### Desenvolvimento
```bash
npm run dev
```

### Produção
```bash
npm run build
npm start
```

## 📚 Estrutura do Projeto

```
backend/
├── src/
│   ├── config/          # Configurações (database, env)
│   ├── controllers/     # Controllers da API
│   ├── database/        # Schema SQL, migrations, seeds
│   ├── middleware/      # Middleware (auth, error handling)
│   ├── models/          # Modelos de dados
│   ├── routes/          # Rotas da API
│   └── server.ts        # Servidor principal
├── dist/                # Build compilado
└── package.json
```

## 🔐 Autenticação

A API usa JWT para autenticação. Para fazer requisições autenticadas:

```bash
# Login
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password"
}

# Usar token
Authorization: Bearer <token>
```

## 📊 Endpoints Principais

### Autenticação
- `POST /api/auth/register` - Registrar usuário
- `POST /api/auth/login` - Fazer login
- `GET /api/auth/me` - Obter dados do usuário logado
- `POST /api/auth/refresh` - Atualizar token

### Health Check
- `GET /api/health` - Status da API

## 🗄️ Banco de Dados

### Principais Tabelas

- **users** - Usuários do sistema
- **roles** - Perfis (admin, professional, parent, school)
- **permissions** - Permissões do sistema
- **children** - Crianças/Pacientes
- **assessments** - Avaliações realizadas
- **assessment_types** - Tipos de avaliação (TDAH, TEA, etc)
- **assessment_results** - Resultados das avaliações
- **reports** - Relatórios gerados
- **game_types** - Tipos de jogos terapêuticos
- **game_sessions** - Sessões de jogos
- **affiliates** - Sistema de afiliados
- **notifications** - Notificações

Execute `npm run migrate` para criar todas as tabelas.

## 🔧 Scripts Disponíveis

- `npm run dev` - Inicia servidor em modo desenvolvimento
- `npm run build` - Compila TypeScript para JavaScript
- `npm start` - Inicia servidor em produção
- `npm run migrate` - Executa migrações do banco
- `npm run seed` - Popula dados iniciais

## 📝 Variáveis de Ambiente

```env
# Database
DB_HOST=localhost
DB_NAME=db_desenvbem
DB_USER=db_desenvbem
DB_PASSWORD=SUA_SENHA_AQUI
DB_PORT=3306

# Server
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:8080
```

## 🛡️ Segurança

- Helmet para headers de segurança
- Rate limiting para prevenir abuso
- CORS configurado
- Validação de dados com Zod
- Senhas hasheadas com bcrypt
- JWT para autenticação

## 📖 Documentação

A documentação completa da API será gerada em breve.

## 🐛 Troubleshooting

### Erro de conexão com banco
Verifique as credenciais no arquivo `.env` e se o MySQL está rodando.

### Erro de migração
Certifique-se de que o banco de dados existe e as credenciais estão corretas.

## 📞 Suporte

Para questões ou problemas, abra uma issue no repositório.
