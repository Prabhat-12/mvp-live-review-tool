import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Settings } from "lucide-react";
import React, { useState, useMemo } from "react";
import { Breadcrumb } from "../../../../components/Breadcrumb";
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
    switch (status) {
      case "Completed":
        return "bg-[#dcfce7] text-[#16a34a] border-transparent";
      case "Approved":
        return "bg-[#dcfce7] text-[#16a34a] border-transparent";
      case "In Progress":
        return "bg-[#f3e8ff] text-[#9333ea] border-transparent";
      case "Queued":
        return "bg-[#dbeafe] text-[#2563eb] border-transparent";
      case "Scheduled":
        return "bg-[#fef3c7] text-[#d97706] border-transparent";
      case "Failed":
        return "bg-[#fee2e2] text-[#dc2626] border-transparent";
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
        <div className="flex flex-col items-start gap-6 p-7 bg-white">
          <Breadcrumb
            items={[
              { label: "Home", path: "/" },
              { label: "Status Update Tool" },
            ]}
          />

          <header className="flex items-start justify-between w-full pb-6 border-b border-[#0000001a]">
            <div className="flex items-start gap-3">
              <Settings className="w-7 h-7 text-[#FDB022] mt-1" />
              <div className="flex flex-col gap-1">
                <h1 className="font-semibold text-black text-2xl [font-family:'Inter',Helvetica]">
                  System Tools
                </h1>
                <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                  Internal tools for managing approved task statuses
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                Showing {filteredTasks.length} tasks
              </span>
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="px-4 py-2 border border-[#0000001a] rounded-lg [font-family:'Inter',Helvetica] text-sm focus:outline-none focus:ring-2 focus:ring-[#FDB022] focus:border-transparent w-64"
              />
              <Button
                onClick={handleRefresh}
                className="bg-[#FDB022] hover:bg-[#e09e1a] text-white px-6 py-2 rounded-lg [font-family:'Inter',Helvetica] font-medium text-sm"
              >
                Refresh
              </Button>
            </div>
          </header>

          <div className="w-full border border-[#0000001a] rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-[#f9fafb] border-b border-[#0000001a]">
                <tr>
                  <th className="text-left px-6 py-3 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-xs uppercase">
                    Task ID
                  </th>
                  <th className="text-left px-6 py-3 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-xs uppercase">
                    Use Case
                  </th>
                  <th className="text-left px-6 py-3 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-xs uppercase">
                    Area Type
                  </th>
                  <th className="text-left px-6 py-3 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-xs uppercase">
                    Area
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
                {currentTasks.map((task, index) => (
                  <tr
                    key={index}
                    className="border-b border-[#0000001a] last:border-b-0 hover:bg-[#f9fafb] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Settings className="w-4 h-4 text-[#FDB022]" />
                        <span className="[font-family:'Inter',Helvetica] font-normal text-black text-sm">
                          {task.id}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 [font-family:'Inter',Helvetica] font-normal text-black text-sm">
                      {task.useCase}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Settings className="w-3 h-3 text-[#00000080]" />
                        <span className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                          {task.areaType}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 [font-family:'Inter',Helvetica] font-normal text-black text-sm">
                      {task.area}
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={`${getPriorityColor(task.priority)} px-3 py-1 rounded-full`}>
                        <span className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${task.priority === 'High' ? 'bg-[#dc2626]' : task.priority === 'Medium' ? 'bg-[#d97706]' : 'bg-[#6b7280]'}`} />
                          <span className="[font-family:'Inter',Helvetica] font-normal text-xs">
                            {task.priority}
                          </span>
                        </span>
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        className={`${getStatusColor(task.status)} px-3 py-1 rounded-full ${isStatusClickable(task.status) ? 'cursor-pointer hover:opacity-80' : ''}`}
                        onClick={() => handleStatusClick(task)}
                      >
                        <span className="flex items-center gap-1.5">
                          {(task.status === "Completed" || task.status === "Approved") && (
                            <span className="text-[#16a34a]">✓</span>
                          )}
                          {task.status === "In Progress" && (
                            <span className="text-[#9333ea]">▷</span>
                          )}
                          <span className="[font-family:'Inter',Helvetica] font-normal text-xs">
                            {task.status}
                          </span>
                          {isStatusClickable(task.status) && (
                            <span className="text-[#00000040]">▾</span>
                          )}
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

          <div className="flex items-center justify-between w-full pt-4">
            <span className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
              Showing {startIndex + 1} to {Math.min(endIndex, filteredTasks.length)} of {filteredTasks.length} results
            </span>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="w-8 h-8 rounded border border-[#0000001a]"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(1)}
              >
                <ChevronsLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="w-8 h-8 rounded border border-[#0000001a]"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                <ChevronLeft className="w-4 h-4" />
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
                    variant={currentPage === pageNum ? "default" : "outline"}
                    className={`w-8 h-8 rounded ${
                      currentPage === pageNum
                        ? "bg-[#FDB022] text-white hover:bg-[#e09e1a] border-0"
                        : "border border-[#0000001a] hover:bg-[#f9fafb]"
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
                className="w-8 h-8 rounded border border-[#0000001a]"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="w-8 h-8 rounded border border-[#0000001a]"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(totalPages)}
              >
                <ChevronsRight className="w-4 h-4" />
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
