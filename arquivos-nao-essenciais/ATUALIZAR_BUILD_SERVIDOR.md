# 🔄 Atualizar Build no Servidor - Por que Local Funciona e Servidor Não

## 🔍 Problema

- ✅ **Local (desenvolvimento)**: Funciona porque está rodando código fonte atualizado
- ❌ **Servidor (produção)**: Não funciona porque está servindo build antigo

**Causa:** O servidor está servindo a pasta `dist/` que foi gerada ANTES das mudanças no código.

---

## 📋 Entendendo a Diferença

### Desenvolvimento Local (`npm run dev`)
- Roda o código fonte diretamente (`src/`)
- Mudanças aparecem imediatamente
- Não usa a pasta `dist/`

### Produção no Servidor
- Serve arquivos estáticos da pasta `dist/`
- Precisa fazer `npm run build` para atualizar
- Nginx serve `dist/index.html` e `dist/assets/*`

---

## ✅ Solução: Atualizar Build no Servidor

### PASSO 1: Enviar Código Atualizado para o Servidor

**Opção A: Via Git (Recomendado)**

```bash
# No seu computador local
git add .
git commit -m "Fix: Tornar rota /avaliacao/selecionar pública"
git push

# No servidor (SSH)
cd /www/wwwroot/desenvolvebem
git pull
```

**Opção B: Via Upload Manual (FTP/SFTP)**

1. Fazer upload dos arquivos modificados:
   - `src/App.tsx`
   - `src/pages/SelectAssessmentType.tsx`

2. Ou fazer upload de toda a pasta `src/` se preferir

---

### PASSO 2: Verificar Arquivos no Servidor

```bash
# Conectar via SSH
ssh root@seu-servidor

# Ir para o diretório do projeto
cd /www/wwwroot/desenvolvebem

# Verificar se os arquivos foram atualizados
cat src/App.tsx | grep -A 2 "avaliacao/selecionar"
# Deve mostrar:
# <Route path="/avaliacao/selecionar" element={<SelectAssessmentType />} />
# (SEM RoleProtectedRoute)
```

---

### PASSO 3: Instalar Dependências (se necessário)

```bash
cd /www/wwwroot/desenvolvebem

# Verificar se node_modules existe
ls -la node_modules

# Se não existir ou se houver mudanças, instalar:
npm install
```

---

### PASSO 4: Corrigir Permissões

```bash
# Dar permissão de execução aos binários
chmod +x node_modules/.bin/*

# Se der erro de permissão:
sudo chmod +x node_modules/.bin/*
```

---

### PASSO 5: Fazer Build NOVO

```bash
cd /www/wwwroot/desenvolvebem

# Fazer build (isso vai SOBRESCREVER a pasta dist/ antiga)
npm run build
```

**Você deve ver:**
```
vite v5.x.x building for production...
✓ modules transformed.
dist/index.html                   1.23 kB
dist/assets/index-abc123.js       234.56 kB
...
✓ built in 12.34s
```

---

### PASSO 6: Verificar Build Foi Atualizado

```bash
# Verificar data de modificação do index.html
ls -la dist/index.html

# Verificar se o arquivo JavaScript foi atualizado
ls -la dist/assets/*.js

# Verificar conteúdo do build (deve conter a rota pública)
grep -r "avaliacao/selecionar" dist/assets/*.js
# Deve encontrar referências à rota
```

---

### PASSO 7: Corrigir Permissões da Pasta dist

```bash
# Dar permissões corretas para o Nginx
sudo chown -R www:www /www/wwwroot/desenvolvebem/dist
sudo chmod -R 755 /www/wwwroot/desenvolvebem/dist

# Verificar
ls -la dist/index.html
# Deve mostrar permissões corretas (www:www)
```

---

### PASSO 8: Limpar Cache do Nginx (Opcional)

```bash
# Recarregar Nginx para garantir que está servindo arquivos novos
sudo systemctl reload nginx

# Ou reiniciar
sudo systemctl restart nginx
```

---

### PASSO 9: Limpar Cache do Navegador

**No navegador:**
1. Pressione `Ctrl + Shift + Delete` (ou `Cmd + Shift + Delete` no Mac)
2. Selecione "Imagens e arquivos em cache"
3. Limpar dados
4. Ou usar modo anônimo/privado para testar

**Ou forçar reload:**
- `Ctrl + F5` (Windows/Linux)
- `Cmd + Shift + R` (Mac)

---

## 🧪 Verificação Final

### 1. Testar Rota Pública

```bash
# Acessar no navegador (modo anônimo):
https://desenvolvebem.com.br/avaliacao/selecionar

# Deve:
# ✅ Carregar a página de seleção
# ❌ NÃO redirecionar para /auth
```

### 2. Verificar Console do Navegador

1. Abrir DevTools (`F12`)
2. Ir na aba **Network**
3. Recarregar a página
4. Verificar se os arquivos `.js` foram carregados recentemente
5. Verificar se não há erros 404

### 3. Verificar Logs do Nginx

```bash
# Ver logs de acesso
sudo tail -f /www/wwwlogs/desenvolvebem.com.br.log

# Ver logs de erro
sudo tail -f /www/wwwlogs/desenvolvebem.com.br.error.log
```

---

## 🔧 Comandos Rápidos (Copiar e Colar)

```bash
# 1. Ir para o diretório
cd /www/wwwroot/desenvolvebem

# 2. Atualizar código (se usar Git)
git pull

# 3. Corrigir permissões
chmod +x node_modules/.bin/*

# 4. Fazer build
npm run build

# 5. Corrigir permissões do dist
sudo chown -R www:www dist
sudo chmod -R 755 dist

# 6. Recarregar Nginx
sudo systemctl reload nginx

# 7. Verificar
ls -la dist/index.html
```

---

## ❓ Troubleshooting

### Problema: "Permission denied" ao fazer build

```bash
# Solução:
sudo chmod +x node_modules/.bin/*
# Ou:
sudo npm run build
```

### Problema: Build não atualiza

```bash
# Remover pasta dist antiga e fazer build novo
rm -rf dist
npm run build
```

### Problema: Nginx ainda serve arquivo antigo

```bash
# Verificar se Nginx está servindo o caminho correto
sudo cat /etc/nginx/sites-available/desenvolvebem | grep "root"

# Deve mostrar:
# root /www/wwwroot/desenvolvebem/dist;

# Recarregar Nginx
sudo systemctl reload nginx
```

### Problema: Cache do navegador

- Usar modo anônimo/privado
- Ou limpar cache manualmente
- Ou adicionar `?v=2` na URL: `https://desenvolvebem.com.br/avaliacao/selecionar?v=2`

---

## 📝 Resumo

1. ✅ Código atualizado localmente
2. ⏳ **Enviar código para servidor** (Git pull ou upload)
3. ⏳ **Fazer build no servidor** (`npm run build`)
4. ⏳ **Corrigir permissões** (`chown`, `chmod`)
5. ⏳ **Recarregar Nginx** (`systemctl reload nginx`)
6. ⏳ **Limpar cache do navegador**
7. ✅ Testar

---

**Última atualização:** Janeiro 2024
