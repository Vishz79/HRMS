import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Upload, Calendar, Briefcase, Users, Users2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import "./Profile.css";

export const Profile = () => {
  const { user } = useAuth();
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    department: "",
  });
  const [loading, setLoading] = useState(true);
  const [saveMessage, setSaveMessage] = useState("");

  const teamMembersSample = [
    // removed hard-coded team members in favor of real data fetched from backend
  ];

  // live data
  const [leaveBalances, setLeaveBalances] = useState<Record<string, number>>({});
  const [notifications, setNotifications] = useState<Array<any>>([]);
  const [attendanceToday, setAttendanceToday] = useState<any>(null);
  const [teams, setTeams] = useState<Array<any>>([]);
  const [selectedTeam, setSelectedTeam] = useState<any | null>(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("hrms_token");
    return { Authorization: `Bearer ${token}` };
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get("http://localhost:5000/user-profile", {
          headers: getAuthHeaders(),
        });
        setProfileData({
          name: res.data.name || "",
          email: res.data.email || "",
          phone: res.data.phone || "",
          department: res.data.department || "",
        });
        if (res.data.profile_image) setProfileImage(res.data.profile_image);
        // try to read balances if backend provides them
        const balancesSrc = res.data.balances ?? res.data.leaveBalances ?? {};
        setLeaveBalances({
          annual: Number(balancesSrc.annual ?? balancesSrc.annual_leave ?? 0),
          sick: Number(balancesSrc.sick ?? balancesSrc.sick_leave ?? 0),
          personal: Number(balancesSrc.personal ?? 0),
          maternity: Number(balancesSrc.maternity ?? 0),
          emergency: Number(balancesSrc.emergency ?? 0),
        });
      } catch (err) {
        console.error("fetchProfile error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  // fetch notifications, attendance and teams; poll every 30s
  useEffect(() => {
    let mounted = true;
    const fetchAll = async () => {
      try {
        const [notRes, attRes, teamsRes, statusRes] = await Promise.all([
          axios.get('http://localhost:5000/notifications'),
          axios.get('http://localhost:5000/attendance/my'),
          axios.get('http://localhost:5000/teams'),
          axios.get('http://localhost:5000/users/status/today')
        ]);

        if (!mounted) return;
        setNotifications(Array.isArray(notRes.data) ? notRes.data.slice(0,5) : []);

        // attendance/my returns array of records; pick today's record if present
        const myRecords = Array.isArray(attRes.data) ? attRes.data : [];
        const todayStr = new Date().toISOString().slice(0,10);
        const todayRec = myRecords.find((r: any) => r.date === todayStr) ?? myRecords[myRecords.length - 1] ?? null;
        setAttendanceToday(todayRec);

        setTeams(Array.isArray(teamsRes.data) ? teamsRes.data : []);

        // find user status in statusRes
        const statusList = Array.isArray(statusRes.data) ? statusRes.data : [];
        const meStatus = statusList.find((s: any) => s.email === profileData.email) ?? null;
        if (meStatus && mounted) {
          // merge onLeave/checkedIn into attendanceToday if present
          setAttendanceToday((prev: any) => ({ ...prev, onLeave: meStatus.onLeave, checkedIn: meStatus.checkedIn }));
        }
      } catch (err) {
        console.warn('fetchAll profile extras', err);
      }
    };

    fetchAll();
    const t = setInterval(fetchAll, 30000);
    return () => { mounted = false; clearInterval(t); };
  }, [profileData.email]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const form = new FormData();
      form.append("profileImage", file);

      const reader = new FileReader();
      reader.onload = () => setProfileImage(reader.result as string);
      reader.readAsDataURL(file);

      const res = await axios.post(
        "http://localhost:5000/user-profile/photo",
        form,
        {
          headers: {
            ...getAuthHeaders(),
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (res.status === 200) {
        setSaveMessage("Profile image updated.");
        if (res.data.profile_image) setProfileImage(res.data.profile_image);
      } else {
        setSaveMessage("Failed to upload image.");
      }
    } catch (err) {
      console.error("upload error:", err);
      setSaveMessage("Failed to upload image.");
    }
  };

  const handleSave = async () => {
    try {
      const res = await axios.put(
        "http://localhost:5000/user-profile",
        {
          name: profileData.name,
          phone: profileData.phone,
          department: profileData.department,
        },
        { headers: getAuthHeaders() }
      );

      if (res.status === 200) {
        setSaveMessage("Profile updated successfully!");
        setEditMode(false);

        setLoading(true);
        const fresh = await axios.get("http://localhost:5000/user-profile", {
          headers: getAuthHeaders(),
        });
        setProfileData({
          name: fresh.data.name || "",
          email: fresh.data.email || "",
          phone: fresh.data.phone || "",
          department: fresh.data.department || "",
        });
        if (fresh.data.profile_image) setProfileImage(fresh.data.profile_image);
        setLoading(false);
      } else {
        setSaveMessage("Failed to update profile.");
      }
    } catch (err) {
      console.error("save error:", err);
      setSaveMessage("Failed to update profile.");
    }
  };

  if (!user) return null;
  if (loading)
    return (
      <div className="p-8 text-red-700 text-center animate-fadeIn">
        Loading profile...
      </div>
    );

  return (
    <div className="profile-page">
      <ul className="circles">
        {Array.from({ length: 10 }).map((_, i) => (
          <li key={i}></li>
        ))}
      </ul>

      <div className="profile-container">
        {/* Header */}
        <div className="profile-header">
          <h1>My Profile</h1>
          <p>Manage your profile, leave information, and assignments.</p>
          {saveMessage && (
            <div className="text-green-700 font-semibold animate-pulse">
              {saveMessage}
            </div>
          )}
        </div>

        {/* Profile Card */}
        <div className="profile-card glass-card">
          <div className="profile-avatar">
            <img
              src={
                profileImage ||
                "https://via.placeholder.com/150/87CEFA/000000?text=Profile"
              }
              alt="Profile"
            />
            <label
              htmlFor="profileUpload"
              className="absolute bottom-2 right-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full shadow-lg cursor-pointer transition-all duration-300 z-10"
            >
              <Upload className="h-4 w-4" />
            </label>
            <input
              id="profileUpload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </div>

          <div className="profile-info">
            {editMode ? (
              <>
                <Input
                  value={profileData.name}
                  onChange={(e) =>
                    setProfileData({ ...profileData, name: e.target.value })
                  }
                  placeholder="Name"
                />
                <Input value={profileData.email} disabled placeholder="Email" />
                <Input
                  value={profileData.phone}
                  onChange={(e) =>
                    setProfileData({ ...profileData, phone: e.target.value })
                  }
                  placeholder="Phone"
                />
                <Input
                  value={profileData.department}
                  onChange={(e) =>
                    setProfileData({
                      ...profileData,
                      department: e.target.value,
                    })
                  }
                  placeholder="Department"
                />
              </>
            ) : (
              <>
                <p>
                  <strong>Name:</strong> {profileData.name}
                </p>
                <p>
                  <strong>Email:</strong> {profileData.email}
                </p>
                <p>
                  <strong>Role:</strong>{" "}
                  <Badge variant="outline">{user.role}</Badge>
                </p>
                <p>
                  <strong>Department:</strong>{" "}
                  {profileData.department || "Not Assigned"}
                </p>
                <p>
                  <strong>Phone:</strong> {profileData.phone ?? "N/A"}
                </p>
              </>
            )}
            <div className="flex justify-end mt-2">
              <Button
                className="btn-glass"
                onClick={editMode ? handleSave : () => setEditMode(true)}
              >
                {editMode ? "Save" : "Edit Profile"}
              </Button>
            </div>
          </div>
        </div>

        {/* Live Leave Balances */}
        <div className="glass-card info-card">
          <h2 className="page-subtitle mb-2">
            <Calendar className="inline mr-2" /> Leave Balances
          </h2>
          {[
            { key: 'annual', label: 'Annual Leave' },
            { key: 'casual', label: 'Casual Leave' },
            { key: 'sick', label: 'Sick Leave' },
          ].map((l) => (
            <div key={l.key} className="flex justify-between bg-white/40 px-3 py-2 rounded-lg hover:bg-white/50 transition backdrop-blur-sm mb-2">
              <span>{l.label}</span>
              <Badge>{(l.key === 'sick' && ((leaveBalances as any)[l.key] == null)) ? 'Unlimited' : ((leaveBalances as any)[l.key] ?? '—')}</Badge>
            </div>
          ))}
        </div>

        {/* Today's attendance & status */}
        <div className="glass-card info-card">
          <h2 className="page-subtitle mb-2">Today's Attendance</h2>
          {attendanceToday ? (
            <div>
              <p><strong>Date:</strong> {attendanceToday.date}</p>
              <p><strong>Check-in:</strong> {attendanceToday.checkInTime ?? '-'}</p>
              <p><strong>Check-out:</strong> {attendanceToday.checkOutTime ?? '-'}</p>
              <p><strong>Worked hours:</strong> {attendanceToday.workedHours ?? '-'}</p>
              <div className="mt-2">
                {attendanceToday.onLeave && <Badge variant="destructive">On Leave</Badge>}
                {attendanceToday.checkedIn && <Badge className="ml-2">Checked In</Badge>}
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">No attendance recorded for today.</p>
          )}
        </div>

        {/* Teams */}
        <div className="glass-card info-card">
          <h2 className="page-subtitle mb-2"><Users className="inline mr-2" /> Teams</h2>
          {teams.length === 0 ? (
            <p className="text-sm text-gray-500">You are not a member of any teams yet.</p>
          ) : (
            <ul className="divide-y divide-red-200">
              {teams.filter(t => t.members.includes(profileData.email)).map((t, idx) => (
                <li key={t._id ?? idx} className="py-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium">{t.name}</div>
                      <div className="text-sm text-gray-600">Members: {t.members.length}</div>
                    </div>
                    <div>
                      <button className="px-2 py-1 bg-blue-600 text-white rounded" onClick={() => setSelectedTeam(t)}>View</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Notifications */}
        <div className="glass-card info-card">
          <h2 className="page-subtitle mb-2">Recent Notifications</h2>
          {notifications.length === 0 ? (
            <p className="text-sm text-gray-500">No notifications</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {notifications.map((n, i) => (
                <li key={n._id ?? i} className="py-2">
                  <div className="font-medium">{n.type}</div>
                  <div className="text-sm text-gray-700">{n.message}</div>
                  <div className="text-xs text-gray-400">{n.createdAt}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
