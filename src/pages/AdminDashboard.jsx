
import React, { useState, useEffect } from "react";
import { UniformOrder } from "@/api/entities";
import { User } from "@/api/entities";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  ShoppingCart, 
  Clock, 
  CheckCircle, 
  XCircle,
  TrendingUp,
  Package,
  DollarSign
} from "lucide-react";
import { format } from "date-fns";

import StatsGrid from "../components/admin/StatsGrid";
import OrdersTable from "../components/admin/OrdersTable";
import DepartmentBreakdown from "../components/admin/DepartmentBreakdown";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [user, setUser] = useState(null); // Added user state
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Call checkAccess first to ensure user role is valid
    const initializeDashboard = async () => {
      const accessGranted = await checkAccess();
      if (accessGranted) {
        loadData();
      } else {
        // If access not granted, checkAccess would have navigated away.
        // No need to set isLoading to false here as component will unmount/replace.
      }
    };
    initializeDashboard();
  }, []);

  const checkAccess = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      const userRole = userData.user_role || userData.role || 'staff'; // Support different property names for role
      if (userRole !== 'admin' && userRole !== 'wearably_creator') {
        navigate(createPageUrl("StaffDashboard"), { replace: true });
        return false; // Indicate access not granted
      }
      return true; // Indicate access granted
    } catch (error) {
      console.error("Access check failed:", error);
      // Redirect to StaffDashboard if user is not authenticated or an error occurs
      navigate(createPageUrl("StaffDashboard"), { replace: true });
      return false; // Indicate access not granted
    }
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [ordersData, usersData] = await Promise.all([
        UniformOrder.list('-created_date', 50),
        User.list()
      ]);
      setOrders(ordersData);
      setUsers(usersData);
    } catch (error) {
      console.error("Error loading data:", error);
      // Potentially show a user-friendly error message
    } finally {
      setIsLoading(false);
    }
  };

  const handleOrderStatusUpdate = async (orderId, newStatus) => {
    try {
      // Ensure the user variable used here is the one from the state,
      // which is set by checkAccess. Or re-fetch User.me() for latest.
      // Keeping it as User.me() for robustness against stale state.
      const currentUser = await User.me(); 
      await UniformOrder.update(orderId, {
        status: newStatus,
        approved_by: currentUser.email,
        approved_date: new Date().toISOString().split('T')[0]
      });
      loadData(); // Reload data after update
      console.log(`Order ${orderId} updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating order:", error);
      // Add more detailed error logging
      console.error("Order ID:", orderId);
      console.error("New Status:", newStatus);
      console.error("Full error:", error.message || error);
    }
  };

  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    clinicOrders: orders.filter(o => o.order_type === 'clinic').length,
    individualOrders: orders.filter(o => o.order_type === 'individual').length,
    approvedOrders: orders.filter(o => o.status === 'approved').length,
    totalValue: orders.reduce((sum, order) => sum + (order.total_amount || 0), 0),
    totalUsers: users.length,
    recentOrders: orders.filter(o => {
      const orderDate = new Date(o.created_date);
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);
      return orderDate >= lastWeek;
    }).length
  };

  // Only render the dashboard content if not loading and user is an admin
  // (checkAccess handles navigation, but this provides a fallback or initial blank state)
  if (isLoading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <p className="text-slate-600">Loading dashboard...</p>
      </div>
    );
  }

  // If user is not an admin or wearably_creator, checkAccess would have redirected.
  // This additional check is mostly a safeguard, as the component would likely unmount.
  if (user && (user.user_role !== 'admin' && user.role !== 'admin' && user.user_role !== 'wearably_creator' && user.role !== 'wearably_creator')) {
      return null; // Or a message like "Access Denied" if checkAccess didn't redirect for some reason
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="text-slate-600 mt-2">Manage uniform orders and system overview</p>
          </div>
          <div className="text-sm text-slate-500">
            Last updated: {format(new Date(), 'MMM d, yyyy HH:mm')}
          </div>
        </div>

        {/* Pending Orders Alert */}
        {stats.pendingOrders > 0 && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-full">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-yellow-800">
                    {stats.pendingOrders} orders awaiting approval
                  </h3>
                  <p className="text-yellow-700">New clinic and individual orders need your attention</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <StatsGrid stats={stats} isLoading={isLoading} />

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <OrdersTable 
              orders={orders}
              isLoading={isLoading}
              onStatusUpdate={handleOrderStatusUpdate}
            />
          </div>
          <div>
            <DepartmentBreakdown orders={orders} users={users} isLoading={isLoading} />
          </div>
        </div>
      </div>
    </div>
  );
}
