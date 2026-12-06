
from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.project import Project
from app.models.task import Task

from app.schemas.dashboard import DashboardSummary

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Count projects owned by the logged-in user
    total_projects = db.query(Project).filter(
        Project.owner_id == current_user.id
    ).count()

    # Fetch tasks belonging to the user's projects
    task_query = db.query(Task).join(Project).filter(
        Project.owner_id == current_user.id
    )

    total_tasks = task_query.count()

    completed_tasks = task_query.filter(
        Task.status == "completed"
    ).count()

    in_progress_tasks = task_query.filter(
        Task.status == "in_progress"
    ).count()

    pending_tasks = task_query.filter(
        Task.status == "todo"
    ).count()

    overdue_tasks = task_query.filter(
        Task.due_date < date.today(),
        Task.status != "completed"
    ).count()

    completion_rate = (
        round((completed_tasks / total_tasks) * 100, 2)
        if total_tasks > 0 else 0.0
    )

    return DashboardSummary(
        total_projects=total_projects,
        total_tasks=total_tasks,
        completed_tasks=completed_tasks,
        pending_tasks=pending_tasks,
        in_progress_tasks=in_progress_tasks,
        overdue_tasks=overdue_tasks,
        completion_rate=completion_rate
    )