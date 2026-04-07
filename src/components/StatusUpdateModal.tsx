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
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-black">
            Update Task Status
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
              Task: <span className="text-black font-medium">{taskId}</span>
            </p>
            <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
              Current Status:{" "}
              <span className="text-black font-medium">{currentStatus}</span>
            </p>
          </div>

          <div className="space-y-2">
            <label className="[font-family:'Inter',Helvetica] font-medium text-black text-sm block">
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

          <div className="space-y-2">
            <label className="[font-family:'Inter',Helvetica] font-medium text-black text-sm block">
              Reason for Change
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide a reason for this status change..."
              className="w-full min-h-[120px] px-4 py-3 border border-[#0000001a] rounded-lg [font-family:'Inter',Helvetica] text-sm focus:outline-none focus:ring-2 focus:ring-[#FDB022] focus:border-transparent resize-none"
            />
          </div>
        </div>

        <DialogFooter className="gap-3">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="px-8 py-2.5 rounded-lg [font-family:'Inter',Helvetica] font-medium text-sm border-[#0000001a]"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedStatus || !reason.trim()}
            className="bg-[#FDB022] hover:bg-[#e09e1a] text-black px-8 py-2.5 rounded-lg [font-family:'Inter',Helvetica] font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Update Status
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
