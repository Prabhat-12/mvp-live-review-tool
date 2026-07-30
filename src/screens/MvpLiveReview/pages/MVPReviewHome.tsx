import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Plus } from "lucide-react";
import { MarkdLogo } from "../../../components/MarkdLogo";
import { ActivityFeed } from "../components/ActivityFeed";
import { CreateProjectModal } from "../components/CreateProjectModal";
import { ProjectCard } from "../components/ProjectCard";
import { useProjects } from "../hooks/useProject";

export function MVPReviewHome() {
  const navigate = useNavigate();
  const { projects, loading, error, refetch } = useProjects();
  const [modalOpen, setModalOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);

  const archivedCount = projects.filter((p) => p.status !== "active").length;
  const visibleProjects = showArchived
    ? projects
    : projects.filter((p) => p.status === "active");

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-[1500px] flex-1 flex-col gap-4 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-sm font-semibold text-slate-900">Projects</h1>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={
              activityOpen
                ? "inline-flex items-center gap-1.5 rounded-md border border-amber-400 bg-amber-100 px-3 py-2 text-xs font-medium text-slate-900"
                : "inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            }
            onClick={() => setActivityOpen((v) => !v)}
          >
            <Activity className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Activity
          </button>
          {archivedCount > 0 ? (
            <button
              type="button"
              onClick={() => setShowArchived((v) => !v)}
              className={
                showArchived
                  ? "inline-flex items-center gap-1.5 rounded-md border border-amber-400 bg-amber-100 px-3 py-2 text-xs font-medium text-slate-900"
                  : "inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              }
            >
              Archived ({archivedCount})
            </button>
          ) : null}
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-md bg-amber-400 px-3 py-2 text-xs font-medium text-slate-900 hover:bg-amber-500"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            New project
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 gap-0">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto pr-1">
          {loading ? (
            <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="mb-3 h-[120px] rounded-lg bg-slate-100" />
                  <div className="mb-1.5 h-3.5 w-2/3 rounded bg-slate-100" />
                  <div className="mb-3 h-2.5 w-1/4 rounded-full bg-slate-100" />
                  <div className="h-2.5 w-1/2 rounded bg-slate-100" />
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="h-6 w-6 rounded-full bg-slate-100" />
                    <div className="h-5 w-20 rounded-full bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {!loading && error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <p className="font-medium">Could not load projects</p>
              <p className="mt-1 text-xs">{error}</p>
              <button
                type="button"
                className="mt-3 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
                onClick={() => void refetch()}
              >
                Try again
              </button>
            </div>
          ) : null}

          {!loading && !error && visibleProjects.length === 0 ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-5 rounded-xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
              {projects.length === 0 ? (
                <>
                  <MarkdLogo variant="accent" size="lg" />
                  <div className="max-w-md space-y-2">
                    <p className="text-base font-semibold text-slate-900">
                      Leave your mark on any live product.
                    </p>
                    <p className="text-sm text-slate-500">
                      Paste a live URL, invite your team, and pin comments directly on
                      the app — reviewers join without an account.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-amber-400 px-3 py-2 text-xs font-medium text-slate-900 hover:bg-amber-500"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                    Create your first project
                  </button>
                </>
              ) : (
                <p className="text-sm text-slate-500">
                  All projects are archived. Use “Archived” above to show them, then restore or remove projects from the card preview actions.
                </p>
              )}
            </div>
          ) : null}

          {!loading && !error && visibleProjects.length > 0 ? (
            <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  onProjectUpdated={(nextAction) => {
                    if (nextAction === "archived") {
                      // Keep archived filter opt-in; archiving should not auto-enable it.
                      setShowArchived(false);
                    }
                    void refetch();
                  }}
                />
              ))}
            </div>
          ) : null}
        </div>

        <ActivityFeed
          isOpen={activityOpen}
          onClose={() => setActivityOpen(false)}
          projects={projects}
        />
      </div>

      <CreateProjectModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={(id) => {
          void refetch();
          navigate(`/project/${id}`);
        }}
      />
    </div>
  );
}
