import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, Download, Filter, Search, Eye } from "lucide-react";
import "./LeaveStatus.css";
import axios from "axios";
import { useAuth } from "@/contexts/AuthContext";

type LeaveRecord = {
  _id?: string;
  type?: string;
  fromDate?: string;
  toDate?: string;
  days?: number;
  status?: string;
  appliedDate?: string;
  approver?: string;
  reason?: string;
  comments?: string;
};

const defaultLeaveHistory: LeaveRecord[] = [];

const getStatusColor = (status:string) => {
  switch(status){
    case "approved": return "bg-green-100 text-green-900 font-medium px-2 py-1 rounded-full";
    case "pending": return "bg-yellow-100 text-yellow-900 font-medium px-2 py-1 rounded-full";
    case "rejected": return "bg-red-100 text-red-900 font-medium px-2 py-1 rounded-full";
    default: return "bg-gray-100 text-gray-800 font-medium px-2 py-1 rounded-full";
  }
};

export const LeaveStatus = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [leaveHistory, setLeaveHistory] = useState<LeaveRecord[]>(defaultLeaveHistory);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaveHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("hrms_token");
      if (!token) throw new Error("Not authenticated");

      const res = await axios.get("http://127.0.0.1:5000/my-leave-applications", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = Array.isArray(res.data) ? res.data : res.data?.applications ?? [];
      // helper to determine status from several backend shapes
      const resolveStatus = (l: any) => {
        // direct fields
        const direct = l.finalStatus ?? l.final_status ?? l.status ?? l.approvalStatus ?? l.currentStatus ?? null;
        if (direct) return String(direct).toLowerCase();

        // approvals object like { supervisor: 'Approved', hr_manager: 'Approved' }
        if (l.approvals && typeof l.approvals === 'object') {
          const vals = Object.values(l.approvals).map((v: any) => String(v).toLowerCase());
          if (vals.includes('rejected') || vals.includes('denied')) return 'rejected';
          if (vals.length > 0 && vals.every((v: any) => v === 'approved' || v === 'approved_by')) return 'approved';
          return 'pending';
        }

        // history array may contain finalStatus entries
        if (Array.isArray(l.history)) {
          const last = l.history.slice(-1)[0];
          if (last && last.finalStatus) return String(last.finalStatus).toLowerCase();
        }

        return 'pending';
      };

      const mapped: LeaveRecord[] = data.map((l: any) => ({
        _id: l._id ?? l.id ?? undefined,
        type: l.leaveType ?? l.type ?? l.leave_type ?? "Leave",
        fromDate: l.fromDate ?? l.startDate ?? l.from ?? "",
        toDate: l.toDate ?? l.endDate ?? l.to ?? "",
        days: l.days ?? l.duration ?? 0,
        status: resolveStatus(l),
        appliedDate: l.appliedDate ?? l.submittedAt ?? l.createdAt ?? "",
        approver: l.approver ?? l.currentApprover ?? "",
        reason: l.reason ?? l.description ?? "",
        comments: l.comments ?? l.notes ?? "",
      }));

      setLeaveHistory(mapped);
    } catch (err: any) {
      console.error("Failed to fetch leave history:", err);
      setError(err.response?.data?.message ?? err.message ?? "Failed to load leave history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchLeaveHistory();
  }, [user]);

  // computed stats
  const approvedCount = leaveHistory.filter((l) => l.status === "approved").length;
  const pendingCount = leaveHistory.filter((l) => l.status === "pending").length;
  const rejectedCount = leaveHistory.filter((l) => l.status === "rejected").length;
  const totalDays = leaveHistory.reduce((sum, l) => sum + (l.days ?? 0), 0);

  const [selectedLeave, setSelectedLeave] = useState<LeaveRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleView = (leave: LeaveRecord) => {
    setSelectedLeave(leave);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedLeave(null);
    setIsModalOpen(false);
  };

  const handleStatusChange = (val: any) => {
    setStatusFilter(String(val));
  };

  const exportToPDF = () => {
    // Create a print window with a simple table and call print (user can save as PDF)
    const rows = filteredHistory.map((l) => `
      <tr>
        <td>${l.type ?? ''}</td>
        <td>${l.fromDate ?? ''} - ${l.toDate ?? ''}</td>
        <td>${l.days ?? 0}</td>
        <td>${(l.status ?? '').toUpperCase()}</td>
        <td>${l.appliedDate ?? ''}</td>
        <td>${l.approver ?? ''}</td>
        <td>${l.reason ?? ''}</td>
      </tr>
    `).join('');

    const html = `
      <html>
        <head>
          <title>Leave History</title>
          <style>table{width:100%;border-collapse:collapse}td,th{border:1px solid #ddd;padding:8px}</style>
        </head>
        <body>
          <h2>Leave History</h2>
          <table>
            <thead><tr><th>Type</th><th>Duration</th><th>Days</th><th>Status</th><th>Applied</th><th>Approver</th><th>Reason</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </body>
      </html>
    `;

    const w = window.open('', '_blank', 'noopener');
    if (!w) return alert('Unable to open print window');
    w.document.write(html);
    w.document.close();
    // give the new window a moment to render
    setTimeout(() => { w.print(); }, 500);
  };

  // No status mutation on this page; LeaveStatus is read-only for users.

  const filteredHistory = leaveHistory.filter((leave) => {
    const matchesSearch =
      (leave.type ?? "").toLowerCase().includes(searchTerm.toLowerCase() ?? "") ||
      (leave.reason ?? "").toLowerCase().includes(searchTerm.toLowerCase() ?? "");
    const matchesStatus = statusFilter === "all" || leave.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="leave-status-page">
      <ul className="circles">{Array.from({length:10}).map((_,i)=><li key={i}></li>)}</ul>

      <div className="page-content max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-2 page-header">
          <h1>Leave Status</h1>
          <p>Track your leave applications and history</p>
          {loading && <div className="text-sm text-gray-500">Loading leave history...</div>}
          {error && <div className="text-sm text-red-600">{error}</div>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="glass-card text-center">
            <CardContent>
              <div className="text-2xl font-bold text-green-700">{approvedCount}</div>
              <div className="text-sm text-gray-700">Approved</div>
            </CardContent>
          </Card>
          <Card className="glass-card text-center">
            <CardContent>
              <div className="text-2xl font-bold text-yellow-700">{pendingCount}</div>
              <div className="text-sm text-gray-700">Pending</div>
            </CardContent>
          </Card>
          <Card className="glass-card text-center">
            <CardContent>
              <div className="text-2xl font-bold text-red-700">{rejectedCount}</div>
              <div className="text-sm text-gray-700">Rejected</div>
            </CardContent>
          </Card>
          <Card className="glass-card text-center">
            <CardContent>
              <div className="text-2xl font-bold text-blue-700">{totalDays}</div>
              <div className="text-sm text-gray-700">Total Days</div>
            </CardContent>
          </Card>
        </div>

        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-red-900"><Calendar className="h-5 w-5"/> Leave History</CardTitle>
                <CardDescription className="text-gray-700">View and manage your leave applications</CardDescription>
              </div>
              <Button onClick={exportToPDF} variant="outline" className="flex items-center gap-2 border-red-400 text-red-700 hover:bg-red-50 rounded-lg">
                <Download className="h-4 w-4"/> Export PDF
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <div className="flex gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-400 h-4 w-4"/>
                <Input placeholder="Search leave applications..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} className="pl-10 border-red-300 focus:ring-red-400 focus:border-red-400 rounded-lg"/>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48 border-red-300 focus:ring-red-400 focus:border-red-400 rounded-lg">
                  <Filter className="h-4 w-4 mr-2 text-red-400"/>
                  <SelectValue placeholder="Filter by status"/>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4">
              {filteredHistory.map(leave => (
                <div key={leave._id ?? `${leave.fromDate}-${leave.toDate}-${leave.type}` } className="leave-card transition-all duration-300">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-red-900">{leave.type}</h3>
                        <Badge className={getStatusColor(leave.status)}>{(leave.status ?? 'unknown').charAt(0).toUpperCase()+ (leave.status ?? 'unknown').slice(1)}</Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-700">
                        <div><span className="font-medium">Duration:</span><div>{leave.fromDate} to {leave.toDate}</div><div>({leave.days} day{leave.days!==1?'s':''})</div></div>
                        <div><span className="font-medium">Applied:</span><div>{leave.appliedDate}</div></div>
                        <div><span className="font-medium">Approver:</span><div>{leave.approver}</div></div>
                        <div><span className="font-medium">Reason:</span><div>{leave.reason}</div></div>
                      </div>
                      {leave.comments && <div className="mt-3 p-2 bg-red-50 rounded text-sm"><span className="font-medium text-red-800">Comments:</span><div className="text-red-700">{leave.comments}</div></div>}
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      <Button onClick={() => handleView(leave)} variant="outline" size="sm" className="border-red-400 text-red-700 hover:bg-red-50 rounded-lg flex items-center gap-1">
                        <Eye className="h-4 w-4"/> View
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredHistory.length===0 && <div className="text-center py-8 text-gray-400">No leave applications found matching your criteria.</div>}
          </CardContent>
        </Card>

        {/* View modal rendered once */}
        {isModalOpen && selectedLeave && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
              <h3 className="text-lg font-semibold mb-2">{selectedLeave.type} - Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700 mb-4">
                <div><strong>Duration:</strong> {selectedLeave.fromDate} to {selectedLeave.toDate}</div>
                <div><strong>Days:</strong> {selectedLeave.days}</div>
                <div><strong>Applied:</strong> {selectedLeave.appliedDate}</div>
                <div><strong>Approver:</strong> {selectedLeave.approver}</div>
                <div className="md:col-span-2"><strong>Reason:</strong> {selectedLeave.reason}</div>
                {selectedLeave.comments && <div className="md:col-span-2"><strong>Comments:</strong> {selectedLeave.comments}</div>}
              </div>
              <div className="flex justify-end gap-2">
                <Button onClick={closeModal} variant="outline">Close</Button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default LeaveStatus;
