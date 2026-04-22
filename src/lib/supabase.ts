import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith("http"),
);

const NOT_CONFIGURED_MESSAGE =
  "Supabase not configured. Copy .env.example to .env.local, set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart the dev server.";


if (!isSupabaseConfigured) {
  console.warn(NOT_CONFIGURED_MESSAGE);
}

function createSupabaseStub() {
  const err = new Error(NOT_CONFIGURED_MESSAGE);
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

export const supabaseNotConfiguredMessage = NOT_CONFIGURED_MESSAGE;
