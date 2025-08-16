
import React, { useState, useEffect } from "react";
import { DiscountCode } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Plus,
  Trash2,
  Copy,
  Percent,
  DollarSign,
  Gift,
  Eye // Changed from Printer to Eye
} from "lucide-react";
import { format, isAfter, parseISO } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import { createPageUrl } from "@/utils"; // Import createPageUrl

const catalogCategories = ['shirt', 'pants', 'jacket', 'hat', 'shoes', 'accessories'];

const initialFormData = {
  code: '',
  num_codes: 1,
  discount_type: 'PERCENTAGE',
  discount_value: '',
  applicable_categories: [],
  free_items: [],
  expiration_date: '',
  no_expiration: false,
};

export default function ManageCodes() {
  const { toast } = useToast();
  const navigate = useNavigate(); // Initialize useNavigate
  const [codes, setCodes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  // Removed viewingVoucher state as it's no longer needed for modal

  useEffect(() => {
    loadCodes();
  }, []);

  const loadCodes = async () => {
    setIsLoading(true);
    try {
      const codesData = await DiscountCode.list('-created_date');
      setCodes(codesData || []);
    } catch (error) {
      console.error("Error loading codes:", error);
      toast({ variant: "destructive", title: "Failed to load codes" });
    }
    setIsLoading(false);
  };

  const resetForm = () => {
    setFormData(initialFormData);
  };

  const generateRandomCode = (length = 12) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleCreateCodes = async () => {
    // Validation
    if ((formData.num_codes === 1 && !formData.code) || (formData.code && formData.code.length < 3)) {
        toast({ variant: "destructive", title: "Please enter a valid code (min 3 chars)." });
        return;
    }
    if ((formData.discount_type === 'PERCENTAGE' || formData.discount_type === 'MONEY') && !formData.discount_value) {
        toast({ variant: "destructive", title: "Please enter a discount value." });
        return;
    }
     if (formData.discount_type === 'FREE_ITEMS' && formData.free_items.length === 0) {
        toast({ variant: "destructive", title: "Please specify at least one free item." });
        return;
    }
    if (!formData.no_expiration && !formData.expiration_date) {
        toast({ variant: "destructive", title: "Please set an expiration date or check 'No Expiration'." });
        return;
    }

    try {
        const codesToCreate = [];
        const basePayload = {
            is_active: true,
            created_date: new Date().toISOString().split('T')[0],
            expiration_date: formData.no_expiration ? null : formData.expiration_date,
            discount_type: formData.discount_type,
            discount_value: formData.discount_type !== 'FREE_ITEMS' ? parseFloat(formData.discount_value) : null,
            free_items: formData.discount_type === 'FREE_ITEMS' ? formData.free_items.filter(item => item.quantity > 0) : null,
            applicable_categories: formData.applicable_categories,
        };

        for (let i = 0; i < formData.num_codes; i++) {
            const code = formData.num_codes > 1 ? generateRandomCode() : formData.code.toUpperCase();
            codesToCreate.push({ ...basePayload, code });
        }

        await DiscountCode.bulkCreate(codesToCreate);

        setShowCreateDialog(false);
        resetForm();
        loadCodes();
        toast({ title: "Success!", description: `${codesToCreate.length} code(s) created successfully.` });
    } catch (error) {
      console.error("Error creating codes:", error);
      toast({ variant: "destructive", title: "Error creating codes", description: "One or more codes may already exist." });
    }
  };

  const handleDeleteCode = async (codeId) => {
    if (window.confirm('Are you sure you want to delete this code?')) {
      try {
        await DiscountCode.delete(codeId);
        loadCodes();
        toast({ title: "Code deleted." });
      } catch (error) {
        console.error("Error deleting code:", error);
        toast({ variant: "destructive", title: "Failed to delete code." });
      }
    }
  };

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code);
    toast({ title: "Copied!", description: `${code} copied to clipboard.`});
  };

  const viewVoucher = (code) => { // Changed from printVoucher
    // Navigate to the new AdminViewCode page
    navigate(createPageUrl(`AdminViewCode?codeId=${code.id}`));
  };

  const isCodeExpired = (code) => {
    if (!code.expiration_date) return false;
    try {
      return isAfter(new Date(), parseISO(code.expiration_date));
    } catch (error) {
      return false;
    }
  };

  const addFreeItemRow = () => {
    setFormData(prev => ({...prev, free_items: [...prev.free_items, { category: 'shirt', quantity: 1 }]}));
  };

  const updateFreeItem = (index, field, value) => {
    const newFreeItems = [...formData.free_items];
    newFreeItems[index][field] = value;
    setFormData(prev => ({...prev, free_items: newFreeItems}));
  };

  const removeFreeItemRow = (index) => {
    const newFreeItems = [...formData.free_items];
    newFreeItems.splice(index, 1);
    setFormData(prev => ({...prev, free_items: newFreeItems}));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Manage Company Codes</h1>
            <p className="text-gray-600 mt-2">Create and manage company discount codes</p>
          </div>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button className="bg-sky-600 hover:bg-sky-700 flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Create Code(s)
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Company Code(s)</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
                {/* Disclaimer */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-yellow-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-white font-bold text-xs">!</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-yellow-800 mb-2">Important Notice</h4>
                      <p className="text-sm text-yellow-700">
                        By creating discount codes, you agree that the company will be charged for all orders placed using these codes.
                        These codes represent a financial commitment and should be managed carefully.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="num_codes">Number of Codes</Label>
                    <Input
                      id="num_codes"
                      type="number"
                      min="1"
                      value={formData.num_codes}
                      onChange={(e) => setFormData({...formData, num_codes: parseInt(e.target.value) || 1})}
                    />
                  </div>
                  <div className={formData.num_codes > 1 ? 'opacity-50' : ''}>
                    <Label htmlFor="code">Custom Code</Label>
                    <Input
                      id="code"
                      placeholder="e.g., SUMMER20"
                      value={formData.code}
                      onChange={(e) => setFormData({...formData, code: e.target.value.replace(/[^A-Z0-9]/gi, '').slice(0, 20)})}
                      className="uppercase"
                      disabled={formData.num_codes > 1}
                    />
                  </div>
                </div>

                <div>
                  <Label>Discount Type</Label>
                  <Select value={formData.discount_type} onValueChange={value => setFormData({...formData, discount_type: value})}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PERCENTAGE">Percentage (%)</SelectItem>
                      <SelectItem value="MONEY">Fixed Amount ($)</SelectItem>
                      <SelectItem value="FREE_ITEMS">Free Items</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {formData.discount_type === 'PERCENTAGE' && (
                    <div>
                        <Label>Percentage</Label>
                        <Input type="number" placeholder="e.g., 15 for 15%" value={formData.discount_value} onChange={e => setFormData({...formData, discount_value: e.target.value})} />
                    </div>
                )}
                {formData.discount_type === 'MONEY' && (
                    <div>
                        <Label>Amount ($)</Label>
                        <Input type="number" placeholder="e.g., 25 for $25 off" value={formData.discount_value} onChange={e => setFormData({...formData, discount_value: e.target.value})} />
                    </div>
                )}

                {formData.discount_type === 'FREE_ITEMS' && (
                    <div className="space-y-3 p-4 border rounded-md">
                        <Label>Configure Free Items</Label>
                        {formData.free_items.map((item, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <Select value={item.category} onValueChange={val => updateFreeItem(index, 'category', val)}>
                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                    <SelectContent>
                                        {catalogCategories.map(cat => <SelectItem key={cat} value={cat} className="capitalize">{cat}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <Input type="number" min="1" placeholder="Qty" value={item.quantity} onChange={e => updateFreeItem(index, 'quantity', parseInt(e.target.value) || 1)} className="w-24"/>
                                <Button variant="ghost" size="icon" onClick={() => removeFreeItemRow(index)}><Trash2 className="w-4 h-4 text-red-500"/></Button>
                            </div>
                        ))}
                        <Button variant="outline" size="sm" onClick={addFreeItemRow}>Add Item</Button>
                    </div>
                )}

                <div>
                  <Label>Applicable Categories</Label>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {catalogCategories.map(cat => (
                      <div key={cat} className="flex items-center space-x-2">
                        <Checkbox
                          id={`cat-${cat}`}
                          checked={formData.applicable_categories.includes(cat)}
                          onCheckedChange={(checked) => {
                            const newCategories = checked
                              ? [...formData.applicable_categories, cat]
                              : formData.applicable_categories.filter(c => c !== cat);
                            setFormData({...formData, applicable_categories: newCategories});
                          }}
                        />
                        <Label htmlFor={`cat-${cat}`} className="capitalize">{cat}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiration">Expiration Date</Label>
                    <Input id="expiration" type="date" value={formData.expiration_date} onChange={(e) => setFormData({...formData, expiration_date: e.target.value})} min={new Date().toISOString().split('T')[0]} disabled={formData.no_expiration} />
                  </div>
                  <div className="flex items-end">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="no-expiration" checked={formData.no_expiration} onCheckedChange={checked => setFormData({...formData, no_expiration: checked})} />
                      <Label htmlFor="no-expiration">No Expiration</Label>
                    </div>
                  </div>
                </div>

                <Button onClick={handleCreateCodes} className="w-full bg-sky-600 hover:bg-sky-700">
                  I Agree - Create Code(s)
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Table of codes */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800">Company Codes</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold">Code</TableHead>
                    <TableHead className="font-semibold">Discount Details</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="font-semibold">Expires</TableHead>
                    <TableHead className="font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {codes.map((code) => {
                    const expired = isCodeExpired(code);
                    let discountDetail = '';
                    if (code.discount_type === 'PERCENTAGE') discountDetail = `${code.discount_value}% off`;
                    if (code.discount_type === 'MONEY') discountDetail = `$${code.discount_value} off`;
                    if (code.discount_type === 'FREE_ITEMS') discountDetail = `${(code.free_items || []).reduce((sum, item) => sum + item.quantity, 0)} free items`;

                    return (
                      <TableRow key={code.id}>
                        <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-medium">{code.code}</span>
                              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(code.code)} className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600">
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                        </TableCell>
                        <TableCell>
                           <div className="flex items-center gap-2">
                               {code.discount_type === 'PERCENTAGE' && <Percent className="w-4 h-4 text-gray-500"/>}
                               {code.discount_type === 'MONEY' && <DollarSign className="w-4 h-4 text-gray-500"/>}
                               {code.discount_type === 'FREE_ITEMS' && <Gift className="w-4 h-4 text-gray-500"/>}
                              <div>
                                 <p className="font-medium">{discountDetail}</p>
                                 <p className="text-xs text-gray-500 capitalize">
                                    {code.discount_type !== 'FREE_ITEMS'
                                        ? (code.applicable_categories || []).join(', ') || 'All Items'
                                        : (code.free_items || []).map(i => `${i.quantity} ${i.category}(s)`).join(', ')
                                    }
                                 </p>
                              </div>
                            </div>
                        </TableCell>
                          <TableCell>
                            {expired ? (
                              <Badge className="bg-red-100 text-red-800 border-red-300">Expired</Badge>
                            ) : code.is_active ? (
                              <Badge className="bg-green-100 text-green-800 border-green-300">Active</Badge>
                            ) : (
                              <Badge className="bg-gray-100 text-gray-800 border-gray-300">Used</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            {code.expiration_date ? format(new Date(code.expiration_date), "MMM d, yyyy") : 'No expiration'}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="sm" onClick={() => viewVoucher(code)} className="text-gray-600 hover:text-gray-700 hover:bg-gray-50">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleDeleteCode(code.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Removed ProfessionalVoucher modal as it's now a dedicated page */}
    </div>
  );
}
