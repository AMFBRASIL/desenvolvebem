# 🔧 Corrigir ERR_CONNECTION_TIMED_OUT e EADDRINUSE

## ⚠️ Erro: EADDRINUSE (Porta já em uso)

Se você receber o erro `EADDRINUSE: address already in use :::3001`, significa que a porta já está sendo usada por outro processo.

### Solução Rápida

```bash
# 1. Encontrar processo usando a porta
sudo lsof -i :3001

# 2. Matar o processo (substitua PID pelo número mostrado)
sudo kill -9 PID

# Ou usar o script automatizado
chmod +x /www/wwwroot/desenvolvebem/kill-port-process.sh
/www/wwwroot/desenvolvebem/kill-port-process.sh 3001
```

### Verificar PM2

```bash
# Ver processos PM2
pm2 list

# Parar processo específico
pm2 stop desenvolvebem-backend

# Ou deletar
pm2 delete desenvolvebem-backend
```

---

# 🔧 Corrigir ERR_CONNECTION_TIMED_OUT

O erro `ERR_CONNECTION_TIMED_OUT` significa que a porta não está acessível externamente. Aqui estão as soluções:

## 🔍 Diagnóstico

### 1. Verificar se está escutando localmente

```bash
# No servidor, testar localmente
curl http://localhost:3001/api/health

# Se funcionar localmente mas não pelo IP = problema de firewall
```

### 2. Verificar se está escutando em todas as interfaces

```bash
# Verificar em qual interface está escutando
sudo netstat -tlnp | grep 3001
# ou
sudo ss -tlnp | grep 3001
```

**Deve mostrar:**
```
tcp6       0      0 :::3001                 :::*                    LISTEN
```
(O `:::` indica que está escutando em todas as interfaces)

## ✅ Soluções

### Solução 1: Abrir Firewall (Mais Comum)

```bash
# Verificar status do firewall
sudo ufw status

# Abrir porta 3001
sudo ufw allow 3001/tcp

# Verificar regras
sudo ufw status numbered

# Se necessário, recarregar
sudo ufw reload
```

### Solução 2: Verificar Firewall do Provedor

Alguns provedores têm firewall no painel de controle:
- Verifique o painel do seu servidor/hosting
- Procure por "Firewall" ou "Security Groups"
- Adicione regra para permitir porta 3001 (TCP)

### Solução 3: Verificar iptables (se usar)

```bash
# Ver regras iptables
sudo iptables -L -n | grep 3001

# Se necessário, adicionar regra
sudo iptables -A INPUT -p tcp --dport 3001 -j ACCEPT
sudo iptables-save
```

### Solução 4: Garantir que Express escuta em 0.0.0.0

O código já foi atualizado para escutar em `0.0.0.0` (todas as interfaces).

Se ainda não funcionar, verifique se precisa fazer rebuild:

```bash
cd /www/wwwroot/desenvolvebem/backend
npm run build
```

## 🧪 Testes

### Teste 1: Localmente no servidor

```bash
curl http://localhost:3001/api/health
```

### Teste 2: Pelo IP do servidor (do próprio servidor)

```bash
curl http://localhost:3001/api/health
```

### Teste 3: De outro computador

```bash
# Do seu computador
curl http://localhost:3001/api/health
```

## 🔥 Comandos Rápidos

```bash
# 1. Abrir firewall
sudo ufw allow 3001/tcp

# 2. Verificar se porta está escutando
sudo netstat -tlnp | grep 3001

# 3. Testar localmente
curl http://localhost:3001/api/health

# 4. Testar pelo IP
curl http://localhost:3001/api/health
```

## ⚠️ Importante

1. **Firewall do Sistema**: `ufw allow 3001/tcp`
2. **Firewall do Provedor**: Verificar painel do servidor
3. **Backend deve escutar em 0.0.0.0**: Já corrigido no código
4. **Rebuild necessário**: Após mudanças, fazer `npm run build`

---

**Última atualização**: Janeiro 2024
