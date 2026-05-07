# 🔧 Corrigir: Nginx servindo backend em vez do frontend

## 🔍 Problema

Ao acessar `https://desenvolvebem.com.br/`, está retornando `{"error":"Rota não encontrada"}`.

**Causa:** O Nginx está proxyando para o backend em vez de servir os arquivos estáticos do frontend.

## ✅ Solução

### 1. Verificar se o frontend foi buildado

```bash
# Verificar se existe o diretório dist/
ls -la /www/wwwroot/desenvolvebem/dist/

# Deve conter:
# - index.html
# - assets/
# - outros arquivos estáticos
```

**Se não existir, fazer build:**

```bash
cd /www/wwwroot/desenvolvebem
npm install
npm run build
```

### 2. Verificar configuração do Nginx

```bash
# Ver configuração atual
sudo cat /etc/nginx/sites-available/desenvolvebem
# ou
sudo nano /etc/nginx/sites-available/desenvolvebem
```

### 3. Configuração Correta do Nginx

A configuração deve ter:

```nginx
# Frontend - Arquivos estáticos (PRIMEIRO - ordem importa!)
location / {
    root /www/wwwroot/desenvolvebem/dist;  # ⚠️ Caminho correto!
    try_files $uri $uri/ /index.html;
    index index.html;
    
    # Cache para assets estáticos
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}

# Backend API (DEPOIS do frontend)
location /api {
    proxy_pass http://localhost:3002;  # ⚠️ Porta correta do backend!
    # ... resto da configuração
}
```

### 4. Pontos Importantes

1. **Ordem das rotas:** `location /` deve vir ANTES de `location /api`
2. **Caminho correto:** `root /www/wwwroot/desenvolvebem/dist;` (não `/var/www/...`)
3. **Porta do backend:** `proxy_pass http://localhost:3002;` (ou 3001, conforme configurado)

### 5. Aplicar Mudanças

```bash
# Testar configuração
sudo nginx -t

# Se OK, recarregar
sudo systemctl reload nginx

# Ou reiniciar
sudo systemctl restart nginx
```

## 🧪 Verificações

### 1. Verificar se arquivos do frontend existem

```bash
ls -la /www/wwwroot/desenvolvebem/dist/index.html
```

### 2. Testar localmente no servidor

```bash
# Verificar se index.html existe e tem conteúdo
cat /www/wwwroot/desenvolvebem/dist/index.html | head -20
```

### 3. Verificar logs do Nginx

```bash
# Ver erros
sudo tail -f /var/log/nginx/desenvolvebem-error.log

# Ver acessos
sudo tail -f /var/log/nginx/desenvolvebem-access.log
```

## 📝 Configuração Completa do Nginx

```nginx
# Redirecionar HTTP para HTTPS
server {
    listen 80;
    server_name desenvolvebem.com.br www.desenvolvebem.com.br;
    return 301 https://$server_name$request_uri;
}

# Servidor HTTPS
server {
    listen 443 ssl http2;
    server_name desenvolvebem.com.br www.desenvolvebem.com.br;

    # Certificados SSL
    ssl_certificate /etc/letsencrypt/live/desenvolvebem.com.br/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/desenvolvebem.com.br/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Logs
    access_log /var/log/nginx/desenvolvebem-access.log;
    error_log /var/log/nginx/desenvolvebem-error.log;

    client_max_body_size 10M;

    # ⚠️ IMPORTANTE: Frontend PRIMEIRO (ordem importa!)
    location / {
        root /www/wwwroot/desenvolvebem/dist;  # Caminho do build do frontend
        try_files $uri $uri/ /index.html;      # SPA routing
        index index.html;
        
        # Cache para assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API (DEPOIS do frontend)
    location /api {
        proxy_pass http://localhost:3002;  # Porta do backend
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
```

## 🚀 Passos para Corrigir

```bash
# 1. Fazer build do frontend (se não fez)
cd /www/wwwroot/desenvolvebem
npm install
npm run build

# 2. Verificar se build foi criado
ls -la dist/index.html

# 3. Editar configuração do Nginx
sudo nano /etc/nginx/sites-available/desenvolvebem

# 4. Garantir que:
#    - location / aponta para /www/wwwroot/desenvolvebem/dist
#    - location / vem ANTES de location /api
#    - proxy_pass aponta para porta correta (3002)

# 5. Testar configuração
sudo nginx -t

# 6. Recarregar Nginx
sudo systemctl reload nginx

# 7. Testar no navegador
# https://desenvolvebem.com.br/
```

---

**Última atualização**: Janeiro 2024
