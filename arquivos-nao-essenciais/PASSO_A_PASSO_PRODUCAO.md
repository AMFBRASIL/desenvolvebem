# 🚀 Passo a Passo Completo para Produção - DesenvolveBem

**Porta:** `3001`  
**Domínio:** `https://desenvolvebem.com.br`  
**Path do Servidor:** `/www/wwwroot/desenvolvebem`

---

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter:
- [ ] Servidor Linux (Ubuntu 20.04+)
- [ ] Node.js 18+ instalado
- [ ] MySQL/MariaDB instalado e rodando
- [ ] Nginx instalado
- [ ] PM2 instalado globalmente
- [ ] Domínio apontando para o servidor
- [ ] Acesso SSH ao servidor

---

## 🔧 PASSO 1: Preparar o Servidor

### 1.1 Atualizar Sistema
```bash
sudo apt update && sudo apt upgrade -y
```

### 1.2 Instalar Node.js 18+ (se não tiver)
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
node --version  # Deve mostrar v18 ou superior
```

### 1.3 Instalar PM2
```bash
sudo npm install -g pm2
pm2 --version
```

### 1.4 Instalar Nginx (se não tiver)
```bash
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 1.5 Verificar MySQL
```bash
sudo systemctl status mysql
# ou
sudo systemctl status mariadb
```

---

## 📦 PASSO 2: Transferir Código para o Servidor

### 2.1 Via Git (Recomendado)
```bash
cd /www/wwwroot
sudo git clone https://seu-repositorio.git desenvolvebem
sudo chown -R $USER:$USER desenvolvebem
cd desenvolvebem
```

### 2.2 Via SCP (Alternativa)
```bash
# Do seu computador local:
scp -r ./desenvolvebem usuario@seu-servidor:/www/wwwroot/
```

### 2.3 Verificar Estrutura
```bash
cd /www/wwwroot/desenvolvebem
ls -la
# Deve conter: backend/, src/, package.json, ecosystem.config.cjs, etc.
```

---

## 🔐 PASSO 3: Configurar Variáveis de Ambiente

### 3.1 Backend - Criar `.env`

```bash
cd /www/wwwroot/desenvolvebem/backend
cp .env.example .env
nano .env
```

**Preencha o arquivo `.env` com os valores reais:**

```env
# ============================================
# AMBIENTE
# ============================================
NODE_ENV=production
PORT=3001
HOST=0.0.0.0

# ============================================
# BANCO DE DADOS
# ============================================
DB_HOST=localhost
DB_NAME=db_desenvbem
DB_USER=db_desenvbem
DB_PASSWORD=SUA_SENHA_REAL_AQUI
DB_PORT=3306

# ============================================
# JWT (GERE SECRETS SEGUROS!)
# ============================================
# Gere com: openssl rand -hex 32
JWT_SECRET=GERE_UM_SECRET_SEGURO_AQUI
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=GERE_UM_REFRESH_SECRET_SEGURO_AQUI
JWT_REFRESH_EXPIRES_IN=30d

# ============================================
# CORS (DOMÍNIO DE PRODUÇÃO)
# ============================================
CORS_ORIGIN=https://desenvolvebem.com.br

# ============================================
# FRONTEND URL
# ============================================
FRONTEND_URL=https://desenvolvebem.com.br

# ============================================
# API URL (para webhooks)
# ============================================
API_URL=https://desenvolvebem.com.br

# ============================================
# RATE LIMITING
# ============================================
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# ============================================
# MERCADO PAGO (PRODUÇÃO)
# ============================================
MERCADOPAGO_ACCESS_TOKEN=SEU_ACCESS_TOKEN_PRODUCAO
MERCADOPAGO_PUBLIC_KEY=SUA_PUBLIC_KEY_PRODUCAO
MERCADOPAGO_WEBHOOK_SECRET=SEU_WEBHOOK_SECRET

# ============================================
# OPENAI
# ============================================
OPENAI_API_KEY=sk-sua-chave-openai-aqui

# ============================================
# TRUST PROXY
# ============================================
TRUST_PROXY=1
```

**⚠️ IMPORTANTE:**
- Gere secrets JWT seguros: `openssl rand -hex 32`
- Use credenciais reais do banco de dados
- Configure o domínio real em `CORS_ORIGIN`
- Use tokens de produção do Mercado Pago

### 3.2 Frontend - Criar `.env.production`

```bash
cd /www/wwwroot/desenvolvebem
cp .env.production.example .env.production
nano .env.production
```

**Conteúdo:**
```env
VITE_API_URL=https://desenvolvebem.com.br/api
```

---

## 🗄️ PASSO 4: Configurar Banco de Dados

### 4.1 Criar Banco de Dados

```bash
sudo mysql -u root -p
```

