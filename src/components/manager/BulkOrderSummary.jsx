import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Users, Package, DollarSign } from "lucide-react";

export default function BulkOrderSummary({ data, fileName }) {
  const stats = {
    totalEmployees: [...new Set(data.map(item => item.employee_email))].length,
    totalItems: data.reduce((sum, item) => sum + (item.quantity || 1), 0),
    totalValue: data.reduce((sum, item) => sum + ((item.unit_price || 0) * (item.quantity || 1)), 0),
    departments: [...new Set(data.map(item => item.department).filter(Boolean))]
  };

  return (
    <Card className="shadow-lg border-none">
      <CardHeader>
        <CardTitle className="text-xl text-slate-900 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Upload Summary
        </CardTitle>
        <p className="text-slate-600">File: {fileName}</p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-700">{stats.totalEmployees}</div>
            <div className="text-sm text-blue-600">Employees</div>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <Package className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-700">{stats.totalItems}</div>
            <div className="text-sm text-green-600">Items</div>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <DollarSign className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-700">${stats.totalValue.toFixed(2)}</div>
            <div className="text-sm text-purple-600">Total Value</div>
          </div>
          
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-2xl font-bold text-orange-700">{stats.departments.length}</div>
            <div className="text-sm text-orange-600">Departments</div>
          </div>
        </div>

        {stats.departments.length > 0 && (
          <div>
            <h4 className="font-semibold text-slate-700 mb-3">Departments</h4>
            <div className="flex flex-wrap gap-2">
              {stats.departments.map((dept, index) => (
                <Badge key={index} variant="outline" className="text-slate-600">
                  {dept}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}