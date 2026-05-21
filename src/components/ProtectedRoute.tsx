import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function isGuestReviewerPath(pathname: string): boolean {
  if (!/^\/project\/[^/]+$/.test(pathname)) return false;
  if (typeof localStorage === "undefined") return false;
  return Boolean(localStorage.getItem("reviewer_name")?.trim());
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const guestReviewer = !user && isGuestReviewerPath(location.pathname);

  if (loading && !guestReviewer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-amber-500" />
      </div>
    );
  }

  if (!user && !guestReviewer) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
