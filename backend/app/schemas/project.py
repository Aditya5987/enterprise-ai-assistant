from pydantic import BaseModel, ConfigDict
from datetime import datetime, date
from typing import Optional


class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None
    status: str = "active"
    priority: str = "medium"
    category: Optional[str] = None
    color: Optional[str] = None
    start_date: Optional[date] = None
    due_date: Optional[date] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    category: Optional[str] = None
    color: Optional[str] = None
    start_date: Optional[date] = None
    due_date: Optional[date] = None


class ProjectResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    status: str
    priority: str
    owner_id: int
    is_archived: bool
    progress_percent: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)