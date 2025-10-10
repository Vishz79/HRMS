import React from "react";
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

const leaveHistory = [
  { id:"1", type:"Annual Leave", fromDate:"2024-01-15", toDate:"2024-01-19", days:5, status:"approved", appliedDate:"2024-01-01", approver:"John Manager", reason:"Family vacation" },
  { id:"2", type:"Sick Leave", fromDate:"2024-02-10", toDate:"2024-02-12", days:3, status:"approved", appliedDate:"2024-02-09", approver:"John Manager", reason:"Flu symptoms" },
  { id:"3", type:"Personal Leave", fromDate:"2024-03-20", toDate:"2024-03-20", days:1, status:"pending", appliedDate:"2024-03-15", approver:"John Manager", reason:"Personal appointment" },
  { id:"4", type:"Annual Leave", fromDate:"2024-04-01", toDate:"2024-04-05", days:5, status:"rejected", appliedDate:"2024-03-25", approver:"John Manager", reason:"Spring break", comments:"Peak project period, please reschedule" },
];

const getStatusColor = (status:string) => {
  switch(status){
    case "approved": return "bg-green-100 text-green-900 font-medium px-2 py-1 rounded-full";
    case "pending": return "bg-yellow-100 text-yellow-900 font-medium px-2 py-1 rounded-full";
    case "rejected": return "bg-red-100 text-red-900 font-medium px-2 py-1 rounded-full";
    default: return "bg-gray-100 text-gray-800 font-medium px-2 py-1 rounded-full";
  }
};

export const LeaveStatus = () => {
  const [searchTerm,setSearchTerm] = React.useState("");
  const [statusFilter,setStatusFilter] = React.useState("all");

  const filteredHistory = leaveHistory.filter(leave => {
    const matchesSearch = leave.type.toLowerCase().includes(searchTerm.toLowerCase()) || leave.reason.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter==="all" || leave.status===statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="leave-status-page">
      <ul className="circles">{Array.from({length:10}).map((_,i)=><li key={i}></li>)}</ul>

      <div className="page-content max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-2 page-header">
          <h1>Leave Status</h1>
          <p>Track your leave applications and history</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="glass-card text-center">
            <CardContent>
              <div className="text-2xl font-bold text-green-700">12</div>
              <div className="text-sm text-gray-700">Approved</div>
            </CardContent>
          </Card>
          <Card className="glass-card text-center">
            <CardContent>
              <div className="text-2xl font-bold text-yellow-700">1</div>
              <div className="text-sm text-gray-700">Pending</div>
            </CardContent>
          </Card>
          <Card className="glass-card text-center">
            <CardContent>
              <div className="text-2xl font-bold text-red-700">1</div>
              <div className="text-sm text-gray-700">Rejected</div>
            </CardContent>
          </Card>
          <Card className="glass-card text-center">
            <CardContent>
              <div className="text-2xl font-bold text-blue-700">21</div>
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
              <Button variant="outline" className="flex items-center gap-2 border-red-400 text-red-700 hover:bg-red-50 rounded-lg">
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
              {filteredHistory.map(leave=>(
                <div key={leave.id} className="leave-card transition-all duration-300">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-red-900">{leave.type}</h3>
                        <Badge className={getStatusColor(leave.status)}>{leave.status.charAt(0).toUpperCase()+leave.status.slice(1)}</Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-700">
                        <div><span className="font-medium">Duration:</span><div>{leave.fromDate} to {leave.toDate}</div><div>({leave.days} day{leave.days!==1?'s':''})</div></div>
                        <div><span className="font-medium">Applied:</span><div>{leave.appliedDate}</div></div>
                        <div><span className="font-medium">Approver:</span><div>{leave.approver}</div></div>
                        <div><span className="font-medium">Reason:</span><div>{leave.reason}</div></div>
                      </div>
                      {leave.comments && <div className="mt-3 p-2 bg-red-50 rounded text-sm"><span className="font-medium text-red-800">Comments:</span><div className="text-red-700">{leave.comments}</div></div>}
                    </div>
                    <Button variant="outline" size="sm" className="ml-4 border-red-400 text-red-700 hover:bg-red-50 rounded-lg flex items-center gap-1">
                      <Eye className="h-4 w-4"/> View
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {filteredHistory.length===0 && <div className="text-center py-8 text-gray-400">No leave applications found matching your criteria.</div>}
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default LeaveStatus;
