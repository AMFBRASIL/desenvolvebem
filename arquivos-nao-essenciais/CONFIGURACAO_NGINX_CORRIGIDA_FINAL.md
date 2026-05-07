# ✅ Configuração Nginx Corrigida - DesenvolveBem (aaPanel)

## 🔍 Problema na Configuração Atual

A configuração atual está **ERRADA** porque:
- ❌ `location /` está fazendo `proxy_pass` para o backend
- ❌ Não tem `root` configurado para servir arquivos estáticos
- ❌ Tudo vai para o backend, por isso retorna `{"error":"Rota não encontrada"}`

---

## ✅ Configuração CORRIGIDA (Compatível com aaPanel)

### No aaPanel: Website → Clique no site → Settings → Configuration File

**Substitua toda a configuração por esta (mantendo as seções comentadas do aaPanel):**

```nginx
server
{
    listen 80;
    listen 443 ssl;
    server_name desenvolvebem.com.br;
    index index.html index.htm default.htm default.html;
    
    # ✅ CORRIGIDO: Root descomentado e aponta para dist/
    root /www/wwwroot/desenvolvebem/dist;
    
    #SSL-START SSL related configuration
    #error_page 404/404.html;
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
    
    #ERROR-PAGE-START  Error page configuration, allowed to be commented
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

## ⚠️ Importante: Seções do aaPanel

**NÃO MODIFIQUE estas seções comentadas:**
- `#ERROR-PAGE-START ... #ERROR-PAGE-END` - Deve permanecer comentada
- `#SSL-START ... #SSL-END` - Mantenha a estrutura
- `#REWRITE-START ... #REWRITE-END` - Mantenha a estrutura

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

## 📋 Passos para Aplicar no aaPanel

### 1. Editar Configuração:

1. **Website** → Clique no site `desenvolvebem.com.br`
2. **Settings** → **Configuration File**
3. **Localize a linha:** `# root /www/wwwroot/desenvolvebem/backend/;`
4. **Altere para:** `root /www/wwwroot/desenvolvebem/dist;` (descomente e mude para dist)
5. **Localize:** `location / {`
6. **Substitua por:**
   ```nginx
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

   location / {
       try_files $uri $uri/ /index.html;
       add_header X-Frame-Options "SAMEORIGIN" always;
       add_header X-Content-Type-Options "nosniff" always;
       add_header X-XSS-Protection "1; mode=block" always;
   }
   ```
7. **Ajuste:** `location /.well-known/` → `root /www/wwwroot/desenvolvebem/dist;`
8. Clique em **Save**

---

## 🎯 Resumo das Correções

| Item | Antes (Errado) | Depois (Correto) |
|------|----------------|------------------|
| `root` | `# root .../backend/;` (comentado) | `root /www/wwwroot/desenvolvebem/dist;` |
| `location /` | `proxy_pass` para backend | `try_files` (serve arquivos) |
| `location /api` | Não existia | `proxy_pass` para porta 3001 |
| `.well-known` | Apontava para `backend/` | Aponta para `dist/` |

---

## ✅ Checklist Final

- [ ] Build do frontend existe: `ls -la /www/wwwroot/desenvolvebem/dist/index.html`
- [ ] `root` descomentado e apontando para `dist/`
- [ ] `location /api` adicionado (faz proxy para porta 3001)
- [ ] `location /` corrigido (serve arquivos estáticos, não faz proxy)
- [ ] Seções comentadas do aaPanel mantidas intactas
- [ ] Permissões corretas: `www:www` na pasta `dist/`
- [ ] Backend rodando: Porta 3001 ativa
- [ ] Nginx recarregado no aaPanel
- [ ] Testado: Frontend carrega (não mais erro JSON)

---

**Última atualização:** Janeiro 2024
