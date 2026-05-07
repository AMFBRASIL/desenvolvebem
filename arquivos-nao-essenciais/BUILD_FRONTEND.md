# 🏗️ Como Fazer Build do Frontend - DesenvolveBem

## 🔍 Problema

A pasta `/www/wwwroot/desenvolvebem/dist/` não existe porque o frontend ainda não foi buildado.

---

## ✅ Solução: Fazer Build do Frontend

### PASSO 1: Acessar o Diretório do Projeto

```bash
cd /www/wwwroot/desenvolvebem
```

### PASSO 2: Verificar se Node.js está Instalado

```bash
node --version
# Deve mostrar v18 ou superior

npm --version
# Deve mostrar versão do npm
```

Se não estiver instalado:
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

### PASSO 3: Instalar Dependências

```bash
cd /www/wwwroot/desenvolvebem
npm install
```

**⚠️ Isso pode demorar alguns minutos na primeira vez.**

### PASSO 4: Verificar/Criar .env.production

```bash
# Verificar se existe
ls -la .env.production

# Se não existir, criar:
nano .env.production
```

**Conteúdo do `.env.production`:**
```env
VITE_API_URL=https://desenvolvebem.com.br/api
```

**Salvar:** `Ctrl+O`, `Enter`, `Ctrl+X`

### PASSO 5: Corrigir Permissões (se necessário)

```bash
# Dar permissão de execução aos binários
chmod +x node_modules/.bin/*

# Se der erro de permissão, usar:
sudo chmod +x node_modules/.bin/*
```

### PASSO 6: Fazer Build

```bash
npm run build
```

**⚠️ Isso pode demorar 1-3 minutos.**

Você deve ver algo como:
```
vite v5.x.x building for production...
✓ 1234 modules transformed.
dist/index.html                   1.23 kB
dist/assets/index-abc123.js       234.56 kB
dist/assets/index-def456.css      45.67 kB
...
✓ built in 12.34s
```

### PASSO 7: Verificar se Build foi Criado

```bash
# Verificar se a pasta dist foi criada
ls -la dist/

# Deve mostrar:
# - index.html
# - assets/
#   - index-*.js
#   - index-*.css
#   - outros arquivos

# Verificar arquivo principal
ls -la dist/index.html
# Deve existir!
```

### PASSO 8: Verificar Permissões da Pasta dist

```bash
# Dar permissões corretas para o Nginx poder ler
sudo chown -R www-data:www-data /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist
```

---

## 🐛 Troubleshooting

### Erro: "Permission denied"

```bash
# Corrigir permissões
sudo chmod +x node_modules/.bin/*
sudo chmod -R 755 /www/wwwroot/desenvolvebem
```

### Erro: "Command not found: vite"

```bash
# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
chmod +x node_modules/.bin/*
```

### Erro: "Cannot find module"

```bash
# Limpar e reinstalar
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Build muito lento ou trava

```bash
# Aumentar memória do Node (se necessário)
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

### Erro: "ENOSPC: System limit for number of file watchers reached"

```bash
# Aumentar limite de file watchers
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

---

## ✅ Checklist Final

Após o build, verifique:

- [ ] Pasta `dist/` existe: `ls -la dist/`
- [ ] Arquivo `index.html` existe: `ls -la dist/index.html`
- [ ] Pasta `assets/` existe: `ls -la dist/assets/`
- [ ] Permissões corretas: `sudo chown -R www-data:www-data dist`
- [ ] Nginx configurado para servir `/www/wwwroot/desenvolvebem/dist`

---

## 📝 Comandos Rápidos (Copy/Paste)

```bash
# 1. Ir para o diretório
cd /www/wwwroot/desenvolvebem

# 2. Instalar dependências
npm install

# 3. Criar .env.production (se não existir)
echo "VITE_API_URL=https://desenvolvebem.com.br/api" > .env.production

# 4. Corrigir permissões
chmod +x node_modules/.bin/*

# 5. Fazer build
npm run build

# 6. Verificar build
ls -la dist/index.html

# 7. Corrigir permissões do dist
sudo chown -R www-data:www-data dist
sudo chmod -R 755 dist

# 8. Verificar estrutura
ls -la dist/
```

---

## 🎯 Próximos Passos

Após fazer o build:

1. **Verificar configuração do Nginx:**
   ```bash
   sudo cat /etc/nginx/sites-available/desenvolvebem | grep "root"
   # Deve mostrar: root /www/wwwroot/desenvolvebem/dist;
   ```

2. **Recarregar Nginx:**
   ```bash
   sudo nginx -t
   sudo systemctl reload nginx
   ```

3. **Testar no navegador:**
   - Acesse: `https://desenvolvebem.com.br/`
   - Deve carregar o frontend (não mais o erro JSON)

---

**Última atualização:** Janeiro 2024
