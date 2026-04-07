import { Calendar, CircleCheck as CheckCircle, Clock, FilePlus, Play, Search } from "lucide-react";
import React, { useState } from "react";
import { Breadcrumb } from "../../../../components/Breadcrumb";
import { Button } from "../../../../components/ui/button";
import { Card, CardContent } from "../../../../components/ui/card";
import { ScrollArea } from "../../../../components/ui/scroll-area";
import { getTaskById } from "../../../../data/taskData";

interface TaskTimelineSectionProps {
  taskId: string;
  onBack: () => void;
}

export const TaskTimelineSection = ({ taskId, onBack }: TaskTimelineSectionProps): JSX.Element => {
  const [searchQuery, setSearchQuery] = useState("");
  const taskData = getTaskById(taskId);

  if (!taskData) {
    return <div>Task not found</div>;
  }

  const timeline = taskData.timeline;

  const getStatusSteps = (status: string) => {
    const statusMap: { [key: string]: number } = {
      "Approved": 1,
      "Pending Review": 5,
      "Under Review": 5,
      "In Progress": 4,
      "Completed": 5
    };
    return statusMap[status] || 0;
  };

  const currentStep = getStatusSteps(taskData.status);

  const timelineEvents = [
    {
      icon: FilePlus,
      label: "Task Created",
      date: timeline?.created.date || taskData.created,
      time: timeline?.created.time || "00:00:00",
      isActive: currentStep >= 0,
      step: 0
    },
    {
      icon: CheckCircle,
      label: "Task Approved",
      date: timeline?.approved?.date || "",
      time: timeline?.approved?.time || "",
      isActive: currentStep >= 1,
      step: 1
    },
    {
      icon: Clock,
      label: "Task Queued",
      date: timeline?.queued?.date || "",
      time: timeline?.queued?.time || "",
      isActive: currentStep >= 2,
      step: 2
    },
    {
      icon: Calendar,
      label: "Task Scheduled",
      date: timeline?.scheduled?.date || "",
      time: timeline?.scheduled?.time || "",
      isActive: currentStep >= 3,
      step: 3
    },
    {
      icon: Play,
      label: "Task In Progress",
      date: timeline?.inProgress?.date || (timeline?.pendingReview?.date || (timeline?.underReview?.date || "")),
      time: timeline?.inProgress?.time || (timeline?.pendingReview?.time || (timeline?.underReview?.time || "")),
      isActive: currentStep >= 4,
      step: 4
    },
    {
      icon: CheckCircle,
      label: taskData.status === "Completed" ? "Task Completed" :
             taskData.status === "Pending Review" ? "Pending Review" :
             taskData.status === "Under Review" ? "Under Review" : "Task Completed",
      date: timeline?.completed?.date || timeline?.pendingReview?.date || timeline?.underReview?.date || "",
      time: timeline?.completed?.time || timeline?.pendingReview?.time || timeline?.underReview?.time || "",
      isActive: currentStep >= 5,
      step: 5
    },
  ].filter(event => event.date !== "");

  return (
    <ScrollArea className="w-full h-full">
      <div className="flex flex-col gap-8 p-7 bg-white">
        <div className="flex items-center justify-between w-full">
          <Breadcrumb
            items={[
              { label: "Home", path: "/" },
              { label: "Task History Log", path: "/task-history-log" },
              { label: "Event Timeline" },
            ]}
          />

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00000080]" />
              <input
                type="text"
                placeholder="Search by Task ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-9 pr-3 py-2 border border-[#0000001a] rounded-lg [font-family:'Inter',Helvetica] text-sm focus:outline-none focus:ring-2 focus:ring-[#FDB022] focus:border-transparent"
              />
            </div>
            <Button
              onClick={onBack}
              className="bg-[#FDB022] hover:bg-[#e09e1a] text-black px-6 py-2 rounded-lg [font-family:'Inter',Helvetica] font-medium text-sm"
            >
              Search
            </Button>
          </div>
        </div>

        <div className="w-full space-y-8">
          <div>
            <h2 className="font-semibold text-black text-xl [font-family:'Inter',Helvetica] mb-4">
              Task Summary
            </h2>
            <Card className="border border-[#0000001a]">
              <CardContent className="p-6">
                <div className="grid grid-cols-5 gap-8">
                  <div className="space-y-2">
                    <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                      Task Id
                    </p>
                    <p className="[font-family:'Inter',Helvetica] font-normal text-black text-sm">
                      {taskData.id}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                      Insight type
                    </p>
                    <p className="[font-family:'Inter',Helvetica] font-normal text-black text-sm">
                      {taskData.insightType}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                      Priority
                    </p>
                    <p className="[font-family:'Inter',Helvetica] font-normal text-black text-sm">
                      {taskData.priority}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                      Current Status
                    </p>
                    <p className="[font-family:'Inter',Helvetica] font-normal text-black text-sm">
                      {taskData.status}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                      Created
                    </p>
                    <p className="[font-family:'Inter',Helvetica] font-normal text-black text-sm">
                      {taskData.created}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <h2 className="font-semibold text-black text-xl [font-family:'Inter',Helvetica] mb-6">
              Event Timeline
            </h2>
            <Card className="border border-[#0000001a]">
              <CardContent className="p-8">
                <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm mb-8">
                  Task Id : {taskData.id}
                </p>

                <div className="relative">
                  <div className="absolute top-16 left-0 right-0 h-0.5 bg-[#0000001a]" />
                  {currentStep > 0 && (
                    <div
                      className="absolute top-16 left-0 h-0.5 bg-[#FDB022] transition-all duration-500"
                      style={{ width: `${(currentStep / (timelineEvents.length - 1)) * 100}%` }}
                    />
                  )}

                  <div className={`grid gap-4 relative`} style={{ gridTemplateColumns: `repeat(${timelineEvents.length}, minmax(0, 1fr))` }}>
                    {timelineEvents.map((event, index) => {
                      const isCurrentStep = event.step === currentStep;
                      return (
                        <div key={index} className="flex flex-col items-center">
                          <div
                            className={`w-16 h-16 ${event.isActive ? "bg-[#FDB022]" : "bg-white"} border-2 ${
                              event.isActive ? "border-[#FDB022]" : "border-[#0000001a]"
                            } rounded-lg flex items-center justify-center mb-4 transition-all duration-300 ${
                              isCurrentStep ? "scale-110 shadow-lg" : ""
                            }`}
                          >
                            <event.icon
                              className={`w-6 h-6 ${
                                event.isActive ? "text-black" : "text-[#00000080]"
                              }`}
                            />
                          </div>
                          <p
                            className={`[font-family:'Inter',Helvetica] ${
                              isCurrentStep ? "font-medium bg-[#FDB022] px-3 py-1 rounded" :
                              event.isActive ? "font-medium" : "font-normal"
                            } text-black text-sm text-center mb-2`}
                          >
                            {event.label}
                          </p>
                          <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-xs text-center">
                            {event.date}
                          </p>
                          <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-xs text-center">
                            {event.time}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {timeline?.statusNote && (
                  <div className="mt-8 pt-6 border-t border-[#0000001a]">
                    <div className={`${
                      taskData.status === "Completed" || taskData.status === "Approved"
                        ? "bg-[#dcfce7] border-[#16a34a]"
                        : taskData.status === "In Progress"
                        ? "bg-[#f3e8ff] border-[#9333ea]"
                        : "bg-[#dbeafe] border-[#2563eb]"
                    } border rounded-lg p-4 mb-4`}>
                      <p className="[font-family:'Inter',Helvetica] font-medium text-black text-sm mb-2">
                        Current Status: {taskData.status}
                      </p>
                      {timeline.lastChangedBy && (
                        <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm mb-1">
                          {timeline.lastChangedBy} made last change to this task
                        </p>
                      )}
                      <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                        Note: {timeline.statusNote}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ScrollArea>
  );
};