No MySQL, execute:
```sql
CREATE DATABASE IF NOT EXISTS db_desenvbem CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'db_desenvbem'@'localhost' IDENTIFIED BY 'SUA_SENHA_AQUI';
GRANT ALL PRIVILEGES ON db_desenvbem.* TO 'db_desenvbem'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 4.2 Testar Conexão

```bash
mysql -u db_desenvbem -p db_desenvbem
# Digite a senha e verifique se conecta
EXIT;
```

---

## 🔨 PASSO 5: Build do Backend

### 5.1 Instalar Dependências

```bash
cd /www/wwwroot/desenvolvebem/backend
npm install
```

### 5.2 Build TypeScript

```bash
npm run build
```

### 5.3 Verificar Build

```bash
ls -la dist/server.js
# Deve existir o arquivo
```

### 5.4 Executar Migrações

```bash
npm run migrate:run
```

---

## 🎨 PASSO 6: Build do Frontend

### 6.1 Instalar Dependências

```bash
cd /www/wwwroot/desenvolvebem
npm install
```

### 6.2 Build para Produção

```bash
npm run build
```

### 6.3 Verificar Build

```bash
ls -la dist/index.html
# Deve existir o arquivo
ls -la dist/assets/
# Deve conter JS, CSS, etc.
```

---

## ⚙️ PASSO 7: Configurar Nginx

### 7.1 Criar Configuração

```bash
sudo nano /etc/nginx/sites-available/desenvolvebem
```

**Cole o seguinte conteúdo (ajuste o domínio se necessário):**

```nginx
# Redirecionar HTTP para HTTPS
server {
    listen 80;
    server_name desenvolvebem.com.br www.desenvolvebem.com.br;
    
    # Redirecionar para HTTPS
    return 301 https://$server_name$request_uri;
}

