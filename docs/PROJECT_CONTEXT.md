# Contexto do Projeto - Portfolio de Engenharia de Dados

Este documento registra o que foi definido e implementado ate o momento para manter contexto tecnico do projeto.

## Visao Geral

- Projeto: portfolio pessoal para Engenheiro de Dados
- Arquitetura: monorepo com `frontend` (Next.js), `backend` (FastAPI), `nginx` e orquestracao via Docker Compose
- Objetivo de deploy: VPS com Docker + Nginx como reverse proxy
- Design alvo: dark mode, visual moderno/minimalista para perfil de Engenharia de Dados

## Estrutura do Repositorio (Etapa 1)

Estrutura criada:

```text
portfolio/
├── frontend/
│   └── Dockerfile
├── backend/
│   ├── Dockerfile
│   └── requirements.txt
├── nginx/
│   └── nginx.conf
├── docs/
│   └── PROJECT_CONTEXT.md
├── docker-compose.yml
├── .env.example
└── .gitignore
```

## Etapa 1 - Setup de Infra e Containers

### 1) Dockerfile do frontend

Arquivo: `frontend/Dockerfile`

- Base: `node:20-alpine`
- Build em multiplos estagios (`deps`, `builder`, `runner`)
- Instala dependencias com `npm install`
- Executa `npm run build`
- Expoe porta `3000`
- Inicializa com `npm run start`

### 2) Dockerfile do backend

Arquivo: `backend/Dockerfile`

- Base: `python:3.11-slim`
- Instala dependencias por `requirements.txt`
- Variaveis para execucao Python em container:
  - `PYTHONDONTWRITEBYTECODE=1`
  - `PYTHONUNBUFFERED=1`
- Expoe porta `8000`
- Inicializa com Uvicorn em `0.0.0.0:8000`

### 3) Docker Compose

Arquivo: `docker-compose.yml`

Servicos definidos:

- `frontend`
  - Build local em `./frontend`
  - Variavel `NEXT_PUBLIC_API_URL`
  - Porta exposta internamente: `3000`
- `backend`
  - Build local em `./backend`
  - Variaveis `GITHUB_WEBHOOK_SECRET`, `FRONTEND_ORIGIN`, `DATABASE_URL`
  - Volume nomeado `backend_data` para persistencia do SQLite
  - Porta exposta internamente: `8000`
- `nginx`
  - Imagem `nginx:1.27-alpine`
  - Mapeamento de portas `80:80` e `443:443`
  - Montagem de `nginx/nginx.conf`
  - Comentarios preparados para volumes de Certbot/SSL

Recursos de infra:

- Rede interna dedicada: `portfolio_network` (bridge)
- Volume nomeado: `backend_data`
- Politica de reinicio: `unless-stopped`

### 4) Nginx Reverse Proxy

Arquivo: `nginx/nginx.conf`

- `location /api/`:
  - Proxy para `http://backend:8000/`
  - Encaminha headers `Host`, `X-Real-IP`, `X-Forwarded-*`
- `location /`:
  - Proxy para `http://frontend:3000/`
  - Suporte a upgrade de conexao
- Comentarios prontos para habilitacao SSL com Certbot (certificado/chave/opcoes)

### 5) Variaveis de ambiente

Arquivo: `.env.example`

- `NEXT_PUBLIC_API_URL=https://seudominio.com/api`
- `FRONTEND_ORIGIN=https://seudominio.com`
- `GITHUB_WEBHOOK_SECRET=troque-por-um-secret-forte`
- `DATABASE_URL=sqlite:///app/data/portfolio.db`

### 6) Gitignore

Arquivo: `.gitignore`

Ignora:

- `node_modules`, `.next`
- arquivos `.env`
- cache Python e ambientes virtuais
- bancos locais `*.db`, `*.sqlite3`
- logs de gerenciadores de pacote

## Etapa 2 - Backend FastAPI

### Arquivos implementados

- `backend/main.py`
- `backend/database.py`
- `backend/models.py`
- `backend/routes/webhook.py`
- `backend/routes/novidades.py`
- `backend/requirements.txt` (atualizado)

