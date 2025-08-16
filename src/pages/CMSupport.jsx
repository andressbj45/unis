import React, { useState } from "react";
import { SendEmail } from "@/api/integrations";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { HelpCircle, Send, CheckCircle } from "lucide-react";

export default function CMSupport() {
  const [formData, setFormData] = useState({
    subject: '',
    category: '',
    message: '',
    priority: 'medium'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.subject || !formData.category || !formData.message) {
      alert('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await User.me();
      
      const emailBody = `
Support Request from ${user.full_name}
Email: ${user.email}
Role: ${user.user_role || user.role}
Department: ${user.type || 'Not specified'}
Priority: ${formData.priority}
Category: ${formData.category}

Message:
${formData.message}

---
This message was sent through the CM Support system.
      `;

      await SendEmail({
        to: 'admin@stellamartinauniforms.com', // Replace with actual admin email
        subject: `[CM Support] ${formData.category}: ${formData.subject}`,
        body: emailBody,
        from_name: 'Stella Martina Uniforms Support'
      });

      setIsSubmitted(true);
      setFormData({
        subject: '',
        category: '',
        message: '',
        priority: 'medium'
      });
    } catch (error) {
      console.error("Error sending support request:", error);
      alert('Error sending support request. Please try again.');
    }
    setIsSubmitting(false);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 to-gray-50 p-6">
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-lg border-none">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Support Request Sent!</h2>
              <p className="text-gray-600 mb-6">
                Your support request has been sent to the administration team. 
                You should receive a response within 24-48 hours.
              </p>
              <Button 
                onClick={() => setIsSubmitted(false)}
                className="bg-sky-600 hover:bg-sky-700"
              >
                Send Another Request
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-gray-50 p-6">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800">CM Support</h1>
          <p className="text-gray-600 mt-2">Get help with uniform orders and system issues</p>
        </div>

        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800 flex items-center gap-2">
              <HelpCircle className="w-5 h-5" />
              Contact Support
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="order_issue">Order Issue</SelectItem>
                      <SelectItem value="catalog_question">Catalog Question</SelectItem>
                      <SelectItem value="clinic_orders">Clinic Orders</SelectItem>
                      <SelectItem value="technical_issue">Technical Issue</SelectItem>
                      <SelectItem value="billing_invoice">Billing/Invoice</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select value={formData.priority} onValueChange={(value) => setFormData({...formData, priority: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="subject">Subject *</Label>
                <Input
                  id="subject"
                  placeholder="Brief description of your issue..."
                  value={formData.subject}
                  onChange={(e) => setFormData({...formData, subject: e.target.value})}
                />
              </div>

              <div>
                <Label htmlFor="message">Message *</Label>
                <Textarea
                  id="message"
                  placeholder="Please provide detailed information about your issue or question..."
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  rows={8}
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-sky-600 hover:bg-sky-700"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Sending...
                  </div>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Support Request
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-sky-50 border-sky-200">
          <CardContent className="p-6">
            <h3 className="font-semibold text-sky-800 mb-3">Common Questions</h3>
            <div className="space-y-2 text-sm text-sky-700">
              <p><strong>Order Status:</strong> Check your order status in the "My Orders" section</p>
              <p><strong>Clinic Orders:</strong> Clinic orders require admin approval before processing</p>
              <p><strong>Embroidery:</strong> Some items require embroidery names for each staff member</p>
              <p><strong>Response Time:</strong> Support requests are typically answered within 24-48 hours</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}