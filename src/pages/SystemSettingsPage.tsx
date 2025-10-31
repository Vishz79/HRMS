import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

// ✅ Import CSS for glass theme + animated squares
import "./SystemSettings.css";

export default function SystemSettingsPage(): JSX.Element {
  const [settings, setSettings] = useState({
    companyName: "ABC Pvt Ltd",
    theme: "light",
    passwordPolicy: "Strong",
    twoFactor: false,
    sessionTimeout: 30,
    leavePolicy: "Annual - 20, Sick - 10",
    notifications: true,
    backupFrequency: "Weekly",
    maintenanceMode: false,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setSettings({
      ...settings,
      [name]:
        type === "checkbox" && "checked" in e.target
          ? (e.target as HTMLInputElement).checked
          : value,
    });
  };

  const handleSave = () => {
    toast.success("✅ Settings saved successfully!");
  };

  return (
    <div className="system-settings-page">
      {/* Animated Squares */}
      <ul className="squares">
        {Array.from({ length: 10 }).map((_, i) => (
          <li key={i}></li>
        ))}
      </ul>

      <div className="max-w-5xl mx-auto relative z-10 w-full">
        <h1 className="page-title">⚙️ System Settings</h1>

        {/* Company Information */}
        <SettingCard title="🏢 Company Information">
          <input
            type="text"
            name="companyName"
            value={settings.companyName}
            onChange={handleChange}
            className="w-full p-4 border rounded-lg"
          />
        </SettingCard>

        {/* Theme */}
        <SettingCard title="🎨 Theme">
          <select
            name="theme"
            value={settings.theme}
            onChange={handleChange}
            className="w-full p-4 border rounded-lg"
          >
            <option value="light">🌞 Light</option>
            <option value="dark">🌙 Dark</option>
          </select>
        </SettingCard>

        {/* Security */}
        <SettingCard title="🔒 Security Settings">
          <label className="block mb-2 font-medium">Password Policy</label>
          <select
            name="passwordPolicy"
            value={settings.passwordPolicy}
            onChange={handleChange}
            className="w-full p-4 border rounded-lg mb-4"
          >
            <option value="Weak">Weak</option>
            <option value="Medium">Medium</option>
            <option value="Strong">Strong</option>
          </select>

          {/* Two-Factor: label & checkbox aligned left */}
          <div className="mb-3 w-full">
            <label className="flex items-center gap-3 cursor-pointer justify-start">
              <input
                type="checkbox"
                name="twoFactor"
                checked={settings.twoFactor}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <span className="select-none">Enable Two-Factor Authentication</span>
            </label>
          </div>

          <label className="block font-medium">Session Timeout (minutes)</label>
          <input
            type="number"
            name="sessionTimeout"
            value={settings.sessionTimeout}
            onChange={handleChange}
            className="w-full p-4 border rounded-lg"
          />
        </SettingCard>

        {/* Leave Policy */}
        <SettingCard title="📝 Leave Policy">
          <textarea
            name="leavePolicy"
            value={settings.leavePolicy}
            onChange={handleChange}
            className="w-full p-4 border rounded-lg"
          />
        </SettingCard>

        {/* Notifications */}
        <SettingCard title="📩 Notifications">
          <div className="mb-3 w-full">
            <label className="flex items-center gap-3 cursor-pointer justify-start">
              <input
                type="checkbox"
                name="notifications"
                checked={settings.notifications}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <span className="select-none">Enable Email & Push Notifications</span>
            </label>
          </div>
        </SettingCard>

        {/* Backup & Maintenance */}
        <SettingCard title="💾 Backup & Maintenance">
          <label className="block mb-2 font-medium">Backup Frequency</label>
          <select
            name="backupFrequency"
            value={settings.backupFrequency}
            onChange={handleChange}
            className="w-full p-4 border rounded-lg mb-3"
          >
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
          </select>

          <div className="mb-3 w-full">
            <label className="flex items-center gap-3 cursor-pointer justify-start">
              <input
                type="checkbox"
                name="maintenanceMode"
                checked={settings.maintenanceMode}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <span className="select-none">Enable Maintenance Mode</span>
            </label>
          </div>
        </SettingCard>

        {/* Save Button */}
        <div className="flex justify-end mt-8">
          <Button onClick={handleSave} className="px-6 py-2">
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * ✅ Reusable Card Component
 */
const SettingCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Card className="mb-6 shadow-lg rounded-2xl border border-red-400 bg-white/25 backdrop-blur-md w-full">
    <CardContent className="p-6 w-full">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      {children}
    </CardContent>
  </Card>
);
