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

import Sidebar from '@/components/Sidebar';
import '../styles/glass.css';
// Page-specific styles
import './TeamOverview.css';

export const TeamOverview = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  // Project meta (no hard-coded members)
  const projectsMeta = [
    { id: 'mobile-app', name: "Mobile App Development", deadline: "2025-09-30", status: "On Track", progress: 68, memberCount: 2 },
    { id: 'website-redesign', name: "Website Redesign", deadline: "2025-10-15", status: "Delayed", progress: 45, memberCount: 2 },
    { id: 'internal-hrms', name: "Internal HRMS System", deadline: "2025-08-31", status: "Completed", progress: 100, memberCount: 1 },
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
    <div className="flex min-h-screen">
      <Sidebar />

      <div
        className="flex-1 relative overflow-hidden p-6 ml-0 lg:ml-10 z-10 team-overview-page"
        style={{
          backgroundImage: `url('https://www.transparenttextures.com/patterns/cubes.png'), linear-gradient(135deg, #b7cef1ff 0%, #9dc0f4ff 100%)`,
          backgroundSize: 'cover',
          backgroundBlendMode: 'overlay',
        }}
      >
        {/* Animated background shapes */}
        <ul className="circles" aria-hidden>
          {Array.from({ length: 10 }).map((_, i) => (
            <li key={i}></li>
          ))}
        </ul>

        {/* Header matching other pages' glass header */}
        <div className="glass-header mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold glass-text-primary">Team Overview</h1>
              <p className="glass-text-secondary mt-2">Manage your team’s progress, tasks, and project status.</p>
            </div>
            <Badge className="glass-badge text-sm px-4 py-1">{user.role.replace('_', ' ').toUpperCase()}</Badge>
          </div>
        </div>

      {/* Users list: show name, role, checked-in, on-leave */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-lg rounded-xl">
          <CardHeader>
            <CardTitle className="text-blue-900">Team Members</CardTitle>
            <CardDescription className="text-blue-700">Status today: checked-in / on-leave</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Loading users...</p>
            ) : (
              <div className="space-y-3">
                {status.length === 0 ? (
                  <p className="text-sm text-gray-500">No status data available</p>
                ) : (
                  (selectedTeam ? status.filter(s => selectedTeam.members.includes(s.email)) : status).map((u) => (
                    <div key={u.email} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <div>
                        <div className="font-medium text-blue-900">{u.name ?? u.email}</div>
                        <div className="text-sm text-blue-700">{u.role}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {u.onLeave && <Badge variant="destructive">On Leave</Badge>}
                        {u.checkedIn && <Badge variant="outline">Checked In</Badge>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-lg rounded-xl">
          <CardHeader>
            <CardTitle className="text-blue-900">Manage Teams</CardTitle>
            <CardDescription className="text-blue-700">Project managers can create teams</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {user.role === 'project_manager' ? (
                <div>
                  <button onClick={() => setIsCreating(true)} className="px-4 py-2 bg-blue-700 text-white rounded">Create Team</button>
                </div>
              ) : (
                <p className="text-sm text-gray-500">Only Project Managers can create teams.</p>
              )}

              {isCreating && (
                <div className="p-3 border rounded bg-white">
                  <h4 className="font-medium mb-2">New Team</h4>
                  <input id="teamName" placeholder="Team name" className="border p-2 w-full mb-2" />
                  <div className="max-h-40 overflow-auto mb-2">
                    <div className="flex gap-2 mb-2">
                      <button className="px-2 py-1 bg-blue-600 text-white rounded" onClick={() => setSelectedMembers(users.map(u => u.email))}>Select all</button>
                      <button className="px-2 py-1 bg-gray-200 rounded" onClick={() => setSelectedMembers([])}>Clear</button>
                    </div>
                    {users.map((u) => (
                      <label key={u.email} className="flex items-center gap-2 mb-1 p-1 rounded hover:bg-gray-50">
                        <input type="checkbox" value={u.email} checked={selectedMembers.includes(u.email)} onChange={(e) => {
                          const val = e.target.value;
                          setSelectedMembers((s) => s.includes(val) ? s.filter(x => x !== val) : [...s, val]);
                        }} />
                        <div className="flex-1 text-sm">
                          <div className="font-medium">{u.name ?? u.email}</div>
                          <div className="text-xs text-gray-600">{u.role}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={() => {
                      const input = (document.getElementById('teamName') as HTMLInputElement);
                      const name = input?.value?.trim();
                      if (!name) return alert('Enter team name');
                      createTeam(name);
                    }}>Create</button>
                    <button className="px-3 py-1 bg-gray-300 rounded" onClick={() => setIsCreating(false)}>Cancel</button>
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-medium mb-2">Teams</h4>
                <div className="space-y-2">
                  {teams.length === 0 ? (
                    <p className="text-sm text-gray-500">No teams created yet.</p>
                  ) : (
                    teams.map((t) => (
                      <div key={t._id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div>
                          <div className="font-medium">{t.name}</div>
                          <div className="text-sm text-gray-600">Members: {t.members.length}</div>
                        </div>
                        <div className="flex gap-2">
                          <button className="px-2 py-1 bg-blue-600 text-white rounded" onClick={() => setSelectedTeam(t)}>View</button>
                          <button className="px-2 py-1 bg-gray-200 rounded" onClick={() => setSelectedTeam(null)}>Clear</button>
                          {(user.role === 'hr_manager' || user.role === 'super_admin' || (user.role === 'project_manager' && t.createdBy === user.email)) && (
                            <button className="px-2 py-1 bg-red-600 text-white rounded" onClick={async () => {
                              if (!confirm('Delete team? This cannot be undone.')) return;
                              try {
                                await axios.delete(`http://127.0.0.1:5000/teams/${t._id}`);
                                await fetchTeams();
                                if (selectedTeam?._id === t._id) setSelectedTeam(null);
                              } catch (err: any) {
                                alert(err.response?.data?.message || 'Failed to delete');
                              }
                            }}>Delete</button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
  );
};