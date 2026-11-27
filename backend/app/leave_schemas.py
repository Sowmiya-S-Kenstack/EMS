
from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class LeaveRequestCreate(BaseModel):
    leave_type: str = Field(
        min_length=1,
        max_length=30
    )

    start_date: date
    end_date: date

    reason: str = Field(
        min_length=5,
        max_length=1000
    )


class LeaveReviewRequest(BaseModel):
    status: str

    admin_comment: Optional[str] = Field(
        default=None,
        max_length=1000
    )


class LeaveRequestResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    leave_id: int
    employee_id: int
    leave_type: str
    start_date: date
    end_date: date
    total_days: int
    reason: str
    status: str
    admin_comment: Optional[str]
    applied_at: Optional[datetime]
    reviewed_at: Optional[datetime]
