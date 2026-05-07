#!/bin/bash

# Script para iniciar o backend após garantir que o build existe
# Use este script se o PM2 não conseguir iniciar automaticamente

PROJECT_DIR="/www/wwwroot/desenvolvebem"
BACKEND_DIR="$PROJECT_DIR/backend"

echo "🔍 Verificando build do backend..."

cd "$BACKEND_DIR" || { echo "❌ Erro: Diretório backend não encontrado"; exit 1; }

# Verificar se o build existe
if [ ! -f "dist/server.js" ]; then
  echo "📦 Build não encontrado. Executando build..."
  npm install
  npm run build
  
  if [ ! -f "dist/server.js" ]; then
    echo "❌ Erro: Build falhou! dist/server.js não foi criado"
    exit 1
  fi
  echo "✅ Build concluído com sucesso!"
else
  echo "✅ Build já existe: dist/server.js"
fi

# Voltar para o diretório do projeto
cd "$PROJECT_DIR"

# Iniciar com PM2
echo "🚀 Iniciando backend com PM2..."
if [ -f "ecosystem.config.cjs" ]; then
    pm2 start ecosystem.config.cjs
else
    pm2 start ecosystem.config.js
fi
pm2 save

echo "✅ Backend iniciado!"
pm2 status
