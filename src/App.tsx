import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { Layout } from "@/components/Layout";
import { Login } from "@/pages/Login";
import { Dashboard } from "@/pages/Dashboard";
import { LeaveApplication } from "@/pages/LeaveApplication";
import { LeaveStatus } from "@/pages/LeaveStatus";
import { UserManagement } from "@/pages/UserManagement";
import { AccessDenied } from "@/pages/AccessDenied";
import NotFound from "@/pages/NotFound";
import { useEffect } from "react";

const queryClient = new QueryClient();

const ProtectedRoute = ({ 
  children, 
  allowedRoles 
}: { 
  children: React.ReactNode;
  allowedRoles?: string[];
}) => {
  const { isAuthenticated, user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, loading, navigate]);

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user?.role && !allowedRoles.includes(user.role)) {
    return <Navigate to="/access-denied" replace />;
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <Routes>
      <Route 
        path="/login" 
        element={isAuthenticated ? <Navigate to={`/${user?.role}`} /> : <Login />} 
      />
      
      <Route 
        path="/" 
        element={
          <Navigate to={
            isAuthenticated 
              ? user?.role === 'super_admin' 
                ? '/admin' 
                : `/${user?.role}`
              : '/login'
          } />
        } 
      />
      
      {/* Role-specific dashboards */}
      <Route 
        path="/employee" 
        element={
          <ProtectedRoute allowedRoles={['employee']}>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/supervisor" 
        element={
          <ProtectedRoute allowedRoles={['supervisor']}>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/project_manager" 
        element={
          <ProtectedRoute allowedRoles={['project_manager']}>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/hr_manager" 
        element={
          <ProtectedRoute allowedRoles={['hr_manager']}>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute allowedRoles={['super_admin']}>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
      
      {/* Shared routes */}
      <Route 
        path="/leave/apply" 
        element={
          <ProtectedRoute allowedRoles={['employee', 'supervisor', 'hr_manager', 'super_admin']}>
            <LeaveApplication />
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/leave/status" 
        element={
          <ProtectedRoute allowedRoles={['employee', 'supervisor', 'hr_manager', 'super_admin']}>
            <LeaveStatus />
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/users" 
        element={
          <ProtectedRoute allowedRoles={['hr_manager', 'super_admin']}>
            <UserManagement />
          </ProtectedRoute>
        } 
      />
      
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