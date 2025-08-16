import React, { useState, useEffect } from "react";
import { UniformOrder } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Archive as ArchiveIcon, 
  Search, 
  Download, 
  FileText, 
  Receipt,
  Quote,
  Filter
} from "lucide-react";
import { format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import StaffReceipt from "../components/receipts/StaffReceipt";
import AdminReceipt from "../components/receipts/AdminReceipt";
import ClinicQuote from "../components/quotes/ClinicQuote";

export default function Archive() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [orderTypeFilter, setOrderTypeFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, searchTerm, orderTypeFilter]);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const ordersData = await UniformOrder.list('-created_date');
      setOrders(ordersData);
    } catch (error) {
      console.error("Error loading orders:", error);
    }
    setIsLoading(false);
  };

  const filterOrders = () => {
    let filtered = orders;

    if (orderTypeFilter !== 'all') {
      filtered = filtered.filter(order => order.order_type === orderTypeFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(order =>
        order.employee_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.employee_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.clinic_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id?.toString().includes(searchTerm)
      );
    }

    setFilteredOrders(filtered);
  };

  const downloadOrderInvoice = (order) => {
    const invoiceContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice - Order ${order.id}</title>
          <style>
            @page { size: letter; margin: 0.5in; }
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
              color: #000; background: white; margin: 0; padding: 40px;
              font-size: 13px; line-height: 1.4;
            }
            .header-section { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; }
            .left-header h1 { font-size: 32px; font-weight: 400; margin-bottom: 6px; }
            .logo-section { display: flex; align-items: center; gap: 8px; margin-bottom: 25px; color: #0369a1; }
            .logo-text { font-size: 16px; font-weight: 600; color: #0369a1; }
            .right-header { text-align: right; font-size: 12px; color: #666; line-height: 1.5; }
            .right-header .company-name { font-size: 14px; font-weight: 600; color: #000; margin-bottom: 4px; }
            .billing-grid { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 30px; margin-bottom: 25px; padding-bottom: 20px; border-bottom: 1px solid #000; }
            .billing-block h3 { font-size: 10px; color: #666; font-weight: 400; margin-bottom: 8px; }
            .billing-block p { font-size: 12px; line-height: 1.4; color: #000; }
            .billing-block .primary { font-weight: 600; margin-bottom: 2px; }
            .amount-due { font-size: 18px !important; font-weight: 600; }
            .sample-badge { background: #0369a1; color: white; padding: 4px 12px; border-radius: 4px; font-size: 11px; font-weight: 500; display: inline-block; margin-top: 8px; }
            .items-table { width: 100%; border-collapse: collapse; }
            .items-table thead tr { border-bottom: 1px solid #ddd; }
            .items-table th { padding: 10px 0; text-align: left; font-size: 10px; font-weight: 400; color: #666; text-transform: uppercase; }
            .items-table th.text-center { text-align: center; }
            .items-table th.text-right { text-align: right; }
            .items-table td { padding: 12px 0; font-size: 12px; color: #000; }
            .items-table td.text-center { text-align: center; }
            .items-table td.text-right { text-align: right; }
            .totals-section { display: flex; justify-content: flex-end; margin-bottom: 30px; }
            .totals-box { width: 250px; }
            .total-line { display: grid; grid-template-columns: 1fr auto; gap: 30px; padding: 5px 0; font-size: 12px; }
            .total-line.grand-total { border-top: 2px solid #000; padding-top: 8px; margin-top: 8px; font-size: 14px; font-weight: 600; }
            .total-label { text-align: right; }
            .total-amount { text-align: right; min-width: 70px; }
          </style>
        </head>
        <body>
          <div class="header-section">
            <div class="left-header">
              <div class="logo-section">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L13.09 8.26L19 7L18.74 9.74L15.5 12L18.74 14.26L19 17L13.09 15.74L12 22L10.91 15.74L5 17L5.26 14.26L8.5 12L5.26 9.74L5 7L10.91 8.26L12 2Z"/>
                </svg>
                <span class="logo-text">Stella Martina Uniforms</span>
              </div>
              <h1>Invoice</h1>
            </div>
            <div class="right-header">
              <div class="company-name">Professional Corporate Uniform Solutions</div>
              <p>1234 Business Ave<br>Corporate City, ST 12345<br>Phone: (555) 123-4567<br>Email: info@stellamartina.com</p>
            </div>
          </div>

          <div class="billing-grid">
            <div class="billing-block">
              <h3>BILL TO</h3>
              <p class="primary">${order.employee_name}</p>
              <p>${order.employee_email}</p>
              <p>Dept: ${order.department || 'N/A'}</p>
            </div>
            <div class="billing-block">
              <h3>INVOICE #</h3>
              <p class="primary">${order.id}</p>
            </div>
            <div class="billing-block">
              <h3>DATE</h3>
              <p>${format(new Date(order.created_date), 'MM/dd/yyyy')}</p>
            </div>
            <div class="billing-block">
              <h3>AMOUNT DUE</h3>
              <p class="amount-due">$${order.total_amount?.toFixed(2) || '0.00'}</p>
              <div class="sample-badge">ARCHIVED</div>
            </div>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>DESCRIPTION</th>
                <th class="text-center">QTY</th>
                <th class="text-right">RATE</th>
                <th class="text-right">AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              ${order.items?.map(item => `
                <tr>
                  <td>
                    ${item.name || item.item_type}
                    ${item.size ? `<br><small>Size: ${item.size}</small>` : ''}
                    ${item.embroidery_name ? `<br><small>Embroidery: ${item.embroidery_name}</small>` : ''}
                  </td>
                  <td class="text-center">${item.quantity || 1}</td>
                  <td class="text-right">$${(item.unit_price || 0).toFixed(2)}</td>
                  <td class="text-right">$${((item.unit_price || 0) * (item.quantity || 1)).toFixed(2)}</td>
                </tr>
              `).join('') || '<tr><td colspan="4">No items found</td></tr>'}
            </tbody>
          </table>

          <div class="totals-section">
            <div class="totals-box">
              <div class="total-line grand-total">
                <div class="total-label">Total:</div>
                <div class="total-amount">$${order.total_amount?.toFixed(2) || '0.00'}</div>
              </div>
            </div>
          </div>

          <script>
            window.addEventListener('load', function() {
              setTimeout(function() { window.print(); }, 500);
            });
          </script>
        </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank', 'width=800,height=600,scrollbars=yes');
    if (printWindow) {
      printWindow.document.write(invoiceContent);
      printWindow.document.close();
    }
  };

  const stats = {
    totalOrders: orders.length,
    clinicOrders: orders.filter(o => o.order_type === 'clinic').length,
    individualOrders: orders.filter(o => o.order_type === 'individual').length,
    totalValue: orders.reduce((sum, order) => sum + (order.total_amount || 0), 0)
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <ArchiveIcon className="w-8 h-8 text-red-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Document Archive</h1>
            <p className="text-gray-600 mt-2">Access all invoices, receipts, and quotes</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="shadow-lg border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Orders</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.totalOrders}</p>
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
                  <p className="text-gray-600 text-sm">Clinic Orders</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.clinicOrders}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <Quote className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Individual Orders</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.individualOrders}</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Receipt className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Value</p>
                  <p className="text-2xl font-bold text-gray-800">${stats.totalValue.toFixed(0)}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-full">
                  <ArchiveIcon className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="shadow-lg border-none">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search by order ID, employee, or clinic..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <Select value={orderTypeFilter} onValueChange={setOrderTypeFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Orders</SelectItem>
                    <SelectItem value="individual">Individual Orders</SelectItem>
                    <SelectItem value="clinic">Clinic Orders</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Orders Archive Table */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800">
              Archived Documents ({filteredOrders.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold">Order ID</TableHead>
                    <TableHead className="font-semibold">Type</TableHead>
                    <TableHead className="font-semibold">Customer</TableHead>
                    <TableHead className="font-semibold">Date</TableHead>
                    <TableHead className="font-semibold">Amount</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="font-semibold">Documents</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order.id} className="hover:bg-gray-50 transition-colors">
                      <TableCell>
                        <div className="font-medium text-gray-800">#{order.id}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {order.order_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium text-gray-800">
                            {order.order_type === 'clinic' ? order.clinic_name : order.employee_name}
                          </div>
                          <div className="text-sm text-gray-500">{order.employee_email}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-600">
                        {format(new Date(order.created_date), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-gray-800">
                          ${order.total_amount?.toFixed(2)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className="capitalize">
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => downloadOrderInvoice(order)}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          >
                            <FileText className="w-4 h-4" />
                          </Button>
                          
                          {order.company_code_used && (
                            <>
                              <StaffReceipt order={order} />
                              <AdminReceipt order={order} />
                            </>
                          )}
                          
                          {order.order_type === 'clinic' && (
                            <ClinicQuote order={order} />
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}