import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Users } from "lucide-react";

export const TeamOverview = () => {
  const { user } = useAuth();

  if (!user) return null;

  const projects = [
    {
      name: "Mobile App Development",
      deadline: "2025-09-30",
      status: "On Track",
      progress: 68,
      teamMembers: [
        { id: 1, name: "Alice Johnson", role: "Frontend Developer", tasks: ["UI Design", "React Components"], progress: 75 },
        { id: 2, name: "Bob Smith", role: "Backend Developer", tasks: ["API Development", "Database Setup"], progress: 60 },
      ],
    },
    {
      name: "Website Redesign",
      deadline: "2025-10-15",
      status: "Delayed",
      progress: 45,
      teamMembers: [
        { id: 3, name: "Charlie Lee", role: "QA Engineer", tasks: ["Testing", "Bug Fixes"], progress: 40 },
        { id: 4, name: "Sophia Brown", role: "UI/UX Designer", tasks: ["Wireframes", "Prototypes"], progress: 90 },
      ],
    },
    {
      name: "Internal HRMS System",
      deadline: "2025-08-31",
      status: "Completed",
      progress: 100,
      teamMembers: [
        { id: 5, name: "David Kim", role: "Full Stack Developer", tasks: ["API Integration", "UI Implementation"], progress: 100 },
      ],
    },
  ];

  return (
    <div
      className="space-y-6 p-6 min-h-screen"
      style={{
        backgroundImage: `url('https://www.transparenttextures.com/patterns/cubes.png'),
          linear-gradient(135deg, #b7cef1ff 0%, #9dc0f4ff 100%)`,
        backgroundSize: "cover",
        backgroundBlendMode: "overlay",
      }}
    >
      {/* Page Header */}
      <div className="text-center mb-6">
        <h1 className="text-4xl font-extrabold text-blue-900 mb-3 drop-shadow">Team Overview</h1>
        <p className="mb-8 text-lg text-blue-800">
          Manage your team’s progress, tasks, and project status.
        </p>
      </div>

      {/* Projects */}
      {projects.map((project, index) => (
        <Card
          key={index}
          className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-lg rounded-xl"
        >
          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl">
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <TrendingUp className="h-5 w-5 text-blue-700" /> {project.name}
            </CardTitle>
            <CardDescription className="text-blue-700">
              Project deadline and progress
            </CardDescription>
          </CardHeader>
          <CardContent className="text-blue-900">
            <p>
              <strong>Deadline:</strong> {project.deadline}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              <Badge
                variant={project.status === "On Track" ? "outline" : "destructive"}
              >
                {project.status}
              </Badge>
            </p>
            <div className="mt-2 mb-4">
              <p className="text-sm text-gray-500 mb-1">Progress</p>
              <Progress
  value={project.progress}
  max={100}
  className="h-3 bg-gray-200 [&>div]:bg-[rgba(0,31,84,0.7)]" // Navy blue with 70% opacity
/>

              <p className="text-sm mt-1">{project.progress}% completed</p>
            </div>

            {/* Team Members for this project */}
            <div>
              <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-700" /> Team Members
              </h3>
              <div className="space-y-2">
                {project.teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="p-3 border rounded-lg bg-blue-50 hover:bg-blue-100 transition"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="font-medium text-blue-900">{member.name}</h4>
                      <Badge variant="secondary">{member.role}</Badge>
                    </div>
                    <p className="text-sm text-blue-800 mb-1">
                      Tasks: {member.tasks.join(", ")}
                    </p>
                    <Progress
  value={member.progress}
  max={100}
  className="h-2 bg-gray-200 [&>div]:bg-[rgba(0,31,84,0.7)]" // Navy blue with 70% opacity
/>

                    <p className="text-sm mt-1">{member.progress}% completed</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
