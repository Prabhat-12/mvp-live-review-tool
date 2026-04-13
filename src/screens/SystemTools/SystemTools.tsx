import { FileText, RefreshCw, Settings } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";
import { ScrollArea } from "../../components/ui/scroll-area";
import { NavigationSection } from "../SopHome/sections/NavigationSection/NavigationSection";
import { useNavigation } from "../../contexts/NavigationContext";

interface ToolCard {
  id: string;
  label: string;
  description: string;
  IconComponent: React.ElementType;
  path: string;
}

const tools: ToolCard[] = [
  {
    id: "status-update-tool",
    label: "Status Update Tool",
    description: "Manage and update approved task statuses across active operations.",
    IconComponent: RefreshCw,
    path: "/status-update-tool",
  },
  {
    id: "task-history-log",
    label: "Task History Log",
    description: "View the complete event history and audit trail for any task by ID.",
    IconComponent: FileText,
    path: "/task-history-log",
  },
];

export const SystemTools = (): JSX.Element => {
  const { isCollapsed, setIsCollapsed } = useNavigation();
  const navigate = useNavigate();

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
                <h1 className="font-semibold text-slate-900 text-xl">
                  System Tools
                </h1>
                <p className="font-normal text-slate-500 text-sm">
                  Internal tools for managing operations and data
                </p>
              </div>
            </header>

            <div className="grid grid-cols-3 gap-4 w-full">
              {tools.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => navigate(tool.path)}
                  className="flex flex-col items-start gap-4 p-5 rounded-xl border border-slate-200 bg-white text-left transition hover:border-amber-300 hover:shadow-sm"
                >
                  <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-amber-50">
                    <tool.IconComponent className="h-5 w-5 text-amber-500" strokeWidth={1.75} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-slate-900 text-sm">
                      {tool.label}
                    </span>
                    <span className="font-normal text-slate-500 text-xs leading-relaxed">
                      {tool.description}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
