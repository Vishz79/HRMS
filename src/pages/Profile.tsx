import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "@/contexts/AuthContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  User,
  Briefcase,
  Calendar,
  Users,
  Users2,
  Upload,
} from "lucide-react";
import { Input } from "@/components/ui/input";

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

  // helper to get token and headers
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

  // Upload image to server
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const form = new FormData();
      form.append("profileImage", file);

      // preview before upload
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

        // refetch profile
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
    return <div className="p-8 text-blue-700">Loading profile...</div>;

  return (
    <div
      className="min-h-screen p-8"
      style={{
        backgroundImage: `
          url('https://www.transparenttextures.com/patterns/cubes.png'),
          linear-gradient(135deg, #b7cef1ff 0%, #9dc0f4ff 100%)
        `,
        backgroundSize: "cover",
        backgroundBlendMode: "overlay",
      }}
    >
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold text-blue-900 mb-3 drop-shadow">
            My Profile
          </h1>
          <p className="mb-8 text-lg text-blue-800">
            Manage your profile, leave information, and assignments.
          </p>
          {saveMessage && (
            <div className="text-green-700 font-semibold mb-2">
              {saveMessage}
            </div>
          )}
        </div>

        {/* Profile */}
        <Card className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-lg rounded-xl">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl">
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <User className="h-5 w-5 text-blue-700" /> Personal Information
            </CardTitle>
            <CardDescription className="text-blue-700">
              Your basic profile details
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col md:flex-row items-center md:items-start gap-6 text-blue-900">
            {/* Profile Image */}
            <div className="relative">
              <img
                src={
                  profileImage ||
                  "https://via.placeholder.com/150/87CEFA/000000?text=Profile"
                }
                alt="Profile"
                className="w-32 h-32 rounded-full border-4 border-white shadow-xl object-cover"
              />
              <label
                htmlFor="profileUpload"
                className="absolute bottom-0 right-0 bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full shadow cursor-pointer transition"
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

            {/* Info */}
            <div className="flex-1 space-y-2 w-full md:w-auto">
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
                    <Badge
                      variant="outline"
                      className="capitalize border-blue-300 text-blue-800 bg-blue-50"
                    >
                      {user.role}
                    </Badge>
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
                  className="bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-6 py-2 rounded-lg shadow-lg"
                  onClick={editMode ? handleSave : () => setEditMode(true)}
                >
                  {editMode ? "Save" : "Edit Profile"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Leave Details */}
        <Card className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-lg hover:shadow-2xl transition-all duration-300 rounded-xl">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl">
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <Calendar className="h-5 w-5 text-blue-700" /> Leave Details
            </CardTitle>
            <CardDescription className="text-blue-700">
              Your current leave balance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-blue-900">
            {[
              { type: "Annual Leave", days: "12 days left" },
              { type: "Sick Leave", days: "5 days left" },
              { type: "Emergency Leave", days: "2 days left" },
            ].map((leave, index) => (
              <div
                key={index}
                className="flex justify-between bg-blue-50 px-3 py-2 rounded-lg hover:bg-blue-100 transition"
              >
                <span>{leave.type}</span>
                <Badge className="bg-blue-200 text-blue-900 border border-blue-300">
                  {leave.days}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Role Specific */}
        {user.role === "employee" && (
          <Card className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-lg rounded-xl">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl">
              <CardTitle className="flex items-center gap-2 text-blue-900">
                <Briefcase className="h-5 w-5 text-blue-700" /> My Projects
              </CardTitle>
            </CardHeader>
            <CardContent className="text-blue-900">
              <ul className="list-disc list-inside space-y-1">
                <li>Website Redesign – In Progress</li>
                <li>HRMS Internal System – Completed</li>
              </ul>
            </CardContent>
          </Card>
        )}

        {user.role === "hr_manager" && (
          <>
            <Card className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-lg rounded-xl">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl">
                <CardTitle className="flex items-center gap-2 text-blue-900">
                  <Users className="h-5 w-5 text-blue-700" /> Recruitment Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="text-blue-900">
                <p>Open Positions: 4</p>
                <p>Interviews Scheduled: 6</p>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-lg rounded-xl">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl">
                <CardTitle className="flex items-center gap-2 text-blue-900">
                  <Users2 className="h-5 w-5 text-blue-700" /> Team Members
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-blue-200">
                  {teamMembersSample.map((member, index) => (
                    <li
                      key={index}
                      className="flex justify-between py-2 hover:bg-blue-50 px-2 rounded-lg transition"
                    >
                      <span>
                        {member.name} – {member.role}
                      </span>
                      <Badge
                        className={`${
                          member.status === "Active"
                            ? "bg-blue-200 text-blue-900 border border-blue-300"
                            : "bg-red-200 text-red-800 border border-red-300"
                        }`}
                      >
                        {member.status}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};
