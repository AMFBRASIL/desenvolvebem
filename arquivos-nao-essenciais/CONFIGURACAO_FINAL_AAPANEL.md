# ✅ Configuração Final - DesenvolveBem no aaPanel

## 📋 Configurações Confirmadas

Baseado na sua imagem do aaPanel:

- **Backend Path:** `/www/wwwroot/desenvolvebem/backend/`
- **Backend Port:** `3001` ✅
- **Run Command:** `node dist/server.js`
- **User:** `www`
- **Node Version:** `v22.13.1`
- **Boot:** Habilitado ✅

---

## 🎯 Configuração Nginx para aaPanel

### No aaPanel: Website → Clique no site → Settings → Configuration File

**Cole esta configuração (ajustada com suas informações):**

```nginx
server {
    listen 80;
    listen 443 ssl http2;
    server_name desenvolvebem.com.br;
    index index.html index.htm default.htm default.html;
    
    # IMPORTANTE: Root aponta para a pasta dist/ do frontend
    # ⚠️ Verifique se o caminho está correto no seu servidor
    root /www/wwwroot/desenvolvebem.com.br/dist;
    
    #SSL-START SSL related configuration
    ssl_certificate    /www/server/panel/vhost/cert/desenvolvebem/fullchain.pem;
    ssl_certificate_key    /www/server/panel/vhost/cert/desenvolvebem/privkey.pem;
    ssl_protocols TLSv1.1 TLSv1.2 TLSv1.3;
    ssl_ciphers EECDH+CHACHA20:EECDH+CHACHA20-draft:EECDH+AES128:RSA+AES128:EECDH+AES256:RSA+AES256:EECDH+3DES:RSA+3DES:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_tickets on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    add_header Strict-Transport-Security "max-age=31536000";
    error_page 497  https://$host$request_uri;
    #SSL-END
    
    #REWRITE-START Pseudo-static related configuration
    include /www/server/panel/vhost/rewrite/node_desenvolvebem.conf;
    #REWRITE-END
    
    #Files or directories forbidden to access
    location ~ ^/(\.user.ini|\.htaccess|\.git|\.svn|\.project|LICENSE|README.md|package.json|package-lock.json|\.env|node_modules) {
        return 404;
    }
    
    #One-click application for SSL certificate verification directory related settings
    location /.well-known/ {
        root  /www/wwwroot/desenvolvebem.com.br/dist;
    }
    
    # HTTP reverse proxy related settings begin >>>
    location ~ /purge(/.*) {
        proxy_cache_purge cache_one $host$request_uri$is_args$args;
    }
    
    # =====================================================
    # BACKEND API - Proxy para Node.js (Porta 3001) ✅
    # =====================================================
    location /api {
        proxy_pass http://127.0.0.1:3001;  # ✅ Porta 3001 confirmada
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header REMOTE-HOST $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        add_header X-Cache $upstream_cache_status;
        proxy_connect_timeout 30s;
        proxy_read_timeout 86400s;
        proxy_send_timeout 30s;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
    
    # =====================================================
    # FRONTEND - Servir arquivos estáticos do React
    # =====================================================
    location / {
        # Servir arquivos estáticos da pasta dist/
        try_files $uri $uri/ /index.html;
        
        # Headers de segurança
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;
    }
    # End of HTTP reverse proxy related settings <<<
    
    access_log  /www/wwwlogs/desenvolvebem.log;
    error_log  /www/wwwlogs/desenvolvebem.error.log;
}
```

---

## 🔍 Verificações Importantes

### 1. Verificar Caminho do Frontend

```bash
# Verificar qual é o caminho correto
ls -la /www/wwwroot/desenvolvebem.com.br/dist/index.html
# ou
ls -la /www/wwwroot/desenvolvebem/dist/index.html
```

**Ajuste o `root` na configuração conforme o caminho real!**

### 2. Verificar se Build Existe

```bash
# Se não existir, fazer build:
cd /www/wwwroot/desenvolvebem
chmod +x node_modules/.bin/*
npm run build

# Verificar
ls -la dist/index.html
```

