# Setup de Deploy na VPS

Guia para publicar o projeto `portfolio` em VPS com Docker, Docker Compose, Nginx e SSL via Let's Encrypt.

## 1) Requisitos da VPS

Instale Docker e Docker Compose plugin:

```bash
sudo apt update
sudo apt install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable docker
sudo systemctl start docker
```

Opcional (evitar `sudo` no dia a dia):

```bash
sudo usermod -aG docker $USER
# faça logout/login para aplicar
```

## 2) Clonar o repositório

```bash
git clone <URL_DO_REPOSITORIO> portfolio
cd portfolio
```

## 3) Criar e preencher variáveis de ambiente

```bash
cp .env.example .env
```

Edite `.env` com valores reais de produção:

```env
NEXT_PUBLIC_API_URL=https://seudominio.com/api
FRONTEND_ORIGIN=https://seudominio.com
GITHUB_WEBHOOK_SECRET=<SECRET_FORTE>
DATABASE_URL=sqlite:///app/data/portfolio.db
```

## 4) Subir aplicação com Docker Compose

```bash
docker compose up -d --build
```

Valide serviços:

```bash
docker compose ps
docker compose logs -f nginx
docker compose logs -f backend
docker compose logs -f frontend
```

Teste inicial:

- `http://SEU_IP_OU_DOMINIO/`
- `http://SEU_IP_OU_DOMINIO/api/health`

## 5) Configurar SSL com Certbot + Let's Encrypt

> Pré-requisito: DNS do domínio apontando para o IP da VPS.

### 5.1 Preparar diretórios do Certbot

Na raiz do projeto:

```bash
mkdir -p certbot/conf certbot/www
```

### 5.2 Habilitar volumes do Certbot no `docker-compose.yml`

No serviço `nginx`, descomente/adicione:

```yaml
volumes:
  - ./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro
  - ./certbot/conf:/etc/letsencrypt
  - ./certbot/www:/var/www/certbot
```

Suba novamente o nginx:

```bash
docker compose up -d nginx
```

### 5.3 Ajustar `nginx/nginx.conf` para challenge HTTP

No bloco `server` da porta 80, adicione:

```nginx
location /.well-known/acme-challenge/ {
    root /var/www/certbot;
}
```

Recarregue:

```bash
docker compose restart nginx
```

### 5.4 Emitir certificado

Instale Certbot na VPS:

```bash
sudo apt install -y certbot
```

Emita certificado com webroot:

```bash
sudo certbot certonly --webroot \
  -w ./certbot/www \
  -d seudominio.com \
  -d www.seudominio.com \
  --email seu-email@dominio.com \
  --agree-tos \
  --no-eff-email
```

### 5.5 Atualizar Nginx para HTTPS

Configure `nginx/nginx.conf` com:

- server 80 redirecionando para HTTPS
- server 443 com:
  - `ssl_certificate /etc/letsencrypt/live/seudominio.com/fullchain.pem;`
  - `ssl_certificate_key /etc/letsencrypt/live/seudominio.com/privkey.pem;`

Depois:

```bash
docker compose restart nginx
```

### 5.6 Renovação automática

Crie cron job:

```bash
sudo crontab -e
```

Adicione:

```cron
0 3 * * * certbot renew --quiet && cd /caminho/portfolio && docker compose restart nginx
```

## 6) Atualizar o site após mudanças

No diretório do projeto:

```bash
git pull
docker compose up -d --build
```

## Checklist final de produção

- `https://seudominio.com` acessível
- `https://seudominio.com/api/health` retornando `{"status":"healthy"}`
- Webhook configurado e entregas `200` no GitHub
- Logs sem erros críticos em `nginx`, `backend` e `frontend`
