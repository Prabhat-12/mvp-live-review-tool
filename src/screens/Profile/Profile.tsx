import { LogOut, Mail, User as UserIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import { Breadcrumb } from "../../components/Breadcrumb";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { ScrollArea } from "../../components/ui/scroll-area";
import { Separator } from "../../components/ui/separator";
import { NavigationSection } from "../SopHome/sections/NavigationSection/NavigationSection";
import { useNavigation } from "../../contexts/NavigationContext";
import { useAuth } from "../../contexts/AuthContext";

function getInitials(name: string | undefined): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export const Profile = (): JSX.Element => {
  const { isCollapsed, setIsCollapsed } = useNavigation();
  const { user, signOut } = useAuth();

  const fullName =
    user?.user_metadata?.full_name ?? user?.email?.split("@")[0] ?? "—";
  const email = user?.email ?? "—";
  const avatarUrl = user?.user_metadata?.avatar_url as string | undefined;

  return (
    <div className="flex flex-col w-full h-screen bg-white overflow-hidden">
      <header className="flex items-center gap-4 px-5 py-3 border-b border-slate-200 flex-shrink-0">
        <img
          src="/LPL Black logo.png"
          alt="Little Place Labs Logo"
          className="w-10 h-10 object-contain"
        />
        <h1 className="font-medium text-slate-900 text-base">
          Solidify Operations Portal
        </h1>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <NavigationSection isCollapsed={isCollapsed} onToggleCollapse={() => setIsCollapsed(!isCollapsed)} />
        <ScrollArea className="w-full h-full">
          <div className="flex flex-col gap-6 p-7 bg-white">
            <Breadcrumb items={[{ label: "Home", path: "/" }, { label: "Profile" }]} />

            <div className="max-w-3xl">
              <div className="flex items-start gap-3 mb-6">
                <UserIcon className="w-7 h-7 text-amber-400 mt-1" strokeWidth={1.75} />
                <div className="flex flex-col gap-1">
                  <h1 className="font-semibold text-slate-900 text-xl">
                    Profile Settings
                  </h1>
                  <p className="font-normal text-slate-500 text-sm">
                    Your account information, managed via Google
                  </p>
                </div>
              </div>

              <Separator className="mb-6" />

              <Card className="border border-slate-200 mb-6">
                <CardContent className="p-6">
                  <div className="flex items-center gap-6 mb-6">
                    <Avatar className="w-20 h-20">
                      {avatarUrl && (
                        <AvatarImage src={avatarUrl} alt={fullName} />
                      )}
                      <AvatarFallback className="bg-amber-400 text-white text-2xl font-medium">
                        {getInitials(fullName)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h2 className="font-semibold text-slate-900 text-sm mb-1">
                        {fullName}
                      </h2>
                      <p className="font-normal text-slate-500 text-sm">
                        Team Member
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="font-medium text-slate-900 text-sm mb-2 block">
                        Full Name
                      </label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" strokeWidth={1.75} />
                        <input
                          type="text"
                          value={fullName}
                          readOnly
                          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-medium text-slate-900 text-sm mb-2 block">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" strokeWidth={1.75} />
                        <input
                          type="email"
                          value={email}
                          readOnly
                          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-500"
                        />
                      </div>
                    </div>

                    <p className="text-xs text-slate-400">
                      Name and email are managed by your Google account and cannot be edited here.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-slate-200">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3 mb-4">
                    <LogOut className="w-5 h-5 text-slate-500 mt-0.5" strokeWidth={1.75} />
                    <div>
                      <h2 className="font-semibold text-slate-900 text-sm mb-1">
                        Sign Out
                      </h2>
                      <p className="font-normal text-slate-500 text-sm">
                        End your current session. You can sign back in anytime with your LPL Google account.
                      </p>
                    </div>
                  </div>

                  <Button
                    onClick={() => signOut()}
                    className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-6 py-2.5 rounded-lg font-medium text-sm"
                  >
                    Sign Out
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
