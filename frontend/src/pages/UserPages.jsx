
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./UserPages.css";
import UserSidebar from "../components/UserSidebar";
import {
    CalendarCheck,
    CalendarX,
    CalendarDays,
    Clock,
    Search,
    X,
    RefreshCw
} from "lucide-react";

export function UserPageLayout({ children }) {
    return (
        <div className="user-layout">
            <UserSidebar />

            <main className="user-layout-content">
                {children}
            </main>
        </div>
    );
}


const USER_API = "http://localhost:8000/api/user";

const getHeaders = () => ({
    headers: {
        Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
    }
});

function LoadingMessage() {
    return <p>Loading your information...</p>;
}

function ErrorMessage({ message }) {
    return (
        <div className="user-page-error">
            {message}
        </div>
    );
}



export function MyDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                setLoading(true);
                setError("");

                const token = sessionStorage.getItem("access_token");

                if (!token) {
                    setError("Your session has expired. Please login again.");
                    return;
                }

                const response = await axios.get(
                    `${USER_API}/dashboard`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setData(response.data);
            } catch (error) {
                console.error(
                    "Dashboard loading error:",
                    error.response?.data || error
                );

                setError(
                    error.response?.data?.detail ||
                    "Unable to load your dashboard."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    // Format attendance time
    const formatTime = (time) => {
        if (!time) return "--";

        const parts = String(time).split(":");

        if (parts.length < 2) return time;

        let hours = Number(parts[0]);
        const minutes = parts[1];

        const period = hours >= 12 ? "PM" : "AM";

        hours = hours % 12 || 12;

        return `${String(hours).padStart(2, "0")}:${minutes} ${period}`;
    };

    // Format today's date
    const today = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric"
    });

    // Loading state
    if (loading) {
        return (
            <UserPageLayout>
                <div className="user-page">
                    <div className="dashboard-loading">
                        <p>Loading your dashboard...</p>
                    </div>
                </div>
            </UserPageLayout>
        );
    }

    // Error state
    if (error) {
        return (
            <UserPageLayout>
                <div className="user-page">
                    <h2>My Dashboard</h2>
                    <ErrorMessage message={error} />
                </div>
            </UserPageLayout>
        );
    }

    if (!data) {
        return (
            <UserPageLayout>
                <div className="user-page">
                    <ErrorMessage message="No dashboard information available." />
                </div>
            </UserPageLayout>
        );
    }

    const attendanceStatus = data.today_status || "Not Marked";

    const statusClass =
        attendanceStatus.toLowerCase() === "present"
            ? "status-present"
            : attendanceStatus.toLowerCase() === "absent"
            ? "status-absent"
            : attendanceStatus.toLowerCase() === "on leave"
            ? "status-leave"
            : "status-not-marked";

    return (
        <UserPageLayout>
            <div className="user-page employee-dashboard">

                {/* Dashboard Header */}
                <div className="dashboard-header">
                    <div>
                        <h2>My Dashboard</h2>

                        <p>
                            Welcome back,{" "}
                            <strong>{data.employee_name}</strong>!
                        </p>
                    </div>

                    <div className="dashboard-date">
                        <span>Today</span>
                        <strong>{today}</strong>
                    </div>
                </div>

                {/* Today's Attendance */}
                <div className="today-attendance-card">
                    <div className="today-attendance-info">
                        <h3>Today's Attendance</h3>

                        <p>
                            Your attendance status for today
                        </p>
                    </div>

                    <span className={`attendance-status ${statusClass}`}>
                        {attendanceStatus}
                    </span>

                    <div className="today-attendance-times">
                        <div>
                            <span>Check In</span>
                            <strong>
                                {formatTime(data.check_in)}
                            </strong>
                        </div>

                        <div>
                            <span>Check Out</span>
                            <strong>
                                {formatTime(data.check_out)}
                            </strong>
                        </div>
                    </div>

                    <Link
                        to="/my-attendance"
                        className="dashboard-attendance-link"
                    >
                        View My Attendance
                    </Link>
                </div>

                {/* Monthly Summary */}
                <div className="dashboard-section-heading">
                    <h3>Attendance Overview</h3>
                    <p>Your attendance summary for this month</p>
                </div>

                <div className="user-summary-grid dashboard-summary-grid">

                    <div className="user-summary-card dashboard-stat-card">
                        <div className="dashboard-stat-icon present-icon">
                            <span>P</span>
                        </div>

                        <div>
                            <h4>Present This Month</h4>
                            <h2>{data.monthly_present ?? 0}</h2>
                        </div>
                    </div>

                    <div className="user-summary-card dashboard-stat-card">
                        <div className="dashboard-stat-icon absent-icon">
                            <span>A</span>
                        </div>

                        <div>
                            <h4>Absent This Month</h4>
                            <h2>{data.monthly_absent ?? 0}</h2>
                        </div>
                    </div>

                    <div className="user-summary-card dashboard-stat-card">
                        <div className="dashboard-stat-icon leave-icon">
                            <span>L</span>
                        </div>

                        <div>
                            <h4>Leave This Month</h4>
                            <h2>{data.monthly_leave ?? 0}</h2>
                        </div>
                    </div>

                    <div className="user-summary-card dashboard-stat-card">
                        <div className="dashboard-stat-icon total-icon">
                            <span>T</span>
                        </div>

                        <div>
                            <h4>Total Marked Days</h4>
                            <h2>{data.monthly_total ?? 0}</h2>
                        </div>
                    </div>

                </div>

                {/* Employee Information */}
                <div className="user-information-card dashboard-employee-card">
                    <div className="dashboard-section-heading">
                        <h3>Employee Information</h3>
                        <p>Your employment details</p>
                    </div>

                    <div className="employee-information-grid">

                        <div className="employee-information-item">
                            <span>Employee ID</span>
                            <strong>{data.employee_id}</strong>
                        </div>

                        <div className="employee-information-item">
                            <span>Employee Name</span>
                            <strong>{data.employee_name}</strong>
                        </div>

                        <div className="employee-information-item">
                            <span>Department</span>
                            <strong>{data.department || "--"}</strong>
                        </div>

                        <div className="employee-information-item">
                            <span>Designation</span>
                            <strong>{data.designation || "--"}</strong>
                        </div>

                    </div>

                    <div className="dashboard-profile-footer">
                        <Link
                            to="/my-profile"
                            className="dashboard-profile-link"
                        >
                            View My Profile →
                        </Link>
                    </div>
                </div>

            </div>
        </UserPageLayout>
    );
}



