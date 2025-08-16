import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { CheckCircle, Home } from "lucide-react";

export default function DummyOrderConfirmation() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Confirmed</h1>
        <p className="text-gray-600 mb-8">
          Your order has been successfully placed and is being processed.
        </p>
        <Button
          onClick={() => navigate(createPageUrl("StaffDashboard"))}
          className="w-full bg-sky-600 hover:bg-sky-700 py-3 text-lg"
        >
          <Home className="w-5 h-5 mr-2" />
          Go Back to Dashboard
        </Button>
      </div>
    </div>
  );
}