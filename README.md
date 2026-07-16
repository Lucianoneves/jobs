# Jobs — Cadastro de Perfil Profissional

Aplicação full-stack para cadastro de perfil profissional, com autenticação de usuários e formulário multi-seção. O objetivo é servir de base para gerar currículos personalizados e analisar vagas.

## Stack

| Camada | Tecnologia |
|--------|------------|
| Framework | Next.js 16 (App Router) |
| UI | React 19 + Tailwind CSS 4 |
| Banco | PostgreSQL |
| ORM | Prisma 7 (`@prisma/adapter-pg` + `pg`) |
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

> **Importante:** após `prisma migrate` ou `prisma generate`, reinicie o `npm run dev` para evitar erros 500 por Prisma Client desatualizado em memória.

## Rotas

### Páginas

| Rota | Acesso | Descrição |
|------|--------|-----------|
| `/` | Protegida | Formulário de perfil (dados carregados no servidor) |
| `/entrar` | Pública | Login |
| `/cadastro` | Pública | Registro de conta |

### API

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/auth/register` | Cria conta (sem login automático) |
| `POST` | `/api/auth/login` | Autentica e define cookie JWT |
| `POST` | `/api/auth/logout` | Remove sessão |
| `GET` | `/api/profile` | Carrega perfil do usuário logado |
| `PUT` | `/api/profile` | Salva/atualiza perfil e listas (upsert) |
| `POST` | `/api/profile/resume` | Envia/substitui arquivo de currículo (multipart) |
| `GET` | `/api/profile/resume` | Baixa o arquivo enviado |
| `DELETE` | `/api/profile/resume` | Remove o arquivo enviado |
| `GET` | `/api/profile/curriculum` | Gera HTML do currículo a partir do perfil salvo |

## Estrutura do projeto

```
src/
├── app/
│   ├── api/
│   │   ├── auth/           # register, login, logout
│   │   └── profile/        # profile, resume, curriculum
│   ├── cadastro/
│   ├── entrar/
│   └── page.tsx            # home protegida
├── components/
│   ├── auth/
│   ├── profile/
│   │   └── sections/       # seções do formulário
│   └── ui/
├── hooks/
│   └── useAuthSubmit.ts
├── lib/
│   ├── auth-cookies.ts
│   ├── auth-request.ts     # auth nas rotas de API
│   ├── curriculum.ts       # HTML do currículo gerado
│   ├── jwt.ts
│   ├── prisma.ts
│   ├── profile-mapper.ts   # banco ↔ formulário
│   ├── profile-query.ts    # leitura do perfil autenticado
│   ├── resume-constants.ts
│   ├── resume-storage.ts
│   └── validations/
├── types/
│   └── profile.ts
└── middleware.ts           # gate da rota /
tests/                      # suíte Vitest (espelha áreas do src)
├── api/                    # rotas de autenticação e perfil
└── lib/                    # validações, jwt, mapper, currículo
prisma/
├── schema.prisma
└── migrations/
uploads/                    # arquivos enviados (gitignored)
```

## Modelo de dados

```
User (1) ────── (1) Profile
                   │
                   ├── (N) Experience
                   ├── (N) Education
                   ├── (N) Skill
                   └── (N) Language