export function MyProfile() {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = sessionStorage.getItem("access_token");

                if (!token) {
                    setError("Your session has expired. Please login again.");
                    return;
                }

                const response = await axios.get(
                    `${USER_API}/profile`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setData(response.data);
            } catch (error) {
                console.error(
                    "Profile loading error:",
                    error.response?.data || error
                );

                setError(
                    error.response?.data?.detail ||
                    "Unable to load your profile."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const formatDate = (dateValue) => {
        if (!dateValue) return "--";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return dateValue;
        }

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    };

    if (loading) {
        return (
            <UserPageLayout>
                <div className="user-page">
                    <div className="dashboard-loading">
                        Loading your profile...
                    </div>
                </div>
            </UserPageLayout>
        );
    }

    if (error) {
        return (
            <UserPageLayout>
                <div className="user-page">
                    <h2>My Profile</h2>
                    <ErrorMessage message={error} />
                </div>
            </UserPageLayout>
        );
    }

    if (!data) {
        return (
            <UserPageLayout>
                <div className="user-page">
                    <ErrorMessage message="Profile information is not available." />
                </div>
            </UserPageLayout>
        );
    }

    return (
        <UserPageLayout>
            <div className="user-page employee-profile-page">

                {/* Page Heading */}
                <div className="profile-page-heading">
                    <div>
                        <h2>My Profile</h2>
                        <p>
                            View your personal and employment information
                        </p>
                    </div>
                </div>

                {/* Profile Header */}
                <div className="employee-profile-header">

                    <div className="profile-avatar">
                        {data.employee_name
                            ? data.employee_name.charAt(0).toUpperCase()
                            : "E"}
                    </div>

                    <div className="profile-header-details">
                        <h2>{data.employee_name}</h2>

                        <p>
                            {data.designation || "Employee"}
                            {" • "}
                            {data.department || "Department"}
                        </p>

                        <div className="profile-header-meta">
                            <span>
                                Employee ID: {data.employee_id}
                            </span>

                            <span className="profile-status-badge">
                                <span className="profile-status-dot"></span>
                                {data.employee_status || "Active"}
                            </span>
                        </div>
                    </div>

                </div>

                {/* Personal Information */}
                <div className="profile-information-card">

                    <div className="profile-card-heading">
                        <div className="profile-section-icon">
                            <span>P</span>
                        </div>

                        <div>
                            <h3>Personal Information</h3>
                            <p>Your basic contact details</p>
                        </div>
                    </div>

                    <div className="profile-details-grid">

                        <div className="profile-detail-item">
                            <span>Full Name</span>
                            <strong>{data.full_name || "--"}</strong>
                        </div>

                        <div className="profile-detail-item">
                            <span>Email Address</span>
                            <strong>{data.email || "--"}</strong>
                        </div>

                        <div className="profile-detail-item">
                            <span>Mobile Number</span>
                            <strong>{data.mobile_number || "--"}</strong>
                        </div>

                    </div>
                </div>

                {/* Employment Information */}
                <div className="profile-information-card">

                    <div className="profile-card-heading">
                        <div className="profile-section-icon employment-icon">
                            <span>W</span>
                        </div>

                        <div>
                            <h3>Employment Information</h3>
                            <p>Your company and job details</p>
                        </div>
                    </div>

                    <div className="profile-details-grid">

                        <div className="profile-detail-item">
                            <span>Employee ID</span>
                            <strong>{data.employee_id}</strong>
                        </div>

                        <div className="profile-detail-item">
                            <span>Department</span>
                            <strong>{data.department || "--"}</strong>
                        </div>

                        <div className="profile-detail-item">
                            <span>Designation</span>
                            <strong>{data.designation || "--"}</strong>
                        </div>

                        <div className="profile-detail-item">
                            <span>Joining Date</span>
                            <strong>
                                {formatDate(data.joining_date)}
                            </strong>
                        </div>

                        <div className="profile-detail-item">
                            <span>Employment Status</span>
                            <strong>{data.employee_status || "--"}</strong>
                        </div>

                    </div>
                </div>

                {/* Account Information */}
                <div className="profile-information-card">

                    <div className="profile-card-heading">
                        <div className="profile-section-icon account-icon">
                            <span>A</span>
                        </div>

                        <div>
                            <h3>Account Information</h3>
                            <p>Your EMS login account details</p>
                        </div>
                    </div>

                    <div className="profile-details-grid">

                        <div className="profile-detail-item">
                            <span>Account Role</span>
                            <strong>
                                {data.role === "admin"
                                    ? "Administrator"
                                    : "Employee"}
                            </strong>
                        </div>

                        <div className="profile-detail-item">
                            <span>Account Email</span>
                            <strong>{data.email || "--"}</strong>
                        </div>

                    </div>
                </div>

            </div>
        </UserPageLayout>
    );
}



export function MyAttendance() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const fetchAttendance = async () => {
        try {
            setLoading(true);

            const token = sessionStorage.getItem("access_token");

            const response = await axios.get(
                `${USER_API}/attendance`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setRecords(response.data.items || []);

        } catch (error) {
            console.error(
                "Attendance loading error:",
                error.response?.data || error
            );

            toast.error(
                error.response?.data?.detail ||
                "Unable to load attendance records."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAttendance();
    }, []);

    // CLEAR FILTERS
    const clearFilters = () => {
        setSearch("");
        setStatusFilter("");
        setStartDate("");
        setEndDate("");
    };

    // FILTER ATTENDANCE
    const filteredRecords = records.filter((record) => {
        const date = String(record.attendance_date || "").slice(0, 10);
        const status = String(record.status || "").toLowerCase();
        const remarks = String(record.remarks || "").toLowerCase();
        const searchValue = search.toLowerCase().trim();

        const matchesSearch =
            date.includes(searchValue) ||
            remarks.includes(searchValue);

        const matchesStatus =
            !statusFilter ||
            status === statusFilter.toLowerCase();

        const matchesStartDate =
            !startDate || date >= startDate;

        const matchesEndDate =
            !endDate || date <= endDate;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesStartDate &&
            matchesEndDate
        );
    });

    // SUMMARY COUNTS
    const presentCount = records.filter(
        (record) =>
            String(record.status).toLowerCase() === "present"
    ).length;

    const absentCount = records.filter(
        (record) =>
            String(record.status).toLowerCase() === "absent"
    ).length;

    const lateCount = records.filter(
        (record) =>
            String(record.status).toLowerCase() === "late"
    ).length;

    // FORMAT TIME
    const formatTime = (value) => {
        if (!value || value === "--") return "--";

        return String(value).split(".")[0];
    };

    return (
        <UserPageLayout>
            <div className="user-page attendance-page">

                {/* PAGE HEADER */}
                <div className="attendance-page-header">
                    <div>
                        <h2>My Attendance</h2>
                        <p>
                            View and track your daily attendance records
                        </p>
                    </div>

                    <button
                        type="button"
                        className="attendance-refresh-btn"
                        onClick={fetchAttendance}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>

                {/* SUMMARY CARDS */}
                <div className="attendance-summary-grid">

                    <div className="attendance-summary-card present-card">
                        <div className="attendance-summary-icon">
                            <CalendarCheck size={22} />
                        </div>

                        <div>
                            <p>Present</p>
                            <h3>{presentCount}</h3>
                        </div>
                    </div>

                    <div className="attendance-summary-card absent-card">
                        <div className="attendance-summary-icon">
                            <CalendarX size={22} />
                        </div>

                        <div>
                            <p>Absent</p>
                            <h3>{absentCount}</h3>
                        </div>
                    </div>

                    <div className="attendance-summary-card late-card">
                        <div className="attendance-summary-icon">
                            <Clock size={22} />
                        </div>

                        <div>
                            <p>Late</p>
                            <h3>{lateCount}</h3>
                        </div>
                    </div>

                    <div className="attendance-summary-card total-card">
                        <div className="attendance-summary-icon">
                            <CalendarDays size={22} />
                        </div>

                        <div>
                            <p>Total Records</p>
                            <h3>{records.length}</h3>
                        </div>
                    </div>

                </div>

                {/* FILTER SECTION */}
                <div className="attendance-filter-card">

                    <div className="attendance-filter-heading">
                        <div>
                            <h3>Attendance Filters</h3>
                            <p>
                                Search and filter your daily records
                            </p>
                        </div>

                        <button
                            type="button"
                            className="attendance-clear-btn"
                            onClick={clearFilters}
                        >
                            <X size={16} />
                            Clear Filters
                        </button>
                    </div>

                    <div className="attendance-filter-grid">

                        {/* SEARCH */}
                        <div className="attendance-filter-field">
                            <label>Search</label>

                            <div className="attendance-search-box">
                                <Search size={18} />

                                <input
                                    type="text"
                                    placeholder="Search date or remarks..."
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                />
                            </div>
                        </div>

                        {/* STATUS */}
                        <div className="attendance-filter-field">
                            <label>Attendance Status</label>

                            <select
                                value={statusFilter}
                                onChange={(event) =>
                                    setStatusFilter(event.target.value)
                                }
                            >
                                <option value="">All Status</option>
                                <option value="Present">Present</option>
                                <option value="Absent">Absent</option>
                                <option value="Late">Late</option>
                                <option value="Leave">Leave</option>
                            </select>
                        </div>

                        {/* START DATE */}
                        <div className="attendance-filter-field">
                            <label>From Date</label>

                            <input
                                type="date"
                                value={startDate}
                                max={endDate || undefined}
                                onChange={(event) =>
                                    setStartDate(event.target.value)
                                }
                            />
                        </div>

                        {/* END DATE */}
                        <div className="attendance-filter-field">
                            <label>To Date</label>

                            <input
                                type="date"
                                value={endDate}
                                min={startDate || undefined}
                                onChange={(event) =>
                                    setEndDate(event.target.value)
                                }
                            />
                        </div>

                    </div>

                </div>

                {/* ATTENDANCE TABLE */}
                <div className="attendance-records-card">

                    <div className="attendance-records-heading">
                        <div>
                            <h3>Attendance Records</h3>
                            <p>
                                Your daily check-in and check-out history
                            </p>
                        </div>

                        <span className="attendance-record-count">
                            {filteredRecords.length} records
                        </span>
                    </div>

                    {loading ? (
                        <div className="attendance-empty-state">
                            Loading attendance...
                        </div>
                    ) : (
                        <div className="user-table-wrapper">

                            <table className="user-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th>Check In</th>
                                        <th>Check Out</th>
                                        <th>Remarks</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredRecords.map((record) => (
                                        <tr key={record.attendance_id}>

                                            <td>
                                                {record.attendance_date}
                                            </td>

                                            <td>
                                                <span
                                                    className={`attendance-status ${
                                                        String(record.status).toLowerCase() === "present"
                                                            ? "status-present"
                                                            : String(record.status).toLowerCase() === "absent"
                                                            ? "status-absent"
                                                            : String(record.status).toLowerCase() === "late"
                                                            ? "status-late"
                                                            : "status-other"
                                                    }`}
                                                >
                                                    {record.status}
                                                </span>
                                            </td>

                                            <td>
                                                {formatTime(record.check_in)}
                                            </td>

                                            <td>
                                                {formatTime(record.check_out)}
                                            </td>

                                            <td>
                                                {record.remarks || "--"}
                                            </td>

                                        </tr>
                                    ))}

                                    {filteredRecords.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan="5"
                                                className="attendance-empty-cell"
                                            >
                                                No attendance records found.
                                            </td>
                                        </tr>
                                    )}

                                </tbody>
                            </table>

                        </div>
                    )}

                </div>

            </div>
        </UserPageLayout>
    );
}



