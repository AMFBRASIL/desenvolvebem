# 🔍 Comandos Rápidos para Verificar Portas Livres

## 🚀 Comandos Mais Rápidos

### 1. Verificar uma porta específica

```bash
# Porta 3004
sudo lsof -i :3004

# Se não retornar nada, a porta está LIVRE
# Se retornar algo, a porta está EM USO
```

### 2. Verificar múltiplas portas rapidamente

```bash
# Verificar portas 3000-3010
for port in {3000..3010}; do
  if ! sudo lsof -i :$port > /dev/null 2>&1; then
    echo "✅ Porta $port: LIVRE"
  else
    echo "❌ Porta $port: EM USO"
  fi
done
```

### 3. Listar apenas portas LIVRES

```bash
# Listar portas livres de 3000 a 3100
for port in {3000..3100}; do
  if ! sudo lsof -i :$port > /dev/null 2>&1 && \
     ! netstat -tlnp 2>/dev/null | grep -q ":$port " && \
     ! ss -tlnp 2>/dev/null | grep -q ":$port "; then
    echo "✅ Porta $port: LIVRE"
  fi
done | head -20
```

### 4. Encontrar primeira porta livre

```bash
# Encontrar primeira porta livre a partir de 3000
for port in {3000..3100}; do
  if ! sudo lsof -i :$port > /dev/null 2>&1; then
    echo "✅ Primeira porta livre: $port"
    break
  fi
done
```

## 📋 Script Automatizado

Use o script que criei:

```bash
# Tornar executável
chmod +x /www/wwwroot/desenvolvebem/list-free-ports.sh

# Executar (verifica 3000-3100)
/www/wwwroot/desenvolvebem/list-free-ports.sh

# Ou verificar range específico
/www/wwwroot/desenvolvebem/list-free-ports.sh 3000 3050
```

## 🔧 Comandos Úteis Adicionais

### Ver todas as portas em uso pelo Node.js

```bash
sudo lsof -i -P -n | grep node
```

### Ver portas em uso (formato resumido)

```bash
sudo netstat -tlnp | grep LISTEN | awk '{print $4}' | cut -d: -f2 | sort -n
```

### Ver portas em uso (com ss - mais rápido)

```bash
sudo ss -tlnp | grep LISTEN | awk '{print $4}' | cut -d: -f2 | sort -n
```

### Verificar porta específica (múltiplos métodos)

```bash
# Método 1: lsof
sudo lsof -i :3004

# Método 2: netstat
sudo netstat -tlnp | grep :3004

# Método 3: ss (mais rápido)
sudo ss -tlnp | grep :3004

# Método 4: nmap (se instalado)
nmap -p 3004 localhost
```

## 💡 Dica Rápida

**Comando mais simples para encontrar primeira porta livre:**

```bash
for port in {3004..3100}; do 
  ! sudo lsof -i :$port >/dev/null 2>&1 && echo "✅ Use porta: $port" && break
done
```

---

**Última atualização**: Janeiro 2024
