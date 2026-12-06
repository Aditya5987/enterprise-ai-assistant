

# from pydantic import BaseModel, Field

from datetime import date
from pydantic import BaseModel, Field


class TaskBreakdownRequest(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str = Field(min_length=5)
    project_id: int | None = None


class GeneratedSubtask(BaseModel):
    title: str
    description: str
    priority: str
    estimated_hours: float


class TaskBreakdownResponse(BaseModel):
    original_task: str
    subtasks: list[GeneratedSubtask]
    provider: str
    

class PriorityRecommendationRequest(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str = ""
    project_id: int | None = None
    due_date: date | None = None
    estimated_hours: float | None = None


class PriorityRecommendationResponse(BaseModel):
    recommended_priority: str
    reason: str
    suggested_action: str
    provider: str
