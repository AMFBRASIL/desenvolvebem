# 🔧 Corrigir: Rota /avaliacao/selecionar Redirecionando para /auth

## 🔍 Problema

Ao acessar `https://desenvolvebem.com.br/avaliacao/selecionar`, está redirecionando para `/auth` quando não deveria.

**Causa:** A rota está protegida pelo `RoleProtectedRoute`, que redireciona usuários não autenticados para `/auth`.

---

## ✅ Solução Aplicada

### Mudança no `src/App.tsx`

**ANTES (ERRADO):**
```tsx
<Route path="/avaliacao/selecionar" element={
  <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
    <SelectAssessmentType />
  </RoleProtectedRoute>
} />
```

**DEPOIS (CORRETO):**
```tsx
<Route path="/avaliacao/selecionar" element={<SelectAssessmentType />} />
```

### Mudança no `src/pages/SelectAssessmentType.tsx`

**Ajuste na função `getBackRoute()`:**
- Se o usuário não estiver autenticado, retorna `/` (home) em vez de `/dashboard`

---

## 🎯 Lógica Corrigida

### Fluxo de Autenticação:

1. **`/avaliacao/selecionar`** → **PÚBLICA** ✅
   - Usuários podem ver os tipos de avaliação disponíveis
   - Não precisa estar logado

2. **`/avaliacao/:type/iniciar`** → **PROTEGIDA** ✅
   - Ao clicar em "Iniciar" uma avaliação, será redirecionado para `/auth` se não estiver logado
   - Protegida pelo `RoleProtectedRoute`

3. **`/avaliacao/consultar`** → **PÚBLICA** ✅
   - Consulta por código de acesso (já estava pública)

---

## 📋 Verificações

### 1. Testar Rota Pública

```bash
# Acessar sem estar logado
https://desenvolvebem.com.br/avaliacao/selecionar

# Deve mostrar a página de seleção (não redirecionar para /auth)
```

### 2. Testar Proteção ao Iniciar

```bash
# Sem estar logado, clicar em "Iniciar" uma avaliação
# Deve redirecionar para /auth
```

### 3. Rebuild do Frontend

Após as mudanças, é necessário fazer rebuild:

```bash
cd /www/wwwroot/desenvolvebem
chmod +x node_modules/.bin/*
npm run build

# Verificar se build foi atualizado
ls -la dist/index.html
```

---

## 🔄 Próximos Passos

1. ✅ **Código corrigido** - Rota `/avaliacao/selecionar` agora é pública
2. ⏳ **Rebuild necessário** - Fazer build do frontend no servidor
3. ⏳ **Testar** - Verificar se funciona corretamente

---

## 📝 Comandos para Aplicar

```bash
# 1. Fazer build do frontend
cd /www/wwwroot/desenvolvebem
chmod +x node_modules/.bin/*
npm run build

# 2. Verificar build
ls -la dist/index.html

# 3. Corrigir permissões (se necessário)
sudo chown -R www:www dist
sudo chmod -R 755 dist

# 4. Testar no navegador
# Acesse: https://desenvolvebem.com.br/avaliacao/selecionar
# Deve carregar a página (não redirecionar para /auth)
```

---

**Última atualização:** Janeiro 2024