### Dependencias backend atuais

- `fastapi`
- `uvicorn[standard]`
- `aiosqlite`
- `databases`
- `python-dotenv`
- `pydantic`

### Banco de dados e inicializacao

Arquivo: `backend/database.py`

- Conexao via `databases.Database` com `DATABASE_URL`
- Funcao `init_db()`:
  - garante criacao do diretorio do banco
  - cria tabela `commits` se nao existir
- Schema aplicado:

```sql
CREATE TABLE IF NOT EXISTS commits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  repo TEXT NOT NULL,
  message TEXT NOT NULL,
  author TEXT NOT NULL,
  sha TEXT NOT NULL,
  url TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### App FastAPI e ciclo de vida

Arquivo: `backend/main.py`

- Lifespan da aplicacao:
  - `init_db()` no startup
  - `database.connect()` no startup
  - `database.disconnect()` no shutdown
- CORS habilitado com origem configuravel por `FRONTEND_ORIGIN`
- Prefixo de API: `/api`
- Rotas registradas:
  - webhook (`/api/webhook/github`)
  - novidades (`/api/novidades`)
  - health (`/api/health`)

### Endpoint: POST /api/webhook/github

Arquivo: `backend/routes/webhook.py`

Implementado:

- Leitura de payload bruto (`request.body()`)
- Validacao de assinatura `X-Hub-Signature-256` com HMAC SHA-256
  - segredo de `GITHUB_WEBHOOK_SECRET`
  - comparacao segura com `hmac.compare_digest`
- Leitura de commits do payload GitHub (`payload.commits`)
- Insercao de cada commit na tabela `commits`
- Resposta padrao: `{"status":"ok"}`

Campos persistidos por commit:

- `repo`
- `message`
- `author`
- `sha`
- `url`
- `timestamp`

### Endpoint: GET /api/novidades

Arquivo: `backend/routes/novidades.py`

Implementado:

- Query params:
  - `limit` (default 10, min 1, max 100)
  - `offset` (default 0, min 0)
- Ordenacao por `timestamp DESC`
- Retorno no formato:
  - `{ id, repo, message, author, sha, url, timestamp }`

### Endpoint: GET /api/health

Arquivo: `backend/main.py`

- Resposta: `{"status":"healthy"}`

### Validacoes realizadas

- Verificacao de sintaxe Python com `python -m compileall .` no `backend`
- Resultado: sem erros de compilacao

## Politica de Atualizacao de Contexto

Regra definida para este projeto:

- Ao final de cada etapa concluida, este arquivo deve ser atualizado obrigatoriamente
- Cada atualizacao deve registrar:
  - objetivos da etapa
  - arquivos criados e alterados
  - decisoes tecnicas tomadas
  - validacoes executadas (lint/build/testes/comandos)
  - pendencias conhecidas e proxima etapa
- O nivel de detalhe deve ser suficiente para retomar o projeto sem perda de contexto

## Etapa 3 - Frontend Base (Next.js + Tailwind + shadcn)

### Objetivo da etapa

Inicializar a base frontend com App Router, TypeScript strict, design tokens iniciais em dark mode e estrutura de componentes globais (layout, navbar, footer e camada de API).

### Principais decisoes tecnicas

- Framework frontend mantido em `Next.js 15` para aderencia ao escopo do projeto
- Estilizacao com `Tailwind CSS v3` e tema customizado para as cores do design system
- Biblioteca de componentes com `shadcn/ui` (Button, Card, Badge, Input, Textarea, Separator)
- Tipografia com `Geist` e `Geist Mono` via `next/font/google`
- Consumo de API isolado em `lib/api.ts`, sem URL hardcoded

### Dependencias adicionadas/ajustadas (frontend)

- Runtime:
  - `next@15`
  - `framer-motion`
  - `lucide-react`
  - `@next/mdx@15`
  - `next-mdx-remote`
  - `clsx`
  - `tailwind-merge`
  - `class-variance-authority`
- Dev/tooling:
  - `tailwindcss@3`
  - `postcss`
  - `autoprefixer`
  - ajuste de lint para fluxo compativel com Next 15 (`next lint`)

### Arquivos criados na etapa 3

- `frontend/components/Navbar.tsx`
- `frontend/components/Footer.tsx`
- `frontend/lib/api.ts`
- `frontend/components/ui/button.tsx`
- `frontend/components/ui/card.tsx`
- `frontend/components/ui/badge.tsx`
- `frontend/components/ui/input.tsx`
- `frontend/components/ui/textarea.tsx`
- `frontend/components/ui/separator.tsx`
- `frontend/lib/utils.ts`
- `frontend/.eslintrc.json`
- `frontend/tailwind.config.ts` (apos renomeacao de `.js` para `.ts`)

### Arquivos alterados na etapa 3

- `frontend/app/layout.tsx`
- `frontend/app/page.tsx` (placeholder base da home para evolucao na etapa 4)
- `frontend/app/globals.css`
- `frontend/components.json`
- `frontend/package.json`
- `frontend/package-lock.json`
- `frontend/tsconfig.json` (ajuste automatico feito pelo Next lint)

### Resultados funcionais da etapa 3

- Layout global com `Navbar` e `Footer` aplicado em toda aplicacao
- Tema dark base ativo (`#09090B` fundo, `#FAFAFA` texto, etc.)
- Navbar com links de secoes e menu hamburguer no mobile
- Footer com nome/ano e links sociais
- Cliente de API para novidades:
  - `fetchNovidades(limit, offset)` em `lib/api.ts`
  - uso de `NEXT_PUBLIC_API_URL`

