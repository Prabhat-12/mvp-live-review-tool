import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Accounts } from "./screens/Accounts/Accounts";
import { ServiceStatus } from "./screens/ServiceStatus/ServiceStatus";
import { SopHome } from "./screens/SopHome/SopHome";
import { StatusUpdateTool } from "./screens/StatusUpdateTool/StatusUpdateTool";
import { SystemTools } from "./screens/SystemTools/SystemTools";
import { TaskHistoryLog } from "./screens/TaskHistoryLog/TaskHistoryLog";
import { Profile } from "./screens/Profile/Profile";
import { LoginPage } from "./screens/LoginPage/LoginPage";
import { MvpLiveReview } from "./screens/MvpLiveReview/MvpLiveReview.tsx";
import { MagicLinkJoin } from "./screens/MvpLiveReview/pages/MagicLinkJoin.tsx";
import { NavigationProvider } from "./contexts/NavigationContext";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { EnvBadge } from "./components/EnvBadge";
import {
  supabase,
  isSupabaseConfigured,
  supabaseNotConfiguredMessage,
} from "./lib/supabase";

const LPL_DOMAIN = "@littleplace.com";

function AuthCallbackWrapper() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setError(supabaseNotConfiguredMessage);
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const errorParam = params.get("error");
    const errorDescription = params.get("error_description");
    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const hashAccessToken = hashParams.get("access_token");

    // Restore the page the user was trying to reach before being redirected to login
    const fromPath: string =
      (window.history.state as { usr?: { from?: { pathname?: string } } } | null)
        ?.usr?.from?.pathname ?? "/";

    if (errorParam) {
      setError(errorDescription || errorParam);
      return;
    }

    const applyDomainCheck = (email: string): boolean => {
      if (!email.endsWith(LPL_DOMAIN)) {
        supabase.auth.signOut();
        setError(
          "Access is restricted to LPL team members. Please use your @littleplace.com Google account.",
        );
        return false;
      }
      return true;
    };

    if (code) {
      // PKCE flow — exchange code for session
      supabase.auth.exchangeCodeForSession(code).then(({ data, error: exchangeError }) => {
        if (exchangeError) {
          setError(exchangeError.message);
          return;
        }
        const email = data?.user?.email ?? "";
        if (applyDomainCheck(email)) {
          window.location.replace(fromPath);
        }
      });
    } else if (hashAccessToken) {
      // Implicit flow — token already in hash; Supabase client processes it via detectSessionInUrl
      // Listen for SIGNED_IN rather than polling getSession to avoid a race condition
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_IN" && session?.user) {
          subscription.unsubscribe();
          const email = session.user.email ?? "";
          if (applyDomainCheck(email)) {
            window.location.replace(fromPath);
          }
        } else if (event === "INITIAL_SESSION" && !session) {
          subscription.unsubscribe();
          window.location.replace("/login");
        }
      });
    } else {
      // No code, no hash token — check for an existing session (e.g. page refresh)
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) {
          window.location.replace(fromPath);
        } else {
          window.location.replace("/login");
        }
      });
    }
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950">
        <p className="mb-2 text-sm text-red-400">Sign in failed</p>
        <p className="mb-4 max-w-md text-center text-xs text-slate-400">
          {error}
        </p>
        <a href="/login" className="text-sm text-blue-400 hover:underline">
          Return to login
        </a>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950">
      <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-amber-500" />
    </div>
  );
}

createRoot(document.getElementById("app") as HTMLElement).render(
  <StrictMode>
    <NavigationProvider>
      <BrowserRouter>
        <AuthProvider>
          <EnvBadge />
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/auth/callback" element={<AuthCallbackWrapper />} />
            <Route
              path="/mvp-review/join/:projectId/:token"
              element={<MagicLinkJoin />}
            />

            {/* Protected routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <SopHome />
                </ProtectedRoute>
              }
            />
            <Route
              path="/accounts"
              element={
                <ProtectedRoute>
                  <Accounts />
                </ProtectedRoute>
              }
            />
            <Route
              path="/service-status"
              element={
                <ProtectedRoute>
                  <ServiceStatus />
                </ProtectedRoute>
              }
            />
            <Route
              path="/system-tools"
              element={
                <ProtectedRoute>
                  <SystemTools />
                </ProtectedRoute>
              }
            />
            <Route
              path="/status-update-tool"
              element={
                <ProtectedRoute>
                  <StatusUpdateTool />
                </ProtectedRoute>
              }
            />
            <Route
              path="/task-history-log"
              element={
                <ProtectedRoute>
                  <TaskHistoryLog />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mvp-review/*"
              element={
                <ProtectedRoute>
                  <MvpLiveReview />
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </NavigationProvider>
  </StrictMode>,
);
