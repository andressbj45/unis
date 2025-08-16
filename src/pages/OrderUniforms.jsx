
import React, { useState, useEffect } from "react";
import { UniformOrder } from "@/api/entities";
import { User } from "@/api/entities";
import { Catalog } from "@/api/entities";
import { DiscountCode } from "@/api/entities";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useToast } from "@/components/ui/use-toast";
import { createStripeCheckout } from "@/api/functions";
import { Button } from "@/components/ui/button";

import CatalogGrid from "../components/staff/CatalogGrid";
import ProductDetail from "../components/staff/ProductDetail";
import OrderSummary from "../components/staff/OrderSummary";
import PaymentOptions from "../components/staff/PaymentOptions";
import ShippingOptions from "../components/staff/ShippingOptions";

export default function OrderUniforms() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedItems, setSelectedItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('company_code');
  const [companyCode, setCompanyCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(null);
  const [shippingClinic, setShippingClinic] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [user, setUser] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [viewingItemId, setViewingItemId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [userEmbroideryName, setUserEmbroideryName] = useState('');

  const itemsPerPage = 6;

  useEffect(() => {
    loadUser();
    loadCatalog();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      setUserEmbroideryName(userData.embroidery_name || '');
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const loadCatalog = async () => {
    setIsLoadingCatalog(true);
    try {
      const catalogData = await Catalog.list();
      setCatalog(catalogData);
    } catch (error) {
      console.error("Error loading catalog:", error);
    }
    setIsLoadingCatalog(false);
  };

  const addItem = (catalogItem, size, quantity, embroideryName) => {
    const basePrice = catalogItem.sizes_pricing?.find(sp => sp.size === size)?.price || catalogItem.base_price;
    const embroideryCost = (catalogItem.embroidery_required && catalogItem.embroidery_cost) ? catalogItem.embroidery_cost : 0;
    const unitPrice = basePrice + embroideryCost;

    const newItem = {
      id: Date.now(),
      catalog_id: catalogItem.id,
      item_type: catalogItem.type,
      name: catalogItem.name,
      size,
      quantity,
      embroidery_name: catalogItem.embroidery_required ? embroideryName : null,
      unit_price: unitPrice,
      total: unitPrice * quantity,
      image: catalogItem.image,
      sku: catalogItem.sku
    };
    setSelectedItems(prev => [...prev, newItem]);
    setViewingItemId(null);
    toast({ title: `${newItem.name} added to cart!` });
  };

  const removeItem = (itemId) => {
    setSelectedItems(prev => prev.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeItem(itemId);
      return;
    }
    setSelectedItems(prev =>
      prev.map(item =>
        item.id === itemId
          ? { ...item, quantity: newQuantity, total: item.unit_price * newQuantity }
          : item
      )
    );
  };

  const calculateTotal = () => {
    const subtotal = selectedItems.reduce((sum, item) => sum + item.total, 0);
    if (paymentMethod !== 'company_code' || !appliedDiscount) {
      return { total: subtotal, subtotal: subtotal, discountAmount: 0 };
    }

    let discountAmount = 0;
    const applicableCategories = appliedDiscount.applicable_categories || [];
    const applicableItems = applicableCategories.length > 0
        ? selectedItems.filter(item => applicableCategories.includes(item.item_type))
        : selectedItems;

    if (appliedDiscount.discount_type === 'PERCENTAGE') {
        const applicableSubtotal = applicableItems.reduce((sum, item) => sum + item.total, 0);
        discountAmount = applicableSubtotal * (appliedDiscount.discount_value / 100);
    } else if (appliedDiscount.discount_type === 'MONEY') {
        discountAmount = appliedDiscount.discount_value;
    } else if (appliedDiscount.discount_type === 'FREE_ITEMS') {
        const freeItemsConfig = appliedDiscount.free_items || [];
        let itemsToDiscount = [];

        freeItemsConfig.forEach(config => {
            const categoryItems = selectedItems
                .filter(item => item.item_type === config.category)
                .flatMap(item => Array(item.quantity).fill({ ...item, quantity: 1 }));

            categoryItems.sort((a, b) => a.unit_price - b.unit_price);
            itemsToDiscount.push(...categoryItems.slice(0, config.quantity));
        });

        discountAmount = itemsToDiscount.reduce((sum, item) => sum + item.unit_price, 0);
    }

    const total = Math.max(0, subtotal - discountAmount);
    return { total, subtotal, discountAmount };
  };

  const handleApplyCode = async () => {
    if (!companyCode) {
        toast({ variant: "destructive", title: "Please enter a code" });
        return;
    }
    try {
        const matchingCodes = await DiscountCode.filter({ code: companyCode.toUpperCase() });
        const validCode = matchingCodes.find(code =>
            code.is_active &&
            (!code.expiration_date || new Date(code.expiration_date) >= new Date())
        );

        if (validCode) {
            setAppliedDiscount(validCode);
            toast({ title: "Code Applied!", description: "Your discount has been applied to the total." });
        } else {
            setAppliedDiscount(null);
            toast({ variant: "destructive", title: "Invalid Code", description: "This code is not valid or has expired." });
        }
    } catch (error) {
        console.error("Error validating code:", error);
        toast({ variant: "destructive", title: "Validation Error", description: "Could not validate your code." });
    }
  };

  const submitOrder = async () => {
    if (selectedItems.length === 0) {
      toast({ variant: "destructive", title: "Your cart is empty." });
      return;
    }

    if (paymentMethod === 'company_code' && !appliedDiscount) {
        toast({ variant: "destructive", title: "Invalid Code", description: "Please apply a valid company code." });
        return;
    }
    if (!shippingClinic && !user?.primary_clinic) {
      toast({ variant: "destructive", title: "Please select a shipping location." });
      return;
    }

    setIsSubmitting(true);

    if (paymentMethod === 'stripe') {
      try {
        const checkoutItems = selectedItems.map(item => ({
          name: item.name,
          description: `Size: ${item.size}${item.embroidery_name ? `, Embroidery: ${item.embroidery_name}` : ''}`,
          amount: Math.round(item.unit_price * 100),
          quantity: item.quantity
        }));

        const { data } = await createStripeCheckout({
          items: checkoutItems,
          userEmail: user.email
        });
        const url = data?.url;

        if (url) {
          window.location.href = url;
        } else {
          toast({ variant: "destructive", title: "Could not initiate Stripe checkout." });
          setIsSubmitting(false);
        }
      } catch (error) {
        console.error("Stripe checkout error:", error);
        toast({ variant: "destructive", title: "Error creating Stripe session." });
        setIsSubmitting(false);
      }
      return;
    }

    // Handle company_code and dummy payment methods
    try {
      const orderData = {
        employee_email: user.email,
        employee_name: user.full_name,
        department: user.department || '',
        order_type: 'individual',
        items: selectedItems.map(({ id, total, image, ...rest }) => rest),
        total_amount: calculateTotal().total,
        payment_method: paymentMethod,
        company_code_used: paymentMethod === 'company_code' ? companyCode : null,
        shipping_location: shippingClinic || user.primary_clinic,
        status: 'pending'
      };

      const newOrder = await UniformOrder.create(orderData);
      
      // Redirect to dummy confirmation page for non-Stripe payments
      navigate(createPageUrl("DummyOrderConfirmation"), { replace: true });

    } catch (error) {
      console.error("Order submission error:", error);
      toast({ variant: "destructive", title: "Failed to place order." });
      setIsSubmitting(false);
    }
  };

  const { total, subtotal, discountAmount } = calculateTotal();
  const paginatedCatalog = catalog.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const viewingItem = catalog.find(item => item.id === viewingItemId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-gray-50">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Order Uniforms</h1>
        <p className="text-gray-600 mb-8">Select your items and proceed to checkout.</p>

        {viewingItemId ? (
          <ProductDetail
            item={viewingItem}
            onAddItem={addItem}
            onBack={() => setViewingItemId(null)}
            defaultEmbroideryName={userEmbroideryName}
          />
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <CatalogGrid
                catalog={paginatedCatalog}
                onSelectItem={setViewingItemId}
                isLoading={isLoadingCatalog}
                currentPage={currentPage}
                totalPages={Math.ceil(catalog.length / itemsPerPage)}
                onPageChange={setCurrentPage}
              />
            </div>
            <div className="space-y-8">
              <OrderSummary
                items={selectedItems}
                onRemove={removeItem}
                onUpdateQuantity={updateQuantity}
                total={total}
                subtotal={subtotal}
                discountAmount={discountAmount}
                appliedDiscount={appliedDiscount}
              />
              <ShippingOptions
                selectedClinic={shippingClinic}
                onClinicChange={setShippingClinic}
              />
              <PaymentOptions
                paymentMethod={paymentMethod}
                onPaymentMethodChange={setPaymentMethod}
                companyCode={companyCode}
                onCompanyCodeChange={setCompanyCode}
                onApplyCode={handleApplyCode}
                appliedDiscount={appliedDiscount}
              />
              <Button
                onClick={submitOrder}
                disabled={isSubmitting || selectedItems.length === 0}
                className="w-full h-14 text-lg bg-sky-600 hover:bg-sky-700"
              >
                {isSubmitting ? 'Placing Order...' : `Place Order`}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
