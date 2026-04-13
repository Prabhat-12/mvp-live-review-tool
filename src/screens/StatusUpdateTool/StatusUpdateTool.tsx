import { NavigationSection } from "../SopHome/sections/NavigationSection/NavigationSection";
import { StatusUpdateSection } from "./sections/StatusUpdateSection/StatusUpdateSection";
import { useNavigation } from "../../contexts/NavigationContext";
import { Breadcrumb } from "../../components/Breadcrumb";

export const StatusUpdateTool = (): JSX.Element => {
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

        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="px-6 py-2.5 border-b border-slate-100 flex-shrink-0">
            <Breadcrumb
              items={[
                { label: "System Tools", path: "/system-tools" },
                { label: "Status Update Tool" },
              ]}
            />
          </div>
          <div className="flex-1 overflow-hidden">
            <StatusUpdateSection />
          </div>
        </div>
      </div>
    </div>
  );
};
