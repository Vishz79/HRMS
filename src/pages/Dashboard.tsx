import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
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

  const getDashboardContent = (role: string, stats: any, activities: string[]) => {
  // small helpers to format times and hours for display in cards
  const formatTime = (val: any) => {
    if (!val) return null;
    try {
      const s = String(val);
      // HH:MM pattern (24h)
      const hhmm = s.match(/^(\d{1,2}):(\d{2})$/);
      if (hhmm) {
        const h = parseInt(hhmm[1], 10);
        const m = parseInt(hhmm[2], 10);
        const d = new Date();
        d.setHours(h, m, 0, 0);
        return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      }
      // ISO / full datetime
      const parsed = Date.parse(s);
      if (!isNaN(parsed)) {
        return new Date(parsed).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      }
      // fallback: return raw string
      return s;
    } catch (e) {
      return String(val);
    }
  };

  const formatHours = (val: any) => {
    if (val == null || val === '') return '0 h';
    const num = Number(val);
    if (isNaN(num)) return `${val} h`;
    const hours = Math.floor(num);
    const minutes = Math.round((num - hours) * 60);
    if (minutes === 0) return `${hours} h`;
    return `${hours} h ${minutes} m`;
  };
  const roleConfigs = {
    employee: {
      title: 'Employee Dashboard',
      description: 'Overview of your leave status and attendance',
      stats: [
        { title: 'Leave Balance', value: stats.leave_balance || '0 days', icon: Calendar, color: 'text-black' },
        { title: 'Attendance This Month', value: stats.attendance || '0/0 days', icon: Clock, color: 'text-black' },
        { title: 'Pending Requests', value: stats.pending_requests || '0', icon: FileText, color: 'text-black' },
        { title: 'Notifications', value: stats.notifications || '0', icon: Bell, color: 'text-black' },
      ],
      cards: [
        { title: 'Check-In', items: [stats?.check_in_time ? `Checked in: ${formatTime(stats.check_in_time)}` : 'Not checked in'], icon: Clock },
        { title: 'Check-Out', items: [stats?.check_out_time ? `Checked out: ${formatTime(stats.check_out_time)}` : 'Not checked out'], icon: Clock },
        { title: 'Total Working Hours', items: [stats?.total_working_hours ? formatHours(stats.total_working_hours) : '0 h'], icon: CheckCircle }
      ]
    },
    supervisor: {
      title: 'Supervisor Dashboard',
      description: 'Manage your team and approve requests',
      stats: [
        { title: 'Team Members', value: stats.team_members || '0', icon: Users, color: 'text-black' },
        { title: 'Pending Approvals', value: stats.pending_approvals || '0', icon: AlertCircle, color: 'text-black' },
        { title: 'Attendance', value: stats.team_attendance || '0%', icon: CheckCircle, color: 'text-black' },
        { title: 'On Leave Today', value: stats.on_leave_today || '0', icon: Calendar, color: 'text-black' },
      ],
      cards: [
        { title: 'Check-In', items: [stats?.check_in_time ? `Checked in: ${formatTime(stats.check_in_time)}` : 'Not checked in'], icon: Clock },
        { title: 'Check-Out', items: [stats?.check_out_time ? `Checked out: ${formatTime(stats.check_out_time)}` : 'Not checked out'], icon: Clock },
        { title: 'Total Working Hours', items: [stats?.total_working_hours ? formatHours(stats.total_working_hours) : '0 h'], icon: CheckCircle }
      ]
    },
    project_manager: {
      title: 'Project Manager Dashboard',
      description: 'Monitor project resources and team availability',
      stats: [
        { title: 'Team Members', value: stats.team_members || '0', icon: Users, color: 'text-black' },
        { title: 'Pending Approvals', value: stats.pending_approvals || '0', icon: AlertCircle, color: 'text-black' },
        { title: 'Team Attendance', value: stats.team_attendance || '0%', icon: CheckCircle, color: 'text-black' },
        { title: 'On Leave Today', value: stats.on_leave_today || '0', icon: Calendar, color: 'text-black' },
      ],
      cards: [
        { title: 'Check-In', items: [stats?.check_in_time ? `Checked in: ${formatTime(stats.check_in_time)}` : 'Not checked in'], icon: Clock },
        { title: 'Check-Out', items: [stats?.check_out_time ? `Checked out: ${formatTime(stats.check_out_time)}` : 'Not checked out'], icon: Clock },
        { title: 'Total Working Hours', items: [stats?.total_working_hours ? formatHours(stats.total_working_hours) : '0 h'], icon: CheckCircle }
      ]
    },
    hr_manager: {
      title: 'HR Manager Dashboard',
      description: 'Comprehensive HR metrics and management tools',
      stats: [
        { title: 'Total Employees', value: stats.total_employees || '0', icon: Users, color: 'text-black' },
        { title: 'New Hires This Month', value: stats.new_hires || '0', icon: CheckCircle, color: 'text-black' },
        { title: 'Leave Requests', value: stats.leave_requests || '0', icon: Calendar, color: 'text-black' },
        { title: 'Performance Reviews', value: stats.performance_reviews || '0', icon: FileText, color: 'text-black' },
      ],
      cards: [
        { title: 'Check-In', items: [stats?.check_in_time ? `Checked in: ${formatTime(stats.check_in_time)}` : 'Not checked in'], icon: Clock },
        { title: 'Check-Out', items: [stats?.check_out_time ? `Checked out: ${formatTime(stats.check_out_time)}` : 'Not checked out'], icon: Clock },
        { title: 'Total Working Hours', items: [stats?.total_working_hours ? formatHours(stats.total_working_hours) : '0 h'], icon: CheckCircle }
      ]
    },
    super_admin: {
      title: 'Super Admin Dashboard',
      description: 'System-wide controls and administrative functions',
      stats: [
        { title: 'System Users', value: stats.system_users || '0', icon: Users, color: 'text-black' },
        { title: 'Active Sessions', value: stats.active_sessions || '0', icon: CheckCircle, color: 'text-black' },
        { title: 'System Alerts', value: stats.system_alerts || '0', icon: AlertCircle, color: 'text-black' },
        { title: 'Data Backup', value: stats.data_backup || '0%', icon: TrendingUp, color: 'text-black' },
      ],
      cards: [
        { title: 'System Health', items: ['Server uptime: 99.98%', 'Database performance: Good', 'Security scan: Passed', 'Backup status: Current'], icon: Shield },
        { title: 'Administrative Tasks', items: ['Review user permissions', 'Update security policies', 'System maintenance scheduled', 'Generate monthly reports'], icon: Settings }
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
  const [stats, setStats] = useState({});
  const [activities, setActivities] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      // Sanitize token: stored value may already include the 'Bearer ' prefix
      const raw = localStorage.getItem('hrms_token') ?? '';
      const token = String(raw).replace(/^Bearer\s+/i, '');
      if (!token) {
        console.debug('No auth token found for dashboard fetch');
        return;
      }

      const [statsResponse, activitiesResponse] = await Promise.all([
        axios.get('http://127.0.0.1:5000/dashboard/stats', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://127.0.0.1:5000/dashboard/recent-activities', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      // Debugging: log raw responses so we can see field names returned by backend
      console.debug('dashboard/stats response:', statsResponse.data);
      console.debug('dashboard/recent-activities response:', activitiesResponse.data);

      // Normalize known backend field name variations (camelCase vs snake_case)
      const rawStats = statsResponse.data || {};
      const normalizedStats: any = {
        ...rawStats,
        check_in_time:
          rawStats.check_in_time ?? rawStats.checkInTime ?? rawStats.check_in ?? null,
        check_out_time:
          rawStats.check_out_time ?? rawStats.checkOutTime ?? rawStats.check_out ?? null,
        total_working_hours:
          rawStats.total_working_hours ?? rawStats.totalWorkingHours ?? rawStats.workedHours ?? rawStats.worked_hours ?? null,
      };

      // If backend stats don't include today's attendance, fall back to /attendance/my
      if (!normalizedStats.check_in_time || !normalizedStats.check_out_time || normalizedStats.total_working_hours == null) {
        // Try lightweight single-record endpoint first
        try {
          const latestRes = await axios.get('http://127.0.0.1:5000/attendance/latest', {
            headers: { Authorization: `Bearer ${token}` }
          });
          console.debug('/attendance/latest response:', latestRes.data);
          const todays = latestRes.data;
          if (todays && (todays.date || todays.check_in_time || todays.checkInTime)) {
            const ci = todays.checkInTime ?? todays.check_in_time ?? todays.check_in ?? null;
            const co = todays.checkOutTime ?? todays.check_out_time ?? todays.check_out ?? null;
            const wh = todays.workedHours ?? todays.worked_hours ?? null;
            normalizedStats.check_in_time = normalizedStats.check_in_time || ci;
            normalizedStats.check_out_time = normalizedStats.check_out_time || co;
            normalizedStats.total_working_hours = normalizedStats.total_working_hours ?? wh;
          }
        } catch (e) {
          // fallback to full attendance/my list if latest doesn't exist or fails
          try {
            const attendanceRes = await axios.get('http://127.0.0.1:5000/attendance/my', {
              headers: { Authorization: `Bearer ${token}` }
            });
            console.debug('/attendance/my response:', attendanceRes.data);

            // find today's or most recent record
            const records = Array.isArray(attendanceRes.data)
              ? attendanceRes.data
              : (attendanceRes.data.records || []);

            const today = new Date().toISOString().slice(0, 10);

            // Important: sort newest -> oldest
            const sorted = [...records].sort(
              (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
            );

            const todays = sorted.find((r: any) => r.date === today) || sorted[0] || null;

            if (todays) {
              const ci = todays.checkInTime ?? todays.check_in_time ?? todays.check_in ?? null;
              const co = todays.checkOutTime ?? todays.check_out_time ?? todays.check_out ?? null;
              const wh = todays.workedHours ?? todays.worked_hours ?? null;

              normalizedStats.check_in_time = normalizedStats.check_in_time || ci;
              normalizedStats.check_out_time = normalizedStats.check_out_time || co;
              normalizedStats.total_working_hours =
                normalizedStats.total_working_hours ?? wh;
            }
          } catch (e2) {
            console.debug('attendance/my fallback failed:', e2);
          }
        }
      }

      setStats(normalizedStats);
      setActivities((activitiesResponse.data && activitiesResponse.data.activities) || []);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Set default values on error
      setStats({});
      setActivities(['No recent activities']);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
      return;
    }

    if (user) {
      fetchDashboardData();
      // Auto-refresh every 10 seconds so check-in/check-out values stay fresh.
      const interval = setInterval(fetchDashboardData, 10000);

      // Listen for explicit attendance updates (dispatched by Attendance component)
      const onAttendanceUpdate = (ev: any) => {
        try {
          console.debug('[Dashboard] attendance-updated event received', ev?.detail);
          // If the Attendance page provided the new record in the event detail, merge it in immediately
          const rec = ev?.detail?.record;
          if (rec) {
            setStats((prev: any) => ({
              ...prev,
              check_in_time: (prev?.check_in_time) || rec.checkInTime || rec.check_in_time || rec.check_in || prev?.check_in_time,
              check_out_time: (prev?.check_out_time) || rec.checkOutTime || rec.check_out_time || rec.check_out || prev?.check_out_time,
              total_working_hours: (prev?.total_working_hours) ?? rec.workedHours ?? rec.worked_hours ?? prev?.total_working_hours,
            }));
          }
        } catch (e) {
          console.debug('attendance-updated handler error', e);
        }
        // Always refresh the full dashboard data as a fallback
        fetchDashboardData();
      };
      window.addEventListener('attendance-updated', onAttendanceUpdate as EventListener);

      return () => {
        clearInterval(interval);
  window.removeEventListener('attendance-updated', onAttendanceUpdate as EventListener);
      };
    }
  }, [user, loading, navigate]);

  if (loading || isLoading || !user) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
      </div>
    );
  }

  const content = getDashboardContent(user.role, stats, activities);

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
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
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