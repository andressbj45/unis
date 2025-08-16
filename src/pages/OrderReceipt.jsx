import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { UniformOrder } from "@/api/entities";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Download } from "lucide-react";
import { generateReceiptPDF } from "@/api/functions";
import { useToast } from "@/components/ui/use-toast";

export default function OrderReceipt() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const orderId = queryParams.get("orderId");
    
    if (orderId) {
      loadOrder(orderId);
    } else {
      navigate(createPageUrl("MyOrders"), { replace: true });
    }
  }, [location.search, navigate]);

  const loadOrder = async (orderId) => {
    try {
      const orderData = await UniformOrder.get(orderId);
      setOrder(orderData);
    } catch (error) {
      console.error("Error loading order:", error);
      navigate(createPageUrl("MyOrders"), { replace: true });
    }
    setIsLoading(false);
  };
  
  const handleSavePDF = async () => {
    if (!order) return;
    
    setIsGeneratingPDF(true);
    try {
      const { data } = await generateReceiptPDF({ orderId: order.id });
      
      // Create a blob from the PDF data and trigger download
      const blob = new Blob([data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${order.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      
      toast({ 
        title: "PDF Downloaded", 
        description: "Your receipt has been saved as a PDF." 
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
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p>Order not found.</p>
      </div>
    );
  }

  // Consolidate items logic
  const consolidateItems = (items) => {
    const consolidated = {};
    (items || []).forEach(item => {
      const key = `${item.name}-${item.size}-${item.embroidery_name || ''}`;
      if (!consolidated[key]) {
        consolidated[key] = { ...item, quantity: 0 };
      }
      consolidated[key].quantity += item.quantity;
    });
    return Object.values(consolidated);
  };

  const consolidatedItems = consolidateItems(order.items);
  const subtotal = (order.items || []).reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
  const discountAmount = subtotal - order.total_amount;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: '2-digit',
      day: '2-digit', 
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Navigation and Actions */}
        <div className="flex justify-between items-center mb-6 print:hidden">
          <button 
            onClick={() => navigate(createPageUrl("MyOrders"))}
            className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Orders
          </button>
          <button 
            onClick={handleSavePDF}
            disabled={isGeneratingPDF}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            <Download className="w-4 h-4 mr-2" />
            {isGeneratingPDF ? 'Generating PDF...' : 'Save as PDF'}
          </button>
        </div>

        {/* Receipt - Letter size with margins */}
        <div className="w-full max-w-[8.5in] mx-auto min-h-[11in] bg-white p-12 shadow-lg">
          {/* Header Section */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <div className="flex items-center gap-2 mb-6 text-blue-700">
                <span className="text-lg font-semibold">★ Stella Martina Uniforms</span>
              </div>
              <h1 className="text-2xl font-semibold text-black mb-1">Receipt</h1>
            </div>
            <div className="text-right text-sm text-gray-600">
              <div className="mb-2">Professional Corporate Uniform Solutions</div>
              <p>1234 Business Ave<br/>Corporate City, ST 12345</p>
            </div>
          </div>

          {/* Billing Grid */}
          <div className="grid grid-cols-4 gap-8 mb-6 pb-5 border-b border-black">
            <div>
              <h3 className="text-xs text-gray-600 font-normal mb-2 tracking-wide uppercase">Bill To</h3>
              <p className="text-sm font-semibold text-black mb-1">{order.employee_name}</p>
              <p className="text-sm text-black">{order.employee_email}</p>
            </div>
            <div>
              <h3 className="text-xs text-gray-600 font-normal mb-2 tracking-wide uppercase">Receipt #</h3>
              <p className="text-sm font-semibold text-black">{order.id}</p>
            </div>
            <div>
              <h3 className="text-xs text-gray-600 font-normal mb-2 tracking-wide uppercase">Date</h3>
              <p className="text-sm text-black">{formatDate(order.created_date)}</p>
            </div>
            <div>
              <h3 className="text-xs text-gray-600 font-normal mb-2 tracking-wide uppercase">Amount Due</h3>
              <p className="text-lg font-semibold text-black">${order.total_amount.toFixed(2)}</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-6">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-300">
                  <th className="py-2 text-left text-xs font-normal text-gray-600 tracking-wide uppercase">Description</th>
                  <th className="py-2 text-center text-xs font-normal text-gray-600 tracking-wide uppercase">Qty</th>
                  <th className="py-2 text-right text-xs font-normal text-gray-600 tracking-wide uppercase">Rate</th>
                  <th className="py-2 text-right text-xs font-normal text-gray-600 tracking-wide uppercase">Amount</th>
                </tr>
              </thead>
              <tbody>
                {consolidatedItems.map((item, index) => (
                  <tr key={index}>
                    <td className="py-3 text-sm text-black">
                      <div>{item.name}</div>
                      <div className="text-xs text-gray-600">Size: {item.size}</div>
                      {item.embroidery_name && (
                        <div className="text-xs text-gray-600">Embroidery: {item.embroidery_name}</div>
                      )}
                    </td>
                    <td className="py-3 text-center text-sm text-black">{item.quantity}</td>
                    <td className="py-3 text-right text-sm text-black">${item.unit_price.toFixed(2)}</td>
                    <td className="py-3 text-right text-sm text-black">${(item.unit_price * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals Section */}
          <div className="flex justify-end mb-8">
            <div className="w-64">
              <div className="grid grid-cols-2 gap-8 py-1 text-sm border-t border-gray-300 pt-3">
                <div className="text-right">Subtotal:</div>
                <div className="text-right min-w-20">${subtotal.toFixed(2)}</div>
              </div>
              {discountAmount > 0 && (
                <div className="grid grid-cols-2 gap-8 py-1 text-sm">
                  <div className="text-right">Discount:</div>
                  <div className="text-right min-w-20">-${discountAmount.toFixed(2)}</div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-8 py-2 text-sm font-semibold border-t-2 border-black pt-2 mt-2">
                <div className="text-right">Total:</div>
                <div className="text-right min-w-20">${order.total_amount.toFixed(2)}</div>
              </div>
            </div>
          </div>
          
          {/* Footer */}
          <div className="mt-8">
            <h3 className="text-xs text-gray-600 font-normal mb-2 tracking-wide uppercase">Notes</h3>
            <p className="text-sm text-black">Thank you for choosing Stella Martina Uniforms!</p>
          </div>
        </div>
      </div>
    </div>
  );
}