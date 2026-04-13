import { Lock, Mail, User as UserIcon } from "lucide-react";
import React from "react";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Breadcrumb } from "../../components/Breadcrumb";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { ScrollArea } from "../../components/ui/scroll-area";
import { Separator } from "../../components/ui/separator";
import { NavigationSection } from "../SopHome/sections/NavigationSection/NavigationSection";
import { useNavigation } from "../../contexts/NavigationContext";

export const Profile = (): JSX.Element => {
  const { isCollapsed, setIsCollapsed } = useNavigation();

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
                    Manage your account settings and preferences
                  </p>
                </div>
              </div>

              <Separator className="mb-6" />

              <Card className="border border-slate-200 mb-6">
                <CardContent className="p-6">
                  <div className="flex items-center gap-6 mb-6">
                    <Avatar className="w-20 h-20">
                      <AvatarFallback className="bg-amber-400 text-white text-2xl font-medium">
                        JD
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h2 className="font-semibold text-slate-900 text-sm font-semibold mb-1">
                        John Doe
                      </h2>
                      <p className="font-normal text-slate-500 text-sm">
                        Administrator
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
                          defaultValue="John Doe"
                          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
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
                          defaultValue="john.doe@solidify.com"
                          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-medium text-slate-900 text-sm mb-2 block">
                        Role
                      </label>
                      <input
                        type="text"
                        defaultValue="Administrator"
                        disabled
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mt-6">
                    <Button className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-6 py-2.5 rounded-lg font-medium text-sm">
                      Save Changes
                    </Button>
                    <Button
                      variant="outline"
                      className="px-6 py-2.5 rounded-lg font-medium text-sm border-slate-200"
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-slate-200">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3 mb-6">
                    <Lock className="w-5 h-5 text-slate-500 mt-0.5" strokeWidth={1.75} />
                    <div>
                      <h2 className="font-semibold text-slate-900 text-sm font-semibold mb-1">
                        Change Password
                      </h2>
                      <p className="font-normal text-slate-500 text-sm">
                        Update your password to keep your account secure
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="font-medium text-slate-900 text-sm mb-2 block">
                        Current Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" strokeWidth={1.75} />
                        <input
                          type="password"
                          placeholder="Enter current password"
                          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-medium text-slate-900 text-sm mb-2 block">
                        New Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" strokeWidth={1.75} />
                        <input
                          type="password"
                          placeholder="Enter new password"
                          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-medium text-slate-900 text-sm mb-2 block">
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" strokeWidth={1.75} />
                        <input
                          type="password"
                          placeholder="Confirm new password"
                          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  <Button className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-6 py-2.5 rounded-lg font-medium text-sm mt-6">
                    Update Password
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
