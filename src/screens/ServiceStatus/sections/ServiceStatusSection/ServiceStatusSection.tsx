import { CircleCheck as CheckCircle } from "lucide-react";
import React from "react";
import { Badge } from "../../../../components/ui/badge";
import { Card, CardContent } from "../../../../components/ui/card";
import { ScrollArea } from "../../../../components/ui/scroll-area";

export const ServiceStatusSection = (): JSX.Element => {
  const coreComponents = [
    {
      name: "Tasking API",
      metrics: [
        { label: "Requests/min", value: "340" },
        { label: "Uptime", value: "99.9%" },
        { label: "Active Users", value: "1,500" },
      ],
      status: "Operational",
      statusColor: "text-emerald-700",
    },
    {
      name: "User Authentication",
      metrics: [
        { label: "Login Attempts", value: "150" },
        { label: "Success Rate", value: "98%" },
        { label: "Failures", value: "3" },
      ],
      status: "Operational",
      statusColor: "text-emerald-700",
    },
    {
      name: "Payment Processing",
      metrics: [
        { label: "Transactions", value: "500" },
        { label: "Success Rate", value: "95%" },
        { label: "Failures", value: "25" },
      ],
      status: "Degraded",
      statusColor: "text-red-600",
    },
    {
      name: "Data Sync",
      metrics: [
        { label: "Sync Operations", value: "200" },
        { label: "Success Rate", value: "97%" },
        { label: "Failures", value: "6" },
      ],
      status: "Operational",
      statusColor: "text-emerald-700",
    },
  ];

  const kpiCards = [
    { title: "Task SLAs Met", value: "98.7%" },
    { title: "Avg. Insights Processing Time", value: "20 min" },
    { title: "API Uptime", value: "100%" },
    { title: "Active Sessions", value: "46" },
  ];

  return (
    <ScrollArea className="w-full h-full">
      <div className="flex flex-col items-start gap-8 p-6 bg-white">
        <header className="flex items-center justify-between w-full pb-6 border-b border-slate-200">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-amber-400" strokeWidth={1.75} />
              <h1 className="font-semibold text-slate-900 text-xl">
                All Systems Operational
              </h1>
            </div>
            <p className="font-normal text-slate-500 text-sm ml-8">
              Last updated : 10 mins ago
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Badge
              variant="outline"
              className="flex items-center gap-2 px-3 py-1"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="font-medium text-slate-700 text-xs">
                Tasking Portal
              </span>
            </Badge>
            <Badge
              variant="outline"
              className="flex items-center gap-2 px-3 py-1"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="font-medium text-slate-700 text-xs">
                Insights Portal
              </span>
            </Badge>
          </div>
        </header>

        <section className="flex flex-col gap-4 w-full">
          <h2 className="font-semibold text-slate-900 text-sm">
            Core Component Health
          </h2>

          <div className="flex flex-col gap-3 w-full">
            {coreComponents.map((component, index) => (
              <Card key={index} className="w-full">
                <CardContent className="p-4">
                  <div className="grid grid-cols-[180px_1fr_1fr_1fr_160px] items-center gap-6">
                    <div>
                      <h3 className="font-medium text-slate-900 text-sm">
                        {component.name}
                      </h3>
                    </div>

                    {component.metrics.map((metric, metricIndex) => (
                      <div key={metricIndex} className="flex flex-col gap-1">
                        <span className="font-normal text-slate-500 text-xs">
                          {metric.label}
                        </span>
                        <span className="font-medium text-slate-900 text-sm">
                          {metric.value}
                        </span>
                      </div>
                    ))}

                    <div className="flex flex-col gap-1 items-end">
                      <span className="font-normal text-slate-500 text-xs">
                        Current Health
                      </span>
                      <span
                        className={`font-medium text-sm ${component.statusColor}`}
                      >
                        {component.status}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4 w-full">
          <h2 className="font-semibold text-slate-900 text-sm">
            Key Performance Indicators
          </h2>

          <div className="grid grid-cols-4 gap-4 w-full">
            {kpiCards.map((kpi, index) => (
              <Card key={index}>
                <CardContent className="p-4 flex flex-col gap-3">
                  <h3 className="font-normal text-slate-500 text-xs">
                    {kpi.title}
                  </h3>
                  <p className="font-semibold text-slate-900 text-xl">
                    {kpi.value}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </ScrollArea>
  );
};
