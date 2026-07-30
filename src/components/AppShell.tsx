import { Home, Users, User } from "lucide-react";
import { Outlet, useLocation, useMatch, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Toaster } from "react-hot-toast";
import { MobileWarningBanner } from "./MobileWarningBanner";
import { MarkdLogo } from "./MarkdLogo";
import { ScrollArea } from "./ui/scroll-area";
import { Breadcrumb } from "./Breadcrumb";
import { cn } from "../lib/utils";
import {
  MvpReviewShellProvider,
  useMvpReviewShell,
} from "../screens/MvpLiveReview/MvpReviewShellContext";

const PRODUCT_NAME = "Markd";
const PRODUCT_TAGLINE = "Pin feedback directly on the live app. In real time.";

const navItems = [
  { id: "projects", label: "Projects", path: "/", Icon: Home, end: true },
  { id: "team", label: "Team", path: "/accounts", Icon: Users, end: false },
  { id: "profile", label: "Profile", path: "/profile", Icon: User, end: false },
] as const;

function AppBreadcrumb() {
  const projectMatch = useMatch({ path: "/project/:projectId", end: true });
  const { sessionProjectTitle } = useMvpReviewShell();

  if (!projectMatch) return null;

  const items: { label: string; path?: string }[] = [
    { label: "Projects", path: "/" },
    { label: sessionProjectTitle ?? "Project" },
  ];

  return <Breadcrumb items={items} />;
}

function isNavActive(
  pathname: string,
  path: string,
  end: boolean,
): boolean {
  if (end) return pathname === path;
  return pathname === path || pathname.startsWith(`${path}/`);
}

function ShellLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const indexMatch = useMatch({ path: "/", end: true });
  const projectMatch = useMatch({ path: "/project/:projectId", end: true });
  const showBreadcrumb = projectMatch != null;
  const isGuestReviewer =
    !user &&
    Boolean(
      typeof localStorage !== "undefined" &&
        localStorage.getItem("reviewer_name")?.trim(),
    );

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-white">
      <header className="flex flex-shrink-0 items-center gap-3 border-b border-slate-200 px-5 py-3">
        <MarkdLogo variant="accent" size="md" />
        <h1 className="text-base font-medium tracking-tight text-slate-900">
          {PRODUCT_NAME}
        </h1>
      </header>

      <MobileWarningBanner />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {!isGuestReviewer ? (
        <nav
          className="flex w-12 flex-shrink-0 flex-col items-center border-r border-slate-200 bg-white py-4"
          aria-label="Main navigation"
        >
          {navItems.map((item) => {
            const active = isNavActive(location.pathname, item.path, item.end);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.path)}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "mb-1 flex h-9 w-9 items-center justify-center rounded-xl transition",
                  active
                    ? "bg-amber-400 text-slate-900 hover:bg-amber-500"
                    : "text-slate-400 hover:bg-slate-100 hover:text-slate-700",
                )}
              >
                <item.Icon className="h-4 w-4" strokeWidth={1.75} />
              </button>
            );
          })}
        </nav>
        ) : null}

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {showBreadcrumb ? (
            <div className="flex-shrink-0 border-b border-slate-100 px-6 py-2.5">
              <AppBreadcrumb />
            </div>
          ) : null}

          <ScrollArea className="h-full min-h-0 flex-1">
            <div
              className={cn(
                "min-w-0 py-4",
                indexMatch != null
                  ? "mvp-dot-grid min-h-[calc(100dvh-8.5rem)]"
                  : "min-h-full",
              )}
            >
              <Outlet />
            </div>
          </ScrollArea>
        </div>
      </div>

      <Toaster
        position="bottom-right"
        toastOptions={{ className: "text-xs" }}
      />
      <footer className="flex-shrink-0 border-t border-slate-200 bg-white px-5 py-2">
        <p className="text-xs text-slate-500">
          Markd · Built by Prabhat Motwani · 2026
        </p>
      </footer>
    </div>
  );
}

export function AppShell() {
  return (
    <MvpReviewShellProvider>
      <ShellLayout />
    </MvpReviewShellProvider>
  );
}

export { PRODUCT_NAME, PRODUCT_TAGLINE };
