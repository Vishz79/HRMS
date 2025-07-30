import React, { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  Clock, 
  Users, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  TrendingUp,
  FileText,
  Bell,
  Settings,
  Shield,
  BookUser,
  PieChart
} from 'lucide-react';

const getDashboardContent = (role: string) => {
  const roleConfigs = {
    employee: {
      title: 'Employee Dashboard',
      description: 'Overview of your work status and activities',
      stats: [
        { title: 'Leave Balance', value: '18 days', icon: Calendar, color: 'text-green-600' },
        { title: 'Attendance This Month', value: '22/23 days', icon: Clock, color: 'text-blue-600' },
        { title: 'Pending Requests', value: '2', icon: FileText, color: 'text-orange-600' },
        { title: 'Notifications', value: '5', icon: Bell, color: 'text-purple-600' },
      ],
      cards: [
        {
          title: 'Quick Actions',
          items: ['Apply for Leave', 'Mark Attendance', 'View Payslip', 'Update Profile'],
          icon: Clock
        },
        {
          title: 'Recent Activities',
          items: ['Leave approved - Annual Leave', 'Attendance marked for today', 'Profile updated', 'New policy notification'],
          icon: CheckCircle
        }
      ]
    },
    supervisor: {
      title: 'Supervisor Dashboard',
      description: 'Manage your team and approve requests',
      stats: [
        { title: 'Team Members', value: '12', icon: Users, color: 'text-blue-600' },
        { title: 'Pending Approvals', value: '4', icon: AlertCircle, color: 'text-orange-600' },
        { title: 'Team Attendance', value: '92%', icon: CheckCircle, color: 'text-green-600' },
        { title: 'On Leave Today', value: '2', icon: Calendar, color: 'text-red-600' },
      ],
      cards: [
        {
          title: 'Team Overview',
          items: ['John Doe - Present', 'Jane Smith - On Leave', 'Mike Johnson - Present', 'Sarah Wilson - Late'],
          icon: Users
        },
        {
          title: 'Pending Actions',
          items: ['Review leave request from John', 'Approve timesheet for Jane', 'Performance review due', 'Team meeting scheduled'],
          icon: AlertCircle
        }
      ]
    },
    project_manager: {
      title: 'Project Manager Dashboard',
      description: 'Monitor project resources and team availability',
      stats: [
        { title: 'Active Projects', value: '6', icon: FileText, color: 'text-blue-600' },
        { title: 'Team Availability', value: '85%', icon: Users, color: 'text-green-600' },
        { title: 'Upcoming Deadlines', value: '3', icon: AlertCircle, color: 'text-orange-600' },
        { title: 'Resource Utilization', value: '78%', icon: TrendingUp, color: 'text-purple-600' },
      ],
      cards: [
        {
          title: 'Project Status',
          items: ['Website Redesign - On Track', 'Mobile App - Delayed', 'API Integration - Completed', 'Testing Phase - In Progress'],
          icon: PieChart
        },
        {
          title: 'Resource Planning',
          items: ['Allocate developer for Q4', 'Review project timeline', 'Budget approval needed', 'Client meeting scheduled'],
          icon: TrendingUp
        }
      ]
    },
    hr_manager: {
      title: 'HR Manager Dashboard',
      description: 'Comprehensive HR metrics and management tools',
      stats: [
        { title: 'Total Employees', value: '245', icon: Users, color: 'text-blue-600' },
        { title: 'New Hires This Month', value: '8', icon: CheckCircle, color: 'text-green-600' },
        { title: 'Leave Requests', value: '23', icon: Calendar, color: 'text-orange-600' },
        { title: 'Performance Reviews', value: '15', icon: FileText, color: 'text-purple-600' },
      ],
      cards: [
        {
          title: 'HR Metrics',
          items: ['Employee satisfaction: 4.2/5', 'Turnover rate: 3.2%', 'Average tenure: 2.8 years', 'Training completion: 89%'],
          icon: BookUser
        },
        {
          title: 'Action Items',
          items: ['Schedule interviews for open positions', 'Process payroll for November', 'Update employee handbook', 'Conduct exit interviews'],
          icon: AlertCircle
        }
      ]
    },
    super_admin: {
      title: 'Super Admin Dashboard',
      description: 'System-wide controls and administrative functions',
      stats: [
        { title: 'System Users', value: '267', icon: Users, color: 'text-blue-600' },
        { title: 'Active Sessions', value: '156', icon: CheckCircle, color: 'text-green-600' },
        { title: 'System Alerts', value: '3', icon: AlertCircle, color: 'text-red-600' },
        { title: 'Data Backup', value: '99.9%', icon: TrendingUp, color: 'text-purple-600' },
      ],
      cards: [
        {
          title: 'System Health',
          items: ['Server uptime: 99.98%', 'Database performance: Good', 'Security scan: Passed', 'Backup status: Current'],
          icon: Shield
        },
        {
          title: 'Administrative Tasks',
          items: ['Review user permissions', 'Update security policies', 'System maintenance scheduled', 'Generate monthly reports'],
          icon: Settings
        }
      ]
    }
  };

  return roleConfigs[role as keyof typeof roleConfigs] || {
    title: 'Dashboard',
    description: 'Welcome to HRMS',
    stats: [],
    cards: []
  };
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
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const content = getDashboardContent(user.role);

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{content.title}</h1>
          <p className="text-gray-600 mt-2">{content.description}</p>
        </div>
        <Badge variant="outline" className="text-sm px-4 py-1">
          {user.role.replace('_', ' ').toUpperCase()}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {content.stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow hover:translate-y-[-4px]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full bg-gray-50 ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {content.cards.map((card, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow hover:translate-y-[-4px]">
            <CardHeader className="flex flex-row items-center space-x-4">
              <card.icon className={`h-6 w-6 ${index % 2 === 0 ? 'text-blue-600' : 'text-purple-600'}`} />
              <CardTitle className="text-lg">{card.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {card.items.map((item, itemIndex) => (
                  <div 
                    key={itemIndex} 
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <span className="text-sm text-gray-700">{item}</span>
                    <Badge variant={itemIndex % 2 === 0 ? 'default' : 'secondary'} className="text-xs">
                      {itemIndex % 2 === 0 ? 'Active' : 'Pending'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div className="mb-4 md:mb-0">
              <h3 className="text-lg font-semibold text-gray-900">Welcome back, {user.name}!</h3>
              <p className="text-gray-600 mt-1">
                You have a great day ahead. Let's make it productive!
              </p>
            </div>
            <div className="flex space-x-3">
              <Button 
                variant="outline" 
                className="border-blue-600 text-blue-600 hover:bg-blue-50"
              >
                Quick Tour
              </Button>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                Get Started
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};