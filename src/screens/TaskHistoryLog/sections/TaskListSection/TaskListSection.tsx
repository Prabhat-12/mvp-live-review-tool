import { Search } from "lucide-react";
import React, { useState, useMemo } from "react";
import { Breadcrumb } from "../../../../components/Breadcrumb";
import { Badge } from "../../../../components/ui/badge";
import { Button } from "../../../../components/ui/button";
import { ScrollArea } from "../../../../components/ui/scroll-area";
import { tasks as importedTasks } from "../../../../data/taskData";

interface TaskListSectionProps {
  onTaskSelect: (taskId: string) => void;
}

export const TaskListSection = ({ onTaskSelect }: TaskListSectionProps): JSX.Element => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTasks = useMemo(() => {
    if (searchQuery === "") return importedTasks;
    return importedTasks.filter((task) =>
      task.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.insightType.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const handleSearch = () => {
    // Search is handled by useMemo, this just provides user feedback
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-[#fee2e2] text-[#dc2626] border-transparent";
      case "Medium":
        return "bg-[#fef3c7] text-[#d97706] border-transparent";
      case "Standard":
        return "bg-[#f3f4f6] text-[#6b7280] border-transparent";
      default:
        return "";
    }
  };

  const getStatusColor = (status: string) => {
    if (status === "Completed") {
      return "bg-[#dcfce7] text-[#16a34a] border-transparent";
    } else if (status === "Approved") {
      return "bg-[#dcfce7] text-[#16a34a] border-transparent";
    } else if (status === "In Progress") {
      return "bg-[#f3e8ff] text-[#9333ea] border-transparent";
    } else if (status === "Pending Review") {
      return "bg-[#f3f4f6] text-[#6b7280] border-transparent";
    } else if (status === "Under Review") {
      return "bg-[#dbeafe] text-[#2563eb] border-transparent";
    }
    return "";
  };

  return (
    <ScrollArea className="w-full h-full">
      <div className="flex flex-col items-center gap-8 p-7 bg-white">
        <Breadcrumb
          items={[
            { label: "Home", path: "/" },
            { label: "Task History Log" },
          ]}
        />

        <div className="flex flex-col items-center gap-6 w-full max-w-4xl">
          <h1 className="font-semibold text-black text-2xl [font-family:'Inter',Helvetica]">
            Task History Log
          </h1>

          <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-base text-center">
            Enter a Task ID to view its complete event history
          </p>

          <div className="flex items-center gap-3 w-full max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00000080]" />
              <input
                type="text"
                placeholder="Search by Task ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="w-full pl-10 pr-4 py-2.5 border border-[#0000001a] rounded-lg [font-family:'Inter',Helvetica] text-sm focus:outline-none focus:ring-2 focus:ring-[#FDB022] focus:border-transparent"
              />
            </div>
            <Button
              onClick={handleSearch}
              className="bg-[#FDB022] hover:bg-[#e09e1a] text-black px-8 py-2.5 rounded-lg [font-family:'Inter',Helvetica] font-medium text-sm"
            >
              Search
            </Button>
          </div>
        </div>

        <div className="w-full border border-[#0000001a] rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-[#f9fafb] border-b border-[#0000001a]">
              <tr>
                <th className="text-left px-6 py-3 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-xs uppercase">
                  Task ID
                </th>
                <th className="text-left px-6 py-3 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-xs uppercase">
                  Insight Type
                </th>
                <th className="text-left px-6 py-3 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-xs uppercase">
                  Area Type
                </th>
                <th className="text-left px-6 py-3 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-xs uppercase">
                  Area
                </th>
                <th className="text-left px-6 py-3 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-xs uppercase">
                  Resolution
                </th>
                <th className="text-left px-6 py-3 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-xs uppercase">
                  Priority
                </th>
                <th className="text-left px-6 py-3 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-xs uppercase">
                  Status
                </th>
                <th className="text-left px-6 py-3 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-xs uppercase">
                  Created
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task, index) => (
                <tr
                  key={index}
                  onClick={() => onTaskSelect(task.id)}
                  className="border-b border-[#0000001a] last:border-b-0 hover:bg-[#fef9ed] transition-colors cursor-pointer"
                >
                  <td className="px-6 py-4 [font-family:'Inter',Helvetica] font-medium text-black text-sm">
                    {task.id}
                  </td>
                  <td className="px-6 py-4 [font-family:'Inter',Helvetica] font-normal text-black text-sm">
                    {task.insightType}
                  </td>
                  <td className="px-6 py-4 [font-family:'Inter',Helvetica] font-normal text-black text-sm">
                    {task.areaType}
                  </td>
                  <td className="px-6 py-4 [font-family:'Inter',Helvetica] font-normal text-black text-sm">
                    {task.area}
                  </td>
                  <td className="px-6 py-4 [font-family:'Inter',Helvetica] font-normal text-black text-sm">
                    {task.resolution}
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={`${getPriorityColor(task.priority)} px-3 py-1 rounded-full`}>
                      <span className="[font-family:'Inter',Helvetica] font-normal text-xs">
                        {task.priority}
                      </span>
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={`${getStatusColor(task.status)} px-3 py-1 rounded-full`}>
                      <span className="[font-family:'Inter',Helvetica] font-normal text-xs">
                        {task.status}
                      </span>
                    </Badge>
                  </td>
                  <td className="px-6 py-4 [font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                    {task.created}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
    </ScrollArea>
  );
};
