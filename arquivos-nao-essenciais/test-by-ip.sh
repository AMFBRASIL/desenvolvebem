#!/bin/bash

# Script para testar backend pelo IP do servidor
IP="${API_HOST:-localhost}"
PORT="3002"
API_URL="http://${IP}:${PORT}/api"

# Cores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🧪 Testando Backend no IP: $IP:$PORT"
echo ""

# Teste 1: Health Check
echo "1️⃣  Testando Health Check..."
HEALTH=$(curl -s -w "\n%{http_code}" "${API_URL}/health" 2>/dev/null)
HTTP_CODE=$(echo "$HEALTH" | tail -n1)
BODY=$(echo "$HEALTH" | sed '$d')

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✅ Health Check: OK (HTTP $HTTP_CODE)${NC}"
    echo "   Resposta: $BODY"
else
    echo -e "${RED}❌ Health Check: FALHOU (HTTP $HTTP_CODE)${NC}"
    if [ -z "$HTTP_CODE" ]; then
        echo -e "${RED}   Erro: Não foi possível conectar ao servidor${NC}"
        echo -e "${YELLOW}   Possíveis causas:${NC}"
        echo "      - Backend não está rodando"
        echo "      - Firewall bloqueando porta $PORT"
        echo "      - Porta não está aberta no servidor"
    else
        echo "   Resposta: $BODY"
    fi
fi
echo ""

# Teste 2: Verificar conectividade TCP
echo "2️⃣  Verificando conectividade na porta $PORT..."
if command -v nc &> /dev/null; then
    if nc -z -w 3 $IP $PORT 2>/dev/null; then
        echo -e "${GREEN}✅ Porta $PORT: Acessível${NC}"
    else
        echo -e "${RED}❌ Porta $PORT: NÃO acessível${NC}"
        echo -e "${YELLOW}   Verifique firewall e se o backend está rodando${NC}"
    fi
elif command -v timeout &> /dev/null; then
    if timeout 3 bash -c "echo > /dev/tcp/$IP/$PORT" 2>/dev/null; then
        echo -e "${GREEN}✅ Porta $PORT: Acessível${NC}"
    else
        echo -e "${RED}❌ Porta $PORT: NÃO acessível${NC}"
        echo -e "${YELLOW}   Verifique firewall e se o backend está rodando${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  Não foi possível verificar conectividade (nc ou timeout não disponível)${NC}"
fi
echo ""

# Teste 3: Verificar se backend está escutando em todas as interfaces
echo "3️⃣  Verificando se backend está escutando..."
if [ -n "$HTTP_CODE" ] && [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✅ Backend está respondendo corretamente${NC}"
else
    echo -e "${YELLOW}⚠️  Backend pode não estar escutando em todas as interfaces${NC}"
    echo "   Verifique se o Express está configurado para escutar em 0.0.0.0"
fi
echo ""

echo "📝 URLs para testar:"
echo "   - Health Check: ${API_URL}/health"
echo "   - No navegador: http://${IP}:${PORT}/api/health"
echo ""

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✅ Backend está funcionando e acessível pelo IP!${NC}"
else
    echo -e "${RED}❌ Backend não está acessível pelo IP${NC}"
    echo ""
    echo "🔧 Próximos passos:"
    echo "   1. Verificar se PM2 está rodando: pm2 status"
    echo "   2. Verificar firewall: sudo ufw allow $PORT/tcp"
    echo "   3. Verificar logs: pm2 logs desenvolvebem-backend"
    echo "   4. Testar localmente: curl http://localhost:$PORT/api/health"
fi
