# 🔧 Configurar Nginx do Zero - DesenvolveBem

## 🔍 Situação

O arquivo `/etc/nginx/sites-available/desenvolvebem` não existe. Precisamos criar a configuração do Nginx.

---

## 📋 PASSO 1: Verificar Nginx

### 1.1 Verificar se Nginx está Instalado

```bash
# Verificar se Nginx está instalado
nginx -v

# Verificar status
sudo systemctl status nginx
```

**Se não estiver instalado:**
```bash
sudo apt update
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 1.2 Verificar Estrutura do Nginx

```bash
# Verificar diretórios
ls -la /etc/nginx/sites-available/
ls -la /etc/nginx/sites-enabled/

# Ver configuração padrão
ls -la /etc/nginx/sites-enabled/default
```

---

## 📋 PASSO 2: Verificar Build do Frontend

Antes de configurar o Nginx, verifique se o build existe:

```bash
# Verificar se build existe
ls -la /www/wwwroot/desenvolvebem/dist/index.html

# Se NÃO existir, fazer build:
cd /www/wwwroot/desenvolvebem
chmod +x node_modules/.bin/*
npm run build

# Verificar novamente
ls -la dist/index.html
```

---

## 📋 PASSO 3: Criar Configuração do Nginx

### 3.1 Criar Arquivo de Configuração

```bash
sudo nano /etc/nginx/sites-available/desenvolvebem
```

### 3.2 Cole Esta Configuração Completa

**⚠️ IMPORTANTE:** Ajuste o domínio e caminhos se necessário:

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
    # ⚠️ Se ainda não tiver SSL, comente estas linhas temporariamente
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

    # ⚠️ CRÍTICO: Frontend PRIMEIRO (ordem importa!)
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

**Salvar:** `Ctrl+O`, `Enter`, `Ctrl+X`

### 3.3 Se AINDA NÃO TIVER SSL (Configuração Temporária HTTP)

Se você ainda não configurou SSL, use esta versão temporária:

```bash
sudo nano /etc/nginx/sites-available/desenvolvebem
```

```nginx
# Servidor HTTP (temporário - configure SSL depois)
server {
    listen 80;
    server_name desenvolvebem.com.br www.desenvolvebem.com.br;

    # Logs
    access_log /var/log/nginx/desenvolvebem-access.log;
    error_log /var/log/nginx/desenvolvebem-error.log;

    # Tamanho máximo de upload
    client_max_body_size 10M;

    # ⚠️ CRÍTICO: Frontend PRIMEIRO (ordem importa!)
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

---

## 📋 PASSO 4: Ativar Configuração

### 4.1 Criar Link Simbólico

```bash
# Criar link simbólico para ativar o site
sudo ln -s /etc/nginx/sites-available/desenvolvebem /etc/nginx/sites-enabled/

# Verificar se foi criado
ls -la /etc/nginx/sites-enabled/desenvolvebem
```

### 4.2 Remover Configuração Padrão (se existir)

```bash
# Verificar se existe
ls -la /etc/nginx/sites-enabled/default

# Se existir, remover (opcional)
sudo rm /etc/nginx/sites-enabled/default
```

### 4.3 Testar Configuração

```bash
# Testar sintaxe
sudo nginx -t

# Deve mostrar:
# nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
# nginx: configuration file /etc/nginx/nginx.conf test is successful
```

**Se der erro, corrija antes de continuar!**

### 4.4 Recarregar Nginx

```bash
# Recarregar (sem downtime)
sudo systemctl reload nginx

# Ou reiniciar (se reload não funcionar)
sudo systemctl restart nginx

# Verificar status
sudo systemctl status nginx
```

---

## 📋 PASSO 5: Verificar Permissões

```bash
# Corrigir permissões da pasta dist
sudo chown -R www-data:www-data /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist

# Verificar
ls -la /www/wwwroot/desenvolvebem/dist/index.html
```

---

## 📋 PASSO 6: Verificar Backend

```bash
# Verificar se backend está rodando
pm2 status

# Testar API localmente
curl http://localhost:3001/api/health

# Deve retornar: {"status":"ok","message":"API is running"}
```

---

## 🧪 Testes

### Teste 1: Verificar se Frontend Carrega

```bash
# Testar localmente
curl http://localhost/ -H "Host: desenvolvebem.com.br"

# Deve retornar HTML (não JSON)
```

### Teste 2: Verificar API

```bash
# Testar API
curl http://localhost/api/health -H "Host: desenvolvebem.com.br"

# Deve retornar: {"status":"ok","message":"API is running"}
```

### Teste 3: Testar no Navegador

1. Acesse: `http://desenvolvebem.com.br/` (ou `https://` se tiver SSL)
2. Deve carregar o frontend (não mais o erro JSON)

---

## 🔒 PASSO 7: Configurar SSL (Opcional - Depois)

Se ainda não tiver SSL configurado:

```bash
# Instalar Certbot
sudo apt update
sudo apt install -y certbot python3-certbot-nginx

# Obter certificado
sudo certbot --nginx -d desenvolvebem.com.br -d www.desenvolvebem.com.br

# Verificar renovação automática
sudo certbot renew --dry-run
```

Depois, atualize a configuração do Nginx para incluir os blocos HTTPS.

---

## 🐛 Troubleshooting

### Erro: "nginx: [emerg] bind() to 0.0.0.0:80 failed"

**Causa:** Porta 80 já está em uso

**Solução:**
```bash
# Verificar o que está usando a porta 80
sudo lsof -i :80

# Parar o processo ou ajustar configuração
```

### Erro: "nginx: [emerg] could not build server_names_hash"

**Causa:** Nome do servidor muito longo ou caracteres especiais

**Solução:** Verificar se o `server_name` está correto

### Erro: "403 Forbidden"

**Causa:** Permissões incorretas

**Solução:**
```bash
sudo chown -R www-data:www-data /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist
```

### Erro: "502 Bad Gateway"

**Causa:** Backend não está rodando ou porta errada

**Solução:**
```bash
# Verificar backend
pm2 status

# Verificar porta
sudo lsof -i :3001

# Verificar configuração
sudo cat /etc/nginx/sites-available/desenvolvebem | grep proxy_pass
```

---

## ✅ Checklist Final

- [ ] Nginx instalado e rodando
- [ ] Arquivo de configuração criado: `/etc/nginx/sites-available/desenvolvebem`
- [ ] Link simbólico criado: `/etc/nginx/sites-enabled/desenvolvebem`
- [ ] Configuração testada: `sudo nginx -t` sem erros
- [ ] Nginx recarregado: `sudo systemctl reload nginx`
- [ ] Build do frontend existe: `ls -la /www/wwwroot/desenvolvebem/dist/index.html`
- [ ] Permissões corretas: `www-data:www-data` na pasta `dist/`
- [ ] Backend rodando: `pm2 status` mostra processo ativo
- [ ] Frontend carrega: Acessar `http://desenvolvebem.com.br/` mostra HTML
- [ ] API funciona: `curl http://localhost:3001/api/health` retorna JSON

---

## 📝 Comandos Rápidos (Copy/Paste)

```bash
# 1. Criar configuração
sudo nano /etc/nginx/sites-available/desenvolvebem
# (Cole a configuração acima)

# 2. Ativar
sudo ln -s /etc/nginx/sites-available/desenvolvebem /etc/nginx/sites-enabled/

# 3. Testar
sudo nginx -t

# 4. Recarregar
sudo systemctl reload nginx

# 5. Verificar
sudo systemctl status nginx
```

---

**Última atualização:** Janeiro 2024
