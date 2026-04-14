import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Accounts } from "./screens/Accounts/Accounts";
import { ServiceStatus } from "./screens/ServiceStatus/ServiceStatus";
import { SopHome } from "./screens/SopHome/SopHome";
import { StatusUpdateTool } from "./screens/StatusUpdateTool/StatusUpdateTool";
import { SystemTools } from "./screens/SystemTools/SystemTools";
import { TaskHistoryLog } from "./screens/TaskHistoryLog/TaskHistoryLog";
import { Profile } from "./screens/Profile/Profile";
import { NavigationProvider } from "./contexts/NavigationContext";
import { EnvBadge } from "./components/EnvBadge";

createRoot(document.getElementById("app") as HTMLElement).render(
  <StrictMode>
    <NavigationProvider>
      <BrowserRouter>
        <EnvBadge />
        <Routes>
          <Route path="/" element={<SopHome />} />
          <Route path="/accounts" element={<Accounts />} />
          <Route path="/service-status" element={<ServiceStatus />} />
          <Route path="/system-tools" element={<SystemTools />} />
          <Route path="/status-update-tool" element={<StatusUpdateTool />} />
          <Route path="/task-history-log" element={<TaskHistoryLog />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </BrowserRouter>
    </NavigationProvider>
  </StrictMode>,
);
