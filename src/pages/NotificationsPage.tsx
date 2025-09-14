import React, { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, CheckCircle, XCircle, AlertCircle, Clock } from "lucide-react";

const getBadgeColor = (status: string) => {
  return status === "unread" ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-800";
};

const getIcon = (type: string) => {
  switch (type) {
    case "System Alert": return AlertCircle;
    case "Leave Request": return CheckCircle;
    case "HR Notification": return XCircle;
    default: return Bell;
  }
};

export const NotificationsPage = () => {
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await axios.get("http://localhost:5000/notifications", {
          headers: { Authorization: `Bearer ${localStorage.getItem("hrms_token")}` }
        });
        setNotifications(res.data);
      } catch (err) {
        console.error("Error fetching notifications", err);
      }
    };
    fetchNotifications();
  }, []);

  const filtered = filter === "all" ? notifications : notifications.filter(n => n.status === filter);

  return (
    <div className="min-h-screen p-8 bg-gradient-to-br from-blue-50 to-blue-100">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold text-blue-900 drop-shadow">Notifications</h1>
          <p className="text-lg text-blue-800">Stay updated with system and HR alerts</p>
        </div>

        <Tabs defaultValue="all" onValueChange={(val) => setFilter(val as any)} className="w-full">
          <TabsList className="flex justify-center bg-white/70 border border-blue-100 rounded-xl shadow-sm">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread">Unread</TabsTrigger>
            <TabsTrigger value="read">Read</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="space-y-4">
          {filtered.map((note) => {
            const Icon = getIcon(note.type);
            return (
              <Card key={note._id} className="bg-white/80 shadow-sm">
                <CardHeader className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-50">
                      <Icon className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-blue-900 text-base">{note.type}</CardTitle>
                      <div className="flex items-center gap-1 text-sm text-blue-700">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(note.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <Badge className={`px-3 py-1 rounded-full text-xs ${getBadgeColor(note.status)}`}>
                    {note.status}
                  </Badge>
                </CardHeader>
                <CardContent className="text-blue-800 text-sm pl-14">{note.message}</CardContent>
              </Card>
            );
          })}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-blue-400 text-lg">No {filter} notifications</div>
          )}
        </div>
      </div>
    </div>
  );
};
