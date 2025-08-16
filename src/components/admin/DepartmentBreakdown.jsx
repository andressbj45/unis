import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Building, Users, ShoppingCart } from "lucide-react";

export default function DepartmentBreakdown({ orders, users, isLoading }) {
  if (isLoading) {
    return (
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="text-xl text-slate-900">Department Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="flex justify-between items-center">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
              <Skeleton className="h-6 w-12" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  const departmentStats = users.reduce((acc, user) => {
    const dept = user.department || 'Unassigned';
    if (!acc[dept]) {
      acc[dept] = { users: 0, orders: 0, totalSpent: 0 };
    }
    acc[dept].users++;
    return acc;
  }, {});

  orders.forEach(order => {
    const dept = order.department || 'Unassigned';
    if (departmentStats[dept]) {
      departmentStats[dept].orders++;
      departmentStats[dept].totalSpent += order.total_amount || 0;
    }
  });

  const sortedDepartments = Object.entries(departmentStats)
    .sort(([,a], [,b]) => b.totalSpent - a.totalSpent)
    .slice(0, 5);

  return (
    <Card className="shadow-lg border-none">
      <CardHeader>
        <CardTitle className="text-xl text-slate-900 flex items-center gap-2">
          <Building className="w-5 h-5" />
          Department Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {sortedDepartments.map(([department, stats]) => (
          <div key={department} className="p-4 bg-slate-50 rounded-xl">
            <div className="flex justify-between items-start mb-3">
              <h4 className="font-semibold text-slate-900">{department}</h4>
              <Badge variant="outline" className="text-slate-600">
                ${stats.totalSpent.toFixed(0)}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2 text-slate-600">
                <Users className="w-4 h-4" />
                <span>{stats.users} users</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <ShoppingCart className="w-4 h-4" />
                <span>{stats.orders} orders</span>
              </div>
            </div>
          </div>
        ))}
        
        {sortedDepartments.length === 0 && (
          <div className="text-center text-slate-500 py-8">
            <Building className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No department data available</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}