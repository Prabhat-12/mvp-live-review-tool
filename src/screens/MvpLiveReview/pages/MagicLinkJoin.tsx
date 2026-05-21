import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PRODUCT_NAME } from "../../../components/AppShell";
import { isSupabaseConfigured, supabase } from "../../../lib/supabase";

export function MagicLinkJoin() {
  const { projectId, token } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [projectName, setProjectName] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);

  const canContinue = useMemo(
    () =>
      Boolean(
        projectId &&
          token &&
          name.trim().length >= 2 &&
          (!isSupabaseConfigured || !linkError),
      ),
    [projectId, token, name, linkError],
  );

  useEffect(() => {
    if (!projectId || !token) {
      setLinkError("Invalid invite link.");
      return;
    }
    if (!isSupabaseConfigured) {
      setLinkError(null);
      setProjectName("Demo project");
      return;
    }
    let cancelled = false;
    setBusy(true);
    void supabase
      .from("projects")
      .select("id, name, invite_token")
      .eq("id", projectId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        setBusy(false);
        if (error || !data) {
          setLinkError("Invite link is invalid or no longer active.");
          setProjectName(null);
          return;
        }
        if (data.invite_token !== token) {
          setLinkError("Invite token does not match this project.");
          setProjectName(null);
          return;
        }
        setLinkError(null);
        setProjectName(data.name ?? "Project");
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, token]);

  const handleJoin = () => {
    if (!projectId || !token || !canContinue) return;
    const reviewerName = name.trim();
    localStorage.setItem("reviewer_name", reviewerName);
    navigate(`/project/${projectId}?joined=1`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <header className="border-b border-slate-200 bg-white px-5 py-3">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-xs font-semibold text-slate-900"
            aria-hidden
          >
            MR
          </div>
          <span className="text-sm font-medium text-slate-900">{PRODUCT_NAME}</span>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center p-4">
        <div className="mx-auto w-full max-w-md rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h1 className="text-sm font-semibold text-slate-900">Join review session</h1>
          <div className="mt-1 flex items-center gap-1.5">
            {busy && !projectName && !linkError ? (
              <div className="h-3 w-3 animate-spin rounded-full border-b-2 border-amber-500" />
            ) : null}
            <p className="text-xs text-slate-500">
              {projectName ? `Project: ${projectName}` : "Opening invite link…"}
            </p>
          </div>

          {linkError ? (
            <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {linkError}
            </p>
          ) : null}

          <label className="mt-3 block text-xs font-medium text-slate-700">
            Your name
          </label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") handleJoin();
            }}
            autoComplete="name"
            placeholder="Enter your name"
            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
          />

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={handleJoin}
              disabled={!canContinue || busy}
              className="rounded-md bg-amber-400 px-3 py-2 text-xs font-medium text-slate-900 transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Join now
            </button>
            <a
              href="/login"
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 transition hover:bg-slate-50"
            >
              Sign in
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
