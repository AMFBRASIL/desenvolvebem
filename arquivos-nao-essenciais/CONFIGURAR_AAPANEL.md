# 🎛️ Configurar DesenvolveBem no aaPanel

## 📋 Sobre o aaPanel

O **aaPanel** é um painel de controle web que gerencia Nginx, PHP, MySQL, etc. através de interface gráfica. A configuração é diferente de configurar Nginx manualmente.

---

## 🔍 PASSO 1: Verificar Status no aaPanel

### 1.1 Acessar o aaPanel

1. Acesse: `http://SEU_IP:7800` (ou porta configurada)
2. Faça login no painel

### 1.2 Verificar Nginx

No aaPanel:
- Vá em **Website** (ou **Sites**)
- Verifique se o Nginx está instalado e rodando
- Status deve estar **verde** (ativo)

---

## 📋 PASSO 2: Verificar Build do Frontend

Antes de criar o site, verifique se o build existe:

```bash
# No terminal SSH
ls -la /www/wwwroot/desenvolvebem/dist/index.html

# Se NÃO existir, fazer build:
cd /www/wwwroot/desenvolvebem
chmod +x node_modules/.bin/*
npm run build

# Verificar
ls -la dist/index.html
```

---

## 📋 PASSO 3: Criar Site no aaPanel

### 3.1 Adicionar Site

1. No aaPanel, vá em **Website** → **Add Site**
2. Preencha:
   - **Domain:** `desenvolvebem.com.br`
   - **Root Directory:** `/www/wwwroot/desenvolvebem/dist`
   - **PHP Version:** Não precisa (ou desabilitar PHP)
   - Marque **Create Database** (se necessário)

3. Clique em **Submit**

### 3.2 Configurar Diretório Raiz

Após criar o site:
1. Vá em **Website** → Clique no site `desenvolvebem.com.br`
2. Vá em **Settings** → **Website Directory**
3. Altere para: `/www/wwwroot/desenvolvebem/dist`
4. Salve

---

## 📋 PASSO 4: Configurar Nginx no aaPanel

### 4.1 Editar Configuração do Site

1. No aaPanel, vá em **Website**
2. Clique no site `desenvolvebem.com.br`
3. Clique em **Settings** → **Configuration File**
4. Ou clique em **Edit** ao lado do site

### 4.2 Configuração Correta

**⚠️ IMPORTANTE:** Substitua a configuração atual por esta:

```nginx
server {
    listen 80;
    server_name desenvolvebem.com.br www.desenvolvebem.com.br;
    
    # Logs
    access_log /www/wwwlogs/desenvolvebem.com.br.log;
    error_log /www/wwwlogs/desenvolvebem.com.br.error.log;

    # Tamanho máximo de upload
    client_max_body_size 10M;

    # ⚠️ CRÍTICO: Frontend PRIMEIRO (ordem importa!)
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

### 4.3 Salvar e Recarregar

1. Clique em **Save**
2. O aaPanel deve recarregar o Nginx automaticamente
3. Se não recarregar, vá em **Website** → **Reload** ou **Restart**

---

## 📋 PASSO 5: Verificar Permissões

```bash
# No terminal SSH
sudo chown -R www:www /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist

# Verificar
ls -la /www/wwwroot/desenvolvebem/dist/index.html
```

---

## 📋 PASSO 6: Verificar Backend

```bash
# Verificar se backend está rodando
pm2 status

# Se não estiver:
cd /www/wwwroot/desenvolvebem
pm2 start ecosystem.config.cjs
pm2 save

# Testar API
curl http://localhost:3001/api/health
```

---

## 🔒 PASSO 7: Configurar SSL no aaPanel

### 7.1 Via Interface

1. No aaPanel, vá em **Website**
2. Clique no site `desenvolvebem.com.br`
3. Vá em **SSL**
4. Clique em **Let's Encrypt**
5. Marque os domínios:
   - `desenvolvebem.com.br`
   - `www.desenvolvebem.com.br`
6. Clique em **Apply**
7. Aguarde a instalação do certificado

### 7.2 Atualizar Configuração para HTTPS

Após instalar SSL, o aaPanel geralmente atualiza automaticamente. Se não atualizar, edite a configuração para incluir o bloco HTTPS:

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

    # Certificados SSL (aaPanel geralmente coloca aqui)
    ssl_certificate /www/server/panel/vhost/cert/desenvolvebem.com.br/fullchain.pem;
    ssl_certificate_key /www/server/panel/vhost/cert/desenvolvebem.com.br/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Logs
    access_log /www/wwwlogs/desenvolvebem.com.br.log;
    error_log /www/wwwlogs/desenvolvebem.com.br.error.log;

    client_max_body_size 10M;

    # Frontend PRIMEIRO
    location / {
        root /www/wwwroot/desenvolvebem/dist;
        try_files $uri $uri/ /index.html;
        index index.html;
        
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API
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
        
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
```

