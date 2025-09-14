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

export const LeaveApproval = () => {
  const { user, loading } = useAuth(); // ✅ use loading state
  const [requests, setRequests] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [fetchError, setFetchError] = useState("");

  // Defensive: always lowercase role
  const userRole = user?.role?.toLowerCase() || "employee";

  // fetch pending requests
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;

    const fetchLeaves = async () => {
      if (!user) return; // wait until user is loaded
      try {
        const res = await axios.get("http://localhost:5000/leave-applications/pending", {
          headers: { Authorization: `Bearer ${localStorage.getItem("hrms_token")}` }
        });
        setRequests(res.data);
        setFetchError("");
      } catch (err: any) {
        console.error("Error fetching leaves", err.response?.data || err);
        setFetchError(err.response?.data?.message || "Failed to fetch leave requests");
      }
    };

    fetchLeaves(); // initial fetch

    // 🔔 Auto-refresh pending leave requests every 10 seconds
    intervalId = setInterval(() => {
      fetchLeaves();
    }, 10000);

    // Cleanup on unmount
    return () => clearInterval(intervalId);
  }, [user]);

  // Show loading while auth is initializing
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-blue-700 text-lg">Loading leave requests...</p>
      </div>
    );
  }

  // Access control and fetch error handling
  if (!user || !user.role) {
    return <AccessDenied />;
  }
  if (!["supervisor", "project_manager", "hr_manager"].includes(userRole)) {
    return <AccessDenied />;
  }
  if (fetchError && fetchError.toLowerCase().includes("access denied")) {
    return <AccessDenied />;
  }

  const handleApproval = async (id: string, action: "Approved" | "Rejected") => {
    try {
      await axios.post(`http://localhost:5000/leave-applications/${id}/action`, 
        { action },
        { headers: { Authorization: `Bearer ${localStorage.getItem("hrms_token")}` } }
      );
      setMessage(`Leave request ${action.toLowerCase()} successfully.`);
      setRequests(prev => prev.filter(r => r._id !== id)); // remove from list
      setTimeout(() => setMessage(""), 3000);
    } catch (err: any) {
      console.error("Error approving/rejecting", err.response?.data || err);
      setMessage(err.response?.data?.message || "Error processing request.");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  return (
    <div className="min-h-screen p-8 bg-gradient-to-br from-blue-50 to-blue-100">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-extrabold text-blue-900 mb-3 drop-shadow">Leave Approvals</h1>
        <p className="mb-8 text-lg text-blue-800">
          Review and manage pending leave requests from your team.
        </p>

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
              <Card key={req._id} className="shadow-lg hover:shadow-xl border-l-4 border-blue-400">
                <CardHeader className="flex flex-col md:flex-row md:justify-between md:items-center bg-blue-50">
                  <div>
                    <CardTitle className="text-blue-800 font-semibold">
                      {req.user_name} –{" "}
                      <span className="text-sm text-blue-600">{req.role}</span>
                    </CardTitle>
                    <p className="text-sm text-blue-700 mt-1">
                      {req.leaveType} | <Calendar className="inline h-4 w-4 text-blue-400" />{" "}
                      {req.fromDate} → {req.toDate}
                    </p>
                  </div>
                  <div className="mt-2 md:mt-0">
                    <Badge variant="secondary" className="px-3 py-1 rounded-full text-sm">
                      {req.finalStatus}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="bg-white">
                  <p className="mb-4 text-blue-800">
                    <strong>Reason:</strong> {req.reason}
                  </p>
                  {/* Approve/Reject buttons only if this role is pending */}
                  {req.approvals && req.approvals[userRole] === "Pending" && (
                    <div className="flex gap-3">
                      <Button
                        className="bg-blue-600 text-white"
                        onClick={() => handleApproval(req._id, "Approved")}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" /> Approve
                      </Button>
                      <Button
                        className="bg-red-500 text-white"
                        onClick={() => handleApproval(req._id, "Rejected")}
                      >
                        <XCircle className="h-4 w-4 mr-2" /> Reject
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
