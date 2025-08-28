import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Users, Search, Edit, Trash2, UserPlus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const mockUsers = [
  { id: '1', name: 'John Employee', email: 'john.employee@hrms.com', role: 'employee', department: 'Engineering', status: 'active', joinDate: '2023-01-15' },
  { id: '2', name: 'Jane Supervisor', email: 'jane.supervisor@hrms.com', role: 'supervisor', department: 'Engineering', status: 'active', joinDate: '2022-08-10' },
  { id: '3', name: 'Mike Manager', email: 'mike.manager@hrms.com', role: 'project_manager', department: 'Product', status: 'active', joinDate: '2021-03-22' },
  { id: '4', name: 'Sarah HR', email: 'sarah.hr@hrms.com', role: 'hr_manager', department: 'Human Resources', status: 'active', joinDate: '2020-11-05' },
  { id: '5', name: 'Alex Developer', email: 'alex.dev@hrms.com', role: 'employee', department: 'Engineering', status: 'inactive', joinDate: '2023-06-01' },
];

const departments = ['Engineering', 'Product', 'Human Resources', 'Marketing', 'Sales', 'Finance'];
const roles = [
  { value: 'employee', label: 'Employee' },
  { value: 'supervisor', label: 'Supervisor' },
  { value: 'project_manager', label: 'Project Manager' },
  { value: 'hr_manager', label: 'HR Manager' },
  { value: 'super_admin', label: 'Super Admin' },
];

const getRoleColor = (role: string) => {
  switch (role) {
    case 'super_admin':
      return 'bg-red-100 text-red-800';
    case 'hr_manager':
      return 'bg-purple-100 text-purple-800';
    case 'project_manager':
      return 'bg-blue-100 text-blue-800';
    case 'supervisor':
      return 'bg-green-100 text-green-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getStatusColor = (status: string) => {
  return status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600';
};

export const UserManagement = () => {
  const [users, setUsers] = useState(mockUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'employee',
    department: '',
    status: 'active'
  });

  const { user: currentUser } = useAuth();
  const { toast } = useToast();

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          user.department.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const handleAddUser = () => {
    const user = {
      id: Date.now().toString(),
      ...newUser,
      joinDate: new Date().toISOString().split('T')[0]
    };
    setUsers([...users, user]);
    setNewUser({ name: '', email: '', role: 'employee', department: '', status: 'active' });
    setIsAddUserOpen(false);
    toast({
      title: "User Added",
      description: `${user.name} has been added successfully.`,
    });
  };

  const handleDeleteUser = (userId: string) => {
    setUsers(users.filter(u => u.id !== userId));
    toast({
      title: "User Deleted",
      description: "User has been removed from the system.",
    });
  };

  const canManageUsers = currentUser?.role === 'hr_manager' || currentUser?.role === 'super_admin';

  if (!canManageUsers) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-gray-600">You don't have permission to access user management.</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen p-6 space-y-6 text-gray-800"
      style={{
        backgroundImage: `
          url('https://www.transparenttextures.com/patterns/cubes.png'),
          linear-gradient(135deg, #b7cef1ff 0%, #8bb6f6ff 100%)
        `,
        backgroundSize: "cover",
        backgroundBlendMode: "overlay",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold text-blue-900 mb-3 drop-shadow">User Management</h1>
          <p className="mb-8 text-lg text-blue-800">Manage system users and their roles</p>
        </div>

        <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-200 hover:bg-blue-300 text-gray-900">
              <UserPlus className="h-4 w-4 mr-2" />
              Add User
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white/70 backdrop-blur-lg border border-gray-200 shadow-lg rounded-xl text-gray-900">
            <DialogHeader>
              <DialogTitle>Add New User</DialogTitle>
              <DialogDescription>Create a new user account</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-gray-800">Full Name</Label>
                <Input
                  id="name"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                  placeholder="Enter full name"
                  className="bg-white/20 text-gray-900 placeholder-gray-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-800">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  placeholder="Enter email address"
                  className="bg-white/20 text-gray-900 placeholder-gray-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role" className="text-gray-800">Role</Label>
                <Select value={newUser.role} onValueChange={(value) => setNewUser({...newUser, role: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="department" className="text-gray-800">Department</Label>
                <Select value={newUser.department} onValueChange={(value) => setNewUser({...newUser, department: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleAddUser}
                className="w-full bg-blue-200 hover:bg-blue-300 text-gray-900 mt-2"
              >
                Add User
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* User Directory */}
      <Card className="bg-white/20 backdrop-blur-lg border border-white/30 shadow-lg rounded-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-gray-700" />
            User Directory
          </CardTitle>
          <CardDescription className="text-gray-700">View and manage all system users</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/20 text-gray-900 placeholder-gray-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredUsers.map((user) => (
              <div key={user.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-white/20 backdrop-blur-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-white/30 rounded-full flex items-center justify-center">
                      <span className="text-gray-900 font-medium">
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{user.name}</h3>
                      <p className="text-gray-700">{user.email}</p>
                      <p className="text-gray-600">{user.department}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge className={getRoleColor(user.role)}>
                      {roles.find(r => r.value === user.role)?.label}
                    </Badge>
                    <Badge className={getStatusColor(user.status)}>
                      {user.status}
                    </Badge>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-8 text-gray-600">
              No users found matching your criteria.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
