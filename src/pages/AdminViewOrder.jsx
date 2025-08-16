import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { UniformOrder } from "@/api/entities";
import { User } from "@/api/entities";
import { AppSettings } from "@/api/entities";
import { createPageUrl } from "@/utils";
import StaffReceiptPreview from "@/components/receipts/StaffReceiptPreview";
import ClinicQuotePreview from "@/components/quotes/ClinicQuotePreview";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, CheckCircle, XCircle, Truck, Package } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { generatePDF } from "@/api/functions";

export default function AdminViewOrder() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadOrderAndCheckAccess();
  }, [location.search]);

  const loadOrderAndCheckAccess = async () => {
    setIsLoading(true);
    try {
      // Check user access first
      const userData = await User.me();
      setCurrentUser(userData);
      
      if (!['admin', 'wearably_creator'].includes(userData.user_role || userData.role)) {
        navigate(createPageUrl("StaffDashboard"), { replace: true });
        return;
      }

      // Get order ID from URL
      const queryParams = new URLSearchParams(location.search);
      const orderId = queryParams.get("orderId");
      
      if (!orderId) {
        navigate(createPageUrl("AdminOrders"), { replace: true });
        return;
      }

      const orderData = await UniformOrder.get(orderId);
      if (!orderData) {
        navigate(createPageUrl("AdminOrders"), { replace: true });
        return;
      }
      
      setOrder(orderData);
    } catch (error) {
      console.error("Error loading order:", error);
      navigate(createPageUrl("AdminOrders"), { replace: true });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!order || !currentUser) return;
    
    try {
      await UniformOrder.update(order.id, {
        status: newStatus,
        approved_by: currentUser.email,
        approved_date: new Date().toISOString().split('T')[0]
      });
      
      // Update local state
      setOrder(prev => ({
        ...prev,
        status: newStatus,
        approved_by: currentUser.email,
        approved_date: new Date().toISOString().split('T')[0]
      }));
      
      toast({
        title: "Status Updated",
        description: `Order status changed to ${newStatus}`
      });
    } catch (error) {
      console.error("Error updating order status:", error);
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not update order status."
      });
    }
  };

  const handleSavePDF = async () => {
    if (!order) return;
    
    setIsGeneratingPDF(true);
    try {
      const { data } = await generatePDF({ orderId: order.id });
      
      const blob = new Blob([data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${order.order_type === 'clinic' ? 'invoice' : 'receipt'}-${order.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      
      toast({
        title: "PDF Downloaded",
        description: `Your ${order.order_type === 'clinic' ? 'invoice' : 'receipt'} has been saved as a PDF.`
      });
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "Could not generate PDF. Please try again."
      });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
        <p>Order not found.</p>
        <Button onClick={() => navigate(createPageUrl("AdminOrders"))} className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Orders
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Navigation and Actions */}
        <div className="flex justify-between items-center">
          <Button 
            variant="outline"
            onClick={() => navigate(createPageUrl("AdminOrders"))}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to All Orders
          </Button>
          
          <div className="flex items-center gap-3">
            {/* Status Update Buttons */}
            {order.status === 'pending' && (
              <>
                <Button
                  onClick={() => handleStatusUpdate('approved')}
                  className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Approve Order
                </Button>
                <Button
                  onClick={() => handleStatusUpdate('rejected')}
                  variant="destructive"
                  className="flex items-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Reject Order
                </Button>
              </>
            )}
            
            {order.status === 'approved' && (
              <Button
                onClick={() => handleStatusUpdate('shipped')}
                className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
              >
                <Truck className="w-4 h-4" />
                Mark as Shipped
              </Button>
            )}
            
            {order.status === 'shipped' && (
              <Button
                onClick={() => handleStatusUpdate('delivered')}
                className="bg-purple-600 hover:bg-purple-700 flex items-center gap-2"
              >
                <Package className="w-4 h-4" />
                Mark as Delivered
              </Button>
            )}
            
            {/* PDF Download Button */}
            <Button
              onClick={handleSavePDF}
              disabled={isGeneratingPDF}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {isGeneratingPDF ? 'Generating PDF...' : 'Save as PDF'}
            </Button>
          </div>
        </div>

        {/* Order Preview */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {order.order_type === 'clinic' ? (
            <ClinicQuotePreview order={order} />
          ) : (
            <StaffReceiptPreview order={order} />
          )}
        </div>
      </div>
    </div>
  );
}