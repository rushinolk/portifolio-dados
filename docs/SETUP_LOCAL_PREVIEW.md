# Visualizar o Projeto Localmente (Sem VPS)

Este guia permite rodar e testar o projeto na sua máquina.

## Opcao A (recomendada): Docker Compose

Na raiz `portfolio/`:

1. Crie o `.env` a partir do exemplo:

```bash
cp .env.example .env
```

2. Ajuste variáveis para ambiente local:

```env
NEXT_PUBLIC_API_URL=http://localhost/api
FRONTEND_ORIGIN=http://localhost
GITHUB_WEBHOOK_SECRET=dev-secret-local
DATABASE_URL=sqlite:///app/data/portfolio.db
```

3. Suba os containers:

```bash
docker compose up -d --build
```

4. Abra no navegador:

- Frontend (via Nginx): `http://localhost`
- Health backend: `http://localhost/api/health`
- Feed backend: `http://localhost/api/novidades?limit=5&offset=0`

5. Ver logs quando precisar:

```bash
docker compose logs -f frontend
docker compose logs -f backend
docker compose logs -f nginx
```

6. Parar ambiente:

```bash
docker compose down
```

## Opcao B: Desenvolvimento separado (sem Docker)

### Backend

No diretório `backend/`:

```bash
python -m venv .venv
. .venv/bin/activate  # Linux/Mac
# .venv\Scripts\Activate.ps1  # PowerShell
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

No diretório `frontend/`:

```bash
npm install
```

Crie `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

Inicie:

```bash
npm run dev
```

Abra:

- Frontend: `http://localhost:3000`
- Backend health: `http://localhost:8000/api/health`

## Checklist de verificação visual

- Home renderizando com seções: Sobre, Tecnologias, Projetos, Novidades, Contato
- Página `http://localhost/projetos` com filtro por tecnologia
- Página `http://localhost/novidades` com timeline e botão `Carregar mais`
- Sem erros no console do navegador
