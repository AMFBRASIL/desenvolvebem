# 🏗️ Como Fazer Build do Frontend - Guia Completo

## 📋 Entendendo o Problema

A pasta `dist/` **não existe** porque ela é gerada apenas quando você executa o build. Isso é **normal** e **correto**!

- ✅ A pasta `dist/` está no `.gitignore` (não é commitada no Git)
- ✅ Ela é gerada automaticamente quando você roda `npm run build`
- ✅ Ela contém os arquivos otimizados para produção

---

## 🖥️ PASSO 1: Fazer Build Localmente (Teste)

### 1.1 Verificar se está no diretório correto

```bash
# No Windows PowerShell ou CMD
cd d:\Projeto-NODE\desenvolvebem

# Verificar se está no lugar certo
dir package.json
# Deve mostrar o arquivo package.json
```

### 1.2 Instalar Dependências (se ainda não instalou)

```bash
npm install
```

**⚠️ Isso pode demorar alguns minutos na primeira vez.**

### 1.3 Criar arquivo .env.production (para produção)

```bash
# Criar arquivo .env.production na raiz do projeto
# No Windows PowerShell:
New-Item -Path .env.production -ItemType File -Force

# Ou criar manualmente e adicionar:
```

**Conteúdo do `.env.production`:**
```env
VITE_API_URL=https://desenvolvebem.com.br/api
```

**Para desenvolvimento local, você pode criar `.env.local`:**
```env
VITE_API_URL=http://localhost:3001/api
```

### 1.4 Fazer Build

```bash
npm run build
```

**Você deve ver algo como:**
```
vite v5.x.x building for production...
✓ 1234 modules transformed.
dist/index.html                   1.23 kB
dist/assets/index-abc123.js       234.56 kB
dist/assets/index-def456.css      45.67 kB
...
✓ built in 12.34s
```

### 1.5 Verificar se Build foi Criado

```bash
# No Windows PowerShell:
dir dist

# Deve mostrar:
# - index.html
# - assets/
#   - index-*.js
#   - index-*.css
#   - outros arquivos

# Verificar arquivo principal
dir dist\index.html
```

### 1.6 Testar Build Localmente (Opcional)

```bash
# Preview do build
npm run preview
```

Isso vai iniciar um servidor local na porta 4173 (geralmente) para você testar o build.

---

## 🚀 PASSO 2: Fazer Build no Servidor (Produção)

### 2.1 Conectar ao Servidor via SSH

```bash
ssh usuario@seu-servidor
```

### 2.2 Ir para o Diretório do Projeto

```bash
cd /www/wwwroot/desenvolvebem
```

### 2.3 Instalar Dependências (se ainda não instalou)

```bash
npm install
```

### 2.4 Criar/Criar .env.production

```bash
# Verificar se existe
ls -la .env.production

# Se não existir, criar:
nano .env.production
```

**Conteúdo:**
```env
VITE_API_URL=https://desenvolvebem.com.br/api
```

**Salvar:** `Ctrl+O`, `Enter`, `Ctrl+X`

### 2.5 Corrigir Permissões (se necessário)

```bash
chmod +x node_modules/.bin/*
```

### 2.6 Fazer Build

```bash
npm run build
```

### 2.7 Verificar Build

```bash
ls -la dist/index.html
# Deve existir!

ls -la dist/
# Deve mostrar index.html e assets/
```

### 2.8 Corrigir Permissões para Nginx

```bash
sudo chown -R www-data:www-data /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist
```

---

## 🐛 Troubleshooting

### Erro: "Cannot find module" ou "Command not found"

**Solução:**
```bash
# Limpar e reinstalar
rm -rf node_modules package-lock.json
npm install
```

### Erro: "Permission denied" (Linux/Mac)

**Solução:**
```bash
chmod +x node_modules/.bin/*
sudo chmod -R 755 /www/wwwroot/desenvolvebem
```

### Erro: "ENOSPC: System limit for number of file watchers reached" (Linux)

**Solução:**
```bash
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

### Build muito lento

**Solução:**
```bash
# Aumentar memória do Node
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

### Build falha com erros de TypeScript

**Solução:**
```bash
# Verificar erros
npm run lint

# Se houver erros, corrigir antes de fazer build
```

---

## 📝 Comandos Rápidos

### Localmente (Windows):

```powershell
# 1. Ir para o diretório
cd d:\Projeto-NODE\desenvolvebem

# 2. Instalar dependências
npm install

# 3. Criar .env.production
echo "VITE_API_URL=https://desenvolvebem.com.br/api" > .env.production

# 4. Fazer build
npm run build

# 5. Verificar
dir dist\index.html
```

### No Servidor (Linux):

```bash
# 1. Ir para o diretório
cd /www/wwwroot/desenvolvebem

# 2. Instalar dependências
npm install

# 3. Criar .env.production
echo "VITE_API_URL=https://desenvolvebem.com.br/api" > .env.production

# 4. Corrigir permissões
chmod +x node_modules/.bin/*

# 5. Fazer build
npm run build

# 6. Verificar
ls -la dist/index.html

# 7. Corrigir permissões do dist
sudo chown -R www-data:www-data dist
sudo chmod -R 755 dist
```

---

## ✅ Checklist

Após fazer o build:

### Localmente:
- [ ] Pasta `dist/` foi criada
- [ ] Arquivo `dist/index.html` existe
- [ ] Pasta `dist/assets/` existe com JS e CSS
- [ ] `npm run preview` funciona

### No Servidor:
- [ ] Pasta `dist/` foi criada em `/www/wwwroot/desenvolvebem/dist/`
- [ ] Arquivo `dist/index.html` existe
- [ ] Permissões corretas (`www-data:www-data`)
- [ ] Nginx configurado para servir `/www/wwwroot/desenvolvebem/dist`

---

## 🎯 Próximos Passos

1. **Fazer build localmente primeiro** para testar
2. **Fazer build no servidor** para produção
3. **Configurar Nginx** para servir a pasta `dist/`
4. **Testar** acessando `https://desenvolvebem.com.br/`

---

## 💡 Dica Importante

- A pasta `dist/` **não deve ser commitada** no Git (já está no `.gitignore`)
- Sempre faça o build **no servidor** após fazer deploy do código
- Use `npm run build` para produção (otimizado)
- Use `npm run dev` apenas para desenvolvimento

---

**Última atualização:** Janeiro 2024
