import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, CheckCircle, XCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Sample data for pending requests
const sampleLeaveRequests = [
  {
    id: 1,
    name: "John Doe",
    department: "IT",
    type: "Annual Leave",
    startDate: "2025-08-15",
    endDate: "2025-08-20",
    reason: "Family vacation",
    status: "Pending",
  },
  {
    id: 2,
    name: "Jane Smith",
    department: "Design",
    type: "Sick Leave",
    startDate: "2025-08-13",
    endDate: "2025-08-14",
    reason: "Flu",
    status: "Pending",
  },
  {
    id: 3,
    name: "Mike Lee",
    department: "QA",
    type: "Emergency Leave",
    startDate: "2025-08-12",
    endDate: "2025-08-12",
    reason: "Family emergency",
    status: "Pending",
  },
];

export const LeaveApproval = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState(sampleLeaveRequests);
  const [message, setMessage] = useState("");

  if (!user || (user.role !== "supervisor" && user.role !== "project_manager")) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          Access Denied – Only Supervisors and Project Managers can approve leave requests.
        </AlertDescription>
      </Alert>
    );
  }

  const handleApproval = (id: number, status: "Approved" | "Rejected") => {
    setRequests((prev) =>
      prev.map((req) =>
        req.id === id ? { ...req, status } : req
      )
    );
    setMessage(`Leave request ${status.toLowerCase()} successfully.`);
    setTimeout(() => setMessage(""), 3000);
  };

  return (
    <div
      className="min-h-screen p-8"
      style={{
        backgroundImage: `
          url('https://www.transparenttextures.com/patterns/cubes.png'),
          linear-gradient(135deg, #E6F0FF 0%, #B3D1FF 100%)
        `,
        backgroundSize: "cover",
        backgroundBlendMode: "overlay",
      }}
    >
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

        {requests.length === 0 ? (
          <p className="text-gray-500 text-center py-10 bg-white/70 rounded-lg shadow">
            No leave requests to review.
          </p>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <Card
                key={request.id}
                className="shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-400"
              >
                <CardHeader className="flex flex-col md:flex-row md:justify-between md:items-center bg-blue-50 rounded-t-lg">
                  <div>
                    <CardTitle className="text-blue-800 font-semibold">
                      {request.name} –{" "}
                      <span className="text-sm text-blue-600">{request.department}</span>
                    </CardTitle>
                    <p className="text-sm text-blue-700 mt-1">
                      {request.type} | <Calendar className="inline h-4 w-4 text-blue-400" />{" "}
                      {request.startDate} → {request.endDate}
                    </p>
                  </div>
                  <div className="mt-2 md:mt-0">
                    <Badge
                      variant={
                        request.status === "Pending"
                          ? "secondary"
                          : request.status === "Approved"
                          ? "outline"
                          : "destructive"
                      }
                      className="px-3 py-1 rounded-full text-sm"
                    >
                      {request.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="bg-white rounded-b-lg">
                  <p className="mb-4 text-blue-800">
                    <strong>Reason:</strong> {request.reason}
                  </p>

                  {request.status === "Pending" && (
  <div className="flex gap-3">
    {/* Approve Button */}
    <Button
      className="bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 text-white font-semibold hover:from-blue-700 hover:via-blue-600 hover:to-blue-500 shadow-md rounded-lg transition-colors flex items-center"
      onClick={() => handleApproval(request.id, "Approved")}
    >
      <CheckCircle className="h-4 w-4 mr-2" /> Approve
    </Button>

    {/* Reject Button */}
    <Button
      className="bg-gradient-to-r from-blue-400 via-blue-300 to-blue-200 text-white font-semibold hover:from-blue-500 hover:via-blue-400 hover:to-blue-300 shadow-md rounded-lg transition-colors flex items-center"
      onClick={() => handleApproval(request.id, "Rejected")}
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
