import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';

const LeavePolicyPage = () => {
  const { user } = useAuth();
  const [policy, setPolicy] = useState<any>({ annual: 14, casual: 7, sick_unlimited: true });
  const [holidays, setHolidays] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newHoliday, setNewHoliday] = useState({ date: '', name: '' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('hrms_token')?.replace(/^Bearer\s+/i, '');
        if (!token) return;
        const [pRes, hRes] = await Promise.all([
          axios.get('http://127.0.0.1:5000/leave-policy', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('http://127.0.0.1:5000/holidays', { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setPolicy(pRes.data || {});
        setHolidays(Array.isArray(hRes.data) ? hRes.data : []);
      } catch (e) {
        console.warn('Failed to load leave policy or holidays', e);
      } finally { setLoading(false); }
    };
    fetchData();
  }, [user]);

  const savePolicy = async () => {
    try {
      const token = localStorage.getItem('hrms_token')?.replace(/^Bearer\s+/i, '');
      if (!token) return;
      await axios.put('http://127.0.0.1:5000/leave-policy', policy, { headers: { Authorization: `Bearer ${token}` } });
      alert('Policy updated');
    } catch (e) { console.error(e); alert('Could not update policy'); }
  };

  const addHoliday = async () => {
    try {
      const token = localStorage.getItem('hrms_token')?.replace(/^Bearer\s+/i, '');
      if (!token) return;
      await axios.post('http://127.0.0.1:5000/holidays', newHoliday, { headers: { Authorization: `Bearer ${token}` } });
      setHolidays((s) => [...s, newHoliday]);
      setNewHoliday({ date: '', name: '' });
    } catch (e) { console.error(e); alert('Could not add holiday'); }
  };

  const deleteHoliday = async (id: string) => {
    try {
      const token = localStorage.getItem('hrms_token')?.replace(/^Bearer\s+/i, '');
      if (!token) return;
      await axios.delete(`http://127.0.0.1:5000/holidays/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setHolidays((s) => s.filter(h => h._id !== id));
    } catch (e) { console.error(e); alert('Could not remove holiday'); }
  };

  if (!user) return null;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Leave Policy & Holidays</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Leave Policy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <Label>Annual Leave (days)</Label>
                <Input value={policy.annual ?? 14} onChange={(e:any)=>setPolicy({...policy, annual: Number(e.target.value)})} type="number" />
              </div>
              <div>
                <Label>Casual Leave (days)</Label>
                <Input value={policy.casual ?? 7} onChange={(e:any)=>setPolicy({...policy, casual: Number(e.target.value)})} type="number" />
              </div>
              <div className="flex items-center space-x-2">
                <input id="sick_unlimited" type="checkbox" checked={policy.sick_unlimited ?? true} onChange={(e:any)=>setPolicy({...policy, sick_unlimited: e.target.checked})} />
                <Label htmlFor="sick_unlimited">Sick Leave Unlimited</Label>
              </div>
              <div className="pt-2">
                <Button onClick={savePolicy}>Save Policy</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Holidays</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex gap-2">
                <Input type="date" value={newHoliday.date} onChange={(e:any)=>setNewHoliday({...newHoliday, date: e.target.value})} />
                <Input placeholder="Name" value={newHoliday.name} onChange={(e:any)=>setNewHoliday({...newHoliday, name: e.target.value})} />
                <Button onClick={addHoliday}>Add</Button>
              </div>
              <ul className="space-y-2 mt-4">
                {holidays.map(h => (
                  <li key={h._id} className="flex justify-between items-center">
                    <div>{h.date} — {h.name}</div>
                    <Button variant="outline" onClick={()=>deleteHoliday(h._id)}>Remove</Button>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LeavePolicyPage;
