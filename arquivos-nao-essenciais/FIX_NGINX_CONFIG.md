# 🔧 Corrigir Configuração Nginx - DesenvolveBem

## 📋 Situação Atual

- **Backend:** Rodando na porta `3001` via painel (aapanel)
- **Path Backend:** `/www/wwwroot/desenvolvebem/backend/`
- **Erro:** `{"error":"Rota não encontrada"}` ao acessar `https://desenvolvebem.com.br/`

## 🔍 Problema

O Nginx está proxyando **tudo** (incluindo `/`) para o backend na porta 3001. O backend só tem rotas `/api/*`, então a rota raiz `/` retorna erro.

## ✅ Solução

O Nginx precisa:
1. **Servir o frontend** na rota `/` (arquivos estáticos de `/www/wwwroot/desenvolvebem/dist/`)
2. **Proxyar apenas `/api`** para o backend na porta 3001

---

## 🚀 Passos para Corrigir

### 1. Verificar se o Frontend foi Buildado

```bash
# Verificar se existe o build do frontend
ls -la /www/wwwroot/desenvolvebem/dist/index.html

# Se não existir, fazer build:
cd /www/wwwroot/desenvolvebem
npm install
npm run build

# Verificar se foi criado
ls -la dist/
```

### 2. Verificar Configuração Atual do Nginx

```bash
# Ver configuração atual
sudo cat /etc/nginx/sites-available/desenvolvebem
# ou
sudo nano /etc/nginx/sites-available/desenvolvebem
```

### 3. Configuração Correta do Nginx

A configuração deve ser assim (ordem importa!):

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
    # Esta rota serve os arquivos estáticos do React/Vite
    location / {
        root /www/wwwroot/desenvolvebem/dist;  # Caminho do build do frontend
        try_files $uri $uri/ /index.html;      # SPA routing (React Router)
        index index.html;
        
        # Cache para assets estáticos (JS, CSS, imagens, etc)
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API (deve vir DEPOIS de location /)
    # Apenas rotas /api/* são proxyadas para o backend
    location /api {
        proxy_pass http://localhost:3001;  # Porta do backend (conforme painel)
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

### 4. Aplicar Configuração

```bash
# 1. Editar configuração
sudo nano /etc/nginx/sites-available/desenvolvebem

# 2. Colar a configuração acima (ajustando caminhos se necessário)

# 3. Testar configuração
sudo nginx -t

# 4. Se OK, recarregar Nginx
sudo systemctl reload nginx

# 5. Verificar se está funcionando
curl -I https://desenvolvebem.com.br/
```

---

## 🔍 Verificações

### 1. Verificar se Frontend foi Buildado

```bash
# Deve existir:
ls -la /www/wwwroot/desenvolvebem/dist/index.html

# Deve conter algo como:
# <!DOCTYPE html>
# <html lang="pt-BR">
# ...
```

### 2. Verificar Permissões

```bash
# Garantir que Nginx pode ler os arquivos
sudo chown -R www-data:www-data /www/wwwroot/desenvolvebem/dist
# ou
sudo chown -R www:www /www/wwwroot/desenvolvebem/dist
```

### 3. Verificar Logs do Nginx

```bash
# Ver erros em tempo real
sudo tail -f /var/log/nginx/desenvolvebem-error.log

# Ver acessos
sudo tail -f /var/log/nginx/desenvolvebem-access.log
```

### 4. Testar Backend Diretamente

```bash
# Testar se backend está respondendo
curl http://localhost:3001/api/health

# Deve retornar algo como:
# {"status":"ok","message":"API is running"}
```

---

## 📝 Checklist

- [ ] Frontend buildado: `ls -la /www/wwwroot/desenvolvebem/dist/index.html`
- [ ] Nginx configurado: `location /` aponta para `/www/wwwroot/desenvolvebem/dist`
- [ ] Ordem correta: `location /` vem ANTES de `location /api`
- [ ] Porta correta: `proxy_pass http://localhost:3001;` (conforme painel)
- [ ] Permissões corretas: Nginx pode ler `/www/wwwroot/desenvolvebem/dist`
- [ ] Nginx testado: `sudo nginx -t` sem erros
- [ ] Nginx recarregado: `sudo systemctl reload nginx`

---

## 🐛 Troubleshooting

### Erro: "403 Forbidden"

```bash
# Verificar permissões
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist
sudo chown -R www-data:www-data /www/wwwroot/desenvolvebem/dist
```

### Erro: "404 Not Found" no frontend

```bash
# Verificar se build existe
ls -la /www/wwwroot/desenvolvebem/dist/

# Se não existir, fazer build:
cd /www/wwwroot/desenvolvebem
npm run build
```

### Erro: "502 Bad Gateway" em `/api`

```bash
# Verificar se backend está rodando
pm2 list
# ou
curl http://localhost:3001/api/health

# Verificar porta no painel (deve ser 3001)
```

### Frontend carrega mas API não funciona

```bash
# Verificar se VITE_API_URL está correto no .env.production
cat /www/wwwroot/desenvolvebem/.env.production
# Deve ter: VITE_API_URL=https://desenvolvebem.com.br/api

# Se mudou, refazer build:
cd /www/wwwroot/desenvolvebem
npm run build
```

---

## 🎯 Resumo dos Comandos

```bash
# 1. Build do frontend
cd /www/wwwroot/desenvolvebem
npm install
npm run build

# 2. Verificar build
ls -la dist/index.html

# 3. Editar Nginx
sudo nano /etc/nginx/sites-available/desenvolvebem

# 4. Testar e aplicar
sudo nginx -t && sudo systemctl reload nginx

# 5. Testar no navegador
# https://desenvolvebem.com.br/
```

---

**Última atualização**: Janeiro 2024
