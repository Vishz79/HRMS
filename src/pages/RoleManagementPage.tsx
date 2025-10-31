import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

// ✅ Import CSS for glass theme + background animation
import "./RoleManagement.css";

// Role → Color mapping
const roleColors: Record<string, string> = {
  Admin: "bg-red-100 text-red-700 border border-red-200",
  "Project Manager": "bg-purple-100 text-purple-700 border border-purple-200",
  Supervisor: "bg-blue-100 text-blue-700 border border-blue-200",
  "HR Manager": "bg-green-100 text-green-700 border border-green-200",
  Employee: "bg-yellow-100 text-yellow-700 border border-yellow-200",
};

// Employee type definition
interface Employee {
  id: number;
  name: string;
  role: string;
}

export default function RoleManagementPage(): JSX.Element {
  const [employees, setEmployees] = useState<Employee[]>([
    { id: 1, name: "John Doe", role: "Supervisor" },
    { id: 2, name: "Jane Smith", role: "Employee" },
    { id: 3, name: "Mark Taylor", role: "Project Manager" },
  ]);

  const roles = ["Admin", "Project Manager", "Supervisor", "HR Manager", "Employee"];

  const handleRoleChange = (id: number, newRole: string) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === id ? { ...emp, role: newRole } : emp))
    );
  };

  return (
    <div className="role-page min-h-screen p-6 flex flex-col items-center relative overflow-hidden">
      
      {/* 🎨 Floating Squares Background */}
      <ul className="squares">
        {Array.from({ length: 10 }).map((_, i) => (
          <li key={i}></li>
        ))}
      </ul>

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-5xl relative z-10"
      >
        <Card className="card-glass shadow-xl rounded-2xl border border-red-500">
          <CardHeader>
            <CardTitle className="card-title">Role Management</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {employees.map((emp) => (
                <motion.div
                  key={emp.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="employee-card p-5 rounded-2xl shadow-md hover:shadow-lg transition"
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
                      value={emp.role}
                      onValueChange={(value: string) => handleRoleChange(emp.id, value)}
                    >
                      <SelectTrigger className="select-trigger w-[180px] border-red-300 focus:ring-2 focus:ring-red-500">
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
                      className={`save-btn rounded-xl px-5 py-2 text-white shadow-md transition
                        ${
                          emp.role === "Admin"
                            ? "bg-red-600 hover:bg-red-700"
                            : emp.role === "Project Manager"
                            ? "bg-red-800 hover:bg-black"
                            : emp.role === "Supervisor"
                            ? "bg-red-500 hover:bg-red-700"
                            : emp.role === "HR Manager"
                            ? "bg-black hover:bg-gray-800"
                            : "bg-gray-600 hover:bg-gray-700"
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
