import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  ShoppingCart, 
  Clock, 
  CheckCircle,
  DollarSign,
  TrendingUp
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function StatsGrid({ stats, isLoading }) {
  const statCards = [
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingCart,
      color: "bg-blue-500",
      textColor: "text-blue-600"
    },
    {
      title: "Pending Approval", 
      value: stats.pendingOrders,
      icon: Clock,
      color: "bg-yellow-500",
      textColor: "text-yellow-600"
    },
    {
      title: "Approved Orders",
      value: stats.approvedOrders,
      icon: CheckCircle,
      color: "bg-green-500", 
      textColor: "text-green-600"
    },
    {
      title: "Total Value",
      value: `$${stats.totalValue.toFixed(2)}`,
      icon: DollarSign,
      color: "bg-purple-500",
      textColor: "text-purple-600"
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "bg-indigo-500",
      textColor: "text-indigo-600"
    },
    {
      title: "This Week",
      value: stats.recentOrders,
      icon: TrendingUp,
      color: "bg-pink-500",
      textColor: "text-pink-600"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {statCards.map((stat, index) => (
        <Card key={index} className="relative overflow-hidden bg-white border-none shadow-lg hover:shadow-xl transition-shadow duration-300">
          <div className={`absolute top-0 right-0 w-24 h-24 transform translate-x-8 -translate-y-8 ${stat.color} rounded-full opacity-10`} />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">{stat.title}</CardTitle>
            <div className={`p-2 rounded-lg ${stat.color} bg-opacity-10`}>
              <stat.icon className={`w-5 h-5 ${stat.textColor}`} />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}