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
      <div className="flex flex-col items-start gap-10 p-7 bg-white">
        <header className="flex items-center justify-between px-8 py-10 w-full border-b border-[#0000001a]">
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-6 h-6" />
              <h1 className="font-semibold text-[#353535] text-xl [font-family:'Inter',Helvetica]">
                All Systems Operational
              </h1>
            </div>
            <div className="flex flex-col items-start justify-center gap-4 px-[33px] py-0">
              <p className="[font-family:'Inter',Helvetica] font-normal text-[#353535] text-base">
                Last updated : 10 mins ago
              </p>
            </div>
          </div>

          <div className="flex items-center gap-[22px]">
            {statusBadges.map((badge, index) => (
              <Badge
                key={index}
                variant="filled"
                className="flex items-center gap-2 px-4 py-3 rounded-lg border-[#0000001a]"
              >
                <CircleIcon className="w-3 h-3" />
                <span className="font-medium text-[#000000b2] text-sm [font-family:'Inter',Helvetica]">
                  {badge.label}
                </span>
              </Badge>
            ))}
          </div>
        </header>

        <main className="flex flex-col items-start justify-center gap-[60px] px-8 py-0 w-full">
          <section className="flex flex-col items-start gap-8 w-full">
            <div className="flex flex-col w-[285px] items-start gap-2">
              <h2 className="[font-family:'Inter',Helvetica] font-semibold text-[#353535] text-xl">
                Overview
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full">
              {overviewCards.map((card, index) => (
                <Card
                  key={index}
                  className="h-40 rounded-lg border-[#0000001a] transition-all duration-300 hover:shadow-lg hover:scale-[1.02]"
                >
                  <CardContent className="p-4 h-full flex flex-col justify-between">
                    {isLoading ? (
                      <div className="flex flex-col gap-3">
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                        <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2" />
                        <div className="h-6 bg-gray-200 rounded animate-pulse w-1/3 mt-auto" />
                      </div>
                    ) : (
                      <>
                        <div>
                          <h3 className="font-medium text-[#000000b2] text-sm [font-family:'Inter',Helvetica]">
                            {card.title}
                          </h3>
                          <p className="font-normal text-[#00000080] text-xs [font-family:'Inter',Helvetica] mt-1">
                            {card.subtitle}
                          </p>
                        </div>
                        <div className="font-medium text-[#000000b2] text-xl [font-family:'Inter',Helvetica] animate-fade-in">
                          {card.value}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 w-full">
            <Card className="h-80 bg-white rounded-lg border-[#0000001a] transition-all duration-300 hover:shadow-lg">
              <CardContent className="p-[15px] h-full">
                <h3 className="font-semibold text-[#353535] text-xl [font-family:'Inter',Helvetica]">
                  Insights Breakdown
                </h3>
                <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm mt-2">
                  %change in the type of use cases
                </p>

                {isLoading ? (
                  <div className="flex flex-col gap-4 mt-8">
                    <div className="h-48 bg-gray-200 rounded animate-pulse" />
                    <div className="flex gap-4 justify-center">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-20" />
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-20" />
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 h-[220px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#0000001a" />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: '#00000099', fontSize: 11, fontFamily: 'Inter' }}
                          height={50}
                        />
                        <YAxis
                          tick={{ fill: '#00000099', fontSize: 11, fontFamily: 'Inter' }}
                          width={40}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #0000001a',
                            borderRadius: '8px',
                            fontFamily: 'Inter'
                          }}
                        />
                        <Legend
                          wrapperStyle={{ fontFamily: 'Inter', fontSize: 11 }}
                          iconType="rect"
                        />
                        <Bar dataKey="previous" fill="#0000001a" name="Previous" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="current" fill="#fdb022" name="Current" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="h-80 rounded-lg border-[#0000001a] transition-all duration-300 hover:shadow-lg">
              <CardContent className="p-[15px] h-full flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-[#353535] text-xl [font-family:'Inter',Helvetica]">
                    Recent Activity
                  </h3>
                  <Select value={timeFilter} onValueChange={(value: any) => setTimeFilter(value)}>
                    <SelectTrigger className="w-[110px] h-8 px-3 py-1 rounded-[20px] border-[#0000001a] [font-family:'Inter',Helvetica] text-xs">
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
                        <div className="h-4 bg-gray-200 rounded w-2/3" />
                        <div className="h-4 bg-gray-200 rounded w-16" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between mb-3 px-4">
                      <span className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                        Event
                      </span>
                      <span className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                        Date
                      </span>
                    </div>

                    <Separator className="mb-3" />

                    <ScrollArea className="flex-1 pr-2">
                      <div className="flex flex-col gap-3 px-2">
                        {recentActivities.map((activity, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between transition-all duration-200 hover:bg-[#f9fafb] p-2 rounded-md -mx-2 min-h-[40px]"
                            style={{ animationDelay: `${index * 100}ms` }}
                          >
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <div className="w-4 h-4 bg-[#FDB022] rounded-[8px] transition-all duration-200 hover:scale-110 flex-shrink-0" />
                              <span className="[font-family:'Inter',Helvetica] font-normal text-[#000000b2] text-sm truncate">
                                {activity.event}
                              </span>
                            </div>
                            <span className="text-right [font-family:'Inter',Helvetica] font-normal text-[#000000b2] text-sm ml-4 flex-shrink-0">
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
