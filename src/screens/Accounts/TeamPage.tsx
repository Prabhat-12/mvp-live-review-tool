import { Users } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

export function TeamPage() {
  const { user } = useAuth();
  const email = user?.email ?? "—";
  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ??
    email.split("@")[0] ??
    "—";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 sm:px-6 lg:px-8">
      <div className="flex items-start gap-3">
        <Users className="mt-0.5 h-7 w-7 text-amber-400" strokeWidth={1.75} />
        <div>
          <h1 className="text-sm font-semibold text-slate-900">Team</h1>
          <p className="mt-1 text-xs text-slate-500">
            Organization and team management is coming soon.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs text-slate-600">
          You will be able to create organizations, invite members, and assign
          roles so each company only sees its own review projects.
        </p>
      </div>

      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4">
        <p className="text-xs font-medium text-slate-700">Signed in as</p>
        <p className="mt-1 text-sm font-semibold text-slate-900">{displayName}</p>
        <p className="text-xs text-slate-500">{email}</p>
      </div>
    </div>
  );
}
