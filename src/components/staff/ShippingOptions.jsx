import React, { useState, useEffect } from "react";
import { Location } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Truck } from "lucide-react";

export default function ShippingOptions({ shippingClinic, setShippingClinic }) {
  const [locations, setLocations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLocations();
  }, []);

  const loadLocations = async () => {
    try {
      const locationData = await Location.list();
      setLocations(locationData);
    } catch (error) {
      console.error("Error loading locations:", error);
    }
    setIsLoading(false);
  };

  return (
    <Card className="shadow-lg border-none">
      <CardHeader>
        <CardTitle className="text-lg text-slate-900 flex items-center gap-2">
          <Truck className="w-5 h-5" />
          Shipping Information
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Label htmlFor="shipping-clinic" className="text-base font-medium mb-3 block">
          Delivery Location <span className="text-red-500">*</span>
        </Label>
        <Select value={shippingClinic} onValueChange={setShippingClinic}>
          <SelectTrigger id="shipping-clinic" className="h-12">
            <SelectValue placeholder="Select a clinic for delivery..." />
          </SelectTrigger>
          <SelectContent>
            {isLoading ? (
              <SelectItem value={null} disabled>Loading locations...</SelectItem>
            ) : locations.length === 0 ? (
              <SelectItem value={null} disabled>No locations available</SelectItem>
            ) : (
              locations.map((location) => (
                <SelectItem key={location.id} value={location.name}>
                  {location.name}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
        <p className="text-sm text-gray-500 mt-2">
          Your uniforms will be delivered to the selected clinic location
        </p>
      </CardContent>
    </Card>
  );
}