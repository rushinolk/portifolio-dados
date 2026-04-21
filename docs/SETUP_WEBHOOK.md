# Setup do GitHub Webhook

Este guia configura o envio de eventos de `push` do GitHub para o endpoint:

- `https://seudominio.com/api/webhook/github`

## 1) Gerar o `GITHUB_WEBHOOK_SECRET`

Use um segredo forte e aleatório. Exemplo com OpenSSL:

```bash
openssl rand -hex 32
```

Exemplo com Python:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Copie o valor e configure no arquivo `.env` do projeto:

```env
GITHUB_WEBHOOK_SECRET=cole_seu_secret_aqui
```

## 2) Configurar no GitHub

No repositório que enviará os eventos:

1. Acesse `Settings`
2. Clique em `Webhooks`
3. Clique em `Add webhook`

Preencha:

- **Payload URL**: `https://seudominio.com/api/webhook/github`
- **Content type**: `application/json`
- **Secret**: o mesmo valor de `GITHUB_WEBHOOK_SECRET`
- **SSL verification**: manter habilitado

## 3) Selecionar eventos corretos

Na seção de eventos:

- Escolha **"Let me select individual events"**
- Marque somente **"Pushes"**
- Salve o webhook

## 4) Validar recebimento de eventos

### Pela interface do GitHub

1. Abra o webhook criado
2. Entre em `Recent Deliveries`
3. Verifique se o status está `200`
4. Em caso de erro, abra o delivery para ver request/response

### Pelos logs do container FastAPI

No servidor (ou local com Docker), rode:

```bash
docker compose logs -f backend
```

Quando um push chegar, você deve ver requisição `POST /api/webhook/github` sem erro.

## 5) Teste de ponta a ponta

1. Faça um commit e push no repositório configurado
2. Confirme delivery `200` no GitHub
3. Consulte as novidades no backend:

```bash
curl "https://seudominio.com/api/novidades?limit=5&offset=0"
```

Se o webhook estiver correto, o commit recém-enviado aparecerá na lista.

## Troubleshooting rápido

- **401 Invalid webhook signature**:
  - o secret do GitHub e o `GITHUB_WEBHOOK_SECRET` do `.env` não coincidem
- **404 no endpoint**:
  - URL incorreta ou rota `/api/webhook/github` não está acessível no Nginx
- **502/504 no proxy**:
  - backend indisponível no container `backend`
- **Sem novos commits em `/api/novidades`**:
  - verifique logs do backend e se o evento selecionado foi apenas `Pushes`
