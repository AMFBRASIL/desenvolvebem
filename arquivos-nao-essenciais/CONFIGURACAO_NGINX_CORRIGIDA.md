# ✅ Configuração Nginx Corrigida - DesenvolveBem

## 🔍 Problema na Configuração Atual

A configuração atual está **ERRADA** porque:
- ❌ `location /` está fazendo `proxy_pass` para o backend
- ❌ Não tem `root` configurado para servir arquivos estáticos
- ❌ Tudo vai para o backend, por isso retorna `{"error":"Rota não encontrada"}`

---

## ✅ Configuração CORRIGIDA

### No aaPanel: Website → Clique no site → Settings → Configuration File

**Substitua toda a configuração por esta:**

```nginx
server
{
    listen 80;
    listen 443 ssl;
    server_name desenvolvebem.com.br;
    index index.html index.htm default.htm default.html;
    
    # ✅ CORRIGIDO: Root aponta para a pasta dist/ do frontend
    root /www/wwwroot/desenvolvebem/dist;
    
    #SSL-START SSL related configuration
    ssl_certificate    /www/server/panel/vhost/cert/desenvolvebem/fullchain.pem;
    ssl_certificate_key    /www/server/panel/vhost/cert/desenvolvebem/privkey.pem;
    ssl_protocols TLSv1.1 TLSv1.2 TLSv1.3;
    ssl_ciphers EECDH+CHACHA20:EECDH+CHACHA20-draft:EECDH+AES128:RSA+AES128:EECDH+AES256:RSA+AES256:EECDH+3DES:RSA+3DES:!MD5;
    ssl_prefer_server_ciphers on;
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
        root  /www/wwwroot/desenvolvebem/dist;  # ✅ CORRIGIDO: aponta para dist
    }

    # HTTP reverse proxy related settings begin >>>
    location ~ /purge(/.*) {
        proxy_cache_purge cache_one $host$request_uri$is_args$args;
    }

    # =====================================================
    # BACKEND API - Proxy para Node.js (Porta 3001) ✅
    # =====================================================
    location /api {
        proxy_pass http://127.0.0.1:3001;  # ✅ Apenas /api vai para o backend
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
    # FRONTEND - Servir arquivos estáticos do React ✅
    # =====================================================
    location / {
        # ✅ CORRIGIDO: Servir arquivos estáticos (não fazer proxy!)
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

## 🔑 Mudanças Críticas

### ❌ ANTES (ERRADO):
```nginx
# root /www/wwwroot/desenvolvebem/backend/;  # Comentado

location / {
    proxy_pass http://127.0.0.1:3001;  # ❌ Tudo vai para o backend!
}
```

### ✅ DEPOIS (CORRETO):
```nginx
root /www/wwwroot/desenvolvebem/dist;  # ✅ Descomentado e aponta para dist

location /api {
    proxy_pass http://127.0.0.1:3001;  # ✅ Apenas /api vai para o backend
}

location / {
    try_files $uri $uri/ /index.html;  # ✅ Serve arquivos estáticos
}
```

---

## 🔍 Verificações Antes de Aplicar

### 1. Verificar Caminho do Frontend

```bash
# Verificar qual é o caminho correto
ls -la /www/wwwroot/desenvolvebem/dist/index.html

# Se não existir, verificar outros caminhos possíveis:
ls -la /www/wwwroot/desenvolvebem.com.br/dist/index.html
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

### 3. Verificar Permissões

```bash
# Corrigir permissões
sudo chown -R www:www /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist
```

---

## 📋 Passos para Aplicar

### 1. No aaPanel:

1. **Website** → Clique no site `desenvolvebem.com.br`
2. **Settings** → **Configuration File**
3. **Selecione tudo** (Ctrl+A) e **delete**
4. **Cole a configuração corrigida** acima
5. **Ajuste o `root`** se o caminho for diferente
6. Clique em **Save**

### 2. Verificar:

```bash
# Testar se frontend carrega
curl http://localhost/ -H "Host: desenvolvebem.com.br"

# Deve retornar HTML (não JSON)

# Testar API
curl http://localhost/api/health -H "Host: desenvolvebem.com.br"

# Deve retornar: {"status":"ok","message":"API is running"}
```

---

## 🎯 Resumo das Correções

| Item | Antes (Errado) | Depois (Correto) |
|------|----------------|------------------|
| `root` | Comentado | `/www/wwwroot/desenvolvebem/dist` |
| `location /` | `proxy_pass` para backend | `try_files` (serve arquivos) |
| `location /api` | Não existia | `proxy_pass` para porta 3001 |
| `.well-known` | Apontava para `backend/` | Aponta para `dist/` |

---

## ✅ Checklist Final

- [ ] Build do frontend existe: `ls -la /www/wwwroot/desenvolvebem/dist/index.html`
- [ ] Configuração Nginx corrigida: `root` descomentado e apontando para `dist/`
- [ ] `location /` serve arquivos estáticos (não faz proxy)
- [ ] `location /api` faz proxy para porta 3001
- [ ] Permissões corretas: `www:www` na pasta `dist/`
- [ ] Backend rodando: Porta 3001 ativa
- [ ] Nginx recarregado no aaPanel
- [ ] Testado: Frontend carrega (não mais erro JSON)

---

**Última atualização:** Janeiro 2024
