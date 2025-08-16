import React from 'react';
import { format } from 'date-fns';

const IndividualInvoice = ({ order }) => {
  if (!order) return null;

  return (
    `<!DOCTYPE html>
    <html>
      <head>
        <title>Receipt - Order ${order.id}</title>
        <style>
          @page {
            size: letter;
            margin: 0.5in;
          }
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #000; background: #f5f5f5; margin: 0; padding: 20px; font-size: 13px; line-height: 1.4; }
          .receipt-wrapper { width: 8.5in; min-height: 11in; margin: 0 auto; background: white; padding: 0.5in; box-shadow: 0 0 10px rgba(0,0,0,0.1); position: relative; }
          .header-section { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #000; }
          .receipt-title { font-size: 28px; font-weight: 600; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 2px; }
          .logo-section { display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 10px; color: #0369a1; }
          .logo-text { font-size: 20px; font-weight: 600; color: #0369a1; }
          .company-info { font-size: 12px; color: #666; line-height: 1.5; }
          .receipt-meta { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .meta-left, .meta-right { font-size: 12px; }
          .meta-label { font-weight: 600; color: #666; text-transform: uppercase; font-size: 10px; margin-bottom: 5px; }
          .transaction-details { background: #f8f8f8; padding: 20px; border-radius: 5px; margin-bottom: 30px; }
          .detail-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; }
          .detail-label { color: #666; }
          .items-section { margin-bottom: 30px; }
          .section-title { font-size: 12px; font-weight: 600; text-transform: uppercase; color: #666; margin-bottom: 15px; padding-bottom: 5px; border-bottom: 1px solid #ddd; }
          .receipt-items { margin-bottom: 20px; }
          .item-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f0f0f0; font-size: 13px; }
          .item-description { flex: 1; }
          .item-amount { font-weight: 600; min-width: 80px; text-align: right; }
          .totals-section { border-top: 2px solid #000; padding-top: 20px; margin-bottom: 40px; }
          .total-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px; }
          .total-row.grand-total { font-size: 18px; font-weight: 600; margin-top: 10px; padding-top: 10px; border-top: 1px solid #ddd; }
          .receipt-footer { text-align: center; margin-top: auto; padding-top: 30px; }
          .thank-you { font-size: 16px; font-weight: 600; margin-bottom: 10px; }
          .footer-text { font-size: 12px; color: #666; line-height: 1.6; }
        </style>
      </head>
      <body>
        <div class="receipt-wrapper">
          <div class="header-section">
            <h1 class="receipt-title">INVOICE</h1>
            <div class="logo-section">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L13.09 8.26L19 7L18.74 9.74L15.5 12L18.74 14.26L19 17L13.09 15.74L12 22L10.91 15.74L5 17L5.26 14.26L8.5 12L5.26 9.74L5 7L10.91 8.26L12 2Z"/></svg>
              <span class="logo-text">Stella Martina Uniforms</span>
            </div>
            <div class="company-info">1234 Business Ave, Corporate City, ST 12345<br/>Phone: (555) 123-4567 | Email: info@stellamartina.com</div>
          </div>
          <div class="receipt-meta">
            <div class="meta-left">
              <div class="meta-label">Invoice Number</div>
              <div><strong>INV-${order.id}</strong></div>
              <div style="margin-top: 10px;"><div class="meta-label">Date</div><div>${format(new Date(order.created_date), 'MMMM d, yyyy')}</div></div>
            </div>
            <div class="meta-right" style="text-align: right;">
              <div class="meta-label">Customer</div>
              <div><strong>${order.employee_name}</strong></div>
              <div>${order.employee_email}</div>
            </div>
          </div>
          <div class="items-section">
            <div class="section-title">Order Summary</div>
            <div class="receipt-items">
              ${order.items.map(item => `
                <div class="item-row">
                  <div class="item-description">
                    ${item.quantity} x ${item.name || item.item_type}
                    ${item.size ? `<div style="font-size:11px; color:#666;">Size: ${item.size}</div>` : ''}
                    ${item.embroidery_name ? `<div style="font-size:11px; color:#666;">Embroidery: ${item.embroidery_name}</div>` : ''}
                  </div>
                  <div class="item-amount">$${(item.unit_price * item.quantity).toFixed(2)}</div>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="totals-section">
            <div class="total-row grand-total">
              <div>Total</div>
              <div>$${order.total_amount.toFixed(2)}</div>
            </div>
          </div>
          <div class="receipt-footer">
            <div class="thank-you">Thank You!</div>
            <div class="footer-text">
              For questions concerning this invoice, please contact<br/>Stella Martina Uniforms at info@stellamartina.com
            </div>
          </div>
        </div>
      </body>
    </html>`
  );
};

export default IndividualInvoice;