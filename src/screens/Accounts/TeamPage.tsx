import { useCallback, useEffect, useState } from "react";
import { Copy, Link2, UserPlus, Users } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";

type Org = { id: string; name: string };
type Member = {
  user_id: string;
  email: string | null;
  role: string;
  created_at: string;
};
type Invite = {
  id: string;
  email: string;
  token: string;
  status: string;
  created_at: string;
};

export function TeamPage() {
  const { user } = useAuth();
  const email = user?.email ?? "—";
  const displayName =
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    email.split("@")[0] ||
    "—";

  const [org, setOrg] = useState<Org | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  const loadTeam = useCallback(async () => {
    if (!user?.id || !isSupabaseConfigured) {
      setLoading(false);
      setError(
        isSupabaseConfigured
          ? "Sign in to manage your team."
          : "Configure Supabase to use team invites.",
      );
      return;
    }

    setLoading(true);
    setError(null);

    const { data: memberships, error: memErr } = await supabase
      .from("organization_members")
      .select("org_id")
      .eq("user_id", user.id)
      .limit(1);

    if (memErr) {
      setLoading(false);
      setError(memErr.message);
      return;
    }

    let orgId = memberships?.[0]?.org_id as string | undefined;

    if (!orgId) {
      const prefix = email.includes("@") ? email.split("@")[0] : displayName;
      const orgName = `${prefix}'s team`;
      const { data: created, error: createErr } = await supabase
        .from("organizations")
        .insert({ name: orgName, created_by: user.id })
        .select("id, name")
        .single();

      if (createErr || !created) {
        setLoading(false);
        setError(createErr?.message ?? "Could not create team.");
        return;
      }

      const { error: joinErr } = await supabase
        .from("organization_members")
        .insert({
          org_id: created.id,
          user_id: user.id,
          email: user.email ?? null,
          role: "owner",
        });

      if (joinErr) {
        setLoading(false);
        setError(joinErr.message);
        return;
      }

      orgId = created.id as string;
      setOrg({ id: created.id as string, name: created.name as string });
    } else {
      const { data: orgRow, error: orgErr } = await supabase
        .from("organizations")
        .select("id, name")
        .eq("id", orgId)
        .maybeSingle();

      if (orgErr || !orgRow) {
        setLoading(false);
        setError(orgErr?.message ?? "Team not found.");
        return;
      }
      setOrg({ id: orgRow.id as string, name: orgRow.name as string });
    }

    const [{ data: memberRows }, { data: inviteRows }] = await Promise.all([
      supabase
        .from("organization_members")
        .select("user_id, email, role, created_at")
        .eq("org_id", orgId)
        .order("created_at", { ascending: true }),
      supabase
        .from("organization_invites")
        .select("id, email, token, status, created_at")
        .eq("org_id", orgId)
        .eq("status", "pending")
        .order("created_at", { ascending: false }),
    ]);

    setMembers((memberRows as Member[]) ?? []);
    setInvites((inviteRows as Invite[]) ?? []);
    setLoading(false);
  }, [user?.id, user?.email, email, displayName]);

  useEffect(() => {
    void loadTeam();
  }, [loadTeam]);

  const handleInvite = async () => {
    const trimmed = inviteEmail.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) {
      toast.error("Enter a valid email address.");
      return;
    }
    if (!org || !user?.id) return;

    setInviting(true);
    const token = crypto.randomUUID();
    const { error: invErr } = await supabase.from("organization_invites").insert({
      org_id: org.id,
      email: trimmed,
      token,
      status: "pending",
      invited_by: user.id,
    });
    setInviting(false);

    if (invErr) {
      toast.error(invErr.message);
      return;
    }

    setInviteEmail("");
    toast.success("Invite created. Copy the link to share.");
    void loadTeam();
  };

  const copyInviteLink = async (token: string) => {
    const url = `${window.location.origin}/accounts/join/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Invite link copied.");
    } catch {
      toast.error("Could not copy link.");
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 sm:px-6 lg:px-8">
      <div className="flex items-start gap-3">
        <Users className="mt-0.5 h-7 w-7 text-amber-400" strokeWidth={1.75} />
        <div>
          <h1 className="text-sm font-semibold text-slate-900">
            {org?.name ?? "Team"}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Invite teammates to collaborate on review projects.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-amber-500" />
        </div>
      ) : null}

      {!loading && error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          {error}
        </div>
      ) : null}

      {!loading && !error && org ? (
        <>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
              <h2 className="text-xs font-semibold text-slate-900">
                Invite member
              </h2>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              We’ll create a shareable link. Email delivery comes later — copy
              and send it yourself for now.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleInvite();
                }}
                placeholder="teammate@company.com"
                className="min-w-[200px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
              />
              <button
                type="button"
                onClick={() => void handleInvite()}
                disabled={inviting}
                className="rounded-md bg-amber-400 px-3 py-2 text-xs font-medium text-slate-900 hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {inviting ? "Creating…" : "Create invite"}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="text-xs font-semibold text-slate-900">
              Members ({members.length})
            </h2>
            <ul className="mt-3 divide-y divide-slate-100">
              {members.map((m) => (
                <li
                  key={m.user_id}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {m.user_id === user?.id
                        ? displayName
                        : m.email?.split("@")[0] ?? "Member"}
                      {m.user_id === user?.id ? (
                        <span className="ml-1.5 text-xs font-normal text-slate-400">
                          (you)
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {m.email ?? "—"}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                    {m.role}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="text-xs font-semibold text-slate-900">
              Pending invites ({invites.length})
            </h2>
            {invites.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                No pending invites yet.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {invites.map((inv) => (
                  <li
                    key={inv.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm text-slate-900">
                        {inv.email}
                      </p>
                      <p className="flex items-center gap-1 text-[11px] text-slate-400">
                        <Link2 className="h-3 w-3" strokeWidth={1.75} />
                        Pending
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void copyInviteLink(inv.token)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
                    >
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Copy link
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4">
            <p className="text-xs font-medium text-slate-700">Signed in as</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {displayName}
            </p>
            <p className="text-xs text-slate-500">{email}</p>
          </div>
        </>
      ) : null}
    </div>
  );
}
