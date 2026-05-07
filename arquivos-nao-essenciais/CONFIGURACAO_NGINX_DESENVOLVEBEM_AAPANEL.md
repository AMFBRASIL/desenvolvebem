# 🎯 Configuração Nginx para DesenvolveBem (Baseada no StakeGo)

## 📋 Configuração Funcionando

Esta configuração é baseada no `stakego.com.br` que está funcionando. Adaptada para `desenvolvebem.com.br`.

---

## ✅ Configuração Completa para aaPanel

### No aaPanel: Website → Clique no site → Settings → Configuration File

Cole esta configuração:

```nginx
server {
    listen 80;
    listen 443 ssl http2;
    server_name desenvolvebem.com.br;
    index index.html index.htm default.htm default.html;
    
    # IMPORTANTE: Root aponta para a pasta dist/ do frontend
    root /www/wwwroot/desenvolvebem.com.br/dist;
    
    #SSL-START SSL related configuration
    #error_page 404/404.html;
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
    
    #ERROR-PAGE-START  Error page related configuration
    #error_page 404 /404.html;
    #error_page 502 /502.html;
    #ERROR-PAGE-END
    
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
    # BACKEND API - Proxy para Node.js
    # =====================================================
    location /api {
        proxy_pass http://127.0.0.1:3001;  # ⚠️ Porta 3001 (ajustada)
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

## 🔧 Ajustes Necessários

### 1. Verificar Caminho do Diretório

```bash
# Verificar se o caminho está correto
ls -la /www/wwwroot/desenvolvebem.com.br/dist/index.html

# Se o caminho for diferente, ajuste na configuração:
# root /www/wwwroot/desenvolvebem/dist;  (sem .com.br)
```

**Se seu diretório for `/www/wwwroot/desenvolvebem/dist` (sem .com.br), use:**

```nginx
root /www/wwwroot/desenvolvebem/dist;
```

### 2. Criar Arquivo de Rewrite (se necessário)

O aaPanel pode criar automaticamente, mas se precisar criar manualmente:

```bash
sudo nano /www/server/panel/vhost/rewrite/node_desenvolvebem.conf
```

**Conteúdo (geralmente vazio ou com regras específicas):**
```nginx
# Rewrite rules para Node.js/React SPA
# Geralmente vazio para SPAs React
```

### 3. Verificar Porta do Backend

A configuração usa porta **3001**. Se seu backend estiver em outra porta, ajuste:

```nginx
location /api {
    proxy_pass http://127.0.0.1:3001;  # Ajuste se necessário
    ...
}
```

---

## 📋 Passos no aaPanel

### PASSO 1: Criar Site

1. **Website** → **Add Site**
2. **Domain:** `desenvolvebem.com.br`
3. **Root Directory:** `/www/wwwroot/desenvolvebem.com.br/dist` (ou `/www/wwwroot/desenvolvebem/dist`)
4. Clique em **Submit**

### PASSO 2: Editar Configuração

1. **Website** → Clique no site `desenvolvebem.com.br`
2. **Settings** → **Configuration File**
3. **Substitua toda a configuração** pela configuração acima
4. **Ajuste:**
   - Caminho do `root` (verifique qual é o correto)
   - Porta do backend (3001 ou outra)
5. Clique em **Save**

### PASSO 3: Configurar SSL (Opcional)

1. **Website** → Clique no site → **SSL**
2. **Let's Encrypt** → Marque os domínios
3. Clique em **Apply**

---

## 🔍 Verificações

### 1. Verificar Build

```bash
# Verificar se build existe
ls -la /www/wwwroot/desenvolvebem.com.br/dist/index.html
# ou
ls -la /www/wwwroot/desenvolvebem/dist/index.html
```

### 2. Verificar Permissões

```bash
# Corrigir permissões
sudo chown -R www:www /www/wwwroot/desenvolvebem.com.br/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem.com.br/dist

# Ou se for sem .com.br:
sudo chown -R www:www /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist
```

### 3. Verificar Backend

```bash
# Verificar se backend está rodando
pm2 status

# Verificar porta
sudo lsof -i :3001

# Testar API
curl http://localhost:3001/api/health
```

---

## 🎯 Diferenças da Configuração Original

### O que foi ajustado:

1. ✅ **Domain:** `stakego.com.br` → `desenvolvebem.com.br`
2. ✅ **Root:** `/www/wwwroot/stakego.com.br/dist` → `/www/wwwroot/desenvolvebem.com.br/dist`
3. ✅ **SSL Cert:** `stakego` → `desenvolvebem`
4. ✅ **Rewrite:** `node_stakego.conf` → `node_desenvolvebem.conf`
5. ✅ **Porta Backend:** `3000` → `3001` (conforme seu projeto)
6. ✅ **Logs:** `stakego.log` → `desenvolvebem.log`

### O que foi mantido (estrutura que funciona):

- ✅ Ordem das rotas (`/api` antes de `/`)
- ✅ Configuração SSL
- ✅ Headers de segurança
- ✅ Estrutura de proxy

---

## 📝 Versão Simplificada (Sem SSL - Para Teste)

Se ainda não tiver SSL configurado, use esta versão:

```nginx
server {
    listen 80;
    server_name desenvolvebem.com.br;
    index index.html index.htm default.htm default.html;
    
    # IMPORTANTE: Root aponta para a pasta dist/ do frontend
    root /www/wwwroot/desenvolvebem.com.br/dist;
    
    #Files or directories forbidden to access
    location ~ ^/(\.user.ini|\.htaccess|\.git|\.svn|\.project|LICENSE|README.md|package.json|package-lock.json|\.env|node_modules) {
        return 404;
    }
    
    #One-click application for SSL certificate verification directory related settings
    location /.well-known/ {
        root  /www/wwwroot/desenvolvebem.com.br/dist;
    }
    
    # =====================================================
    # BACKEND API - Proxy para Node.js
    # =====================================================
    location /api {
        proxy_pass http://127.0.0.1:3001;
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
    
    access_log  /www/wwwlogs/desenvolvebem.log;
    error_log  /www/wwwlogs/desenvolvebem.error.log;
}
```

---

## ✅ Checklist

- [ ] Site criado no aaPanel: `desenvolvebem.com.br`
- [ ] Root directory configurado: `/www/wwwroot/desenvolvebem.com.br/dist` (ou sem .com.br)
- [ ] Configuração do Nginx substituída pela configuração acima
- [ ] Porta do backend ajustada: `3001` (ou a porta correta)
- [ ] Build do frontend existe: `ls -la .../dist/index.html`
- [ ] Permissões corretas: `www:www` na pasta `dist/`
- [ ] Backend rodando: `pm2 status` mostra processo ativo
- [ ] Nginx recarregado: **Website** → **Reload**
- [ ] Testado: Acessar `http://desenvolvebem.com.br/` mostra frontend

---

**Última atualização:** Janeiro 2024
