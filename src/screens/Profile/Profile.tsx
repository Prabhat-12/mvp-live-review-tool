import { useEffect, useState } from "react";
import { LogOut, Mail, User as UserIcon } from "lucide-react";
import toast from "react-hot-toast";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import { Breadcrumb } from "../../components/Breadcrumb";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Separator } from "../../components/ui/separator";
import { useAuth } from "../../contexts/AuthContext";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";

function getInitials(name: string | undefined): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function Profile(): JSX.Element {
  const { user, signOut } = useAuth();

  const email = user?.email ?? "—";
  const avatarUrl = user?.user_metadata?.avatar_url as string | undefined;
  const metaName =
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    user?.email?.split("@")[0] ||
    "";

  const [displayName, setDisplayName] = useState(metaName);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(metaName);
  }, [metaName]);

  const handleSaveDisplayName = async () => {
    const trimmed = displayName.trim();
    if (!trimmed) {
      toast.error("Display name is required.");
      return;
    }
    if (!isSupabaseConfigured || !user) {
      toast.error("Sign in to update your display name.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.auth.updateUser({
      data: { full_name: trimmed },
    });
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Display name updated.");
  };

  const shownName = displayName.trim() || metaName || "—";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Profile" }]} />

      <div className="flex items-start gap-3">
        <UserIcon className="mt-0.5 h-7 w-7 text-amber-400" strokeWidth={1.75} />
        <div>
          <h1 className="text-sm font-semibold text-slate-900">Profile</h1>
          <p className="mt-1 text-xs text-slate-500">
            Your account information
          </p>
        </div>
      </div>

      <Separator />

      <Card className="border border-slate-200">
        <CardContent className="p-6">
          <div className="mb-6 flex items-center gap-6">
            <Avatar className="h-20 w-20">
              {avatarUrl && <AvatarImage src={avatarUrl} alt={shownName} />}
              <AvatarFallback className="bg-amber-400 text-2xl font-medium text-white">
                {getInitials(shownName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="mb-1 text-sm font-semibold text-slate-900">
                {shownName}
              </h2>
              <p className="text-sm text-slate-500">Creator account</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="profile-display-name"
                className="mb-2 block text-sm font-medium text-slate-900"
              >
                Display name
              </label>
              <div className="relative">
                <UserIcon
                  className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  strokeWidth={1.75}
                />
                <input
                  id="profile-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="How your name appears on comments"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
                />
              </div>
              <button
                type="button"
                onClick={() => void handleSaveDisplayName()}
                disabled={saving || displayName.trim() === metaName}
                className="mt-2 rounded-md bg-amber-400 px-3 py-2 text-xs font-medium text-slate-900 hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {saving ? "Saving…" : "Save display name"}
              </button>
              <p className="mt-1.5 text-xs text-slate-400">
                This name appears on comments and in Live now.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-900">
                Email
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  strokeWidth={1.75}
                />
                <input
                  type="email"
                  value={email}
                  readOnly
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-500"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-slate-200">
        <CardContent className="p-6">
          <div className="mb-4 flex items-start gap-3">
            <LogOut className="mt-0.5 h-5 w-5 text-slate-500" strokeWidth={1.75} />
            <div>
              <h2 className="mb-1 text-sm font-semibold text-slate-900">
                Sign out
              </h2>
              <p className="text-sm text-slate-500">
                End your current session. You can sign back in anytime.
              </p>
            </div>
          </div>

          <Button
            onClick={() => void signOut()}
            className="rounded-lg bg-amber-400 px-6 py-2.5 text-sm font-medium text-slate-900 hover:bg-amber-500"
          >
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
