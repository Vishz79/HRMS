import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { Layout } from "@/components/Layout";

// ✅ Page imports
import { Login } from "@/pages/Login";
import { Dashboard } from "@/pages/Dashboard";
import { LeaveApplication } from "@/pages/LeaveApplication";
import { LeaveStatus } from "@/pages/LeaveStatus";
import { LeaveApproval } from "@/pages/LeaveApproval";
import UserManagement  from "@/pages/UserManagement";
import { AccessDenied } from "@/pages/AccessDenied";
import NotFound from "@/pages/NotFound";
import { Attendance } from "@/pages/Attendance";
import { Profile } from "@/pages/Profile";
import { NotificationsPage } from "@/pages/NotificationsPage";
import { TeamOverview } from "@/pages/TeamOverview"; 
import RoleManagementPage from "@/pages/RoleManagementPage"; 
import SystemSettingsPage from "@/pages/SystemSettingsPage"; // ✅ New System Settings page
import LeavePolicyPage from "@/pages/Admin/LeavePolicy";
import EventManagement from "@/pages/Admin/events";

const queryClient = new QueryClient();

/**
 * ✅ Protects routes for logged-in users only
 */
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

/**
 * ✅ Protects routes by role
 */
const RoleProtectedRoute = ({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles: string[];
}) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" />;
  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/access-denied" />;
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Login & Root Redirect */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />}
      />
      <Route
        path="/"
        element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />}
      />

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Leave Application */}
      <Route
        path="/leave/apply"
        element={
          <ProtectedRoute>
            <LeaveApplication />
          </ProtectedRoute>
        }
      />

      {/* Leave Status */}
      <Route
        path="/leave/status"
        element={
          <ProtectedRoute>
            <LeaveStatus />
          </ProtectedRoute>
        }
      />

      {/* Leave Approval (Supervisor + PM only) */}
      <Route
        path="/leave/approvals"
        element={
          <RoleProtectedRoute allowedRoles={["supervisor", "project_manager","hr_manager"]}>
            <LeaveApproval />
          </RoleProtectedRoute>
        }
      />

      {/* Attendance */}
      <Route
        path="/attendance"
        element={
          <ProtectedRoute>
            <Attendance />
          </ProtectedRoute>
        }
      />

      {/* Profile */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* Notifications */}
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />

      {/* Team Overview (Project Manager only) */}
      <Route
        path="/team"
        element={
          <RoleProtectedRoute allowedRoles={["project_manager"]}>
            <TeamOverview />
          </RoleProtectedRoute>
        }
      />

      {/* User Management (Admins & HR only) */}
      <Route
        path="/users"
        element={
          <RoleProtectedRoute allowedRoles={["super_admin", "hr_manager"]}>
            <UserManagement />
          </RoleProtectedRoute>
        }
      />

      {/* ✅ Role Management (Admins & HR only) */}
      <Route
        path="/roles"
        element={
          <RoleProtectedRoute allowedRoles={["super_admin", "hr_manager"]}>
            <RoleManagementPage />
          </RoleProtectedRoute>
        }
      />

      {/* ✅ System Settings (Super Admin only) */}
      <Route
        path="/settings"
        element={
          <RoleProtectedRoute allowedRoles={["super_admin"]}>
            <SystemSettingsPage />
          </RoleProtectedRoute>
        }
      />

      {/* Leave Policy (Super Admin only) */}
      <Route
        path="/admin/leave-policy"
        element={
          <RoleProtectedRoute allowedRoles={["super_admin"]}>
            <LeavePolicyPage />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/admin/events"
        element={
       <RoleProtectedRoute allowedRoles={['super_admin']}>
      <EventManagement />
    </RoleProtectedRoute>
  }
/>

      {/* Error Routes */}
      <Route path="/access-denied" element={<AccessDenied />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Layout>
            <AppRoutes />
          </Layout>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