---

## 🐛 Troubleshooting no aaPanel

### Problema: Site não carrega

**Solução:**
1. Verifique se o diretório raiz está correto: `/www/wwwroot/desenvolvebem/dist`
2. Verifique permissões: `sudo chown -R www:www /www/wwwroot/desenvolvebem/dist`
3. Verifique logs no aaPanel: **Website** → **Logs**

### Problema: Ainda mostra erro JSON

**Solução:**
1. Verifique a ordem das rotas no arquivo de configuração
2. `location /` deve vir ANTES de `location /api`
3. `location /` deve usar `root` (não `proxy_pass`)

### Problema: Erro 502 Bad Gateway

**Solução:**
1. Verifique se backend está rodando: `pm2 status`
2. Verifique se porta está correta: `proxy_pass http://localhost:3001;`
3. Verifique logs: **Website** → **Logs** → **Error Log**

### Problema: Erro 403 Forbidden

**Solução:**
```bash
sudo chown -R www:www /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist
```

---

## 📝 Localização dos Arquivos no aaPanel

### Arquivos de Configuração

```bash
# Configuração do site
/www/server/panel/vhost/nginx/desenvolvebem.com.br.conf

# Ou pode estar em:
/etc/nginx/conf.d/desenvolvebem.com.br.conf
```

### Logs

```bash
# Logs de acesso
/www/wwwlogs/desenvolvebem.com.br.log

# Logs de erro
/www/wwwlogs/desenvolvebem.com.br.error.log
```

### Diretório do Site

```bash
# Diretório raiz do site
/www/wwwroot/desenvolvebem/dist
```

---

## ✅ Checklist para aaPanel

- [ ] Build do frontend existe: `ls -la /www/wwwroot/desenvolvebem/dist/index.html`
- [ ] Site criado no aaPanel: **Website** → Lista de sites
- [ ] Diretório raiz configurado: `/www/wwwroot/desenvolvebem/dist`
- [ ] Configuração do Nginx editada: `location /` antes de `location /api`
- [ ] Permissões corretas: `www:www` na pasta `dist/`
- [ ] Backend rodando: `pm2 status` mostra processo ativo
- [ ] SSL configurado (opcional): **Website** → **SSL** → **Let's Encrypt**
- [ ] Nginx recarregado: **Website** → **Reload**
- [ ] Frontend carrega: Acessar `http://desenvolvebem.com.br/` mostra HTML
- [ ] API funciona: `curl http://localhost:3001/api/health`

---

## 🎯 Passos Rápidos no aaPanel

### 1. Criar Site
- **Website** → **Add Site**
- Domain: `desenvolvebem.com.br`
- Root: `/www/wwwroot/desenvolvebem/dist`

### 2. Editar Configuração
- **Website** → Clique no site → **Settings** → **Configuration File**
- Garantir: `location /` antes de `location /api`
- `location /` usa `root` (não `proxy_pass`)

### 3. Configurar SSL (Opcional)
- **Website** → Clique no site → **SSL** → **Let's Encrypt**

### 4. Verificar Logs
- **Website** → Clique no site → **Logs**

---

## 📝 Comandos Úteis (Terminal SSH)

```bash
# Verificar build
ls -la /www/wwwroot/desenvolvebem/dist/index.html

# Fazer build (se necessário)
cd /www/wwwroot/desenvolvebem
chmod +x node_modules/.bin/*
npm run build

# Corrigir permissões
sudo chown -R www:www /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist

# Verificar backend
pm2 status

# Ver logs do Nginx
tail -f /www/wwwlogs/desenvolvebem.com.br.error.log

# Testar API
curl http://localhost:3001/api/health
```

---

## 💡 Dicas Importantes

1. **aaPanel gerencia Nginx automaticamente** - Não precisa editar arquivos manualmente (mas pode se necessário)
2. **Diretório padrão:** `/www/wwwroot/` (não `/var/www/`)
3. **Usuário padrão:** `www` (não `www-data`)
4. **Logs:** `/www/wwwlogs/`
5. **Configurações:** `/www/server/panel/vhost/nginx/`

---

**Última atualização:** Janeiro 2024
