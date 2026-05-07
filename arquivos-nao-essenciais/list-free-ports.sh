#!/bin/bash

echo "🔍 Procurando portas LIVRES..."
echo ""

# Cores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Range de portas para verificar (3000-3100)
START_PORT=${1:-3000}
END_PORT=${2:-3100}

echo "Verificando portas de $START_PORT a $END_PORT..."
echo ""

FREE_PORTS=()
USED_PORTS=()

for port in $(seq $START_PORT $END_PORT); do
    # Verificar se a porta está em uso
    if lsof -i :$port >/dev/null 2>&1 || \
       netstat -tlnp 2>/dev/null | grep -q ":$port " || \
       ss -tlnp 2>/dev/null | grep -q ":$port "; then
        USED_PORTS+=($port)
        echo -e "${RED}❌ Porta $port: EM USO${NC}"
    else
        FREE_PORTS+=($port)
        echo -e "${GREEN}✅ Porta $port: LIVRE${NC}"
    fi
done

echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "📊 RESUMO"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo -e "${GREEN}✅ Portas LIVRES encontradas: ${#FREE_PORTS[@]}${NC}"
if [ ${#FREE_PORTS[@]} -gt 0 ]; then
    echo ""
    echo "Primeiras 10 portas livres:"
    for i in "${!FREE_PORTS[@]}"; do
        if [ $i -lt 10 ]; then
            echo -e "   ${GREEN}→ Porta ${FREE_PORTS[$i]}${NC}"
        fi
    done
    echo ""
    echo -e "${YELLOW}💡 Recomendação: Use a porta ${FREE_PORTS[0]}${NC}"
fi

echo ""
echo -e "${RED}❌ Portas EM USO: ${#USED_PORTS[@]}${NC}"

echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "🔧 Para usar uma porta livre, edite backend/.env:"
echo "   PORT=${FREE_PORTS[0]:-3004}"
echo ""
echo "Ou use diretamente:"
echo "   PORT=${FREE_PORTS[0]:-3004} npm run dev"
echo "═══════════════════════════════════════════════════════════════"
