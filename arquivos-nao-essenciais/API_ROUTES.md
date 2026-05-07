# 📡 Rotas da API - DesenvolveBem

## 🌐 URL Base

```
http://localhost:3001/api
```

## ✅ Rotas Disponíveis

### 1. Health Check (Público)

```bash
GET http://localhost:3001/api/health
```

**Resposta esperada:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "DesenvolveBem API"
}
```

### 2. Autenticação (Público)

#### Register
```bash
POST http://localhost:3001/api/auth/register
Content-Type: application/json

{
  "email": "teste@teste.com",
  "password": "senha123",
  "name": "Usuário Teste",
  "role_id": 3
}
```

#### Login
```bash
POST http://localhost:3001/api/auth/login
Content-Type: application/json

{
  "email": "teste@teste.com",
  "password": "senha123"
}
```

#### Refresh Token
```bash
POST http://localhost:3001/api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "seu_refresh_token"
}
```

### 3. Suporte (Público)

```bash
POST http://localhost:3001/api/support/public/contact
Content-Type: application/json

{
  "name": "João Silva",
  "email": "joao@teste.com",
  "subject": "Dúvida sobre triagem",
  "message": "Minha mensagem aqui"
}
```

### 4. Rotas Protegidas (Requerem Token)

Todas as rotas abaixo precisam do header:
```
Authorization: Bearer SEU_TOKEN_AQUI
```

#### Dashboard
- `GET /api/dashboard/responsible` - Dashboard responsável
- `GET /api/dashboard/professional` - Dashboard profissional
- `GET /api/dashboard/school` - Dashboard escola
- `GET /api/dashboard/admin` - Dashboard admin

#### Usuários
- `GET /api/users` - Listar usuários (admin)
- `GET /api/users/profile` - Perfil do usuário
- `PUT /api/users/profile` - Atualizar perfil

#### Crianças/Pacientes
- `GET /api/children` - Listar crianças
- `GET /api/children/patients` - Listar pacientes
- `GET /api/children/:id` - Detalhes da criança
- `POST /api/children` - Criar criança
- `PUT /api/children/:id` - Atualizar criança
- `DELETE /api/children/:id` - Deletar criança

#### Avaliações
- `GET /api/assessments/types` - Tipos de avaliação
- `GET /api/assessments/types/:slug` - Detalhes do tipo
- `POST /api/assessments` - Criar avaliação
- `GET /api/assessments` - Listar avaliações
- `GET /api/assessments/:id` - Detalhes da avaliação
- `PUT /api/assessments/:id/answers` - Salvar respostas
- `POST /api/assessments/link` - Vincular avaliação por código

#### Suporte (Autenticado)
- `POST /api/support/contact` - Enviar mensagem de suporte

## 🧪 Testes Rápidos

### Teste 1: Health Check

**No navegador:**
```
http://localhost:3001/api/health
```

**Via curl:**
```bash
curl http://localhost:3001/api/health
```

### Teste 2: Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "seu_email@teste.com",
    "password": "sua_senha"
  }'
```

### Teste 3: Com Token

```bash
# Primeiro fazer login
TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"seu_email@teste.com","password":"sua_senha"}' \
  | jq -r '.token')

# Usar o token
curl http://localhost:3001/api/users/profile \
  -H "Authorization: Bearer $TOKEN"
```

## ⚠️ Importante

- **Todas as rotas da API começam com `/api/`**
- A rota raiz `/` não existe (por isso o erro "Rota não encontrada")
- Use `/api/health` para testar se está funcionando
- Rotas protegidas precisam do token JWT no header

---

**Última atualização**: Janeiro 2024
