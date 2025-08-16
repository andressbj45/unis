import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { UniformOrder } from "@/api/entities";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { CheckCircle, Building, Home } from "lucide-react";
import { format } from "date-fns";

export default function ClinicOrderConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const orderId = queryParams.get("orderId");
    
    if (orderId) {
      fetchOrder(orderId);
    } else {
      setIsLoading(false);
      navigate(createPageUrl("ManagerDashboard"), { replace: true });
    }
  }, [location.search, navigate]);

  const fetchOrder = async (orderId) => {
    setIsLoading(true);
    try {
      const fetchedOrder = await UniformOrder.get(orderId);
      if (fetchedOrder) {
        setOrder(fetchedOrder);
      } else {
        navigate(createPageUrl("ManagerDashboard"), { replace: true });
      }
    } catch (error) {
      console.error("Error fetching order:", error);
      navigate(createPageUrl("ManagerDashboard"), { replace: true });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col justify-center items-center h-screen text-gray-700 bg-gray-50">
        <h1 className="text-3xl font-bold mb-4">Order Not Found</h1>
        <p className="mb-6">The clinic order you are looking for could not be found.</p>
        <Button onClick={() => navigate(createPageUrl("ManagerDashboard"))}>
          <Home className="w-4 h-4 mr-2" /> Go to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-50 p-6 flex flex-col items-center justify-center">
      <div className="max-w-xl w-full bg-white rounded-xl shadow-lg p-8 space-y-6 text-center">
        <CheckCircle className="w-20 h-20 text-green-500 mx-auto" style={{ animation: 'bounce-in 0.5s ease-out' }} />
        <h1 className="text-4xl font-extrabold text-gray-800">Clinic Order Confirmed!</h1>
        <p className="text-gray-600 text-lg">Your clinic order has been submitted and is pending approval from administration.</p>
        
        <div className="bg-sky-50 p-4 rounded-lg text-sky-800 text-left">
          <p className="font-semibold text-lg mb-2 flex items-center gap-2">
            <Building className="w-5 h-5" />
            Order Details:
          </p>
          <div className="flex justify-between py-1 border-b border-sky-100">
            <span className="font-medium">Order ID:</span>
            <span>{order.id}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-sky-100">
            <span className="font-medium">Clinic:</span>
            <span>{order.clinic_name}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-sky-100">
            <span className="font-medium">Staff Count:</span>
            <span>{order.staff_count} staff members</span>
          </div>
          <div className="flex justify-between py-1 border-b border-sky-100">
            <span className="font-medium">Order Date:</span>
            <span>{format(new Date(order.created_date), 'PPP')}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="font-medium">Status:</span>
            <span className="capitalize font-bold text-yellow-600">Pending Approval</span>
          </div>
        </div>

        <div className="flex flex-col gap-4 justify-center">
          <Button 
            onClick={() => navigate(createPageUrl("ManagerDashboard"))}
            className="bg-sky-600 hover:bg-sky-700 py-3 text-lg"
          >
            <Home className="w-5 h-5 mr-2" /> Go Back to Dashboard
          </Button>
        </div>
      </div>
      <style>{`
        @keyframes bounce-in {
          0% { transform: scale(0.5); opacity: 0; }
          70% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}