```

| Model | Descrição |
|-------|-----------|
| **User** | Conta (`name`, `email`, `password`) |
| **Profile** | Dados pessoais, objetivo e metadados do arquivo enviado (1:1 com `User`) |
| **Experience** | Experiências profissionais |
| **Education** | Formação acadêmica |
| **Skill** | Habilidades |
| **Language** | Idiomas |

**Profile:** `phone`, `birthDate`, `city`, `state`, `linkedin`, `portfolio`, `desiredRole`, `summary`, `workModel`, `availability`, `resumeFileName`, `resumeMimeType`, `resumeSize`, `resumePath`, `resumeUploadedAt`.

**Regras de persistência:**
- Datas de experiência/formação: `AAAA-MM` (campo `month` do formulário)
- Linhas vazias do formulário são ignoradas no save
- Listas no `PUT`: replace (`deleteMany` + `create`)
- Arquivos enviados: `uploads/resumes/{userId}/` (fora de `public/`, download autenticado)

## Autenticação e sessão

- JWT no cookie `token` (`httpOnly`, `sameSite=lax`, 7 dias)
- Middleware protege `/` (presença do cookie)
- `page.tsx` valida o JWT e carrega o perfil **no servidor** (`getAuthenticatedUserProfile`)
- `ProfileForm` recebe `initialData` + `key={userId}` para isolar usuários
- Login/logout usam `window.location.assign` (reload completo, sem cache entre sessões)
- Rotas de perfil com `force-dynamic` e `Cache-Control: no-store`

## Recursos do perfil

| Recurso | Rota | Quando usar |
|---------|------|-------------|
| Salvar perfil | `PUT /api/profile` | Botão **Salvar perfil** (dados + listas) |
| Upload de arquivo | `POST /api/profile/resume` | Seção **Currículo** (PDF/DOC/DOCX, máx. 5MB) |
| Gerar currículo | `GET /api/profile/curriculum` | Botão **Gerar currículo** (HTML → imprimir/PDF) |

**Gerar currículo** usa apenas dados **já salvos** no banco.  
**Upload** e **geração** são independentes e não substituem um ao outro.

## Checklist de etapas

### Etapa 1 — Autenticação ✅

- [x] Model `User` + migration
- [x] `POST /api/auth/register`, `login`, `logout`
- [x] Senha com bcrypt + JWT em cookie `httpOnly`
- [x] Validação Zod
- [x] Páginas `/entrar` e `/cadastro`
- [x] Middleware + verificação JWT na home

### Etapa 2 — Perfil do usuário ✅

#### Profile (dados pessoais + objetivo)

- [x] Model `Profile` 1:1 com `User`
- [x] `GET` / `PUT /api/profile`
- [x] Validação Zod + mapper
- [x] Carregamento no servidor + save no client
- [x] `User.name` sincronizado ao salvar

#### Experience, Education, Skill, Language

- [x] Models 1:N no `Profile`
- [x] Enums alinhados ao formulário
- [x] Listas no `GET` / `PUT` do perfil
- [x] Filtro de linhas vazias antes do save

#### Upload de currículo

- [x] Metadados no `Profile` + arquivo em disco
- [x] `POST` / `GET` / `DELETE /api/profile/resume`
- [x] `ResumeUploadSection` (upload imediato, rota própria)

#### Geração de currículo

- [x] `src/lib/curriculum.ts` (builder HTML)
- [x] `GET /api/profile/curriculum` autenticado
- [x] Botão **Gerar currículo** no `ProfileForm`

#### Sessão por usuário

- [x] Perfil carregado no servidor por `userId`
- [x] E-mail da sessão somente leitura no formulário
- [x] Sem cache entre logins de usuários diferentes

### Etapa 3 — Análise de vagas (pendente)

- [ ] Model e API para vagas
- [ ] Comparação perfil × requisitos da vaga
- [ ] UI de análise

## Fluxo atual

```
Cadastro → Login → Perfil (salvar) → Upload (opcional) → Gerar currículo → Logout
```

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Servidor de produção |
| `npm run lint` | ESLint |
| `npm test` | Roda a suíte de testes (Vitest) |
| `npm run test:watch` | Vitest em modo watch |
| `npx prisma migrate dev` | Cria/aplica migrations |
| `npx prisma generate` | Gera o Prisma Client |

## Migrations aplicadas

| Migration | Conteúdo |
|-----------|----------|
| `add_user_model` | Tabela `User` |
| `add_profile_model` | Tabela `Profile` + enum `WorkModel` |
| `add_profile_relations` | `Experience`, `Education`, `Skill`, `Language` |
| `add_profile_resume` | Campos de metadados do arquivo no `Profile` |
