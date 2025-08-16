
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Location } from "@/api/entities"; // Import Location
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Users,
  Search,
  Filter,
  Shield,
  UserCheck,
  Briefcase,
  Edit,
  Save,
  X,
  Building
} from "lucide-react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";

const getRoleIcon = (role) => {
  switch (role) {
    case 'admin': return Shield;
    case 'manager': return UserCheck;
    case 'cm': return UserCheck;
    case 'wearably_creator': return Shield;
    default: return Briefcase;
  }
};

const getRoleColor = (role) => {
  switch (role) {
    case 'admin': return 'bg-red-100 text-red-700 border-red-200';
    case 'manager': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'cm': return 'bg-purple-100 text-purple-700 border-purple-200';
    case 'wearably_creator': return 'bg-orange-100 text-orange-700 border-orange-200';
    default: return 'bg-green-100 text-green-700 border-green-200';
  }
};

export default function ManageUsers() {
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm, roleFilter]);

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const userData = await User.me();
      setCurrentUser(userData);
      const userRole = userData.user_role || userData.role || 'staff';
      if (userRole !== 'admin' && userRole !== 'wearably_creator') {
        navigate(createPageUrl("StaffDashboard"), { replace: true });
        return;
      }
      
      const [usersData, locationsData] = await Promise.all([
        User.list(),
        Location.list()
      ]);

      setUsers(usersData || []);
      setLocations(locationsData || []);

    } catch (error) {
      console.error("Error loading data:", error);
      setUsers([]);
      setLocations([]);
    }
    setIsLoading(false);
  };

  const loadUsers = async () => {
    try {
      const usersData = await User.list();
      setUsers(usersData || []); // Ensure it's always an array
    } catch (error) {
      console.error("Error loading users:", error);
      toast({ variant: "destructive", title: "Failed to reload users."});
      setUsers([]); // Clear users on error to prevent issues
    }
  };

  const filterUsers = () => {
    let filtered = users;

    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => (user.user_role || 'staff') === roleFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.type?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setEditForm({
      user_role: user.user_role || 'staff',
      type: user.type || '',
      employee_id: user.employee_id || '',
      primary_clinic: user.primary_clinic || ''
    });
  };

  const handleSaveUser = async () => {
    if (!editingUser) return;

    setIsSaving(true);
    try {
      await User.update(editingUser.id, editForm);

      setEditingUser(null);
      setEditForm({});
      await loadUsers();

      toast({ title: "User updated successfully!"});
    } catch (error) {
      console.error("Error updating user:", error);
      toast({ variant: "destructive", title: "Error updating user", description: (error.message || 'Please try again')});
    }
    setIsSaving(false);
  };

  const stats = {
    totalUsers: users.length,
    admins: users.filter(u => u.user_role === 'admin').length,
    managers: users.filter(u => u.user_role === 'manager').length,
    cms: users.filter(u => u.user_role === 'cm').length,
    wearablyCreators: users.filter(u => u.user_role === 'wearably_creator').length,
    staff: users.filter(u => u.user_role === 'staff' || !u.user_role).length
  };
  
  const showSystemRole = currentUser?.user_role === 'wearably_creator';

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-sky-50 to-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Manage Users</h1>
              <p className="text-gray-600 mt-2">View and manage system users</p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            <Card className="shadow-lg border-none">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Total Users</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.totalUsers}</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-none">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Admins</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.admins}</p>
                  </div>
                  <div className="p-3 bg-red-100 rounded-full">
                    <Shield className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-none">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Managers</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.managers}</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <UserCheck className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-none">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">CMs</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.cms}</p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-full">
                    <UserCheck className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-none">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Staff</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.staff}</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <Briefcase className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="shadow-lg border-none">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search by name, email, or type..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="wearably_creator">Wearably Creator</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="cm">CM</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Users Table */}
          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle className="text-xl text-gray-800">
                Users ({filteredUsers.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold">User</TableHead>
                      <TableHead className="font-semibold">App Role</TableHead>
                      {showSystemRole && <TableHead className="font-semibold">System Role</TableHead>}
                      <TableHead className="font-semibold">Clinic</TableHead>
                      <TableHead className="font-semibold">Type</TableHead>
                      <TableHead className="font-semibold">Employee ID</TableHead>
                      <TableHead className="font-semibold">Joined</TableHead>
                      <TableHead className="font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => {
                      const userRole = user.user_role || 'staff';
                      const RoleIcon = getRoleIcon(userRole);

                      return (
                        <TableRow key={user.id} className="hover:bg-gray-50 transition-colors">
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center">
                                <span className="text-sky-700 font-semibold text-sm">
                                  {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                                </span>
                              </div>
                              <div>
                                <div className="font-medium text-gray-800">{user.full_name}</div>
                                <div className="text-sm text-gray-500">{user.email}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={`${getRoleColor(userRole)} border`}>
                              <RoleIcon className="w-3 h-3 mr-1" />
                              {userRole}
                            </Badge>
                          </TableCell>
                          {showSystemRole && (
                            <TableCell>
                              <Badge variant="outline">
                                {user.role || 'user'}
                              </Badge>
                            </TableCell>
                          )}
                          <TableCell>
                            <span className="text-gray-600">
                              {user.primary_clinic || 'Not set'}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="text-gray-600">
                              {user.type || 'N/A'}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="text-gray-600 font-mono">
                              {user.employee_id || 'Not set'}
                            </span>
                          </TableCell>
                          <TableCell className="text-gray-600">
                            {format(new Date(user.created_date), "MMM d, yyyy")}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditUser(user)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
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
      </div>

      {/* Edit User Dialog */}
      <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit User: {editingUser?.full_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="user_role">App Role</Label>
              <Select
                value={editForm.user_role}
                onValueChange={(value) => setEditForm({...editForm, user_role: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="wearably_creator">Wearably Creator</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="cm">CM</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="primary_clinic">Preferred Clinic</Label>
              <Select
                value={editForm.primary_clinic}
                onValueChange={(value) => setEditForm({...editForm, primary_clinic: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a clinic" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>None</SelectItem>
                  {locations.map(loc => (
                    <SelectItem key={loc.id} value={loc.name}>{loc.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="employee_id">Employee ID</Label>
              <Input
                id="employee_id"
                placeholder="Enter employee ID"
                value={editForm.employee_id}
                onChange={(e) => setEditForm({...editForm, employee_id: e.target.value})}
              />
            </div>
            
            <div>
              <Label htmlFor="type">Type</Label>
              <Input
                id="type"
                placeholder="Enter type (e.g., RN, Tech)"
                value={editForm.type}
                onChange={(e) => setEditForm({...editForm, type: e.target.value})}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setEditingUser(null)}
                disabled={isSaving}
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button
                onClick={handleSaveUser}
                className="bg-sky-600 hover:bg-sky-700"
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Changes</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