# Servidor HTTPS
server {
    listen 443 ssl http2;
    server_name desenvolvebem.com.br www.desenvolvebem.com.br;

    # Certificados SSL (Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/desenvolvebem.com.br/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/desenvolvebem.com.br/privkey.pem;
    
    # Configurações SSL
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Logs
    access_log /var/log/nginx/desenvolvebem-access.log;
    error_log /var/log/nginx/desenvolvebem-error.log;

    # Tamanho máximo de upload
    client_max_body_size 10M;

    # Frontend - Arquivos estáticos (IMPORTANTE: deve vir ANTES de /api)
    location / {
        root /www/wwwroot/desenvolvebem/dist;
        try_files $uri $uri/ /index.html;
        index index.html;
        
        # Cache para assets estáticos
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API (deve vir DEPOIS de location /)
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
```

### 7.2 Ativar Site

```bash
# Criar link simbólico
sudo ln -s /etc/nginx/sites-available/desenvolvebem /etc/nginx/sites-enabled/

# Remover default (se necessário)
sudo rm /etc/nginx/sites-enabled/default

# Testar configuração
sudo nginx -t

# Se OK, recarregar
sudo systemctl reload nginx
```

---

## 🔒 PASSO 8: Configurar SSL (Let's Encrypt)

### 8.1 Instalar Certbot

```bash
sudo apt update
sudo apt install -y certbot python3-certbot-nginx
```

### 8.2 Obter Certificado

```bash
sudo certbot --nginx -d desenvolvebem.com.br -d www.desenvolvebem.com.br
```

### 8.3 Verificar Renovação Automática

```bash
sudo certbot renew --dry-run
```

---

## 🚀 PASSO 9: Iniciar com PM2

### 9.1 Criar Diretório de Logs

```bash
cd /www/wwwroot/desenvolvebem
mkdir -p logs
```

### 9.2 Verificar ecosystem.config.cjs

```bash
cat ecosystem.config.cjs
# Deve ter PORT: 3001 e cwd correto
```

### 9.3 Ajustar Caminho no ecosystem.config.cjs (se necessário)

```bash
nano ecosystem.config.cjs
```

Verifique se o `cwd` está correto:
```javascript
cwd: '/www/wwwroot/desenvolvebem', // Ajuste se necessário
```

### 9.4 Iniciar com PM2

```bash
cd /www/wwwroot/desenvolvebem

# Parar processos existentes (se houver)
pm2 delete desenvolvebem-backend 2>/dev/null || true

# Iniciar
pm2 start ecosystem.config.cjs

# Salvar configuração
pm2 save

# Configurar para iniciar no boot
pm2 startup
# Execute o comando que aparecer (geralmente com sudo)
```

### 9.5 Verificar Status

```bash
pm2 status
pm2 logs desenvolvebem-backend --lines 50
```

---

## ✅ PASSO 10: Verificações Finais

### 10.1 Verificar Backend

```bash
# Verificar se está rodando
pm2 status

# Verificar porta
sudo lsof -i :3001

# Testar API localmente
curl http://localhost:3001/api/health
# Deve retornar: {"status":"ok","message":"API is running"}
```

### 10.2 Verificar Frontend

```bash
# Verificar se build existe
ls -la /www/wwwroot/desenvolvebem/dist/index.html

# Verificar permissões
ls -la /www/wwwroot/desenvolvebem/dist/
```

### 10.3 Verificar Nginx

```bash
# Verificar status
sudo systemctl status nginx

# Verificar logs
sudo tail -f /var/log/nginx/desenvolvebem-error.log
```

### 10.4 Testar no Navegador

1. Acesse: `https://desenvolvebem.com.br/`
   - Deve carregar o frontend ✅

2. Acesse: `https://desenvolvebem.com.br/api/health`
   - Deve retornar: `{"status":"ok","message":"API is running"}` ✅

---

## 🔄 PASSO 11: Script de Deploy (Opcional)

Criar script para facilitar futuros deploys:

```bash
cd /www/wwwroot/desenvolvebem
nano deploy.sh
```

**Conteúdo:**
```bash
#!/bin/bash

echo "🚀 Iniciando deploy do DesenvolveBem..."

# Ir para o diretório do projeto
cd /www/wwwroot/desenvolvebem

# Atualizar código (se usar Git)
# git pull origin main

# Frontend
echo "📦 Build do frontend..."
npm install
npm run build

# Backend
echo "📦 Build do backend..."
cd backend
npm install
npm run build
cd ..

# Reiniciar aplicação
echo "🔄 Reiniciando aplicação..."
pm2 restart desenvolvebem-backend

echo "✅ Deploy concluído!"
pm2 status
```

**Tornar executável:**
```bash
chmod +x deploy.sh
```

**Usar:**
```bash
./deploy.sh
```

---

## 📊 Comandos Úteis

### PM2
```bash
pm2 status              # Ver status
pm2 logs                # Ver logs
pm2 logs desenvolvebem-backend --lines 100  # Ver últimas 100 linhas
pm2 restart desenvolvebem-backend  # Reiniciar
pm2 stop desenvolvebem-backend     # Parar
pm2 delete desenvolvebem-backend   # Remover
pm2 monit               # Monitoramento em tempo real
```

### Nginx
```bash
sudo systemctl status nginx    # Status
sudo nginx -t                  # Testar configuração
sudo systemctl reload nginx    # Recarregar
sudo tail -f /var/log/nginx/desenvolvebem-error.log  # Ver erros
```

### Banco de Dados
```bash
# Backup
mysqldump -u db_desenvbem -p db_desenvbem > backup_$(date +%Y%m%d).sql

# Restaurar
mysql -u db_desenvbem -p db_desenvbem < backup_20240101.sql
```

---

## 🐛 Troubleshooting

### Erro: "502 Bad Gateway"
```bash
# Verificar se backend está rodando
pm2 status

# Verificar logs
pm2 logs desenvolvebem-backend

# Verificar se porta está correta no Nginx
sudo cat /etc/nginx/sites-available/desenvolvebem | grep proxy_pass
```

### Erro: "Permission denied"
```bash
chmod +x node_modules/.bin/*
chmod -R 755 /www/wwwroot/desenvolvebem
```

### Erro: "EADDRINUSE" (porta em uso)
```bash
# Verificar qual processo está usando a porta
sudo lsof -i :3001

# Parar processo
sudo kill -9 PID

# Ou parar PM2
pm2 stop all
```

### Frontend não carrega
```bash
# Verificar se build existe
ls -la /www/wwwroot/desenvolvebem/dist/

# Verificar permissões
sudo chown -R www-data:www-data /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist

# Verificar Nginx
sudo nginx -t
sudo systemctl reload nginx
```

### CORS Error
```bash
# Verificar .env do backend
cat /www/wwwroot/desenvolvebem/backend/.env | grep CORS_ORIGIN

# Deve ser: CORS_ORIGIN=https://desenvolvebem.com.br

# Reiniciar backend
pm2 restart desenvolvebem-backend
```

---

## ✅ Checklist Final

Antes de considerar o deploy completo:

- [ ] Backend buildado (`dist/server.js` existe)
- [ ] Frontend buildado (`dist/index.html` existe)
- [ ] `.env` do backend configurado (PORT=3001, CORS_ORIGIN correto)
- [ ] `.env.production` do frontend configurado
- [ ] Banco de dados criado e migrações executadas
- [ ] PM2 rodando (`pm2 status` mostra processo ativo)
- [ ] Nginx configurado e testado (`sudo nginx -t`)
- [ ] SSL configurado (certificado válido)
- [ ] Frontend acessível em `https://desenvolvebem.com.br/`
- [ ] API acessível em `https://desenvolvebem.com.br/api/health`
- [ ] Logs funcionando (PM2 e Nginx)
- [ ] Firewall configurado (portas 80, 443, 22 abertas)

---

## 🎯 Resumo dos Comandos Principais

```bash
# 1. Build completo
cd /www/wwwroot/desenvolvebem
cd backend && npm install && npm run build && cd ..
npm install && npm run build

# 2. Iniciar PM2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup

# 3. Verificar status
pm2 status
sudo systemctl status nginx

# 4. Ver logs
pm2 logs desenvolvebem-backend
sudo tail -f /var/log/nginx/desenvolvebem-error.log

# 5. Testar
curl http://localhost:3001/api/health
curl https://desenvolvebem.com.br/api/health
```

---

**Última atualização:** Janeiro 2024  
**Versão:** 1.0  
**Porta Backend:** 3001
