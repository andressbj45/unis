import React from 'react';

const StaffReceiptPreview = ({ order }) => {
  const consolidateItems = (items = []) => {
    const consolidated = {};
    items.forEach(item => {
      const key = `${item.name}-${item.size}-${item.embroidery_name || ''}`;
      if (!consolidated[key]) consolidated[key] = { ...item, quantity: 0 };
      consolidated[key].quantity += item.quantity;
    });
    return Object.values(consolidated);
  };
  
  const consolidatedItems = consolidateItems(order.items);
  const subtotal = (order.items || []).reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
  const discountAmount = subtotal - order.total_amount;
  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });

  return (
    <div className="bg-white shadow-2xl max-w-4xl mx-auto" style={{ aspectRatio: '8.5/11', minHeight: '11in' }}>
      {/* Letter size container with proper padding */}
      <div className="p-12 h-full flex flex-col">
        
        {/* Header Section */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="text-xl font-semibold text-blue-700 mb-6">★ Stella Martina Uniforms</div>
            <h1 className="text-3xl font-semibold text-black">Receipt</h1>
          </div>
          <div className="text-right text-sm text-gray-600">
            <div className="mb-2 font-semibold">Professional Corporate Uniform Solutions</div>
            <p>1234 Business Ave<br/>Corporate City, ST 12345<br/>Phone: (555) 123-4567</p>
          </div>
        </div>

        {/* Billing Information Grid */}
        <div className="grid grid-cols-4 gap-8 mb-8 pb-6 border-b-2 border-black">
          <div>
            <h3 className="text-xs text-gray-600 uppercase mb-3 tracking-wide font-medium">Bill To</h3>
            <p className="text-sm font-semibold text-black mb-1">{order.employee_name}</p>
            <p className="text-sm text-black">{order.employee_email}</p>
            {order.department && <p className="text-sm text-gray-600">{order.department}</p>}
          </div>
          <div>
            <h3 className="text-xs text-gray-600 uppercase mb-3 tracking-wide font-medium">Receipt #</h3>
            <p className="text-sm font-bold text-black">{order.id}</p>
          </div>
          <div>
            <h3 className="text-xs text-gray-600 uppercase mb-3 tracking-wide font-medium">Date</h3>
            <p className="text-sm text-black">{formatDate(order.created_date)}</p>
          </div>
          <div>
            <h3 className="text-xs text-gray-600 uppercase mb-3 tracking-wide font-medium">Amount Due</h3>
            <p className="text-xl font-bold text-black">${order.total_amount.toFixed(2)}</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="flex-1 mb-8">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="py-3 text-left text-xs text-gray-600 uppercase tracking-wide font-medium">Description</th>
                <th className="py-3 text-center text-xs text-gray-600 uppercase tracking-wide font-medium">Qty</th>
                <th className="py-3 text-right text-xs text-gray-600 uppercase tracking-wide font-medium">Rate</th>
                <th className="py-3 text-right text-xs text-gray-600 uppercase tracking-wide font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {consolidatedItems.map((item, i) => (
                <tr key={i} className="border-b border-gray-200">
                  <td className="py-4">
                    <div className="text-sm font-medium text-black">{item.name}</div>
                    <div className="text-xs text-gray-600 mt-1">Size: {item.size}</div>
                    {item.embroidery_name && (
                      <div className="text-xs text-gray-600">Embroidery: {item.embroidery_name}</div>
                    )}
                  </td>
                  <td className="py-4 text-center text-sm text-black">{item.quantity}</td>
                  <td className="py-4 text-right text-sm text-black">${item.unit_price.toFixed(2)}</td>
                  <td className="py-4 text-right text-sm font-medium text-black">${(item.unit_price * item.quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals Section */}
        <div className="flex justify-end">
          <div className="w-80">
            <div className="border-t-2 border-gray-300 pt-4">
              <div className="flex justify-between items-center py-2 text-sm">
                <span className="text-gray-700">Subtotal:</span>
                <span className="font-medium text-black">${subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between items-center py-2 text-sm">
                  <span className="text-gray-700">Discount:</span>
                  <span className="font-medium text-red-600">-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t-2 border-black pt-3 mt-3">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-black">Total:</span>
                  <span className="text-xl font-bold text-black">${order.total_amount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-xs text-gray-600 uppercase mb-3 tracking-wide font-medium">Notes</h3>
          <p className="text-sm text-black">Thank you for choosing Stella Martina Uniforms for your professional apparel needs!</p>
          <div className="mt-4 text-xs text-gray-500">
            <p>Questions about your order? Contact us at support@stellamartina.com or (555) 123-4567</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffReceiptPreview;