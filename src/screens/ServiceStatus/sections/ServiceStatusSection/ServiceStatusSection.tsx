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
        { label: "Metric 1", value: "Data point" },
        { label: "Metric 2", value: "75%" },
        { label: "Metric 3", value: "1,500 users" },
      ],
      status: "Operational",
      statusColor: "text-[#16a34a]",
    },
    {
      name: "User Authentication",
      metrics: [
        { label: "Login Attempts", value: "150" },
        { label: "Success Rate", value: "98%" },
        { label: "Failures", value: "3" },
      ],
      status: "Operational",
      statusColor: "text-[#16a34a]",
    },
    {
      name: "Payment Processing",
      metrics: [
        { label: "Transactions", value: "500" },
        { label: "Success Rate", value: "95%" },
        { label: "Failures", value: "25" },
      ],
      status: "Degraded",
      statusColor: "text-[#dc2626]",
    },
    {
      name: "Data Sync",
      metrics: [
        { label: "Sync Operations", value: "200" },
        { label: "Success Rate", value: "97%" },
        { label: "Failures", value: "6" },
      ],
      status: "Operational",
      statusColor: "text-[#16a34a]",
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
      <div className="flex flex-col items-start gap-8 p-7 bg-white">
        <header className="flex items-center justify-between w-full pb-6 border-b border-[#0000001a]">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-7 h-7 text-[#FDB022]" />
              <h1 className="font-semibold text-black text-2xl [font-family:'Inter',Helvetica]">
                All Systems Operational
              </h1>
            </div>
            <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-base ml-10">
              Last updated : 10 mins ago
            </p>
          </div>

          <div className="flex items-center gap-6">
            <Badge
              variant="outline"
              className="flex items-center gap-2 px-4 py-2 rounded-lg border-[#0000001a] bg-white"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a]" />
              <span className="[font-family:'Inter',Helvetica] font-medium text-[#000000b2] text-sm">
                Tasking Portal
              </span>
            </Badge>
            <Badge
              variant="outline"
              className="flex items-center gap-2 px-4 py-2 rounded-lg border-[#0000001a] bg-white"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a]" />
              <span className="[font-family:'Inter',Helvetica] font-medium text-[#000000b2] text-sm">
                Insights Portal
              </span>
            </Badge>
          </div>
        </header>

        <section className="flex flex-col gap-6 w-full">
          <h2 className="font-semibold text-black text-xl [font-family:'Inter',Helvetica]">
            Core Component Health
          </h2>

          <div className="flex flex-col gap-4 w-full">
            {coreComponents.map((component, index) => (
              <Card
                key={index}
                className="w-full rounded-lg border border-[#0000001a]"
              >
                <CardContent className="p-6">
                  <div className="grid grid-cols-[200px_1fr_1fr_1fr_200px] items-center gap-8">
                    <div>
                      <h3 className="[font-family:'Inter',Helvetica] font-medium text-black text-base">
                        {component.name}
                      </h3>
                    </div>

                    {component.metrics.map((metric, metricIndex) => (
                      <div key={metricIndex} className="flex flex-col gap-1">
                        <span className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-xs">
                          {metric.label}
                        </span>
                        <span className="[font-family:'Inter',Helvetica] font-medium text-black text-base">
                          {metric.value}
                        </span>
                      </div>
                    ))}

                    <div className="flex flex-col gap-1 items-end">
                      <span className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-xs">
                        Current Health
                      </span>
                      <span
                        className={`[font-family:'Inter',Helvetica] font-medium text-base ${component.statusColor}`}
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

        <section className="flex flex-col gap-6 w-full">
          <h2 className="font-semibold text-black text-xl [font-family:'Inter',Helvetica]">
            Key Performance Indicators
          </h2>

          <div className="grid grid-cols-4 gap-5 w-full">
            {kpiCards.map((kpi, index) => (
              <Card
                key={index}
                className="rounded-lg border border-[#0000001a]"
              >
                <CardContent className="p-6 flex flex-col gap-4">
                  <h3 className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                    {kpi.title}
                  </h3>
                  <p className="[font-family:'Inter',Helvetica] font-semibold text-black text-3xl">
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
