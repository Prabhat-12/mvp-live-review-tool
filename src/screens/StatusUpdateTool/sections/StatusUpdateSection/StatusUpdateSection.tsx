import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Settings } from "lucide-react";
import React, { useState, useMemo } from "react";
import { Badge } from "../../../../components/ui/badge";
import { Button } from "../../../../components/ui/button";
import { ScrollArea } from "../../../../components/ui/scroll-area";
import { StatusUpdateModal } from "../../../../components/StatusUpdateModal";

interface Task {
  id: string;
  useCase: string;
  areaType: string;
  area: string;
  priority: "High" | "Medium" | "Standard";
  status: string;
  created: string;
}

const ITEMS_PER_PAGE = 10;

export const StatusUpdateSection = (): JSX.Element => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "f6b2725a-929",
      useCase: "Military Vessel",
      areaType: "rectangle",
      area: "470.9 km²",
      priority: "High",
      status: "Completed",
      created: "09/06/2025",
    },
    {
      id: "4760091c-325",
      useCase: "Aircraft Detection",
      areaType: "rectangle",
      area: "125.3 km²",
      priority: "High",
      status: "Approved",
      created: "09/03/2025",
    },
    {
      id: "98e38f73-818",
      useCase: "Aircraft Detection",
      areaType: "point",
      area: "N/A",
      priority: "Standard",
      status: "In Progress",
      created: "08/24/2025",
    },
    {
      id: "b2d12ca6-ee3",
      useCase: "Military Vessel",
      areaType: "rectangle",
      area: "408678.2 km²",
      priority: "Standard",
      status: "Approved",
      created: "08/20/2025",
    },
    {
      id: "34cdef62-2f7",
      useCase: "Large Vessel",
      areaType: "rectangle",
      area: "319.0 km²",
      priority: "Standard",
      status: "Approved",
      created: "08/19/2025",
    },
    {
      id: "55ec7c18-dee",
      useCase: "Large Vessel",
      areaType: "polygon",
      area: "108.2 km²",
      priority: "Standard",
      status: "Approved",
      created: "08/19/2025",
    },
    {
      id: "68be6991-2f2",
      useCase: "Aircraft Detection",
      areaType: "point",
      area: "N/A",
      priority: "Medium",
      status: "Approved",
      created: "08/17/2025",
    },
    {
      id: "556bf037-b96",
      useCase: "Aircraft Detection",
      areaType: "point",
      area: "N/A",
      priority: "Medium",
      status: "Completed",
      created: "08/08/2025",
    },
    {
      id: "05568b88-7b4",
      useCase: "Aircraft Detection",
      areaType: "point",
      area: "N/A",
      priority: "Medium",
      status: "Approved",
      created: "08/08/2025",
    },
    {
      id: "8e5fde47-578",
      useCase: "Aircraft Detection",
      areaType: "rectangle",
      area: "12.0 km²",
      priority: "Medium",
      status: "Completed",
      created: "08/07/2025",
    },
    {
      id: "a7f8e932-1c4",
      useCase: "Military Aircraft",
      areaType: "rectangle",
      area: "256.3 km²",
      priority: "High",
      status: "Queued",
      created: "08/05/2025",
    },
    {
      id: "d3b9c445-8e1",
      useCase: "Large Vessel",
      areaType: "polygon",
      area: "423.7 km²",
      priority: "Standard",
      status: "Scheduled",
      created: "08/03/2025",
    },
  ]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = searchQuery === "" ||
        task.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.useCase.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [tasks, searchQuery]);

  const totalPages = Math.ceil(filteredTasks.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentTasks = filteredTasks.slice(startIndex, endIndex);

  const handleStatusClick = (task: Task) => {
    if (task.status === "Approved" || task.status === "Queued" || task.status === "Scheduled" || task.status === "In Progress") {
      setSelectedTask(task);
      setIsModalOpen(true);
    }
  };

  const handleUpdateStatus = (newStatus: string, reason: string) => {
    if (selectedTask) {
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task.id === selectedTask.id ? { ...task, status: newStatus } : task
        )
      );
    }
  };

  const handleRefresh = () => {
    setSearchQuery("");
    setCurrentPage(1);
  };

  const handleSearch = () => {
    setCurrentPage(1);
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
    switch (status) {
      case "Completed":
        return "bg-emerald-100 text-emerald-800 border-transparent";
      case "Approved":
        return "bg-emerald-100 text-emerald-800 border-transparent";
      case "In Progress":
        return "bg-blue-100 text-blue-800 border-transparent";
      case "Queued":
        return "bg-blue-100 text-blue-800 border-transparent";
      case "Scheduled":
        return "bg-amber-50 text-slate-800 border-transparent";
      case "Failed":
        return "bg-red-100 text-red-800 border-transparent";
      default:
        return "";
    }
  };

  const isStatusClickable = (status: string) => {
    return status === "Approved" || status === "Queued" || status === "Scheduled" || status === "In Progress";
  };

  return (
    <>
      <ScrollArea className="w-full h-full">
        <div className="flex flex-col items-start justify-center gap-6 py-6 bg-white">
          <header className="flex items-start justify-between w-full pb-6 border-b border-slate-200 px-3 pt-1">
            <div className="flex items-start gap-3">
              <Settings className="h-5 w-5 text-amber-400 mt-0.5" strokeWidth={1.75} />
              <div className="flex flex-col gap-1">
                <h1 className="font-semibold text-slate-900 text-xl">
                  Status Update Tool
                </h1>
                <p className="font-normal text-slate-500 text-sm">
                  Update and manage statuses for approved tasks
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-normal text-slate-500 text-xs">
                Showing {filteredTasks.length} tasks
              </span>
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-slate-300 w-56"
              />
              <Button
                onClick={handleRefresh}
                className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-3 py-2 rounded-lg font-medium text-xs"
              >
                Refresh
              </Button>
            </div>
          </header>

          <div className="w-full border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200 border-t-0 border-x-0">
                <tr>
                  <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                    Task ID
                  </th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                    Use Case
                  </th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                    Area Type
                  </th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                    Area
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
                {currentTasks.map((task, index) => (
                  <tr
                    key={index}
                    className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <Settings className="h-4 w-4 text-amber-400" strokeWidth={1.75} />
                        <span className="font-normal text-slate-900 text-xs">
                          {task.id}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-2 font-normal text-slate-900 text-xs">
                      {task.useCase}
                    </td>
                    <td className="px-3 py-2">
                      <span className="font-normal text-slate-500 text-xs">
                        {task.areaType}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-normal text-slate-900 text-xs">
                      {task.area}
                    </td>
                    <td className="px-3 py-2">
                      <Badge className={`${getPriorityColor(task.priority)} px-2.5 py-0.5 rounded-full`}>
                        <span className="font-medium text-xs">
                          {task.priority}
                        </span>
                      </Badge>
                    </td>
                    <td className="px-3 py-2">
                      <Badge
                        className={`${getStatusColor(task.status)} px-2.5 py-0.5 rounded-full ${isStatusClickable(task.status) ? 'cursor-pointer hover:opacity-80' : ''}`}
                        onClick={() => handleStatusClick(task)}
                      >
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

          <div className="flex items-center justify-between w-full">
            <span className="font-normal text-slate-500 text-xs">
              {filteredTasks.length === 0
                ? "No results"
                : `Showing ${startIndex + 1} to ${Math.min(endIndex, filteredTasks.length)} of ${filteredTasks.length} results`}
            </span>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border border-slate-200"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(1)}
                aria-label="First page"
              >
                <ChevronsLeft className="h-4 w-4" strokeWidth={1.75} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border border-slate-200"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
              </Button>
              {Array.from({ length: Math.min(totalPages, 3) }, (_, i) => {
                let pageNum;
                if (totalPages <= 3) {
                  pageNum = i + 1;
                } else if (currentPage === 1) {
                  pageNum = i + 1;
                } else if (currentPage === totalPages) {
                  pageNum = totalPages - 2 + i;
                } else {
                  pageNum = currentPage - 1 + i;
                }
                return (
                  <Button
                    key={pageNum}
                    className={`h-8 w-8 p-0 rounded border text-xs font-medium ${
                      currentPage === pageNum
                        ? "border-amber-400 bg-amber-400 text-slate-900 hover:bg-amber-500"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border border-slate-200"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 border border-slate-200"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(totalPages)}
                aria-label="Last page"
              >
                <ChevronsRight className="h-4 w-4" strokeWidth={1.75} />
              </Button>
            </div>
          </div>
        </div>
      </ScrollArea>

      {selectedTask && (
        <StatusUpdateModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedTask(null);
          }}
          taskId={selectedTask.id}
          currentStatus={selectedTask.status}
          onUpdateStatus={handleUpdateStatus}
        />
      )}
    </>
  );
};
