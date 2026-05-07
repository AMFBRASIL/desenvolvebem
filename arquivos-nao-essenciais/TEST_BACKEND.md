# 🧪 Guia de Testes do Backend em Produção

Este guia explica como testar se o backend está funcionando corretamente no servidor.

## 📋 Checklist Rápido

```bash
# 1. Verificar se o processo está rodando
pm2 status

# 2. Testar health check
curl http://localhost:3002/api/health

# 3. Verificar logs
pm2 logs desenvolvebem-backend

# 4. Testar endpoint de autenticação
curl -X POST http://localhost:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@teste.com","password":"senha123"}'
```

---

## 🔍 1. Verificar se o Processo está Rodando

### Com PM2

```bash
# Ver status de todos os processos
pm2 status

# Ver informações detalhadas
pm2 describe desenvolvebem-backend

# Ver processos em tempo real
pm2 monit
```

**Saída esperada:**
```
┌─────┬──────────────────────────┬─────────┬─────────┬──────────┬─────────┐
│ id  │ name                     │ mode    │ ↺       │ status   │ cpu     │
├─────┼──────────────────────────┼─────────┼─────────┼──────────┼─────────┤
│ 0   │ desenvolvebem-backend    │ cluster │ 0       │ online   │ 0%      │
└─────┴──────────────────────────┴─────────┴─────────┴──────────┴─────────┘
```

### Verificar Porta

```bash
# Verificar se a porta 3002 está em uso
sudo netstat -tlnp | grep 3002
# ou
sudo ss -tlnp | grep 3002
# ou
sudo lsof -i :3002
```

**Saída esperada:**
```
tcp6       0      0 :::3002                 :::*                    LISTEN      12345/node
```

---

## 🏥 2. Testar Health Check

O endpoint `/api/health` deve retornar status da aplicação.

### Teste Local (no servidor)

```bash
# Teste básico
curl http://localhost:3002/api/health

# Teste com formatação JSON
curl http://localhost:3002/api/health | jq

# Teste com verbose (ver headers)
curl -v http://localhost:3002/api/health
```

**Resposta esperada:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "DesenvolveBem API"
}
```

### Teste Externo (via domínio)

```bash
# Se o Nginx estiver configurado
curl https://desenvolvebem.com.br/api/health

# Ou via IP do servidor
curl http://SEU_IP:3002/api/health
```

---

## 🔐 3. Testar Endpoints da API

### 3.1 Teste de Login

```bash
# Criar usuário de teste primeiro (ou usar existente)
curl -X POST http://localhost:3002/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@teste.com",
    "password": "senha123",
    "name": "Usuário Teste",
    "role_id": 3
  }'

# Testar login
curl -X POST http://localhost:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@teste.com",
    "password": "senha123"
  }'
```

**Resposta esperada (sucesso):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "teste@teste.com",
    "name": "Usuário Teste",
    "role": "parent"
  }
}
```

**Resposta esperada (erro):**
```json
{
  "error": "Credenciais inválidas"
}
```

### 3.2 Teste com Token (Endpoints Protegidos)

```bash
# Primeiro, fazer login e salvar o token
TOKEN=$(curl -s -X POST http://localhost:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@teste.com","password":"senha123"}' \
  | jq -r '.token')

# Usar o token para acessar endpoint protegido
curl http://localhost:3002/api/users/profile \
  -H "Authorization: Bearer $TOKEN"

# Testar dashboard
curl http://localhost:3002/api/dashboard/responsible \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📊 4. Verificar Logs

### Logs do PM2

```bash
# Ver logs em tempo real
pm2 logs desenvolvebem-backend

# Ver últimas 100 linhas
pm2 logs desenvolvebem-backend --lines 100

# Ver apenas erros
pm2 logs desenvolvebem-backend --err

# Ver apenas output
pm2 logs desenvolvebem-backend --out

# Limpar logs
pm2 flush
```

### Logs do Arquivo

```bash
# Ver logs de erro
tail -f /www/wwwroot/desenvolvebem/logs/backend-error.log

# Ver logs de output
tail -f /www/wwwroot/desenvolvebem/logs/backend-out.log

# Ver últimas 50 linhas
tail -n 50 /www/wwwroot/desenvolvebem/logs/backend-error.log
```

### Verificar Erros Específicos

```bash
# Procurar por erros
grep -i error /www/wwwroot/desenvolvebem/logs/backend-error.log

# Procurar por warnings
grep -i warn /www/wwwroot/desenvolvebem/logs/backend-error.log

