import React, { useState, useEffect } from "react";
import { UniformOrder } from "@/api/entities";
import { User } from "@/api/entities";
import { Location } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Building, FileText, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

import CreateClinicOrder from "../components/cm/CreateClinicOrder";
import ClinicOrdersTable from "../components/cm/ClinicOrdersTable";

export default function ClinicOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null);
  const [userLocations, setUserLocations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateOrder, setShowCreateOrder] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const userData = await User.me();
      setUser(userData);

      // Get locations managed by this user
      const allLocations = await Location.list();
      const managedLocations = allLocations.filter(loc => loc.manager_email === userData.email);
      setUserLocations(managedLocations);

      // Get clinic orders for these locations
      const allOrders = await UniformOrder.filter({ order_type: 'clinic' }, '-created_date');
      const relevantOrders = allOrders.filter(order => 
        managedLocations.some(loc => loc.name === order.clinic_name) ||
        order.employee_email === userData.email
      );
      setOrders(relevantOrders);

    } catch (error) {
      console.error("Error loading data:", error);
      setOrders([]);
      setUserLocations([]);
    }
    setIsLoading(false);
  };

  const handleOrderCreated = (orderId) => {
    setShowCreateOrder(false);
    navigate(createPageUrl(`OrderConfirmation?orderId=${orderId}`));
  };

  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    approvedOrders: orders.filter(o => o.status === 'approved').length,
    totalValue: orders.reduce((sum, order) => sum + (order.total_amount || 0), 0),
    managedLocations: userLocations.length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {!showCreateOrder ? (
          <>
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Clinic Orders</h1>
                <p className="text-gray-600 mt-2">Manage uniform orders for your clinic locations</p>
              </div>
              <Button 
                onClick={() => setShowCreateOrder(true)}
                className="bg-sky-600 hover:bg-sky-700 flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                New Clinic Order
              </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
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
                      <p className="text-gray-600 text-sm">Pending</p>
                      <p className="text-2xl font-bold text-gray-800">{stats.pendingOrders}</p>
                    </div>
                    <div className="p-3 bg-yellow-100 rounded-full">
                      <FileText className="w-6 h-6 text-yellow-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border-none">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Approved</p>
                      <p className="text-2xl font-bold text-gray-800">{stats.approvedOrders}</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <FileText className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border-none">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Total Value</p>
                      <p className="text-2xl font-bold text-gray-800">${stats.totalValue.toFixed(2)}</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <FileText className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border-none">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">My Locations</p>
                      <p className="text-2xl font-bold text-gray-800">{stats.managedLocations}</p>
                    </div>
                    <div className="p-3 bg-indigo-100 rounded-full">
                      <Building className="w-6 h-6 text-indigo-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <ClinicOrdersTable orders={orders} isLoading={isLoading} />
          </>
        ) : (
          <div>
            <div className="flex items-center gap-4 mb-6">
              <Button 
                variant="ghost" 
                onClick={() => setShowCreateOrder(false)}
                className="flex items-center gap-2"
              >
                ← Back to Orders
              </Button>
              <h1 className="text-3xl font-bold text-gray-800">Create New Clinic Order</h1>
            </div>

            <Card className="shadow-lg border-none">
              <CardContent className="p-8">
                <CreateClinicOrder 
                  onOrderCreated={handleOrderCreated}
                  onCancel={() => setShowCreateOrder(false)}
                />
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}