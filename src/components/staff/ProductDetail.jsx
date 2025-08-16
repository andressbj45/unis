
import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { User } from "@/api/entities";
import { Plus, ArrowLeft, Shirt } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

export default function ProductDetail({ item, onAddItem, onBack, defaultEmbroideryName = '' }) {
  const { toast } = useToast();
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [embroideryName, setEmbroideryName] = useState(defaultEmbroideryName);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (user && item) {
      // Define available sizes for the current item
      const availableSizes = item.sizes_pricing?.length > 0
        ? item.sizes_pricing.map(sp => sp.size)
        : ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

      let preferredSize = '';
      if (item.type === 'shirt' || item.type === 'jacket') {
        preferredSize = (user.default_top_size || 'M').trim();
      } else if (item.type === 'pants') {
        preferredSize = (user.default_bottom_size || 'M').trim();
      } else {
        preferredSize = (user.default_top_size || 'M').trim();
      }
      
      // Check if the user's preferred size is available for this specific item.
      if (availableSizes.includes(preferredSize)) {
        // If it is, set it as the selected size.
        setSelectedSize(preferredSize);
      } else {
        // If not, clear the selection to force the user to choose an available size.
        // This prevents the blank display issue.
        setSelectedSize('');
      }
    }
  }, [user, item]);

  const loadUser = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  if (!item) return null;

  const getSizePrice = (size) => {
    const sizeInfo = item.sizes_pricing?.find(sp => sp.size === size);
    return sizeInfo?.price || item.base_price;
  };
  
  const calculateItemPrice = (size) => {
    const basePrice = getSizePrice(size);
    const embroideryCost = (item.embroidery_required && item.embroidery_cost) ? item.embroidery_cost : 0;
    return basePrice + embroideryCost;
  };

  const currentPrice = selectedSize ? calculateItemPrice(selectedSize) : calculateItemPrice('');

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast({
        title: "Selection Required",
        description: "Please select a size for the item.",
        variant: "destructive",
      });
      return;
    }
    if (item.embroidery_required && !embroideryName.trim()) {
      toast({
        title: "Embroidery Name Required",
        description: "Please enter a name for embroidery.",
        variant: "destructive",
      });
      return;
    }
    onAddItem(item, selectedSize, quantity, embroideryName.trim());
    toast({
        title: "Item Added",
        description: `${quantity}x ${item.name} (${selectedSize}) added to your order.`,
        variant: "success",
    });
  };

  const availableSizes = item.sizes_pricing?.length > 0
    ? item.sizes_pricing.map(sp => sp.size)
    : ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

  return (
    <Card className="shadow-lg border-none">
      <CardContent className="p-8">
        <Button variant="ghost" onClick={onBack} className="mb-6 hover:bg-sky-50">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Catalog
        </Button>
        
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <div className="sticky top-6">
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-auto object-cover rounded-2xl shadow-lg"
              />
            </div>
          </div>
          
          <div className="space-y-8">
            <div>
              <Badge className="bg-sky-100 text-sky-800 capitalize mb-4 px-3 py-1">
                {item.type}
              </Badge>
              <h1 className="text-4xl font-bold text-gray-800 mb-4">{item.name}</h1>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-3xl font-bold text-sky-700">
                  ${currentPrice.toFixed(2)}
                </span>
                {user?.user_role === 'wearably_creator' && selectedSize && getSizePrice(selectedSize) !== item.base_price && (
                  <span className="text-lg text-gray-500 line-through">
                    ${item.base_price.toFixed(2)}
                  </span>
                )}
              </div>
              {user?.user_role === 'wearably_creator' && item.embroidery_cost > 0 && (
                <div className="bg-red-50 p-3 rounded-lg mb-4">
                  <p className="text-sm text-red-800">
                    <strong>Creator Info:</strong> Base Price is ${getSizePrice(selectedSize).toFixed(2)} + ${item.embroidery_cost.toFixed(2)} Embroidery
                  </p>
                </div>
              )}
              <p className="text-gray-600 text-lg leading-relaxed">
                {item.description || 'Professional uniform item crafted for comfort and durability.'}
              </p>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className="text-base font-semibold text-gray-700 mb-3 block">
                    Size <span className="text-red-500">*</span>
                  </Label>
                  <Select value={selectedSize} onValueChange={setSelectedSize}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSizes.map((size) => (
                        <SelectItem key={size} value={size} className="text-base">
                          <div className="flex justify-between items-center w-full">
                            <span>{size}</span>
                            <span className="ml-4 font-semibold text-sky-600">
                                ${calculateItemPrice(size).toFixed(2)}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label className="text-base font-semibold text-gray-700 mb-3 block">Quantity</Label>
                  <Input
                    type="number"
                    min="1"
                    max="10"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                    className="h-12"
                  />
                </div>
              </div>
              
              {item.embroidery_required && (
                  <div>
                    <Label htmlFor="embroidery" className="text-sm font-medium text-gray-700">
                      Name for Embroidery *
                    </Label>
                    <Input
                      id="embroidery"
                      type="text"
                      value={embroideryName}
                      onChange={(e) => setEmbroideryName(e.target.value)}
                      placeholder="Enter name for embroidery"
                      className="mt-1"
                      maxLength={20}
                    />
                  </div>
                )}
            </div>

            <div className="pt-6 border-t">
              <div className="flex items-center justify-between mb-4">
                <span className="text-lg text-gray-600">Total Price:</span>
                <span className="text-2xl font-bold text-gray-800">
                  ${(currentPrice * quantity).toFixed(2)}
                </span>
              </div>
              
              <Button
                onClick={handleAddToCart}
                className="w-full bg-sky-600 hover:bg-sky-700 h-14 text-lg font-semibold"
                disabled={!selectedSize || (item.embroidery_required && !embroideryName.trim())}
              >
                <Plus className="w-5 h-5 mr-2" />
                Add to Order
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
