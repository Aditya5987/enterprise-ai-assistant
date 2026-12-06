
from sqlalchemy import (
    Column, Integer, String, Text,Boolean,
    ForeignKey, DateTime, Date
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Project(Base):
    __tablename__ = "projects"

    # Primary information
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    slug = Column(String(220), unique=True, index=True)
    description = Column(Text, nullable=True)
    is_archived = Column(Boolean, default=False)

    # Project classification
    status = Column(String(30), default="Active")
    priority = Column(String(30), default="Medium")
    category = Column(String(100), nullable=True)
    color = Column(String(20), default="#3B82F6")

    # Project timeline
    start_date = Column(Date, nullable=True)
    due_date = Column(Date, nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)

    # Ownership
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # Additional information
    is_archived = Column(String(10), default="false")
    progress_percent = Column(Integer, default=0)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    # Relationships
    owner = relationship("User", back_populates="projects")
    tasks = relationship("Task", back_populates="project")