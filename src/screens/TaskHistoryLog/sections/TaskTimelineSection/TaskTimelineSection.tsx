import { Calendar, CircleCheck as CheckCircle, Clock, FilePlus, Play } from "lucide-react";
import React from "react";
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

          <Button
            variant="outline"
            onClick={onBack}
            className="text-sm"
          >
            ← Back to list
          </Button>
        </div>

        <div className="w-full space-y-8">
          <div>
            <h2 className="font-semibold text-slate-900 text-base mb-4">
              Task Summary
            </h2>
            <Card className="border border-slate-200">
              <CardContent className="p-6">
                <div className="grid grid-cols-5 gap-8">
                  <div className="space-y-2">
                    <p className="font-normal text-slate-500 text-sm">
                      Task Id
                    </p>
                    <p className="font-normal text-slate-900 text-sm">
                      {taskData.id}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="font-normal text-slate-500 text-sm">
                      Insight type
                    </p>
                    <p className="font-normal text-slate-900 text-sm">
                      {taskData.insightType}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="font-normal text-slate-500 text-sm">
                      Priority
                    </p>
                    <p className="font-normal text-slate-900 text-sm">
                      {taskData.priority}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="font-normal text-slate-500 text-sm">
                      Current Status
                    </p>
                    <p className="font-normal text-slate-900 text-sm">
                      {taskData.status}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="font-normal text-slate-500 text-sm">
                      Created
                    </p>
                    <p className="font-normal text-slate-900 text-sm">
                      {taskData.created}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <h2 className="font-semibold text-slate-900 text-base mb-6">
              Event Timeline
            </h2>
            <Card className="border border-slate-200">
              <CardContent className="p-8">
                <p className="font-normal text-slate-500 text-sm mb-8">
                  Task Id : {taskData.id}
                </p>

                <div className="relative">
                  <div className="absolute top-16 left-0 right-0 h-0.5 bg-slate-200" />
                  {currentStep > 0 && (
                    <div
                      className="absolute top-16 left-0 h-0.5 bg-amber-400 transition-all duration-500"
                      style={{ width: `${(currentStep / (timelineEvents.length - 1)) * 100}%` }}
                    />
                  )}

                  <div className={`grid gap-4 relative`} style={{ gridTemplateColumns: `repeat(${timelineEvents.length}, minmax(0, 1fr))` }}>
                    {timelineEvents.map((event, index) => {
                      const isCurrentStep = event.step === currentStep;
                      return (
                        <div key={index} className="flex flex-col items-center">
                          <div
                            className={`w-16 h-16 ${event.isActive ? "bg-amber-400" : "bg-white"} border-2 ${
                              event.isActive ? "border-amber-400" : "border-slate-200"
                            } rounded-lg flex items-center justify-center mb-4 transition-all duration-300 ${
                              isCurrentStep ? "scale-110 shadow-lg" : ""
                            }`}
                          >
                            <event.icon
                              className={`w-6 h-6 ${
                                event.isActive ? "text-slate-900" : "text-slate-500"
                              }`}
                              strokeWidth={1.75}
                            />
                          </div>
                          <p
                            className={`${
                              isCurrentStep ? "font-medium bg-amber-100 px-3 py-1 rounded text-slate-900" :
                              event.isActive ? "font-medium" : "font-normal"
                            } text-slate-900 text-sm text-center mb-2`}
                          >
                            {event.label}
                          </p>
                          <p className="font-normal text-slate-500 text-xs text-center">
                            {event.date}
                          </p>
                          <p className="font-normal text-slate-500 text-xs text-center">
                            {event.time}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {timeline?.statusNote && (
                  <div className="mt-8 pt-6 border-t border-slate-200">
                    <div className={`${
                      taskData.status === "Completed" || taskData.status === "Approved"
                        ? "bg-emerald-50 border-emerald-200"
                        : taskData.status === "In Progress"
                        ? "bg-purple-50 border-purple-200"
                        : "bg-blue-50 border-blue-200"
                    } border rounded-lg p-4 mb-4`}>
                      <p className="font-medium text-slate-900 text-sm mb-2">
                        Current Status: {taskData.status}
                      </p>
                      {timeline.lastChangedBy && (
                        <p className="font-normal text-slate-500 text-sm mb-1">
                          {timeline.lastChangedBy} made last change to this task
                        </p>
                      )}
                      <p className="font-normal text-slate-500 text-sm">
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
