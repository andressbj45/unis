
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { CheckCircle, XCircle, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
  approved: "bg-green-100 text-green-800 border-green-300",
  rejected: "bg-red-100 text-red-800 border-red-300",
  shipped: "bg-blue-100 text-blue-800 border-blue-300", 
  delivered: "bg-purple-100 text-purple-800 border-purple-300"
};

export default function OrdersTable({ orders, isLoading, onStatusUpdate }) {
  const navigate = useNavigate();

  const handleApprove = async (orderId, e) => {
    e.stopPropagation();
    e.preventDefault(); // Added preventDefault
    if (confirm('Are you sure you want to approve this order?')) {
      try {
        await onStatusUpdate(orderId, 'approved');
      } catch (error) {
        console.error("Error in handleApprove:", error); // Added try...catch
      }
    }
  };

  const handleReject = async (orderId, e) => {
    e.stopPropagation();
    e.preventDefault(); // Added preventDefault
    if (confirm('Are you sure you want to reject this order?')) {
      try {
        await onStatusUpdate(orderId, 'rejected');
      } catch (error) {
        console.error("Error in handleReject:", error); // Added try...catch
      }
    }
  };

  return (
    <>
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="text-xl text-slate-900">Recent Orders</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="font-semibold">Employee</TableHead>
                  <TableHead className="font-semibold">Department</TableHead>
                  <TableHead className="font-semibold">Items</TableHead>
                  <TableHead className="font-semibold">Amount</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="font-semibold">Date</TableHead>
                  <TableHead className="font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-20" /></TableCell>
                    </TableRow>
                  ))
                ) : (
                  orders.slice(0, 10).map((order) => (
                    <TableRow key={order.id} className="hover:bg-slate-50 transition-colors">
                      <TableCell>
                        <div>
                          <div className="font-medium text-slate-900">{order.employee_name}</div>
                          <div className="text-sm text-slate-500">{order.employee_email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-slate-700">
                          {order.department}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-slate-600">
                          {order.items?.length || 0} items
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-slate-900">
                          ${order.total_amount?.toFixed(2)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${statusColors[order.status]} border capitalize`}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {format(new Date(order.created_date), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            title="View Details"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(createPageUrl(`AdminViewOrder?orderId=${order.id}`));
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {order.status === 'pending' && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                title="Approve Order"
                                onClick={(e) => handleApprove(order.id, e)}
                                className="text-green-600 hover:text-green-700 hover:bg-green-50"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                title="Reject Order"
                                onClick={(e) => handleReject(order.id, e)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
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
    </>
  );
}
