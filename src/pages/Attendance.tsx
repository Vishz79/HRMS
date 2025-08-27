import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";

// Sample data including active times (hours in decimal for chart)
const sampleEmployees = [
  { name: "John Doe", department: "IT", project: "Website Redesign", date: "2025-08-12", status: "Present", activeTimeHours: 8.5 },
  { name: "Jane Smith", department: "Design", project: "Website Redesign", date: "2025-08-12", status: "Absent", activeTimeHours: 0 },
  { name: "Mike Lee", department: "QA", project: "API Integration", date: "2025-08-12", status: "On Leave", activeTimeHours: 0 },
  { name: "Sara Khan", department: "HR", project: "-", date: "2025-08-12", status: "Present", activeTimeHours: 7.75 },
];

// Determine which records user can see
const getAttendanceData = (user) => {
  if (!user) return [];
  if (["super_admin", "hr_manager"].includes(user.role)) return sampleEmployees;
  if (["supervisor", "project_manager"].includes(user.role)) {
    return sampleEmployees.filter(emp => emp.department !== "HR");
  }
  return sampleEmployees.filter(emp => emp.department === user.department);
};

export const Attendance = () => {
  const { user } = useAuth();
  if (!user) return null;

  const attendanceData = getAttendanceData(user);

  const getBadgeClass = (status) => {
    switch (status) {
      case "Present": return "bg-green-100 text-green-800";
      case "Absent": return "bg-red-100 text-red-800";
      default: return "bg-yellow-100 text-yellow-800";
    }
  };

  return (
    <div
      className="min-h-screen p-8"
      style={{
        backgroundImage: `
          url('/images/cubes.png'),
          linear-gradient(135deg, #E6F0FF 0%, #B3D1FF 100%)
        `,
        backgroundSize: "auto, cover",
        backgroundBlendMode: "overlay",
      }}
    >
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-extrabold text-blue-900 mb-3 drop-shadow">
          Attendance Dashboard
        </h1>
        <p className="mb-8 text-lg text-blue-800">
          {["super_admin", "hr_manager"].includes(user.role)
            ? "Viewing all employees' attendance and active times"
            : ["supervisor", "project_manager"].includes(user.role)
            ? "Viewing your team's attendance and active times"
            : "Viewing your team members"}
        </p>

        {/* Bar chart for active hours */}
        <div className="bg-white p-4 rounded-xl shadow mb-8">
          <h2 className="text-xl font-semibold text-blue-900 mb-4">Active Hours Overview</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={attendanceData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Bar dataKey="activeTimeHours" fill="#3B82F6" radius={[5,5,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Table for detailed attendance */}
        {attendanceData.length === 0 ? (
          <p className="text-gray-500 text-center py-10 bg-white/70 rounded-lg shadow">
            No attendance records found.
          </p>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl shadow-lg">
            <table className="min-w-full">
              <thead className="bg-gradient-to-r from-blue-50 to-blue-100 text-blue-900">
                <tr>
                  <th className="py-3 px-6 text-left">Name</th>
                  <th className="py-3 px-6 text-left">Department</th>
                  <th className="py-3 px-6 text-left">Project</th>
                  <th className="py-3 px-6 text-left">Date</th>
                  <th className="py-3 px-6 text-left">Status</th>
                  <th className="py-3 px-6 text-left">Active Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-100">
                {attendanceData.map((record, idx) => (
                  <tr key={idx} className="hover:bg-blue-50 transition-colors">
                    <td className="py-3 px-6 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center text-blue-800 font-semibold">
                        {record.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <span className="text-blue-900 font-medium">{record.name}</span>
                    </td>
                    <td className="py-3 px-6 text-blue-800">{record.department}</td>
                    <td className="py-3 px-6 text-blue-700">{record.project}</td>
                    <td className="py-3 px-6 text-blue-700">{record.date}</td>
                    <td className="py-3 px-6">
                      <Badge className={`px-3 py-1 rounded-full ${getBadgeClass(record.status)}`}>
                        {record.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-6 text-blue-800 font-medium">{record.activeTimeHours} h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
