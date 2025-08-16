import React from 'react';
import { format } from 'date-fns';
import { Shirt } from 'lucide-react';

const InvoiceTemplate1 = ({ order }) => {
  return (
    <div className="bg-white p-8 font-sans text-gray-800">
      <header className="flex justify-between items-start pb-6 border-b-2 border-red-600">
        <div>
          <h1 className="text-4xl font-bold text-red-600">INVOICE</h1>
          <p className="text-gray-500">Invoice #: {order.id}</p>
        </div>
        <div className="text-right">
          <div className="flex items-center justify-end gap-2">
            <Shirt className="w-8 h-8 text-red-600" />
            <h2 className="text-2xl font-bold">Stella Martina Uniforms</h2>
          </div>
          <p className="text-sm text-gray-600">Corporate Uniform Solutions</p>
          <p className="text-sm text-gray-500">info@wearably.com</p>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-8 my-8">
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Bill To</h3>
          <p className="font-bold text-lg">{order.employee_name}</p>
          <p>{order.employee_email}</p>
          <p>{order.shipping_location}</p>
        </div>
        <div className="text-right">
          <div className="mb-4">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Date Issued</p>
            <p className="font-medium">{format(new Date(order.created_date), 'MMMM d, yyyy')}</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Status</p>
            <p className="font-medium capitalize">{order.status}</p>
          </div>
        </div>
      </section>

      <section>
        <table className="w-full">
          <thead className="bg-red-50 text-red-800">
            <tr>
              <th className="text-left font-semibold p-3">Description</th>
              <th className="font-semibold p-3 w-24">Qty</th>
              <th className="font-semibold p-3 w-32 text-right">Unit Price</th>
              <th className="font-semibold p-3 w-32 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <tr key={index} className="border-b">
                <td className="p-3">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-500">Size: {item.size}</p>
                </td>
                <td className="p-3 text-center">{item.quantity}</td>
                <td className="p-3 text-right">${item.unit_price.toFixed(2)}</td>
                <td className="p-3 text-right">${item.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="grid grid-cols-2 mt-8">
        <div className="text-gray-600">
          <h4 className="font-semibold mb-2">Notes</h4>
          <p className="text-sm">Thank you for your business!</p>
        </div>
        <div className="text-right space-y-2">
          <div className="flex justify-between">
            <span className="font-semibold text-gray-600">Subtotal:</span>
            <span>${order.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold text-gray-600">Tax (8%):</span>
            <span>${order.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xl font-bold text-red-600 border-t-2 border-red-600 pt-2 mt-2">
            <span>Total:</span>
            <span>${order.total_amount.toFixed(2)}</span>
          </div>
        </div>
      </section>
      
      <footer className="text-center text-xs text-gray-400 mt-12 pt-4 border-t">
        <p>If you have any questions, please contact us at info@wearably.com.</p>
      </footer>
    </div>
  );
};

export default InvoiceTemplate1;