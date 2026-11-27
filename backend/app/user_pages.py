
from datetime import date
import calendar

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from .database import get_db
from .models import User, Employee
from .attendance_models import Attendance
from .security import get_current_user

router = APIRouter(
    prefix="/api/user",
    tags=["User Pages"]
)


# Find the employee linked to the logged-in user
def get_linked_employee(
    current_user: User,
    db: Session
):
    employee = db.query(Employee).filter(
        func.lower(Employee.email) ==
        current_user.email.lower(),
        Employee.is_deleted == False
    ).first()

    if not employee:
        raise HTTPException(
            status_code=404,
            detail=(
                "Employee profile not found. "
                "Please contact the Admin to link your account."
            )
        )

    return employee


# MY PROFILE
@router.get("/profile")
def get_my_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    employee = get_linked_employee(current_user, db)

    return {
        "user_id": current_user.user_id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "mobile_number": current_user.mobile_number,
        "role": current_user.role,
        "employee_id": employee.employee_id,
        "employee_name": employee.employee_name,
        "department": employee.department,
        "designation": employee.designation,
        "joining_date": employee.joining_date,
        "employee_status": employee.status
    }


# MY DASHBOARD
@router.get("/dashboard")
def get_my_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    employee = get_linked_employee(current_user, db)

    today = date.today()

    month_start = today.replace(day=1)

    attendance_query = db.query(Attendance).filter(
        Attendance.employee_id == employee.employee_id
    )

    today_record = attendance_query.filter(
        Attendance.attendance_date == today
    ).first()

    monthly_records = attendance_query.filter(
        Attendance.attendance_date >= month_start,
        Attendance.attendance_date <= today
    ).all()

    present_days = sum(
        1 for record in monthly_records
        if record.status == "Present"
    )

    absent_days = sum(
        1 for record in monthly_records
        if record.status == "Absent"
    )

    leave_days = sum(
        1 for record in monthly_records
        if record.status == "On Leave"
    )

    return {
        "employee_id": employee.employee_id,
        "employee_name": employee.employee_name,
        "department": employee.department,
        "designation": employee.designation,
        "today": today,
        "today_status": (
            today_record.status if today_record else "Not Marked"
        ),
        "check_in": (
            today_record.check_in if today_record else None
        ),
        "check_out": (
            today_record.check_out if today_record else None
        ),
        "monthly_present": present_days,
        "monthly_absent": absent_days,
        "monthly_leave": leave_days,
        "monthly_total": len(monthly_records)
    }


# MY ATTENDANCE
@router.get("/attendance")
def get_my_attendance(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    employee = get_linked_employee(current_user, db)

    query = db.query(Attendance).filter(
        Attendance.employee_id == employee.employee_id
    )

    total = query.count()

    records = (
        query
        .order_by(Attendance.attendance_date.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return {
        "items": records,
        "total": total,
        "page": page,
        "limit": limit
    }


# MY MONTHLY ATTENDANCE REPORT
@router.get("/attendance/monthly")
def get_my_monthly_attendance(
    year: int = Query(default_factory=lambda: date.today().year),
    month: int = Query(default_factory=lambda: date.today().month, ge=1, le=12),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    employee = get_linked_employee(current_user, db)

    last_day = calendar.monthrange(year, month)[1]

    start_date = date(year, month, 1)
    end_date = date(year, month, last_day)

    records = (
        db.query(Attendance)
        .filter(
            Attendance.employee_id == employee.employee_id,
            Attendance.attendance_date >= start_date,
            Attendance.attendance_date <= end_date
        )
        .order_by(Attendance.attendance_date.asc())
        .all()
    )

    present = sum(
        1 for record in records
        if record.status == "Present"
    )

    absent = sum(
        1 for record in records
        if record.status == "Absent"
    )

    on_leave = sum(
        1 for record in records
        if record.status == "On Leave"
    )

    return {
        "employee_id": employee.employee_id,
        "employee_name": employee.employee_name,
        "year": year,
        "month": month,
        "present": present,
        "absent": absent,
        "on_leave": on_leave,
        "total_marked": len(records),
        "records": records
    }
