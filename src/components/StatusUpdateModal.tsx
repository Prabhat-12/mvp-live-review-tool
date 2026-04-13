import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Button } from "./ui/button";

interface StatusUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskId: string;
  currentStatus: string;
  onUpdateStatus: (newStatus: string, reason: string) => void;
}

const STATUS_PROGRESSION: { [key: string]: string[] } = {
  Approved: ["Queued", "Scheduled", "In Progress", "Completed", "Failed"],
  Queued: ["Scheduled", "In Progress", "Completed", "Failed"],
  Scheduled: ["In Progress", "Completed", "Failed"],
  "In Progress": ["Completed", "Failed"],
};

export const StatusUpdateModal = ({
  isOpen,
  onClose,
  taskId,
  currentStatus,
  onUpdateStatus,
}: StatusUpdateModalProps): JSX.Element => {
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [reason, setReason] = useState<string>("");

  const availableStatuses = STATUS_PROGRESSION[currentStatus] || [];

  const handleSubmit = () => {
    if (selectedStatus && reason.trim()) {
      onUpdateStatus(selectedStatus, reason);
      setSelectedStatus("");
      setReason("");
      onClose();
    }
  };

  const handleCancel = () => {
    setSelectedStatus("");
    setReason("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Update Task Status</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 p-5">
          <div className="flex flex-col gap-1">
            <p className="font-normal text-slate-500 text-xs">
              Task: <span className="text-slate-900 font-medium">{taskId}</span>
            </p>
            <p className="font-normal text-slate-500 text-xs">
              Current Status:{" "}
              <span className="text-slate-900 font-medium">{currentStatus}</span>
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-900 text-xs">
              New Status
            </label>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Select new status" />
              </SelectTrigger>
              <SelectContent>
                {availableStatuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-900 text-xs">
              Reason for Change
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide a reason for this status change..."
              className="w-full min-h-[100px] px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-slate-300 resize-none"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedStatus || !reason.trim()}
            className="bg-amber-400 hover:bg-amber-500 text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Update Status
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
