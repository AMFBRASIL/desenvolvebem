# 🔄 Modo Desenvolvimento vs Produção

## ⚠️ Erro: Porta já em uso

O erro `EADDRINUSE: address already in use :::3002` significa que a porta 3002 já está sendo usada pelo PM2 (modo produção).

## 🔍 Verificar o que está rodando

```bash
# Ver processos PM2
pm2 status

# Ver qual processo está usando a porta 3002
sudo lsof -i :3002
# ou
sudo netstat -tlnp | grep 3002
```

## ✅ Soluções

### Opção 1: Parar PM2 para rodar em modo dev

```bash
# Parar o backend em produção
pm2 stop desenvolvebem-backend

# Ou parar todos
pm2 stop all

# Agora pode rodar em modo dev
cd /www/wwwroot/desenvolvebem/backend
npm run dev
```

**⚠️ Importante:** Quando terminar de desenvolver, reinicie o PM2:
```bash
pm2 start ecosystem.config.cjs
pm2 save
```

### Opção 2: Usar porta diferente para desenvolvimento

Crie um arquivo `.env.development` no backend:

```bash
cd /www/wwwroot/desenvolvebem/backend
nano .env.development
```

**Conteúdo:**
```env
PORT=3003
NODE_ENV=development
```

E modifique o script `dev` no `package.json` para usar essa porta, ou simplesmente use:

```bash
PORT=3003 npm run dev
```

### Opção 3: Manter PM2 rodando e usar outra porta

```bash
# Rodar dev em porta diferente
PORT=3003 npm run dev
```

Depois teste em:
```bash
curl http://localhost:3003/api/health
```

## 📋 Comandos Úteis

### Verificar processos na porta 3002

```bash
# Ver qual processo está usando
sudo lsof -i :3002

# Ver PID e matar se necessário (CUIDADO!)
sudo kill -9 PID_DO_PROCESSO
```

### Gerenciar PM2

```bash
# Ver status
pm2 status

# Parar backend
pm2 stop desenvolvebem-backend

# Iniciar backend
pm2 start ecosystem.config.cjs

# Reiniciar backend
pm2 restart desenvolvebem-backend

# Ver logs
pm2 logs desenvolvebem-backend

# Deletar processo
pm2 delete desenvolvebem-backend
```

## 🎯 Recomendação

**Para desenvolvimento local:**
- Use porta diferente (3003, 3004, etc.)
- Ou pare o PM2 temporariamente

**Para produção:**
- Sempre use PM2
- Não rode `npm run dev` em produção

---

**Última atualização**: Janeiro 2024
