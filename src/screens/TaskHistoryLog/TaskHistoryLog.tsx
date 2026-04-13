import { useNavigate, useSearchParams } from "react-router-dom";
import { NavigationSection } from "../SopHome/sections/NavigationSection/NavigationSection";
import { TaskListSection } from "./sections/TaskListSection/TaskListSection";
import { TaskTimelineSection } from "./sections/TaskTimelineSection/TaskTimelineSection";
import { useNavigation } from "../../contexts/NavigationContext";
import { Breadcrumb } from "../../components/Breadcrumb";

export const TaskHistoryLog = (): JSX.Element => {
  const { isCollapsed, setIsCollapsed } = useNavigation();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const taskId = searchParams.get("taskId");

  const handleTaskSelect = (id: string) => {
    setSearchParams({ taskId: id });
  };

  const handleBack = () => {
    navigate("/task-history-log");
  };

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

        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="px-6 py-2.5 border-b border-slate-100 flex-shrink-0">
            <Breadcrumb
              items={[
                { label: "System Tools", path: "/system-tools" },
                { label: "Task History Log" },
              ]}
            />
          </div>
          <div className="flex-1 overflow-hidden">
            {taskId ? (
              <TaskTimelineSection taskId={taskId} onBack={handleBack} />
            ) : (
              <TaskListSection onTaskSelect={handleTaskSelect} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
