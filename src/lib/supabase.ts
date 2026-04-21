import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith("http"),
);

const NOT_CONFIGURED_MESSAGE =
  "Supabase not configured. Copy .env.example to .env.local, set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart the dev server.";

// #region agent log
const _dbgSupabaseConfigData = {
  urlSet: Boolean(supabaseUrl),
  urlLength: supabaseUrl.length,
  urlStartsHttp: supabaseUrl.startsWith("http"),
  keySet: Boolean(supabaseAnonKey),
  keyLength: supabaseAnonKey.length,
  isConfigured: isSupabaseConfigured,
};
console.warn("[DEBUG a57fdd] supabase.ts config check:", _dbgSupabaseConfigData);
fetch('http://127.0.0.1:7254/ingest/4fb4882f-ec72-4bce-b37f-71747f86c432',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'a57fdd'},body:JSON.stringify({sessionId:'a57fdd',location:'supabase.ts:7',message:'supabase config check at module init',data:_dbgSupabaseConfigData,hypothesisId:'H-A,H-B,H-C,H-D,H-E',timestamp:Date.now()})}).catch(()=>{});
// #endregion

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
