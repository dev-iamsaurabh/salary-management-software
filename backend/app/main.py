from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.bootstrap import prepare_database, storage_mode
from app.routers.employees import router as employees_router
from app.routers.insights import router as insights_router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    prepare_database()
    yield


app = FastAPI(
    title="ACME Salary Management",
    description="Employee salary records and pay insights for ACME HR.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(employees_router)
app.include_router(insights_router)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "storage": storage_mode()}
