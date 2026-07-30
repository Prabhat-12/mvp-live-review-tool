import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MessageSquare, PenLine, Radio } from "lucide-react";
import { MarkdLogo } from "../../../components/MarkdLogo";
import { PRODUCT_NAME } from "../../../components/AppShell";
import { isSupabaseConfigured, supabase } from "../../../lib/supabase";

export function MagicLinkJoin() {
  const { projectId, token } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [projectName, setProjectName] = useState<string | null>(null);
  const [projectDescription, setProjectDescription] = useState<string | null>(
    null,
  );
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
      setProjectDescription(null);
      return;
    }
    let cancelled = false;
    setBusy(true);
    void supabase
      .from("projects")
      .select("id, name, description, invite_token")
      .eq("id", projectId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        setBusy(false);
        if (error || !data) {
          setLinkError("Invite link is invalid or no longer active.");
          setProjectName(null);
          setProjectDescription(null);
          return;
        }
        if (data.invite_token !== token) {
          setLinkError("Invite token does not match this project.");
          setProjectName(null);
          setProjectDescription(null);
          return;
        }
        setLinkError(null);
        setProjectName(data.name ?? "Project");
        setProjectDescription(
          typeof data.description === "string" && data.description.trim()
            ? data.description.trim()
            : null,
        );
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
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <MarkdLogo variant="accent" size="md" />
          <span className="text-sm font-medium text-slate-900">{PRODUCT_NAME}</span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-0 p-4 sm:flex-row sm:items-stretch sm:p-8">
        <section className="flex w-full flex-col justify-center rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:w-[48%] sm:rounded-r-none sm:border-r-0 sm:p-8">
          <span className="inline-flex w-fit rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-slate-900">
            Guest review — no account required
          </span>

          <h1 className="mt-4 text-xl font-semibold text-slate-900">
            {busy && !projectName && !linkError
              ? "Opening invite…"
              : projectName
                ? `Join ${projectName}`
                : "Join review session"}
          </h1>

          {projectDescription ? (
            <p className="mt-2 text-sm text-slate-600">{projectDescription}</p>
          ) : (
            <p className="mt-2 text-sm text-slate-500">
              You’ve been invited to leave feedback on a live product.
            </p>
          )}

          {linkError ? (
            <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {linkError}
            </p>
          ) : null}

          <label className="mt-5 block text-xs font-medium text-slate-700">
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
            disabled={Boolean(linkError)}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300 disabled:opacity-50"
          />
          <p className="mt-1.5 text-[11px] text-slate-400">
            Your name appears on comments you leave.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleJoin}
              disabled={!canContinue || busy}
              className="rounded-md bg-amber-400 px-3 py-2 text-xs font-medium text-slate-900 transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Join now
            </button>
            <Link
              to="/login"
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 transition hover:bg-slate-50"
            >
              Sign in instead
            </Link>
          </div>
        </section>

        <aside className="mt-4 flex w-full flex-col justify-center gap-6 rounded-xl bg-[#0a0a0f] p-5 text-white sm:mt-0 sm:w-[52%] sm:rounded-l-none sm:p-8">
          <img
            src="/branding/signup-hero.png"
            alt=""
            className="hidden w-full max-w-sm self-center object-contain sm:block"
            draggable={false}
          />
          <div>
            <h2 className="text-sm font-semibold text-white">
              What you can do in this session
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              <li className="flex items-start gap-3">
                <MessageSquare
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                  strokeWidth={1.75}
                />
                <span className="text-xs text-slate-300">
                  Pin comments directly on the live app
                </span>
              </li>
              <li className="flex items-start gap-3">
                <PenLine
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                  strokeWidth={1.75}
                />
                <span className="text-xs text-slate-300">
                  Draw to highlight issues on screen
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Radio
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                  strokeWidth={1.75}
                />
                <span className="text-xs text-slate-300">
                  See feedback appear in real time with the team
                </span>
              </li>
            </ul>
            <p className="mt-5 text-xs text-slate-400">
              No account needed — just enter your name and join.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}
