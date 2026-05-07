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
if netstat -tlnp 2>/dev/null | grep -q ":3002" || ss -tlnp 2>/dev/null | grep -q ":3002" || lsof -i :3002 2>/dev/null | grep -q "3002"; then
    echo -e "${GREEN}✅ Porta 3002: Em uso${NC}"
else
    echo -e "${RED}❌ Porta 3002: NÃO está em uso${NC}"
    exit 1
fi
echo ""

# 3. Testar Health Check
echo "3️⃣  Testando Health Check..."
HEALTH_RESPONSE=$(curl -s -w "\n%{http_code}" "${API_URL}/health" 2>/dev/null)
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

# 4. Verificar Logs Recentes
echo "4️⃣  Verificando Logs Recentes..."
ERROR_COUNT=$(pm2 logs desenvolvebem-backend --err --lines 50 --nostream 2>/dev/null | grep -i "error" | wc -l)
if [ "$ERROR_COUNT" -eq 0 ]; then
    echo -e "${GREEN}✅ Logs: Sem erros recentes${NC}"
else
    echo -e "${YELLOW}⚠️  Logs: $ERROR_COUNT erros encontrados nas últimas 50 linhas${NC}"
fi
echo ""

# 5. Testar Endpoint de Login (opcional)
if [ -n "$TEST_EMAIL" ] && [ -n "$TEST_PASSWORD" ]; then
    echo "5️⃣  Testando Login..."
    LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${API_URL}/auth/login" \
        -H "Content-Type: application/json" \
        -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}" 2>/dev/null)
    LOGIN_HTTP_CODE=$(echo "$LOGIN_RESPONSE" | tail -n1)
    LOGIN_BODY=$(echo "$LOGIN_RESPONSE" | sed '$d')
    
    if [ "$LOGIN_HTTP_CODE" = "200" ]; then
        echo -e "${GREEN}✅ Login: Sucesso${NC}"
        TOKEN=$(echo "$LOGIN_BODY" | jq -r '.token' 2>/dev/null || echo "")
        if [ -n "$TOKEN" ] && [ "$TOKEN" != "null" ] && [ "$TOKEN" != "" ]; then
            echo -e "${GREEN}✅ Token: Gerado com sucesso${NC}"
        fi
    else
        echo -e "${YELLOW}⚠️  Login: HTTP $LOGIN_HTTP_CODE${NC}"
        echo "   Resposta: $LOGIN_BODY"
    fi
    echo ""
fi

echo -e "${GREEN}✅ Testes concluídos!${NC}"
