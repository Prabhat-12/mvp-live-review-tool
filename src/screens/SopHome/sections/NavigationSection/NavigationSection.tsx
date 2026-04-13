import { ChevronsLeft, ChevronsRight, Home, Users, Activity, Settings, User } from "lucide-react";
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "../../../../components/ui/button";

interface NavigationSectionProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const NavigationSection = ({ isCollapsed, onToggleCollapse }: NavigationSectionProps): JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();

  const navigationItems = [
    {
      id: "home",
      label: "Home",
      IconComponent: Home,
      path: "/",
    },
    {
      id: "accounts",
      label: "Accounts",
      IconComponent: Users,
      path: "/accounts",
    },
    {
      id: "service-status",
      label: "Service Status",
      IconComponent: Activity,
      path: "/service-status",
    },
    {
      id: "system-tools",
      label: "System Tools",
      IconComponent: Settings,
      path: "/system-tools",
    },
  ];

  const bottomNavigationItems = [
    {
      id: "profile",
      label: "Profile",
      IconComponent: User,
      path: "/profile",
    },
  ];

  if (isCollapsed) {
    return (
      <nav className="flex flex-col w-16 h-full items-center py-6 relative border-r border-slate-200 bg-white">
        <div className="flex flex-col items-center gap-3">
          {navigationItems.map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              size="icon"
              onClick={() => navigate(item.path)}
              aria-label={item.label}
              className={`h-10 w-10 rounded-xl ${
                location.pathname === item.path
                  ? "bg-amber-400 text-slate-900 hover:bg-amber-500"
                  : "text-slate-400 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <item.IconComponent className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          ))}
        </div>

        <div className="flex-1" />

        <div className="flex flex-col items-center gap-3">
          {bottomNavigationItems.map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              size="icon"
              onClick={() => navigate(item.path)}
              aria-label={item.label}
              className={`h-10 w-10 rounded-xl ${
                location.pathname === item.path
                  ? "bg-amber-400 text-slate-900 hover:bg-amber-500"
                  : "text-slate-400 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <item.IconComponent className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          ))}

          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="h-10 w-10 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-900"
          >
            <ChevronsRight className="h-4 w-4" strokeWidth={1.75} />
          </Button>
        </div>
      </nav>
    );
  }

  return (
    <nav className="flex flex-col w-56 h-full items-start px-3 py-6 relative border-r border-slate-200 bg-white">
      <div className="flex flex-col w-full items-start gap-1">
        {navigationItems.map((item) => (
          <Button
            key={item.id}
            variant="ghost"
            onClick={() => navigate(item.path)}
            className={`justify-start h-10 flex items-center gap-2 px-3 py-2 w-full rounded-xl text-sm ${
              location.pathname === item.path
                ? "bg-amber-400 text-slate-900 hover:bg-amber-500 font-medium"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium"
            }`}
          >
            <item.IconComponent className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            {item.label}
          </Button>
        ))}
      </div>

      <div className="flex-1" />

      <div className="flex flex-col w-full items-start gap-1">
        {bottomNavigationItems.map((item) => (
          <Button
            key={item.id}
            variant="ghost"
            onClick={() => navigate(item.path)}
            className={`justify-start h-10 flex items-center gap-2 px-3 py-2 w-full rounded-xl text-sm ${
              location.pathname === item.path
                ? "bg-amber-400 text-slate-900 hover:bg-amber-500 font-medium"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium"
            }`}
          >
            <item.IconComponent className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            {item.label}
          </Button>
        ))}

        <div className="w-full border-t border-slate-200 pt-3 mt-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="h-10 w-10 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-900"
          >
            <ChevronsLeft className="h-4 w-4" strokeWidth={1.75} />
          </Button>
        </div>
      </div>
    </nav>
  );
};
