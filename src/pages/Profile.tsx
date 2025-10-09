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
    { name: "John Doe", role: "Software Engineer", status: "Active" },
    { name: "Jane Smith", role: "UI/UX Designer", status: "On Leave" },
    { name: "Michael Lee", role: "QA Tester", status: "Active" },
  ];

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
      } catch (err) {
        console.error("fetchProfile error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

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

        {/* Leave Details */}
        <div className="glass-card info-card">
          <h2 className="page-subtitle mb-2">
            <Calendar className="inline mr-2" /> Leave Details
          </h2>
          {[
            { type: "Annual Leave", days: "12 days left" },
            { type: "Sick Leave", days: "5 days left" },
            { type: "Emergency Leave", days: "2 days left" },
          ].map((leave, idx) => (
            <div
              key={idx}
              className="flex justify-between bg-white/40 px-3 py-2 rounded-lg hover:bg-white/50 transition backdrop-blur-sm mb-2"
            >
              <span>{leave.type}</span>
              <Badge>{leave.days}</Badge>
            </div>
          ))}
        </div>

        {/* Role-specific sections */}
        {user.role === "employee" && (
          <div className="glass-card info-card">
            <h2 className="page-subtitle mb-2">
              <Briefcase className="inline mr-2" /> My Projects
            </h2>
            <ul className="list-disc list-inside">
              <li>Website Redesign – In Progress</li>
              <li>HRMS Internal System – Completed</li>
            </ul>
          </div>
        )}

        {user.role === "hr_manager" && (
          <>
            <div className="glass-card info-card">
              <h2 className="page-subtitle mb-2">
                <Users className="inline mr-2" /> Recruitment Overview
              </h2><br></br>
              <p>Open Positions: 4</p><br></br>
              <p>Interviews Scheduled: 6</p>
            </div>

            <div className="glass-card info-card">
              <h2 className="page-subtitle mb-2">
                <Users2 className="inline mr-2" /> Team Members
              </h2>
              <ul className="divide-y divide-red-200">
                {teamMembersSample.map((member, idx) => (
                  <li
                    key={idx}
                    className="flex justify-between py-2 px-2 rounded-lg hover:bg-white/50 transition backdrop-blur-sm"
                  >
                    <span>
                      {member.name} – {member.role}
                    </span>
                    <Badge
                      className={`${
                        member.status === "Active"
                          ? "bg-green-200 text-green-900"
                          : "bg-red-200 text-red-800"
                      }`}
                    >
                      {member.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
