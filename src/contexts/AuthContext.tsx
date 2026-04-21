import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User, Session } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signInWithOAuth: (
    provider?: "google",
  ) => Promise<{ data: unknown; error: { message: string } | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth
      .getSession()
      .then(({ data: { session: s } }) => {
        setSession(s);
        setUser(s?.user ?? null);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithOAuth = async (provider: "google" = "google") => {
    if (!isSupabaseConfigured) {
      // #region agent log
      console.warn("[DEBUG a57fdd] AuthContext: signInWithOAuth hit NOT_CONFIGURED path", { provider, origin: window.location.origin });
      fetch('http://127.0.0.1:7254/ingest/4fb4882f-ec72-4bce-b37f-71747f86c432',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'a57fdd'},body:JSON.stringify({sessionId:'a57fdd',location:'AuthContext.tsx:55',message:'signInWithOAuth hit not-configured path',data:{provider,origin:window.location.origin},hypothesisId:'H-A,H-B,H-C,H-D',timestamp:Date.now()})}).catch(()=>{});
      // #endregion
      return {
        data: null,
        error: {
          message:
            "Supabase is not configured. See .env.local and restart the dev server.",
        },
      };
    }
    return supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{ user, session, loading, signInWithOAuth, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context)
    throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
