#!/bin/bash

echo "🔧 Corrigindo permissões do projeto DesenvolveBem..."
echo ""

PROJECT_DIR="/www/wwwroot/desenvolvebem"
BACKEND_DIR="${PROJECT_DIR}/backend"
FRONTEND_DIR="${PROJECT_DIR}"

# Verificar se os diretórios existem
if [ ! -d "$PROJECT_DIR" ]; then
    echo "❌ Erro: Diretório do projeto não encontrado: $PROJECT_DIR"
    exit 1
fi

echo "📁 Diretório do projeto: $PROJECT_DIR"
echo ""

# 1. Corrigir permissões dos executáveis do node_modules (BACKEND)
echo "1️⃣  Corrigindo permissões dos executáveis do node_modules (BACKEND)..."
if [ -d "${BACKEND_DIR}/node_modules/.bin" ]; then
    chmod +x ${BACKEND_DIR}/node_modules/.bin/*
    echo "✅ Permissões corrigidas em ${BACKEND_DIR}/node_modules/.bin"
else
    echo "⚠️  ${BACKEND_DIR}/node_modules/.bin não encontrado, pode precisar executar npm install"
fi
echo ""

# 1b. Corrigir permissões dos executáveis do node_modules (FRONTEND)
echo "1️⃣  Corrigindo permissões dos executáveis do node_modules (FRONTEND)..."
if [ -d "${FRONTEND_DIR}/node_modules/.bin" ]; then
    chmod +x ${FRONTEND_DIR}/node_modules/.bin/*
    echo "✅ Permissões corrigidas em ${FRONTEND_DIR}/node_modules/.bin"
else
    echo "⚠️  ${FRONTEND_DIR}/node_modules/.bin não encontrado, pode precisar executar npm install"
fi
echo ""

# 2. Corrigir permissões do diretório do projeto
echo "2️⃣  Corrigindo permissões do diretório do projeto..."
chmod -R 755 "$PROJECT_DIR"
echo "✅ Permissões do diretório corrigidas"
echo ""

# 3. Corrigir propriedade dos arquivos (se necessário)
echo "3️⃣  Verificando propriedade dos arquivos..."
CURRENT_USER=$(whoami)
chown -R $CURRENT_USER:$CURRENT_USER "$PROJECT_DIR" 2>/dev/null || echo "⚠️  Não foi possível alterar propriedade (pode precisar de sudo)"
echo "✅ Propriedade verificada"
echo ""

# 4. Verificar se tsc está executável (BACKEND)
echo "4️⃣  Verificando se tsc está executável (BACKEND)..."
if [ -f "${BACKEND_DIR}/node_modules/.bin/tsc" ]; then
    if [ -x "${BACKEND_DIR}/node_modules/.bin/tsc" ]; then
        echo "✅ tsc está executável"
    else
        echo "⚠️  tsc não está executável, corrigindo..."
        chmod +x "${BACKEND_DIR}/node_modules/.bin/tsc"
        echo "✅ tsc agora está executável"
    fi
else
    echo "❌ tsc não encontrado. Execute: cd $BACKEND_DIR && npm install"
fi
echo ""

# 4b. Verificar se vite está executável (FRONTEND)
echo "4️⃣  Verificando se vite está executável (FRONTEND)..."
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

# 5. Verificar outras ferramentas importantes
echo "5️⃣  Verificando outras ferramentas..."
TOOLS=("tsx" "node" "npm")
for tool in "${TOOLS[@]}"; do
    if command -v $tool &> /dev/null; then
        echo "✅ $tool encontrado: $(which $tool)"
    else
        echo "⚠️  $tool não encontrado no PATH"
    fi
done
echo ""

echo "✅ Correção de permissões concluída!"
echo ""
echo "📝 Próximos passos:"
echo ""
echo "🔨 Para BACKEND:"
echo "   1. cd $BACKEND_DIR"
echo "   2. npm install (se necessário)"
echo "   3. npm run build"
echo ""
echo "🎨 Para FRONTEND:"
echo "   1. cd $FRONTEND_DIR"
echo "   2. npm install (se necessário)"
echo "   3. npm run build"
