import { MoreVertical, Search, Trash2, UserCog, UserPlus } from "lucide-react";
import { useState, useMemo, useEffect, useCallback } from "react";
import { Avatar, AvatarFallback } from "../../../../components/ui/avatar";
import { Button } from "../../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../../../components/ui/dialog";
import { ScrollArea } from "../../../../components/ui/scroll-area";
import { UpdateUserRoleModal } from "../../../../components/UpdateUserRoleModal";
import { AddUserModal } from "../../../../components/AddUserModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../components/ui/dropdown-menu";
import { supabase, isSupabaseConfigured } from "../../../../lib/supabase";

interface User {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Manager" | "User";
  hasNatSecAccess: boolean;
  joined: string;
  avatar: string;
}

const ITEMS_PER_PAGE = 10;

const MOCK_USERS: User[] = [
  { id: "1",  name: "Rishabh Chaturvedi", email: "rishabh.chaturvedi@littleplace.com", role: "User",    hasNatSecAccess: false, joined: "17/09/2025", avatar: "R" },
  { id: "2",  name: "Dave Braithwaite",   email: "david.braithwaite@littleplace.com",  role: "Admin",   hasNatSecAccess: true,  joined: "08/08/2025", avatar: "D" },
  { id: "3",  name: "Bosco Lai",          email: "bosco@littleplace.com",              role: "User",    hasNatSecAccess: false, joined: "30/07/2025", avatar: "B" },
  { id: "4",  name: "Sanyam Jain",        email: "sanyam.jain@littleplace.com",        role: "Manager", hasNatSecAccess: false, joined: "30/07/2025", avatar: "S" },
  { id: "5",  name: "Shalaina Parikh",    email: "shalaina@littleplace.com",           role: "Admin",   hasNatSecAccess: true,  joined: "30/07/2025", avatar: "S" },
  { id: "6",  name: "Prabhat M.",         email: "prabhat.m@littleplace.com",          role: "User",    hasNatSecAccess: false, joined: "25/07/2025", avatar: "P" },
  { id: "7",  name: "Gaurav Bajaj",       email: "gaurav@littleplace.com",             role: "Manager", hasNatSecAccess: false, joined: "21/07/2025", avatar: "G" },
  { id: "8",  name: "Vishakha Naik",      email: "vishakha@littleplace.com",           role: "User",    hasNatSecAccess: false, joined: "21/07/2025", avatar: "V" },
  { id: "9",  name: "Prabhat M",          email: "prabhat+@littleplace.com",           role: "User",    hasNatSecAccess: false, joined: "16/07/2025", avatar: "P" },
  { id: "10", name: "David Braithwaite",  email: "david.braithwaite@littleplace.us",   role: "Admin",   hasNatSecAccess: true,  joined: "11/07/2025", avatar: "D" },
];

function formatDate(dateStr: string): string {
  if (dateStr.includes("-")) {
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  }
  return dateStr;
}