// MY MONTHLY ATTENDANCE REPORT
export function MyAttendanceReport() {
    const today = new Date();

    const [year, setYear] = useState(today.getFullYear());
    const [month, setMonth] = useState(today.getMonth() + 1);
    const [data, setData] = useState(null);
    const [error, setError] = useState("");

    const loadReport = () => {
        setError("");
        setData(null);

        axios.get(`${USER_API}/attendance/monthly`, {
            ...getHeaders(),
            params: { year, month }
        })
            .then(response => setData(response.data))
            .catch(error => {
                setError(
                    error.response?.data?.detail ||
                    "Unable to load monthly report."
                );
            });
    };

    useEffect(() => {
        loadReport();
    }, []);

    return (
        <UserPageLayout>
        <div className="user-page">
            <h2>My Attendance Report</h2>

            <div className="user-report-filters">
                <label>
                    Month

                    <select
                        value={month}
                        onChange={e => setMonth(Number(e.target.value))}
                    >
                        {Array.from({ length: 12 }, (_, index) => (
                            <option key={index + 1} value={index + 1}>
                                {new Date(2000, index).toLocaleString(
                                    "en",
                                    { month: "long" }
                                )}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Year

                    <input
                        type="number"
                        value={year}
                        onChange={e => setYear(Number(e.target.value))}
                    />
                </label>

                <button onClick={loadReport}>
                    Generate Report
                </button>
            </div>

            {error && <ErrorMessage message={error} />}

            {data && (
                <>
                    <div className="user-summary-grid">
                        <div className="user-summary-card">
                            <h4>Present</h4>
                            <h2>{data.present}</h2>
                        </div>

                        <div className="user-summary-card">
                            <h4>Absent</h4>
                            <h2>{data.absent}</h2>
                        </div>

                        <div className="user-summary-card">
                            <h4>On Leave</h4>
                            <h2>{data.on_leave}</h2>
                        </div>

                        <div className="user-summary-card">
                            <h4>Total Marked</h4>
                            <h2>{data.total_marked}</h2>
                        </div>
                    </div>

                    <div className="user-table-wrapper">
                        <table className="user-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th>Check In</th>
                                    <th>Check Out</th>
                                </tr>
                            </thead>

                            <tbody>
                                {data.records.map(record => (
                                    <tr key={record.attendance_id}>
                                        <td>{record.attendance_date}</td>
                                        <td>{record.status}</td>
                                        <td>{record.check_in || "--"}</td>
                                        <td>{record.check_out || "--"}</td>
                                    </tr>
                                ))}

                                {data.records.length === 0 && (
                                    <tr>
                                        <td colSpan="4">
                                            No records for this month.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
        </UserPageLayout>
    );
}
