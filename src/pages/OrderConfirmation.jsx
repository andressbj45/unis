import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { UniformOrder } from "@/api/entities";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { CheckCircle, Package, Home, Eye } from "lucide-react";
import { format } from "date-fns";

export default function OrderConfirmation() {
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
      navigate(createPageUrl("StaffDashboard"), { replace: true });
    }
  }, [location.search, navigate]);

  const fetchOrder = async (orderId) => {
    setIsLoading(true);
    try {
      const fetchedOrder = await UniformOrder.get(orderId);
      if (fetchedOrder) {
        setOrder(fetchedOrder);
      } else {
        navigate(createPageUrl("StaffDashboard"), { replace: true });
      }
    } catch (error) {
      console.error("Error fetching order:", error);
      navigate(createPageUrl("StaffDashboard"), { replace: true });
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewReceipt = () => {
    navigate(createPageUrl(`OrderReceipt?orderId=${order.id}`));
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
        <p className="mb-6">The order you are looking for could not be found.</p>
        <Button onClick={() => navigate(createPageUrl("StaffDashboard"))}>
          <Home className="w-4 h-4 mr-2" /> Go to Dashboard
        </Button>
      </div>
    );
  }

  // Only show details for individual orders, not clinic orders
  const showOrderDetails = order.order_type === 'individual';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6 flex flex-col items-center justify-center">
      <div className="max-w-xl w-full bg-white rounded-xl shadow-lg p-8 space-y-6 text-center">
        <CheckCircle className="w-20 h-20 text-green-500 mx-auto" style={{ animation: 'bounce-in 0.5s ease-out' }} />
        <h1 className="text-4xl font-extrabold text-gray-800">Order Confirmed!</h1>
        <p className="text-gray-600 text-lg">Thank you for your order. We've received it and will process it shortly.</p>
        
        {showOrderDetails && (
          <div className="bg-blue-50 p-6 rounded-lg text-blue-800 text-left">
            <p className="font-semibold text-lg mb-4">Order Details:</p>
            <div className="space-y-3">
              <div className="flex justify-between py-1 border-b border-blue-100">
                <span className="font-medium">Order ID:</span>
                <span className="font-mono text-sm">{order.id}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-blue-100">
                <span className="font-medium">Order Date:</span>
                <span>{format(new Date(order.created_date), 'PPP')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-blue-100">
                <span className="font-medium">Payment Method:</span>
                <span className="capitalize">{order.payment_method?.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="font-medium">Total Amount:</span>
                <span className="font-bold text-lg">${(order.total_amount || 0).toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-4 justify-center">
          <Button 
            onClick={handleViewReceipt}
            className="bg-blue-600 hover:bg-blue-700 flex-1 py-3 text-lg"
          >
            <Eye className="w-5 h-5 mr-2" /> View Receipt
          </Button>
          <Button 
            onClick={() => navigate(createPageUrl("MyOrders"))}
            variant="outline"
            className="flex-1 py-3 text-lg"
          >
            <Package className="w-5 h-5 mr-2" /> My Orders
          </Button>
        </div>
        
        <Button 
          onClick={() => navigate(createPageUrl("StaffDashboard"))}
          variant="ghost"
          className="w-full mt-4"
        >
          <Home className="w-5 h-5 mr-2" /> Back to Dashboard
        </Button>
      </div>
      <style>{`
        @keyframes bounce-in {
          0% { transform: scale(0.5); opacity: 0; }
          70% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-bounce-in {
          animation: bounce-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}