export const UserManagementSection = (): JSX.Element => {
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setUsers(MOCK_USERS);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("portal_users")
        .select("*")
        .order("joined", { ascending: false });

      if (error) {
        console.error("Failed to fetch users:", error.message);
        setUsers(MOCK_USERS);
      } else {
        const mapped: User[] = (data ?? []).map((row) => ({
          id: row.id as string,
          name: row.name as string,
          email: row.email as string,
          role: row.role as "Admin" | "Manager" | "User",
          hasNatSecAccess: row.has_nat_sec_access as boolean,
          joined: formatDate(row.joined as string),
          avatar: row.avatar as string,
        }));
        setUsers(mapped);
      }
    } catch {
      setUsers(MOCK_USERS);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        searchQuery === "" ||
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRole =
        roleFilter === "All Roles" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [searchQuery, roleFilter, users]);

  const handleUpdateRole = (userId: string, newRole: string, natSecAccess: boolean) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === userId
          ? { ...user, role: newRole as "Admin" | "Manager" | "User", hasNatSecAccess: natSecAccess }
          : user,
      ),
    );
  };

  const handleDeleteUser = (userId: string) => {
    setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
    setUserToDelete(null);
  };

  const handleChangeRole = (user: User) => {
    setSelectedUser(user);
    setIsRoleModalOpen(true);
  };

  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentUsers = filteredUsers.slice(startIndex, endIndex);

  return (
    <>
      <ScrollArea className="w-full h-full">
        <div className="flex flex-col items-start justify-center gap-6 py-6 bg-white">
          <header className="flex items-start justify-between w-full px-3 pt-1">
            <div className="flex flex-col gap-1">
              <h1 className="font-semibold text-slate-900 text-xl">
                User Management
              </h1>
              <p className="font-normal text-slate-500 text-sm">
                Manage user roles and permissions
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-60">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" strokeWidth={1.75} />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-slate-300"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-slate-300"
              >
                <option>All Roles</option>
                <option>Admin</option>
                <option>Manager</option>
                <option>User</option>
              </select>
            </div>
          </header>

          <div className="w-full bg-white border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead className="border-b border-slate-200 border-t-0 border-x-0 bg-slate-50">
                <tr>
                  <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                    User
                  </th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                    Email
                  </th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                    Role
                  </th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                    Joined
                  </th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-800 text-xs">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-8 text-center text-xs text-slate-400">
                      Loading users...
                    </td>
                  </tr>
                ) : currentUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-8 text-center text-xs text-slate-400">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  currentUsers.map((user, index) => (
                    <tr
                      key={user.id}
                      className={`border-b border-slate-100 hover:bg-slate-50/80 transition-colors ${
                        index === currentUsers.length - 1 ? "border-b-0" : ""
                      }`}
                    >
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="bg-amber-400 text-slate-900 text-xs font-medium">
                              {user.avatar}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-normal text-slate-900 text-xs">
                            {user.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <span className="font-normal text-slate-500 text-xs">
                          {user.email}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <span className="font-normal text-slate-900 text-xs">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <span className="font-normal text-slate-500 text-xs">
                          {user.joined}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 p-0"
                            onClick={() => handleChangeRole(user)}
                            aria-label="Change user role"
                          >
                            <UserCog className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 p-0"
                                aria-label="More options"
                              >
                                <MoreVertical className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => setUserToDelete(user)}
                                className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4 mr-2" strokeWidth={1.75} />
                                Delete User
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
              <p className="font-normal text-slate-500 text-xs">
                Showing {filteredUsers.length === 0 ? 0 : startIndex + 1} to{" "}
                {Math.min(endIndex, filteredUsers.length)} of{" "}
                {filteredUsers.length} results
              </p>
              <Button
                onClick={() => setIsAddUserModalOpen(true)}
                className="h-8 px-3 bg-amber-400 hover:bg-amber-500 text-slate-900 text-xs font-medium flex items-center gap-1.5"
              >
                <UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
                Add New User
              </Button>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0 text-slate-500"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(1)}
              >
                &laquo;
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0 text-slate-500"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                &lsaquo;
              </Button>
              {Array.from({ length: Math.min(totalPages, 3) }, (_, i) => {
                let pageNum;
                if (totalPages <= 3) {
                  pageNum = i + 1;
                } else if (currentPage === 1) {
                  pageNum = i + 1;
                } else if (currentPage === totalPages) {
                  pageNum = totalPages - 2 + i;
                } else {
                  pageNum = currentPage - 1 + i;
                }
                return (
                  <Button
                    key={pageNum}
                    className={`h-8 w-8 p-0 rounded border text-xs font-medium ${
                      currentPage === pageNum
                        ? "border-amber-400 bg-amber-400 text-slate-900 hover:bg-amber-500"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0 text-slate-500"
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                &rsaquo;
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 p-0 text-slate-500"
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage(totalPages)}
              >
                &raquo;
              </Button>
            </div>
          </div>
        </div>
      </ScrollArea>

      <Dialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600 px-1">
            Are you sure you want to delete{" "}
            <span className="font-medium text-slate-900">{userToDelete?.name}</span>?
            This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUserToDelete(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => userToDelete && handleDeleteUser(userToDelete.id)}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {selectedUser && (
        <UpdateUserRoleModal
          isOpen={isRoleModalOpen}
          onClose={() => {
            setIsRoleModalOpen(false);
            setSelectedUser(null);
          }}
          userName={selectedUser.name}
          userEmail={selectedUser.email}
          currentRole={selectedUser.role}
          hasNatSecAccess={selectedUser.hasNatSecAccess}
          onUpdateRole={(newRole, natSecAccess) =>
            handleUpdateRole(selectedUser.id, newRole, natSecAccess)
          }
        />
      )}

      <AddUserModal
        isOpen={isAddUserModalOpen}
        onClose={() => setIsAddUserModalOpen(false)}
        onUserAdded={fetchUsers}
      />
    </>
  );
};
