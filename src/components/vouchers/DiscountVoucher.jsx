import React from 'react';

const DiscountVoucher = ({ code }) => {
    if (!code) return null;

    let discountDescription = '';
    let itemsDescription = '';

    if (code.discount_type === 'PERCENTAGE') {
        discountDescription = `${code.discount_value}% OFF`;
    } else if (code.discount_type === 'MONEY') {
        discountDescription = `$${code.discount_value} OFF`;
    } else if (code.discount_type === 'FREE_ITEMS') {
        discountDescription = 'FREE ITEMS';
        const freeItems = code.free_items || [];
        itemsDescription = freeItems.map(item => 
            `${item.quantity} ${item.category}${item.quantity > 1 ? 's' : ''}`
        ).join(', ');
    }

    const voucherPage = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Discount Voucher - ${code.code}</title>
        <style>
          @page { size: letter; margin: 0.5in; }
          @media print { .download-btn { display: none; } }
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
            color: #000; background: #f5f5f5; margin: 0; padding: 20px; 
          }
          .voucher-container {
            max-width: 6in; margin: 0 auto; background: white;
            border: 3px dashed #0ea5e9; border-radius: 15px; padding: 40px;
            text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          }
          .voucher-header { margin-bottom: 30px; }
          .company-logo { font-size: 24px; font-weight: 700; color: #0ea5e9; margin-bottom: 10px; }
          .voucher-title { font-size: 32px; font-weight: 800; color: #333; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 2px; }
          .discount-amount { font-size: 48px; font-weight: 900; color: #dc2626; margin: 20px 0; text-shadow: 2px 2px 4px rgba(0,0,0,0.1); }
          .voucher-code { background: #f3f4f6; border: 2px solid #d1d5db; padding: 15px 25px; margin: 25px 0; border-radius: 8px; font-family: monospace; font-size: 24px; font-weight: 700; letter-spacing: 3px; }
          .code-label { font-size: 14px; color: #666; margin-bottom: 8px; text-transform: uppercase; }
          .items-description { font-size: 18px; color: #0ea5e9; font-weight: 600; margin: 15px 0; }
          .applicable-items { font-size: 14px; color: #666; margin: 20px 0; }
          .expiry-date { font-size: 16px; color: #dc2626; font-weight: 600; margin-top: 25px; }
          .decorative-border { width: 100%; height: 2px; background: linear-gradient(90deg, #0ea5e9, #dc2626, #0ea5e9); margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="voucher-container">
          <div class="voucher-header">
            <div class="company-logo">✦ DISCOUNT VOUCHER ✦</div>
            <div class="decorative-border"></div>
            <h1 class="voucher-title">Company Discount</h1>
          </div>

          <div class="discount-amount">${discountDescription}</div>
          
          ${itemsDescription ? `<div class="items-description">Includes: ${itemsDescription}</div>` : ''}

          <div class="code-label">Voucher Code</div>
          <div class="voucher-code">${code.code}</div>

          ${code.applicable_categories && code.applicable_categories.length > 0 ? 
            `<div class="applicable-items">Valid for: ${code.applicable_categories.join(', ')}</div>` : 
            '<div class="applicable-items">Valid for: All uniform items</div>'
          }

          ${code.expiration_date ? 
            `<div class="expiry-date">Expires: ${new Date(code.expiration_date).toLocaleDateString()}</div>` : 
            '<div class="expiry-date">No expiration date</div>'
          }
          
          <div class="decorative-border"></div>
        </div>
        
        <div style="text-align: center; margin-top: 20px;">
          <button class="download-btn" onclick="window.print()" style="background: #0ea5e9; color: white; padding: 12px 24px; border: none; border-radius: 8px; font-size: 16px; cursor: pointer;">
            Print Voucher
          </button>
        </div>
      </body>
    </html>
    `;

    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (printWindow) {
        printWindow.document.write(voucherPage);
        printWindow.document.close();
    }

    return null;
};

export default DiscountVoucher;