### Validacoes executadas na etapa 3

- `npm run lint` executado com sucesso
- Resolvido conflito de configuracao entre scaffold inicial e stack alvo (Next 15)
- Sem erros de lint apos ajustes

## Etapa 4 - Home Page Completa

### Objetivo da etapa

Implementar a pagina principal (`app/page.tsx`) com 5 secoes em ordem, animacoes de entrada, feed de novidades consumindo backend e formulario de contato com envio local via `console.log`.

### Arquitetura e organizacao aplicada

- Pagina implementada como client component para suportar:
  - animacoes Framer Motion
  - estado de loading/erro
  - fetch client-side de novidades
  - tratamento do submit do formulario
- Separacao de responsabilidades adicional:
  - tipos em `frontend/types/novidades.ts`
  - constantes de dominio em `frontend/lib/constants.ts`
  - fetch em `frontend/lib/api.ts`

### Arquivos criados na etapa 4

- `frontend/types/novidades.ts`
- `frontend/lib/constants.ts`

### Arquivos alterados na etapa 4

- `frontend/app/page.tsx`
- `frontend/lib/api.ts` (passou a usar tipo compartilhado)

### Implementacao por secao

1) Hero / Sobre Mim

- Layout em duas colunas no desktop e empilhado no mobile
- Imagem circular (`/foto.jpg`) com `alt`
- Nome, cargo e frase de apresentacao
- Botoes:
  - `Ver Projetos` (accent azul)
  - `Contato` (outline)
- Animacao:
  - foto entra da esquerda
  - texto entra da direita

2) Tecnologias

- Grid responsivo (2 colunas em telas pequenas, 4 em telas grandes)
- Cards com:
  - icone Lucide
  - nome da tecnologia
  - nivel
- Lista inicial implementada: Python, SQL, dbt, Apache Airflow, Spark, BigQuery, Docker, Git
- Animacao stagger com delay de `100ms` por card

3) Projetos em Destaque

- Previa de 3 projetos recentes baseada em constantes locais
- Cada card contem:
  - titulo
  - descricao curta
  - tags (badges)
  - link para `/projetos/[slug]`
- Botao adicional: `Ver todos os projetos` para `/projetos`

4) Novidades (feed de commits)

- Busca em `GET /api/novidades?limit=5` via `fetchNovidades(5, 0)`
- Estados implementados:
  - loading com skeleton (`animate-pulse`)
  - erro com mensagem amigavel
  - sucesso com lista de commits
