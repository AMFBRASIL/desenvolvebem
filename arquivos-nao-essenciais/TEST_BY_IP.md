# 🌐 Testando Backend pelo IP do Servidor

Guia para testar se o backend está rodando usando o IP do servidor: **SEU_IP_OU_HOST**

## 🚀 Testes Rápidos

### 1. Teste Local (no próprio servidor)

```bash
# Health check
curl http://localhost:3002/api/health

# Ou usando 127.0.0.1
curl http://127.0.0.1:3002/api/health
```

### 2. Teste pelo IP do Servidor (de qualquer lugar)

```bash
# Health check via IP
curl http://SEU_IP_OU_HOST:3002/api/health

# Com formatação JSON (se tiver jq)
curl http://SEU_IP_OU_HOST:3002/api/health | jq
```

### 3. Teste no Navegador

Abra no navegador:
```
http://SEU_IP_OU_HOST:3002/api/health
```

**Resposta esperada:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "DesenvolveBem API"
}
```

---

## 🔥 Verificar Firewall

### Se não conseguir acessar pelo IP, verificar firewall:

```bash
# Verificar se a porta está aberta
sudo ufw status

# Se necessário, abrir porta 3002
sudo ufw allow 3002/tcp

# Ou se usar firewalld (CentOS/RHEL)
sudo firewall-cmd --permanent --add-port=3002/tcp
sudo firewall-cmd --reload

# Verificar se a porta está escutando
sudo netstat -tlnp | grep 3002
# ou
sudo ss -tlnp | grep 3002
```

---

## 🧪 Testes Completos

### Teste 1: Health Check

```bash
curl http://SEU_IP_OU_HOST:3002/api/health
```

### Teste 2: Login (se tiver usuário)

```bash
curl -X POST http://SEU_IP_OU_HOST:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "seu_email@teste.com",
    "password": "sua_senha"
  }'
```

### Teste 3: Com Token (endpoint protegido)

```bash
# Primeiro fazer login e salvar token
TOKEN=$(curl -s -X POST http://SEU_IP_OU_HOST:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"seu_email@teste.com","password":"sua_senha"}' \
  | jq -r '.token')

# Usar o token
curl http://SEU_IP_OU_HOST:3002/api/users/profile \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🌍 Teste via Domínio (se configurado)

Se você tiver um domínio apontando para o IP:

```bash
# Via HTTPS (se SSL configurado)
curl https://desenvolvebem.com.br/api/health

# Via HTTP
curl http://desenvolvebem.com.br/api/health
```

---

## 🔍 Verificações no Servidor

### 1. Verificar se o PM2 está rodando

```bash
pm2 status
```

### 2. Verificar se a porta está aberta e escutando

```bash
# Ver processos na porta 3002
sudo netstat -tlnp | grep 3002

# Ou
sudo ss -tlnp | grep 3002

# Ou
sudo lsof -i :3002
```

### 3. Verificar logs

```bash
pm2 logs desenvolvebem-backend --lines 50
```

### 4. Testar localmente no servidor

```bash
# Deve funcionar se o backend estiver rodando
curl http://localhost:3002/api/health
```

---

## 🛠️ Troubleshooting

### Problema: "Connection refused" ou timeout

**Causas possíveis:**

1. **Firewall bloqueando:**
   ```bash
   sudo ufw allow 3002/tcp
   ```

2. **Backend não está rodando:**
   ```bash
   pm2 status
   pm2 start ecosystem.config.cjs
   ```

3. **Backend está escutando apenas localhost:**
   - Verificar configuração do Express no `server.ts`
   - Deve escutar em `0.0.0.0` ou `::` (todas as interfaces)

4. **Porta não está aberta no firewall do provedor:**
   - Verificar painel do servidor/hosting
   - Abrir porta 3002 nas regras de firewall

### Problema: "Cannot GET /api/health"

- Verificar se o backend está realmente rodando
- Verificar logs do PM2
- Verificar se a rota `/api/health` existe

### Problema: Resposta lenta ou timeout

- Verificar recursos do servidor (CPU, RAM)
- Verificar logs para erros
- Verificar conexão com banco de dados

---

## 📝 Script de Teste Completo

```bash
#!/bin/bash

IP="SEU_IP_OU_HOST"
PORT="3002"
API_URL="http://${IP}:${PORT}/api"

echo "🧪 Testando Backend no IP: $IP:$PORT"
echo ""

# Teste 1: Health Check
echo "1️⃣  Testando Health Check..."
HEALTH=$(curl -s -w "\n%{http_code}" "${API_URL}/health")
HTTP_CODE=$(echo "$HEALTH" | tail -n1)
BODY=$(echo "$HEALTH" | sed '$d')

if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Health Check: OK"
    echo "   Resposta: $BODY"
else
    echo "❌ Health Check: FALHOU (HTTP $HTTP_CODE)"
    echo "   Resposta: $BODY"
fi
echo ""

# Teste 2: Verificar se porta está acessível
echo "2️⃣  Verificando conectividade na porta $PORT..."
if timeout 3 bash -c "echo > /dev/tcp/$IP/$PORT" 2>/dev/null; then
    echo "✅ Porta $PORT: Acessível"
else
    echo "❌ Porta $PORT: NÃO acessível (pode ser firewall)"
fi
echo ""

echo "✅ Testes concluídos!"
```

---

## ✅ Checklist

- [ ] Backend rodando no PM2 (`pm2 status`)
- [ ] Porta 3002 escutando (`netstat -tlnp | grep 3002`)
- [ ] Firewall permitindo porta 3002 (`ufw allow 3002/tcp`)
- [ ] Health check funciona localmente (`curl http://localhost:3002/api/health`)
- [ ] Health check funciona pelo IP (`curl http://SEU_IP_OU_HOST:3002/api/health`)
- [ ] Nginx configurado (se usar proxy reverso)

---

**Última atualização**: Janeiro 2024
