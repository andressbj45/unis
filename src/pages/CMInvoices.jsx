import React, { useState, useEffect } from "react";
import { UniformOrder } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  FileText, 
  Download, 
  Calendar,
  DollarSign,
  Package
} from "lucide-react";
import { format } from "date-fns";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
  approved: "bg-green-100 text-green-800 border-green-300",
  rejected: "bg-red-100 text-red-800 border-red-300",
  shipped: "bg-blue-100 text-blue-800 border-blue-300",
  delivered: "bg-purple-100 text-purple-800 border-purple-300"
};

export default function CMInvoices() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      // Get all orders created by this CM that are approved or completed
      const ordersData = await UniformOrder.filter({ 
        created_by: user.email 
      }, '-created_date');
      
      // Filter for orders that would generate invoices
      const invoiceOrders = ordersData.filter(order => 
        ['approved', 'shipped', 'delivered'].includes(order.status)
      );
      
      setOrders(invoiceOrders);
    } catch (error) {
      console.error("Error loading invoices:", error);
    }
    setIsLoading(false);
  };

  const downloadInvoice = (order) => {
    // Create a simple invoice PDF content
    const invoiceContent = `
      <html>
        <head>
          <title>Invoice - Order ${order.id}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #0369a1; padding-bottom: 20px; }
            .logo { font-size: 24px; font-weight: bold; color: #0369a1; }
            .invoice-info { margin-bottom: 30px; }
            .billing-info { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
            .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            .items-table th, .items-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            .items-table th { background-color: #f5f5f5; }
            .total { text-align: right; font-size: 18px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">Stella Martina Uniforms</div>
            <p>Corporate Uniform Solutions</p>
          </div>
          
          <div class="invoice-info">
            <h2>Invoice #${order.id}</h2>
            <p><strong>Date:</strong> ${format(new Date(order.created_date), 'PPP')}</p>
            <p><strong>Status:</strong> ${order.status}</p>
          </div>

          <div class="billing-info">
            <div>
              <h3>Bill To:</h3>
              <p><strong>${order.employee_name}</strong></p>
              <p>${order.employee_email}</p>
              <p>Type: ${order.department || 'Not specified'}</p>
            </div>
            <div>
              <h3>Order Details:</h3>
              <p><strong>Order Type:</strong> ${order.order_type}</p>
              <p><strong>Payment Method:</strong> ${order.payment_method?.replace('_', ' ')}</p>
              ${order.clinic_name ? `<p><strong>Clinic:</strong> ${order.clinic_name}</p>` : ''}
            </div>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Size</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items?.map(item => `
                <tr>
                  <td>${item.name || item.item_type}</td>
                  <td>${item.size || 'N/A'}</td>
                  <td>${item.quantity || 1}</td>
                  <td>$${(item.unit_price || 0).toFixed(2)}</td>
                  <td>$${((item.unit_price || 0) * (item.quantity || 1)).toFixed(2)}</td>
                </tr>
              `).join('') || '<tr><td colspan="5">No items found</td></tr>'}
            </tbody>
          </table>

          <div class="total">
            <p>Total Amount: $${order.total_amount?.toFixed(2) || '0.00'}</p>
          </div>
        </body>
      </html>
    `;
    
    // Open in new window for printing/saving
    const printWindow = window.open('', '_blank');
    printWindow.document.write(invoiceContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const totalInvoiceAmount = orders.reduce((sum, order) => sum + (order.total_amount || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Invoices</h1>
          <p className="text-gray-600 mt-2">View and download invoices for completed orders</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="shadow-lg border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Invoices</p>
                  <p className="text-2xl font-bold text-gray-800">{orders.length}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Amount</p>
                  <p className="text-2xl font-bold text-gray-800">${totalInvoiceAmount.toFixed(2)}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">This Month</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {orders.filter(order => {
                      const orderDate = new Date(order.created_date);
                      const currentDate = new Date();
                      return orderDate.getMonth() === currentDate.getMonth() && 
                             orderDate.getFullYear() === currentDate.getFullYear();
                    }).length}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Calendar className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Invoices Table */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800">Invoice History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold">Invoice #</TableHead>
                    <TableHead className="font-semibold">Order Type</TableHead>
                    <TableHead className="font-semibold">Date</TableHead>
                    <TableHead className="font-semibold">Items</TableHead>
                    <TableHead className="font-semibold">Amount</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12">
                        <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                        <p className="text-gray-500">No invoices found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    orders.map((order) => (
                      <TableRow key={order.id} className="hover:bg-gray-50 transition-colors">
                        <TableCell>
                          <span className="font-mono text-sm">#{order.id}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {order.order_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-600">
                          {format(new Date(order.created_date), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Package className="w-4 h-4 text-gray-400" />
                            <span>{order.items?.length || 0} items</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold text-gray-900">
                            ${order.total_amount?.toFixed(2)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${statusColors[order.status]} border capitalize`}>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => downloadInvoice(order)}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}