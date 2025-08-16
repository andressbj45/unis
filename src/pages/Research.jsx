
import React, { useState, useEffect } from "react";
import { AppSettings } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { FlaskConical, Settings, Save, Percent, Mail } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

const invoiceTemplates = [
  { id: 1, name: "Classic Blue", color: "blue", preview: "Modern corporate style with blue accents" },
  { id: 2, name: "Professional Gray", color: "gray", preview: "Clean minimalist design in grayscale" },
  { id: 3, name: "Executive Red", color: "red", preview: "Bold executive template with red highlights" },
  { id: 4, name: "Healthcare Green", color: "green", preview: "Medical-focused design with green theme" },
  { id: 5, name: "Tech Purple", color: "purple", preview: "Modern tech-inspired purple layout" },
  { id: 6, name: "Elegant Black", color: "black", preview: "Sophisticated black and white design" }
];

const receiptTemplates = [
  { id: 1, name: "Compact Blue", color: "blue", preview: "Space-efficient receipt with blue branding" },
  { id: 2, name: "Simple Gray", color: "gray", preview: "Clean receipt design in neutral tones" },
  { id: 3, name: "Bold Red", color: "red", preview: "Eye-catching receipt with red accents" },
  { id: 4, name: "Fresh Green", color: "green", preview: "Eco-friendly green receipt template" },
  { id: 5, name: "Modern Purple", color: "purple", preview: "Contemporary purple receipt design" },
  { id: 6, name: "Classic Black", color: "black", preview: "Timeless black and white receipt" }
];

