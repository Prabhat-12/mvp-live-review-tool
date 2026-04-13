import { GitBranch, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ScrollArea } from "../../components/ui/scroll-area";
import { NavigationSection } from "../SopHome/sections/NavigationSection/NavigationSection";
import { useNavigation } from "../../contexts/NavigationContext";
import { toolsRegistry, type ToolEntry } from "../../data/toolsRegistry";

const activeTools = toolsRegistry.filter((t) => t.status === "active");
const placeholderTools = toolsRegistry.filter((t) => t.status !== "active");

function ActiveToolCard({ tool }: { tool: ToolEntry }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(tool.path)}
      className="flex flex-col items-start gap-4 p-5 rounded-xl border border-slate-200 bg-white text-left transition hover:border-amber-300 hover:shadow-sm"
    >
      <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-amber-50">
        <tool.IconComponent className="h-5 w-5 text-amber-500" strokeWidth={1.75} />
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-semibold text-slate-900 text-sm">{tool.label}</span>
        <span className="font-normal text-slate-500 text-xs leading-relaxed">
          {tool.description}
        </span>
      </div>
    </button>
  );
}

function PlaceholderToolCard({ tool }: { tool: ToolEntry }) {
  return (
    <div className="relative flex flex-col items-start gap-4 p-5 rounded-xl border border-slate-200 bg-slate-50 text-left cursor-not-allowed">
      <span className="absolute top-3 right-3 inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
        In Development
      </span>

      <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-slate-100">
        <tool.IconComponent className="h-5 w-5 text-slate-400" strokeWidth={1.75} />
      </div>

      <div className="flex flex-col gap-1 w-full">
        <span className="font-semibold text-slate-500 text-sm">{tool.label}</span>
        <span className="font-normal text-slate-400 text-xs leading-relaxed">
          {tool.description}
        </span>
      </div>

      {tool.owner && tool.owner !== "TBD" && (
        <div className="flex items-center gap-1.5 mt-auto pt-1 border-t border-slate-200 w-full">
          <GitBranch className="h-3 w-3 text-slate-400" strokeWidth={1.75} />
          <span className="text-xs text-slate-400">{tool.owner}</span>
        </div>
      )}
    </div>
  );
}

export const SystemTools = (): JSX.Element => {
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
        <NavigationSection
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        />

        <ScrollArea className="w-full h-full">
          <div className="flex flex-col items-start gap-8 p-6 bg-white">
            <header className="flex items-start gap-3 w-full pb-6 border-b border-slate-200">
              <Settings className="h-5 w-5 text-amber-400 mt-0.5" strokeWidth={1.75} />
              <div className="flex flex-col gap-1">
                <h1 className="font-semibold text-slate-900 text-xl">System Tools</h1>
                <p className="font-normal text-slate-500 text-sm">
                  Internal tools for managing operations and data
                </p>
              </div>
            </header>

            {/* Active tools */}
            <section className="flex flex-col gap-3 w-full">
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Available
              </h2>
              <div className="grid grid-cols-3 gap-4">
                {activeTools.map((tool) => (
                  <ActiveToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>

            {/* Placeholder / in-development tools */}
            <section className="flex flex-col gap-3 w-full">
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Coming Soon
              </h2>
              <div className="grid grid-cols-3 gap-4">
                {placeholderTools.map((tool) => (
                  <PlaceholderToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
