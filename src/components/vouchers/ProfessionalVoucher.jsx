import React, { useState } from 'react';
import { useToast } from "@/components/ui/use-toast";
import { generateVoucherPDF } from "@/api/functions";
import { Download } from 'lucide-react';

const ProfessionalVoucher = ({ code, onClose }) => {
    const { toast } = useToast();
    const [isGenerating, setIsGenerating] = useState(false);

    if (!code) return null;

    const handleDownload = async () => {
        setIsGenerating(true);
        try {
            const { data } = await generateVoucherPDF({ codeId: code.id });
            const blob = new Blob([data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `voucher-${code.code}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
            toast({ title: "Voucher Downloaded" });
        } catch (error) {
            console.error("Error generating voucher PDF:", error);
            toast({ variant: "destructive", title: "Download Failed" });
        } finally {
            setIsGenerating(false);
        }
    };

    const {
        code: voucherCode = 'UNKNOWN',
        discount_type: discountType = 'PERCENTAGE',
        discount_value: discountValue = 0,
        free_items: freeItems = [],
        expiration_date: expirationDate,
    } = code;

    let discountDescription = '';
    let badgeColor = '#dc2626';
    if (discountType === 'PERCENTAGE') {
        discountDescription = `${discountValue}% OFF`;
        badgeColor = '#dc2626';
    } else if (discountType === 'MONEY') {
        discountDescription = `$${discountValue} OFF`;
        badgeColor = '#059669';
    } else if (discountType === 'FREE_ITEMS') {
        discountDescription = 'FREE ITEMS';
        badgeColor = '#7c3aed';
    }

    return (
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden" style={{ aspectRatio: '8.5/11' }}>
            {/* Letter size container */}
            <div className="p-12 h-full flex flex-col justify-between" style={{ minHeight: '11in' }}>
                
                {/* Header */}
                <div className="text-center">
                    <div className="text-sky-600 font-bold text-2xl mb-4">★ STELLA MARTINA UNIFORMS ★</div>
                    <div className="text-4xl font-black text-gray-800 mb-6">DISCOUNT VOUCHER</div>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col justify-center items-center border-4 border-dashed border-sky-300 rounded-2xl p-8 bg-gradient-to-br from-sky-50 to-blue-50">
                    <div className="inline-block text-white px-8 py-4 rounded-xl text-4xl font-black mb-8 transform -rotate-2" style={{ backgroundColor: badgeColor }}>
                        {discountDescription}
                    </div>
                    
                    <div className="mb-6 text-center">
                        <div className="text-sm text-gray-500 mb-2 uppercase tracking-wide">VOUCHER CODE</div>
                        <div className="bg-gray-100 border-3 border-gray-300 rounded-lg px-6 py-4 font-mono text-3xl font-bold tracking-widest">
                            {voucherCode}
                        </div>
                    </div>

                    {freeItems && freeItems.length > 0 && (
                        <div className="mb-6 text-center">
                            <div className="text-sm text-gray-500 mb-2">FREE ITEMS INCLUDED</div>
                            <div className="text-lg font-semibold text-gray-800">
                                {freeItems.map(item => `${item.quantity || 1} ${item.category || 'item'}`).join(', ')}
                            </div>
                        </div>
                    )}

                    <div className="text-lg text-red-600 font-semibold text-center">
                        {expirationDate ? `Expires: ${new Date(expirationDate).toLocaleDateString()}` : 'No expiration date'}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex gap-4 mt-8">
                    <button 
                        onClick={handleDownload} 
                        disabled={isGenerating} 
                        className="flex-1 bg-sky-600 text-white py-4 px-6 rounded-xl font-semibold hover:bg-sky-700 transition-colors duration-200 flex items-center justify-center gap-3 disabled:opacity-50 text-lg"
                    >
                        <Download className="w-6 h-6" />
                        {isGenerating ? 'Generating PDF...' : 'Save as PDF'}
                    </button>
                    {onClose && (
                        <button 
                            onClick={onClose} 
                            className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors duration-200 text-lg"
                        >
                            Close
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProfessionalVoucher;