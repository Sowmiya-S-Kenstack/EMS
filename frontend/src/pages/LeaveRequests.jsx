
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

import {
    Users,
    LayoutDashboard,
    CalendarDays,
    ChartColumn,
    FileSpreadsheet,
    UserRound,
    LogOut,
    Menu,
    X
} from "lucide-react";

import { useNavigate, useLocation } from "react-router-dom";

import "../Dashboard.css";
import "./LeaveManagement.css";

import { logoutWithAttendance } from "../utils/logoutWithAttendance";

const API = "http://localhost:8000/api/leaves";

const getHeaders = () => ({
    headers: {
        Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
    }
});

export default function LeaveRequests() {
    const navigate = useNavigate();
    const location = useLocation();

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const loggedInUser = JSON.parse(
        sessionStorage.getItem("user") || "{}"
    );

    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("Pending");

    // FETCH LEAVE REQUESTS
    const fetchRequests = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                `${API}/admin`,
                {
                    ...getHeaders(),
                    params: {
                        status: statusFilter || undefined
                    }
                }
            );

            setRecords(response.data || []);

        } catch (error) {
            console.error(
                "Admin leave loading error:",
                error.response?.data || error
            );

            toast.error(
                error.response?.data?.detail ||
                "Unable to load leave requests."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, [statusFilter]);

    // APPROVE OR REJECT LEAVE
    const reviewRequest = async (leaveId, status) => {
        let comment = "";

        if (status === "Rejected") {
            comment = window.prompt(
                "Enter the reason for rejection:"
            );

            if (comment === null) return;

            if (!comment.trim()) {
                toast.error("Please enter a rejection reason.");
                return;
            }

        } else {
            comment = window.prompt(
                "Enter an optional approval comment:"
            );

            if (comment === null) return;
        }

        try {
            await axios.patch(
                `${API}/admin/${leaveId}/review`,
                {
                    status,
                    admin_comment: comment.trim() || null
                },
                getHeaders()
            );

            toast.success(
                `Leave request ${status.toLowerCase()} successfully.`
            );

            await fetchRequests();

        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                "Unable to update leave request."
            );
        }
    };

    return (
        <div className="dashboard-layout">

            {/* ADMIN SIDEBAR */}
            <aside
                className={`dashboard-sidebar ${
                    sidebarOpen ? "sidebar-open" : ""
                }`}
            >

                {/* SIDEBAR BRAND */}
                <div className="sidebar-brand">

                    <div className="brand-icon">
                        <Users size={25} />
                    </div>

                    <div>
                        <h2>EMS</h2>
                        <span>Employee Management</span>
                    </div>

                    <button
                        type="button"
                        className="sidebar-close"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <X size={20} />
                    </button>

                </div>

                <div className="sidebar-section-title">
                    MAIN MENU
                </div>

                {/* ADMIN NAVIGATION */}
                <nav className="sidebar-nav">

                    {/* DASHBOARD */}
                    <button
                        type="button"
                        className={`nav-item ${
                            location.pathname === "/dashboard"
                                ? "active"
                                : ""
                        }`}
                        onClick={() => {
                            navigate("/dashboard#overview");
                            setSidebarOpen(false);
                        }}
                    >
                        <LayoutDashboard size={19} />
                        <span>Dashboard</span>
                    </button>

                    {/* EMPLOYEES */}
                    <button
                        type="button"
                        className={`nav-item ${
                            location.pathname === "/employees"
                                ? "active"
                                : ""
                        }`}
                        onClick={() => {
                            navigate("/employees");
                            setSidebarOpen(false);
                        }}
                    >
                        <Users size={19} />
                        <span>Employees</span>
                    </button>

                    {/* ATTENDANCE */}
                    <button
                        type="button"
                        className={`nav-item ${
                            location.pathname === "/attendance"
                                ? "active"
                                : ""
                        }`}
                        onClick={() => {
                            navigate("/attendance");
                            setSidebarOpen(false);
                        }}
                    >
                        <CalendarDays size={19} />
                        <span>Attendance</span>
                    </button>

                    {/* LEAVE REQUESTS */}
                    <button
                        type="button"
                        className={`nav-item ${
                            location.pathname === "/leave-requests"
                                ? "active"
                                : ""
                        }`}
                        onClick={() => {
                            navigate("/leave-requests");
                            setSidebarOpen(false);
                        }}
                    >
                        <CalendarDays size={19} />
                        <span>Leave Requests</span>
                    </button>

                    {/* STATISTICS */}
                    <button
                        type="button"
                        className="nav-item"
                        onClick={() => {
                            navigate("/dashboard#statistics");
                            setSidebarOpen(false);
                        }}
                    >
                        <ChartColumn size={19} />
                        <span>Statistics</span>
                    </button>

                    {/* REPORTS */}
                    <button
                        type="button"
                        className={`nav-item ${
                            location.pathname === "/reports"
                                ? "active"
                                : ""
                        }`}
                        onClick={() => {
                            navigate("/reports");
                            setSidebarOpen(false);
                        }}
                    >
                        <FileSpreadsheet size={19} />
                        <span>Reports</span>
                    </button>

                </nav>

                {/* SIDEBAR USER AND LOGOUT */}
                <div className="sidebar-bottom">

                    <div className="sidebar-user-icon">
                        <UserRound size={20} />
                    </div>

                    <div className="sidebar-user-info">
                        <strong>
                            {loggedInUser.full_name || "Admin"}
                        </strong>

                        <span>Administrator</span>
                    </div>

                    <button
                        type="button"
                        className="sidebar-logout"
                        onClick={async () => {
                            await logoutWithAttendance(navigate);
                        }}
                        title="Logout"
                    >
                        <LogOut size={19} />
                    </button>

                </div>

            </aside>

            {/* MOBILE SIDEBAR OVERLAY */}
            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* MAIN PAGE CONTENT */}
            <main className="dashboard-main">

                <div className="dashboard-content">

                    {/* MOBILE MENU BUTTON */}
                    <button
                        type="button"
                        className="mobile-menu-button"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <Menu size={23} />
                    </button>

                    {/* PAGE HEADER */}
                    <div className="leave-page-header">
                        <h2>Leave Requests</h2>

                        <p>
                            Review and manage employee leave applications
                        </p>
                    </div>

                    {/* STATUS FILTER */}
                    <div className="admin-leave-filter">

                        <label>
                            Request Status

                            <select
                                value={statusFilter}
                                onChange={(event) =>
                                    setStatusFilter(event.target.value)
                                }
                            >
                                <option value="">
                                    All Requests
                                </option>

                                <option value="Pending">
                                    Pending
                                </option>

                                <option value="Approved">
                                    Approved
                                </option>

                                <option value="Rejected">
                                    Rejected
                                </option>

                                <option value="Cancelled">
                                    Cancelled
                                </option>
                            </select>
                        </label>

                        <button
                            type="button"
                            onClick={fetchRequests}
                        >
                            Refresh
                        </button>

                    </div>

                    {/* LEAVE REQUESTS TABLE */}
                    <div className="leave-history-card">

                        {loading ? (
                            <p className="leave-empty-message">
                                Loading leave requests...
                            </p>
                        ) : (
                            <div className="user-table-wrapper">

                                <table className="user-table">

                                    <thead>
                                        <tr>
                                            <th>Employee</th>
                                            <th>Department</th>
                                            <th>Leave Type</th>
                                            <th>From</th>
                                            <th>To</th>
                                            <th>Days</th>
                                            <th>Reason</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {records.map((record) => (
                                            <tr key={record.leave_id}>

                                                <td>
                                                    <strong>
                                                        {record.employee_name}
                                                    </strong>

                                                    <br />

                                                    <small>
                                                        ID: {record.employee_id}
                                                    </small>
                                                </td>

                                                <td>
                                                    {record.department || "--"}
                                                </td>

                                                <td>
                                                    {record.leave_type}
                                                </td>

                                                <td>
                                                    {record.start_date}
                                                </td>

                                                <td>
                                                    {record.end_date}
                                                </td>

                                                <td>
                                                    {record.total_days}
                                                </td>

                                                <td>
                                                    {record.reason}
                                                </td>

                                                {/* STATUS */}
                                                <td>
                                                    <span
                                                        className={`leave-status ${
                                                            record.status === "Approved"
                                                                ? "leave-status-approved"
                                                                : record.status === "Rejected"
                                                                ? "leave-status-rejected"
                                                                : record.status === "Cancelled"
                                                                ? "leave-status-cancelled"
                                                                : "leave-status-pending"
                                                        }`}
                                                    >
                                                        {record.status}
                                                    </span>
                                                </td>

                                                {/* ACTIONS */}
                                                <td>
                                                    {record.status === "Pending" ? (
                                                        <div className="admin-leave-actions">

                                                            <button
                                                                type="button"
                                                                className="admin-approve-button"
                                                                onClick={() =>
                                                                    reviewRequest(
                                                                        record.leave_id,
                                                                        "Approved"
                                                                    )
                                                                }
                                                            >
                                                                Approve
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="admin-reject-button"
                                                                onClick={() =>
                                                                    reviewRequest(
                                                                        record.leave_id,
                                                                        "Rejected"
                                                                    )
                                                                }
                                                            >
                                                                Reject
                                                            </button>

                                                        </div>
                                                    ) : (
                                                        record.admin_comment || "--"
                                                    )}
                                                </td>

                                            </tr>
                                        ))}

                                        {/* EMPTY TABLE */}
                                        {records.length === 0 && (
                                            <tr>
                                                <td colSpan="9">
                                                    No leave requests found.
                                                </td>
                                            </tr>
                                        )}

                                    </tbody>

                                </table>

                            </div>
                        )}

                    </div>

                </div>

            </main>

        </div>
    );
}
