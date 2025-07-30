
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { 
  User, 
  Calendar, 
  Clock, 
  Users, 
  Settings, 
  Bell,
  LogOut,
  BarChart3,
  FileText,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const navigation = {
  employee: [
    { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
    { name: 'Leave Application', href: '/leave/apply', icon: FileText },
    { name: 'Leave Status', href: '/leave/status', icon: Calendar },
    { name: 'Attendance', href: '/attendance', icon: Clock },
    { name: 'Profile', href: '/profile', icon: User },
    { name: 'Notifications', href: '/notifications', icon: Bell },
  ],
  supervisor: [
    { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
    { name: 'Leave Approvals', href: '/leave/approvals', icon: FileText },
    { name: 'Team Attendance', href: '/attendance', icon: Clock },
    { name: 'My Leave', href: '/leave/status', icon: Calendar },
    { name: 'Profile', href: '/profile', icon: User },
    { name: 'Notifications', href: '/notifications', icon: Bell },
  ],
  project_manager: [
    { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
    { name: 'Team Overview', href: '/team', icon: Users },
    { name: 'Leave Approvals', href: '/leave/approvals', icon: FileText },
    { name: 'Attendance', href: '/attendance', icon: Clock },
    { name: 'My Leave', href: '/leave/status', icon: Calendar },
    { name: 'Profile', href: '/profile', icon: User },
    { name: 'Notifications', href: '/notifications', icon: Bell },
  ],
  hr_manager: [
    { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
    { name: 'User Management', href: '/users', icon: Users },
    { name: 'Leave Management', href: '/leave/approvals', icon: FileText },
    { name: 'Attendance Reports', href: '/attendance', icon: Clock },
    { name: 'Notifications', href: '/notifications', icon: Bell },
    { name: 'Settings', href: '/settings', icon: Settings },
    { name: 'Profile', href: '/profile', icon: User },
  ],
  super_admin: [
    { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
    { name: 'User Management', href: '/users', icon: Users },
    { name: 'Role Management', href: '/roles', icon: Shield },
    { name: 'System Settings', href: '/settings', icon: Settings },
    { name: 'Attendance', href: '/attendance', icon: Clock },
    { name: 'Leave Management', href: '/leave/approvals', icon: FileText },
    { name: 'Notifications', href: '/notifications', icon: Bell },
    { name: 'Profile', href: '/profile', icon: User },
  ],
};

export const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const userNav = navigation[user.role] || navigation.employee;

  return (
    <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white shadow-lg border-r border-gray-200">
      <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
        <div className="flex items-center flex-shrink-0 px-4">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">HR</span>
          </div>
          <span className="ml-3 text-xl font-semibold text-gray-900">HRMS</span>
        </div>
        
        <div className="mt-8 flex flex-col flex-grow">
          <nav className="flex-1 px-2 space-y-1">
            {userNav.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <item.icon
                    className={`mr-3 h-5 w-5 transition-colors ${
                      isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                    }`}
                  />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>
          
          <div className="px-2 pt-4 border-t border-gray-200">
            <div className="flex items-center px-2 py-3 text-sm">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-medium text-xs">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-700">{user.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role.replace('_', ' ')}</p>
              </div>
            </div>
            
            <Button
              onClick={logout}
              variant="ghost"
              className="w-full justify-start text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            >
              <LogOut className="mr-3 h-4 w-4" />
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
