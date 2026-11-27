
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    UserRound,
    CalendarDays,
    FileChartColumn,
    ClipboardList
} from "lucide-react";

import "./UserSidebar.css";

import { LogOut } from "lucide-react";
import { logoutWithAttendance } from "../utils/logoutWithAttendance";

function UserSidebar() {
    const navigate = useNavigate();
    const menuItems = [
        {
            title: "My Dashboard",
            path: "/my-dashboard",
            icon: LayoutDashboard
        },
        {
            title: "My Profile",
            path: "/my-profile",
            icon: UserRound
        },
        {
            title: "My Attendance",
            path: "/my-attendance",
            icon: CalendarDays
        },
        {
            title: "My Attendance Report",
            path: "/my-attendance-report",
            icon: FileChartColumn
        },
        {
            title: "Leave Management",
            path: "/my-leaves",
            icon: ClipboardList
        }
    ];

    return (
        <aside className="user-sidebar">
            <div className="user-sidebar-logo">
                <h2>EMS</h2>
                <p>Employee Portal</p>
            </div>

            <div className="user-sidebar-section">
                <span className="user-sidebar-heading">
                    MAIN MENU
                </span>

                <nav className="user-sidebar-nav">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) =>
                                    isActive
                                        ? "user-sidebar-link active"
                                        : "user-sidebar-link"
                                }
                            >
                                <Icon size={19} />

                                <span>{item.title}</span>
                            </NavLink>
                        );
                    })}
                </nav>
            </div>

            <div className="user-sidebar-footer">

    <p>Employee Management System</p>

    <button
        className="user-sidebar-logout"
        onClick={async () => {
            await logoutWithAttendance(navigate);
        }}
    >
        <LogOut size={19} />
        <span>Logout</span>
    </button>

</div>
        </aside>
    );
}

export default UserSidebar;
