import React from "react";
import { format } from "date-fns";

export default function AdminReceipt({ order, onDownload }) {
  const generateAdminReceipt = () => {
    const receiptContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Admin Receipt - Order ${order.id}</title>
          <style>
            @page {
              size: letter;
              margin: 0.5in;
            }
            
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
              color: #000;
              background: #e5e5e5;
              margin: 0;
              padding: 20px;
              font-size: 13px;
              line-height: 1.4;
            }
            
            .page {
              max-width: 8.5in;
              min-height: 11in;
              margin: 0 auto 20px;
              background: white;
              padding: 40px;
              box-shadow: 0 0 10px rgba(0,0,0,0.1);
              page-break-after: always;
            }
            
            .header-section {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 30px;
            }
            
            .left-header h1 {
              font-size: 24px;
              font-weight: 600;
              margin-bottom: 6px;
            }
            
            .logo-section {
              display: flex;
              align-items: center;
              gap: 8px;
              margin-bottom: 25px;
              color: #0369a1;
            }
            
            .logo-text {
              font-size: 16px;
              font-weight: 600;
              color: #0369a1;
            }
            
            .right-header {
              text-align: right;
              font-size: 12px;
              color: #666;
              line-height: 1.5;
            }
            
            .right-header .company-name {
              font-size: 14px;
              font-weight: 600;
              color: #000;
              margin-bottom: 4px;
            }
            
            .billing-grid {
              display: grid;
              grid-template-columns: 1fr 1fr 1fr 1fr;
              gap: 30px;
              margin-bottom: 25px;
              padding-bottom: 20px;
              border-bottom: 1px solid #000;
            }
            
            .billing-block h3 {
              font-size: 10px;
              color: #666;
              font-weight: 400;
              margin-bottom: 8px;
            }
            
            .billing-block p {
              font-size: 12px;
              line-height: 1.4;
              color: #000;
            }
            
            .billing-block .primary {
              font-weight: 600;
              margin-bottom: 2px;
            }
            
            .amount-due {
              font-size: 18px !important;
              font-weight: 600;
            }
            
            .sample-badge {
              background: #dc2626;
              color: white;
              padding: 4px 12px;
              border-radius: 4px;
              font-size: 11px;
              font-weight: 500;
              display: inline-block;
              margin-top: 8px;
            }
            
            .items-table {
              width: 100%;
              border-collapse: collapse;
            }
            
            .items-table thead tr {
              border-bottom: 1px solid #ddd;
            }
            
            .items-table th {
              padding: 10px 0;
              text-align: left;
              font-size: 10px;
              font-weight: 400;
              color: #666;
              text-transform: uppercase;
            }
            
            .items-table th.text-center {
              text-align: center;
            }
            
            .items-table th.text-right {
              text-align: right;
            }
            
            .items-table td {
              padding: 10px 0;
              font-size: 12px;
              color: #000;
            }
            
            .items-table td.text-center {
              text-align: center;
            }
            
            .items-table td.text-right {
              text-align: right;
            }
            
            .totals-section {
              display: flex;
              justify-content: flex-end;
              margin-bottom: 30px;
            }
            
            .totals-box {
              width: 300px;
            }
            
            .total-line {
              display: grid;
              grid-template-columns: 1fr auto;
              gap: 30px;
              padding: 5px 0;
              font-size: 12px;
            }
            
            .total-line.subtotal {
              padding-top: 12px;
              border-top: 1px solid #ddd;
            }
            
            .total-line.grand-total {
              border-top: 2px solid #000;
              padding-top: 8px;
              margin-top: 8px;
              font-size: 14px;
              font-weight: 600;
            }
            
            .total-label {
              text-align: right;
            }
            
            .total-amount {
              text-align: right;
              min-width: 80px;
            }
            
            .footer-section {
              margin-top: 30px;
            }
            
            .footer-section h3 {
              font-size: 10px;
              color: #666;
              font-weight: 400;
              margin-bottom: 8px;
            }
            
            .footer-section p {
              font-size: 12px;
              line-height: 1.5;
              color: #666;
            }
            
            @media print {
              body {
                background: white;
                padding: 0;
              }
              
              .page {
                box-shadow: none;
                margin-bottom: 0;
                padding: 30px;
              }
            }
          </style>
        </head>
        <body>
          <div class="page">
            <div class="header-section">
              <div class="left-header">
                <div class="logo-section">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L13.09 8.26L19 7L18.74 9.74L15.5 12L18.74 14.26L19 17L13.09 15.74L12 22L10.91 15.74L5 17L5.26 14.26L8.5 12L5.26 9.74L5 7L10.91 8.26L12 2Z"/>
                  </svg>
                  <span class="logo-text">Stella Martina Uniforms</span>
                </div>
                <h1>Company Receipt</h1>
              </div>
              <div class="right-header">
                <div class="company-name">Professional Corporate Uniform Solutions</div>
                <p>1234 Business Ave<br>Corporate City, ST 12345<br>Phone: (555) 123-4567<br>Email: info@stellamartina.com</p>
              </div>
            </div>

            <div class="billing-grid">
              <div class="billing-block">
                <h3>BILL TO</h3>
                <p class="primary">${order.employee_name}</p>
                <p>${order.employee_email}</p>
                <p>Dept: ${order.department || 'N/A'}</p>
              </div>
              <div class="billing-block">
                <h3>RECEIPT #</h3>
                <p class="primary">${order.id}</p>
              </div>
              <div class="billing-block">
                <h3>DATE</h3>
                <p>${format(new Date(order.created_date), 'MM/dd/yyyy')}</p>
              </div>
              <div class="billing-block">
                <h3>COMPANY CHARGE</h3>
                <p class="amount-due">$${order.total_amount?.toFixed(2) || '0.00'}</p>
                <div class="sample-badge">ADMIN RECEIPT</div>
              </div>
            </div>

            <div class="items-section">
              <table class="items-table">
                <thead>
                  <tr>
                    <th>DESCRIPTION</th>
                    <th class="text-center">QTY</th>
                    <th class="text-right">RATE</th>
                    <th class="text-right">AMOUNT</th>
                  </tr>
                </thead>
                <tbody>
                  ${order.items?.map(item => `
                    <tr>
                      <td>
                        ${item.name || item.item_type}
                        ${item.size ? `<br><small>Size: ${item.size}</small>` : ''}
                        ${item.embroidery_name ? `<br><small>Embroidery: ${item.embroidery_name}</small>` : ''}
                      </td>
                      <td class="text-center">${item.quantity || 1}</td>
                      <td class="text-right">$${(item.unit_price || 0).toFixed(2)}</td>
                      <td class="text-right">$${((item.unit_price || 0) * (item.quantity || 1)).toFixed(2)}</td>
                    </tr>
                  `).join('') || '<tr><td colspan="4">No items found</td></tr>'}
                </tbody>
              </table>
            </div>

            <div class="totals-section">
              <div class="totals-box">
                <div class="total-line subtotal">
                  <div class="total-label">Subtotal:</div>
                  <div class="total-amount">$${order.total_amount?.toFixed(2) || '0.00'}</div>
                </div>
                <div class="total-line grand-total">
                  <div class="total-label">Company Total:</div>
                  <div class="total-amount">$${order.total_amount?.toFixed(2) || '0.00'}</div>
                </div>
              </div>
            </div>

            <div class="footer-section">
              <h3>NOTES</h3>
              <p>This order was paid for using company code: ${order.company_code_used || 'N/A'}</p>
              <p>Internal company charge for uniform expenses.</p>
            </div>
          </div>
          
          <script>
            window.addEventListener('load', function() {
              setTimeout(function() {
                window.print();
              }, 500);
            });
          </script>
        </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank', 'width=800,height=600,scrollbars=yes');
    if (printWindow) {
      printWindow.document.write(receiptContent);
      printWindow.document.close();
    }
  };

  return (
    <button onClick={generateAdminReceipt} className="text-red-600 hover:text-red-700">
      Download Admin Receipt
    </button>
  );
}