export default function Research() {
  const [clinicDiscount, setClinicDiscount] = useState(0);
  const [discountIncludes, setDiscountIncludes] = useState('');
  const [discountExcludes, setDiscountExcludes] = useState('');
  const [triggerEmailSender, setTriggerEmailSender] = useState('');
  const [triggerEmailSubject, setTriggerEmailSubject] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const settingsData = await AppSettings.list();
      const settingsMap = {};
      settingsData.forEach(s => {
        settingsMap[s.setting_name] = s.setting_value;
      });
      
      setClinicDiscount(parseFloat(settingsMap['clinic_discount_percentage']) || 0);
      setDiscountIncludes(settingsMap['clinic_discount_includes'] || '');
      setDiscountExcludes(settingsMap['clinic_discount_excludes'] || '');
      setTriggerEmailSender(settingsMap['trigger_email_sender'] || '');
      setTriggerEmailSubject(settingsMap['trigger_email_subject'] || '');

    } catch (error) {
      console.error("Error loading settings:", error);
    }
    setIsLoading(false);
  };

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      const settingsToSave = {
        'clinic_discount_percentage': clinicDiscount.toString(),
        'clinic_discount_includes': discountIncludes,
        'clinic_discount_excludes': discountExcludes,
        'trigger_email_sender': triggerEmailSender,
        'trigger_email_subject': triggerEmailSubject
      };
      
      for (const [name, value] of Object.entries(settingsToSave)) {
        let record = await AppSettings.filter({ setting_name: name });
        if (record.length > 0) {
          await AppSettings.update(record[0].id, { setting_value: value });
        } else {
          await AppSettings.create({ setting_name: name, setting_value: value });
        }
      }
      
      alert('Settings saved successfully!');
    } catch (error) {
      console.error("Error saving settings:", error);
      alert('Error saving settings. Please try again.');
    }
    setIsSaving(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <FlaskConical className="w-8 h-8 text-red-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Research & Templates</h1>
            <p className="text-gray-600 mt-2">Manage clinic settings and document templates</p>
          </div>
        </div>

        {/* Clinic Discount Settings */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800 flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Clinic Order Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <Label htmlFor="clinic-discount">Clinic Discount Percentage</Label>
                <div className="flex items-center gap-2 mt-1">
                  <Input
                    id="clinic-discount"
                    type="number"
                    min="0"
                    max="100"
                    value={clinicDiscount}
                    onChange={(e) => setClinicDiscount(parseFloat(e.target.value) || 0)}
                    className="flex-1"
                    disabled={isLoading}
                  />
                  <Percent className="w-4 h-4 text-gray-500" />
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Discount applied to uniform base prices for clinic orders
                </p>
              </div>
              
              <div className="flex items-end">
                <Button 
                  onClick={saveSettings}
                  disabled={isSaving}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {isSaving ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Saving...
                    </div>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Settings
                    </>
                  )}
                </Button>
              </div>
              
              <div className="flex items-center gap-2">
                <Badge className="bg-red-100 text-red-800">Current: {clinicDiscount}%</Badge>
                <span className="text-sm text-gray-500">off base uniform prices</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="discount-includes">Discount Includes</Label>
                <Textarea
                  id="discount-includes"
                  value={discountIncludes}
                  onChange={(e) => setDiscountIncludes(e.target.value)}
                  placeholder="e.g., All scrub tops and pants"
                  rows={3}
                  className="mt-1"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Describe what the clinic discount generally applies to.
                </p>
              </div>
              <div>
                <Label htmlFor="discount-excludes">Discount Excludes</Label>
                <Textarea
                  id="discount-excludes"
                  value={discountExcludes}
                  onChange={(e) => setDiscountExcludes(e.target.value)}
                  placeholder="e.g., Embroidery, accessories, and jackets"
                  rows={3}
                  className="mt-1"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Describe what the clinic discount does NOT apply to.
                </p>
              </div>
            </div>

            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <h4 className="font-semibold text-red-800 mb-2">Important Notes:</h4>
              <ul className="text-sm text-red-700 space-y-1">
                <li>• This discount applies only to the base price of uniforms in clinic orders</li>
                <li>• Embroidery costs are NOT discounted and remain at full price</li>
                <li>• Changes take effect immediately for new clinic orders</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Email Automation Settings */}
        <Card className="shadow-lg border-none">
            <CardHeader>
                <CardTitle className="text-xl text-gray-800 flex items-center gap-2">
                    <Mail className="w-5 h-5" />
                    Email Automation Settings
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <Label htmlFor="trigger-email-sender">Trigger Sender Email</Label>
                    <Input
                        id="trigger-email-sender"
                        type="email"
                        value={triggerEmailSender}
                        onChange={(e) => setTriggerEmailSender(e.target.value)}
                        placeholder="e.g., authorized-sender@example.com"
                        disabled={isLoading}
                    />
                    <p className="text-sm text-gray-500 mt-1">
                        The specific email address that is allowed to trigger the voucher generation.
                    </p>
                </div>
                <div>
                    <Label htmlFor="trigger-email-subject">Trigger Subject Line</Label>
                    <Input
                        id="trigger-email-subject"
                        type="text"
                        value={triggerEmailSubject}
                        onChange={(e) => setTriggerEmailSubject(e.target.value)}
                        placeholder="e.g., GENERATE NEW VOUCHER"
                        disabled={isLoading}
                    />
                    <p className="text-sm text-gray-500 mt-1">
                        The exact subject line the incoming email must have to trigger the automation.
                    </p>
                </div>
                 <div className="flex items-end">
                    <Button 
                        onClick={saveSettings}
                        disabled={isSaving}
                        className="bg-red-600 hover:bg-red-700"
                    >
                        {isSaving ? 'Saving...' : 'Save All Settings'}
                    </Button>
                </div>
            </CardContent>
        </Card>

        {/* Invoice Templates */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800">Invoice Templates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {invoiceTemplates.map((template) => (
                <div
                  key={template.id}
                  className="border rounded-xl p-6 hover:shadow-lg transition-shadow cursor-pointer"
                >
                  <div className={`w-full h-32 bg-${template.color}-100 rounded-lg mb-4 flex items-center justify-center`}>
                    <div className={`text-${template.color}-600 font-bold text-lg`}>
                      Invoice #{template.id}
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">{template.name}</h3>
                  <p className="text-sm text-gray-600 mb-4">{template.preview}</p>
                  <Button variant="outline" size="sm" className="w-full">
                    Preview Template
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Receipt Templates */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800">Receipt Templates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {receiptTemplates.map((template) => (
                <div
                  key={template.id}
                  className="border rounded-xl p-6 hover:shadow-lg transition-shadow cursor-pointer"
                >
                  <div className={`w-full h-24 bg-${template.color}-100 rounded-lg mb-4 flex items-center justify-center`}>
                    <div className={`text-${template.color}-600 font-bold`}>
                      Receipt #{template.id}
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">{template.name}</h3>
                  <p className="text-sm text-gray-600 mb-4">{template.preview}</p>
                  <Button variant="outline" size="sm" className="w-full">
                    Preview Template
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