### 3. Verificar Backend está Rodando

```bash
# Verificar no aaPanel: App → Node Project → Status
# Ou via terminal:
pm2 status

# Verificar porta
sudo lsof -i :3001

# Testar API
curl http://localhost:3001/api/health
```

---

## 📋 Checklist de Verificação

### No aaPanel:

- [ ] **Node Project criado:** App → Node Project → `desenvolvebem`
- [ ] **Porta configurada:** `3001` ✅
- [ ] **Path configurado:** `/www/wwwroot/desenvolvebem/backend/` ✅
- [ ] **Status:** Rodando (verde)
- [ ] **Boot:** Habilitado ✅

### No Website:

- [ ] **Site criado:** Website → `desenvolvebem.com.br`
- [ ] **Root Directory:** `/www/wwwroot/desenvolvebem.com.br/dist` (ou sem .com.br)
- [ ] **Configuração Nginx:** Colada e salva
- [ ] **SSL configurado:** Website → SSL → Let's Encrypt (opcional)

### No Servidor:

- [ ] **Build do frontend existe:** `ls -la .../dist/index.html`
- [ ] **Permissões corretas:** `sudo chown -R www:www .../dist`
- [ ] **Backend rodando:** Porta 3001 ativa
- [ ] **API responde:** `curl http://localhost:3001/api/health`

---

## 🐛 Troubleshooting

### Erro: 502 Bad Gateway

**Causa:** Backend não está rodando ou porta errada

**Solução:**
1. No aaPanel: **App** → **Node Project** → Verificar status
2. Se não estiver rodando, clique em **Start**
3. Verificar porta: Deve ser `3001`
4. Testar: `curl http://localhost:3001/api/health`

### Erro: 404 Not Found (Frontend)

**Causa:** Caminho do `root` está errado ou build não existe

**Solução:**
```bash
# Verificar caminho real
ls -la /www/wwwroot/desenvolvebem.com.br/dist/index.html
# ou
ls -la /www/wwwroot/desenvolvebem/dist/index.html

# Ajustar root na configuração do Nginx conforme o caminho real
```

### Erro: 403 Forbidden

**Causa:** Permissões incorretas

**Solução:**
```bash
# Corrigir permissões (aaPanel usa 'www', não 'www-data')
sudo chown -R www:www /www/wwwroot/desenvolvebem.com.br/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem.com.br/dist
```

### Ainda mostra: {"error":"Rota não encontrada"}

**Causa:** Nginx não está servindo o frontend corretamente

**Solução:**
1. Verificar se `root` está correto na configuração
2. Verificar se `location /` está configurado (não apenas `location /api`)
3. Verificar se build existe: `ls -la .../dist/index.html`
4. Recarregar Nginx no aaPanel: **Website** → **Reload**

---

## 📝 Comandos Úteis

```bash
# 1. Verificar build do frontend
ls -la /www/wwwroot/desenvolvebem.com.br/dist/index.html
# ou
ls -la /www/wwwroot/desenvolvebem/dist/index.html

# 2. Fazer build (se necessário)
cd /www/wwwroot/desenvolvebem
chmod +x node_modules/.bin/*
npm run build

# 3. Corrigir permissões
sudo chown -R www:www /www/wwwroot/desenvolvebem.com.br/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem.com.br/dist

# 4. Verificar backend
pm2 status
curl http://localhost:3001/api/health

# 5. Ver logs do Nginx
tail -f /www/wwwlogs/desenvolvebem.error.log
```

---

## ✅ Resumo das Configurações

### Backend (aaPanel - Node Project):
- **Path:** `/www/wwwroot/desenvolvebem/backend/`
- **Port:** `3001` ✅
- **Command:** `node dist/server.js`
- **User:** `www`

### Frontend (Nginx):
- **Root:** `/www/wwwroot/desenvolvebem.com.br/dist` (ajustar se necessário)
- **Build:** Deve existir `dist/index.html`

### Nginx:
- **API Proxy:** `http://127.0.0.1:3001` ✅
- **Frontend:** `root .../dist` + `try_files`

---

**Última atualização:** Janeiro 2024
