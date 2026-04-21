from fastapi import APIRouter, Query

from database import database
from models import CommitOut

router = APIRouter()


@router.get("/novidades", response_model=list[CommitOut])
async def get_novidades(
    limit: int = Query(default=10, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
) -> list[CommitOut]:
    query = """
    SELECT id, repo, message, author, sha, url, timestamp
    FROM commits
    ORDER BY timestamp DESC
    LIMIT :limit
    OFFSET :offset
    """
    rows = await database.fetch_all(query=query, values={"limit": limit, "offset": offset})
    return [CommitOut(**dict(row)) for row in rows]
