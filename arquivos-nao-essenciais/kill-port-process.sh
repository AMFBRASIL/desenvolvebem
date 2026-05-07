#!/bin/bash

# Script para encontrar e matar processo usando uma porta

PORT=${1:-3001}

echo "🔍 Procurando processo na porta $PORT..."
echo ""

# Método 1: lsof
if command -v lsof &> /dev/null; then
    PID=$(sudo lsof -ti :$PORT 2>/dev/null)
    if [ -n "$PID" ]; then
        echo "✅ Processo encontrado (lsof):"
        sudo lsof -i :$PORT
        echo ""
        echo "🛑 Matando processo PID: $PID"
        sudo kill -9 $PID
        sleep 1
        echo "✅ Processo finalizado"
    else
        echo "⚠️  Nenhum processo encontrado com lsof"
    fi
fi

# Método 2: fuser (alternativa)
if command -v fuser &> /dev/null; then
    PID=$(sudo fuser $PORT/tcp 2>/dev/null | awk '{print $1}')
    if [ -n "$PID" ]; then
        echo "✅ Processo encontrado (fuser): PID $PID"
        sudo kill -9 $PID
        echo "✅ Processo finalizado"
    fi
fi

# Verificar PM2
echo ""
echo "📋 Verificando PM2..."
pm2 list | grep -q "desenvolvebem-backend" && {
    echo "⚠️  Processo PM2 encontrado"
    echo "   Execute: pm2 stop desenvolvebem-backend"
    echo "   Ou: pm2 delete desenvolvebem-backend"
}

# Verificar novamente se porta está livre
echo ""
echo "🔍 Verificando se porta $PORT está livre agora..."
if sudo lsof -i :$PORT >/dev/null 2>&1; then
    echo "❌ Porta $PORT ainda está em uso"
    echo "   Execute manualmente:"
    echo "   sudo lsof -i :$PORT"
    echo "   sudo kill -9 PID_DO_PROCESSO"
else
    echo "✅ Porta $PORT está LIVRE agora!"
fi
