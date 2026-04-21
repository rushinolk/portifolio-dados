import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import database, init_db
from routes.novidades import router as novidades_router
from routes.webhook import router as webhook_router

frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")


@asynccontextmanager
async def lifespan(_: FastAPI):
    await init_db()
    await database.connect()
    try:
        yield
    finally:
        await database.disconnect()


app = FastAPI(title="Portfolio Backend API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(webhook_router, prefix="/api", tags=["webhook"])
app.include_router(novidades_router, prefix="/api", tags=["novidades"])


@app.get("/api/health")
async def health_check() -> dict[str, str]:
    return {"status": "healthy"}
