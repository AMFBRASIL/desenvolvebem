#!/bin/bash

echo "🔍 Verificando portas em uso..."
echo ""

# Verificar portas comuns
PORTS=(3000 3001 3002 3003 3004 3005 8080)

for port in "${PORTS[@]}"; do
    if lsof -i :$port 2>/dev/null | grep -q LISTEN || netstat -tlnp 2>/dev/null | grep -q ":$port " || ss -tlnp 2>/dev/null | grep -q ":$port "; then
        echo "❌ Porta $port: EM USO"
        # Tentar identificar o processo
        if command -v lsof &> /dev/null; then
            PROCESS=$(lsof -i :$port 2>/dev/null | tail -n1 | awk '{print $1, $2}')
            echo "   Processo: $PROCESS"
        fi
    else
        echo "✅ Porta $port: LIVRE"
    fi
done

echo ""
echo "📋 Processos PM2:"
pm2 list 2>/dev/null || echo "PM2 não está rodando ou não encontrado"

echo ""
echo "💡 Sugestão: Use uma porta que esteja LIVRE acima"
