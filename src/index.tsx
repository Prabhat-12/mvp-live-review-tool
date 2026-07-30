import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Profile } from "./screens/Profile/Profile";
import { LoginPage } from "./screens/LoginPage/LoginPage";
import { TeamPage } from "./screens/Accounts/TeamPage";
import { TeamInviteJoin } from "./screens/Accounts/TeamInviteJoin";
import { MVPReviewHome } from "./screens/MvpLiveReview/pages/MVPReviewHome.tsx";
import { ReviewSession } from "./screens/MvpLiveReview/pages/ReviewSession.tsx";
import { MagicLinkJoin } from "./screens/MvpLiveReview/pages/MagicLinkJoin.tsx";
import { AppShell } from "./components/AppShell";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { EnvBadge } from "./components/EnvBadge";
import {
  supabase,
  isSupabaseConfigured,
  supabaseNotConfiguredMessage,
} from "./lib/supabase";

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

    const fromPath: string =
      (window.history.state as { usr?: { from?: { pathname?: string } } } | null)
        ?.usr?.from?.pathname ?? "/";

    if (errorParam) {
      setError(errorDescription || errorParam);
      return;
    }

    if (code) {
      supabase.auth.exchangeCodeForSession(code).then(({ error: exchangeError }) => {
        if (exchangeError) {
          setError(exchangeError.message);
          return;
        }
        window.location.replace(fromPath);
      });
    } else if (hashAccessToken) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_IN" && session?.user) {
          subscription.unsubscribe();
          window.location.replace(fromPath);
        } else if (event === "INITIAL_SESSION" && !session) {
          subscription.unsubscribe();
          window.location.replace("/login");
        }
      });
    } else {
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
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100">
        <p className="mb-2 text-sm text-red-800">Sign in failed</p>
        <p className="mb-4 max-w-md text-center text-xs text-slate-500">
          {error}
        </p>
        <a href="/login" className="text-sm font-medium text-slate-700 hover:underline">
          Return to login
        </a>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-amber-500" />
    </div>
  );
}

createRoot(document.getElementById("app") as HTMLElement).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <EnvBadge />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/callback" element={<AuthCallbackWrapper />} />
          <Route
            path="/join/:projectId/:token"
            element={<MagicLinkJoin />}
          />

          <Route
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<MVPReviewHome />} />
            <Route path="project/:projectId" element={<ReviewSession />} />
            <Route path="accounts" element={<TeamPage />} />
            <Route path="accounts/join/:token" element={<TeamInviteJoin />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
