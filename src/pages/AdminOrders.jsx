
import React, { useState, useEffect } from "react";
import { UniformOrder } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Eye, CheckCircle, XCircle } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
  approved: "bg-green-100 text-green-800 border-green-300",
  rejected: "bg-red-100 text-red-800 border-red-300",
  shipped: "bg-blue-100 text-blue-800 border-blue-300",
  delivered: "bg-purple-100 text-purple-800 border-purple-300",
  confirmed: "bg-green-100 text-green-800 border-green-300",
};

export default function AdminOrders() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Check user role first
      const currentUser = await User.me();
      if (!['admin', 'wearably_creator'].includes(currentUser.user_role)) {
        setIsLoading(false);
        // Optionally redirect to a different page or show an access denied message
        // For now, just stop loading and don't show any orders.
        return;
      }

      const ordersData = await UniformOrder.list('-created_date', 200);
      
      setOrders(ordersData || []);
      
    } catch (error) {
      console.error("Error loading data:", error);
      setOrders([]);
      toast({ variant: "destructive", title: "Data Load Failed", description: "Could not load uniform orders." });
    }
    setIsLoading(false);
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const currentUser = await User.me();
      console.log("Updating order:", orderId, "to status:", newStatus);
      console.log("Current user:", currentUser.email);
      
      const updateData = {
        status: newStatus,
        approved_by: currentUser.email,
        approved_date: new Date().toISOString().split('T')[0]
      };
      console.log("Update data:", updateData);
      
      await UniformOrder.update(orderId, updateData);
      await loadData();
      toast({ title: "Status Updated", description: `Order status changed to ${newStatus}` });
    } catch (error) {
      console.error("Detailed error updating order status:", error);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
      toast({ 
        variant: "destructive", 
        title: "Update Failed", 
        description: `Could not update order status: ${error.message || 'Unknown error'}` 
      });
    }
  };

  const handleViewOrder = (order) => {
    // Ensure the navigation path is correctly formed
    navigate(createPageUrl(`AdminViewOrder?orderId=${order.id}`));
  };

  const handleApprove = async (orderId, e) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to approve this order?')) {
      await handleStatusUpdate(orderId, 'approved');
    }
  };

  const handleReject = async (orderId, e) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to reject this order?')) {
      await handleStatusUpdate(orderId, 'rejected');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">All Uniform Orders</h1>
          <p className="text-gray-600">Review, approve, and manage all system orders</p>
        </div>

        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle>Orders Overview ({orders.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead>Order ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan="7" className="text-center h-24">Loading orders...</TableCell>
                    </TableRow>
                  ) : orders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan="7" className="text-center h-24">No orders found.</TableCell>
                    </TableRow>
                  ) : (
                    orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs">{order.id}</TableCell>
                        <TableCell>
                          <Badge variant={order.order_type === 'clinic' ? 'destructive' : 'secondary'} className="capitalize">
                            {order.order_type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{order.employee_name}</div>
                            {order.order_type === 'clinic' && order.clinic_name && (
                              <div className="text-xs text-gray-500">{order.clinic_name}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{format(new Date(order.created_date), "MMM d, yyyy")}</TableCell>
                        <TableCell className="font-semibold">${(order.total_amount || 0).toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge className={`${statusColors[order.status]} border capitalize`}>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewOrder(order);
                              }} 
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            {order.status === 'pending' && (
                              <>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-green-600 hover:text-green-700 hover:bg-green-50" 
                                  onClick={(e) => handleApprove(order.id, e)}
                                  title="Approve Order"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50" 
                                  onClick={(e) => handleReject(order.id, e)}
                                  title="Reject Order"
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                          </div>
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
