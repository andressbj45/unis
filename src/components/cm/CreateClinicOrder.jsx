import React, { useState, useEffect } from "react";
import { UniformOrder } from "@/api/entities";
import { Catalog } from "@/api/entities";
import { User } from "@/api/entities";
import { Location } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, Users, Package } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function CreateClinicOrder({ onBack }) {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState([]);
  const [locations, setLocations] = useState([]);
  const [user, setUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Section 1: Shipping & Contact
  const [shippingLocation, setShippingLocation] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState(''); // Added phone field
  
  // Section 2: Set Definitions
  const [maleSetDefinition, setMaleSetDefinition] = useState([]);
  const [femaleSetDefinition, setFemaleSetDefinition] = useState([]);
  
  // Section 3: Staff List
  const [staffList, setStaffList] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [catalogData, locationsData, userData] = await Promise.all([
        Catalog.list(),
        Location.list(),
        User.me()
      ]);
      setCatalog(catalogData);
      setLocations(locationsData);
      setUser(userData);
      
      // Pre-populate contact fields with manager's info (not phone)
      setContactName(userData.full_name || '');
      setContactEmail(userData.email || '');
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  // Section 2: Set Definition Functions
  const addItemToSet = (setType) => {
    const newItem = { 
      id: Date.now(),
      catalog_id: '', 
      name: '', 
      quantity: 1 
    };
    if (setType === 'male') {
      setMaleSetDefinition(prev => [...prev, newItem]);
    } else {
      setFemaleSetDefinition(prev => [...prev, newItem]);
    }
  };

  const updateSetItem = (setType, index, field, value) => {
    const updateFunction = setType === 'male' ? setMaleSetDefinition : setFemaleSetDefinition;
    
    updateFunction(prev => prev.map((item, i) => {
      if (i === index) {
        if (field === 'catalog_id') {
          const selectedCatalogItem = catalog.find(cat => cat.id === value);
          return { 
            ...item, 
            catalog_id: value, 
            name: selectedCatalogItem?.name || '' 
          };
        }
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const removeSetItem = (setType, index) => {
    const updateFunction = setType === 'male' ? setMaleSetDefinition : setFemaleSetDefinition;
    updateFunction(prev => prev.filter((_, i) => i !== index));
  };

  // Section 3: Staff Functions
  const addStaffMember = () => {
    const newStaff = {
      id: Date.now(),
      name: '',
      gender: 'female',
      embroidery_name: '',
      sizes: {}
    };
    setStaffList(prev => [...prev, newStaff]);
  };

  const updateStaffMember = (index, field, value) => {
    setStaffList(prev => prev.map((staff, i) => 
      i === index ? { ...staff, [field]: value } : staff
    ));
  };

  const updateStaffSize = (staffIndex, itemName, size) => {
    setStaffList(prev => prev.map((staff, i) => 
      i === staffIndex 
        ? { ...staff, sizes: { ...staff.sizes, [itemName]: size } }
        : staff
    ));
  };

  const removeStaffMember = (index) => {
    setStaffList(prev => prev.filter((_, i) => i !== index));
  };

  // Section 4: Calculations
  const calculateTotals = () => {
    const totalStaff = staffList.length;
    let totalGarments = 0;
    
    staffList.forEach(staff => {
      const setDef = staff.gender === 'male' ? maleSetDefinition : femaleSetDefinition;
      setDef.forEach(item => {
        totalGarments += item.quantity || 0;
      });
    });
    
    return { totalStaff, totalGarments };
  };

  const submitOrder = async () => {
    if (!shippingLocation || !contactName || !contactEmail || staffList.length === 0) {
      toast({ 
        variant: "destructive", 
        title: "Missing Information", 
        description: "Please fill in all required fields and add at least one staff member." 
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Build items array from staff list and set definitions
      const items = [];
      
      staffList.forEach(staff => {
        const setDef = staff.gender === 'male' ? maleSetDefinition : femaleSetDefinition;
        setDef.forEach(setItem => {
          items.push({
            catalog_id: setItem.catalog_id,
            name: setItem.name,
            item_type: catalog.find(c => c.id === setItem.catalog_id)?.type || '',
            size: staff.sizes[setItem.name] || '',
            quantity: setItem.quantity || 1,
            embroidery_name: staff.embroidery_name,
            unit_price: 0, // No prices on manager side
            total: 0
          });
        });
      });

      const orderData = {
        employee_email: user.email,
        employee_name: user.full_name,
        department: user.department || '',
        order_type: 'clinic',
        clinic_name: locations.find(l => l.id === shippingLocation)?.name || shippingLocation,
        staff_count: staffList.length,
        shipping_location: shippingLocation,
        contact_name: contactName,
        contact_email: contactEmail,
        contact_phone: contactPhone, // Include phone in order data
        male_set_definition: maleSetDefinition,
        female_set_definition: femaleSetDefinition,
        staff_list: staffList,
        items: items,
        total_amount: 0, // No pricing shown for clinic quotes
        status: 'pending',
        payment_method: 'pay_by_invoice'
      };

      const createdOrder = await UniformOrder.create(orderData);
      toast({ 
        title: "Order Created Successfully!", 
        description: "Your clinic order has been submitted for approval."
      });
      
      // Redirect to clinic order confirmation page
      navigate(createPageUrl(`ClinicOrderConfirmation?orderId=${createdOrder.id}`));
      
    } catch (error) {
      console.error("Error creating clinic order:", error);
      toast({ 
        variant: "destructive", 
        title: "Order Failed", 
        description: "There was an error creating your order. Please try again."
      });
    }
    setIsSubmitting(false);
  };

  const { totalStaff, totalGarments } = calculateTotals();

  return (
    <div className="space-y-8">
      {/* Section 1: Shipping & Contact Details */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Shipping & Contact Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Shipping Location *</Label>
            <Select value={shippingLocation} onValueChange={setShippingLocation}>
              <SelectTrigger>
                <SelectValue placeholder="Select clinic location for shipping" />
              </SelectTrigger>
              <SelectContent>
                {locations.map(location => (
                  <SelectItem key={location.id} value={location.id}>
                    {location.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Contact Person Name *</Label>
              <Input
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Contact person name"
              />
            </div>
            <div>
              <Label>Contact Person Email *</Label>
              <Input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="Contact person email"
              />
            </div>
            <div>
              <Label>Contact Person Phone</Label>
              <Input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="Contact person phone (optional)"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Define Uniform Sets */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle>Define Uniform Sets</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Male Set Definition */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-gray-800">Male Set Definition</h3>
              <Button 
                size="sm" 
                onClick={() => addItemToSet('male')}
                className="bg-gray-600 hover:bg-gray-700"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Item
              </Button>
            </div>
            <div className="space-y-2">
              {maleSetDefinition.map((item, index) => (
                <div key={item.id} className="flex gap-2 items-center">
                  <Select
                    value={item.catalog_id}
                    onValueChange={(value) => updateSetItem('male', index, 'catalog_id', value)}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select uniform item" />
                    </SelectTrigger>
                    <SelectContent>
                      {catalog.map(catalogItem => (
                        <SelectItem key={catalogItem.id} value={catalogItem.id}>
                          {catalogItem.name} ({catalogItem.type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateSetItem('male', index, 'quantity', parseInt(e.target.value))}
                    className="w-20"
                    placeholder="Qty"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeSetItem('male', index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Female Set Definition */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-gray-800">Female Set Definition</h3>
              <Button 
                size="sm" 
                onClick={() => addItemToSet('female')}
                className="bg-gray-600 hover:bg-gray-700"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Item
              </Button>
            </div>
            <div className="space-y-2">
              {femaleSetDefinition.map((item, index) => (
                <div key={item.id} className="flex gap-2 items-center">
                  <Select
                    value={item.catalog_id}
                    onValueChange={(value) => updateSetItem('female', index, 'catalog_id', value)}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select uniform item" />
                    </SelectTrigger>
                    <SelectContent>
                      {catalog.map(catalogItem => (
                        <SelectItem key={catalogItem.id} value={catalogItem.id}>
                          {catalogItem.name} ({catalogItem.type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateSetItem('female', index, 'quantity', parseInt(e.target.value))}
                    className="w-20"
                    placeholder="Qty"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeSetItem('female', index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 3: Add Staff & Customize Uniforms */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Add Staff & Customize Uniforms ({staffList.length})
            </CardTitle>
            <Button 
              onClick={addStaffMember}
              className="bg-green-600 hover:bg-green-700"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Staff Member
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {staffList.map((staff, staffIndex) => (
              <div key={staff.id} className="p-4 border rounded-lg bg-gray-50">
                <div className="flex justify-between items-start mb-3">
                  <div className="grid grid-cols-3 gap-3 flex-1">
                    <Input
                      placeholder="Staff name *"
                      value={staff.name}
                      onChange={(e) => updateStaffMember(staffIndex, 'name', e.target.value)}
                    />
                    <Input
                      placeholder="Embroidery name"
                      value={staff.embroidery_name}
                      onChange={(e) => updateStaffMember(staffIndex, 'embroidery_name', e.target.value)}
                    />
                    <Select
                      value={staff.gender}
                      onValueChange={(value) => updateStaffMember(staffIndex, 'gender', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeStaffMember(staffIndex)}
                    className="text-red-600 hover:text-red-700 ml-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                
                {/* Dynamic Size Selection */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-600">Sizes for uniform items:</p>
                  {(staff.gender === 'male' ? maleSetDefinition : femaleSetDefinition).map((setItem, itemIndex) => {
                    const catalogItem = catalog.find(c => c.id === setItem.catalog_id);
                    if (!catalogItem) return null;
                    
                    return (
                      <div key={itemIndex} className="flex items-center gap-2">
                        <span className="text-sm text-gray-600 flex-1">{setItem.name}</span>
                        <Select
                          value={staff.sizes[setItem.name] || ''}
                          onValueChange={(value) => updateStaffSize(staffIndex, setItem.name, value)}
                        >
                          <SelectTrigger className="w-24">
                            <SelectValue placeholder="Size" />
                          </SelectTrigger>
                          <SelectContent>
                            {catalogItem.sizes_pricing?.map(sp => (
                              <SelectItem key={sp.size} value={sp.size}>{sp.size}</SelectItem>
                            )) || ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'].map(size => (
                              <SelectItem key={size} value={size}>{size}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Section 4: Order Summary & Place Order */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-8 mb-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{totalStaff}</div>
              <div className="text-gray-600">Total Staff</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{totalGarments}</div>
              <div className="text-gray-600">Total Garments</div>
            </div>
          </div>
          
          <Button
            onClick={submitOrder}
            disabled={isSubmitting}
            className="w-full bg-sky-600 hover:bg-sky-700 py-3 text-lg"
          >
            {isSubmitting ? 'Creating Order...' : 'Place Order'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}