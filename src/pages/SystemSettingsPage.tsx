import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import axios from "axios";
import { useAuth } from "@/contexts/AuthContext";
import "./SystemSettings.css";

// ✅ Core Types
interface SystemSetting {
  id: string;
  key: string;
  value: any;
  type: "string" | "number" | "boolean" | "select" | "json";
  label: string;
  description?: string;
  category: string;
  options?: { label: string; value: string }[];
  metadata?: Record<string, any>;
  placeholder?: string;
}

interface SettingsCategory {
  id: string;
  name: string;
  description?: string;
  icon: string;
  component?: React.ComponentType<any>; // For custom components like Leave Policy
  settings?: SystemSetting[]; // For dynamic settings
}

interface LeavePolicyData {
  annual: number;
  casual: number;
  sick_unlimited: boolean;
}

interface Holiday {
  _id: string;
  date: string;
  name: string;
}

interface EventItem {
  _id: string;
  id?: string;
  title: string;
  date: string;
  description?: string;
}

// ✅ Leave Policy Component (Integrated from your code)
const LeavePolicySection: React.FC<{
  data: { policy: LeavePolicyData; holidays: Holiday[] };
  onUpdate: (data: { policy: LeavePolicyData; holidays: Holiday[] }) => void;
}> = ({ data, onUpdate }) => {
  const [policy, setPolicy] = useState<LeavePolicyData>(data.policy);
  const [holidays, setHolidays] = useState<Holiday[]>(data.holidays);
  const [newHoliday, setNewHoliday] = useState({ date: '', name: '' });

  const handlePolicyChange = (key: keyof LeavePolicyData, value: any) => {
    const updatedPolicy = { ...policy, [key]: value };
    setPolicy(updatedPolicy);
    onUpdate({ policy: updatedPolicy, holidays });
  };

  const addHoliday = () => {
    if (!newHoliday.date || !newHoliday.name) {
      toast.error("Please fill both date and name");
      return;
    }
    
    const newHolidayWithId = { ...newHoliday, _id: `temp-${Date.now()}` };
    const updatedHolidays = [...holidays, newHolidayWithId];
    setHolidays(updatedHolidays);
    onUpdate({ policy, holidays: updatedHolidays });
    setNewHoliday({ date: '', name: '' });
  };

  const deleteHoliday = (id: string) => {
    const updatedHolidays = holidays.filter(h => h._id !== id);
    setHolidays(updatedHolidays);
    onUpdate({ policy, holidays: updatedHolidays });
  };

  return (
    <div className="space-y-6">
      {/* Leave Policy Settings */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Leave Policy</h3>
        
        <div className="space-y-3">
          <div>
            <Label htmlFor="annual">Annual Leave (days)</Label>
            <Input
              id="annual"
              type="number"
              value={policy.annual ?? 14}
              onChange={(e) => handlePolicyChange('annual', Number(e.target.value))}
              min="0"
              max="365"
            />
          </div>
          
          <div>
            <Label htmlFor="casual">Casual Leave (days)</Label>
            <Input
              id="casual"
              type="number"
              value={policy.casual ?? 7}
              onChange={(e) => handlePolicyChange('casual', Number(e.target.value))}
              min="0"
              max="365"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="sick_unlimited"
              checked={policy.sick_unlimited ?? true}
              onCheckedChange={(checked) => handlePolicyChange('sick_unlimited', checked)}
            />
            <Label htmlFor="sick_unlimited">Sick Leave Unlimited</Label>
          </div>
        </div>
      </div>

      {/* Holidays Management */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Holidays</h3>
        
        <div className="flex gap-2">
          <Input
            type="date"
            value={newHoliday.date}
            onChange={(e) => setNewHoliday({ ...newHoliday, date: e.target.value })}
            placeholder="Date"
          />
          <Input
            placeholder="Holiday Name"
            value={newHoliday.name}
            onChange={(e) => setNewHoliday({ ...newHoliday, name: e.target.value })}
          />
          <Button onClick={addHoliday}>Add</Button>
        </div>
        
        <div className="space-y-2">
          {holidays.map(holiday => (
            <div key={holiday._id} className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
              <div>
                <span className="font-medium">{holiday.date}</span>
                <span className="mx-2">—</span>
                <span>{holiday.name}</span>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => deleteHoliday(holiday._id)}
              >
                Remove
              </Button>
            </div>
          ))}
          
          {holidays.length === 0 && (
            <p className="text-gray-500 text-center py-4">No holidays added yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

// ✅ Events Component (merged from Admin/events/index.tsx)
const EventSection: React.FC<{
  data: EventItem[];
  onUpdate: (events: EventItem[]) => void;
}> = ({ data, onUpdate }) => {
  const { token } = useAuth() as { token?: string };
  const [events, setEvents] = useState<EventItem[]>(data || []);
  const [formData, setFormData] = useState({ title: "", date: "", description: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setEvents(data || []);
  }, [data]);

  const loadEvents = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await axios.get('/api/events', { headers: { Authorization: `Bearer ${token}` } });
      const raw = Array.isArray(res.data) ? res.data : [];
      const ev = raw.map((it: any) => ({
        _id: it._id || it.id || (it.raw && (it.raw._id || it.raw.id)) || String(Date.now()),
        title: it.title || it.name || '',
        date: it.startDate ? String(it.startDate).split('T')[0] : (it.date || ''),
        description: it.description || ''
      }));
      setEvents(ev);
      onUpdate(ev);
    } catch (e) {
      console.warn('Failed to load events', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!token) return toast.error('Not authenticated');
    try {
      // backend expects startDate / endDate (ISO). Convert local date (YYYY-MM-DD) to ISO
      const startIso = formData.date ? new Date(formData.date + 'T00:00:00Z').toISOString() : new Date().toISOString();
      const payload = {
        title: formData.title,
        description: formData.description,
        startDate: startIso,
        endDate: startIso
      };

      const res = await axios.post('/api/events', payload, { headers: { Authorization: `Bearer ${token}` } });
      // normalize created event
      const it = res.data || {};
      const created = {
        _id: it._id || it.id || (it.raw && (it.raw._id || it.raw.id)) || String(Date.now()),
        title: it.title || payload.title,
        date: it.startDate ? String(it.startDate).split('T')[0] : formData.date,
        description: it.description || payload.description || ''
      };
      const updated = [...events, created];
      setEvents(updated);
      onUpdate(updated);
      setFormData({ title: "", date: "", description: "" });
      toast.success('Event added');
    } catch (err: any) {
      console.error('Create event failed', err);
      toast.error('Failed to add event');
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return toast.error('Not authenticated');
    try {
      await axios.delete(`/api/events/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      const updated = events.filter((ev) => String(ev._id) !== String(id) && String(ev.id) !== String(id));
      setEvents(updated);
      onUpdate(updated);
      toast.success('Event deleted');
    } catch (err) {
      console.error('Delete event failed', err);
      toast.error('Failed to delete event');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Events</h3>
        <form onSubmit={handleSubmit} className="space-y-3 mt-3">
          <div className="flex gap-2 items-center">
            <Input
              placeholder="Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
            <Input
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <Button type="submit">Add Event</Button>
          </div>
        </form>

        <div className="mt-4 space-y-3">
          {loading ? (
            <p>Loading events...</p>
          ) : events.length === 0 ? (
            <p className="text-gray-500">No events found</p>
          ) : (
            events.map((ev) => (
              <div key={ev._id} className="p-3 bg-white/5 rounded-lg flex justify-between items-start">
                <div>
                  <strong className="block">{ev.title}</strong>
                  <div className="text-sm">{ev.date}</div>
                  {ev.description && <div className="text-sm text-gray-300">{ev.description}</div>}
                </div>
                <div>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(ev._id)}>
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// ✅ Dynamic Setting Renderer
const SettingRenderer: React.FC<{
  setting: SystemSetting;
  value: any;
  onChange: (key: string, value: any) => void;
}> = ({ setting, value, onChange }) => {
  const renderInput = () => {
    switch (setting.type) {
      case "boolean":
        return (
          <div className="flex items-center justify-between">
            <div className="space-y-0.5 flex-1">
              <Label htmlFor={setting.key}>{setting.label}</Label>
              {setting.description && (
                <p className="text-sm text-gray-600">{setting.description}</p>
              )}
            </div>
            <Switch
              id={setting.key}
              checked={value}
              onCheckedChange={(checked) => onChange(setting.key, checked)}
            />
          </div>
        );

      case "select":
        return (
          <div className="space-y-2">
            <Label htmlFor={setting.key}>{setting.label}</Label>
            <Select value={value} onValueChange={(newValue) => onChange(setting.key, newValue)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {setting.options?.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {setting.description && (
              <p className="text-sm text-gray-600">{setting.description}</p>
            )}
          </div>
        );

      case "number":
        return (
          <div className="space-y-2">
            <Label htmlFor={setting.key}>{setting.label}</Label>
            <Input
              id={setting.key}
              type="number"
              value={value}
              onChange={(e) => onChange(setting.key, Number(e.target.value))}
              min={setting.metadata?.min}
              max={setting.metadata?.max}
            />
            {setting.description && (
              <p className="text-sm text-gray-600">{setting.description}</p>
            )}
          </div>
        );

      case "string":
      default:
        return (
          <div className="space-y-2">
            <Label htmlFor={setting.key}>{setting.label}</Label>
            <Input
              id={setting.key}
              type="text"
              value={value}
              onChange={(e) => onChange(setting.key, e.target.value)}
              placeholder={setting.metadata?.placeholder}
            />
            {setting.description && (
              <p className="text-sm text-gray-600">{setting.description}</p>
            )}
          </div>
        );
    }
  };

  return <div className="setting-item">{renderInput()}</div>;
};

// ✅ Settings Category Component
const SettingsCategory: React.FC<{
  category: SettingsCategory;
  settings: Record<string, any>;
  onSettingChange: (key: string, value: any) => void;
  onCustomDataChange?: (categoryId: string, data: any) => void;
}> = ({ category, settings, onSettingChange, onCustomDataChange }) => {
  return (
    <Card className="mb-6 shadow-lg rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">{category.icon}</span>
          <div>
            <h2 className="text-xl font-semibold text-white">{category.name}</h2>
            {category.description && (
              <p className="text-sm text-gray-300">{category.description}</p>
            )}
          </div>
        </div>
        
        {/* Render custom component or dynamic settings */}
        {category.component ? (
          <category.component 
            data={settings[category.id]} 
            onUpdate={(data: any) => onCustomDataChange?.(category.id, data)}
          />
        ) : (
          <div className="space-y-6">
            {category.settings?.map((setting) => (
              <SettingRenderer
                key={setting.id}
                setting={setting}
                value={settings[setting.key]}
                onChange={onSettingChange}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default function SystemSettingsPage(): JSX.Element {
  const { token, user } = useAuth() as { token?: string; user?: any };
  const [categories, setCategories] = useState<SettingsCategory[]>([]);
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const originalHolidaysRef = React.useRef<Holiday[] | null>(null);

  // ✅ Define categories dynamically
  useEffect(() => {
    const loadCategories = async () => {
      // In a real app, this would come from your API
      const systemCategories: SettingsCategory[] = [
        {
          id: "company",
          name: "Company Information",
          icon: "🏢",
          settings: [
            {
              id: "company-name",
              key: "companyName",
              value: "",
              type: "string",
              label: "Company Name",
              placeholder: "Enter company name",
              category: "company"
            },
            {
              id: "financial-year",
              key: "financialYearStart",
              value: "2024-04-01",
              type: "string",
              label: "Financial Year Start",
              category: "company"
            }
          ]
        },
        {
          id: "security",
          name: "Security & Authentication",
          icon: "🔒",
          settings: [
            {
              id: "two-factor",
              key: "twoFactor",
              value: false,
              type: "boolean",
              label: "Two-Factor Authentication",
              description: "Require 2FA for all users",
              category: "security"
            },
            {
              id: "session-timeout",
              key: "sessionTimeout",
              value: 60,
              type: "number",
              label: "Session Timeout (minutes)",
              metadata: { min: 5, max: 480 },
              category: "security"
            }
          ]
        },
        {
          id: "leave-policy",
          name: "Leave Policy & Holidays",
          icon: "📅",
          description: "Configure leave policies and company holidays",
          component: LeavePolicySection
        }
        ,
        {
          id: "events",
          name: "Events",
          icon: "🎉",
          description: "Manage company events",
          component: EventSection
        }
      ];

      setCategories(systemCategories);
      
      // Load initial data for leave policy (use dev-proxied API endpoints)
      try {
        if (token) {
          const [pRes, hRes, eRes] = await Promise.all([
            axios.get('/api/leave-policy', { headers: { Authorization: `Bearer ${token}` } }),
            axios.get('/api/holidays', { headers: { Authorization: `Bearer ${token}` } }),
            axios.get('/api/events', { headers: { Authorization: `Bearer ${token}` } }),
          ]);

          const holidays = Array.isArray(hRes.data) ? hRes.data : [];
          const events = Array.isArray(eRes.data) ? eRes.data : [];
          setSettings((prev) => ({
            ...prev,
            "leave-policy": {
              policy: pRes.data || { annual: 14, casual: 7, sick_unlimited: true },
              holidays,
            },
            "events": events,
          }));

          // store original holidays to compute deletes on save
          originalHolidaysRef.current = holidays;
        }
      } catch (e) {
        console.warn("Failed to load leave policy data", e);
        // Set default leave policy data
        setSettings((prev) => ({
          ...prev,
          "leave-policy": {
            policy: { annual: 14, casual: 7, sick_unlimited: true },
            holidays: [],
          },
          "events": [],
        }));
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, [token]);

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleCustomDataChange = (categoryId: string, data: any) => {
    setSettings(prev => ({
      ...prev,
      [categoryId]: data
    }));
  };

  const handleSave = async () => {
    if (!token) return;
    
    setSaving(true);
    try {
      // Save system settings
      await axios.put("/api/system-settings", settings, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Save leave policy data separately
      if (settings["leave-policy"]) {
        const { policy, holidays } = settings["leave-policy"];

        // Save leave policy
        await axios.put('/api/leave-policy', policy, { headers: { Authorization: `Bearer ${token}` } });

        // Sync holidays: add new ones (temp ids) and delete removed ones
        const original = originalHolidaysRef.current || [];
        const current = Array.isArray(holidays) ? holidays : [];

        // toAdd: items with _id starting with 'temp-'
        const toAdd = current.filter((h: Holiday) => String(h._id || '').startsWith('temp-'));
        // toDelete: original ids that are not present in current
        const currentIds = new Set(current.map((h: Holiday) => String(h._id)));
        const toDelete = original.filter((h: Holiday) => h._id && !currentIds.has(String(h._id)));

        await Promise.all([
          ...toAdd.map((h: Holiday) => axios.post('/api/holidays', { date: h.date, name: h.name }, { headers: { Authorization: `Bearer ${token}` } })),
          ...toDelete.map((h: Holiday) => axios.delete(`/api/holidays/${h._id}`, { headers: { Authorization: `Bearer ${token}` } })),
        ]);

        // refresh originalHolidaysRef after changes
        try {
          const hRes = await axios.get('/api/holidays', { headers: { Authorization: `Bearer ${token}` } });
          originalHolidaysRef.current = Array.isArray(hRes.data) ? hRes.data : [];
          setSettings(prev => ({ ...prev, "leave-policy": { policy, holidays: originalHolidaysRef.current } }));
        } catch (e) {
          console.warn('Failed to refresh holidays after save', e);
        }
      }

      toast.success("All settings saved successfully");
    } catch (err: any) {
      console.error("Failed to save settings", err);
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="system-settings-page">
      {/* Animated Background */}
      <ul className="squares">
        {Array.from({ length: 10 }).map((_, i) => (
          <li key={i}></li>
        ))}
      </ul>

      <div className="max-w-5xl mx-auto relative z-10 w-full">
        <h1 className="page-title">⚙️ System Settings</h1>

        {loading ? (
          <div className="p-6 bg-white/10 rounded-lg backdrop-blur-md text-center">
            Loading settings...
          </div>
        ) : (
          <>
            {/* Render categories dynamically */}
            {categories.map((category) => (
              <SettingsCategory
                key={category.id}
                category={category}
                settings={settings}
                onSettingChange={handleSettingChange}
                onCustomDataChange={handleCustomDataChange}
              />
            ))}

            {/* Save Button */}
            <div className="flex justify-end mt-8">
              <Button 
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white"
              >
                {saving ? "Saving..." : "Save All Settings"}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}