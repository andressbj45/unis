import React from 'react';

const ClinicQuotePreview = ({ order }) => {
  const isInvoice = ['approved', 'shipped', 'delivered'].includes(order.status);
  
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
        
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-blue-700">★ Stella Martina Uniforms</h1>
          <h2 className="text-2xl font-semibold text-gray-800 mt-2">{isInvoice ? 'INVOICE' : 'QUOTE'}</h2>
          <div className="text-sm text-gray-600 mt-2">Professional Corporate Uniform Solutions</div>
        </div>
        
        {/* Order Information Grid */}
        <div className="grid grid-cols-2 gap-12 mb-10">
          <div>
            <h3 className="text-lg font-bold text-gray-800 border-b-2 border-blue-600 pb-2 mb-4">Order Information</h3>
            <div className="space-y-2">
              <p><span className="font-semibold">Order ID:</span> {order.id}</p>
              <p><span className="font-semibold">Clinic:</span> {order.clinic_name}</p>
              <p><span className="font-semibold">Staff Count:</span> {order.staff_count}</p>
              <p><span className="font-semibold">Date:</span> {formatDate(order.created_date)}</p>
              <p><span className="font-semibold">Status:</span> <span className="capitalize">{order.status}</span></p>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800 border-b-2 border-blue-600 pb-2 mb-4">Manager Information</h3>
            <div className="space-y-2">
              <p><span className="font-semibold">Name:</span> {order.employee_name}</p>
              <p><span className="font-semibold">Email:</span> {order.employee_email}</p>
              {order.contact_phone && <p><span className="font-semibold">Phone:</span> {order.contact_phone}</p>}
            </div>
          </div>
        </div>

        {/* Items Table (if invoice) or placeholder */}
        {isInvoice ? (
          <>
            <div className="flex-1 mb-8">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b-2 border-gray-300 bg-gray-50">
                    <th className="py-3 px-4 text-left text-xs text-gray-600 uppercase tracking-wide font-medium">Description</th>
                    <th className="py-3 px-4 text-center text-xs text-gray-600 uppercase tracking-wide font-medium">Qty</th>
                    <th className="py-3 px-4 text-right text-xs text-gray-600 uppercase tracking-wide font-medium">Rate</th>
                    <th className="py-3 px-4 text-right text-xs text-gray-600 uppercase tracking-wide font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {consolidatedItems.map((item, i) => (
                    <tr key={i} className="border-b border-gray-200">
                      <td className="py-4 px-4">
                        <div className="text-sm font-medium text-black">{item.name}</div>
                        <div className="text-xs text-gray-600 mt-1">Size: {item.size}</div>
                        {item.embroidery_name && (
                          <div className="text-xs text-gray-600">Embroidery: {item.embroidery_name}</div>
                        )}
                      </td>
                      <td className="py-4 px-4 text-center text-sm text-black">{item.quantity}</td>
                      <td className="py-4 px-4 text-right text-sm text-black">${item.unit_price.toFixed(2)}</td>
                      <td className="py-4 px-4 text-right text-sm font-medium text-black">${(item.unit_price * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Section */}
            <div className="flex justify-end mb-8">
              <div className="w-80">
                <div className="border-t-2 border-gray-300 pt-4">
                  <div className="flex justify-between items-center py-2 text-sm">
                    <span className="text-gray-700">Subtotal:</span>
                    <span className="font-medium text-black">${subtotal.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between items-center py-2 text-sm">
                      <span className="text-gray-700">Clinic Discount:</span>
                      <span className="font-medium text-green-600">-${discountAmount.toFixed(2)}</span>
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
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-8 text-center max-w-md">
              <h3 className="text-xl font-semibold text-blue-800 mb-4">Quote Pending Approval</h3>
              <p className="text-blue-700 mb-4">This quote contains {consolidatedItems.length} different uniform items for your clinic.</p>
              <p className="text-sm text-blue-600">Detailed pricing and final invoice will be provided upon approval.</p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="border-t-2 border-gray-200 pt-6">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">Terms & Conditions</h4>
              <p className="text-xs text-gray-600">
                • Payment due within 30 days of invoice date<br/>
                • Clinic discount applied as shown<br/>
                • Custom embroidery included where specified
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">Contact Information</h4>
              <p className="text-xs text-gray-600">
                Questions? Contact us at:<br/>
                Email: support@stellamartina.com<br/>
                Phone: (555) 123-4567
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClinicQuotePreview;