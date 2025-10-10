import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import axios from "axios";
import {
  Card, CardHeader, CardTitle, CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, CheckCircle, XCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AccessDenied } from "./AccessDenied";

// ✅ Import custom CSS for animation + glass effect
import "./LeaveApproval.css";

export const LeaveApproval = () => {
  const { user, loading } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [fetchError, setFetchError] = useState("");

  const userRole = user?.role?.toLowerCase() || "employee";

  useEffect(() => {
    if (!user || loading) return;
    let intervalId: ReturnType<typeof setInterval>;

    const fetchLeaves = async () => {
      try {
        const res = await axios.get("http://localhost:5000/leave-applications/pending", {
          headers: { Authorization: `Bearer ${localStorage.getItem("hrms_token")}` },
        });
        setRequests(res.data);
        setFetchError("");
      } catch (err: any) {
        console.error("Error fetching leaves", err.response?.data || err);
        setFetchError(err.response?.data?.message || "Failed to fetch leave requests");
      }
    };

    fetchLeaves();

    //Auto-refresh pending leave requests every 10 seconds
    intervalId = setInterval(() => {
      fetchLeaves();
    }, 10000);

    return () => clearInterval(intervalId);
  }, [user, loading]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-700 text-lg">Loading leave requests...</p>
      </div>
    );
  }

  if (!user || !user.role) return <AccessDenied />;
  if (!["supervisor", "project_manager", "hr_manager"].includes(userRole)) return <AccessDenied />;
  if (fetchError && fetchError.toLowerCase().includes("access denied")) return <AccessDenied />;

  const handleApproval = async (id: string, action: "Approved" | "Rejected") => {
    try {
      await axios.post(
        `http://localhost:5000/leave-applications/${id}/action`,
        { action },
        { headers: { Authorization: `Bearer ${localStorage.getItem("hrms_token")}` } }
      );
      setMessage(`Leave request ${action.toLowerCase()} successfully.`);
      setRequests((prev) => prev.filter((r) => r._id !== id));
      setTimeout(() => setMessage(""), 3000);
    } catch (err: any) {
      console.error("Error approving/rejecting", err.response?.data || err);
      setMessage(err.response?.data?.message || "Error processing request.");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  return (
    <div className="leave-approval">
      {/* 🔴 Background Animated Circles */}
      <ul className="circles">
        <li></li><li></li><li></li><li></li><li></li>
        <li></li><li></li><li></li><li></li><li></li>
      </ul>

      <div className="page-header">
        <h1>Leave Approvals</h1>
        <p>Review and manage pending leave requests from your team.</p>
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        {message && (
          <Alert variant="default" className="mb-4">
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        {fetchError && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{fetchError}</AlertDescription>
          </Alert>
        )}

        {requests.length === 0 ? (
          <p className="text-gray-500 text-center py-10 bg-white/70 rounded-lg shadow">
            No leave requests to review.
          </p>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => (
              <div className="leave-card" key={req._id}>
                <CardHeader className="flex flex-col md:flex-row md:justify-between md:items-center">
                  <div>
                    <CardTitle className="text-red-800 font-semibold">
                      {req.user_name} –{" "}
                      <span className="text-sm text-gray-500">{req.role}</span>
                    </CardTitle>
                    <p className="text-sm text-gray-700 mt-1">
                      {req.leaveType} | <Calendar className="inline h-4 w-4 text-red-400" />{" "}
                      {req.fromDate} → {req.toDate}
                    </p>
                  </div>
                  <div className="mt-2 md:mt-0">
                    <Badge variant="secondary" className="px-3 py-1 rounded-full text-sm">
                      {req.finalStatus}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent>
                  <p className="mb-4 text-gray-800">
                    <strong>Reason:</strong> {req.reason}
                  </p>

                  {req.approvals && req.approvals[userRole] === "Pending" && (
                    <div className="flex gap-3">
                      <button
                        className="approve-btn flex items-center"
                        onClick={() => handleApproval(req._id, "Approved")}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" /> Approve
                      </button>
                      <button
                        className="reject-btn flex items-center"
                        onClick={() => handleApproval(req._id, "Rejected")}
                      >
                        <XCircle className="h-4 w-4 mr-2" /> Reject
                      </button>
                    </div>
                  )}
                </CardContent>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaveApproval;
