import { Route, Routes, useMatch } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { ScrollArea } from "../../components/ui/scroll-area";
import { Breadcrumb } from "../../components/Breadcrumb";
import { cn } from "../../lib/utils";
import { useNavigation } from "../../contexts/NavigationContext";
import { NavigationSection } from "../SopHome/sections/NavigationSection/NavigationSection";
import { MVPReviewHome } from "./pages/MVPReviewHome.tsx";
import { ReviewSession } from "./pages/ReviewSession.tsx";
import { MagicLinkJoin } from "./pages/MagicLinkJoin.tsx";
import {
  MvpReviewShellProvider,
  useMvpReviewShell,
} from "./MvpReviewShellContext";

function MvpLiveReviewBreadcrumb() {
  const projectMatch = useMatch({
    path: "/mvp-review/project/:projectId",
    end: true,
  });
  const { sessionProjectTitle } = useMvpReviewShell();

  const items: { label: string; path?: string }[] = [
    { label: "System Tools", path: "/system-tools" },
    {
      label: "MVP Live Review",
      path: projectMatch ? "/mvp-review" : undefined,
    },
  ];

  if (projectMatch) {
    items.push({
      label: sessionProjectTitle ?? "Project",
    });
  }

  return <Breadcrumb items={items} />;
}

function MvpReviewScrollBody() {
  const indexMatch = useMatch({ path: "/mvp-review", end: true });

  return (
    <div
      className={cn(
        "min-w-0 px-6 py-6",
        indexMatch != null
          ? "mvp-dot-grid min-h-[calc(100dvh-8.5rem)]"
          : "min-h-full",
      )}
    >
      <Routes>
        <Route index element={<MVPReviewHome />} />
        <Route path="project/:projectId" element={<ReviewSession />} />
        <Route path="join/:projectId/:token" element={<MagicLinkJoin />} />
      </Routes>
    </div>
  );
}

export function MvpLiveReview() {
  const { isCollapsed, setIsCollapsed } = useNavigation();

  return (
    <MvpReviewShellProvider>
      <div className="flex h-screen w-full flex-col overflow-hidden bg-white">
        <header className="flex flex-shrink-0 items-center gap-4 border-b border-slate-200 px-5 py-3">
          <img
            src="/LPL Black logo.png"
            alt="Little Place Labs Logo"
            className="h-10 w-10 object-contain"
          />
          <h1 className="text-base font-medium text-slate-900">
            Solidify Operations Portal
          </h1>
        </header>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <NavigationSection
            isCollapsed={isCollapsed}
            onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
          />

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="flex-shrink-0 border-b border-slate-100 px-6 py-2.5">
              <MvpLiveReviewBreadcrumb />
            </div>

            <ScrollArea className="h-full min-h-0 flex-1">
              <MvpReviewScrollBody />
            </ScrollArea>
          </div>
        </div>

        <Toaster
          position="bottom-right"
          toastOptions={{ className: "text-xs" }}
        />
      </div>
    </MvpReviewShellProvider>
  );
}
