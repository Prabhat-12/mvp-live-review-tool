import { MoreVertical, Search, Trash2, UserCog } from "lucide-react";
import React, { useState, useMemo } from "react";
import { Avatar, AvatarFallback } from "../../../../components/ui/avatar";
import { Button } from "../../../../components/ui/button";
import { ScrollArea } from "../../../../components/ui/scroll-area";
import { UpdateUserRoleModal } from "../../../../components/UpdateUserRoleModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../components/ui/dropdown-menu";

interface User {
  id: number;
  name: string;
  email: string;
  role: "Admin" | "Manager" | "User";
  hasNatSecAccess: boolean;
  joined: string;
  avatar: string;
  avatarColor: string;
}

const ITEMS_PER_PAGE = 10;

export const UserManagementSection = (): JSX.Element => {
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([
    {
      id: 1,
      name: "Rishabh Chaturvedi",
      email: "rishabh.chaturvedi@littleplace.com",
      role: "User",
      hasNatSecAccess: false,
      joined: "17/09/2025",
      avatar: "R",
      avatarColor: "#FDB022",
    },
    {
      id: 2,
      name: "Dave Braithwaite",
      email: "david.braithwaite@littleplace.com",
      role: "Admin",
      hasNatSecAccess: true,
      joined: "08/08/2025",
      avatar: "D",
      avatarColor: "#FDB022",
    },
    {
      id: 3,
      name: "Bosco Lai",
      email: "bosco@littleplace.com",
      role: "User",
      hasNatSecAccess: false,
      joined: "30/07/2025",
      avatar: "B",
      avatarColor: "#FDB022",
    },
    {
      id: 4,
      name: "Sanyam Jain",
      email: "sanyam.jain@littleplace.com",
      role: "Manager",
      hasNatSecAccess: false,
      joined: "30/07/2025",
      avatar: "S",
      avatarColor: "#FDB022",
    },
    {
      id: 5,
      name: "Shalaina Parikh",
      email: "shalaina@littleplace.com",
      role: "Admin",
      hasNatSecAccess: true,
      joined: "30/07/2025",
      avatar: "S",
      avatarColor: "#FDB022",
    },
    {
      id: 6,
      name: "Prabhat M.",
      email: "prabhatmotwani752@gmail.com",
      role: "User",
      hasNatSecAccess: false,
      joined: "25/07/2025",
      avatar: "P",
      avatarColor: "#FDB022",
    },
    {
      id: 7,
      name: "Gaurav Bajaj",
      email: "gaurav@littleplace.com",
      role: "Manager",
      hasNatSecAccess: false,
      joined: "21/07/2025",
      avatar: "g",
      avatarColor: "#FDB022",
    },
    {
      id: 8,
      name: "Vishakha Naik",
      email: "vishakha@littleplace.com",
      role: "User",
      hasNatSecAccess: false,
      joined: "21/07/2025",
      avatar: "V",
      avatarColor: "#FDB022",
    },
    {
      id: 9,
      name: "Prabhat M",
      email: "prabhat+@littleplace.com",
      role: "User",
      hasNatSecAccess: false,
      joined: "16/07/2025",
      avatar: "P",
      avatarColor: "#FDB022",
    },
    {
      id: 10,
      name: "David Braithwaite",
      email: "david.braithwaite@littleplace.us",
      role: "Admin",
      hasNatSecAccess: true,
      joined: "11/07/2025",
      avatar: "D",
      avatarColor: "#FDB022",
    },
  ]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch = searchQuery === "" ||
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRole = roleFilter === "All Roles" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [searchQuery, roleFilter, users]);

  const handleUpdateRole = (userId: number, newRole: string, natSecAccess: boolean) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === userId
          ? { ...user, role: newRole as "Admin" | "Manager" | "User", hasNatSecAccess: natSecAccess }
          : user
      )
    );
  };

  const handleDeleteUser = (userId: number) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
    }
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
      <div className="flex flex-col items-start gap-6 p-7 bg-white">
        <header className="flex items-start justify-between w-full">
          <div className="flex flex-col gap-2">
            <h1 className="font-semibold text-black text-2xl [font-family:'Inter',Helvetica]">
              User Management
            </h1>
            <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-base">
              Manage user roles and permissions
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00000080]" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-[#0000001a] rounded-md text-sm [font-family:'Inter',Helvetica] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2 border border-[#0000001a] rounded-md text-sm [font-family:'Inter',Helvetica] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent"
            >
              <option>All Roles</option>
              <option>Admin</option>
              <option>Manager</option>
              <option>User</option>
            </select>
          </div>
        </header>

        <div className="w-full bg-white rounded-lg border border-[#0000001a]">
          <table className="w-full">
            <thead className="border-b border-[#0000001a]">
              <tr>
                <th className="text-left px-6 py-4 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-sm">
                  User
                </th>
                <th className="text-left px-6 py-4 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-sm">
                  Email
                </th>
                <th className="text-left px-6 py-4 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-sm">
                  Role
                </th>
                <th className="text-left px-6 py-4 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-sm">
                  Joined
                </th>
                <th className="text-left px-6 py-4 [font-family:'Inter',Helvetica] font-medium text-[#00000080] text-sm">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {currentUsers.map((user, index) => (
                <tr
                  key={user.id}
                  className={`border-b border-[#0000001a] ${
                    index === currentUsers.length - 1 ? "border-b-0" : ""
                  }`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-9 h-9">
                        <AvatarFallback
                          className="text-white text-sm font-medium"
                          style={{ backgroundColor: user.avatarColor }}
                        >
                          {user.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <span className="[font-family:'Inter',Helvetica] font-normal text-black text-sm">
                        {user.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                      {user.email}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="[font-family:'Inter',Helvetica] font-normal text-black text-sm">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
                      {user.joined}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-8 h-8 p-0 hover:bg-[#0000000a]"
                        onClick={() => handleChangeRole(user)}
                      >
                        <UserCog className="w-4 h-4 text-[#00000080]" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8 p-0 hover:bg-[#0000000a]"
                          >
                            <MoreVertical className="w-4 h-4 text-[#00000080]" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleDeleteUser(user.id)}
                            className="text-[#dc2626] focus:text-[#dc2626] focus:bg-[#fee2e2] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between w-full mt-4">
          <p className="[font-family:'Inter',Helvetica] font-normal text-[#00000080] text-sm">
            Showing {startIndex + 1} to {Math.min(endIndex, filteredUsers.length)} of {filteredUsers.length} results
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 p-0 text-[#00000080]"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(1)}
            >
              &laquo;
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 p-0 text-[#00000080]"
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
                  className={`w-8 h-8 p-0 rounded ${
                    currentPage === pageNum
                      ? "bg-[#FDB022] hover:bg-[#f5a310] text-white"
                      : "bg-white hover:bg-[#f9fafb] text-[#00000080]"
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
              className="w-8 h-8 p-0 text-[#00000080]"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              &rsaquo;
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 p-0 text-[#00000080]"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(totalPages)}
            >
              &raquo;
            </Button>
          </div>
        </div>
      </div>
    </ScrollArea>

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
  </>
  );
};
