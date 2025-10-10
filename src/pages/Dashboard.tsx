import React, { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Sidebar from '@/components/Sidebar'; // Adjust path if needed
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, Clock, Users, CheckCircle, AlertCircle, TrendingUp, 
  FileText, Bell, Settings, Shield, BookUser, PieChart 
} from 'lucide-react';

// Import your glass.css file
import '../styles/glass.css';

const getDashboardContent = (role: string) => {
  const roleConfigs = {
    employee: {
      title: 'Employee Dashboard',
      description: 'Overview of your work status and activities',
      stats: [
        { title: 'Leave Balance', value: '18 days', icon: Calendar, color: 'text-black' },
        { title: 'Attendance This Month', value: '22/23 days', icon: Clock, color: 'text-black' },
        { title: 'Pending Requests', value: '2', icon: FileText, color: 'text-black' },
        { title: 'Notifications', value: '5', icon: Bell, color: 'text-black' },
      ],
      cards: [
        { title: 'Quick Actions', items: ['Apply for Leave', 'Mark Attendance', 'View Payslip', 'Update Profile'], icon: Clock },
        { title: 'Recent Activities', items: ['Leave approved - Annual Leave', 'Attendance marked for today', 'Profile updated', 'New policy notification'], icon: CheckCircle }
      ]
    },
    supervisor: {
      title: 'Supervisor Dashboard',
      description: 'Manage your team and approve requests',
      stats: [
        { title: 'Team Members', value: '12', icon: Users, color: 'text-black' },
        { title: 'Pending Approvals', value: '4', icon: AlertCircle, color: 'text-black' },
        { title: 'Team Attendance', value: '92%', icon: CheckCircle, color: 'text-black' },
        { title: 'On Leave Today', value: '2', icon: Calendar, color: 'text-black' },
      ],
      cards: [
        { title: 'Team Overview', items: ['John Doe - Present', 'Jane Smith - On Leave', 'Mike Johnson - Present', 'Sarah Wilson - Late'], icon: Users },
        { title: 'Pending Actions', items: ['Review leave request from John', 'Approve timesheet for Jane', 'Performance review due', 'Team meeting scheduled'], icon: AlertCircle }
      ]
    },
    project_manager: {
      title: 'Project Manager Dashboard',
      description: 'Monitor project resources and team availability',
      stats: [
        { title: 'Active Projects', value: '6', icon: FileText, color: 'text-black' },
        { title: 'Team Availability', value: '85%', icon: Users, color: 'text-black' },
        { title: 'Upcoming Deadlines', value: '3', icon: AlertCircle, color: 'text-black' },
        { title: 'Resource Utilization', value: '78%', icon: TrendingUp, color: 'text-black' },
      ],
      cards: [
        { title: 'Project Status', items: ['Website Redesign - On Track', 'Mobile App - Delayed', 'API Integration - Completed', 'Testing Phase - In Progress'], icon: PieChart },
        { title: 'Resource Planning', items: ['Allocate developer for Q4', 'Review project timeline', 'Budget approval needed', 'Client meeting scheduled'], icon: TrendingUp }
      ]
    },
    hr_manager: {
      title: 'HR Manager Dashboard',
      description: 'Comprehensive HR metrics and management tools',
      stats: [
        { title: 'Total Employees', value: '245', icon: Users, color: 'text-black' },
        { title: 'New Hires This Month', value: '8', icon: CheckCircle, color: 'text-black' },
        { title: 'Leave Requests', value: '23', icon: Calendar, color: 'text-black' },
        { title: 'Performance Reviews', value: '15', icon: FileText, color: 'text-black' },
      ],
      cards: [
        { title: 'HR Metrics', items: ['Employee satisfaction: 4.2/5', 'Turnover rate: 3.2%', 'Average tenure: 2.8 years', 'Training completion: 89%'], icon: BookUser },
        { title: 'Action Items', items: ['Schedule interviews for open positions', 'Process payroll for November', 'Update employee handbook', 'Conduct exit interviews'], icon: AlertCircle }
      ]
    },
    super_admin: {
      title: 'Super Admin Dashboard',
      description: 'System-wide controls and administrative functions',
      stats: [
        { title: 'System Users', value: '267', icon: Users, color: 'text-black' },
        { title: 'Active Sessions', value: '156', icon: CheckCircle, color: 'text-black' },
        { title: 'System Alerts', value: '3', icon: AlertCircle, color: 'text-black' },
        { title: 'Data Backup', value: '99.9%', icon: TrendingUp, color: 'text-black' },
      ],
      cards: [
        { title: 'System Health', items: ['Server uptime: 99.98%', 'Database performance: Good', 'Security scan: Passed', 'Backup status: Current'], icon: Shield },
        { title: 'Administrative Tasks', items: ['Review user permissions', 'Update security policies', 'System maintenance scheduled', 'Generate monthly reports'], icon: Settings }
      ]
    }
  };
  return roleConfigs[role as keyof typeof roleConfigs] || { title: 'Dashboard', description: 'Welcome to HRMS', stats: [], cards: [] };
};

export const Dashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  if (loading || !user) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
      </div>
    );
  }

  const content = getDashboardContent(user.role);

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 relative overflow-hidden p-4 ml-0 lg:ml-10 z-10">
        {/* Animated Background */}
        <ul className="circles">
          {Array.from({ length: 10 }).map((_, i) => <li key={i}></li>)}
        </ul>

        {/* Header */}
        <div className="glass-header mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold glass-text-primary">{content.title}</h1>
              <p className="glass-text-secondary mt-2">{content.description}</p>
            </div>
            <Badge className="glass-badge text-sm px-4 py-1">
              {user.role.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
        </div>

   {/* Stats Cards */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
  {content.stats.map((stat, index) => (
    <Card key={index} className="glass-card border border-red-300 p-6">
      <CardContent className="p-0">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium glass-text-secondary">{stat.title}</p>
            <p className="text-3xl font-bold mt-2 glass-text-primary">{stat.value}</p>
          </div>
          <div className={`p-3 rounded-full bg-black/5 ${stat.color}`}>
            <stat.icon className="h-6 w-6 glass-icon-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  ))}
</div>

{/* Detail Cards */}
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
  {content.cards.map((card, index) => (
    <Card key={index} className="glass-card border border-red-300">
      <CardHeader className="flex flex-row items-center space-x-4 p-6 pb-4">
        <card.icon className="h-6 w-6 glass-icon-primary" />
        <CardTitle className="text-lg glass-text-primary">{card.title}</CardTitle>
      </CardHeader>
      <CardContent className="p-6 pt-0">
        <div className="space-y-3">
          {card.items.map((item, itemIndex) => (
            <div key={itemIndex} className="glass-item flex items-center justify-between p-3 rounded-lg">
              <span className="text-sm glass-text-primary">{item}</span>
              <Badge className="bg-red-100 text-red-700">
                {itemIndex % 2 === 0 ? 'Active' : 'Pending'}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  ))}
</div>


        {/* Welcome Card */}
        <Card className="glass-welcome">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between">
              <div className="mb-4 md:mb-0">
                <h3 className="text-lg font-semibold glass-text-primary">Welcome back, {user.name}!</h3>
                <p className="mt-1 glass-text-secondary">
                  You have a great day ahead. Let's make it productive!
                </p>
              </div>
              <div className="flex space-x-3">
                <Button className="glass-button-outline">Quick Tour</Button>
                <Button className="glass-button">Get Started</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
