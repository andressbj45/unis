
import React, { useState, useEffect } from "react";
import { UniformOrder } from "@/api/entities";
import { Location } from "@/api/entities";
import { User } from "@/api/entities";
import { useNavigate } from "react-router-dom"; // New import
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  ShoppingCart,
  FileText, 
  Settings,
  MapPin,
  User as UserIcon,
  Package,
  Clock,
  CheckCircle,
  Save,
  HelpCircle
} from "lucide-react";
import { format } from "date-fns";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
  confirmed: "bg-green-100 text-green-800 border-green-300",
  shipped: "bg-blue-100 text-blue-800 border-blue-300",
  delivered: "bg-purple-100 text-purple-800 border-purple-300"
};

const sizeOptions = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

export default function StaffDashboard() {
  const navigate = useNavigate(); // Initialize useNavigate hook
  const [orders, setOrders] = useState([]);
  const [locations, setLocations] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [preferences, setPreferences] = useState({
    primary_clinic: '',
    default_top_size: 'M',
    default_bottom_size: 'M',
    embroidery_name: ''
  });

  useEffect(() => {
    // Orchestrates the initial loading and access check
    const initializeDashboard = async () => {
      setIsLoading(true); // Start loading state
      let userData = null;
      try {
        userData = await checkAccess(); // Perform access check and fetch user data
        if (!userData) {
          // If checkAccess returned null, a redirection occurred, so stop further loading
          return; 
        }
        await loadData(userData); // Load staff-specific data using the fetched user data
      } catch (error) {
        console.error("Error during dashboard initialization:", error);
      } finally {
        setIsLoading(false); // End loading state
      }
    };

    initializeDashboard();
  }, [navigate]); // navigate is a dependency for useEffect

  // Function to check user access and perform role-based redirection
  const checkAccess = async () => {
    try {
      const userData = await User.me();
      setUser(userData); // Set user data in state
      
      const userRole = userData.user_role || userData.role || 'staff';
      if (userRole === 'admin') {
        navigate(createPageUrl("AdminDashboard"), { replace: true });
        return null; // Indicate that a redirection has occurred
      }
      if (userRole === 'manager' || userRole === 'cm') {
        navigate(createPageUrl("ManagerDashboard"), { replace: true });
        return null; // Indicate that a redirection has occurred
      }
      return userData; // Return user data if no redirection
    } catch (error) {
      console.error("Access check failed:", error);
      // Handle cases where user data cannot be fetched (e.g., not logged in)
      // Optionally, navigate to a login page or display an error
      return null;
    }
  };

  // Function to load staff-specific data
  const loadData = async (userDataFromAccessCheck) => {
    try {
      // Use the user data provided by checkAccess, avoiding a second API call to User.me()
      const currentUserData = userDataFromAccessCheck || user; 

      if (!currentUserData) {
        console.error("User data not available for loading staff dashboard content.");
        return;
      }
      
      // Get user's orders
      const userOrders = await UniformOrder.filter({ employee_email: currentUserData.email }, '-created_date', 5);
      setOrders(userOrders);
      
      // Load locations
      const locationData = await Location.list();
      setLocations(locationData);
      
      // Load user preferences
      setPreferences({
        primary_clinic: currentUserData.primary_clinic || '',
        default_top_size: currentUserData.default_top_size || 'M',
        default_bottom_size: currentUserData.default_bottom_size || 'M',
        embroidery_name: currentUserData.embroidery_name || ''
      });
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const savePreferences = async () => {
    setIsSaving(true);
    try {
      await User.updateMyUserData(preferences);
      alert('Preferences saved successfully!');
    } catch (error) {
      console.error("Error saving preferences:", error);
      alert('Error saving preferences. Please try again.');
    }
    setIsSaving(false);
  };

  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    recentOrders: orders.filter(o => {
      const orderDate = new Date(o.created_date);
      const lastMonth = new Date();
      lastMonth.setMonth(lastMonth.getMonth() - 1);
      return orderDate >= lastMonth;
    }).length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-gray-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">
        <div className="text-center md:text-left">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Welcome, {user?.full_name}</h1>
          <p className="text-gray-600 mt-2">Manage your uniform orders and preferences</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <Card className="shadow-lg border-none">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Orders</p>
                  <p className="text-xl md:text-2xl font-bold text-gray-800">{stats.totalOrders}</p>
                </div>
                <div className="p-2 md:p-3 bg-blue-100 rounded-full">
                  <Package className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-none">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Pending</p>
                  <p className="text-xl md:text-2xl font-bold text-gray-800">{stats.pendingOrders}</p>
                </div>
                <div className="p-2 md:p-3 bg-yellow-100 rounded-full">
                  <Clock className="w-5 h-5 md:w-6 md:h-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-none">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">This Month</p>
                  <p className="text-xl md:text-2xl font-bold text-gray-800">{stats.recentOrders}</p>
                </div>
                <div className="p-2 md:p-3 bg-green-100 rounded-full">
                  <CheckCircle className="w-5 h-5 md:w-6 md:h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-lg border-none">
              <CardHeader>
                <CardTitle className="text-lg md:text-xl text-gray-800">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Link to={createPageUrl("OrderUniforms")} className="block">
                    <Button variant="outline" className="w-full justify-start gap-3 p-4 h-auto">
                      <ShoppingCart className="w-5 h-5 text-sky-600" />
                      <div className="text-left">
                        <div className="font-medium">Order Uniforms</div>
                        <div className="text-sm text-gray-500">Browse and order uniforms</div>
                      </div>
                    </Button>
                  </Link>
                  
                  <Link to={createPageUrl("MyOrders")} className="block">
                    <Button variant="outline" className="w-full justify-start gap-3 p-4 h-auto">
                      <FileText className="w-5 h-5 text-green-600" />
                      <div className="text-left">
                        <div className="font-medium">My Orders</div>
                        <div className="text-sm text-gray-500">View order history</div>
                      </div>
                    </Button>
                  </Link>

                  <Link to={createPageUrl("StaffSupport")} className="block">
                    <Button variant="outline" className="w-full justify-start gap-3 p-4 h-auto">
                      <HelpCircle className="w-5 h-5 text-purple-600" />
                      <div className="text-left">
                        <div className="font-medium">Get Support</div>
                        <div className="text-sm text-gray-500">Contact support team</div>
                      </div>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Recent Orders */}
            <Card className="shadow-lg border-none">
              <CardHeader>
                <CardTitle className="text-lg md:text-xl text-gray-800">Recent Orders</CardTitle>
              </CardHeader>
              <CardContent>
                {orders.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">No orders yet</p>
                    <Link to={createPageUrl("OrderUniforms")}>
                      <Button className="mt-3" variant="outline">Place Your First Order</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <div key={order.id} className="flex flex-col md:flex-row md:items-center justify-between p-3 bg-gray-50 rounded-lg gap-2">
                        <div>
                          <p className="font-medium text-gray-800">
                            {order.items?.length || 0} items • ${order.total_amount?.toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-500">
                            {format(new Date(order.created_date), "MMM d, yyyy")}
                          </p>
                        </div>
                        <Badge className={`${statusColors[order.status]} border text-xs capitalize w-fit`}>
                          {order.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Preferences */}
          <div>
            <Card className="shadow-lg border-none">
              <CardHeader>
                <CardTitle className="text-lg md:text-xl text-gray-800 flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  My Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Primary Clinic</Label>
                  <Select 
                    value={preferences.primary_clinic} 
                    onValueChange={(value) => setPreferences({...preferences, primary_clinic: value})}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select your clinic..." />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map(location => (
                        <SelectItem key={location.id} value={location.name}>{location.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-sm font-medium">Default Top Size</Label>
                    <Select 
                      value={preferences.default_top_size} 
                      onValueChange={(value) => setPreferences({...preferences, default_top_size: value})}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {sizeOptions.map(size => (
                          <SelectItem key={size} value={size}>{size}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Default Bottom Size</Label>
                    <Select 
                      value={preferences.default_bottom_size} 
                      onValueChange={(value) => setPreferences({...preferences, default_bottom_size: value})}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {sizeOptions.map(size => (
                          <SelectItem key={size} value={size}>{size}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Embroidery Name</Label>
                  <Input
                    placeholder="e.g. Dr. Smith"
                    value={preferences.embroidery_name}
                    onChange={(e) => setPreferences({...preferences, embroidery_name: e.target.value})}
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">Used for items requiring embroidery</p>
                </div>

                <Button 
                  onClick={savePreferences} 
                  disabled={isSaving}
                  className="w-full bg-sky-600 hover:bg-sky-700"
                >
                  {isSaving ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Saving...
                    </div>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Preferences
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
