

from fastapi import APIRouter, Depends, HTTPException

from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.project import Project

from app.schemas.ai import (
    TaskBreakdownRequest,
    TaskBreakdownResponse,
)

from app.services.ai_provider import generate_subtasks


router = APIRouter(prefix="/ai", tags=["AI"])


@router.post(
    "/tasks/generate-subtasks",
    response_model=TaskBreakdownResponse,
)
def generate_task_subtasks(
    request: TaskBreakdownRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    # Validate project ownership if project_id is provided
    if request.project_id is not None:
        project = db.query(Project).filter(
            Project.id == request.project_id,
            Project.owner_id == current_user.id,
        ).first()

        if not project:
            raise HTTPException(
                status_code=404,
                detail="Project not found",
            )

    # Generate subtasks using the AI provider
    subtasks = generate_subtasks(
        title=request.title,
        description=request.description,
    )

    return {
        "original_task": request.title,
        "subtasks": subtasks,
        "provider": "mock",
    }
