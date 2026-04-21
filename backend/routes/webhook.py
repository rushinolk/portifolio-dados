import hashlib
import hmac
import os
from typing import Any

from fastapi import APIRouter, Header, HTTPException, Request, status

from database import database
from models import WebhookResponse

router = APIRouter()


def _verify_github_signature(payload: bytes, signature_header: str | None) -> None:
    secret = os.getenv("GITHUB_WEBHOOK_SECRET", "")
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Webhook secret is not configured.",
        )

    if not signature_header:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing X-Hub-Signature-256 header.",
        )

    digest = hmac.new(secret.encode("utf-8"), payload, hashlib.sha256).hexdigest()
    expected_signature = f"sha256={digest}"

    if not hmac.compare_digest(expected_signature, signature_header):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid webhook signature.",
        )


@router.post("/webhook/github", response_model=WebhookResponse)
async def github_webhook(
    request: Request,
    x_hub_signature_256: str | None = Header(default=None),
) -> WebhookResponse:
    payload_bytes = await request.body()
    _verify_github_signature(payload_bytes, x_hub_signature_256)

    payload = await request.json()
    repo_name = payload.get("repository", {}).get("full_name", "unknown")
    commits: list[dict[str, Any]] = payload.get("commits", [])

    insert_query = """
    INSERT INTO commits (repo, message, author, sha, url, timestamp)
    VALUES (:repo, :message, :author, :sha, :url, :timestamp)
    """

    for commit in commits:
        await database.execute(
            query=insert_query,
            values={
                "repo": repo_name,
                "message": commit.get("message", ""),
                "author": commit.get("author", {}).get("name", "unknown"),
                "sha": commit.get("id", ""),
                "url": commit.get("url", ""),
                "timestamp": commit.get("timestamp", ""),
            },
        )

    return WebhookResponse(status="ok")
