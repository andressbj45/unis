

import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User } from "@/api/entities";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  FileText,
  Settings,
  LogOut,
  Shirt,
  Package,
  HelpCircle,
  Building,
  UserCog,
  ShieldCheck,
  FlaskConical
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

const getNavigationItems = (userRole) => {
  if (userRole === 'wearably_creator') {
    return [
      { title: "Creator Dashboard", url: createPageUrl("AdminDashboard"), icon: ShieldCheck },
      { title: "Profile", url: createPageUrl("Profile"), icon: Settings },
      { title: "Clients", url: createPageUrl("Clients"), icon: UserCog },
      { title: "All Orders", url: createPageUrl("AdminOrders"), icon: FileText },
      { title: "Reports", url: createPageUrl("Reports"), icon: FileText }, // Corrected: createPagePageUrl to createPageUrl
      { title: "Manage Locations", url: createPageUrl("ManageLocations"), icon: Building },
      { title: "Manage Codes", url: createPageUrl("ManageCodes"), icon: Settings },
      { title: "Manage Catalog", url: createPageUrl("ManageCatalog"), icon: Package },
      { title: "Users", url: createPageUrl("ManageUsers"), icon: Users },
      { title: "Research", url: createPageUrl("Research"), icon: FlaskConical },
      { title: "Support", url: createPageUrl("AdminSupport"), icon: HelpCircle },
    ];
  }
  
  if (userRole === 'admin') {
    return [
      { title: "Admin Dashboard", url: createPageUrl("AdminDashboard"), icon: LayoutDashboard },
      { title: "All Orders", url: createPageUrl("AdminOrders"), icon: FileText },
      { title: "Manage Locations", url: createPageUrl("ManageLocations"), icon: Building },
      { title: "Manage Codes", url: createPageUrl("ManageCodes"), icon: Settings },
      { title: "Manage Catalog", url: createPageUrl("ManageCatalog"), icon: Package },
      { title: "Users", url: createPageUrl("ManageUsers"), icon: Users },
      { title: "Support", url: createPageUrl("AdminSupport"), icon: HelpCircle },
    ];
  }

  if (userRole === 'manager') {
    return [
      { title: "Manager Dashboard", url: createPageUrl("ManagerDashboard"), icon: LayoutDashboard },
      { title: "Clinic Orders", url: createPageUrl("ClinicOrders"), icon: Building },
      { title: "My Orders", url: createPageUrl("MyOrders"), icon: ShoppingCart },
      { title: "Order Uniforms", url: createPageUrl("OrderUniforms"), icon: Shirt },
      { title: "Support", url: createPageUrl("ManagerSupport"), icon: HelpCircle },
    ];
  }

  if (userRole === 'cm') {
    return [
      { title: "Order Uniforms", url: createPageUrl("OrderUniforms"), icon: Shirt },
      { title: "Clinic Orders", url: createPageUrl("ClinicOrders"), icon: Building },
      { title: "My Orders", url: createPageUrl("MyOrders"), icon: ShoppingCart },
      { title: "Invoices", url: createPageUrl("CMInvoices"), icon: FileText },
      { title: "Support", url: createPageUrl("CMSupport"), icon: HelpCircle },
    ];
  }

  return [
    { title: "Staff Dashboard", url: createPageUrl("StaffDashboard"), icon: LayoutDashboard },
    { title: "Order Uniforms", url: createPageUrl("OrderUniforms"), icon: ShoppingCart },
    { title: "My Orders", url: createPageUrl("MyOrders"), icon: FileText },
    { title: "Support", url: createPageUrl("StaffSupport"), icon: HelpCircle },
  ];
};

const getDashboardUrl = (role) => {
  switch(role) {
    case 'wearably_creator': return createPageUrl("AdminDashboard");
    case 'admin': return createPageUrl("AdminDashboard");
    case 'manager': return createPageUrl("ManagerDashboard");
    case 'cm': return createPageUrl("ManagerDashboard");
    default: return createPageUrl("StaffDashboard");
  }
};

