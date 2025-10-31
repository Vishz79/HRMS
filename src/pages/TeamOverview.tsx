import React, { useEffect, useState, useCallback } from "react";
import axios from 'axios';
import { useAuth } from "@/contexts/AuthContext";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Users } from "lucide-react";

// ✅ Import CSS for red-black glass theme + animated squares
import "./TeamOverview.css";

export const TeamOverview = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  // Project meta (sample members added so UI can render)
  const projectsMeta = [
    {
      id: 'mobile-app',
      name: 'Mobile App Development',
      deadline: '2025-09-30',
      status: 'On Track',
      progress: 68,
      teamMembers: [
        { id: 'u1', name: 'Alice Johnson', role: 'Developer', tasks: ['Auth', 'UI'], progress: 70 },
        { id: 'u2', name: 'Bob Lee', role: 'QA', tasks: ['Testing', 'Bugfixes'], progress: 60 },
      ],
    },
    {
      id: 'website-redesign',
      name: 'Website Redesign',
      deadline: '2025-10-15',
      status: 'Delayed',
      progress: 45,
      teamMembers: [
        { id: 'u3', name: 'Carol Smith', role: 'Designer', tasks: ['Mockups'], progress: 40 },
        { id: 'u4', name: 'Dave Kim', role: 'Frontend', tasks: ['Landing', 'Styling'], progress: 50 },
      ],
    },
    {
      id: 'internal-hrms',
      name: 'Internal HRMS System',
      deadline: '2025-08-31',
      status: 'Completed',
      progress: 100,
      teamMembers: [
        { id: 'u5', name: 'Eve Turner', role: 'Lead', tasks: ['Deployment'], progress: 100 },
      ],
    },
  ];

  const sanitizedToken = () => {
    const raw = localStorage.getItem('hrms_token');
    return String(raw ?? '').replace(/^Bearer\s+/i, '');
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // try to get all users; axios interceptors attach token and handle refresh
      try {
        const res = await axios.get('http://127.0.0.1:5000/users');
        setUsers(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        // fallback to user-profile
        const r2 = await axios.get('http://127.0.0.1:5000/user-profile');
        setUsers([r2.data.user ?? r2.data]);
      }
    } catch (err: any) {
      console.warn('fetchUsers error', err);
      setError(err.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    // poll every 30s for real-time-ish updates
    const t = setInterval(fetchUsers, 30000);
    return () => clearInterval(t);
  }, [fetchUsers]);

  // fetch today's status (checkedIn/onLeave)
  const [status, setStatus] = useState<Array<any>>([]);
  const fetchStatus = useCallback(async () => {
    try {
      const res = await axios.get('http://127.0.0.1:5000/users/status/today');
      setStatus(res.data || []);
    } catch (err) {
      console.warn('fetchStatus', err);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const t2 = setInterval(fetchStatus, 30000);
    return () => clearInterval(t2);
  }, [fetchStatus]);

  // Team creation UI state
  const [isCreating, setIsCreating] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [teams, setTeams] = useState<Array<any>>([]);
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const createTeam = async (name: string) => {
    try {
      const res = await axios.post('http://127.0.0.1:5000/teams', { name, members: selectedMembers });
      const created = res.data;
      setIsCreating(false);
      setSelectedMembers([]);
      await fetchUsers();
      await fetchStatus();
      await fetchTeams();
      setSelectedTeam(created);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Create team failed';
      alert(msg);
    }
  };

  const fetchTeams = useCallback(async () => {
    try {
      const res = await axios.get('http://127.0.0.1:5000/teams');
      setTeams(res.data || []);
    } catch (err) {
      console.warn('fetchTeams', err);
      setTeams([]);
    }
  }, []);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  return (
    <div className="team-overview-page">
      {/* Animated Red Squares */}
      <ul className="squares">
        {Array.from({ length: 10 }).map((_, i) => (
          <li key={i}></li>
        ))}
      </ul>

      {/* Page Header */}
      <div className="text-center mb-8 z-10 relative">
        <h1 className="page-title">Team Overview</h1>
        <p className="text-lg text-black">
          Manage your team’s progress, tasks, and project status.
        </p>
      </div>

      {/* Projects */}
      {projectsMeta.map((project, index) => (
        <Card
          key={index}
          className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-lg rounded-xl"
        >
          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl">
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <TrendingUp className="h-5 w-5 text-blue-700" /> {project.name}
            </CardTitle>
            <CardDescription className="text-blue-700">
              Project deadline and progress
            </CardDescription>
          </CardHeader>
          <CardContent className="text-blue-900">
            <p>
              <strong>Deadline:</strong> {project.deadline}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              <Badge
                variant={project.status === "On Track" ? "outline" : "destructive"}
              >
                {project.status}
              </Badge>
            </p>
            <div className="mt-2 mb-4">
              <p className="text-sm text-gray-500 mb-1">Progress</p>
              <Progress
  value={project.progress}
  max={100}
  className="h-3 bg-gray-200 [&>div]:bg-[rgba(0,31,84,0.7)]" // Navy blue with 70% opacity
/>

              <p className="text-sm mt-1">{project.progress}% completed</p>
            </div>

            {/* Team Members for this project */}
            <div>
              <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-700" /> Team Members
              </h3>
              <div className="space-y-2">
                {project.teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="p-3 border rounded-lg bg-blue-50 hover:bg-blue-100 transition"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="font-medium text-blue-900">{member.name}</h4>
                      <Badge variant="secondary">{member.role}</Badge>
                    </div>
                    <p className="text-sm text-blue-800 mb-1">
                      Tasks: {member.tasks.join(", ")}
                    </p>
                    <Progress
  value={member.progress}
  max={100}
  className="h-2 bg-gray-200 [&>div]:bg-[rgba(0,31,84,0.7)]" // Navy blue with 70% opacity
/>

                    <p className="text-sm mt-1">{member.progress}% completed</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
