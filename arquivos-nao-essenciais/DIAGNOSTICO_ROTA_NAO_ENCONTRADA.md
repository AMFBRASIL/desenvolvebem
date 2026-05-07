# 🔍 Diagnóstico: {"error":"Rota não encontrada"}

## 📋 Checklist de Verificação

Execute estes comandos no servidor para diagnosticar o problema:

### 1. Verificar se Build do Frontend Existe

```bash
# Verificar se a pasta dist existe
ls -la /www/wwwroot/desenvolvebem/dist/

# Deve mostrar:
# - index.html
# - assets/
# - outros arquivos

# Verificar arquivo principal
ls -la /www/wwwroot/desenvolvebem/dist/index.html
# Deve existir!
```

**Se não existir:**
```bash
cd /www/wwwroot/desenvolvebem
chmod +x node_modules/.bin/*
npm run build
```

### 2. Verificar Configuração do Nginx

```bash
# Ver configuração atual
sudo cat /etc/nginx/sites-available/desenvolvebem
```

**Verificar se:**
- ✅ `location /` vem ANTES de `location /api`
- ✅ `location /` usa `root` (não `proxy_pass`)
- ✅ Caminho está correto: `/www/wwwroot/desenvolvebem/dist`

### 3. Verificar se Nginx está Servindo Arquivos Estáticos

```bash
# Testar se Nginx consegue ler os arquivos
sudo ls -la /www/wwwroot/desenvolvebem/dist/index.html

# Verificar permissões
ls -la /www/wwwroot/desenvolvebem/dist/
# Deve ter permissões de leitura para www-data
```

### 4. Verificar Logs do Nginx

```bash
# Ver erros recentes
sudo tail -20 /var/log/nginx/desenvolvebem-error.log

# Ver acessos recentes
sudo tail -20 /var/log/nginx/desenvolvebem-access.log
```

### 5. Verificar se Backend está Rodando

```bash
# Verificar PM2
pm2 status

# Testar API diretamente
curl http://localhost:3001/api/health
# Deve retornar: {"status":"ok","message":"API is running"}
```

---

## ✅ Solução: Configuração Correta do Nginx

Se a configuração estiver errada, corrija assim:

```bash
sudo nano /etc/nginx/sites-available/desenvolvebem
```

**Cole esta configuração CORRETA:**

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

    # ⚠️ CRÍTICO: Frontend PRIMEIRO (ordem importa!)
    # Esta rota serve os arquivos estáticos do React/Vite
    location / {
        root /www/wwwroot/desenvolvebem/dist;  # ✅ Caminho do build
        try_files $uri $uri/ /index.html;      # ✅ SPA routing
        index index.html;
        
        # Cache para assets estáticos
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
1. `location /` deve vir ANTES de `location /api`
2. `location /` deve usar `root` (não `proxy_pass`)
3. Caminho correto: `/www/wwwroot/desenvolvebem/dist`

### Aplicar Configuração

```bash
# 1. Testar configuração
sudo nginx -t

# 2. Se OK, recarregar
sudo systemctl reload nginx

# 3. Ou reiniciar (se reload não funcionar)
sudo systemctl restart nginx
```

---

## 🔧 Corrigir Permissões

Se o Nginx não conseguir ler os arquivos:

```bash
# Corrigir permissões da pasta dist
sudo chown -R www-data:www-data /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist

# Verificar
ls -la /www/wwwroot/desenvolvebem/dist/index.html
```

---

## 🧪 Testes

Após corrigir, teste:

```bash
# 1. Testar se arquivo existe
curl http://localhost/ -H "Host: desenvolvebem.com.br"
# Deve retornar HTML (não JSON)

# 2. Testar API
curl https://desenvolvebem.com.br/api/health
# Deve retornar: {"status":"ok","message":"API is running"}

# 3. Testar no navegador
# Acesse: https://desenvolvebem.com.br/
# Deve carregar o frontend (não mais o erro JSON)
```

---

## 🐛 Problemas Comuns

### Problema 1: Nginx está proxyando tudo para o backend

**Sintoma:** Ainda retorna `{"error":"Rota não encontrada"}`

**Causa:** `location /api` vem antes de `location /` OU `location /` está usando `proxy_pass`

**Solução:** Verificar ordem e usar `root` em `location /`

### Problema 2: Arquivos não existem

**Sintoma:** Erro 404 ou "File not found"

**Causa:** Build não foi feito ou caminho errado

**Solução:**
```bash
cd /www/wwwroot/desenvolvebem
npm run build
ls -la dist/index.html
```

### Problema 3: Permissões incorretas

**Sintoma:** Erro 403 Forbidden

**Causa:** Nginx não consegue ler os arquivos

**Solução:**
```bash
sudo chown -R www-data:www-data /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist
```

---

## 📝 Comandos de Diagnóstico Rápido

```bash
# 1. Verificar build
ls -la /www/wwwroot/desenvolvebem/dist/index.html

# 2. Ver configuração do Nginx
sudo cat /etc/nginx/sites-available/desenvolvebem | grep -A 5 "location /"

# 3. Ver logs
sudo tail -20 /var/log/nginx/desenvolvebem-error.log

# 4. Testar localmente
curl http://localhost/ -H "Host: desenvolvebem.com.br"

# 5. Verificar backend
pm2 status
curl http://localhost:3001/api/health
```

---

**Última atualização:** Janeiro 2024
