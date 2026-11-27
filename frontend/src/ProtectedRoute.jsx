
import React from "react";
import { Navigate } from "react-router-dom";

function ProtectedRoute({
    children,
    allowedRoles
}) {
    const token = sessionStorage.getItem("access_token");
    const role = sessionStorage.getItem("role");

    // User is not logged in
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // User is logged in, but role is not allowed
    if (
        allowedRoles &&
        !allowedRoles.includes(role)
    ) {
        return <Navigate to="/unauthorized" replace />;
    }

    return children;
}

export default ProtectedRoute;
