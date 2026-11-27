
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Register from "./Register";
import Login from "./Login";
import Dashboard from "./Dashboard";
import ProtectedRoute from "./ProtectedRoute";

import Employees from "./pages/Employees";
import Attendance from "./pages/Attendance";
import Reports from "./pages/Reports";

import {
    MyDashboard,
    MyProfile,
    MyAttendance,
    MyAttendanceReport
} from "./pages/UserPages";

import LeaveManagement from "./pages/LeaveManagement";
import LeaveRequests from "./pages/LeaveRequests";

function Unauthorized() {
    const role = sessionStorage.getItem("role");

    const dashboardPath =
        role === "admin" ? "/dashboard" : "/my-dashboard";

    return (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <h1>403 - Access Denied</h1>

            <p>
                You do not have permission to access this page.
            </p>

            <button
                onClick={() => window.location.href = dashboardPath}
            >
                Go to Dashboard
            </button>
        </div>
    );
}

function App() {
    return (
        <>
            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="colored"
            />

            <Routes>

                {/* Default Route */}
                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                {/* Authentication */}
                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                {/* ADMIN ROUTES */}

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/employees"
                    element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                            <Employees />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/attendance"
                    element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                            <Attendance />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/reports"
                    element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                            <Reports />
                        </ProtectedRoute>
                    }
                />

                {/* USER ROUTES */}

                <Route
                    path="/my-dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["user"]}>
                            <MyDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-profile"
                    element={
                        <ProtectedRoute allowedRoles={["user"]}>
                            <MyProfile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-attendance"
                    element={
                        <ProtectedRoute allowedRoles={["user"]}>
                            <MyAttendance />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-attendance-report"
                    element={
                        <ProtectedRoute allowedRoles={["user"]}>
                            <MyAttendanceReport />
                        </ProtectedRoute>
                    }
                />

                <Route
    path="/leave-requests"
    element={
        <ProtectedRoute allowedRoles={["admin"]}>
            <LeaveRequests />
        </ProtectedRoute>
    }
/>

                <Route
    path="/my-leaves"
    element={
        <ProtectedRoute allowedRoles={["user"]}>
            <LeaveManagement />
        </ProtectedRoute>
    }
/>

                {/* Unauthorized */}
                <Route
                    path="/unauthorized"
                    element={<Unauthorized />}
                />

                {/* Wildcard - Always keep this last */}
                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />

            </Routes>
        </>
    );
}

export default App;
