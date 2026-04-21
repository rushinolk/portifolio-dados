from pydantic import BaseModel


class CommitOut(BaseModel):
    id: int
    repo: str
    message: str
    author: str
    sha: str
    url: str
    timestamp: str


class WebhookResponse(BaseModel):
    status: str
