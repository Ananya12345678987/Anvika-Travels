import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";

// Wrap a page in this to make it login-only. Logged-out visitors are sent to
// /login and brought back here afterwards.
export default function RequireAuth({ children }) {
  const { isAuthed, authLoading } = useApp();
  const location = useLocation();

  if (authLoading) return <div className="min-h-[50vh]" aria-busy="true" />;
  if (!isAuthed) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  return children;
}
