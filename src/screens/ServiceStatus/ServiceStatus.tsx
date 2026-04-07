import React from "react";
import { NavigationSection } from "../SopHome/sections/NavigationSection/NavigationSection";
import { ServiceStatusSection } from "./sections/ServiceStatusSection/ServiceStatusSection";
import { useNavigation } from "../../contexts/NavigationContext";

export const ServiceStatus = (): JSX.Element => {
  const { isCollapsed, setIsCollapsed } = useNavigation();

  return (
    <div className="flex flex-col w-full h-screen bg-white overflow-hidden">
      <header className="flex items-center gap-4 px-5 py-3 border-b border-border flex-shrink-0">
        <img
          src="/LPL Black logo.png"
          alt="Little Place Labs Logo"
          className="w-10 h-10 object-contain"
        />
        <h1 className="[font-family:'Inter',Helvetica] font-medium text-black text-base">
          Solidify Operations Portal
        </h1>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <NavigationSection isCollapsed={isCollapsed} onToggleCollapse={() => setIsCollapsed(!isCollapsed)} />
        <ServiceStatusSection />
      </div>
    </div>
  );
};
