import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/use-toast";
import "../pages/userManagement.css"; // use the same style file as dashboard

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: string;
}

// Exact role labels -> role IDs used by backend. Keep these IDs stable.
const ROLE_OPTIONS = [
  { value: "employee", label: "Employee" },
  { value: "supervisor", label: "Supervisor" },
  { value: "project_manager", label: "Project Manager" },
  { value: "hr_manager", label: "HR Manager" },
  { value: "super_admin", label: "Admin" },
];

const DEPARTMENT_OPTIONS = [
  { value: "engineering", label: "Engineering" },
  { value: "hr", label: "Human Resources" },
  { value: "finance", label: "Finance" },
  { value: "marketing", label: "Marketing" },
  { value: "sales", label: "Sales" },
  { value: "operations", label: "Operations" },
  { value: "it", label: "IT Support" },
];

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "employee",
    department: "",
    status: "active",
    password: "",
  });
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { token } = useAuth() as { token?: string };

  const fetchUsers = async () => {
    // ensure we have a token (best-effort). If missing, attempt fetch without auth as a fallback.
    const cleanToken = token ? String(token).replace(/^Bearer\s+/i, "") : null;
    if (!cleanToken) console.debug('[UserManagement] no token found, will try unauthenticated fetch as fallback');

    // Try three strategies in order: dev-proxy relative path, direct backend host, unauthenticated
    const attempts = [
      { url: '/api/users', auth: !!cleanToken },
      { url: 'http://127.0.0.1:5000/users', auth: !!cleanToken },
      { url: '/api/users', auth: false },
    ];

    for (const attempt of attempts) {
      try {
        console.debug('[UserManagement] fetching users', attempt);
        const res = await axios.get(attempt.url, attempt.auth ? {
          headers: { Authorization: `Bearer ${cleanToken}` }
        } : undefined);
        // Accept array or wrapped { users: [...] } response shapes
        const data = Array.isArray(res.data) ? res.data : (res.data.users || res.data.data || []);
        setUsers(data);
        return;
      } catch (err: any) {
        console.warn('[UserManagement] fetch attempt failed', attempt.url, err?.response?.status, err?.message);
        // continue to next attempt
      }
    }

    // If we reach here, all attempts failed
    console.error('Failed to fetch users after multiple attempts');
    toast({ title: 'Error', description: 'Failed to load users (see console)', variant: 'destructive' });
  };

  // re-run when token becomes available
  useEffect(() => {
    fetchUsers();
  }, [token]);

  const handleAddUser = async () => {
    try {
      const payload = {
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role,
        department: newUser.department,
      };

  // POST via dev proxy
  const res = await axios.post("/api/register", payload);
      toast({
        title: "User Added",
        description: res.data.message || `${newUser.name} registered successfully.`,
      });

      fetchUsers();
      setNewUser({ name: "", email: "", role: "employee", department: "", status: "active", password: "" });
      setIsAddUserOpen(false);
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to add user",
        variant: "destructive",
      });
    }
  };

  const handleEditUser = async () => {
    if (!editingUser) return;
    try {
      const payload = {
        name: editingUser.name,
        email: editingUser.email,
        role: editingUser.role,
        department: editingUser.department,
        status: editingUser.status,
      };

      if (!token) throw new Error('No auth token');

      const res = await axios.put(`/api/users/${editingUser._id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast({
        title: "User Updated",
        description: res.data.message,
      });

      fetchUsers();
      setEditingUser(null);
      setIsEditUserOpen(false);
    } catch (err: any) {
      console.error('Failed to update user:', err);
      toast({
        title: "Error",
        description: err.response?.data?.message || err.message || "Failed to update user",
        variant: "destructive",
      });
    }
  };

  const handleDeleteUser = async (id: string) => {
    // confirm destructive action
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;

    try {
      // Resolve token from context or localStorage (handle either raw or 'Bearer ...')
      const stored = token || localStorage.getItem('hrms_token') || '';
      const cleanToken = String(stored).replace(/^Bearer\s+/i, '') || null;

      // Optimistic UI: remove locally first for snappy UX, but keep a copy to restore on failure
      const previous = users;
      setDeletingId(id);
      setUsers((u) => u.filter((x) => x._id !== id));

      // Try multiple paths (add '/users' proxied path too) and include auth when available
      const attempts = [
        { url: `/api/users/${id}`, auth: !!cleanToken },
        { url: `/users/${id}`, auth: !!cleanToken },
        { url: `http://127.0.0.1:5000/users/${id}`, auth: !!cleanToken }
      ];

      let lastErr: any = null;
      for (const attempt of attempts) {
        try {
          console.debug('[UserManagement] deleting user', attempt.url, { auth: attempt.auth });
          const res = await axios.delete(attempt.url, attempt.auth ? {
            headers: { Authorization: `Bearer ${cleanToken}` }
          } : undefined);

          toast({
            title: "User Deleted",
            description: res.data?.message || "User deleted successfully",
          });

          // fetchUsers to reconcile with server (best-effort)
          await fetchUsers();
          lastErr = null;
          break;
        } catch (err: any) {
          console.warn('[UserManagement] delete attempt failed', attempt.url, err?.response?.status, err?.message, err?.response?.data);
          lastErr = err;
          // try next
        }
      }

      if (lastErr) {
        // restore previous users list
        setUsers(previous);
        throw lastErr;
      }
    } catch (err: any) {
      console.error('Failed to delete user:', err);
      // show more details when available
      const status = err.response?.status;
      const serverMsg = err.response?.data?.message || err.response?.data || err.message;
      toast({
        title: status ? `Error (${status})` : "Error",
        description: serverMsg || "Failed to delete user",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="relative min-h-screen p-8 overflow-hidden">
      {/* Background Animation */}
      <ul className="circles">
        {Array.from({ length: 10 }).map((_, i) => (
          <li key={i}></li>
        ))}
      </ul>

      <div className="glass-header mb-6 relative z-10">
        <h2 className="text-3xl font-bold glass-text-primary">User Management</h2>
        <p className="glass-text-secondary mt-2">
          Manage all users, roles, and departments here.
        </p>
      </div>

      <div className="flex justify-between items-center mb-6 relative z-10">
        <h3 className="text-lg font-semibold glass-text-primary">
          Total Users: {users.length}
        </h3>
        <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
          <DialogTrigger asChild>
            <Button className="glass-button">Add User</Button>
          </DialogTrigger>
          <DialogContent className="glass-card border border-red-300">
            <DialogHeader>
              <DialogTitle className="glass-text-primary">Add New User</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label className="glass-text-secondary">Name</Label>
                <Input
                  className="glass-item"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                />
              </div>
              <div>
                <Label className="glass-text-secondary">Email</Label>
                <Input
                  type="email"
                  className="glass-item"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                />
              </div>
              <div>
                <Label className="glass-text-secondary">Password</Label>
                <Input
                  type="password"
                  className="glass-item"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                />
              </div>
              <div>
                <Label className="glass-text-secondary">Role</Label>
                <Select
                  value={newUser.role}
                  onValueChange={(value) => setNewUser({ ...newUser, role: value })}
                >
                  <SelectTrigger className="glass-item">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent className="z-[10001]" side="bottom" align="start">
                    {ROLE_OPTIONS.map((role) => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="glass-text-secondary">Department</Label>
                <Select
                  value={newUser.department}
                  onValueChange={(value) => setNewUser({ ...newUser, department: value })}
                >
                  <SelectTrigger className="glass-item">
                    <SelectValue placeholder="Select a department" />
                  </SelectTrigger>
                  <SelectContent className="z-[10001]" side="bottom" align="start">
                    {DEPARTMENT_OPTIONS.map((dept) => (
                      <SelectItem key={dept.value} value={dept.value}>
                        {dept.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button className="glass-button w-full" onClick={handleAddUser}>
                Save
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* User Table */}
      <div className="glass-card border border-red-300 relative z-10 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="glass-item">
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user._id} className="glass-item hover:bg-red-50/40 transition">
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.role}</TableCell>
                <TableCell>{user.department}</TableCell>
                <TableCell>{user.status}</TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    className="glass-button-outline mr-2"
                    onClick={() => {
                      setEditingUser(user);
                      setIsEditUserOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="glass-button-outline"
                    onClick={() => handleDeleteUser(user._id)}
                    disabled={deletingId === user._id}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Edit Dialog */}
      {editingUser && (
        <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
          <DialogContent className="glass-card border border-red-300">
            <DialogHeader>
              <DialogTitle className="glass-text-primary">Edit User</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label className="glass-text-secondary">Name</Label>
                <Input
                  className="glass-item"
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                />
              </div>
              <div>
                <Label className="glass-text-secondary">Email</Label>
                <Input
                  className="glass-item"
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                />
              </div>
              <div>
                <Label className="glass-text-secondary">Role</Label>
                <Select
                  value={editingUser.role}
                  onValueChange={(value) => setEditingUser({ ...editingUser, role: value })}
                >
                  <SelectTrigger className="glass-item">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent className="z-[10001]" side="bottom" align="start">
                    {ROLE_OPTIONS.map((role) => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="glass-text-secondary">Department</Label>
                <Select
                  value={editingUser.department}
                  onValueChange={(value) => setEditingUser({ ...editingUser, department: value })}
                >
                  <SelectTrigger className="glass-item">
                    <SelectValue placeholder="Select a department" />
                  </SelectTrigger>
                  <SelectContent className="z-[10001]" side="bottom" align="start">
                    {DEPARTMENT_OPTIONS.map((dept) => (
                      <SelectItem key={dept.value} value={dept.value}>
                        {dept.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="glass-text-secondary">Status</Label>
                <Select
                  value={editingUser.status}
                  onValueChange={(value) => setEditingUser({ ...editingUser, status: value })}
                >
                  <SelectTrigger className="glass-item">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent className="z-[10001]" side="bottom" align="start">
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="glass-button w-full" onClick={handleEditUser}>
                Save Changes
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default UserManagement;
