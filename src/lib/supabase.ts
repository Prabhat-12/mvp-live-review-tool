import { createClient } from "@supabase/supabase-js";

function readEnv(key: string): string {
  const raw = import.meta.env[key];
  return typeof raw === "string" ? raw.trim() : "";
}

const supabaseUrl = readEnv("VITE_SUPABASE_URL");
const supabaseAnonKey =
  readEnv("VITE_SUPABASE_ANON_KEY") ||
  readEnv("VITE_SUPABASE_PUBLISHABLE_KEY");

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith("http"),
);

export const supabaseNotConfiguredMessage =
  "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local, then restart the dev server (npm run dev).";

if (!isSupabaseConfigured && import.meta.env.DEV) {
  console.warn(supabaseNotConfiguredMessage);
}

function createSupabaseStub() {
  const err = new Error(supabaseNotConfiguredMessage);
  (err as Error & { code: string }).code = "SUPABASE_NOT_CONFIGURED";
  const reject = () => Promise.reject(err);
  const throwNow = () => {
    throw err;
  };
  return {
    auth: new Proxy(
      {},
      { get: () => reject },
    ) as unknown as ReturnType<typeof createClient>["auth"],
    from: throwNow as unknown as ReturnType<typeof createClient>["from"],
    rpc: throwNow as unknown as ReturnType<typeof createClient>["rpc"],
    functions: { invoke: reject } as unknown as ReturnType<
      typeof createClient
    >["functions"],
  } as unknown as ReturnType<typeof createClient>;
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createSupabaseStub();
