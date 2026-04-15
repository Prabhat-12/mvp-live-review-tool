import { useState } from "react";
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
  userName: _userName,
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
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Update User Role</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 p-5">
          <div className="flex flex-col gap-1">
            <p className="font-normal text-slate-500 text-xs">
              User: <span className="text-slate-900 font-medium">{userEmail}</span>
            </p>
            <p className="font-normal text-slate-500 text-xs">
              Current Role:{" "}
              <span className="text-slate-900 font-medium">{currentRole}</span>
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-900 text-xs">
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

          <div className="flex items-center justify-between py-2 px-3 border border-slate-200 rounded-lg bg-slate-50">
            <div className="flex flex-col gap-0.5">
              <span className="font-medium text-slate-900 text-xs">National Security Access</span>
              <span className="font-normal text-slate-500 text-xs">Grants access to NatSec-classified tasks</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={natSecAccess}
              onClick={() => setNatSecAccess(!natSecAccess)}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 ${
                natSecAccess ? "bg-amber-400" : "bg-slate-200"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                  natSecAccess ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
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
            className="bg-amber-400 hover:bg-amber-500 text-slate-900"
          >
            Update Role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
