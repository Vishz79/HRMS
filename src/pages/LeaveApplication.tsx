import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Clock, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

import './LeaveApplication.css';

const baseLeaveTypes = [
  { value: 'annual', label: 'Annual Leave' },
  { value: 'casual', label: 'Casual Leave' },
  { value: 'sick', label: 'Sick Leave' },
];

export const LeaveApplication = () => {
  const [formData, setFormData] = useState({
    leaveType: '',
    fromDate: '',
    toDate: '',
    reason: '',
    halfDay: false,
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const selectedLeaveType = baseLeaveTypes.find(type => type.value === formData.leaveType);
  const [leaveBalances, setLeaveBalances] = useState<Record<string, number | null>>({});

  const calculateDays = () => {
    if (formData.fromDate && formData.toDate) {
      const from = new Date(formData.fromDate);
      const to = new Date(formData.toDate);
      const diffTime = to.getTime() - from.getTime();
      if (diffTime < 0) return 0;
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return formData.halfDay ? 0.5 : diffDays;
    }
    return 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('hrms_token');
      console.log('[LeaveApplication] token:', token);

      if (!token) {
        toast({
          title: "Not authenticated",
          description: "Please log in again to submit leave requests.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      const cleanToken = String(token).replace(/^Bearer\s+/i, '');

      // calculate days client-side for preview
      const days = calculateDays();

      const leaveData = {
        leaveType: formData.leaveType,
        fromDate: formData.fromDate,
        toDate: formData.toDate,
        reason: formData.reason,
        halfDay: formData.halfDay,
        days,
        submittedAt: new Date().toISOString(),
      };

      const response = await fetch('http://127.0.0.1:5000/leave-application', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cleanToken}`,
        },
        body: JSON.stringify(leaveData),
      });

      let data: any = {};
      try { data = await response.json(); } catch (e) { /* non-json response */ }

      console.log('[LeaveApplication] response status:', response.status, 'body:', data);

      if (response.ok) {
        toast({
          title: "Leave Application Submitted",
          description: data.message || "Your leave request has been submitted for approval.",
        });
        setFormData({ leaveType: '', fromDate: '', toDate: '', reason: '', halfDay: false });
        // refresh balances after successful submit
        try {
          const r2 = await fetch('http://127.0.0.1:5000/user-profile', { headers: { Authorization: `Bearer ${cleanToken}` } });
          if (r2.ok) {
            const fresh = await r2.json();
            const fb = fresh.leaveBalances ?? fresh.balances ?? {};
            setLeaveBalances({
              annual: fb.annual ?? fb.annual_leave ?? null,
              casual: fb.causal ?? fb.casual ?? null,
              sick: fb.sick ?? null,
            });
          }
        } catch (e) {
          console.warn('Could not refresh balances after submit', e);
        }
      } else if (response.status === 401) {
        toast({ title: 'Unauthorized', description: data.message || 'Authentication failed. Please login again.', variant: 'destructive' });
        // Optionally clear auth and redirect to login
      } else {
        toast({ title: 'Submission Failed', description: data.message || 'There was an error submitting your leave application.', variant: 'destructive' });
      }
    } catch (error: any) {
      console.error('[LeaveApplication] submit error:', error);
      toast({
        title: "Submission Failed",
        description: error.message || "Unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // fetch user balances on mount
  React.useEffect(() => {
    let mounted = true;
    const fetchBalances = async () => {
      try {
        const token = localStorage.getItem('hrms_token')?.replace(/^Bearer\s+/i, '');
        if (!token) return;
        const res = await fetch('http://127.0.0.1:5000/user-profile', { headers: { Authorization: `Bearer ${token}` } });
        const data = await res.json();
          const b = data.leaveBalances ?? data.balances ?? {};
          if (!mounted) return;
          setLeaveBalances({
            annual: b.annual ?? b.annual_leave ?? null,
            casual: b.causal ?? b.casual ?? null,
            sick: b.sick ?? null,
          });
      } catch (err) {
        console.warn('Could not fetch balances', err);
      }
    };
    fetchBalances();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="leave-application space-y-6">
      {/* Animated Circles */}
      <ul className="circles">
        {Array.from({ length: 10 }).map((_, i) => <li key={i}></li>)}
      </ul>

      <div>
        <h1 className="page-title">Apply for Leave</h1>
        <p className="page-subtitle">Submit your leave application for approval</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Leave Application Form
              </CardTitle>
              <CardDescription>Fill in the details for your leave request</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="leaveType">Leave Type *</Label>
                  <Select
                    value={formData.leaveType}
                    onValueChange={(value) => setFormData({...formData, leaveType: value})}
                  >
                    <SelectTrigger id="leaveType" name="leaveType">
                      <SelectValue placeholder="Select leave type" />
                    </SelectTrigger>
                    <SelectContent>
                        {baseLeaveTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            <div className="flex justify-between w-full">
                              <span>{type.label}</span>
                              <span className="text-xs text-gray-500">({String(leaveBalances[type.value as string] ?? '—')} days left)</span>
                            </div>
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fromDate">From Date *</Label>
                    <Input type="date" id="fromDate" value={formData.fromDate} onChange={(e)=>setFormData({...formData, fromDate:e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="toDate">To Date *</Label>
                    <Input type="date" id="toDate" value={formData.toDate} onChange={(e)=>setFormData({...formData, toDate:e.target.value})} required />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="halfDay" checked={formData.halfDay} onChange={(e)=>setFormData({...formData, halfDay:e.target.checked})} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"/>
                  <Label htmlFor="halfDay">Half Day Leave</Label>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reason">Reason for Leave *</Label>
                  <Textarea id="reason" placeholder="Provide reason..." value={formData.reason} onChange={(e)=>setFormData({...formData, reason:e.target.value})} rows={4} required/>
                </div>

                <div className="flex gap-4">
                  <Button type="submit" disabled={loading} className="btn-glass flex-1">{loading ? 'Submitting...' : 'Submit Application'}</Button>
                  <Button type="button" variant="outline" className="btn-outline flex-1">Save as Draft</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" /> Leave Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {selectedLeaveType && <div className="summary-box blue"><h4>{selectedLeaveType.label}</h4><p>Available: {String(leaveBalances[selectedLeaveType.value as string] ?? '—')} days</p></div>}
                {calculateDays() > 0 && <div className="summary-box green"><h4>Duration</h4><p>{calculateDays()} day{calculateDays()!==1?'s':''}</p></div>}
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">Your Leave Balance</h4>
                  {baseLeaveTypes.map(t => (
                    <div key={t.value} className="flex justify-between text-sm">
                      <span className="text-gray-600">{t.label}</span>
                      <span className="font-medium">{String(leaveBalances[t.value as string] ?? '—')} days</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Clock className="h-5 w-5" /> Guidelines</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Submit leave requests at least 3 days in advance</li>
                <li>• Emergency leave can be applied retrospectively</li>
                <li>• Medical certificate required for sick leave &gt; 3 days</li>
                <li>• Annual leave must be approved by your supervisor</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default LeaveApplication;
