#!/bin/bash

echo "🔧 Corrigindo permissões do FRONTEND DesenvolveBem..."
echo ""

FRONTEND_DIR="/www/wwwroot/desenvolvebem"

# Verificar se o diretório existe
if [ ! -d "$FRONTEND_DIR" ]; then
    echo "❌ Erro: Diretório do frontend não encontrado: $FRONTEND_DIR"
    exit 1
fi

echo "📁 Diretório do frontend: $FRONTEND_DIR"
echo ""

# 1. Corrigir permissões dos executáveis do node_modules
echo "1️⃣  Corrigindo permissões dos executáveis do node_modules..."
if [ -d "${FRONTEND_DIR}/node_modules/.bin" ]; then
    chmod +x ${FRONTEND_DIR}/node_modules/.bin/*
    echo "✅ Permissões corrigidas em ${FRONTEND_DIR}/node_modules/.bin"
else
    echo "⚠️  node_modules/.bin não encontrado, executando npm install..."
    cd "$FRONTEND_DIR"
    npm install
    chmod +x ${FRONTEND_DIR}/node_modules/.bin/*
    echo "✅ npm install concluído e permissões corrigidas"
fi
echo ""

# 2. Verificar se vite está executável
echo "2️⃣  Verificando se vite está executável..."
if [ -f "${FRONTEND_DIR}/node_modules/.bin/vite" ]; then
    if [ -x "${FRONTEND_DIR}/node_modules/.bin/vite" ]; then
        echo "✅ vite está executável"
    else
        echo "⚠️  vite não está executável, corrigindo..."
        chmod +x "${FRONTEND_DIR}/node_modules/.bin/vite"
        echo "✅ vite agora está executável"
    fi
else
    echo "❌ vite não encontrado. Execute: cd $FRONTEND_DIR && npm install"
fi
echo ""

# 3. Corrigir permissões do diretório do projeto
echo "3️⃣  Corrigindo permissões do diretório do projeto..."
chmod -R 755 "$FRONTEND_DIR"
echo "✅ Permissões do diretório corrigidas"
echo ""

# 4. Corrigir propriedade dos arquivos (se necessário)
echo "4️⃣  Verificando propriedade dos arquivos..."
CURRENT_USER=$(whoami)
chown -R $CURRENT_USER:$CURRENT_USER "$FRONTEND_DIR" 2>/dev/null || echo "⚠️  Não foi possível alterar propriedade (pode precisar de sudo)"
echo "✅ Propriedade verificada"
echo ""

echo "✅ Correção de permissões do frontend concluída!"
echo ""
echo "📝 Próximos passos:"
echo "   1. cd $FRONTEND_DIR"
echo "   2. npm run build"
echo ""
