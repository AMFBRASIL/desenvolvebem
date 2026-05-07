# 🌱 Script de Seed - Usuários e Dados de Teste

## 📋 O que o script cria

O script `seed.ts` popula o banco de dados com:

1. **4 Roles** (Perfis do sistema)
2. **25 Permissions** (Permissões detalhadas)
3. **9 Usuários de teste** (Todos os perfis)
4. **12 Assessment Types** (Tipos de avaliação)
5. **12 Game Types** (Tipos de jogos terapêuticos)

## 🔐 Credenciais de Login

**⚠️ IMPORTANTE:** Todos os usuários de teste usam a mesma senha:

```
Senha: 12345678
```

### 👑 Administrador

- **Email:** `admin@desenvolvebem.com.br`
- **Nome:** Administrador Sistema
- **Role:** Admin
- **Permissões:** Todas (acesso total)

### 👨‍⚕️ Profissionais de Saúde

1. **Dra. Maria Silva** (Neuropsicóloga)
   - Email: `maria.silva@profissional.com`
   - CRP: 06/123456
   - Especialização: Neuropsicóloga
   - Experiência: 10 anos

2. **Dr. João Santos** (Psicólogo Clínico)
   - Email: `joao.santos@profissional.com`
   - CRP: 06/234567
   - Especialização: Psicólogo Clínico
   - Experiência: 8 anos
   - Especialidades: TDAH e TEA

3. **Dra. Ana Costa** (Fonoaudióloga)
   - Email: `ana.costa@profissional.com`
   - CRP: 06/345678
   - Especialização: Fonoaudióloga
   - Experiência: 12 anos
   - Especialidades: Linguagem infantil

### 👨‍👩‍👧‍👦 Responsáveis

1. **João Santos**
   - Email: `joao.responsavel@email.com`
   - Role: Parent

2. **Maria Oliveira**
   - Email: `maria.responsavel@email.com`
   - Role: Parent

3. **Pedro Costa**
   - Email: `pedro.responsavel@email.com`
   - Role: Parent

### 🏫 Escolas

1. **Colégio Exemplo**
   - Email: `escola@colegioexemplo.edu.br`
   - CNPJ: 12.345.678/0001-90
   - Total de alunos: 500
   - Cidade: São Paulo/SP

2. **Escola Nova**
   - Email: `contato@escolanova.edu.br`
   - CNPJ: 23.456.789/0001-91
   - Total de alunos: 300
   - Cidade: São Paulo/SP

## 🚀 Como executar

### Executar seed completo:

```bash
cd backend
npm run seed
```

Ou diretamente:

```bash
cd backend
tsx src/database/seed.ts
```

## 📊 Estrutura de Permissões

### Admin
- ✅ **Todas as 25 permissões**
- Acesso total ao sistema

### Professional
- ✅ Dashboard
- ✅ Criar/Ver/Editar Avaliações
- ✅ Ver/Criar/Aprovar Relatórios
- ✅ Gerenciar Crianças (próprios pacientes)
- ✅ Ver Jogos

### Parent
- ✅ Dashboard
- ✅ Criar/Ver Avaliações
- ✅ Ver Relatórios
- ✅ Gerenciar Crianças (próprios filhos)
- ✅ Ver Jogos
- ✅ Gerenciar Afiliados (pode ser afiliado)

### School
- ✅ Dashboard
- ✅ Criar/Ver Avaliações
- ✅ Ver Relatórios
- ✅ Gerenciar Crianças (próprios alunos)
- ✅ Ver Jogos

## 🎯 Assessment Types Criados

1. **TDAH** - Transtorno do Déficit de Atenção
2. **TEA** - Transtorno do Espectro Autista
3. **Dislexia** - Transtorno de Aprendizagem
4. **Superdotação** - Altas Habilidades
5. **Apraxia** - Apraxia de Fala
6. **TDL** - Transtorno do Desenvolvimento da Linguagem
7. **Discalculia** - Transtorno Matemático
8. **Disgrafia** - Transtorno da Escrita
9. **TPAS** - Transtorno do Processamento Auditivo
10. **TPV** - Transtorno do Processamento Visual
11. **TDC** - Transtorno da Coordenação
12. **Ansiedade** - Transtorno de Ansiedade Infantil

## 🎮 Game Types Criados

1. **Jogo da Memória** - Memória e atenção
2. **Treinador de Foco** - Atenção e foco
3. **Sons e Palavras** - Linguagem
4. **Percepção Visual** - Processamento visual
5. **Escuta Ativa** - Processamento auditivo
6. **Coordenação Motora** - Habilidades motoras
7. **Quebra-Cabeças Lógicos** - Raciocínio
8. **Matemática Divertida** - Números e cálculo
9. **Aventura da Leitura** - Leitura e compreensão
10. **Habilidades Sociais** - Comunicação social
11. **Zona da Calma** - Regulação emocional
12. **Mestre das Sequências** - Organização e planejamento

## 🔄 Re-executar o Seed

O script usa `INSERT IGNORE`, então pode ser executado múltiplas vezes sem duplicar dados.

Para resetar e recriar tudo:

```bash
# 1. Drop e recriar banco (cuidado!)
# 2. Executar migrations
npm run migrate

# 3. Executar seed
npm run seed
```

## ⚠️ Segurança

⚠️ **IMPORTANTE PARA PRODUÇÃO:**

- **NÃO** execute este script em produção!
- Todos os usuários usam senha simples (`12345678`)
- São apenas para desenvolvimento e testes
- Em produção, crie usuários manualmente ou via interface admin

## 📝 Notas

- IDs são fixos para facilitar testes
- Todos os usuários estão ativos e verificados
- Professional profiles incluem CRP e especialização
- School profiles incluem CNPJ e dados institucionais
- Permissões são vinculadas automaticamente aos roles

## 🎉 Pronto para testar!

Após executar o seed, você pode:

1. Fazer login com qualquer usuário acima
2. Testar diferentes perfis e permissões
3. Criar avaliações e relatórios
4. Testar todos os fluxos do sistema