const getThemeColors = (role) => {
  if (role === 'wearably_creator') {
    return {
      primary: 'red-600',
      hover: 'red-700',
      gradientFrom: 'from-red-500',
      gradientTo: 'to-red-600',
      bgLight: 'bg-red-100',
      text: 'text-red-800'
    };
  }
  return {
    primary: 'sky-600',
    hover: 'sky-700',
    gradientFrom: 'from-sky-500',
    gradientTo: 'to-sky-600',
    bgLight: 'bg-sky-100',
    text: 'text-sky-800'
  };
};

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
    } catch (error) {
      console.error("Failed to load user:", error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    if (user) {
      const userRole = user.user_role || user.role || 'staff';
      const currentPath = location.pathname;
      const correctDashboard = getDashboardUrl(userRole);
      const allowedPaths = getNavigationItems(userRole).map(item => item.url);
      
      // Add admin-specific view pages to allowed paths
      if (userRole === 'admin' || userRole === 'wearably_creator') {
        allowedPaths.push(createPageUrl("AdminViewCode"));
        allowedPaths.push(createPageUrl("AdminViewOrder"));
      }
      
      // Add exceptions for all confirmation pages and receipt page
      const isConfirmationPage = currentPath.includes(createPageUrl("DummyOrderConfirmation")) || 
                                 currentPath.includes(createPageUrl("OrderConfirmation")) ||
                                 currentPath.includes(createPageUrl("ClinicOrderConfirmation")) ||
                                 currentPath.includes(createPageUrl("OrderReceipt"));

       if (isConfirmationPage || (currentPath === createPageUrl("OrderUniforms") && (userRole === 'manager' || userRole === 'staff' || userRole === 'cm'))) {
        // Allow access to confirmation pages and the order page for relevant roles
      } else if (!allowedPaths.includes(currentPath)) {
        navigate(correctDashboard, { replace: true });
      }
    }
  }, [user, location.pathname, navigate]);

  const handleLogout = async () => {
    await User.logout();
    window.location.href = '/';
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div></div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="w-16 h-16 bg-sky-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Shirt className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Stella Martina Uniforms</h1>
            <p className="text-gray-600 mb-6">Please sign in to access your uniform ordering system</p>
            <Button onClick={() => User.login()} className="w-full bg-sky-600 hover:bg-sky-700">
              Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const userRole = user.user_role || user.role || 'staff';
  const navigationItems = getNavigationItems(userRole);
  const theme = getThemeColors(userRole);
  const appVersion = "v1.7.0"; // Updated version number

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-sky-50 to-gray-50">
        <Sidebar className="border-r border-gray-200 bg-white">
          <SidebarHeader className="border-b border-gray-200 p-4 md:p-6">
            <Link to={getDashboardUrl(userRole)} className="flex items-center gap-3">
              <div className={`w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br ${theme.gradientFrom} ${theme.gradientTo} rounded-lg flex items-center justify-center`}>
                <Shirt className="w-4 h-4 md:w-6 md:h-6 text-white" />
              </div>
              <div className="hidden md:block">
                <h2 className="font-bold text-gray-800 text-base md:text-lg">Stella Martina Uniforms</h2>
                <p className="text-xs text-gray-500">Corporate Uniforms</p>
              </div>
            </Link>
          </SidebarHeader>

          <SidebarContent className="p-2 md:p-4">
            <nav className="space-y-1 md:space-y-2">
              {navigationItems.map((item) => (
                <Link
                  key={item.title}
                  to={item.url}
                  className={`flex items-center gap-2 md:gap-3 px-3 md:px-4 py-2 md:py-3 rounded-xl transition-all duration-200 group text-sm md:text-base ${
                    location.pathname === item.url
                      ? `bg-${theme.primary} text-white shadow-lg`
                      : `text-gray-600 hover:${theme.bgLight} hover:text-${theme.text}`
                  }`.replace('hover:bg-sky-100', `hover:bg-${theme.primary}/10`).replace('hover:text-sky-900', `hover:text-${theme.primary}`)}
                >
                  <item.icon className="w-4 h-4 md:w-5 md:h-5 flex-shrink-0" />
                  <span className="font-medium truncate">{item.title}</span>
                </Link>
              ))}
            </nav>
          </SidebarContent>

          <SidebarFooter className="border-t border-gray-200 p-3 md:p-4">
            <div className="flex items-center gap-2 md:gap-3 mb-3">
              <div className={`w-8 h-8 md:w-10 md:h-10 ${theme.bgLight} rounded-full flex items-center justify-center flex-shrink-0`}>
                <span className={`font-semibold text-xs md:text-sm text-${theme.primary}`}>
                  {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0 hidden md:block">
                <p className="font-medium text-gray-800 text-sm truncate">{user.full_name}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
            <div className="flex justify-between items-center mb-3">
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="flex-1 justify-start gap-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 text-xs md:text-sm"
              >
                <LogOut className="w-3 h-3 md:w-4 md:h-4" />
                <span className="hidden md:inline">Sign Out</span>
                <span className="md:hidden">Out</span>
              </Button>
              <span className="text-xs text-gray-400 ml-2 hidden md:inline">{appVersion}</span>
            </div>
            
            {/* Version Display for Mobile */}
            <div className="md:hidden text-center">
              <span className="text-xs text-gray-400">{appVersion}</span>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col min-w-0">
          <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 md:px-6 py-3 md:py-4 lg:hidden sticky top-0 z-40">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-gray-100 p-2 rounded-lg transition-colors duration-200" />
              <Link to={getDashboardUrl(userRole)} className="flex-1">
                <h1 className="text-lg md:text-xl font-bold text-gray-800 truncate">Stella Martina Uniforms</h1>
              </Link>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}

