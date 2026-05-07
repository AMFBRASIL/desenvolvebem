# 🔧 Corrigir: Permission denied no Backend

## 🔍 Problema

Ao executar `npm run dev` ou `npm run build` no backend, aparece o erro:
```
sh: line 1: /www/wwwroot/desenvolvebem/backend/node_modules/.bin/tsx: Permission denied
```

**Causa:** Os arquivos executáveis em `node_modules/.bin/` não têm permissão de execução.

---

## ✅ Solução Rápida

### PASSO 1: Corrigir Permissões dos Executáveis

```bash
# Ir para o diretório do backend
cd /www/wwwroot/desenvolvebem/backend

# Dar permissão de execução aos binários
chmod +x node_modules/.bin/*

# Se der erro de permissão, usar sudo:
sudo chmod +x node_modules/.bin/*
```

### PASSO 2: Verificar se Funcionou

```bash
# Verificar se tsx tem permissão de execução
ls -la node_modules/.bin/tsx

# Deve mostrar algo como:
# -rwxr-xr-x 1 root root ... tsx
# O 'x' significa que tem permissão de execução
```

### PASSO 3: Tentar Novamente

```bash
# Para desenvolvimento
npm run dev

# Ou para build
npm run build
```

---

## 🔄 Corrigir Frontend e Backend de Uma Vez

Se quiser corrigir ambos de uma vez:

```bash
# Frontend
cd /www/wwwroot/desenvolvebem
chmod +x node_modules/.bin/*

# Backend
cd /www/wwwroot/desenvolvebem/backend
chmod +x node_modules/.bin/*

# Ou usar sudo se necessário:
sudo chmod +x /www/wwwroot/desenvolvebem/node_modules/.bin/*
sudo chmod +x /www/wwwroot/desenvolvebem/backend/node_modules/.bin/*
```

---

## 🐛 Se Ainda Não Funcionar

### Opção 1: Reinstalar Dependências

```bash
cd /www/wwwroot/desenvolvebem/backend

# Remover node_modules
rm -rf node_modules package-lock.json

# Reinstalar
npm install

# Corrigir permissões
chmod +x node_modules/.bin/*

# Tentar novamente
npm run build
```

### Opção 2: Corrigir Permissões de Todo o Projeto

```bash
cd /www/wwwroot/desenvolvebem

# Corrigir permissões do diretório
chmod -R 755 .

# Corrigir permissões dos executáveis (frontend)
chmod +x node_modules/.bin/*

# Corrigir permissões dos executáveis (backend)
chmod +x backend/node_modules/.bin/*

# Se precisar de sudo:
sudo chmod -R 755 /www/wwwroot/desenvolvebem
sudo chmod +x /www/wwwroot/desenvolvebem/node_modules/.bin/*
sudo chmod +x /www/wwwroot/desenvolvebem/backend/node_modules/.bin/*
```

### Opção 3: Usar npx (Alternativa)

```bash
# Em vez de npm run dev, usar npx diretamente
cd /www/wwwroot/desenvolvebem/backend
npx tsx watch src/server.ts

# Ou para build:
npx tsc
```

---

## 📝 Comandos Completos (Copy/Paste)

### Apenas Backend:

```bash
# 1. Ir para o diretório do backend
cd /www/wwwroot/desenvolvebem/backend

# 2. Corrigir permissões dos executáveis
chmod +x node_modules/.bin/*

# 3. Se der erro, usar sudo
sudo chmod +x node_modules/.bin/*

# 4. Verificar permissões
ls -la node_modules/.bin/tsx

# 5. Tentar novamente
npm run dev
# ou
npm run build
```

### Frontend e Backend:

```bash
# Frontend
cd /www/wwwroot/desenvolvebem
chmod +x node_modules/.bin/*

# Backend
cd /www/wwwroot/desenvolvebem/backend
chmod +x node_modules/.bin/*

# Verificar ambos
ls -la node_modules/.bin/vite
ls -la backend/node_modules/.bin/tsx
```

---

## 🔄 Script Automatizado

Você pode usar o script que já existe:

```bash
cd /www/wwwroot/desenvolvebem
chmod +x fix-permissions.sh
./fix-permissions.sh
```

Ou criar um script para ambos:

```bash
cat > fix-all-permissions.sh << 'EOF'
#!/bin/bash
echo "🔧 Corrigindo permissões do Frontend e Backend..."

# Frontend
echo "📦 Frontend..."
cd /www/wwwroot/desenvolvebem
chmod +x node_modules/.bin/* 2>/dev/null || sudo chmod +x node_modules/.bin/*

# Backend
echo "📦 Backend..."
cd /www/wwwroot/desenvolvebem/backend
chmod +x node_modules/.bin/* 2>/dev/null || sudo chmod +x node_modules/.bin/*

echo "✅ Permissões corrigidas!"
EOF

chmod +x fix-all-permissions.sh
./fix-all-permissions.sh
```

---

## ✅ Verificação Final

Após corrigir as permissões:

```bash
# Verificar frontend
cd /www/wwwroot/desenvolvebem
ls -la node_modules/.bin/vite
# Deve ter 'x' nas permissões

# Verificar backend
cd /www/wwwroot/desenvolvebem/backend
ls -la node_modules/.bin/tsx
# Deve ter 'x' nas permissões

# Testar backend
npm run build
# Deve funcionar sem erro de permissão
```

---

## 💡 Dica

Para evitar esse problema no futuro, sempre execute após `npm install`:

```bash
# Frontend
cd /www/wwwroot/desenvolvebem
chmod +x node_modules/.bin/*

# Backend
cd /www/wwwroot/desenvolvebem/backend
chmod +x node_modules/.bin/*
```

Ou adicione isso ao script de deploy.

---

## 🎯 Resumo

**Problema:** Permissão negada nos executáveis do node_modules  
**Solução:** `chmod +x node_modules/.bin/*`  
**Aplicar em:** Frontend E Backend

---

**Última atualização:** Janeiro 2024
