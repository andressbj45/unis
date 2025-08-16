import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Eye } from "lucide-react";

export default function OrderPreview({ data, onSubmit, onCancel, isSubmitting }) {
  const groupedByEmployee = data.reduce((acc, item) => {
    const key = `${item.employee_email}-${item.employee_name}`;
    if (!acc[key]) {
      acc[key] = {
        employee_name: item.employee_name,
        employee_email: item.employee_email,
        department: item.department,
        items: [],
        total: 0
      };
    }
    
    acc[key].items.push(item);
    acc[key].total += (item.unit_price || 0) * (item.quantity || 1);
    return acc;
  }, {});

  const employees = Object.values(groupedByEmployee);

  return (
    <Card className="shadow-lg border-none">
      <CardHeader>
        <CardTitle className="text-xl text-slate-900 flex items-center gap-2">
          <Eye className="w-5 h-5" />
          Order Preview
        </CardTitle>
        <p className="text-slate-600">Review the orders before submitting</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="max-h-96 overflow-y-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Employee</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((employee, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{employee.employee_name}</div>
                      <div className="text-sm text-slate-500">{employee.employee_email}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{employee.department}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {employee.items.map((item, itemIndex) => (
                        <div key={itemIndex} className="text-sm">
                          <span className="capitalize">{item.item_type}</span> • 
                          <span className="text-slate-600"> {item.color} {item.size}</span> • 
                          <span className="font-medium"> Qty: {item.quantity || 1}</span>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold">${employee.total.toFixed(2)}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="flex justify-end gap-4 pt-6 border-t">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex items-center gap-2"
          >
            <XCircle className="w-4 h-4" />
            Cancel
          </Button>
          
          <Button
            onClick={onSubmit}
            disabled={isSubmitting}
            className="bg-slate-600 hover:bg-slate-700 flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Submitting...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Submit Orders ({employees.length} employees)
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}