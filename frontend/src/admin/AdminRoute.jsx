import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getAuthState } from "../components/ProtectedRoute";

export default function AdminRoute({ children }) {
  const location = useLocation();
  const { auth, user } = getAuthState();

  if (!auth) return <Navigate to="/login" state={{ from: location }} replace />;
  if (user?.role !== "admin") return <Navigate to="/" replace />;

  return children;
}
