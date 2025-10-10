import React, { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, CheckCircle, XCircle, AlertCircle, Clock } from "lucide-react";
import "./NotificationsPage.css"; // ✅ import custom CSS

const getBadgeColor = (status: string) => {
  return status === "unread"
    ? "bg-red-100 text-red-800"
    : "bg-gray-100 text-gray-800";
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

  const filtered =
    filter === "all" ? notifications : notifications.filter((n) => n.status === filter);

  return (
    <div className="notif-container">
      {/* Background animated squares */}
      <ul className="circles">
        {Array.from({ length: 10 }).map((_, i) => (
          <li key={i}></li>
        ))}
      </ul>

      <div className="notif-wrapper">
        <div className="notif-header text-center space-y-2">
          <h1 className="notif-title">Notifications</h1>
          <p className="notif-subtitle">Stay updated with system and HR alerts</p>
        </div>

        <Tabs defaultValue="all" onValueChange={(val) => setFilter(val as any)} className="w-full">
          <TabsList className="tabs-list">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread">Unread</TabsTrigger>
            <TabsTrigger value="read">Read</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="notif-list space-y-4">
          {filtered.map((note) => {
            const Icon = getIcon(note.type);
            return (
              <Card key={note._id} className="notif-card">
                <CardHeader className="notif-card-header">
                  <div className="notif-card-icon-group">
                    <div className="notif-icon-circle">
                      <Icon className="notif-icon" />
                    </div>
                    <div>
                      <CardTitle className="notif-card-title">{note.type}</CardTitle>
                      <div className="notif-time">
                        <Clock className="notif-time-icon" />
                        {new Date(note.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <Badge className={`notif-badge ${getBadgeColor(note.status)}`}>
                    {note.status}
                  </Badge>
                </CardHeader>
                <CardContent className="notif-card-content">{note.message}</CardContent>
              </Card>
            );
          })}
          {filtered.length === 0 && (
            <div className="notif-empty">No {filter} notifications</div>
          )}
        </div>
      </div>
    </div>
  );
};
