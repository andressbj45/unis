import React, { useState, useEffect } from "react";
import { Catalog } from "@/api/entities";
import { User } from "@/api/entities"; // Added User import
import { UploadFile } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Package,
  Save,
  X,
  Upload
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

export default function ManageCatalog() {
  const [catalog, setCatalog] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [user, setUser] = useState(null); // Added user state
  const [formData, setFormData] = useState({
    name: '',
    type: 'shirt',
    base_price: '',
    image: '',
    description: '',
    embroidery_required: false,
    embroidery_cost: '', // Added embroidery_cost
    sku: '', // Added SKU field
    sizes_pricing: [] // Changed to empty array to allow dynamic additions
  });

  useEffect(() => {
    loadUser(); // Load user on mount
    loadCatalog();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const loadCatalog = async () => {
    setIsLoading(true);
    try {
      const catalogData = await Catalog.list();
      setCatalog(catalogData);
    } catch (error) {
      console.error("Error loading catalog:", error);
    }
    setIsLoading(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      setFormData({ ...formData, image: file_url });
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Image upload failed. Please try again.");
    }
    setIsUploading(false);
  };

  const resetForm = () => {
    setFormData({
      name: '', type: 'shirt', base_price: '', image: '', description: '',
      embroidery_required: false, embroidery_cost: '', sku: '',
      sizes_pricing: []
    });
  };

  const handleCreateItem = async () => {
    if (!formData.name || !formData.base_price || !formData.image) {
      alert('Please fill in all required fields (name, base price, image)');
      return;
    }

    try {
      const itemData = {
        ...formData,
        base_price: parseFloat(formData.base_price),
        embroidery_cost: formData.embroidery_cost ? parseFloat(formData.embroidery_cost) : 0,
        sizes_pricing: formData.sizes_pricing
          .filter(sp => sp.size && sp.price && sp.price !== '')
          .map(sp => ({ ...sp, price: parseFloat(sp.price) }))
      };

      await Catalog.create(itemData);
      setShowCreateDialog(false);
      resetForm();
      loadCatalog();
    } catch (error) {
      console.error("Error creating item:", error);
      alert('Error creating item. Please try again.');
    }
  };

  const handleEditItem = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name || '',
      type: item.type || 'shirt',
      base_price: item.base_price?.toString() || '',
      image: item.image || '',
      description: item.description || '',
      embroidery_required: item.embroidery_required || false,
      embroidery_cost: item.embroidery_cost?.toString() || '',
      sku: item.sku || '', // Populate SKU
      sizes_pricing: item.sizes_pricing?.length > 0 ? 
        item.sizes_pricing.map(sp => ({ ...sp, price: sp.price?.toString() || '' })) : []
    });
  };

  const handleUpdateItem = async () => {
    if (!formData.name || !formData.base_price || !formData.image) {
      alert('Please fill in all required fields (name, base price, image)');
      return;
    }

    try {
      const itemData = {
        ...formData,
        base_price: parseFloat(formData.base_price),
        embroidery_cost: formData.embroidery_cost ? parseFloat(formData.embroidery_cost) : 0,
        sizes_pricing: formData.sizes_pricing
          .filter(sp => sp.size && sp.price && sp.price !== '') // Filter out incomplete rows
          .map(sp => ({ ...sp, price: parseFloat(sp.price) }))
      };

      await Catalog.update(editingItem.id, itemData);
      setEditingItem(null);
      resetForm();
      loadCatalog();
    } catch (error) {
      console.error("Error updating item:", error);
      alert('Error updating item. Please try again.');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (confirm('Are you sure you want to delete this item?')) {
      try {
        await Catalog.delete(itemId);
        loadCatalog();
      } catch (error) {
        console.error("Error deleting item:", error);
      }
    }
  };
  
  const addSizePriceRow = () => {
    setFormData(prev => ({
      ...prev,
      sizes_pricing: [...prev.sizes_pricing, { size: '', price: '' }]
    }));
  };

  const updateSizePrice = (index, field, value) => {
    const newSizesPricing = [...formData.sizes_pricing];
    newSizesPricing[index][field] = value;
    setFormData({ ...formData, sizes_pricing: newSizesPricing });
  };

  const removeSizePriceRow = (index) => {
    const newSizesPricing = formData.sizes_pricing.filter((_, i) => i !== index);
    setFormData({ ...formData, sizes_pricing: newSizesPricing });
  };

  const stats = {
    totalItems: catalog.length,
    shirts: catalog.filter(item => item.type === 'shirt').length,
    pants: catalog.filter(item => item.type === 'pants').length,
    accessories: catalog.filter(item => ['hat', 'shoes', 'accessories'].includes(item.type)).length
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-sky-50 to-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Manage Catalog</h1>
              <p className="text-gray-600 mt-2">Add and manage uniform catalog items</p>
            </div>
            
            <Button 
              onClick={() => setShowCreateDialog(true)}
              className="bg-sky-600 hover:bg-sky-700 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Item
            </Button>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            <Card className="shadow-lg border-none">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Total Items</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.totalItems}</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <Package className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-none">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Shirts</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.shirts}</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <Package className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-none">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Pants</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.pants}</p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-full">
                    <Package className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-none">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Accessories</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.accessories}</p>
                  </div>
                  <div className="p-3 bg-orange-100 rounded-full">
                    <Package className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle className="text-xl text-gray-800">Catalog Items</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold">Item</TableHead>
                      <TableHead className="font-semibold">Type</TableHead>
                      <TableHead className="font-semibold">Base Price</TableHead>
                      <TableHead className="font-semibold">Embroidery</TableHead>
                      <TableHead className="font-semibold">SKU</TableHead> {/* New SKU Header */}
                      <TableHead className="font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {catalog.map((item) => (
                      <TableRow key={item.id} className="hover:bg-gray-50 transition-colors">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-12 h-12 object-cover rounded"
                            />
                            <div>
                              <div className="font-medium text-gray-800">{item.name}</div>
                              <div className="text-sm text-gray-500 truncate max-w-xs">
                                {item.description}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {item.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold">
                            ${item.base_price?.toFixed(2)}
                          </span>
                        </TableCell>
                        <TableCell>
                          {item.embroidery_required ? (
                            <Badge className="bg-blue-100 text-blue-800">Required (+${item.embroidery_cost?.toFixed(2)})</Badge>
                          ) : (
                            <Badge variant="outline">Optional</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="text-gray-600">{item.sku || 'N/A'}</span> {/* Display SKU */}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditItem(item)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteItem(item.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={showCreateDialog || !!editingItem} onOpenChange={(open) => { if (!open) { setShowCreateDialog(false); setEditingItem(null); resetForm(); } }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Item' : 'Add New Item'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Item Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Professional Polo Shirt"
                />
              </div>
              <div>
                <Label htmlFor="type">Type *</Label>
                <Select 
                  value={formData.type} 
                  onValueChange={(value) => setFormData({...formData, type: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="shirt">Shirt</SelectItem>
                    <SelectItem value="pants">Pants</SelectItem>
                    <SelectItem value="jacket">Jacket</SelectItem>
                    <SelectItem value="hat">Hat</SelectItem>
                    <SelectItem value="shoes">Shoes</SelectItem>
                    <SelectItem value="accessories">Accessories</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="base_price">Base Price *</Label>
                <Input
                  id="base_price"
                  type="number"
                  step="0.01"
                  value={formData.base_price}
                  onChange={(e) => setFormData({...formData, base_price: e.target.value})}
                  placeholder="29.99"
                />
              </div>
              <div>
                <Label htmlFor="image-upload">Image *</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="image-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="flex-1"
                    disabled={isUploading}
                  />
                  {isUploading && <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-sky-600"></div>}
                </div>
                {formData.image && (
                  <div className="mt-2">
                    <img src={formData.image} alt="Preview" className="w-24 h-24 object-cover rounded-md" />
                  </div>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Professional uniform item description..."
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="sku">SKU</Label> {/* New SKU Input */}
              <Input
                id="sku"
                value={formData.sku}
                onChange={(e) => setFormData({...formData, sku: e.target.value})}
                placeholder="SKU12345"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="embroidery"
                checked={formData.embroidery_required}
                onCheckedChange={(checked) => setFormData({...formData, embroidery_required: checked})}
              />
              <Label htmlFor="embroidery">Embroidery Required</Label>
            </div>

            {/* Show embroidery cost field only to wearably_creator */}
            {user?.user_role === 'wearably_creator' && (
              <div>
                <Label htmlFor="embroidery_cost">Embroidery Cost (Additional)</Label>
                <Input
                  id="embroidery_cost"
                  type="number"
                  step="0.01"
                  value={formData.embroidery_cost}
                  onChange={(e) => setFormData({...formData, embroidery_cost: e.target.value})}
                  placeholder="5.00"
                />
                <p className="text-xs text-red-600 mt-1">
                  This cost will be added to items requiring embroidery (hidden from staff/managers)
                </p>
              </div>
            )}

            <div>
              <Label>Size-Specific Pricing (optional)</Label>
              <div className="space-y-2 mt-2">
                {formData.sizes_pricing.map((sizePrice, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      type="text"
                      value={sizePrice.size}
                      onChange={(e) => updateSizePrice(index, 'size', e.target.value)}
                      placeholder="Size (e.g., XS, S, Custom)"
                      className="w-1/2"
                    />
                    <Input
                      type="number"
                      step="0.01"
                      value={sizePrice.price}
                      onChange={(e) => updateSizePrice(index, 'price', e.target.value)}
                      placeholder="Price"
                      className="flex-1"
                    />
                    <Button variant="ghost" size="icon" onClick={() => removeSizePriceRow(index)}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={addSizePriceRow}>
                  <Plus className="w-4 h-4 mr-2" /> Add Size
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Leave blank to use base price. Only fill in sizes with different pricing.
              </p>
            </div>
            
            <div className="flex justify-end gap-3">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowCreateDialog(false);
                  setEditingItem(null);
                  resetForm();
                }}
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button 
                onClick={editingItem ? handleUpdateItem : handleCreateItem}
                className="bg-sky-600 hover:bg-sky-700"
              >
                <Save className="w-4 h-4 mr-2" />
                {editingItem ? 'Update Item' : 'Create Item'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}