- Cada item mostra:
  - icone `GitCommit`
  - mensagem
  - repositorio
  - data relativa em pt-BR (`Intl.RelativeTimeFormat`)
- Botao: `Ver todas as novidades` para `/novidades`

5) Contato

- Formulario com campos:
  - Nome
  - Email
  - Mensagem
- Submit com `console.log` e reset do formulario
- Links GitHub e LinkedIn com icones Lucide

### Padrao visual aplicado na etapa 4

- Cards com `border` sutil e `rounded` de 12px
- Hover com troca de borda para accent azul e transicao suave (`duration-300`)
- Animações de entrada padronizadas com Framer Motion:
  - `opacity: 0 -> 1`
  - `y: 20 -> 0`
  - `viewport: { once: true }`

### Validacoes executadas na etapa 4

- `npm run lint` executado com sucesso apos implementacao completa
- Diagnosticos de lint da IDE sem erros

## Etapa 5 - Pagina de Projetos (Lista + Detalhe em MDX)

### Objetivo da etapa

Criar a experiencia completa de projetos com:

- listagem responsiva de todos os projetos
- filtro por tecnologia com pills clicaveis
- pagina de detalhe por `slug`
- renderizacao de conteudo MDX com frontmatter
- exemplos reais iniciais em `content/projetos`

### Decisoes tecnicas da etapa

- Leitura de MDX no servidor para evitar acoplamento no client
- Separacao de responsabilidade:
  - tipos em `frontend/types/projects.ts`
  - acesso a dados MDX em `frontend/lib/projects.ts`
  - UI de filtro client-side em `frontend/components/ProjectsGrid.tsx`
- Parsing e validacao de frontmatter com `gray-matter` + type guard
- Renderizacao de conteudo MDX com `next-mdx-remote/rsc` (`compileMDX`)
- Estilo do corpo do artigo com plugin `@tailwindcss/typography`

### Dependencias adicionadas na etapa 5

- `gray-matter`
- `@tailwindcss/typography`

### Estrutura criada na etapa 5

- `frontend/app/projetos/page.tsx`
- `frontend/app/projetos/[slug]/page.tsx`
- `frontend/components/ProjectsGrid.tsx`
- `frontend/lib/projects.ts`
- `frontend/types/projects.ts`
- `frontend/content/projetos/pipeline-etl-airflow.mdx`
- `frontend/content/projetos/analise-vendas-bigquery.mdx`

### Arquivos alterados na etapa 5

- `frontend/tailwind.config.ts` (plugin typography)

### Implementacao funcional

1) Lista de projetos (`/projetos`)

- Carrega todos os metadados de projetos via `getAllProjectsMeta()`
- Renderiza grid responsivo com cards
- Cada card contem:
  - thumbnail placeholder
  - titulo
  - descricao curta
  - badges de tecnologias
- Hover padrao:
  - borda para accent
  - scale em `1.02`

2) Filtro por tecnologia

- Pills no topo com opcao `Todos` + tecnologias detectadas dinamicamente dos metadados
- Filtro reativo client-side sem recarregar a pagina

3) Detalhe do projeto (`/projetos/[slug]`)

- `generateStaticParams()` para gerar rotas dos slugs existentes
- Sidebar com metadados:
  - tecnologias
  - status
  - periodo
  - link GitHub
- Area principal com renderizacao do MDX
- Botao de navegacao:
  - `Voltar para Projetos`
  - `Ver no GitHub`

4) Conteudo MDX inicial criado

- `pipeline-etl-airflow.mdx`
- `analise-vendas-bigquery.mdx`

Ambos com conteudo demonstrativo completo:

- objetivo
- contexto
- arquitetura
- resultados alcancados com metricas ficticias
- aprendizados

### Frontmatter padrao implementado

```yaml
title: "Nome do Projeto"
descricao: "Breve descricao"
tecnologias: ["Python", "Airflow"]
status: "Concluido"
github: "https://github.com/..."
periodo: "Jan 2024 - Mar 2024"
```

### Validacoes executadas na etapa 5

