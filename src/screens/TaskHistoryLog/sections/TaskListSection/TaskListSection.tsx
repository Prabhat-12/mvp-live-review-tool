import { Search } from "lucide-react";
import React, { useState, useMemo } from "react";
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
    // Search is handled by useMemo
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-red-100 text-red-800 border-transparent";
      case "Medium":
        return "bg-amber-50 text-slate-800 border-transparent";
      case "Standard":
        return "bg-slate-100 text-slate-700 border-transparent";
      default:
        return "";
    }
  };

  const getStatusColor = (status: string) => {
    if (status === "Completed" || status === "Approved") {
      return "bg-emerald-100 text-emerald-800 border-transparent";
    } else if (status === "In Progress" || status === "Under Review") {
      return "bg-blue-100 text-blue-800 border-transparent";
    } else if (status === "Pending Review") {
      return "bg-slate-100 text-slate-700 border-transparent";
    }
    return "bg-slate-100 text-slate-700 border-transparent";
  };

  return (
    <ScrollArea className="w-full h-full">
      <div className="flex flex-col items-start justify-center gap-6 py-6 bg-white">
        <div className="flex flex-col items-start gap-4 w-full px-3 pt-1">
          <h1 className="font-semibold text-slate-900 text-xl">
            Task History Log
          </h1>

          <p className="font-normal text-slate-500 text-sm">
            Enter a Task ID to view its complete event history
          </p>

          <div className="flex items-center gap-3 w-full max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" strokeWidth={1.75} />
              <input
                type="text"
                placeholder="Search by Task ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-slate-300"
              />
            </div>
            <Button
              onClick={handleSearch}
              className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-3 py-2 rounded-lg font-medium text-xs"
            >
              Search
            </Button>
          </div>
        </div>

        <div className="w-full border border-slate-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200 border-t-0 border-x-0">
              <tr>
                <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                  Task ID
                </th>
                <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                  Insight Type
                </th>
                <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                  Area Type
                </th>
                <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                  Area
                </th>
                <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                  Resolution
                </th>
                <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                  Priority
                </th>
                <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                  Status
                </th>
                <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                  Created
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task, index) => (
                <tr
                  key={index}
                  onClick={() => onTaskSelect(task.id)}
                  className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/80 transition-colors cursor-pointer"
                >
                  <td className="px-3 py-2 font-medium text-slate-900 text-xs">
                    {task.id}
                  </td>
                  <td className="px-3 py-2 font-normal text-slate-700 text-xs">
                    {task.insightType}
                  </td>
                  <td className="px-3 py-2 font-normal text-slate-700 text-xs">
                    {task.areaType}
                  </td>
                  <td className="px-3 py-2 font-normal text-slate-700 text-xs">
                    {task.area}
                  </td>
                  <td className="px-3 py-2 font-normal text-slate-700 text-xs">
                    {task.resolution}
                  </td>
                  <td className="px-3 py-2">
                    <Badge className={`${getPriorityColor(task.priority)} px-2.5 py-0.5 rounded-full`}>
                      <span className="font-medium text-xs">
                        {task.priority}
                      </span>
                    </Badge>
                  </td>
                  <td className="px-3 py-2">
                    <Badge className={`${getStatusColor(task.status)} px-2.5 py-0.5 rounded-full`}>
                      <span className="font-medium text-xs">
                        {task.status}
                      </span>
                    </Badge>
                  </td>
                  <td className="px-3 py-2 font-normal text-slate-500 text-xs">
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
