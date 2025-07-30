
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, CalendarIcon, Clock, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const leaveTypes = [
  { value: 'annual', label: 'Annual Leave', balance: 18 },
  { value: 'sick', label: 'Sick Leave', balance: 12 },
  { value: 'personal', label: 'Personal Leave', balance: 5 },
  { value: 'maternity', label: 'Maternity Leave', balance: 90 },
  { value: 'emergency', label: 'Emergency Leave', balance: 3 },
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

  const selectedLeaveType = leaveTypes.find(type => type.value === formData.leaveType);
  
  const calculateDays = () => {
    if (formData.fromDate && formData.toDate) {
      const from = new Date(formData.fromDate);
      const to = new Date(formData.toDate);
      const diffTime = Math.abs(to.getTime() - from.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return formData.halfDay ? 0.5 : diffDays;
    }
    return 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      toast({
        title: "Leave Application Submitted",
        description: "Your leave request has been submitted for approval.",
      });
      
      // Reset form
      setFormData({
        leaveType: '',
        fromDate: '',
        toDate: '',
        reason: '',
        halfDay: false,
      });
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Apply for Leave</h1>
        <p className="text-gray-600 mt-2">Submit your leave application for approval</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Leave Application Form
              </CardTitle>
              <CardDescription>
                Fill in the details for your leave request
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="leaveType">Leave Type *</Label>
                  <Select value={formData.leaveType} onValueChange={(value) => setFormData({...formData, leaveType: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select leave type" />
                    </SelectTrigger>
                    <SelectContent>
                      {leaveTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center justify-between w-full">
                            <span>{type.label}</span>
                            <span className="text-xs text-gray-500 ml-2">({type.balance} days left)</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fromDate">From Date *</Label>
                    <Input
                      id="fromDate"
                      type="date"
                      value={formData.fromDate}
                      onChange={(e) => setFormData({...formData, fromDate: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="toDate">To Date *</Label>
                    <Input
                      id="toDate"
                      type="date"
                      value={formData.toDate}
                      onChange={(e) => setFormData({...formData, toDate: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="halfDay"
                    checked={formData.halfDay}
                    onChange={(e) => setFormData({...formData, halfDay: e.target.checked})}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="halfDay">Half Day Leave</Label>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reason">Reason for Leave *</Label>
                  <Textarea
                    id="reason"
                    placeholder="Please provide a reason for your leave request..."
                    value={formData.reason}
                    onChange={(e) => setFormData({...formData, reason: e.target.value})}
                    rows={4}
                    required
                  />
                </div>

                <div className="flex gap-4">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                  >
                    {loading ? 'Submitting...' : 'Submit Application'}
                  </Button>
                  <Button type="button" variant="outline" className="flex-1">
                    Save as Draft
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Leave Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {selectedLeaveType && (
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900">{selectedLeaveType.label}</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Available: {selectedLeaveType.balance} days
                    </p>
                  </div>
                )}
                
                {calculateDays() > 0 && (
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900">Duration</h4>
                    <p className="text-sm text-green-700 mt-1">
                      {calculateDays()} day{calculateDays() !== 1 ? 's' : ''}
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">Your Leave Balance</h4>
                  {leaveTypes.map((type) => (
                    <div key={type.value} className="flex justify-between text-sm">
                      <span className="text-gray-600">{type.label}</span>
                      <span className="font-medium">{type.balance} days</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Guidelines
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Submit leave requests at least 3 days in advance</li>
                <li>• Emergency leave can be applied retrospectively</li>
                <li>• Medical certificate required for sick leave {'>'}  3 days</li>
                <li>• Annual leave must be approved by your supervisor</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
