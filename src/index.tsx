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

    // #region agent log
    const _dbgCallbackData = { hasCode: Boolean(code), hasHashToken: Boolean(hashAccessToken), hasError: Boolean(errorParam), search: window.location.search.slice(0, 50), hash: window.location.hash.slice(0, 30) };
    console.warn("[DEBUG a57fdd] AuthCallbackWrapper:", _dbgCallbackData);
    fetch('http://127.0.0.1:7254/ingest/4fb4882f-ec72-4bce-b37f-71747f86c432',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'a57fdd'},body:JSON.stringify({sessionId:'a57fdd',location:'index.tsx:callback',message:'AuthCallbackWrapper url state',data:_dbgCallbackData,hypothesisId:'H-F',timestamp:Date.now()})}).catch(()=>{});
    // #endregion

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
          window.location.replace("/");
        }
      });
    } else if (hashAccessToken) {
      // Implicit flow — token already in hash; Supabase client processes it via detectSessionInUrl
      // Listen for SIGNED_IN rather than polling getSession to avoid a race condition
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        // #region agent log
        console.warn("[DEBUG a57fdd] onAuthStateChange (implicit flow):", { event, hasSession: Boolean(session), email: session?.user?.email ?? null });
        fetch('http://127.0.0.1:7254/ingest/4fb4882f-ec72-4bce-b37f-71747f86c432',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'a57fdd'},body:JSON.stringify({sessionId:'a57fdd',location:'index.tsx:onAuthStateChange',message:'implicit flow auth state change',data:{event,hasSession:Boolean(session),emailDomain:session?.user?.email?.split('@')[1]??null},hypothesisId:'H-F',timestamp:Date.now()})}).catch(()=>{});
        // #endregion
        if (event === "SIGNED_IN" && session?.user) {
          subscription.unsubscribe();
          const email = session.user.email ?? "";
          if (applyDomainCheck(email)) {
            window.location.replace("/");
          }
        } else if (event === "INITIAL_SESSION" && !session) {
          subscription.unsubscribe();
          window.location.replace("/login");
        }
      });
    } else {
      // No code, no hash token — check for an existing session (e.g. page refresh)
      supabase.auth.getSession().then(({ data: { session } }) => {
        // #region agent log
        console.warn("[DEBUG a57fdd] getSession (no-token fallback):", { hasSession: Boolean(session) });
        fetch('http://127.0.0.1:7254/ingest/4fb4882f-ec72-4bce-b37f-71747f86c432',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'a57fdd'},body:JSON.stringify({sessionId:'a57fdd',location:'index.tsx:getSession',message:'no-token fallback getSession result',data:{hasSession:Boolean(session)},hypothesisId:'H-F',timestamp:Date.now()})}).catch(()=>{});
        // #endregion
        if (session) {
          window.location.replace("/");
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
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </NavigationProvider>
  </StrictMode>,
);
