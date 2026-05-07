# 🚀 Guia de Deploy para Produção - DesenvolveBem

Este guia completo explica como fazer o deploy do DesenvolveBem para um servidor de produção.

## 📋 Pré-requisitos

- Servidor Linux (Ubuntu 20.04+ recomendado)
- Node.js 18+ instalado
- MySQL/MariaDB instalado e configurado
- Nginx instalado
- Domínio configurado (ex: desenvolvebem.com.br)
- Certificado SSL (Let's Encrypt recomendado)
- Acesso SSH ao servidor

---

## 🔧 1. Preparação do Servidor

### 1.1 Atualizar o Sistema

```bash
sudo apt update && sudo apt upgrade -y
```

### 1.2 Instalar Node.js 18+

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
node --version  # Verificar versão
```

### 1.3 Instalar PM2 (Gerenciador de Processos)

```bash
sudo npm install -g pm2
```

### 1.4 Instalar Nginx

```bash
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 1.5 Instalar MySQL (se necessário)

```bash
sudo apt install -y mysql-server
sudo mysql_secure_installation
```

---

## 📦 2. Preparação do Código

### 2.1 Clonar/Transferir o Código

```bash
# Opção 1: Via Git
cd /var/www
sudo git clone https://seu-repositorio.git desenvolvebem
sudo chown -R $USER:$USER desenvolvebem
cd desenvolvebem

# Opção 2: Via SCP (do seu computador local)
# scp -r ./desenvolvebem usuario@seu-servidor:/var/www/
```

### 2.2 Estrutura de Diretórios Recomendada

```
/var/www/desenvolvebem/
├── frontend/          # Build do frontend
├── backend/          # Código do backend
└── logs/             # Logs da aplicação
```

---

## 🔐 3. Configuração de Variáveis de Ambiente

### 3.1 Backend - Criar `.env`

```bash
cd /var/www/desenvolvebem/backend
nano .env
```

**Conteúdo do `.env`:**

```env
# Ambiente
NODE_ENV=production
PORT=3001
HOST=0.0.0.0

# Banco de Dados
DB_HOST=localhost
DB_NAME=db_desenvbem
DB_USER=db_desenvbem
DB_PASSWORD=sua_senha_segura_aqui
DB_PORT=3306

# JWT
JWT_SECRET=seu_jwt_secret_super_seguro_aqui_2024
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=seu_refresh_secret_super_seguro_aqui_2024
JWT_REFRESH_EXPIRES_IN=30d

# CORS - IMPORTANTE: Use seu domínio real
CORS_ORIGIN=https://desenvolvebem.com.br

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Mercado Pago (Produção)
MERCADOPAGO_ACCESS_TOKEN=seu_access_token_producao
MERCADOPAGO_PUBLIC_KEY=sua_public_key_producao
MERCADOPAGO_WEBHOOK_SECRET=seu_webhook_secret

# OpenAI
OPENAI_API_KEY=sk-sua_chave_openai_aqui

# Trust Proxy (importante para rate limiting)
TRUST_PROXY=1
```

### 3.2 Frontend - Criar `.env.production`

```bash
cd /var/www/desenvolvebem
nano .env.production
```

**Conteúdo do `.env.production`:**

```env
VITE_API_URL=https://desenvolvebem.com.br/api
```

---

## 🗄️ 4. Configuração do Banco de Dados

### 4.1 Criar Banco de Dados

```bash
sudo mysql -u root -p
```

```sql
CREATE DATABASE db_desenvbem CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'db_desenvbem'@'localhost' IDENTIFIED BY 'sua_senha_segura';
GRANT ALL PRIVILEGES ON db_desenvbem.* TO 'db_desenvbem'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 4.2 Executar Migrações

```bash
cd /var/www/desenvolvebem/backend
npm install
npm run build
npm run migrate:run
```

---

## 🏗️ 5. Build do Frontend

```bash
cd /var/www/desenvolvebem

# Instalar dependências
npm install

# Build para produção
npm run build

# O build será gerado em: dist/
```

---

## 🔨 6. Build do Backend

```bash
cd /var/www/desenvolvebem/backend

# Instalar dependências
npm install

# Build TypeScript
npm run build

# O build será gerado em: dist/
```

---

## ⚙️ 7. Configuração do Nginx

### 7.1 Criar Configuração do Site

```bash
sudo nano /etc/nginx/sites-available/desenvolvebem
```

**Conteúdo:**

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
        root /www/wwwroot/desenvolvebem/dist;  # Ajuste para o caminho do seu servidor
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
        proxy_pass http://localhost:3001;  # Ajuste para a porta do seu backend (3001 ou 3002)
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

    # WebSocket support (se necessário)
    location /socket.io {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

### 7.2 Ativar o Site

```bash
sudo ln -s /etc/nginx/sites-available/desenvolvebem /etc/nginx/sites-enabled/
sudo nginx -t  # Testar configuração
sudo systemctl reload nginx
```

---

## 🔒 8. Configurar SSL com Let's Encrypt

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obter certificado
sudo certbot --nginx -d desenvolvebem.com.br -d www.desenvolvebem.com.br

# Renovação automática (já configurado por padrão)
sudo certbot renew --dry-run
```

---

## 🚀 9. Iniciar Aplicação com PM2

### 9.1 Criar Arquivo de Configuração PM2

```bash
cd /var/www/desenvolvebem
nano ecosystem.config.js
```

**Conteúdo:**

```javascript
module.exports = {
  apps: [{
    name: 'desenvolvebem-backend',
    script: './backend/dist/server.js',
    cwd: '/www/wwwroot/desenvolvebem', // Ajuste para o caminho do seu servidor
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/backend-error.log',
    out_file: './logs/backend-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    node_args: '--max-old-space-size=1024'
  }]
};
```

### 9.2 Criar Diretório de Logs

```bash
mkdir -p /var/www/desenvolvebem/logs
```

### 9.3 Executar Build e Iniciar com PM2

**IMPORTANTE**: Antes de iniciar, certifique-se de que o build foi executado:

```bash
cd /www/wwwroot/desenvolvebem  # Ajuste para o caminho do seu servidor

# Executar build do backend
cd backend
npm install
npm run build

# Verificar se o build foi criado
ls -la dist/server.js

# Voltar para o diretório raiz
cd ..

# Iniciar com PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup  # Configurar para iniciar automaticamente no boot
```

**OU usar o script automatizado:**

```bash
chmod +x start-backend.sh
./start-backend.sh
```

### 9.4 Comandos Úteis do PM2

```bash
pm2 status              # Ver status
pm2 logs                # Ver logs
pm2 restart all         # Reiniciar todos
pm2 stop all            # Parar todos
pm2 delete all          # Remover todos
pm2 monit               # Monitoramento em tempo real
```

---

## 📝 10. Atualizar URLs no Código

### 10.1 Atualizar URLs no Frontend

Verifique e atualize as seguintes URLs nos arquivos:

- `src/services/api.ts` - Verificar `API_BASE_URL`
- `index.html` - Meta tags com URLs
- `public/sitemap.xml` - URLs do sitemap
- `src/components/SEO.tsx` - URLs canônicas

### 10.2 Atualizar URLs no Backend

- Verificar `CORS_ORIGIN` no `.env`
- Verificar URLs em emails (emailService.ts)

---

## 🔄 11. Script de Deploy Automatizado

Criar script de deploy:

```bash
nano /var/www/desenvolvebem/deploy.sh
```

**Conteúdo:**

```bash
#!/bin/bash

echo "🚀 Iniciando deploy do DesenvolveBem..."

# Ir para o diretório do projeto
cd /var/www/desenvolvebem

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

# Executar migrações (se necessário)
# npm run migrate:run

# Reiniciar aplicação
echo "🔄 Reiniciando aplicação..."
cd ..
pm2 restart all

echo "✅ Deploy concluído!"
pm2 status
```

**Tornar executável:**

```bash
chmod +x /var/www/desenvolvebem/deploy.sh
```

**Usar:**

```bash
./deploy.sh
```

---

## ✅ 12. Checklist de Produção

### Antes do Deploy

- [ ] Variáveis de ambiente configuradas
- [ ] Banco de dados criado e migrado
- [ ] Certificado SSL instalado
- [ ] Nginx configurado
- [ ] URLs atualizadas no código
- [ ] Build do frontend gerado
- [ ] Build do backend gerado
- [ ] PM2 configurado
- [ ] Logs configurados

### Após o Deploy

- [ ] Site acessível via HTTPS
- [ ] API respondendo em `/api/health`
- [ ] Login funcionando
- [ ] Banco de dados conectado
- [ ] Emails sendo enviados
- [ ] Uploads funcionando
- [ ] Logs sendo gerados
- [ ] PM2 mantendo processo ativo

### Testes

```bash
# Testar API
curl https://desenvolvebem.com.br/api/health

# Verificar logs
pm2 logs desenvolvebem-backend

# Verificar status
pm2 status

# Verificar Nginx
sudo nginx -t
sudo systemctl status nginx
```

---

## 🔧 13. Manutenção

### Atualizar Aplicação

```bash
cd /var/www/desenvolvebem
./deploy.sh
```

### Ver Logs

```bash
# Logs do PM2
pm2 logs desenvolvebem-backend

# Logs do Nginx
sudo tail -f /var/log/nginx/desenvolvebem-error.log
sudo tail -f /var/log/nginx/desenvolvebem-access.log

# Logs da aplicação
tail -f /var/www/desenvolvebem/logs/backend-error.log
```

### Backup do Banco de Dados

```bash
# Criar backup
mysqldump -u db_desenvbem -p db_desenvbem > backup_$(date +%Y%m%d).sql

# Restaurar backup
mysql -u db_desenvbem -p db_desenvbem < backup_20240101.sql
```

### Monitoramento

```bash
# CPU e Memória
pm2 monit

# Status geral
pm2 status
```

---

## 🆘 14. Troubleshooting

### Problema: Site não carrega

```bash
# Verificar Nginx
sudo systemctl status nginx
sudo nginx -t

# Verificar PM2
pm2 status
pm2 logs
```

### Problema: API não responde

```bash
# Verificar se backend está rodando
pm2 status
pm2 logs desenvolvebem-backend

# Verificar porta
sudo netstat -tlnp | grep 3001

# Verificar variáveis de ambiente
cd /var/www/desenvolvebem/backend
cat .env
```

### Problema: Erro de CORS

- Verificar `CORS_ORIGIN` no `.env` do backend
- Verificar se está usando HTTPS
- Verificar configuração do Nginx

### Problema: Banco de dados não conecta

```bash
# Testar conexão
mysql -u db_desenvbem -p -h localhost db_desenvbem

# Verificar credenciais no .env
cd /var/www/desenvolvebem/backend
cat .env | grep DB_
```

---

## 📚 15. Recursos Adicionais

- [Documentação PM2](https://pm2.keymetrics.io/docs/usage/quick-start/)
- [Documentação Nginx](https://nginx.org/en/docs/)
- [Let's Encrypt](https://letsencrypt.org/)
- [Node.js Production Best Practices](https://github.com/goldbergyoni/nodebestpractices)

---

## 📞 Suporte

Em caso de problemas, verifique:
1. Logs do PM2: `pm2 logs`
2. Logs do Nginx: `/var/log/nginx/`
3. Logs da aplicação: `/var/www/desenvolvebem/logs/`
4. Status dos serviços: `sudo systemctl status nginx`

---

**Última atualização**: Janeiro 2024
**Versão**: 1.0.0
