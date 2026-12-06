
from sqlalchemy import (
    Column, Integer, String, Text, Boolean,
    ForeignKey, DateTime, Date, JSON, Float
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Task(Base):
    __tablename__ = "tasks"

    # Primary information
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(250), nullable=False)
    description = Column(Text, nullable=True)

    # Task classification
    status = Column(String(30), default="Pending")
    priority = Column(String(30), default="Medium")
    category = Column(String(100), nullable=True)
    tags = Column(JSON, nullable=True)

    # Task assignment
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    assignee_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # Timeline
    start_date = Column(Date, nullable=True)
    due_date = Column(Date, nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)

    # Progress tracking
    progress_percent = Column(Integer, default=0)
    estimated_hours = Column(Float, nullable=True)
    actual_hours = Column(Float, nullable=True)

    # AI-generated information
    ai_generated = Column(Boolean, default=False)
    ai_summary = Column(Text, nullable=True)
    ai_priority_reason = Column(Text, nullable=True)
    ai_estimated_hours = Column(Float, nullable=True)

    # Additional information
    is_archived = Column(Boolean, default=False)
    position = Column(Integer, default=0)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    # Relationships
    project = relationship("Project", back_populates="tasks")

    assignee = relationship(
        "User",
        back_populates="assigned_tasks",
        foreign_keys=[assignee_id]
    )

    creator = relationship(
        "User",
        back_populates="created_tasks",
        foreign_keys=[created_by_id]
    )