# Contar erros
grep -i error /www/wwwroot/desenvolvebem/logs/backend-error.log | wc -l
```

---

## 🗄️ 5. Testar Conexão com Banco de Dados

### Teste Manual

```bash
# Conectar ao MySQL
mysql -u db_desenvbem -p db_desenvbem

# Dentro do MySQL, testar queries
SHOW TABLES;
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM assessments;
EXIT;
```

### Teste via API (se houver endpoint)

```bash
# Se houver endpoint de teste de DB
curl http://localhost:3002/api/health/db
```

---

## 🚀 6. Script de Teste Completo

Crie um script para testar tudo automaticamente:

```bash
nano /www/wwwroot/desenvolvebem/test-backend.sh
```

**Conteúdo:**

```bash
#!/bin/bash

echo "🧪 Testando Backend DesenvolveBem..."
echo ""

# Cores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3002"
API_URL="${BASE_URL}/api"

# 1. Verificar PM2
echo "1️⃣  Verificando PM2..."
if pm2 list | grep -q "desenvolvebem-backend.*online"; then
    echo -e "${GREEN}✅ PM2: Processo rodando${NC}"
else
    echo -e "${RED}❌ PM2: Processo NÃO está rodando${NC}"
    exit 1
fi
echo ""

# 2. Verificar Porta
echo "2️⃣  Verificando Porta 3002..."
if netstat -tlnp 2>/dev/null | grep -q ":3002" || ss -tlnp 2>/dev/null | grep -q ":3002"; then
    echo -e "${GREEN}✅ Porta 3002: Em uso${NC}"
else
    echo -e "${RED}❌ Porta 3002: NÃO está em uso${NC}"
    exit 1
fi
echo ""

# 3. Testar Health Check
echo "3️⃣  Testando Health Check..."
HEALTH_RESPONSE=$(curl -s -w "\n%{http_code}" "${API_URL}/health")
HTTP_CODE=$(echo "$HEALTH_RESPONSE" | tail -n1)
BODY=$(echo "$HEALTH_RESPONSE" | sed '$d')

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✅ Health Check: OK (HTTP $HTTP_CODE)${NC}"
    echo "   Resposta: $BODY"
else
    echo -e "${RED}❌ Health Check: FALHOU (HTTP $HTTP_CODE)${NC}"
    echo "   Resposta: $BODY"
    exit 1
fi
echo ""

# 4. Testar CORS (se configurado)
echo "4️⃣  Testando CORS..."
CORS_HEADER=$(curl -s -I -X OPTIONS "${API_URL}/health" | grep -i "access-control-allow-origin" || echo "")
if [ -n "$CORS_HEADER" ]; then
    echo -e "${GREEN}✅ CORS: Configurado${NC}"
    echo "   Header: $CORS_HEADER"
else
    echo -e "${YELLOW}⚠️  CORS: Não detectado (pode ser normal)${NC}"
fi
echo ""

# 5. Verificar Logs Recentes
echo "5️⃣  Verificando Logs Recentes..."
ERROR_COUNT=$(pm2 logs desenvolvebem-backend --err --lines 50 2>/dev/null | grep -i "error" | wc -l)
if [ "$ERROR_COUNT" -eq 0 ]; then
    echo -e "${GREEN}✅ Logs: Sem erros recentes${NC}"
else
    echo -e "${YELLOW}⚠️  Logs: $ERROR_COUNT erros encontrados nas últimas 50 linhas${NC}"
fi
echo ""

# 6. Testar Endpoint de Login (opcional - requer usuário válido)
if [ -n "$TEST_EMAIL" ] && [ -n "$TEST_PASSWORD" ]; then
    echo "6️⃣  Testando Login..."
    LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${API_URL}/auth/login" \
        -H "Content-Type: application/json" \
        -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}")
    LOGIN_HTTP_CODE=$(echo "$LOGIN_RESPONSE" | tail -n1)
    LOGIN_BODY=$(echo "$LOGIN_RESPONSE" | sed '$d')
    
    if [ "$LOGIN_HTTP_CODE" = "200" ]; then
        echo -e "${GREEN}✅ Login: Sucesso${NC}"
        TOKEN=$(echo "$LOGIN_BODY" | jq -r '.token' 2>/dev/null)
        if [ -n "$TOKEN" ] && [ "$TOKEN" != "null" ]; then
            echo -e "${GREEN}✅ Token: Gerado com sucesso${NC}"
        fi
    else
        echo -e "${YELLOW}⚠️  Login: HTTP $LOGIN_HTTP_CODE${NC}"
        echo "   Resposta: $LOGIN_BODY"
    fi
    echo ""
