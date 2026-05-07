# 🔧 Corrigir: Permission denied ao fazer build

## 🔍 Problema

Ao executar `npm run build`, aparece o erro:
```
sh: line 1: /www/wwwroot/desenvolvebem/node_modules/.bin/vite: Permission denied
```

**Causa:** Os arquivos executáveis em `node_modules/.bin/` não têm permissão de execução.

---

## ✅ Solução Rápida

### PASSO 1: Corrigir Permissões dos Executáveis

```bash
# Ir para o diretório do projeto
cd /www/wwwroot/desenvolvebem

# Dar permissão de execução aos binários
chmod +x node_modules/.bin/*

# Se der erro de permissão, usar sudo:
sudo chmod +x node_modules/.bin/*
```

### PASSO 2: Verificar se Funcionou

```bash
# Verificar se vite tem permissão de execução
ls -la node_modules/.bin/vite

# Deve mostrar algo como:
# -rwxr-xr-x 1 user user ... vite
# O 'x' significa que tem permissão de execução
```

### PASSO 3: Tentar Build Novamente

```bash
npm run build
```

---

## 🐛 Se Ainda Não Funcionar

### Opção 1: Reinstalar Dependências

```bash
cd /www/wwwroot/desenvolvebem

# Remover node_modules
rm -rf node_modules package-lock.json

# Reinstalar
npm install

# Corrigir permissões
chmod +x node_modules/.bin/*

# Tentar build novamente
npm run build
```

### Opção 2: Corrigir Permissões de Todo o Projeto

```bash
cd /www/wwwroot/desenvolvebem

# Corrigir permissões do diretório
chmod -R 755 .

# Corrigir permissões dos executáveis
chmod +x node_modules/.bin/*

# Se precisar de sudo:
sudo chmod -R 755 /www/wwwroot/desenvolvebem
sudo chmod +x /www/wwwroot/desenvolvebem/node_modules/.bin/*
```

### Opção 3: Usar npx (Alternativa)

```bash
# Em vez de npm run build, usar npx diretamente
npx vite build
```

---

## 📝 Comandos Completos (Copy/Paste)

```bash
# 1. Ir para o diretório
cd /www/wwwroot/desenvolvebem

# 2. Corrigir permissões dos executáveis
chmod +x node_modules/.bin/*

# 3. Se der erro, usar sudo
sudo chmod +x node_modules/.bin/*

# 4. Verificar permissões
ls -la node_modules/.bin/vite

# 5. Fazer build
npm run build
```

---

## 🔄 Script Automatizado

Se quiser, pode usar o script que já existe:

```bash
cd /www/wwwroot/desenvolvebem
chmod +x fix-frontend-permissions.sh
./fix-frontend-permissions.sh
```

Ou executar os comandos manualmente:

```bash
cd /www/wwwroot/desenvolvebem
chmod +x node_modules/.bin/*
npm run build
```

---

## ✅ Verificação Final

Após corrigir as permissões e fazer o build:

```bash
# Verificar se build foi criado
ls -la dist/index.html

# Deve existir!
ls -la dist/
# Deve mostrar: index.html, assets/, etc.
```

---

## 💡 Dica

Para evitar esse problema no futuro, sempre execute após `npm install`:

```bash
chmod +x node_modules/.bin/*
```

Ou adicione isso ao script de deploy.

---

**Última atualização:** Janeiro 2024
