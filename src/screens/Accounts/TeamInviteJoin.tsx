import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Users } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";

type InviteRow = {
  id: string;
  org_id: string;
  email: string;
  status: string;
  organizations:
    | { name: string }
    | { name: string }[]
    | null;
};

function orgNameFromInvite(invite: InviteRow | null): string {
  const org = invite?.organizations;
  if (!org) return "team";
  if (Array.isArray(org)) return org[0]?.name ?? "team";
  return org.name ?? "team";
}

export function TeamInviteJoin() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [invite, setInvite] = useState<InviteRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accepting, setAccepting] = useState(false);

  useEffect(() => {
    if (!token || !isSupabaseConfigured) {
      setLoading(false);
      setError(
        !token
          ? "Invalid invite link."
          : "Configure Supabase to accept team invites.",
      );
      return;
    }

    let cancelled = false;
    setLoading(true);
    void supabase
      .from("organization_invites")
      .select("id, org_id, email, status, organizations(name)")
      .eq("token", token)
      .maybeSingle()
      .then(({ data, error: fetchErr }) => {
        if (cancelled) return;
        setLoading(false);
        if (fetchErr || !data) {
          setError("Invite link is invalid or no longer active.");
          return;
        }
        if (data.status !== "pending") {
          setError(
            data.status === "accepted"
              ? "This invite has already been accepted."
              : "This invite is no longer valid.",
          );
          return;
        }
        setInvite(data as unknown as InviteRow);
        setError(null);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleAccept = async () => {
    if (!invite || !user?.id || !token) return;
    setAccepting(true);

    const { data: existing } = await supabase
      .from("organization_members")
      .select("org_id")
      .eq("org_id", invite.org_id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!existing) {
      const { error: memErr } = await supabase
        .from("organization_members")
        .insert({
          org_id: invite.org_id,
          user_id: user.id,
          email: user.email ?? invite.email,
          role: "member",
        });
      if (memErr) {
        setAccepting(false);
        toast.error(memErr.message);
        return;
      }
    }

    const { error: updErr } = await supabase
      .from("organization_invites")
      .update({ status: "accepted" })
      .eq("id", invite.id);

    setAccepting(false);
    if (updErr) {
      toast.error(updErr.message);
      return;
    }

    toast.success("You’ve joined the team.");
    navigate("/accounts", { replace: true });
  };

  const orgName = orgNameFromInvite(invite);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-8 sm:px-6">
      <div className="flex items-start gap-3">
        <Users className="mt-0.5 h-7 w-7 text-amber-400" strokeWidth={1.75} />
        <div>
          <h1 className="text-sm font-semibold text-slate-900">
            Team invitation
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Accept to join this organization on Markd.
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

      {!loading && !error && invite ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs text-slate-500">You’re invited to join</p>
          <p className="mt-1 text-base font-semibold text-slate-900">
            {orgName}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Invite sent to <span className="font-medium text-slate-700">{invite.email}</span>
          </p>
          {user?.email &&
          user.email.toLowerCase() !== invite.email.toLowerCase() ? (
            <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-slate-800">
              You’re signed in as {user.email}. You can still accept this
              invite.
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => void handleAccept()}
            disabled={accepting}
            className="mt-5 w-full rounded-md bg-amber-400 px-3 py-2 text-xs font-medium text-slate-900 hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {accepting ? "Joining…" : "Accept invite"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
