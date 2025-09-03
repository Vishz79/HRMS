import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Bell, CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react';

const notifications = [
  { id: '1', type: 'System Alert', message: 'Password will expire in 3 days', status: 'unread', date: '2024-08-10' },
  { id: '2', type: 'Leave Request', message: 'John Doe applied for leave', status: 'read', date: '2024-08-09' },
  { id: '3', type: 'Project Update', message: 'API integration completed', status: 'unread', date: '2024-08-08' },
  { id: '4', type: 'HR Notification', message: 'Submit your performance review', status: 'read', date: '2024-08-07' },
  { id: '5', type: 'System Alert', message: 'Maintenance scheduled for Sunday', status: 'unread', date: '2024-08-06' },
];

const getBadgeColor = (status: string) => {
  switch (status) {
    case 'unread':
      return 'bg-blue-100 text-blue-800';
    case 'read':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getIcon = (type: string) => {
  switch (type) {
    case 'System Alert':
      return AlertCircle;
    case 'Leave Request':
      return CheckCircle;
    case 'Project Update':
      return Bell;
    case 'HR Notification':
      return XCircle;
    default:
      return Bell;
  }
};

export const NotificationsPage = () => {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  const filteredNotifications =
    filter === 'all' ? notifications : notifications.filter((n) => n.status === filter);

  return (
    <div
      className="min-h-screen p-8"
      style={{
        backgroundImage: `
          url('https://www.transparenttextures.com/patterns/cubes.png'),
          linear-gradient(135deg, #b7cef1ff 0%, #9dc0f4ff 100%)
        `,
        backgroundSize: 'cover',
        backgroundBlendMode: 'overlay',
      }}
    >
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold text-blue-900 drop-shadow">
            Notifications
          </h1>
          <p className="text-lg text-blue-800">
            Stay updated with system and HR alerts
          </p>
        </div>

        {/* Tabs for filter */}
        <Tabs defaultValue="all" onValueChange={(val) => setFilter(val as any)} className="w-full">
          <TabsList className="flex justify-center bg-white/70 backdrop-blur-sm border border-blue-100 rounded-xl shadow-sm">
            <TabsTrigger value="all" className="px-6 py-2 data-[state=active]:bg-blue-100 data-[state=active]:text-blue-900 rounded-lg">
              All
            </TabsTrigger>
            <TabsTrigger value="unread" className="px-6 py-2 data-[state=active]:bg-blue-100 data-[state=active]:text-blue-900 rounded-lg">
              Unread
            </TabsTrigger>
            <TabsTrigger value="read" className="px-6 py-2 data-[state=active]:bg-blue-100 data-[state=active]:text-blue-900 rounded-lg">
              Read
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" />
          <TabsContent value="unread" />
          <TabsContent value="read" />
        </Tabs>

        {/* Notifications list */}
        <div className="space-y-4">
          {filteredNotifications.map((note) => {
            const Icon = getIcon(note.type);
            return (
              <Card
                key={note.id}
                className="bg-white/80 backdrop-blur-md border border-blue-100 shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <CardHeader className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-50 border border-blue-100">
                      <Icon className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-blue-900 text-base">{note.type}</CardTitle>
                      <div className="flex items-center gap-1 text-sm text-blue-700">
                        <Clock className="w-3.5 h-3.5" />
                        {note.date}
                      </div>
                    </div>
                  </div>
                  <Badge className={`px-3 py-1 rounded-full text-xs ${getBadgeColor(note.status)}`}>
                    {note.status.charAt(0).toUpperCase() + note.status.slice(1)}
                  </Badge>
                </CardHeader>
                <CardContent className="text-blue-800 text-sm pl-14">{note.message}</CardContent>
              </Card>
            );
          })}

          {filteredNotifications.length === 0 && (
            <div className="text-center py-12 text-blue-400 text-lg">
              No {filter} notifications
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
