
import React, { useState, useEffect } from "react";
import { UniformOrder } from "@/api/entities";
import { User } from "@/api/entities";
import { Location } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Building,
  Users, 
  FileText, 
  Clock, 
  CheckCircle,
  Plus,
  TrendingUp,
  AlertCircle,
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

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [managedClinics, setManagedClinics] = useState([]);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        const userData = await User.me();
        setUser(userData);
        
        const userRole = userData.user_role || userData.role || 'staff';
        if (userRole !== 'manager' && userRole !== 'cm') {
          navigate(createPageUrl("StaffDashboard"), { replace: true });
          return;
        }

        await loadData(userData);
      } catch (error) {
        console.error("Initialization failed:", error);
        navigate(createPageUrl("StaffDashboard"), { replace: true });
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [navigate]);

  const loadData = async (currentUser) => {
    try {
      const [allOrders, allUsers, allLocations] = await Promise.all([
        UniformOrder.filter({ created_by: currentUser.email, order_type: 'clinic' }, '-created_date'),
        User.list(),
        Location.list()
      ]);

      setOrders(allOrders || []); // Fix: Ensure orders is always an array

      // Find clinics managed by the current user
      const managerClinics = allLocations.filter(loc => loc.manager_email === currentUser.email);
      const managerClinicNames = managerClinics.map(loc => loc.name);
      setManagedClinics(managerClinics);

      // Find staff who have selected one of the managed clinics as their primary
      const team = allUsers.filter(u => 
        managerClinicNames.includes(u.primary_clinic) && u.email !== currentUser.email
      );
      setTeamMembers(team);

    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const stats = {
    clinicOrders: orders.length,
    teamMembers: teamMembers.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    approvedOrders: orders.filter(o => o.status === 'approved').length,
    lastOrderStatus: orders.length > 0 ? orders[0].status : null,
    totalStaffOrdered: orders.reduce((sum, order) => sum + (order.staff_count || 0), 0)
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 to-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Manager Dashboard</h1>
            <p className="text-gray-600 mt-2">Manage clinic orders and team uniforms for: {managedClinics.map(c => c.name).join(', ')}</p>
          </div>
          <Link to={createPageUrl("ClinicOrders")}>
            <Button className="bg-sky-600 hover:bg-sky-700 flex items-center gap-2">
              <Plus className="w-5 h-5" />
              New Clinic Order
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="shadow-lg border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Clinic Orders</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.clinicOrders}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Building className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Team Members</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.teamMembers}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Pending Orders</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.pendingOrders}</p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-full">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Staff Ordered</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.totalStaffOrdered}</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Package className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Last Order Status */}
        {stats.lastOrderStatus && (
          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle className="text-xl text-gray-800 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Latest Order Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Your most recent clinic order is:</p>
                  <Badge className={`${statusColors[stats.lastOrderStatus]} border capitalize mt-2 text-base px-3 py-1`}>
                    {stats.lastOrderStatus}
                  </Badge>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Order Date</p>
                  <p className="font-medium">{format(new Date(orders[0]?.created_date), "MMM d, yyyy")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Activity */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle className="text-xl text-gray-800">Recent Clinic Orders</CardTitle>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <div className="text-center py-8">
                  <Building className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">No clinic orders yet</p>
                  <Link to={createPageUrl("ClinicOrders")}>
                    <Button className="mt-3" variant="outline">Create First Order</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 5).map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-800">{order.clinic_name}</p>
                        <p className="text-sm text-gray-500">
                          {order.staff_count} staff • {format(new Date(order.created_date), "MMM d")}
                        </p>
                      </div>
                      <Badge className={`${statusColors[order.status]} border text-xs capitalize`}>
                        {order.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle className="text-xl text-gray-800">Team Members ({teamMembers.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {teamMembers.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">No team members found</p>
                  <p className="text-sm text-gray-400">Staff members who prefer your clinic will appear here</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {teamMembers.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-800">{member.full_name}</p>
                        <p className="text-sm text-gray-500">{member.email}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {member.primary_clinic}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <Link to={createPageUrl("ClinicOrders")} className="block">
                <Button variant="outline" className="w-full justify-start gap-3 p-4 h-auto">
                  <Plus className="w-5 h-5 text-sky-600" />
                  <div className="text-left">
                    <div className="font-medium">New Clinic Order</div>
                    <div className="text-sm text-gray-500">Order uniforms for clinic staff</div>
                  </div>
                </Button>
              </Link>
              
              <Link to={createPageUrl("MyOrders")} className="block">
                <Button variant="outline" className="w-full justify-start gap-3 p-4 h-auto">
                  <FileText className="w-5 h-5 text-green-600" />
                  <div className="text-left">
                    <div className="font-medium">View All Orders</div>
                    <div className="text-sm text-gray-500">Check order status and history</div>
                  </div>
                </Button>
              </Link>

              <Link to={createPageUrl("OrderUniforms")} className="block">
                <Button variant="outline" className="w-full justify-start gap-3 p-4 h-auto">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                  <div className="text-left">
                    <div className="font-medium">Personal Order</div>
                    <div className="text-sm text-gray-500">Order uniforms for yourself</div>
                  </div>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
