import React, { useState } from 'react';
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
    { name: 'Leave Application', href: '/leave/apply', icon: FileText },
    { name: 'Leave Approvals', href: '/leave/approvals', icon: FileText },
    { name: 'Team Attendance', href: '/attendance', icon: Clock },
    { name: 'My Leave', href: '/leave/status', icon: Calendar },
    { name: 'Profile', href: '/profile', icon: User },
    { name: 'Notifications', href: '/notifications', icon: Bell },
  ],
  project_manager: [
    { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
    { name: 'Team Overview', href: '/team', icon: Users },
    { name: 'Leave Application', href: '/leave/apply', icon: FileText },
    { name: 'Leave Approvals', href: '/leave/approvals', icon: FileText },
    { name: 'Attendance', href: '/attendance', icon: Clock },
    { name: 'My Leave', href: '/leave/status', icon: Calendar },
    { name: 'Profile', href: '/profile', icon: User },
    { name: 'Notifications', href: '/notifications', icon: Bell },
  ],
  hr_manager: [
    { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
    { name: 'User Management', href: '/users', icon: Users },
    { name: 'Leave Application', href: '/leave/apply', icon: FileText },
    { name: 'Leave Approvals', href: '/leave/approvals', icon: FileText },
    { name: 'Attendance Reports', href: '/attendance', icon: Clock },
    { name: 'Notifications', href: '/notifications', icon: Bell },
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

function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!user) return null;

  const userNav = navigation[user.role] || navigation.employee;

  // Hamburger button for mobile
  const Hamburger = (
    <button
      className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-blue-500 text-white shadow-md focus:outline-none"
      aria-label="Open sidebar menu"
      onClick={() => setMenuOpen(true)}
    >
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <rect y="5" width="24" height="2" rx="1" fill="currentColor" />
        <rect y="11" width="24" height="2" rx="1" fill="currentColor" />
        <rect y="17" width="24" height="2" rx="1" fill="currentColor" />
      </svg>
    </button>
  );

  // Mobile sidebar overlay
  const MobileSidebar = (
    <div className={`fixed inset-0 z-40 bg-black/30 ${menuOpen ? '' : 'hidden'}`}> 
      <div className="fixed left-0 top-0 h-full w-64 bg-white shadow-lg flex flex-col">
        <div className="flex items-center flex-shrink-0 px-4 py-4 border-b border-blue-100">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-blue-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">HR</span>
          </div>
          <span className="ml-3 text-xl font-semibold text-blue-900">HRMS</span>
          <button
            className="ml-auto p-2 rounded-md text-blue-700 hover:bg-blue-100"
            aria-label="Close sidebar menu"
            onClick={() => setMenuOpen(false)}
          >
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
              <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" />
              <line x1="6" y1="18" x2="18" y2="6" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </div>
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {userNav.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-100 text-blue-800 border-r-2 border-blue-400'
                    : 'text-gray-600 hover:bg-blue-50 hover:text-blue-700'
                }`}
                onClick={() => setMenuOpen(false)}
              >
                <item.icon
                  className={`mr-3 h-5 w-5 transition-colors ${
                    isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-blue-500'
                  }`}
                />
                {item.name}
              </NavLink>
            );
          })}
        </nav>
        <div className="px-2 pt-4 border-t border-blue-100">
          <div className="flex items-center px-2 py-3 text-sm">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-300 to-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white font-medium text-xs">
                {user.name.split(' ').map(n => n[0]).join('')}
              </span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-blue-900">{user.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user.role.replace('_', ' ')}</p>
            </div>
          </div>
          <Button
            onClick={logout}
            variant="ghost"
            className="w-full justify-start text-gray-600 hover:text-blue-700 hover:bg-blue-50"
          >
            <LogOut className="mr-3 h-4 w-4" />
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {Hamburger}
      {MobileSidebar}
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white shadow-md border-r border-blue-100">
        <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
          <div className="flex items-center flex-shrink-0 px-4">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">HR</span>
            </div>
            <span className="ml-3 text-xl font-semibold text-blue-900">HRMS</span>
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
                        ? 'bg-blue-100 text-blue-800 border-r-2 border-blue-400'
                        : 'text-gray-600 hover:bg-blue-50 hover:text-blue-700'
                    }`}
                  >
                    <item.icon
                      className={`mr-3 h-5 w-5 transition-colors ${
                        isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-blue-500'
                      }`}
                    />
                    {item.name}
                  </NavLink>
                );
              })}
            </nav>
            <div className="px-2 pt-4 border-t border-blue-100">
              <div className="flex items-center px-2 py-3 text-sm">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-300 to-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-medium text-xs">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-blue-900">{user.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user.role.replace('_', ' ')}</p>
                </div>
              </div>
              <Button
                onClick={logout}
                variant="ghost"
                className="w-full justify-start text-gray-600 hover:text-blue-700 hover:bg-blue-50"
              >
                <LogOut className="mr-3 h-4 w-4" />
                Sign out
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Sidebar;
