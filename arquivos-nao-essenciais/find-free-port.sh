#!/bin/bash

echo "🔍 Procurando porta livre..."
echo ""

# Testar portas de 3004 a 3010
for port in {3004..3010}; do
    if ! lsof -i :$port 2>/dev/null | grep -q LISTEN && \
       ! netstat -tlnp 2>/dev/null | grep -q ":$port " && \
       ! ss -tlnp 2>/dev/null | grep -q ":$port "; then
        echo "✅ Porta $port está LIVRE - Pode usar!"
        echo ""
        echo "Para usar esta porta, edite backend/.env:"
        echo "   PORT=$port"
        exit 0
    else
        echo "❌ Porta $port: em uso"
    fi
done

echo ""
echo "⚠️  Nenhuma porta livre encontrada entre 3004-3010"
echo "Verifique processos rodando:"
echo "   pm2 list"
echo "   sudo lsof -i :3000-3010"
