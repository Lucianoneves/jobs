# Jobs — Cadastro de Perfil Profissional

Aplicação full-stack para cadastro de perfil profissional, com autenticação de usuários e formulário multi-seção. O objetivo é servir de base para gerar currículos personalizados e analisar vagas.

## Stack

| Camada | Tecnologia |
|--------|------------|
| Framework | Next.js 16 (App Router) |
| UI | React 19 + Tailwind CSS 4 |
| Banco | PostgreSQL |
| ORM | Prisma 7 |
| Auth | bcryptjs + JWT em cookie `httpOnly` |
| Validação | Zod 4 |

## Pré-requisitos

- Node.js 20+
- PostgreSQL em execução

## Configuração

1. Instale as dependências:

```bash
npm install
```

2. Crie um arquivo `.env` na raiz do projeto:

```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/jobs"
JWT_SECRET="sua-chave-secreta-aqui"
```

3. Aplique as migrations e gere o Prisma Client:

```bash
npx prisma migrate dev
npx prisma generate
```

4. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

> **Importante:** após rodar `prisma migrate` ou `prisma generate`, reinicie o `npm run dev` para evitar erros 500 por client desatualizado em memória.

## Rotas

### Páginas

| Rota | Acesso | Descrição |
|------|--------|-----------|
| `/` | Protegida | Formulário de perfil |
| `/entrar` | Pública | Login |
| `/cadastro` | Pública | Registro de conta |

### API

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/auth/register` | Cria conta (sem login automático) |
| `POST` | `/api/auth/login` | Autentica e define cookie JWT |
| `POST` | `/api/auth/logout` | Remove sessão |
| `GET` | `/api/profile` | Carrega dados do perfil do usuário logado |
| `PUT` | `/api/profile` | Salva/atualiza perfil (upsert 1:1 com `User`) |

## Estrutura do projeto

```
src/
├── app/              # Páginas e rotas de API
├── components/
│   ├── auth/         # Login e cadastro
│   ├── profile/      # Formulário de perfil
│   └── ui/           # Componentes reutilizáveis
├── hooks/            # Hooks do client
├── lib/              # Prisma, JWT, validações, mappers
├── types/            # Tipos TypeScript do formulário
└── middleware.ts     # Proteção da rota /
prisma/
├── schema.prisma
└── migrations/
```

## Modelo de dados

```
User (1) ────── (1) Profile
         userId @unique
```

- **User:** conta de acesso (`name`, `email`, `password`)
- **Profile:** dados pessoais e objetivo profissional ligados ao usuário

Campos do `Profile`: `phone`, `birthDate`, `city`, `state`, `linkedin`, `portfolio`, `desiredRole`, `summary`, `workModel`, `availability`.

## Checklist de etapas

### Etapa 1 — Autenticação

- [x] Model `User` no Prisma + migration
- [x] Rotas `POST /api/auth/register`, `login` e `logout`
- [x] Senha com bcrypt e sessão JWT em cookie `httpOnly`
- [x] Validação Zod nos endpoints de auth
- [x] Páginas `/entrar` e `/cadastro`
- [x] Middleware protegendo `/`
- [x] Verificação JWT na página inicial

### Etapa 2 — Perfil do usuário (em andamento)

#### Profile (dados pessoais + objetivo) — concluído

- [x] Model `Profile` 1:1 com `User` (`userId` único)
- [x] Migration `add_profile_model` aplicada
- [x] Campos alinhados ao formulário: telefone, cidade, estado, LinkedIn, portfólio, cargo desejado, resumo, modelo de trabalho, disponibilidade
- [x] `GET /api/profile` autenticado (carrega dados do `User` + `Profile`)
- [x] `PUT /api/profile` autenticado com upsert (cria na primeira vez, atualiza depois)
- [x] Validação Zod em `src/lib/validations/profile.ts`
- [x] Mapper banco ↔ formulário em `src/lib/profile-mapper.ts`
- [x] `ProfileForm` carrega perfil ao abrir (`GET`)
- [x] `ProfileForm` salva dados reais (`PUT`) nas seções **Informações Básicas** e **Objetivo Profissional**
- [x] Nome do usuário sincronizado com `User.name` ao salvar

#### Próximas sub-etapas (pendentes)

- [ ] Model e API de `Experience` (experiências profissionais)
- [ ] Model e API de `Education` (formação acadêmica)
- [ ] Model e API de `Skill` (habilidades)
- [ ] Model e API de `Language` (idiomas)
- [ ] Upload e persistência de currículo (arquivo)
- [ ] Geração de currículo personalizado
- [ ] Análise de vagas

## Fluxo atual

```
Cadastro → Login → Perfil (salvar básico + objetivo) → Logout
```

As seções **Formação**, **Experiência**, **Habilidades**, **Idiomas** e **Currículo** existem na interface, mas ainda não são persistidas no banco.

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Servidor de produção |
| `npm run lint` | ESLint |
| `npx prisma migrate dev` | Cria/aplica migrations |
| `npx prisma generate` | Gera o Prisma Client |
