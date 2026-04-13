import { CircleCheck as CheckCircleIcon, Circle as CircleIcon } from "lucide-react";
import React, { useState, useEffect } from "react";
import { Badge } from "../../../../components/ui/badge";
import { Card, CardContent } from "../../../../components/ui/card";
import { ScrollArea } from "../../../../components/ui/scroll-area";
import { Separator } from "../../../../components/ui/separator";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../components/ui/select";

export const OverviewSection = (): JSX.Element => {
  const [isLoading, setIsLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState<'Daily' | 'Weekly' | 'Monthly'>('Weekly');

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const chartData = [
    { name: "Maritime", previous: 65, current: 75 },
    { name: "Coastal", previous: 80, current: 95 },
    { name: "Border", previous: 45, current: 60 },
  ];

  const overviewCards = [
    {
      title: "Total Active Requests",
      value: "122",
      subtitle: "+15% from last month",
    },
    {
      title: "Tasks Awaiting Review",
      value: "20",
      subtitle: "Review tasks requests",
    },
    {
      title: "Total Detections",
      value: "102",
      subtitle: "-5% from last month",
    },
    {
      title: "Most Active AOI",
      value: "AOI 3",
      subtitle: "Most no. of anomaly detected",
    },
  ];

  const recentActivities = [
    {
      event: "Gaurav approved Task DSC123S56",
      date: "09/22/25",
    },
    {
      event: "Gaurav rejected Task DSC124T57",
      date: "09/17/25",
    },
    {
      event: "Bosco approved Task DSC125U58",
      date: "09/15/25",
    },
    {
      event: "Dave reviewed Task DSC126V59",
      date: "09/12/25",
    },
    {
      event: "Dave rejected Task DSC127W60",
      date: "09/05/25",
    },
  ];

  const statusBadges = [
    { label: "Tasking Portal" },
    { label: "Insights Portal" },
  ];

  return (
    <ScrollArea className="w-full h-full">
      <div className="flex flex-col items-start gap-8 p-6 bg-white">
        <header className="flex items-center justify-between px-6 py-6 w-full border-b border-slate-200">
          <div className="flex flex-col items-start gap-2">
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="h-5 w-5 text-amber-400" strokeWidth={1.75} />
              <h1 className="font-semibold text-slate-900 text-xl">
                All Systems Operational
              </h1>
            </div>
            <p className="font-normal text-slate-500 text-sm ml-7">
              Last updated : 10 mins ago
            </p>
          </div>

          <div className="flex items-center gap-6">
            {statusBadges.map((badge, index) => (
              <Badge
                key={index}
                variant="outline"
                className="flex items-center gap-2 px-3 py-1"
              >
                <CircleIcon className="h-3 w-3 text-emerald-500 fill-emerald-500" strokeWidth={0} />
                <span className="font-medium text-slate-700 text-xs">
                  {badge.label}
                </span>
              </Badge>
            ))}
          </div>
        </header>

        <main className="flex flex-col items-start gap-8 px-6 w-full">
          <section className="flex flex-col items-start gap-6 w-full">
            <h2 className="font-semibold text-slate-900 text-sm">
              Overview
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
              {overviewCards.map((card, index) => (
                <Card key={index}>
                  <CardContent className="p-4 flex flex-col justify-between h-36">
                    {isLoading ? (
                      <div className="flex flex-col gap-3">
                        <div className="h-4 bg-slate-200 rounded animate-pulse w-3/4" />
                        <div className="h-3 bg-slate-200 rounded animate-pulse w-1/2" />
                        <div className="h-6 bg-slate-200 rounded animate-pulse w-1/3 mt-auto" />
                      </div>
                    ) : (
                      <>
                        <div>
                          <h3 className="font-medium text-slate-700 text-sm">
                            {card.title}
                          </h3>
                          <p className="font-normal text-slate-500 text-xs mt-1">
                            {card.subtitle}
                          </p>
                        </div>
                        <div className="font-medium text-slate-700 text-xl">
                          {card.value}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
            <Card>
              <CardContent className="p-4 h-80">
                <h3 className="font-semibold text-slate-900 text-sm">
                  Insights Breakdown
                </h3>
                <p className="font-normal text-slate-500 text-xs mt-1">
                  %change in the type of use cases
                </p>

                {isLoading ? (
                  <div className="flex flex-col gap-4 mt-6">
                    <div className="h-48 bg-slate-200 rounded animate-pulse" />
                    <div className="flex gap-4 justify-center">
                      <div className="h-4 bg-slate-200 rounded animate-pulse w-20" />
                      <div className="h-4 bg-slate-200 rounded animate-pulse w-20" />
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 h-[200px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 0" stroke="#e2e8f0" vertical={false} />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: '#475569', fontSize: 10 }}
                          height={50}
                        />
                        <YAxis
                          tick={{ fill: '#475569', fontSize: 10 }}
                          width={40}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #e2e8f0',
                            borderRadius: '6px',
                            fontSize: 11,
                          }}
                        />
                        <Legend
                          wrapperStyle={{ fontSize: 11 }}
                          iconType="rect"
                        />
                        <Bar dataKey="previous" fill="#e2e8f0" name="Previous" radius={[3, 3, 0, 0]} />
                        <Bar dataKey="current" fill="#fbbf24" name="Current" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 h-80 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-slate-900 text-sm">
                    Recent Activity
                  </h3>
                  <Select value={timeFilter} onValueChange={(value: any) => setTimeFilter(value)}>
                    <SelectTrigger className="w-[100px] rounded-full text-xs px-3 py-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Daily">Daily</SelectItem>
                      <SelectItem value="Weekly">Weekly</SelectItem>
                      <SelectItem value="Monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {isLoading ? (
                  <div className="flex flex-col gap-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="flex justify-between animate-pulse">
                        <div className="h-4 bg-slate-200 rounded w-2/3" />
                        <div className="h-4 bg-slate-200 rounded w-16" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between mb-2 px-2">
                      <span className="font-normal text-slate-500 text-xs">
                        Event
                      </span>
                      <span className="font-normal text-slate-500 text-xs">
                        Date
                      </span>
                    </div>

                    <Separator className="mb-2" />

                    <ScrollArea className="flex-1 pr-2">
                      <div className="flex flex-col gap-2 px-1">
                        {recentActivities.map((activity, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between transition hover:bg-slate-50 px-2 py-1.5 rounded-lg min-h-[36px]"
                          >
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <div className="h-2 w-2 rounded-full bg-amber-400 flex-shrink-0" />
                              <span className="font-normal text-slate-700 text-xs truncate">
                                {activity.event}
                              </span>
                            </div>
                            <span className="text-right font-normal text-slate-500 text-xs ml-4 flex-shrink-0">
                              {activity.date}
                            </span>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </>
                )}
              </CardContent>
            </Card>
          </section>
        </main>
      </div>
    </ScrollArea>
  );
};
