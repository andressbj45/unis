import React, { useState } from "react";
import { UniformOrder } from "@/api/entities";
import { User } from "@/api/entities";
import { ExtractDataFromUploadedFile, UploadFile } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileText, CheckCircle, XCircle, Users } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

import FileUploadZone from "../components/manager/FileUploadZone";
import OrderPreview from "../components/manager/OrderPreview";
import BulkOrderSummary from "../components/manager/BulkOrderSummary";

export default function BulkOrder() {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [extractedData, setExtractedData] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleFileUpload = async (file) => {
    setIsProcessing(true);
    setError(null);
    
    try {
      const { file_url } = await UploadFile({ file });
      
      const schema = {
        type: "object",
        properties: {
          orders: {
            type: "array",
            items: {
              type: "object", 
              properties: {
                employee_name: { type: "string" },
                employee_email: { type: "string" },
                department: { type: "string" },
                item_type: { type: "string" },
                size: { type: "string" },
                color: { type: "string" },
                quantity: { type: "number" },
                unit_price: { type: "number" }
              }
            }
          }
        }
      };

      const result = await ExtractDataFromUploadedFile({
        file_url,
        json_schema: schema
      });

      if (result.status === "success" && result.output?.orders) {
        setExtractedData(result.output.orders);
        setUploadedFile(file);
      } else {
        throw new Error("Could not extract order data from file");
      }
    } catch (error) {
      setError(`Error processing file: ${error.message}`);
    }
    
    setIsProcessing(false);
  };

  const submitBulkOrder = async () => {
    if (extractedData.length === 0) return;
    
    setIsSubmitting(true);
    try {
      const manager = await User.me();
      
      // Group orders by employee
      const groupedOrders = extractedData.reduce((acc, item) => {
        const key = `${item.employee_email}-${item.employee_name}`;
        if (!acc[key]) {
          acc[key] = {
            employee_email: item.employee_email,
            employee_name: item.employee_name,
            department: item.department,
            items: []
          };
        }
        
        acc[key].items.push({
          item_type: item.item_type,
          size: item.size,
          color: item.color,
          quantity: item.quantity || 1,
          unit_price: item.unit_price || 0
        });
        
        return acc;
      }, {});

      // Create individual orders for each employee
      const orderPromises = Object.values(groupedOrders).map(orderGroup => {
        const totalAmount = orderGroup.items.reduce((sum, item) => 
          sum + ((item.unit_price || 0) * (item.quantity || 1)), 0
        );
        
        return UniformOrder.create({
          employee_email: orderGroup.employee_email,
          employee_name: orderGroup.employee_name,
          department: orderGroup.department,
          order_type: 'bulk',
          items: orderGroup.items,
          total_amount: totalAmount,
          payment_method: 'company_code',
          status: 'pending',
          notes: `Bulk order uploaded by ${manager.full_name}`
        });
      });

      await Promise.all(orderPromises);
      setSuccess(true);
      
      // Reset form
      setTimeout(() => {
        setUploadedFile(null);
        setExtractedData([]);
        setSuccess(false);
      }, 3000);
      
    } catch (error) {
      setError(`Error submitting bulk order: ${error.message}`);
    }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-900">Bulk Order Upload</h1>
          <p className="text-slate-600 mt-2">Upload Excel or CSV files to process multiple uniform orders</p>
        </div>

        {error && (
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Bulk order submitted successfully! All orders are now pending admin approval.
            </AlertDescription>
          </Alert>
        )}

        {!uploadedFile && (
          <Card className="border-none shadow-lg">
            <CardContent className="p-0">
              <FileUploadZone 
                onFileUpload={handleFileUpload}
                isProcessing={isProcessing}
              />
            </CardContent>
          </Card>
        )}

        {uploadedFile && extractedData.length > 0 && (
          <>
            <BulkOrderSummary data={extractedData} fileName={uploadedFile.name} />
            
            <OrderPreview 
              data={extractedData}
              onSubmit={submitBulkOrder}
              onCancel={() => {
                setUploadedFile(null);
                setExtractedData([]);
              }}
              isSubmitting={isSubmitting}
            />
          </>
        )}

        <Card className="bg-slate-50 border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg text-slate-700">File Format Requirements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-slate-600">Your Excel/CSV file should contain the following columns:</p>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <p><strong>employee_name:</strong> Full name of employee</p>
                <p><strong>employee_email:</strong> Employee email address</p>
                <p><strong>department:</strong> Department name</p>
                <p><strong>item_type:</strong> shirt, pants, jacket, hat, etc.</p>
              </div>
              <div className="space-y-2">
                <p><strong>size:</strong> XS, S, M, L, XL, XXL, XXXL</p>
                <p><strong>color:</strong> Navy, White, Black, etc.</p>
                <p><strong>quantity:</strong> Number of items</p>
                <p><strong>unit_price:</strong> Price per item</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}