import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DiscountCode } from "@/api/entities";
import { User } from "@/api/entities";
import ProfessionalVoucher from "@/components/vouchers/ProfessionalVoucher";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function AdminViewCode() {
  const navigate = useNavigate();
  const location = useLocation();
  const [code, setCode] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadCodeAndCheckAccess();
  }, [location.search]);

  const loadCodeAndCheckAccess = async () => {
    setIsLoading(true);
    try {
      // Check user access first
      const currentUser = await User.me();
      setUser(currentUser);
      
      if (!['admin', 'wearably_creator'].includes(currentUser.user_role || currentUser.role)) {
        navigate(createPageUrl("StaffDashboard"), { replace: true });
        return;
      }

      // Get code ID from URL
      const queryParams = new URLSearchParams(location.search);
      const codeId = queryParams.get("codeId");
      
      if (!codeId) {
        navigate(createPageUrl("ManageCodes"), { replace: true });
        return;
      }

      const codeData = await DiscountCode.get(codeId);
      if (!codeData) {
        navigate(createPageUrl("ManageCodes"), { replace: true });
        return;
      }
      
      setCode(codeData);
    } catch (error) {
      console.error("Error loading code:", error);
      navigate(createPageUrl("ManageCodes"), { replace: true });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!code) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
        <p>Discount code not found.</p>
        <Button onClick={() => navigate(createPageUrl("ManageCodes"))} className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Manage Codes
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Button 
            variant="outline" 
            onClick={() => navigate(createPageUrl("ManageCodes"))}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Manage Codes
          </Button>
        </div>
        
        <div className="flex justify-center">
          <ProfessionalVoucher code={code} onClose={() => {}} />
        </div>
      </div>
    </div>
  );
}