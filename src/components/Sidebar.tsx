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
    { name: 'Attendance', href: '/attendance', icon: Clock },
    { name: 'Leave Status', href: '/leave/status', icon: Calendar },
    { name: 'Profile', href: '/profile', icon: User },
    { name: 'Notifications', href: '/notifications', icon: Bell },
  ],
  project_manager: [
    { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
    { name: 'Team Overview', href: '/team', icon: Users },
    { name: 'Leave Application', href: '/leave/apply', icon: FileText },
    { name: 'Leave Approvals', href: '/leave/approvals', icon: FileText },
    { name: 'Attendance', href: '/attendance', icon: Clock },
    { name: 'Leave Status', href: '/leave/status', icon: Calendar },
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
    { name: 'User   Management', href: '/users', icon: Users },
    { name: 'Role Management', href: '/roles', icon: Shield },
    { name: 'System Settings', href: '/settings', icon: Settings },
    { name: 'Leave Policy', href: '/admin/leave-policy', icon: FileText },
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
      className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-red-800 text-white shadow-md focus:outline-none"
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
    <div className={`fixed inset-0 z-40 ${menuOpen ? '' : 'hidden'}`}> 
      <div className="fixed inset-y-0 left-0 w-64 glass-sidebar flex flex-col">
        <div className="flex items-center flex-shrink-0 px-4 py-4 border-b border-white/20">
          <img 
            src="https://www.google.com/imgres?q=Ambrum%20Solutions&imgurl=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1741524856829870080%2FQ1eUCr6X_400x400.jpg&imgrefurl=https%3A%2F%2Fx.com%2FAmbrumSolutions&docid=Rt-9cZRRgB3u4M&tbnid=90CJ0dnMXs34kM&vet=12ahUKEwiT4PacsIyQAxXtf_UHHWMCOycQM3oECCAQAA..i&w=400&h=400&hcb=2&itg=1&ved=2ahUKEwiT4PacsIyQAxXtf_UHHWMCOycQM3oECCAQAA" 
            alt="HR Logo" 
            className="w-8 h-8 rounded-lg" 
          />
          <span className="ml-3 text-2xl font-semibold text-white">HRMS</span>
          <button
            className="ml-auto p-2 rounded-md glass-button-outline"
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
                className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md glass-item transition-all duration-200 text-white ${
                  isActive ? 'border-l-2 border-white' : ''
                }`}
                onClick={() => setMenuOpen(false)}
              >
                <item.icon
                  className={`mr-3 h-5 w-5 transition-colors text-white ${
                    isActive ? 'text-white' : 'text-white'
                  }`}
                />
                {item.name}
              </NavLink>
            );
          })}
        </nav>
        <div className="px-2 pt-4 border-t border-white/20">
          <div className="flex items-center px-2 py-3 text-sm">
            <div className="w-8 h-8 rounded-full flex items-center justify-center glass-button-outline">
              <span className="text-white font-medium text-xs">
                {user.name.split(' ').map(n => n[0]).join('')}
              </span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-white">{user.name}</p>
              <p className="text-xs text-white capitalize">{user.role.replace('_', ' ')}</p>
            </div>
          </div>
          <Button onClick={logout} className="glass-button-outline w-full justify-start mt-2 bg-white text-black">
            <LogOut className="mr-3 h-4 w-4 text-black" />
            <span className="text-black">Sign out</span>
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {Hamburger}
      {MobileSidebar}
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 glass-sidebar">
        <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
          <div className="flex items-center flex-shrink-0 px-4">
            <img 
              src="https://www.google.com/imgres?q=Ambrum%20Solutions&imgurl=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1741524856829870080%2FQ1eUCr6X_400x400.jpg&imgrefurl=https%3A%2F%2Fx.com%2FAmbrumSolutions&docid=Rt-9cZRRgB3u4M&tbnid=90CJ0dnMXs34kM&vet=12ahUKEwiT4PacsIyQAxXtf_UHHWMCOycQM3oECCAQAA..i&w=400&h=400&hcb=2&itg=1&ved=2ahUKEwiT4PacsIyQAxXtf_UHHWMCOycQM3oECCAQAA" 
              alt="HR Logo" 
              className="w-8 h-8 rounded-lg" 
            />
            <span className="ml-3 text-2xl font-semibold text-white">HRMS</span>
          </div>
          <div className="mt-8 flex flex-col flex-grow">
            <nav className="flex-1 px-2 space-y-1">
              {userNav.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md glass-item transition-all duration-200 text-white ${
                      isActive ? 'border-l-2 border-white' : ''
                    }`}
                  >
                    <item.icon
                      className={`mr-3 h-5 w-5 transition-colors text-white ${
                        isActive ? 'text-white' : 'text-white'
                      }`}
                    />
                    {item.name}
                  </NavLink>
                );
              })}
            </nav>
            <div className="px-2 pt-4 border-t border-white/20">
              <div className="flex items-center px-2 py-3 text-sm">
                <div className="w-8 h-8 rounded-full flex items-center justify-center glass-button-outline">
                  <span className="text-white font-medium text-xs">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-white">{user.name}</p>
                  <p className="text-xs text-white capitalize">{user.role.replace('_', ' ')}</p>
                </div>
              </div>
              <Button onClick={logout} className="glass-button-outline w-full justify-start mt-2 bg-white text-black">
                <LogOut className="mr-3 h-4 w-4 text-black" />
                <span className="text-black">Sign out</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Sidebar;
