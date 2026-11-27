
from datetime import date, datetime, timezone

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)
from sqlalchemy.orm import Session
from sqlalchemy import func

from .database import get_db
from .models import User, Employee
from .leave_models import LeaveRequest
from .leave_schemas import (
    LeaveRequestCreate,
    LeaveReviewRequest,
)
from .security import get_current_user, get_admin_user


router = APIRouter(
    prefix="/api/leaves",
    tags=["Leave Management"]
)


# Find employee linked to logged-in user
def get_linked_employee(
    current_user: User,
    db: Session
):
    employee = db.query(Employee).filter(
        func.lower(Employee.email)
        == current_user.email.lower(),
        Employee.is_deleted.is_(False)
    ).first()

    if not employee:
        raise HTTPException(
            status_code=404,
            detail="Employee profile not found. Contact Admin."
        )

    return employee


# EMPLOYEE: APPLY FOR LEAVE
@router.post("/my")
def apply_leave(
    leave_data: LeaveRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    employee = get_linked_employee(current_user, db)

    allowed_types = [
        "Casual Leave",
        "Sick Leave",
        "Earned Leave",
        "Unpaid Leave"
    ]

    if leave_data.leave_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Invalid leave type."
        )

    if leave_data.start_date < date.today():
        raise HTTPException(
            status_code=400,
            detail="Leave cannot be applied for a past date."
        )

    if leave_data.end_date < leave_data.start_date:
        raise HTTPException(
            status_code=400,
            detail="End date must be after start date."
        )

    total_days = (
        leave_data.end_date - leave_data.start_date
    ).days + 1

    # Check overlapping Pending or Approved requests
    overlapping = db.query(LeaveRequest).filter(
        LeaveRequest.employee_id == employee.employee_id,
        LeaveRequest.status.in_(["Pending", "Approved"]),
        LeaveRequest.start_date <= leave_data.end_date,
        LeaveRequest.end_date >= leave_data.start_date
    ).first()

    if overlapping:
        raise HTTPException(
            status_code=400,
            detail="You already have a leave request for these dates."
        )

    new_leave = LeaveRequest(
        employee_id=employee.employee_id,
        leave_type=leave_data.leave_type,
        start_date=leave_data.start_date,
        end_date=leave_data.end_date,
        total_days=total_days,
        reason=leave_data.reason.strip(),
        status="Pending"
    )

    db.add(new_leave)
    db.commit()
    db.refresh(new_leave)

    return {
        "message": "Leave request submitted successfully.",
        "leave": new_leave
    }


# EMPLOYEE: VIEW OWN LEAVE REQUESTS
@router.get("/my")
def get_my_leaves(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    employee = get_linked_employee(current_user, db)

    records = (
        db.query(LeaveRequest)
        .filter(
            LeaveRequest.employee_id == employee.employee_id
        )
        .order_by(LeaveRequest.applied_at.desc())
        .all()
    )

    return records


# EMPLOYEE: CANCEL PENDING REQUEST
@router.patch("/my/{leave_id}/cancel")
def cancel_my_leave(
    leave_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    employee = get_linked_employee(current_user, db)

    leave = db.query(LeaveRequest).filter(
        LeaveRequest.leave_id == leave_id,
        LeaveRequest.employee_id == employee.employee_id
    ).first()

    if not leave:
        raise HTTPException(
            status_code=404,
            detail="Leave request not found."
        )

    if leave.status != "Pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending requests can be cancelled."
        )

    leave.status = "Cancelled"

    db.commit()
    db.refresh(leave)

    return {
        "message": "Leave request cancelled successfully."
    }


# ADMIN: VIEW ALL LEAVE REQUESTS
@router.get("/admin")
def get_all_leaves(
    status: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    query = (
        db.query(LeaveRequest, Employee)
        .join(
            Employee,
            LeaveRequest.employee_id == Employee.employee_id
        )
        .filter(Employee.is_deleted.is_(False))
    )

    if status:
        query = query.filter(
            LeaveRequest.status == status
        )

    records = query.order_by(
        LeaveRequest.applied_at.desc()
    ).all()

    return [
        {
            "leave_id": leave.leave_id,
            "employee_id": employee.employee_id,
            "employee_name": employee.employee_name,
            "department": employee.department,
            "leave_type": leave.leave_type,
            "start_date": leave.start_date,
            "end_date": leave.end_date,
            "total_days": leave.total_days,
            "reason": leave.reason,
            "status": leave.status,
            "admin_comment": leave.admin_comment,
            "applied_at": leave.applied_at,
            "reviewed_at": leave.reviewed_at
        }
        for leave, employee in records
    ]


# ADMIN: APPROVE OR REJECT LEAVE
@router.patch("/admin/{leave_id}/review")
def review_leave(
    leave_id: int,
    review_data: LeaveReviewRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    if review_data.status not in ["Approved", "Rejected"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be Approved or Rejected."
        )

    leave = db.query(LeaveRequest).filter(
        LeaveRequest.leave_id == leave_id
    ).first()

    if not leave:
        raise HTTPException(
            status_code=404,
            detail="Leave request not found."
        )

    if leave.status != "Pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending requests can be reviewed."
        )

    leave.status = review_data.status
    leave.admin_comment = review_data.admin_comment
    leave.reviewed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(leave)

    return {
        "message": f"Leave request {review_data.status.lower()} successfully."
    }
