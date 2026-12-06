
from fastapi import Depends, FastAPI
from sqlalchemy.orm import Session
from sqlalchemy import text

from fastapi.middleware.cors import CORSMiddleware
from app.api.users import router as users_router
from app.api.auth import router as auth_router
from app.api.projects import router as projects_router
from app.api.tasks import router as tasks_router
from app.api.dashboard import router as dashboard_router
from app.api.ai import router as ai_router

from app.core.database import engine, Base, get_db
from app import models



app = FastAPI(
    title="Smart Task Manager API",
    description="AI-powered task management platform",
    version="1.0.0"
)



# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



app.include_router(users_router)
app.include_router(auth_router)
app.include_router(projects_router)
app.include_router(tasks_router)
app.include_router(dashboard_router)
app.include_router(ai_router)





# Create database tables during application startup
@app.on_event("startup")
def create_database_tables():
    Base.metadata.create_all(bind=engine)


# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "Smart Task Manager API is running"
    }


# Health check
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "backend"
    }


# Database health check
@app.get("/db-health")
def database_health(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))

        return {
            "status": "connected",
            "database": "PostgreSQL",
            "message": "Database connection successful"
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }
