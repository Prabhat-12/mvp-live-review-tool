import {
  Activity,
  ChevronsLeft,
  ChevronsRight,
  Home,
  Settings,
  User,
  Users,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toolsRegistry } from "../../../../data/toolsRegistry";

interface NavigationSectionProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const globalNavItems = [
  { id: "home", IconComponent: Home, path: "/", label: "Home" },
  { id: "accounts", IconComponent: Users, path: "/accounts", label: "Accounts" },
  { id: "service-status", IconComponent: Activity, path: "/service-status", label: "Service Status" },
  { id: "system-tools", IconComponent: Settings, path: "/system-tools", label: "System Tools" },
];

const bottomNavItems = [
  { id: "profile", IconComponent: User, path: "/profile", label: "Profile" },
];

const systemToolsRoutes = [
  "/system-tools",
  "/status-update-tool",
  "/task-history-log",
  "/mvp-review",
];
const activeTools = toolsRegistry.filter((t) => t.status === "active");

export const NavigationSection = ({
  isCollapsed,
  onToggleCollapse,
}: NavigationSectionProps): JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();

  const isSystemToolsSection = systemToolsRoutes.some(
    (p) => location.pathname === p || location.pathname.startsWith(p + "/")
  );

  const isGlobalItemActive = (path: string) => {
    if (path === "/system-tools") return isSystemToolsSection;
    return location.pathname === path;
  };

  const showPrimaryPanel = isSystemToolsSection && !isCollapsed;

  return (
    <nav className="flex h-full border-r border-slate-200 bg-white flex-shrink-0">
      {/* Global strip — always visible */}
      <div className="flex flex-col w-12 h-full items-center py-4">
        <div className="flex flex-col items-center gap-1 w-full">
          {globalNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              aria-label={item.label}
              className={`flex items-center justify-center h-9 w-9 rounded-xl transition ${
                isGlobalItemActive(item.path)
                  ? "bg-amber-400 text-slate-900 hover:bg-amber-500"
                  : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              }`}
            >
              <item.IconComponent className="h-4 w-4" strokeWidth={1.75} />
            </button>
          ))}
        </div>

        <div className="flex-1" />

        <div className="flex flex-col items-center gap-1 w-full">
          {bottomNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              aria-label={item.label}
              className={`flex items-center justify-center h-9 w-9 rounded-xl transition ${
                isGlobalItemActive(item.path)
                  ? "bg-amber-400 text-slate-900 hover:bg-amber-500"
                  : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              }`}
            >
              <item.IconComponent className="h-4 w-4" strokeWidth={1.75} />
            </button>
          ))}

          <button
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex items-center justify-center h-9 w-9 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition mt-1"
          >
            {!isCollapsed && isSystemToolsSection ? (
              <ChevronsLeft className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <ChevronsRight className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* Primary panel — only when on System Tools section and not collapsed */}
      {showPrimaryPanel && (
        <div className="flex flex-col w-44 h-full border-l border-slate-100 py-4 px-2">
          <div className="flex flex-col gap-0.5 w-full">
            {activeTools.map((tool) => {
              const isToolActive =
                location.pathname === tool.path ||
                location.pathname.startsWith(`${tool.path}/`);
              return (
                <button
                  key={tool.id}
                  onClick={() => navigate(tool.path)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
                    isToolActive
                      ? "bg-amber-100 text-slate-900"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <tool.IconComponent
                    className={`h-4 w-4 shrink-0 ${
                      isToolActive ? "text-slate-900" : "text-slate-400"
                    }`}
                    strokeWidth={1.75}
                  />
                  <span className="truncate text-xs font-medium">{tool.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
};
