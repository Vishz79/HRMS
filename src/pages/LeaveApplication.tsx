import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Clock, FileText } from 'lucide-react';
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

    setTimeout(() => {
      setLoading(false);
      toast({
        title: "Leave Application Submitted",
        description: "Your leave request has been submitted for approval.",
      });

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
    <div
      className="min-h-screen p-8 space-y-6"
      style={{
        backgroundImage: `url('https://www.transparenttextures.com/patterns/cubes.png'), linear-gradient(135deg, #E6F0FF 0%, #B3D1FF 100%)`,
        backgroundSize: "cover",
        backgroundBlendMode: "overlay",
      }}
    >
      {/* Header */}
      <div>
        <h1 className="text-4xl font-extrabold text-blue-900 mb-3 drop-shadow">Apply for Leave</h1>
        <p className="mb-8 text-lg text-blue-800">Submit your leave application for approval</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Section */}
        <div className="lg:col-span-2">
          <Card className="shadow-lg rounded-lg border border-blue-100">
            <CardHeader className="bg-blue-50 rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-blue-800 font-semibold">
                <FileText className="h-5 w-5" />
                Leave Application Form
              </CardTitle>
              <CardDescription>Fill in the details for your leave request</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Leave Type */}
                <div className="space-y-2">
                  <Label htmlFor="leaveType" className="text-blue-800">Leave Type *</Label>
                  <Select
                    value={formData.leaveType}
                    onValueChange={(value) => setFormData({ ...formData, leaveType: value })}
                  >
                    <SelectTrigger className="border-blue-300 focus:ring-blue-400">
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

                {/* Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fromDate" className="text-blue-800">From Date *</Label>
                    <Input
                      id="fromDate"
                      type="date"
                      value={formData.fromDate}
                      onChange={(e) => setFormData({ ...formData, fromDate: e.target.value })}
                      className="border-blue-300 focus:ring-blue-400"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="toDate" className="text-blue-800">To Date *</Label>
                    <Input
                      id="toDate"
                      type="date"
                      value={formData.toDate}
                      onChange={(e) => setFormData({ ...formData, toDate: e.target.value })}
                      className="border-blue-300 focus:ring-blue-400"
                      required
                    />
                  </div>
                </div>

                {/* Half Day */}
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="halfDay"
                    checked={formData.halfDay}
                    onChange={(e) => setFormData({ ...formData, halfDay: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="halfDay" className="text-blue-800">Half Day Leave</Label>
                </div>

                {/* Reason */}
                <div className="space-y-2">
                  <Label htmlFor="reason" className="text-blue-800">Reason for Leave *</Label>
                  <Textarea
                    id="reason"
                    placeholder="Please provide a reason for your leave request..."
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    rows={4}
                    className="border-blue-300 focus:ring-blue-400"
                    required
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-4">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 text-white font-semibold hover:from-blue-700 hover:via-blue-600 hover:to-blue-500 shadow-md rounded-lg transition-colors"
                  >
                    {loading ? 'Submitting...' : 'Submit Application'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 border-blue-400 text-blue-700 hover:bg-blue-50 hover:border-blue-500 shadow-md rounded-lg transition-colors"
                  >
                    Save as Draft
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Summary and Guidelines */}
        <div className="space-y-6">
          {/* Leave Summary */}
          <Card className="shadow-lg rounded-lg border border-blue-100">
            <CardHeader className="bg-blue-50 rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-blue-800 font-semibold">
                <Calendar className="h-5 w-5" />
                Leave Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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
            </CardContent>
          </Card>

          {/* Guidelines */}
          <Card className="shadow-lg rounded-lg border border-blue-100">
            <CardHeader className="bg-blue-50 rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-blue-800 font-semibold">
                <Clock className="h-5 w-5" />
                Guidelines
              </CardTitle>
            </CardHeader>
            <CardContent className="bg-blue-50 rounded-lg p-4">
              <ul className="text-sm text-blue-700 space-y-2">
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
