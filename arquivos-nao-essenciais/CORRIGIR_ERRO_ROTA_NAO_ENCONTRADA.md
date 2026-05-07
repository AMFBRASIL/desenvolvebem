# 🔧 Corrigir: {"error":"Rota não encontrada"} - DesenvolveBem

## 🔍 Problema

Ao acessar `https://desenvolvebem.com.br/`, está retornando:
```json
{"error":"Rota não encontrada"}
```

**Causa:** O Nginx está proxyando **tudo** (incluindo `/`) para o backend na porta 3001. O backend só tem rotas `/api/*`, então a rota raiz `/` retorna erro.

---

## ✅ Solução Rápida

### PASSO 1: Verificar se o Frontend foi Buildado

```bash
# Verificar se existe o build do frontend
ls -la /www/wwwroot/desenvolvebem/dist/index.html

# Se NÃO existir, fazer build:
cd /www/wwwroot/desenvolvebem
npm install
npm run build

# Verificar se foi criado
ls -la dist/
# Deve mostrar: index.html, assets/, etc.
```

### PASSO 2: Verificar Configuração Atual do Nginx

```bash
# Ver configuração atual
sudo cat /etc/nginx/sites-available/desenvolvebem
```

**Problema comum:** A configuração pode estar assim (ERRADO):
```nginx
# ERRADO - location /api vem ANTES de location /
location /api {
    proxy_pass http://localhost:3001;
}

location / {
    proxy_pass http://localhost:3001;  # ❌ ERRADO! Deve servir arquivos estáticos
}
```

### PASSO 3: Corrigir Configuração do Nginx

```bash
sudo nano /etc/nginx/sites-available/desenvolvebem
```

**Cole esta configuração CORRETA (ordem importa!):**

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
        root /www/wwwroot/desenvolvebem/dist;  # ✅ Caminho do build do frontend
        try_files $uri $uri/ /index.html;      # ✅ SPA routing (React Router)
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
        proxy_pass http://localhost:3001;  # ✅ Porta do backend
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

**⚠️ PONTOS CRÍTICOS:**
1. `location /` deve vir **ANTES** de `location /api`
2. `location /` deve usar `root` (não `proxy_pass`) para servir arquivos estáticos
3. Caminho correto: `/www/wwwroot/desenvolvebem/dist` (verifique se está correto no seu servidor)

### PASSO 4: Aplicar Configuração

```bash
# 1. Testar configuração
sudo nginx -t

# Se aparecer "syntax is ok" e "test is successful", continue:
# 2. Recarregar Nginx
sudo systemctl reload nginx

# Ou reiniciar (se reload não funcionar)
sudo systemctl restart nginx
```

### PASSO 5: Verificar

```bash
# 1. Verificar se arquivos do frontend existem
ls -la /www/wwwroot/desenvolvebem/dist/index.html

# 2. Verificar se backend está rodando
pm2 status
# Deve mostrar: desenvolvebem-backend | online

# 3. Testar API localmente
curl http://localhost:3001/api/health
# Deve retornar: {"status":"ok","message":"API is running"}

# 4. Testar no navegador
# Acesse: https://desenvolvebem.com.br/
# Deve carregar o frontend (não mais o erro JSON)
```

---

## 🐛 Troubleshooting

### Se ainda não funcionar:

#### 1. Verificar Permissões dos Arquivos

```bash
# Dar permissões corretas
sudo chown -R www-data:www-data /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist
```

#### 2. Verificar Logs do Nginx

```bash
# Ver erros
sudo tail -f /var/log/nginx/desenvolvebem-error.log

# Ver acessos
sudo tail -f /var/log/nginx/desenvolvebem-access.log
```

#### 3. Verificar se o Caminho está Correto

```bash
# Verificar se o caminho no Nginx está correto
sudo cat /etc/nginx/sites-available/desenvolvebem | grep "root"

# Deve mostrar:
# root /www/wwwroot/desenvolvebem/dist;

# Verificar se esse caminho existe
ls -la /www/wwwroot/desenvolvebem/dist/
```

#### 4. Verificar se Backend está Rodando na Porta Correta

```bash
# Verificar qual porta o backend está usando
pm2 show desenvolvebem-backend | grep "port"

# Verificar se a porta no Nginx está correta
sudo cat /etc/nginx/sites-available/desenvolvebem | grep "proxy_pass"

# Deve mostrar:
# proxy_pass http://localhost:3001;
```

#### 5. Limpar Cache do Navegador

- Pressione `Ctrl+Shift+R` (ou `Cmd+Shift+R` no Mac) para hard refresh
- Ou abra em aba anônima/privada

---

## ✅ Checklist de Verificação

- [ ] Frontend buildado (`dist/index.html` existe)
- [ ] Nginx configurado: `location /` aponta para `/www/wwwroot/desenvolvebem/dist`
- [ ] Ordem correta: `location /` vem ANTES de `location /api`
- [ ] `location /` usa `root` (não `proxy_pass`)
- [ ] Backend rodando na porta 3001
- [ ] Nginx testado (`sudo nginx -t` sem erros)
- [ ] Nginx recarregado (`sudo systemctl reload nginx`)
- [ ] Permissões corretas nos arquivos do frontend

---

## 📝 Resumo dos Comandos

```bash
# 1. Build do frontend (se necessário)
cd /www/wwwroot/desenvolvebem
npm install
npm run build

# 2. Editar Nginx
sudo nano /etc/nginx/sites-available/desenvolvebem

# 3. Testar e aplicar
sudo nginx -t
sudo systemctl reload nginx

# 4. Verificar
ls -la /www/wwwroot/desenvolvebem/dist/index.html
pm2 status
curl http://localhost:3001/api/health
```

---

**Última atualização:** Janeiro 2024
