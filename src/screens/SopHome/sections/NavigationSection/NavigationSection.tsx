import { ChevronDown as ChevronDownIcon, ChevronsLeft, ChevronsRight, Chrome as Home, Users, Activity, Settings, User, Circle, RefreshCw, FileText } from "lucide-react";
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "../../../../components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../../../components/ui/collapsible";

interface NavigationSectionProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const NavigationSection = ({ isCollapsed, onToggleCollapse }: NavigationSectionProps): JSX.Element => {
  const [isSystemToolsOpen, setIsSystemToolsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navigationItems = [
    {
      id: "home",
      label: "Home",
      IconComponent: Home,
      path: "/",
      hasDropdown: false,
    },
    {
      id: "accounts",
      label: "Accounts",
      IconComponent: Users,
      path: "/accounts",
      hasDropdown: false,
    },
    {
      id: "service-status",
      label: "Service Status",
      IconComponent: Activity,
      path: "/service-status",
      hasDropdown: false,
    },
    {
      id: "system-tools",
      label: "System Tools",
      IconComponent: Settings,
      path: "",
      hasDropdown: true,
    },
  ];

  const systemToolsItems = [
    {
      id: "status-update-tool",
      label: "Status Update Tool",
      IconComponent: RefreshCw,
      path: "/status-update-tool",
    },
    {
      id: "task-history-log",
      label: "Task History Log",
      IconComponent: FileText,
      path: "/task-history-log",
    },
  ];

  const bottomNavigationItems = [
    {
      id: "profile",
      label: "Profile",
      IconComponent: User,
      path: "/profile",
      hasDropdown: false,
    },
  ];

  if (isCollapsed) {
    return (
      <nav className="flex flex-col w-16 h-full items-center py-7 relative border-r [border-right-style:solid] border-[#0000001a]">
        <div className="flex flex-col items-center gap-4 relative flex-[0_0_auto]">
          {navigationItems.filter(item => !item.hasDropdown).map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              size="icon"
              onClick={() => item.path && navigate(item.path)}
              className={`w-10 h-10 p-0 rounded ${
                location.pathname === item.path ? "bg-[#fdb02299]" : "bg-white"
              }`}
            >
              <item.IconComponent className="w-5 h-5 text-[#1e1e1e]" />
            </Button>
          ))}

          {systemToolsItems.map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              size="icon"
              onClick={() => navigate(item.path)}
              className={`w-10 h-10 p-0 rounded ${
                location.pathname === item.path ? "bg-[#fdb02299]" : "bg-white"
              }`}
            >
              <item.IconComponent className="w-5 h-5 text-[#1e1e1e]" />
            </Button>
          ))}
        </div>

        <div className="flex-1" />

        <div className="flex flex-col items-center gap-4 relative flex-[0_0_auto]">
          {bottomNavigationItems.map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              size="icon"
              onClick={() => navigate(item.path)}
              className={`w-10 h-10 p-0 rounded ${
                location.pathname === item.path ? "bg-[#fdb02299]" : "bg-white"
              }`}
            >
              <item.IconComponent className="w-5 h-5 text-[#1e1e1e]" />
            </Button>
          ))}

          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="w-10 h-10 p-0 rounded"
          >
            <ChevronsRight className="w-5 h-5 text-[#1e1e1e]" />
          </Button>
        </div>
      </nav>
    );
  }

  return (
    <nav className="flex flex-col w-60 h-full items-start px-3.5 py-7 relative border-r [border-right-style:solid] border-[#0000001a]">
      <div className="flex flex-col w-[212px] items-start gap-4 relative flex-[0_0_auto]">
        {navigationItems.map((item) =>
          item.hasDropdown ? (
            <Collapsible
              key={item.id}
              open={isSystemToolsOpen}
              onOpenChange={setIsSystemToolsOpen}
              className="w-full"
            >
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="justify-start h-auto flex items-center p-1.5 relative self-stretch w-full flex-[0_0_auto] rounded bg-white"
                >
                  <div className="inline-flex items-center gap-2.5 relative flex-[0_0_auto]">
                    <item.IconComponent className="relative w-5 h-5 text-[#1e1e1e]" />
                    <div className="font-medium text-[#1e1e1e] text-sm relative w-fit [font-family:'Inter',Helvetica] tracking-[0] leading-[normal]">
                      {item.label}
                    </div>
                  </div>
                  <ChevronDownIcon className={`relative w-5 h-5 ml-auto transition-transform ${isSystemToolsOpen ? 'rotate-180' : ''}`} />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="pl-6 pt-2 space-y-2">
                <Button
                  variant="ghost"
                  onClick={() => navigate("/status-update-tool")}
                  className={`justify-start h-auto flex items-center gap-2.5 p-1.5 w-full rounded text-sm [font-family:'Inter',Helvetica] ${
                    location.pathname === "/status-update-tool" ? "bg-[#fdb02299] font-medium" : "font-normal text-[#1e1e1e]"
                  }`}
                >
                  <Circle className="w-2 h-2 fill-current" />
                  Status Update Tool
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => navigate("/task-history-log")}
                  className={`justify-start h-auto flex items-center gap-2.5 p-1.5 w-full rounded text-sm [font-family:'Inter',Helvetica] ${
                    location.pathname === "/task-history-log" ? "bg-[#fdb02299] font-medium" : "font-normal text-[#1e1e1e]"
                  }`}
                >
                  <Circle className="w-2 h-2 fill-current" />
                  Task History Log
                </Button>
              </CollapsibleContent>
            </Collapsible>
          ) : (
            <Button
              key={item.id}
              variant="ghost"
              onClick={() => navigate(item.path)}
              className={`justify-start gap-2.5 h-auto flex items-center p-1.5 relative self-stretch w-full flex-[0_0_auto] rounded ${
                location.pathname === item.path ? "bg-[#fdb02299]" : "bg-white"
              }`}
            >
              <item.IconComponent className="relative w-5 h-5 text-[#1e1e1e]" />
              <div className="relative w-fit mt-[-0.50px] [font-family:'Inter',Helvetica] font-medium text-[#1e1e1e] text-sm tracking-[0] leading-[normal]">
                {item.label}
              </div>
            </Button>
          ),
        )}
      </div>

      <div className="flex-1" />

      <div className="flex flex-col w-[212px] items-start gap-4 relative flex-[0_0_auto]">
        {bottomNavigationItems.map((item) => (
          <Button
            key={item.id}
            variant="ghost"
            onClick={() => navigate(item.path)}
            className={`justify-start gap-2.5 h-auto flex items-center p-1.5 relative self-stretch w-full flex-[0_0_auto] rounded ${
              location.pathname === item.path ? "bg-[#fdb02299]" : "bg-white"
            }`}
          >
            <item.IconComponent className="relative w-5 h-5 text-[#1e1e1e]" />
            <div className="relative w-fit mt-[-0.50px] [font-family:'Inter',Helvetica] font-medium text-[#1e1e1e] text-sm tracking-[0] leading-[normal]">
              {item.label}
            </div>
          </Button>
        ))}

        <div className="w-full border-t border-[#0000001a] pt-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="w-10 h-10 p-0 rounded mx-auto block"
          >
            <ChevronsLeft className="w-5 h-5 text-[#1e1e1e]" />
          </Button>
        </div>
      </div>
    </nav>
  );
};
