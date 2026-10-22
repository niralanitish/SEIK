from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.app.core.config import settings, REPORTS_DIR
from backend.app.core.database import Base, engine
from backend.app.api.endpoints import router as api_router

@asynccontextmanager
async def lifespan(_: FastAPI):
    # Creates only missing tables; existing tables and data are left untouched.
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="Backend API for Smart Vehicle Emission Inspection Kit (SEIK)",
    lifespan=lifespan,
)

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve PDF report files statically
app.mount("/reports", StaticFiles(directory=str(REPORTS_DIR)), name="reports")

# Include API endpoints
app.include_router(api_router, prefix="/api")


@app.get("/")
def root():
    return {
        "app": settings.APP_NAME,
        "status": "online",
        "demo_mode": settings.DEMO_MODE,
        "report_version": settings.REPORT_VERSION,
        "docs_url": "/docs"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