fi

echo -e "${GREEN}✅ Testes concluídos!${NC}"
```

**Tornar executável:**

```bash
chmod +x /www/wwwroot/desenvolvebem/test-backend.sh
```

**Usar:**

```bash
# Teste básico
./test-backend.sh

# Teste com login (opcional)
TEST_EMAIL="teste@teste.com" TEST_PASSWORD="senha123" ./test-backend.sh
```

---

## 🔧 7. Testes Específicos por Endpoint

### 7.1 Autenticação

```bash
# Register
curl -X POST http://localhost:3002/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "novo@teste.com",
    "password": "senha123",
    "name": "Novo Usuário",
    "role_id": 3
  }'

# Login
curl -X POST http://localhost:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@teste.com","password":"senha123"}'

# Refresh Token
curl -X POST http://localhost:3002/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"seu_refresh_token_aqui"}'
```

### 7.2 Dashboard

```bash
# Obter token primeiro
TOKEN="seu_token_aqui"

# Dashboard Responsável
curl http://localhost:3002/api/dashboard/responsible \
  -H "Authorization: Bearer $TOKEN"

# Dashboard Profissional
curl http://localhost:3002/api/dashboard/professional \
  -H "Authorization: Bearer $TOKEN"

# Dashboard Escola
curl http://localhost:3002/api/dashboard/school \
  -H "Authorization: Bearer $TOKEN"
```

### 7.3 Assessments

```bash
TOKEN="seu_token_aqui"

# Listar tipos de avaliação
curl http://localhost:3002/api/assessments/types \
  -H "Authorization: Bearer $TOKEN"

# Criar avaliação
curl -X POST http://localhost:3002/api/assessments \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "assessment_type_id": 1,
    "child_id": 1
  }'
```

---

## 🐛 8. Troubleshooting

### Backend não inicia

```bash
# Verificar erros no PM2
pm2 logs desenvolvebem-backend --err --lines 100

# Verificar se o arquivo existe
ls -la /www/wwwroot/desenvolvebem/backend/dist/server.js

# Tentar executar manualmente
cd /www/wwwroot/desenvolvebem/backend
node dist/server.js
```

### Erro de conexão com banco

```bash
# Testar conexão MySQL
mysql -u db_desenvbem -p -h localhost db_desenvbem

# Verificar variáveis de ambiente
cd /www/wwwroot/desenvolvebem/backend
cat .env | grep DB_
```

### Erro de porta em uso

```bash
# Ver qual processo está usando a porta
sudo lsof -i :3002

# Matar processo (se necessário)
sudo kill -9 PID_DO_PROCESSO

# Ou usar PM2
pm2 delete desenvolvebem-backend
pm2 start ecosystem.config.js
```

### Erro de permissões

```bash
# Verificar permissões
ls -la /www/wwwroot/desenvolvebem/backend/dist/

# Corrigir permissões (se necessário)
chmod +x /www/wwwroot/desenvolvebem/backend/dist/server.js
```

---

## 📈 9. Monitoramento Contínuo

### Com PM2

```bash
# Monitor em tempo real
pm2 monit

# Ver métricas
pm2 show desenvolvebem-backend
```

### Com curl em loop (teste contínuo)

```bash
# Testar a cada 5 segundos
watch -n 5 'curl -s http://localhost:3002/api/health | jq'
```

### Criar alerta (opcional)

```bash
# Script que envia email se backend cair
nano /www/wwwroot/desenvolvebem/check-backend.sh
```

---

## ✅ 10. Checklist de Validação

- [ ] PM2 mostra processo como "online"
- [ ] Porta 3002 está em uso
- [ ] Health check retorna 200 OK
- [ ] Login funciona e retorna token
- [ ] Endpoints protegidos funcionam com token
- [ ] Logs não mostram erros críticos
- [ ] Conexão com banco de dados funciona
- [ ] Nginx está proxyando corretamente (se configurado)

---

## 🆘 Comandos de Emergência

```bash
# Reiniciar backend
pm2 restart desenvolvebem-backend

# Parar backend
pm2 stop desenvolvebem-backend

# Iniciar backend
pm2 start ecosystem.config.js

# Ver todos os logs
pm2 logs --lines 200

# Limpar e reiniciar
pm2 delete all
pm2 start ecosystem.config.js
pm2 save
```

---

**Última atualização**: Janeiro 2024
