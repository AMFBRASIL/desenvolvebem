# 🚀 Iniciar e Configurar Nginx - DesenvolveBem

## 🔍 Situação

O Nginx está instalado mas **não está rodando** (inactive/dead). Precisamos iniciá-lo e configurá-lo.

---

## 📋 PASSO 1: Iniciar Nginx

### 1.1 Iniciar Serviço

```bash
# Iniciar Nginx
sudo systemctl start nginx

# Verificar status
sudo systemctl status nginx

# Deve mostrar: Active: active (running)
```

### 1.2 Habilitar para Iniciar Automaticamente

```bash
# Habilitar para iniciar no boot
sudo systemctl enable nginx

# Verificar
sudo systemctl is-enabled nginx
# Deve retornar: enabled
```

### 1.3 Verificar se Está Rodando

```bash
# Verificar processo
ps aux | grep nginx

# Verificar porta 80
sudo lsof -i :80

# Testar
curl http://localhost
```

---

## 📋 PASSO 2: Verificar Estrutura

### 2.1 Verificar Diretórios

```bash
# Verificar se diretórios existem
ls -la /etc/nginx/sites-available/
ls -la /etc/nginx/sites-enabled/

# Ver configuração padrão (se existir)
ls -la /etc/nginx/sites-enabled/default
```

### 2.2 Verificar Configuração Principal

```bash
# Ver configuração principal
sudo cat /etc/nginx/nginx.conf | head -20
```

---

## 📋 PASSO 3: Verificar Build do Frontend

Antes de configurar, verifique se o build existe:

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

## 📋 PASSO 4: Criar Configuração do Nginx

### 4.1 Criar Arquivo de Configuração

```bash
sudo nano /etc/nginx/sites-available/desenvolvebem
```

### 4.2 Cole Esta Configuração

```nginx
# Servidor HTTP
server {
    listen 80;
    server_name desenvolvebem.com.br www.desenvolvebem.com.br;

    # Logs
    access_log /var/log/nginx/desenvolvebem-access.log;
    error_log /var/log/nginx/desenvolvebem-error.log;

    # Tamanho máximo de upload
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

**Salvar:** `Ctrl+O`, `Enter`, `Ctrl+X`

---

## 📋 PASSO 5: Ativar Configuração

### 5.1 Criar Link Simbólico

```bash
# Criar link simbólico para ativar
sudo ln -s /etc/nginx/sites-available/desenvolvebem /etc/nginx/sites-enabled/

# Verificar se foi criado
ls -la /etc/nginx/sites-enabled/desenvolvebem
```

### 5.2 Remover Configuração Padrão (Opcional)

```bash
# Verificar se existe configuração padrão
ls -la /etc/nginx/sites-enabled/default

# Se existir e quiser remover (opcional):
sudo rm /etc/nginx/sites-enabled/default
```

### 5.3 Testar Configuração

```bash
# Testar sintaxe
sudo nginx -t

# Deve mostrar:
# nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
# nginx: configuration file /etc/nginx/nginx.conf test is successful
```

**⚠️ Se der erro, corrija antes de continuar!**

### 5.4 Recarregar Nginx

```bash
# Recarregar configuração
sudo systemctl reload nginx

# Verificar status
sudo systemctl status nginx

# Deve mostrar: Active: active (running)
```

---

## 📋 PASSO 6: Verificar Permissões

```bash
# Corrigir permissões da pasta dist
sudo chown -R www-data:www-data /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist

# Verificar
ls -la /www/wwwroot/desenvolvebem/dist/index.html
```

---

## 📋 PASSO 7: Verificar Backend

```bash
# Verificar se backend está rodando
pm2 status

# Se não estiver rodando:
cd /www/wwwroot/desenvolvebem
pm2 start ecosystem.config.cjs
pm2 save

# Testar API
curl http://localhost:3001/api/health
# Deve retornar: {"status":"ok","message":"API is running"}
```

---

## 🧪 Testes

### Teste 1: Verificar Nginx

```bash
# Verificar status
sudo systemctl status nginx

# Verificar porta
sudo lsof -i :80

# Testar localmente
curl http://localhost
```

### Teste 2: Verificar Frontend

```bash
# Testar se frontend carrega
curl http://localhost/ -H "Host: desenvolvebem.com.br"

# Deve retornar HTML (não JSON)
```

### Teste 3: Verificar API

```bash
# Testar API
curl http://localhost/api/health -H "Host: desenvolvebem.com.br"

# Deve retornar: {"status":"ok","message":"API is running"}
```

### Teste 4: Testar no Navegador

1. Acesse: `http://desenvolvebem.com.br/`
2. Deve carregar o frontend (não mais o erro JSON)

---

## 🐛 Troubleshooting

### Erro: "nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)"

**Causa:** Outro serviço está usando a porta 80

**Solução:**
```bash
# Verificar o que está usando a porta 80
sudo lsof -i :80

# Parar o processo ou ajustar configuração
# Se for Apache:
sudo systemctl stop apache2
sudo systemctl disable apache2
```

### Erro: "nginx: [emerg] could not build server_names_hash"

**Causa:** Nome do servidor muito longo

**Solução:** Verificar se o `server_name` está correto

### Erro: "403 Forbidden"

**Causa:** Permissões incorretas

**Solução:**
```bash
sudo chown -R www-data:www-data /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist
```

### Erro: "502 Bad Gateway"

**Causa:** Backend não está rodando

**Solução:**
```bash
# Verificar backend
pm2 status

# Iniciar backend
cd /www/wwwroot/desenvolvebem
pm2 start ecosystem.config.cjs
```

---

## 📝 Comandos Rápidos (Copy/Paste)

```bash
# 1. Iniciar Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# 2. Verificar status
sudo systemctl status nginx

# 3. Criar configuração
sudo nano /etc/nginx/sites-available/desenvolvebem
# (Cole a configuração acima)

# 4. Ativar
sudo ln -s /etc/nginx/sites-available/desenvolvebem /etc/nginx/sites-enabled/

# 5. Testar
sudo nginx -t

# 6. Recarregar
sudo systemctl reload nginx

# 7. Verificar
sudo systemctl status nginx
curl http://localhost
```

---

## ✅ Checklist Final

- [ ] Nginx iniciado: `sudo systemctl start nginx`
- [ ] Nginx habilitado: `sudo systemctl enable nginx`
- [ ] Status ativo: `sudo systemctl status nginx` mostra "active (running)"
- [ ] Arquivo de configuração criado: `/etc/nginx/sites-available/desenvolvebem`
- [ ] Link simbólico criado: `/etc/nginx/sites-enabled/desenvolvebem`
- [ ] Configuração testada: `sudo nginx -t` sem erros
- [ ] Nginx recarregado: `sudo systemctl reload nginx`
- [ ] Build do frontend existe: `ls -la /www/wwwroot/desenvolvebem/dist/index.html`
- [ ] Permissões corretas: `www-data:www-data` na pasta `dist/`
- [ ] Backend rodando: `pm2 status` mostra processo ativo
- [ ] Frontend carrega: Acessar `http://desenvolvebem.com.br/` mostra HTML

---

**Última atualização:** Janeiro 2024