- `npm run lint` executado sem erros
- diagnosticos de lint da IDE sem erros nos arquivos da etapa
- leitura/validacao de frontmatter com type guard para evitar schema invalido

## Etapa 6 - Pagina de Novidades (Timeline + Load More)

### Objetivo da etapa

Construir uma pagina dedicada de novidades em `app/novidades/page.tsx` com:

- timeline vertical de commits
- consumo de dados via backend (`/api/novidades`)
- paginação incremental por botao (`Carregar mais`)
- estados de loading, erro e vazio

### Decisoes tecnicas da etapa

- Implementacao como client component para controle de estado e interação de `load more`
- Reuso da camada existente de fetch (`fetchNovidades`) para manter separacao de responsabilidades
- Tamanho de lote definido como `PAGE_SIZE = 20` para equilibrar densidade e performance
- Estrategia de continuidade:
  - `hasMore = true` quando retorno do backend vem com 20 itens
  - `hasMore = false` quando retorno vem com menos que 20
- Formatação de data em pt-BR com `Intl.DateTimeFormat`

### Arquivos criados na etapa 6

- `frontend/app/novidades/page.tsx`

### Implementacao funcional da timeline

- Estrutura visual de timeline:
  - linha vertical continua
  - ponto/circulo em cada item
  - card para cada commit
- Conteudo de cada item:
  - data completa formatada em pt-BR
  - badge com nome do repositório
  - mensagem do commit
  - link para o commit no GitHub (`Ver commit`)
- Elementos visuais usados:
  - `GitCommit` para identificação de evento
  - `ExternalLink` no link externo
  - `Card`, `Badge` e `Button` do shadcn/ui

### Estados de UI implementados

- Loading inicial:
  - skeleton cards com `animate-pulse`
- Erro:
  - mensagem amigavel
  - botao `Tentar novamente` para refetch inicial
- Estado vazio:
  - mensagem `Nenhuma atualizacao ainda`
- Sucesso:
  - lista timeline renderizada
  - botao `Carregar mais` enquanto houver pagina seguinte

### Fluxo de carregamento

1. No mount da pagina:
   - executa `fetchNovidades(20, 0)`
2. No clique de `Carregar mais`:
   - executa `fetchNovidades(20, offsetAtual)`
   - concatena novos itens ao estado atual
   - atualiza `offset` e `hasMore`

### Validacoes executadas na etapa 6

- `npm run lint` sem erros apos implementacao
- diagnosticos de lint da IDE sem erros no arquivo da etapa

## Etapa 7 - Documentacao de Setup do GitHub Webhook

### Objetivo da etapa

Documentar de forma operacional a configuracao completa do webhook do GitHub para alimentar o endpoint backend:

- `POST /api/webhook/github`

### Arquivos criados na etapa 7

- `docs/SETUP_WEBHOOK.md`

### Conteudo documentado

1) Geracao do segredo

- instrucoes para gerar `GITHUB_WEBHOOK_SECRET` com OpenSSL ou Python
- orientacao de preenchimento no `.env`

2) Configuracao no GitHub

- caminho exato: `Settings -> Webhooks -> Add webhook`
- campos obrigatorios:
  - payload URL
  - content type `application/json`
  - secret

3) Escopo de eventos

- selecao explicita de somente `Pushes`

4) Validacao de funcionamento

- verificacao em `Recent Deliveries` (status `200`)
- acompanhamento de logs do container backend via `docker compose logs -f backend`

5) Teste de ponta a ponta

- push no repositorio
- conferencia no endpoint `/api/novidades`

6) Troubleshooting

- assinatura invalida (401)
- endpoint/rota incorreta (404)
- indisponibilidade de backend via proxy (502/504)
- commits nao persistidos

### Complemento para desenvolvimento sem VPS

Para facilitar validacao visual antes do deploy, foi criado adicionalmente:

- `docs/SETUP_LOCAL_PREVIEW.md`

Esse guia cobre:

- execucao local com Docker Compose
- execucao local sem Docker (frontend/backend separados)
- variaveis recomendadas para ambiente local
- checklist de verificacao visual

## Etapa 8 - Documentacao de Deploy na VPS

