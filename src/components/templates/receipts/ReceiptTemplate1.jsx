import React from 'react';
import { format } from 'date-fns';
import { CheckCircle, CreditCard } from 'lucide-react';

const ReceiptTemplate1 = ({ receipt }) => {
  return (
    <div className="bg-white p-8 font-sans text-gray-800 max-w-2xl mx-auto border-2 border-red-100 rounded-lg">
      <header className="text-center mb-8">
        <div className="flex items-center justify-center gap-2 mb-2">
          <CheckCircle className="w-10 h-10 text-green-500" />
          <h1 className="text-3xl font-bold">Payment Receipt</h1>
        </div>
        <p className="text-gray-500">Thank you for your payment!</p>
      </header>

      <section className="bg-red-50 rounded-lg p-6 mb-8">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-red-800 font-semibold">TOTAL PAID</p>
            <p className="text-4xl font-bold text-red-900">${receipt.total_amount.toFixed(2)}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold">Stella Martina Uniforms</p>
            <p className="text-sm text-gray-600">info@wearably.com</p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Billed To</h3>
          <p className="font-bold">{receipt.employee_name}</p>
          <p>{receipt.employee_email}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Payment Details</h3>
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-gray-400" />
            <p>Paid with {receipt.payment_details.card_type} ending in {receipt.payment_details.last_four}</p>
          </div>
          <p className="text-sm text-gray-500">Transaction ID: {receipt.payment_details.transaction_id}</p>
          <p className="text-sm text-gray-500">Date Paid: {format(new Date(receipt.created_date), 'MMMM d, yyyy')}</p>
        </div>
      </section>

      <section>
        <h3 className="text-lg font-semibold text-gray-500 uppercase tracking-wider mb-3">Summary</h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <span>Order Subtotal</span>
            <span className="font-medium">${receipt.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <span>Tax</span>
            <span className="font-medium">${receipt.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-100 rounded mt-2">
            <span className="font-semibold">Total Paid</span>
            <span className="font-semibold">${receipt.total_amount.toFixed(2)}</span>
          </div>
        </div>
      </section>

      <footer className="text-center text-xs text-gray-400 mt-12 pt-4 border-t">
        <p>This is an automated receipt. If you have any questions, please contact support at info@wearably.com.</p>
        <p>Receipt for Order #{receipt.id}</p>
      </footer>
    </div>
  );
};

export default ReceiptTemplate1;