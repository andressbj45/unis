import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { CreditCard, Tag, Package, CheckCircle } from "lucide-react";

const paymentMethods = [
  {
    id: 'company_code',
    label: 'Company Code',
    description: 'Use a company-provided discount code',
    icon: <Tag className="w-5 h-5 text-green-600" />
  },
  {
    id: 'dummy',
    label: 'Dummy Payment',
    description: 'For testing purposes only',
    icon: <Package className="w-5 h-5 text-gray-800" />
  },
  {
    id: 'stripe',
    label: 'Credit Card',
    description: 'Pay securely with credit/debit card',
    icon: <CreditCard className="w-5 h-5 text-blue-600" />
  }
];

export default function PaymentOptions({
  paymentMethod,
  onPaymentMethodChange,
  companyCode,
  onCompanyCodeChange,
  onApplyCode,
  appliedDiscount
}) {
  return (
    <Card className="shadow-lg border-none">
      <CardHeader>
        <CardTitle className="text-lg text-slate-900 flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          Payment Method
        </CardTitle>
      </CardHeader>
      <CardContent>
        <RadioGroup
          value={paymentMethod}
          onValueChange={onPaymentMethodChange}
          className="space-y-4"
        >
          {paymentMethods.map((method) => (
            <Label
              key={method.id}
              htmlFor={method.id}
              className="flex items-center space-x-3 p-4 border rounded-xl hover:bg-gray-50 transition-colors has-[:checked]:bg-sky-50 has-[:checked]:border-sky-300 cursor-pointer"
            >
              <RadioGroupItem value={method.id} id={method.id} />
              {method.icon}
              <div>
                <div className="font-medium">{method.label}</div>
                <div className="text-sm text-gray-500">{method.description}</div>
              </div>
            </Label>
          ))}
        </RadioGroup>

        {paymentMethod === 'company_code' && (
          <div className="mt-4 pt-4 border-t">
            <Label htmlFor="company-code-input">Company Code</Label>
            <div className="flex items-center gap-2 mt-1">
                <Input
                  id="company-code-input"
                  placeholder="Enter your code..."
                  value={companyCode}
                  onChange={(e) => onCompanyCodeChange(e.target.value.toUpperCase())}
                  className="uppercase"
                />
                <Button onClick={onApplyCode}>Apply</Button>
            </div>
            {appliedDiscount && (
              <div className="mt-2 text-sm text-green-600 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>Code "{appliedDiscount.code}" applied successfully!</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}