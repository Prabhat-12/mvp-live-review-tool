import {
  Archive,
  Database,
  Eye,
  FileText,
  Lock,
  Radio,
  RefreshCw,
  Settings,
} from "lucide-react";
import type { ElementType } from "react";

export type ToolStatus = "active" | "in-development" | "coming-soon";

export interface ToolEntry {
  id: string;
  label: string;
  description: string;
  IconComponent: ElementType;
  path: string;
  status: ToolStatus;
  owner?: string;
  branch?: string;
}

export const toolsRegistry: ToolEntry[] = [
  // Active tools
  {
    id: "status-update-tool",
    label: "Status Update Tool",
    description: "Manage and update approved task statuses across active operations.",
    IconComponent: RefreshCw,
    path: "/status-update-tool",
    status: "active",
  },
  {
    id: "task-history-log",
    label: "Task History Log",
    description: "View the complete event history and audit trail for any task by ID.",
    IconComponent: FileText,
    path: "/task-history-log",
    status: "active",
  },

  // In-development placeholder tools
  {
    id: "orbitfy-prepstream",
    label: "Orbitfy PrepStream",
    description: "Streamlined preparation and streaming pipeline for Orbitfy operations.",
    IconComponent: Radio,
    path: "/orbitfy-prepstream",
    status: "in-development",
    owner: "Abbas",
    branch: "feature/an/orbitfy-prepstream",
  },
  {
    id: "orbitfy-qlock",
    label: "Orbitfy QLock",
    description: "Queue locking and resource management for concurrent Orbitfy processes.",
    IconComponent: Lock,
    path: "/orbitfy-qlock",
    status: "in-development",
    owner: "Matthew",
    branch: "feature/mw/orbitfy-qlock",
  },
  {
    id: "orbitfy-zip",
    label: "Orbitfy Zip",
    description: "Automated compression and packaging tool for Orbitfy deliverables.",
    IconComponent: Archive,
    path: "/orbitfy-zip",
    status: "in-development",
    owner: "Ayush",
    branch: "feature/am/orbitfy-zip",
  },
  {
    id: "mvp-live-review",
    label: "MVP Live Review Tool",
    description: "Real-time review and feedback interface for MVP builds and prototypes.",
    IconComponent: Eye,
    path: "/mvp-live-review",
    status: "in-development",
    owner: "Prabhat",
    branch: "feature/pm/mvp-live-review",
  },
  {
    id: "lpl-configurator",
    label: "LPL Configurator",
    description: "Configure and manage LPL platform settings, parameters, and system preferences.",
    IconComponent: Settings,
    path: "/lpl-configurator",
    status: "in-development",
    owner: "Vishakha",
    branch: "feature/vn/lpl-configurator",
  },
  {
    id: "dataset-talking-agent",
    label: "Dataset Talking Agent",
    description: "Conversational interface for querying, exploring, and analyzing datasets with AI.",
    IconComponent: Database,
    path: "/dataset-talking-agent",
    status: "in-development",
    owner: "Kumar",
    branch: "feature/ks/dataset-talking-agent",
  },
];
