# 🔐 Guia de Integração de Autenticação

A autenticação está **100% funcional** com dados reais do banco de dados MySQL!

## ✅ O que foi implementado

### Frontend
1. **Serviço de API** (`src/services/api.ts`)
   - Cliente HTTP com interceptação de tokens
   - Endpoints de autenticação (register, login, me, logout)

2. **AuthContext atualizado** (`src/contexts/AuthContext.tsx`)
   - Integração com API real
   - Gerenciamento de estado de usuário
   - Redirecionamento automático por role
   - Persistência de token no localStorage

3. **Página Auth funcional** (`src/pages/Auth.tsx`)
   - Login com validação
   - Registro com seleção de tipo de usuário
   - Estados de loading
   - Tratamento de erros
   - Feedback visual com toasts

### Backend
- API REST completa em `/api/auth`
- Autenticação JWT
- Validação de dados
- Hash de senhas com bcrypt

## 🚀 Como usar

### 1. Iniciar o Backend

```bash
cd backend
npm install
npm run migrate  # Criar tabelas
npm run seed     # Popular dados iniciais (opcional)
npm run dev      # Iniciar servidor na porta 3000
```

### 2. Iniciar o Frontend

```bash
# Na raiz do projeto
npm install
npm run dev      # Iniciar na porta 8080
```

### 3. Criar uma conta

1. Acesse `http://localhost:8080/auth`
2. Clique em "Cadastrar"
3. Selecione o tipo de conta:
   - **Profissional** (role_id: 2)
   - **Responsável** (role_id: 3)
   - **Escola** (role_id: 4)
4. Preencha os dados:
   - Nome completo *
   - Telefone (opcional)
   - E-mail *
   - Senha (mínimo 8 caracteres) *
5. Clique em "Criar Conta Gratuita"

### 4. Fazer Login

1. Na página `/auth`, clique em "Entrar"
2. Digite e-mail e senha
3. Clique em "Entrar na Plataforma"
4. Você será redirecionado automaticamente para o dashboard correspondente ao seu role

## 📊 Roles e Redirecionamento

| Role | ID | Redirecionamento |
|------|-----|------------------|
| Admin | 1 | `/dashboard` |
| Professional | 2 | `/profissional/dashboard` |
| Parent | 3 | `/responsaveis/dashboard` |
| School | 4 | `/escolas/dashboard` |

## 🔑 Fluxo de Autenticação

1. **Registro/Login** → Backend valida e retorna JWT token
2. **Token salvo** → Armazenado no `localStorage` como `auth_token`
3. **Requisições** → Token enviado automaticamente no header `Authorization: Bearer <token>`
4. **Atualização** → Token usado para buscar dados do usuário via `/api/auth/me`
5. **Redirecionamento** → Baseado no role do usuário

## 🛠️ Endpoints da API

### POST `/api/auth/register`
Registra um novo usuário

**Body:**
```json
{
  "email": "user@example.com",
  "password": "senha123",
  "name": "Nome Completo",
  "phone": "(11) 99999-9999",
  "role_id": 3
}
```

**Response:**
```json
{
  "message": "Usuário criado com sucesso",
  "token": "jwt-token-here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "Nome Completo",
    "role": {
      "id": 3,
      "name": "Responsável",
      "slug": "parent"
    }
  }
}
```

### POST `/api/auth/login`
Faz login de usuário existente

**Body:**
```json
{
  "email": "user@example.com",
  "password": "senha123"
}
```

**Response:** Mesmo formato do register

### GET `/api/auth/me`
Obtém dados do usuário logado (requer token)

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "Nome Completo",
    "role": {...},
    "is_active": true,
    "is_verified": false
  }
}
```

## ⚙️ Configuração

### Variável de Ambiente (Frontend)

Crie um arquivo `.env` na raiz do projeto (opcional):

```env
VITE_API_URL=http://localhost:3000/api
```

Se não fornecido, usa `http://localhost:3000/api` por padrão.

### CORS (Backend)

O backend já está configurado para aceitar requisições de:
- `http://localhost:8080` (desenvolvimento)

Para produção, atualize `backend/.env`:
```env
CORS_ORIGIN=https://seu-dominio.com
```

## 🐛 Solução de Problemas

### Erro de CORS
- Verifique se o backend está rodando na porta 3000
- Confirme que `CORS_ORIGIN` no backend aponta para `http://localhost:8080`

### Erro de conexão
- Verifique se o backend está rodando: `curl http://localhost:3000/api/health`
- Verifique o console do navegador para erros de rede

### Token inválido
- Limpe o localStorage: `localStorage.removeItem('auth_token')`
- Faça login novamente

### Erro de senha
- A senha deve ter no mínimo 8 caracteres
- Use caracteres alfanuméricos

## 📝 Próximos Passos

Funcionalidades que podem ser adicionadas:

1. ✅ Login/Registro - **CONCLUÍDO**
2. ⏳ Recuperação de senha
3. ⏳ Verificação de email
4. ⏳ Atualização de perfil
5. ⏳ Logout com limpeza de sessão
6. ⏳ Refresh token automático

## 🎉 Status

✅ **AUTENTICAÇÃO 100% FUNCIONAL COM BANCO DE DADOS REAL!**

Você pode agora criar contas, fazer login e ser redirecionado automaticamente para o dashboard correto!
