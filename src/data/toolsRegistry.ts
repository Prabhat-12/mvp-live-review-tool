import {
  Archive,
  ArrowLeftRight,
  Bot,
  Eye,
  FileText,
  Layers,
  Lock,
  Radio,
  RefreshCw,
  Sliders,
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
    branch: "tool/orbitfy-prepstream",
  },
  {
    id: "orbitfy-qlock",
    label: "Orbitfy QLock",
    description: "Queue locking and resource management for concurrent Orbitfy processes.",
    IconComponent: Lock,
    path: "/orbitfy-qlock",
    status: "in-development",
    owner: "TBD",
    branch: "tool/orbitfy-qlock",
  },
  {
    id: "orbitfy-zip",
    label: "Orbitfy Zip",
    description: "Automated compression and packaging tool for Orbitfy deliverables.",
    IconComponent: Archive,
    path: "/orbitfy-zip",
    status: "in-development",
    owner: "Ayush",
    branch: "tool/orbitfy-zip",
  },
  {
    id: "model-conversion",
    label: "Model Conversion Tool",
    description: "Convert and transform AI model formats across supported architectures.",
    IconComponent: ArrowLeftRight,
    path: "/model-conversion",
    status: "in-development",
    owner: "TBD",
    branch: "tool/model-conversion",
  },
  {
    id: "model-creation",
    label: "Model Creation Tool",
    description: "Build and configure new AI models with guided setup and validation.",
    IconComponent: Layers,
    path: "/model-creation",
    status: "in-development",
    owner: "TBD",
    branch: "tool/model-creation",
  },
  {
    id: "mvp-live-review",
    label: "MVP Live Review Tool",
    description: "Real-time review and feedback interface for MVP builds and prototypes.",
    IconComponent: Eye,
    path: "/mvp-live-review",
    status: "in-development",
    owner: "Prabhat",
    branch: "tool/mvp-live-review",
  },
  {
    id: "onboarding-chatbot",
    label: "Onboarding Chatbot Tool",
    description: "Conversational onboarding assistant for new team members and clients.",
    IconComponent: Bot,
    path: "/onboarding-chatbot",
    status: "in-development",
    owner: "TBD",
    branch: "tool/onboarding-chatbot",
  },
  {
    id: "config-file-builder",
    label: "Config File Builder Tool",
    description: "Visual builder for generating and validating project configuration files.",
    IconComponent: Sliders,
    path: "/config-file-builder",
    status: "in-development",
    owner: "TBD",
    branch: "tool/config-file-builder",
  },
];
