export interface Task {
  id: string;
  insightType: string;
  areaType: string;
  area: string;
  resolution: string;
  priority: "High" | "Medium" | "Standard";
  status: string;
  created: string;
  timeline?: TaskTimeline;
}

export interface TimelineEvent {
  label: string;
  date: string;
  time: string;
  isActive?: boolean;
}

export interface TaskTimeline {
  created: { date: string; time: string };
  approved?: { date: string; time: string };
  queued?: { date: string; time: string };
  scheduled?: { date: string; time: string };
  inProgress?: { date: string; time: string };
  completed?: { date: string; time: string };
  pendingReview?: { date: string; time: string };
  underReview?: { date: string; time: string };
  statusNote?: string;
  lastChangedBy?: string;
}

export const tasks: Task[] = [
  {
    id: "28b7a7fa",
    insightType: "Military Aircraft",
    areaType: "rectangle",
    area: "148.9 km²",
    resolution: "0.5m",
    priority: "High",
    status: "Completed",
    created: "09/23/2025",
    timeline: {
      created: { date: "09/23/2025", time: "14:23:00" },
      approved: { date: "09/24/2025", time: "15:45:30" },
      queued: { date: "09/25/2025", time: "12:10:15" },
      scheduled: { date: "09/26/2025", time: "09:00:45" },
      inProgress: { date: "09/27/2025", time: "11:32:22" },
      completed: { date: "09/28/2025", time: "18:05:55" },
      statusNote: "All tech specs confirmed and task successfully completed",
      lastChangedBy: "Gaurav B."
    }
  },
  {
    id: "8e23911e",
    insightType: "Military Vessel",
    areaType: "rectangle",
    area: "639.2 km²",
    resolution: "0.5m",
    priority: "High",
    status: "Pending Review",
    created: "09/19/2025",
    timeline: {
      created: { date: "09/19/2025", time: "10:15:00" },
      approved: { date: "09/20/2025", time: "14:20:00" },
      queued: { date: "09/21/2025", time: "09:30:00" },
      scheduled: { date: "09/22/2025", time: "11:00:00" },
      inProgress: { date: "09/23/2025", time: "13:45:00" },
      pendingReview: { date: "09/24/2025", time: "16:30:00" },
      statusNote: "Awaiting final review from team lead",
      lastChangedBy: "Dave M."
    }
  },
  {
    id: "f6b2725a",
    insightType: "Military Vessel",
    areaType: "rectangle",
    area: "470.9 km²",
    resolution: "0.5m",
    priority: "High",
    status: "Completed",
    created: "09/06/2025",
    timeline: {
      created: { date: "09/06/2025", time: "08:00:00" },
      approved: { date: "09/07/2025", time: "10:15:00" },
      queued: { date: "09/08/2025", time: "13:20:00" },
      scheduled: { date: "09/09/2025", time: "09:45:00" },
      inProgress: { date: "09/10/2025", time: "14:30:00" },
      completed: { date: "09/11/2025", time: "17:50:00" },
      statusNote: "Successfully completed all detection tasks",
      lastChangedBy: "Bosco T."
    }
  },
  {
    id: "4760091c",
    insightType: "Aircraft Detection",
    areaType: "rectangle",
    area: "125.3 km²",
    resolution: "0.5m",
    priority: "High",
    status: "Approved",
    created: "09/03/2025",
    timeline: {
      created: { date: "09/03/2025", time: "12:00:00" },
      approved: { date: "09/04/2025", time: "15:30:00" },
      statusNote: "Tech specs are confirmed so approving this task",
      lastChangedBy: "Gaurav B."
    }
  },
  {
    id: "8f68c6d5",
    insightType: "Aircraft Detection",
    areaType: "rectangle",
    area: "86.5 km²",
    resolution: "0.5m",
    priority: "High",
    status: "Pending Review",
    created: "08/26/2025",
    timeline: {
      created: { date: "08/26/2025", time: "09:45:00" },
      approved: { date: "08/27/2025", time: "11:20:00" },
      queued: { date: "08/28/2025", time: "14:15:00" },
      scheduled: { date: "08/29/2025", time: "10:30:00" },
      inProgress: { date: "08/30/2025", time: "13:00:00" },
      pendingReview: { date: "08/31/2025", time: "16:45:00" },
      statusNote: "Waiting for quality assurance check",
      lastChangedBy: "Sarah K."
    }
  },
  {
    id: "98e38f73",
    insightType: "Aircraft Detection",
    areaType: "point",
    area: "N/A",
    resolution: "0.5m",
    priority: "Standard",
    status: "In Progress",
    created: "08/24/2025",
    timeline: {
      created: { date: "08/24/2025", time: "07:30:00" },
      approved: { date: "08/25/2025", time: "09:15:00" },
      queued: { date: "08/26/2025", time: "11:00:00" },
      scheduled: { date: "08/27/2025", time: "14:20:00" },
      inProgress: { date: "08/28/2025", time: "10:45:00" },
      statusNote: "Currently processing satellite imagery",
      lastChangedBy: "Mike R."
    }
  },
  {
    id: "b2d12ca6",
    insightType: "Military Vessel",
    areaType: "rectangle",
    area: "408678.2 km²",
    resolution: "0.5m",
    priority: "Standard",
    status: "Approved",
    created: "08/20/2025",
    timeline: {
      created: { date: "08/20/2025", time: "08:00:00" },
      approved: { date: "08/21/2025", time: "12:30:00" },
      statusNote: "Approved for processing",
      lastChangedBy: "Lisa W."
    }
  },
  {
    id: "34cdef62",
    insightType: "Large Vessel",
    areaType: "rectangle",
    area: "319.0 km²",
    resolution: "0.5m",
    priority: "Standard",
    status: "Approved",
    created: "08/19/2025",
    timeline: {
      created: { date: "08/19/2025", time: "13:15:00" },
      approved: { date: "08/20/2025", time: "16:45:00" },
      statusNote: "Ready for next phase",
      lastChangedBy: "John D."
    }
  },
  {
    id: "b0265744",
    insightType: "Military Aircraft",
    areaType: "rectangle",
    area: "246.2 km²",
    resolution: "0.5m",
    priority: "Medium",
    status: "Under Review",
    created: "08/19/2025",
    timeline: {
      created: { date: "08/19/2025", time: "11:00:00" },
      approved: { date: "08/20/2025", time: "14:15:00" },
      queued: { date: "08/21/2025", time: "09:30:00" },
      scheduled: { date: "08/22/2025", time: "11:45:00" },
      inProgress: { date: "08/23/2025", time: "13:20:00" },
      underReview: { date: "08/24/2025", time: "15:50:00" },
      statusNote: "Technical review in progress",
      lastChangedBy: "Alex P."
    }
  },
];

export const getTaskById = (taskId: string): Task | undefined => {
  return tasks.find((task) => task.id === taskId);
};
