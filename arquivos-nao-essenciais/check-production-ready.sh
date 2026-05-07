#!/bin/bash

echo "🔍 Verificando se o projeto está pronto para produção..."
echo ""

PROJECT_DIR="/www/wwwroot/desenvolvebem"
BACKEND_DIR="${PROJECT_DIR}/backend"
FRONTEND_DIR="${PROJECT_DIR}"
ERRORS=0
WARNINGS=0

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para verificar
check() {
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ $1${NC}"
    else
        echo -e "${RED}❌ $1${NC}"
        ((ERRORS++))
    fi
}

warn() {
    echo -e "${YELLOW}⚠️  $1${NC}"
    ((WARNINGS++))
}

echo "📁 Verificando estrutura de diretórios..."
[ -d "$PROJECT_DIR" ] && check "Diretório do projeto existe" || warn "Diretório do projeto não encontrado"
[ -d "$BACKEND_DIR" ] && check "Diretório backend existe" || warn "Diretório backend não encontrado"
[ -f "$FRONTEND_DIR/package.json" ] && check "package.json do frontend existe" || warn "package.json do frontend não encontrado"
[ -f "$BACKEND_DIR/package.json" ] && check "package.json do backend existe" || warn "package.json do backend não encontrado"
echo ""

echo "🔐 Verificando variáveis de ambiente..."
if [ -f "$BACKEND_DIR/.env" ]; then
    check "Arquivo .env do backend existe"
    
    # Verificar variáveis importantes
    if grep -q "PORT=3001" "$BACKEND_DIR/.env"; then
        check "PORT=3001 configurado no .env"
    else
        warn "PORT não está configurado como 3001 no .env"
    fi
    
    if grep -q "NODE_ENV=production" "$BACKEND_DIR/.env"; then
        check "NODE_ENV=production configurado"
    else
        warn "NODE_ENV não está configurado como production"
    fi
    
    if grep -q "CORS_ORIGIN=https://desenvolvebem.com.br" "$BACKEND_DIR/.env"; then
        check "CORS_ORIGIN configurado corretamente"
    else
        warn "CORS_ORIGIN não está configurado corretamente"
    fi
    
    if grep -q "JWT_SECRET=" "$BACKEND_DIR/.env" && ! grep -q "JWT_SECRET=desenvolvebem-super-secret" "$BACKEND_DIR/.env"; then
        check "JWT_SECRET configurado (não é o padrão)"
    else
        warn "JWT_SECRET pode estar usando valor padrão inseguro"
    fi
else
    warn "Arquivo .env do backend não encontrado"
fi

if [ -f "$FRONTEND_DIR/.env.production" ]; then
    check "Arquivo .env.production do frontend existe"
    
    if grep -q "VITE_API_URL=https://desenvolvebem.com.br/api" "$FRONTEND_DIR/.env.production"; then
        check "VITE_API_URL configurado corretamente"
    else
        warn "VITE_API_URL não está configurado corretamente"
    fi
else
    warn "Arquivo .env.production do frontend não encontrado"
fi
echo ""

echo "🔨 Verificando builds..."
if [ -f "$BACKEND_DIR/dist/server.js" ]; then
    check "Backend buildado (dist/server.js existe)"
else
    warn "Backend não está buildado (dist/server.js não encontrado)"
fi

if [ -f "$FRONTEND_DIR/dist/index.html" ]; then
    check "Frontend buildado (dist/index.html existe)"
    
    if [ -d "$FRONTEND_DIR/dist/assets" ]; then
        check "Diretório assets do frontend existe"
    else
        warn "Diretório assets do frontend não encontrado"
    fi
else
    warn "Frontend não está buildado (dist/index.html não encontrado)"
fi
echo ""

echo "⚙️ Verificando PM2..."
if command -v pm2 &> /dev/null; then
    check "PM2 instalado"
    
    if pm2 list | grep -q "desenvolvebem-backend"; then
        check "Processo PM2 'desenvolvebem-backend' existe"
        
        STATUS=$(pm2 jlist | jq -r '.[] | select(.name=="desenvolvebem-backend") | .pm2_env.status' 2>/dev/null)
        if [ "$STATUS" = "online" ]; then
            check "Processo PM2 está online"
        else
            warn "Processo PM2 não está online (status: $STATUS)"
        fi
    else
        warn "Processo PM2 'desenvolvebem-backend' não encontrado"
    fi
else
    warn "PM2 não está instalado"
fi
echo ""

echo "🌐 Verificando Nginx..."
if command -v nginx &> /dev/null; then
    check "Nginx instalado"
    
    if [ -f "/etc/nginx/sites-available/desenvolvebem" ]; then
        check "Configuração do Nginx existe"
        
        if sudo nginx -t 2>&1 | grep -q "successful"; then
            check "Configuração do Nginx é válida"
        else
            warn "Configuração do Nginx tem erros"
        fi
        
        if grep -q "proxy_pass http://localhost:3001" "/etc/nginx/sites-available/desenvolvebem"; then
            check "Nginx configurado para porta 3001"
        else
            warn "Nginx pode não estar configurado para porta 3001"
        fi
    else
        warn "Configuração do Nginx não encontrada"
    fi
    
    if systemctl is-active --quiet nginx; then
        check "Nginx está rodando"
    else
        warn "Nginx não está rodando"
    fi
else
    warn "Nginx não está instalado"
fi
echo ""

echo "🗄️ Verificando banco de dados..."
if [ -f "$BACKEND_DIR/.env" ]; then
    DB_HOST=$(grep "DB_HOST=" "$BACKEND_DIR/.env" | cut -d '=' -f2)
    DB_NAME=$(grep "DB_NAME=" "$BACKEND_DIR/.env" | cut -d '=' -f2)
    DB_USER=$(grep "DB_USER=" "$BACKEND_DIR/.env" | cut -d '=' -f2)
    DB_PASSWORD=$(grep "DB_PASSWORD=" "$BACKEND_DIR/.env" | cut -d '=' -f2)
    
    if [ ! -z "$DB_HOST" ] && [ ! -z "$DB_NAME" ] && [ ! -z "$DB_USER" ]; then
        if mysql -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASSWORD" -e "USE $DB_NAME;" 2>/dev/null; then
            check "Conexão com banco de dados funciona"
        else
            warn "Não foi possível conectar ao banco de dados"
        fi
    else
        warn "Credenciais do banco de dados não encontradas no .env"
    fi
else
    warn "Não é possível verificar banco de dados (arquivo .env não encontrado)"
fi
echo ""

echo "🔌 Verificando porta 3001..."
if sudo lsof -i :3001 &> /dev/null; then
    check "Porta 3001 está em uso (backend provavelmente rodando)"
else
    warn "Porta 3001 não está em uso (backend pode não estar rodando)"
fi
echo ""

echo "📊 Resumo:"
echo "=========="
if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✅ Tudo parece estar configurado corretamente!${NC}"
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠️  $WARNINGS aviso(s) encontrado(s), mas nenhum erro crítico${NC}"
else
    echo -e "${RED}❌ $ERRORS erro(s) e $WARNINGS aviso(s) encontrado(s)${NC}"
fi
echo ""
echo "Para mais detalhes, consulte: GUIA_PRODUCAO_COMPLETO.md"