### Objetivo da etapa

Criar documentação operacional completa para deploy em VPS com:

- Docker
- Docker Compose
- Nginx
- SSL (Certbot + Let's Encrypt)

### Arquivos criados na etapa 8

- `docs/SETUP_VPS.md`

### Complemento operacional solicitado pelo usuário

Além da documentação, foi criado o arquivo local:

- `.env`

Com configuração de preview local:

- `NEXT_PUBLIC_API_URL=http://localhost/api`
- `FRONTEND_ORIGIN=http://localhost`
- `GITHUB_WEBHOOK_SECRET=dev-secret-local`
- `DATABASE_URL=sqlite:///app/data/portfolio.db`

### Conteúdo documentado em `SETUP_VPS.md`

1) Requisitos da VPS

- instalação de Docker Engine e Docker Compose plugin
- habilitação do serviço Docker no boot
- passo opcional para uso sem `sudo`

2) Bootstrap do projeto

- clone do repositório
- criação do `.env` a partir de `.env.example`
- preenchimento das variáveis de produção

3) Deploy inicial

- `docker compose up -d --build`
- verificação de status e logs dos serviços

4) SSL com Certbot

- preparação de diretórios `certbot/conf` e `certbot/www`
- ajuste de volumes no `docker-compose.yml`
- configuração de challenge ACME no Nginx
- emissão de certificado com `certbot certonly --webroot`
- configuração de server HTTPS no Nginx
- restart do serviço

5) Renovação automática de certificado

- exemplo de cron para `certbot renew`
- restart do Nginx após renovação

6) Rotina de atualização

- `git pull && docker compose up -d --build`

7) Checklist final de produção

- validação do domínio HTTPS
- validação de health check de API
- validação de webhook e logs

## Testes e Validacoes Complementares (Pos-Etapa 8)

### Objetivo desta rodada

Executar validacoes tecnicas adicionais de qualidade e tentativa de subir ambiente local completo para preview, registrando correcoes aplicadas e bloqueios encontrados.

### Testes executados

1) Frontend lint

- Comando: `npm run lint`
- Resultado: aprovado sem warnings/erros

2) Frontend build de producao

- Comando: `npm run build`
- Primeira execucao: falhou por erro de tipagem/import
- Segunda execucao: aprovado apos correcoes

3) Backend validacao de sintaxe

- Comando: `python -m compileall .`
- Resultado: aprovado, sem erros de compilacao

4) Subida de stack local com Docker Compose

- Comando: `docker compose up -d --build`
- Resultado: bloqueado por daemon Docker inativo

### Erros encontrados e correcoes aplicadas

1) Erro de import de icones (`lucide-react`)

- Sintoma:
  - `Github` e `Linkedin` nao exportados na versao instalada
- Correcoes:
  - substituicao por icones validos (`GitCommit` e `ExternalLink`)
- Arquivos alterados:
  - `frontend/app/page.tsx`
  - `frontend/app/projetos/[slug]/page.tsx`

2) Incompatibilidade da API de botao (`asChild`)

- Sintoma:
  - `Property 'asChild' does not exist on type ButtonProps`
- Causa:
  - variante de `Button` gerada via `@base-ui/react/button` sem suporte a `asChild` no tipo atual
- Correcoes:
  - substituicao de `Button asChild` por:
    - links/anchors com `buttonVariants(...)`
  - preservacao visual dos estilos de botao
- Arquivos alterados:
  - `frontend/app/page.tsx`
  - `frontend/app/projetos/[slug]/page.tsx`

### Evidencias de validacao final (apos correcoes)

- `npm run lint` no frontend: sucesso
- `npm run build` no frontend: sucesso com geracao de paginas:
  - `/`
  - `/novidades`
  - `/projetos`
  - `/projetos/[slug]`
- `python -m compileall .` no backend: sucesso

### Bloqueio operacional atual

- Docker daemon indisponivel no Windows:
  - erro ao acessar `npipe:////./pipe/dockerDesktopLinuxEngine`
- Impacto:
  - nao foi possivel concluir o preview via containers neste momento
