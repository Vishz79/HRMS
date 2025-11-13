import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Button } from "@/components/ui/button";
import "./Attendance.css";
import axios from 'axios';

// ✅ Define the attendance record type
interface AttendanceRecord {
  date: string;
  checkInTime?: string;
  checkOutTime?: string;
  workedHours?: number;
  status?: string;
}

export const Attendance: React.FC = () => {
  const { user } = useAuth();
  const raw = localStorage.getItem("hrms_token");
  const token = String(raw ?? '').replace(/^Bearer\s+/i, ''); // sanitize token
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState("");

  if (!user) return null;

  // ✅ Fetch attendance data
  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/attendance/my", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setAttendanceData(data);
      else setMessage(data.message || "Failed to fetch attendance");
    } catch (err) {
      setMessage("Error fetching data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch latest single attendance record (server may provide a lightweight endpoint)
  const fetchLatestAttendance = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:5000/attendance/latest', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const latest = res.data;
      if (latest) {
        // merge/replace today's record in attendanceData
        setAttendanceData((prev) => {
          const without = prev.filter((r) => r.date !== latest.date);
          return [latest, ...without];
        });
        return latest;
      }
    } catch (e) {
      // ignore
    }
    return null;
  };

  // ✅ Handle Check-In
  const handleCheckIn = async () => {
    try {
      setChecking(true);
      // No body required for check-in: avoid Content-Type header to reduce preflight
      const res = await fetch("http://localhost:5000/attendance/checkin", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) {
        await fetchAttendance();
      }
      // notify other parts of the app (Dashboard) that attendance changed
      if (res.ok && typeof window !== 'undefined') {
        // try to fetch the fresh attendance record from the server to provide a reliable payload
        let record = (data && (data.record || data.attendance || data)) || null;
        try {
          const latest = await fetchLatestAttendance();
          if (latest) record = latest;
        } catch (e) {}
        try {
          const recRes = await fetch("http://localhost:5000/attendance/my", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (recRes.ok) {
            const recJson = await recRes.json();

            const records = Array.isArray(recJson)
              ? recJson
              : (recJson.records || recJson.data || []);

            const today = new Date().toISOString().slice(0, 10);

            // Correct: sort newest → oldest
            const sorted = [...records].sort(
              (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
            );

            record = sorted.find((r: any) => r.date === today) || sorted[0] || record;
          }
        } catch (e) {
          // ignore and fallback to whatever 'data' provided
        }
        try {
          window.dispatchEvent(
            new CustomEvent('attendance-updated', { detail: { record } })
          );
        } catch (e) {
          window.dispatchEvent(new Event('attendance-updated'));
        }
      }
    } catch (err) {
      setMessage("Check-in failed");
    } finally {
      setChecking(false);
    }
  };

  // ✅ Handle Check-Out
  const handleCheckOut = async () => {
    try {
      setChecking(true);
      // No body required for check-out: avoid Content-Type header to reduce preflight
      const res = await fetch("http://localhost:5000/attendance/checkout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) {
        await fetchAttendance();
      }
      // notify other parts of the app (Dashboard) that attendance changed
      if (res.ok && typeof window !== 'undefined') {
        let record = (data && (data.record || data.attendance || data)) || null;
        try {
          const latest = await fetchLatestAttendance();
          if (latest) record = latest;
        } catch (e) {}
        try {
          const recRes = await fetch("http://localhost:5000/attendance/my", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (recRes.ok) {
            const recJson = await recRes.json();

            const records = Array.isArray(recJson)
              ? recJson
              : (recJson.records || recJson.data || []);

            const today = new Date().toISOString().slice(0, 10);

            // Correct: sort newest → oldest
            const sorted = [...records].sort(
              (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
            );

            record = sorted.find((r: any) => r.date === today) || sorted[0] || record;
          }
        } catch (e) {}
        try {
          window.dispatchEvent(
            new CustomEvent('attendance-updated', { detail: { record } })
          );
        } catch (e) {
          window.dispatchEvent(new Event('attendance-updated'));
        }
      }
    } catch (err) {
      setMessage("Check-out failed");
    } finally {
      setChecking(false);
    }
  };

  const getBadgeClass = (status?: string): string => {
    switch (status) {
      case "Present":
        return "bg-green-100 text-green-800";
      case "Absent":
        return "bg-red-100 text-red-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  return (
    <div className="attendance-page">
      {/* Floating animated squares */}
      <ul className="squares">
        {Array.from({ length: 10 }).map((_, i) => (
          <li key={i}></li>
        ))}
      </ul>

      <div className="page-header">
        <h1>Attendance Dashboard</h1>
        <p>Manage and view your daily attendance records</p>
      </div>

      {/* ✅ Check-in / Check-out Controls */}
      <div className="flex justify-center gap-4 mb-6 relative z-10">
        <Button
          onClick={handleCheckIn}
          disabled={checking}
          className="bg-green-700 hover:bg-green-800 text-white rounded-xl px-6 py-2 shadow"
        >
          {checking ? "Processing..." : "Check In"}
        </Button>
        <Button
          onClick={handleCheckOut}
          disabled={checking}
          className="bg-red-700 hover:bg-red-800 text-white rounded-xl px-6 py-2 shadow"
        >
          {checking ? "Processing..." : "Check Out"}
        </Button>
      </div>

      {message && (
        <p className="text-center text-sm text-gray-700 mb-4 bg-gray-100 py-2 px-3 rounded-lg inline-block">
          {message}
        </p>
      )}

      <div className="max-w-6xl mx-auto relative z-10 space-y-8">
        {loading ? (
          <p className="text-center text-gray-600 py-10">
            Loading attendance...
          </p>
        ) : attendanceData.length === 0 ? (
          <p className="text-gray-500 text-center py-10 bg-white/70 rounded-lg shadow">
            No attendance records found.
          </p>
        ) : (
          <>
            {/* Chart Section */}
            <div className="dashboard-card">
              <h2 className="text-xl font-semibold text-red-900 mb-4">
                Active Hours Overview
              </h2>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  data={attendanceData}
                  margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis
                    label={{
                      value: "Hours",
                      angle: -90,
                      position: "insideLeft",
                    }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="workedHours"
                    fill="#9d2113ff"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Table Section */}
            <div className="dashboard-card overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gradient-to-r from-red-50 to-red-100 text-red-900">
                  <tr>
                    <th className="py-3 px-6 text-left">Date</th>
                    <th className="py-3 px-6 text-left">Check In</th>
                    <th className="py-3 px-6 text-left">Check Out</th>
                    <th className="py-3 px-6 text-left">Worked Hours</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-red-100">
                  {attendanceData.map((record, idx) => (
                    <tr key={idx} className="hover:bg-red-50 transition-colors">
                      <td className="py-3 px-6 text-red-900 font-medium">
                        {record.date}
                      </td>
                      <td className="py-3 px-6 text-red-800">
                        {record.checkInTime || "-"}
                      </td>
                      <td className="py-3 px-6 text-red-800">
                        {record.checkOutTime || "-"}
                      </td>
                      <td className="py-3 px-6 text-red-900 font-semibold">
                        {record.workedHours ? `${record.workedHours} h` : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
