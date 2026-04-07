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

interface UpdateUserRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  userEmail: string;
  currentRole: string;
  hasNatSecAccess: boolean;
  onUpdateRole: (newRole: string, natSecAccess: boolean) => void;
}

export const UpdateUserRoleModal = ({
  isOpen,
  onClose,
  userName,
  userEmail,
  currentRole,
  hasNatSecAccess,
  onUpdateRole,
}: UpdateUserRoleModalProps): JSX.Element => {
  const [selectedRole, setSelectedRole] = useState<string>(currentRole);
  const [natSecAccess, setNatSecAccess] = useState<boolean>(hasNatSecAccess);

  const handleSubmit = () => {
    onUpdateRole(selectedRole, natSecAccess);
    onClose();
  };

  const handleCancel = () => {
    setSelectedRole(currentRole);
    setNatSecAccess(hasNatSecAccess);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-black">
            Update User Role
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
              User: <span className="text-black font-medium">{userEmail}</span>
            </p>
            <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
              Current Role:{" "}
              <span className="text-black font-medium">{currentRole}</span>
            </p>
          </div>

          <div className="space-y-2">
            <label className="[font-family:'Inter',Helvetica] font-medium text-black text-sm block">
              Role
            </label>
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Admin">Administrator</SelectItem>
                <SelectItem value="Manager">Manager</SelectItem>
                <SelectItem value="User">User</SelectItem>
              </SelectContent>
            </Select>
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
            className="bg-[#FDB022] hover:bg-[#e09e1a] text-black px-8 py-2.5 rounded-lg [font-family:'Inter',Helvetica] font-medium text-sm"
          >
            Update Role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