- Acao recomendada para retomar:
  1. iniciar Docker Desktop
  2. executar novamente `docker compose up -d --build` na raiz `portfolio/`

## Ciclo de Melhorias de UX/Navegacao (Pos-MVP)

### Objetivo do ciclo

Aplicar melhorias incrementais na experiencia de navegacao da home e navbar, com validacao tecnica ao fim de cada task.

## Melhoria 1 - Scroll offset da Navbar nas ancoras da Home

### Problema tratado

Ao navegar por links de ancora, o topo das secoes ficava parcialmente coberto pela navbar fixa.

### Implementacao realizada

1) Tailwind config

- Arquivo: `frontend/tailwind.config.ts`
- Adicionado em `theme.extend`:
  - `scrollMargin: { nav: "80px" }`

2) Offset por secao da home

- Arquivo: `frontend/app/page.tsx`
- Classe `scroll-mt-20` aplicada nas secoes alvo:
  - `#sobre`
  - `#tecnologias`
  - `#projetos`
  - `#novidades`
  - `#contato`

3) Scroll suave global

- Arquivo: `frontend/app/globals.css`
- Adicionado:
  - `html { scroll-behavior: smooth; }`

### Validacoes executadas (Melhoria 1)

- `npm run lint` no frontend: sucesso
- `npm run build` no frontend: sucesso

## Melhoria 2 - Navbar funcional em qualquer rota

### Problema tratado

Os links de ancora da navbar tinham comportamento inconsistente fora da home (por exemplo em `/projetos`).

### Implementacao realizada

1) Refatoracao da navbar para comportamento contextual

- Arquivo: `frontend/components/Navbar.tsx`
- Adicoes principais:
  - `usePathname()` e `useRouter()` (`next/navigation`)
  - `handleNavClick(event, href)` com duas regras:
    - se `href` nao for `/#...`: deixa navegacao normal
    - se estiver na home (`pathname === "/"`): faz `scrollIntoView({ behavior: "smooth" })`
    - se estiver em outra rota: faz `router.push("/#secao")`
- Atualizacao dos links:
  - `Sobre`, `Novidades`, `Tecnologias`, `Contato` -> `/#...`
  - `Projetos` -> `/projetos`
- Ajuste no menu mobile:
  - fecha menu apos clique em links nao-ancora
  - fecha tambem quando scroll local ocorre na home

2) Scroll por hash apos hidratação na home

- Arquivo: `frontend/app/page.tsx`
- Adicionado `useEffect` no mount:
  - le `window.location.hash`
  - aplica `scrollIntoView({ behavior: "smooth" })` com pequeno `setTimeout`

### Validacoes executadas (Melhoria 2)

- `npm run lint` no frontend: sucesso
- `npm run build` no frontend: sucesso

## Estado Atual e Proximos Passos

### Concluido

- Etapa 1: setup de repositorio e infraestrutura base em containers
- Etapa 2: backend FastAPI funcional com persistencia SQLite e webhook GitHub autenticado
- Etapa 3: base frontend concluida com tema, layout global e camada de API
- Etapa 4: home page concluida com secoes, animacoes, feed de novidades e contato
- Etapa 5: modulo de projetos concluido com listagem, filtro e detalhe em MDX
- Etapa 6: pagina de novidades concluida com timeline, load more e tratamento de estados
- Etapa 7: documentacao de webhook criada e guia de preview local disponibilizado
- Etapa 8: documentacao de deploy VPS concluida + .env local configurado
- Testes complementares: lint/build/compile concluídos e correcoes aplicadas; compose pendente por daemon Docker inativo
- Melhoria 1 concluida: offset e smooth scroll das ancoras da home
- Melhoria 2 concluida: navbar cross-page com hash navigation consistente

### Proxima etapa prevista

- Projeto concluido conforme escopo das 8 etapas iniciais
- Proximo passo recomendado: iniciar Docker Desktop e repetir `docker compose up -d --build` para validar preview local completo
- Proxima melhoria pendente no ciclo atual: Melhoria 3 (reordenacao de secoes da home)
