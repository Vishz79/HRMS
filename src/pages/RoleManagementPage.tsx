import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

// Role → Color mapping
const roleColors: Record<string, string> = {
  Admin: "bg-red-100 text-red-700 border border-red-200",
  "Project Manager": "bg-purple-100 text-purple-700 border border-purple-200",
  Supervisor: "bg-blue-100 text-blue-700 border border-blue-200",
  Developer: "bg-green-100 text-green-700 border border-green-200",
  Intern: "bg-yellow-100 text-yellow-700 border border-yellow-200",
};

export default function RoleManagementPage() {
  // Example employee list
  const [employees, setEmployees] = useState([
    { id: 1, name: "John Doe", role: "Supervisor" },
    { id: 2, name: "Jane Smith", role: "Developer" },
    { id: 3, name: "Mark Taylor", role: "Project Manager" },
  ]);

  const roles = ["Admin", "Project Manager", "Supervisor", "Developer", "Intern"];

  const handleRoleChange = (id: number, newRole: string) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === id ? { ...emp, role: newRole } : emp))
    );
  };

  return (
    <div
      className="min-h-screen p-6 flex flex-col items-center"
      style={{
        backgroundImage: `
          url('https://www.transparenttextures.com/patterns/cubes.png'),
          linear-gradient(135deg, #b7cef1ff 0%, #9dc0f4ff 100%)
        `,
        backgroundSize: "cover",
        backgroundBlendMode: "overlay",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-5xl"
      >
        <Card className="shadow-xl rounded-2xl border border-blue-200">
          <CardHeader>
            <CardTitle className="text-3xl font-extrabold text-center text-blue-900">
              🎨 Role Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {employees.map((emp) => (
                <motion.div
                  key={emp.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="p-5 rounded-2xl shadow-md bg-gradient-to-br from-white to-blue-50 hover:shadow-lg transition"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-lg font-semibold text-gray-800">{emp.name}</p>
                      <p className="text-sm text-gray-500">Current Role</p>
                    </div>
                    <Badge className={`${roleColors[emp.role]} px-3 py-1 rounded-lg text-xs`}>
                      {emp.role}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3">
                    <Select
                      onValueChange={(value) => handleRoleChange(emp.id, value)}
                      defaultValue={emp.role}
                    >
                      <SelectTrigger className="w-[180px] border-blue-300 focus:ring-2 focus:ring-blue-500">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        {roles.map((role) => (
                          <SelectItem key={role} value={role}>
                            {role}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      className={`rounded-xl px-5 py-2 text-white shadow-md transition 
                        ${
                          emp.role === "Admin"
                            ? "bg-red-600 hover:bg-red-700"
                            : emp.role === "Project Manager"
                            ? "bg-purple-600 hover:bg-purple-700"
                            : emp.role === "Supervisor"
                            ? "bg-blue-600 hover:bg-blue-700"
                            : emp.role === "Developer"
                            ? "bg-green-600 hover:bg-green-700"
                            : "bg-yellow-600 hover:bg-yellow-700"
                        }`}
                      onClick={() => alert(`${emp.name} role updated to ${emp.role}`)}
                    >
                      Save
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
