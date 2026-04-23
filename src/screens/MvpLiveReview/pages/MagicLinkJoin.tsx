import { useParams } from "react-router-dom";

export function MagicLinkJoin() {
  const { projectId, token } = useParams();

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-500">MagicLinkJoin placeholder</p>
      <p className="mt-1 text-xs text-slate-400">
        projectId: {projectId ?? "—"} · token: {token ?? "—"}
      </p>
    </div>
  );
}
