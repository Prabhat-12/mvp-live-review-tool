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
import { supabase, isSupabaseConfigured } from "../lib/supabase";

type UserRole = "Admin" | "Manager" | "User";

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUserAdded: () => void;
}

export function getAvatarInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}

export const AddUserModal = ({
  isOpen,
  onClose,
  onUserAdded,
}: AddUserModalProps): JSX.Element => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("User");
  const [joined, setJoined] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setName("");
    setEmail("");
    setRole("User");
    setJoined("");
    setError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || !joined) {
      setError("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      if (!isSupabaseConfigured) {
        throw new Error(
          "Supabase is not configured. Please set up your environment variables.",
        );
      }

      const { error: insertError } = await supabase
        .from("portal_users")
        .insert({
          name: name.trim(),
          email: email.trim(),
          role,
          has_nat_sec_access: false,
          joined,
          avatar: getAvatarInitial(name),
        });

      if (insertError) {
        if (insertError.code === "23505") {
          setError("A user with this email address already exists.");
        } else {
          setError(insertError.message);
        }
        return;
      }

      onUserAdded();
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Add New User</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 p-5">
          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-900 text-xs">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-slate-300"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-900 text-xs">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              placeholder="email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-slate-300"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-900 text-xs">
              Role <span className="text-red-500">*</span>
            </label>
            <Select
              value={role}
              onValueChange={(val) => setRole(val as UserRole)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="User">User</SelectItem>
                <SelectItem value="Manager">Manager</SelectItem>
                <SelectItem value="Admin">Administrator</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-900 text-xs">
              Joining Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={joined}
              onChange={(e) => setJoined(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-slate-300"
            />
          </div>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-amber-400 hover:bg-amber-500 text-slate-900"
          >
            {isSubmitting ? "Adding..." : "Add User"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
