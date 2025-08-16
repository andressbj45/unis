import React, { useState, useEffect } from "react";
import { AppSettings } from "@/api/entities";
import { User } from "@/api/entities";
import { UploadFile } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { 
  Settings,
  Upload,
  Save,
  Palette,
  Phone,
  Mail,
  MapPin,
  Image as ImageIcon
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Profile() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState({
    support_email: '',
    support_phone: '',
    support_address_line1: '',
    support_address_line2: '',
    support_city: '',
    support_state: '',
    support_zip: '',
    primary_logo_url: '',
    invoice_logo_url: '',
    primary_color: '#0ea5e9',
    secondary_color: '#3b82f6'
  });

  useEffect(() => {
    checkAccess();
  }, []);

  const checkAccess = async () => {
    try {
      const user = await User.me();
      if (user.user_role !== 'wearably_creator') {
        navigate(createPageUrl("StaffDashboard"), { replace: true });
        return;
      }
      await loadSettings();
    } catch (error) {
      console.error("Access check failed:", error);
      navigate(createPageUrl("StaffDashboard"), { replace: true });
    }
  };

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const settingsData = await AppSettings.list();
      const settingsMap = {};
      
      settingsData.forEach(setting => {
        settingsMap[setting.setting_name] = setting.setting_value;
      });

      setSettings(prev => ({
        ...prev,
        ...settingsMap
      }));
    } catch (error) {
      console.error("Error loading settings:", error);
    }
    setIsLoading(false);
  };

  const handleFileUpload = async (file, type) => {
    try {
      const { file_url } = await UploadFile({ file });
      setSettings(prev => ({
        ...prev,
        [type]: file_url
      }));
      toast({ title: "File uploaded successfully!" });
    } catch (error) {
      console.error("Error uploading file:", error);
      toast({ variant: "destructive", title: "Error uploading file" });
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Update or create each setting
      const settingsToUpdate = Object.entries(settings);
      
      for (const [settingName, settingValue] of settingsToUpdate) {
        if (settingValue) {
          // Check if setting exists
          const existingSetting = await AppSettings.filter({ setting_name: settingName });
          
          if (existingSetting.length > 0) {
            await AppSettings.update(existingSetting[0].id, { setting_value: settingValue });
          } else {
            await AppSettings.create({ setting_name: settingName, setting_value: settingValue });
          }
        }
      }
      
      toast({ title: "Settings saved successfully!" });
    } catch (error) {
      console.error("Error saving settings:", error);
      toast({ variant: "destructive", title: "Error saving settings" });
    }
    setIsSaving(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center justify-center gap-3">
            <Settings className="w-8 h-8 text-red-600" />
            Wearably Creator Profile
          </h1>
          <p className="text-gray-600 mt-2">Customize branding, colors, and support information</p>
        </div>

        {/* Logo Settings */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-red-600" />
              Logo Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="primary-logo">Primary Logo (Sidebar/Header)</Label>
                <div className="mt-2 space-y-3">
                  {settings.primary_logo_url && (
                    <img src={settings.primary_logo_url} alt="Primary Logo" className="w-32 h-32 object-contain border rounded" />
                  )}
                  <Input
                    id="primary-logo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file, 'primary_logo_url');
                    }}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="invoice-logo">Invoice/Document Logo</Label>
                <div className="mt-2 space-y-3">
                  {settings.invoice_logo_url && (
                    <img src={settings.invoice_logo_url} alt="Invoice Logo" className="w-32 h-32 object-contain border rounded" />
                  )}
                  <Input
                    id="invoice-logo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file, 'invoice_logo_url');
                    }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Color Settings */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-red-600" />
              Color Scheme
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="primary-color">Primary Color</Label>
                <div className="flex items-center gap-3 mt-2">
                  <Input
                    id="primary-color"
                    type="color"
                    value={settings.primary_color}
                    onChange={(e) => setSettings(prev => ({ ...prev, primary_color: e.target.value }))}
                    className="w-16 h-12"
                  />
                  <Input
                    type="text"
                    value={settings.primary_color}
                    onChange={(e) => setSettings(prev => ({ ...prev, primary_color: e.target.value }))}
                    placeholder="#0ea5e9"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="secondary-color">Secondary Color</Label>
                <div className="flex items-center gap-3 mt-2">
                  <Input
                    id="secondary-color"
                    type="color"
                    value={settings.secondary_color}
                    onChange={(e) => setSettings(prev => ({ ...prev, secondary_color: e.target.value }))}
                    className="w-16 h-12"
                  />
                  <Input
                    type="text"
                    value={settings.secondary_color}
                    onChange={(e) => setSettings(prev => ({ ...prev, secondary_color: e.target.value }))}
                    placeholder="#3b82f6"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Support Settings */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-red-600" />
              Support Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="support-email">Support Email</Label>
                <Input
                  id="support-email"
                  type="email"
                  value={settings.support_email}
                  onChange={(e) => setSettings(prev => ({ ...prev, support_email: e.target.value }))}
                  placeholder="support@company.com"
                />
              </div>

              <div>
                <Label htmlFor="support-phone">Support Phone</Label>
                <Input
                  id="support-phone"
                  type="tel"
                  value={settings.support_phone}
                  onChange={(e) => setSettings(prev => ({ ...prev, support_phone: e.target.value }))}
                  placeholder="(555) 123-4567"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="support-address1">Address Line 1</Label>
              <Input
                id="support-address1"
                value={settings.support_address_line1}
                onChange={(e) => setSettings(prev => ({ ...prev, support_address_line1: e.target.value }))}
                placeholder="1234 Business Ave"
              />
            </div>

            <div>
              <Label htmlFor="support-address2">Address Line 2</Label>
              <Input
                id="support-address2"
                value={settings.support_address_line2}
                onChange={(e) => setSettings(prev => ({ ...prev, support_address_line2: e.target.value }))}
                placeholder="Suite 100"
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="support-city">City</Label>
                <Input
                  id="support-city"
                  value={settings.support_city}
                  onChange={(e) => setSettings(prev => ({ ...prev, support_city: e.target.value }))}
                  placeholder="Business City"
                />
              </div>

              <div>
                <Label htmlFor="support-state">State</Label>
                <Input
                  id="support-state"
                  value={settings.support_state}
                  onChange={(e) => setSettings(prev => ({ ...prev, support_state: e.target.value }))}
                  placeholder="ST"
                />
              </div>

              <div>
                <Label htmlFor="support-zip">ZIP Code</Label>
                <Input
                  id="support-zip"
                  value={settings.support_zip}
                  onChange={(e) => setSettings(prev => ({ ...prev, support_zip: e.target.value }))}
                  placeholder="12345"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-center">
          <Button 
            onClick={handleSave} 
            disabled={isSaving}
            className="bg-red-600 hover:bg-red-700 px-8 py-3"
          >
            {isSaving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}