import React, { useState, useEffect } from "react";
import { Location } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Plus, 
  Trash2, 
  Edit,
  Building,
  MapPin,
  Mail
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function ManageLocations() {
  const [locations, setLocations] = useState([]);
  const [managers, setManagers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);
  const [formData, setFormData] = useState({ 
    name: '', 
    address_line_1: '', 
    address_line_2: '', 
    city: '', 
    state: '', 
    zip_code: '', 
    manager_email: '' 
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [locationsData, managersData] = await Promise.all([
        Location.list('-created_date'),
        User.filter({ user_role: 'manager' })
      ]);
      setLocations(locationsData);
      setManagers(managersData);
    } catch (error) {
      console.error("Error loading data:", error);
    }
    setIsLoading(false);
  };

  const resetForm = () => {
    setFormData({ 
      name: '', 
      address_line_1: '', 
      address_line_2: '', 
      city: '', 
      state: '', 
      zip_code: '', 
      manager_email: '' 
    });
  };

  const handleOpenDialog = (location = null) => {
    if (location) {
      setEditingLocation(location);
      setFormData({
        name: location.name || '',
        address_line_1: location.address_line_1 || '',
        address_line_2: location.address_line_2 || '',
        city: location.city || '',
        state: location.state || '',
        zip_code: location.zip_code || '',
        manager_email: location.manager_email || ''
      });
    } else {
      setEditingLocation(null);
      resetForm();
    }
    setShowDialog(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.address_line_1 || !formData.city || !formData.state || !formData.zip_code) {
      alert("Please fill in all required address fields.");
      return;
    }

    try {
      if (editingLocation) {
        await Location.update(editingLocation.id, formData);
      } else {
        await Location.create(formData);
      }
      setShowDialog(false);
      loadData();
    } catch (error) {
      console.error("Error saving location:", error);
      alert("Failed to save location. Please try again.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this location?")) {
      try {
        await Location.delete(id);
        loadData();
      } catch (error) {
        console.error("Error deleting location:", error);
        alert("Failed to delete location.");
      }
    }
  };

  const formatAddress = (loc) => {
    return `${loc.address_line_1}${loc.address_line_2 ? `, ${loc.address_line_2}` : ''}, ${loc.city}, ${loc.state} ${loc.zip_code}`;
  };

  const getManagerName = (email) => {
    const manager = managers.find(m => m.email === email);
    return manager ? manager.full_name : email;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Manage Locations</h1>
            <p className="text-gray-600 mt-2">Add, edit, or remove clinic and shipping locations</p>
          </div>
          <Button onClick={() => handleOpenDialog()} className="bg-sky-600 hover:bg-sky-700 flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add Location
          </Button>
        </div>

        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle>Clinic Locations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead>Location Name</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Manager</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan="4" className="text-center">Loading...</TableCell></TableRow>
                  ) : locations.length === 0 ? (
                    <TableRow><TableCell colSpan="4" className="text-center h-24">No locations found. Add one to get started.</TableCell></TableRow>
                  ) : (
                    locations.map((loc) => (
                      <TableRow key={loc.id}>
                        <TableCell className="font-medium flex items-center gap-2"><Building className="w-4 h-4 text-gray-500" />{loc.name}</TableCell>
                        <TableCell><MapPin className="w-4 h-4 text-gray-500 inline mr-2" />{formatAddress(loc)}</TableCell>
                        <TableCell><Mail className="w-4 h-4 text-gray-500 inline mr-2" />{getManagerName(loc.manager_email) || 'N/A'}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(loc)}><Edit className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(loc.id)} className="text-red-600 hover:text-red-700"><Trash2 className="w-4 h-4" /></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingLocation ? 'Edit Location' : 'Add New Location'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="name">Location Name *</Label>
                <Input id="name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g., Main Campus Clinic" />
              </div>
              <div>
                <Label htmlFor="address_line_1">Address Line 1 *</Label>
                <Input id="address_line_1" value={formData.address_line_1} onChange={(e) => setFormData({...formData, address_line_1: e.target.value})} placeholder="123 Health St" />
              </div>
              <div>
                <Label htmlFor="address_line_2">Address Line 2</Label>
                <Input id="address_line_2" value={formData.address_line_2} onChange={(e) => setFormData({...formData, address_line_2: e.target.value})} placeholder="Suite 400" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input id="city" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} placeholder="Medical City" />
                </div>
                <div>
                  <Label htmlFor="state">State *</Label>
                  <Input id="state" value={formData.state} onChange={(e) => setFormData({...formData, state: e.target.value})} placeholder="FL" />
                </div>
                <div>
                  <Label htmlFor="zip_code">ZIP Code *</Label>
                  <Input id="zip_code" value={formData.zip_code} onChange={(e) => setFormData({...formData, zip_code: e.target.value})} placeholder="12345" />
                </div>
              </div>
              <div>
                <Label htmlFor="manager_email">Manager</Label>
                <Select
                  value={formData.manager_email}
                  onValueChange={(value) => setFormData({...formData, manager_email: value})}
                >
                  <SelectTrigger id="manager_email">
                    <SelectValue placeholder="Select a manager..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>No Manager</SelectItem>
                    {managers.map(manager => (
                      <SelectItem key={manager.id} value={manager.email}>{manager.full_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleSave} className="w-full bg-sky-600 hover:bg-sky-700">Save Location</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}