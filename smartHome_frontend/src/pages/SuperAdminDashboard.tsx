
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usersApi } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import DeviceManagement from '../components/DeviceManagement';
import TechnicianManagement from '../components/TechnicianManagement';
import ConfirmationDialog from '../components/ConfirmationDialog';
import { 
  Crown, 
  Users, 
  LogOut, 
  Shield,
  History,
  RefreshCw,
  Trash2,
  QrCode,
  Wrench,
  Plus,
  UserPlus
} from 'lucide-react';

interface Customer {
  _id: string;
  id?: string;
  full_name: string;
  email?: string;
  phone_number: string;
  created_at: string;
}

interface Admin {
  _id: string;
  id?: string;
  employee_id: string;
  full_name: string;
  email?: string;
  phone_number: string;
  role: string;
  created_at: string;
}

interface LoginLog {
  _id: string;
  id?: string;
  user_id?: string;
  user_type?: string;
  full_name?: string;
  phone_number?: string;
  login_time?: string;
  created_at?: string;
}

const SuperAdminDashboard = () => {
  const { user, logout } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loginLogs, setLoginLogs] = useState<LoginLog[]>([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
  const [isLoadingAdmins, setIsLoadingAdmins] = useState(false);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  
  // Add Customer Dialog
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [customerForm, setCustomerForm] = useState({ phone_number: '', full_name: '', email: '' });
  const [isAddingCustomer, setIsAddingCustomer] = useState(false);
  
  // Add Admin Dialog
  const [isAddAdminOpen, setIsAddAdminOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({ phone_number: '', full_name: '', email: '', admin_id: '' });
  const [isAddingAdmin, setIsAddingAdmin] = useState(false);
  
  const [deleteCustomerDialog, setDeleteCustomerDialog] = useState<{
    open: boolean;
    customerId: string | null;
    customerName: string;
  }>({
    open: false,
    customerId: null,
    customerName: ''
  });
  const [deleteAdminDialog, setDeleteAdminDialog] = useState<{
    open: boolean;
    adminId: string | null;
    adminName: string;
  }>({
    open: false,
    adminId: null,
    adminName: ''
  });

  const fetchCustomers = async () => {
    setIsLoadingCustomers(true);
    try {
      const result = await usersApi.getCustomers();
      if (result.success) {
        setCustomers(result.data || []);
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch customer data.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      toast({
        title: "Error",
        description: "Failed to fetch customer data.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingCustomers(false);
    }
  };

  const fetchAdmins = async () => {
    setIsLoadingAdmins(true);
    try {
      const result = await usersApi.getEmployees();
      if (result.success) {
        setAdmins(result.data || []);
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch admin data.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error fetching admins:', error);
      toast({
        title: "Error",
        description: "Failed to fetch admin data.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingAdmins(false);
    }
  };

  const fetchLoginLogs = async () => {
    setIsLoadingLogs(true);
    try {
      // Login logs will be fetched from the backend API when available
      // For now, we'll set an empty array as this feature needs backend implementation
      setLoginLogs([]);
    } catch (error) {
      console.error('Error fetching login logs:', error);
    } finally {
      setIsLoadingLogs(false);
    }
  };

  const handleDeleteCustomerClick = (customerId: string, customerName: string) => {
    setDeleteCustomerDialog({
      open: true,
      customerId,
      customerName
    });
  };

  const handleDeleteAdminClick = (adminId: string, adminName: string) => {
    setDeleteAdminDialog({
      open: true,
      adminId,
      adminName
    });
  };

  const confirmDeleteCustomer = async () => {
    if (!deleteCustomerDialog.customerId) return;

    try {
      const result = await usersApi.deleteCustomer(deleteCustomerDialog.customerId);
      if (result.success) {
        toast({
          title: "Success",
          description: "Customer deleted successfully.",
        });
        fetchCustomers();
      }
    } catch (error) {
      console.error('Error deleting customer:', error);
      toast({
        title: "Error",
        description: "Failed to delete customer.",
        variant: "destructive",
      });
    } finally {
      setDeleteCustomerDialog({ open: false, customerId: null, customerName: '' });
    }
  };

  const confirmDeleteAdmin = async () => {
    if (!deleteAdminDialog.adminId) return;

    try {
      const result = await usersApi.deleteAdmin(deleteAdminDialog.adminId);
      if (result.success) {
        toast({
          title: "Success",
          description: "Admin deleted successfully.",
        });
        fetchAdmins();
      }
    } catch (error) {
      console.error('Error deleting admin:', error);
      toast({
        title: "Error",
        description: "Failed to delete admin.",
        variant: "destructive",
      });
    } finally {
      setDeleteAdminDialog({ open: false, adminId: null, adminName: '' });
    }
  };

  const handleAddCustomer = async () => {
    if (!customerForm.phone_number || !customerForm.full_name) {
      toast({
        title: "Error",
        description: "Phone number and full name are required.",
        variant: "destructive",
      });
      return;
    }

    setIsAddingCustomer(true);
    try {
      const result = await usersApi.createCustomer(customerForm);
      if (result.success) {
        toast({
          title: "Success",
          description: "Customer added successfully.",
        });
        setIsAddCustomerOpen(false);
        setCustomerForm({ phone_number: '', full_name: '', email: '' });
        fetchCustomers();
      }
    } catch (error: any) {
      console.error('Error adding customer:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to add customer.",
        variant: "destructive",
      });
    } finally {
      setIsAddingCustomer(false);
    }
  };

  const handleAddAdmin = async () => {
    if (!adminForm.phone_number || !adminForm.full_name) {
      toast({
        title: "Error",
        description: "Phone number and full name are required.",
        variant: "destructive",
      });
      return;
    }

    setIsAddingAdmin(true);
    try {
      const result = await usersApi.createAdmin(adminForm);
      if (result.success) {
        toast({
          title: "Success",
          description: "Admin added successfully.",
        });
        setIsAddAdminOpen(false);
        setAdminForm({ phone_number: '', full_name: '', email: '', admin_id: '' });
        fetchAdmins();
      }
    } catch (error: any) {
      console.error('Error adding admin:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to add admin.",
        variant: "destructive",
      });
    } finally {
      setIsAddingAdmin(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
    fetchAdmins();
    fetchLoginLogs();
  }, []);

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">SecureAccess</h1>
                <p className="text-sm text-gray-600">Super Admin Portal</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-red-600 capitalize font-semibold">{user?.role}</p>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleLogout}
                className="flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Super Admin Dashboard 👑
          </h2>
          <p className="text-gray-600">
            Complete system oversight: customers, admins, devices, and security logs.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Customers</p>
                  <p className="text-2xl font-bold text-gray-900">{customers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Admins</p>
                  <p className="text-2xl font-bold text-gray-900">{admins.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <History className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Login Events</p>
                  <p className="text-2xl font-bold text-gray-900">{loginLogs.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="customers" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-5/6">
            <TabsTrigger value="customers">Customers</TabsTrigger>
            <TabsTrigger value="admins">Admins</TabsTrigger>
            <TabsTrigger value="technicians">Technicians</TabsTrigger>
            <TabsTrigger value="devices">Devices</TabsTrigger>
            <TabsTrigger value="logs">Login Logs</TabsTrigger>
          </TabsList>

          {/* Customers Tab */}
          <TabsContent value="customers" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Customer Details
                    </CardTitle>
                    <CardDescription>
                      Complete overview of all registered customers
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={fetchCustomers}
                      disabled={isLoadingCustomers}
                      variant="outline"
                      size="sm"
                    >
                      {isLoadingCustomers ? (
                        <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <RefreshCw className="w-4 h-4 mr-2" />
                      )}
                      Refresh
                    </Button>
                    <Dialog open={isAddCustomerOpen} onOpenChange={setIsAddCustomerOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Customer
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add New Customer</DialogTitle>
                          <DialogDescription>
                            Enter customer details. Phone number and full name are required.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="customer-phone">Phone Number *</Label>
                            <Input
                              id="customer-phone"
                              placeholder="Enter phone number"
                              value={customerForm.phone_number}
                              onChange={(e) => setCustomerForm({ ...customerForm, phone_number: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="customer-name">Full Name *</Label>
                            <Input
                              id="customer-name"
                              placeholder="Enter full name"
                              value={customerForm.full_name}
                              onChange={(e) => setCustomerForm({ ...customerForm, full_name: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="customer-email">Email (Optional)</Label>
                            <Input
                              id="customer-email"
                              type="email"
                              placeholder="Enter email"
                              value={customerForm.email}
                              onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                            />
                          </div>
                          <Button onClick={handleAddCustomer} disabled={isAddingCustomer} className="w-full">
                            {isAddingCustomer ? 'Adding...' : 'Add Customer'}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Full Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Registered</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customers.map((customer) => (
                        <TableRow key={customer._id || customer.id}>
                          <TableCell>{customer.full_name}</TableCell>
                          <TableCell className="font-mono text-sm">{customer.email || '-'}</TableCell>
                          <TableCell>{customer.phone_number}</TableCell>
                          <TableCell>
                            {new Date(customer.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteCustomerClick(customer._id || customer.id || '', customer.full_name)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {customers.length === 0 && !isLoadingCustomers && (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No customers found</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Admins Tab */}
          <TabsContent value="admins" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      Admin Details
                    </CardTitle>
                    <CardDescription>
                      Manage and monitor all system administrators
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={fetchAdmins}
                      disabled={isLoadingAdmins}
                      variant="outline"
                      size="sm"
                    >
                      {isLoadingAdmins ? (
                        <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <RefreshCw className="w-4 h-4 mr-2" />
                      )}
                      Refresh
                    </Button>
                    <Dialog open={isAddAdminOpen} onOpenChange={setIsAddAdminOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Admin
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add New Admin</DialogTitle>
                          <DialogDescription>
                            Enter admin details. Phone number and full name are required.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="admin-phone">Phone Number *</Label>
                            <Input
                              id="admin-phone"
                              placeholder="Enter phone number"
                              value={adminForm.phone_number}
                              onChange={(e) => setAdminForm({ ...adminForm, phone_number: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="admin-name">Full Name *</Label>
                            <Input
                              id="admin-name"
                              placeholder="Enter full name"
                              value={adminForm.full_name}
                              onChange={(e) => setAdminForm({ ...adminForm, full_name: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="admin-email">Email (Optional)</Label>
                            <Input
                              id="admin-email"
                              type="email"
                              placeholder="Enter email"
                              value={adminForm.email}
                              onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="admin-id">Admin ID (Optional)</Label>
                            <Input
                              id="admin-id"
                              placeholder="Enter admin ID"
                              value={adminForm.admin_id}
                              onChange={(e) => setAdminForm({ ...adminForm, admin_id: e.target.value })}
                            />
                          </div>
                          <Button onClick={handleAddAdmin} disabled={isAddingAdmin} className="w-full">
                            {isAddingAdmin ? 'Adding...' : 'Add Admin'}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Full Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {admins.map((admin) => (
                        <TableRow key={admin._id || admin.id}>
                          <TableCell className="font-medium">{admin.full_name}</TableCell>
                          <TableCell className="font-mono text-sm">{admin.email || '-'}</TableCell>
                          <TableCell>{admin.phone_number}</TableCell>
                          <TableCell>
                            <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                              Active
                            </span>
                          </TableCell>
                          <TableCell>
                            {new Date(admin.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteAdminClick(admin._id || admin.id || '', admin.full_name)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {admins.length === 0 && !isLoadingAdmins && (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No admins found</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Technicians Tab */}
          <TabsContent value="technicians" className="space-y-6">
            <TechnicianManagement />
          </TabsContent>

          {/* Devices Tab */}
          <TabsContent value="devices" className="space-y-6">
            <DeviceManagement />
          </TabsContent>

          {/* Login Logs Tab */}
          <TabsContent value="logs" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="w-5 h-5" />
                  Login Logs
                </CardTitle>
                <CardDescription>
                  Complete audit trail of all login activities
                </CardDescription>
                <Button 
                  onClick={fetchLoginLogs}
                  disabled={isLoadingLogs}
                  className="w-fit"
                >
                  {isLoadingLogs ? (
                    <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-2" />
                  )}
                  Refresh Logs
                </Button>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="admin-logs" className="w-full">
                  <TabsList className="grid w-full grid-cols-3 mb-4">
                    <TabsTrigger value="admin-logs">Admin Logs</TabsTrigger>
                    <TabsTrigger value="customer-logs">Customer Logs</TabsTrigger>
                    <TabsTrigger value="technician-logs">Technician Logs</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="admin-logs">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Phone</TableHead>
                            <TableHead>Login Time</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loginLogs.filter(log => log.user_type === 'admin').map((log) => (
                            <TableRow key={log._id || log.id}>
                              <TableCell className="font-medium">{log.full_name || '-'}</TableCell>
                              <TableCell>{log.phone_number || '-'}</TableCell>
                              <TableCell>
                                {new Date(log.login_time || log.created_at || '').toLocaleString()}
                              </TableCell>
                              <TableCell>
                                <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                                  Success
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      {loginLogs.filter(log => log.user_type === 'admin').length === 0 && (
                        <div className="text-center py-8">
                          <p className="text-gray-500">No admin login logs found</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="customer-logs">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Phone</TableHead>
                            <TableHead>Login Time</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loginLogs.filter(log => log.user_type === 'customer').map((log) => (
                            <TableRow key={log._id || log.id}>
                              <TableCell className="font-medium">{log.full_name || '-'}</TableCell>
                              <TableCell>{log.phone_number || '-'}</TableCell>
                              <TableCell>
                                {new Date(log.login_time || log.created_at || '').toLocaleString()}
                              </TableCell>
                              <TableCell>
                                <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                                  Success
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      {loginLogs.filter(log => log.user_type === 'customer').length === 0 && (
                        <div className="text-center py-8">
                          <p className="text-gray-500">No customer login logs found</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="technician-logs">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Phone</TableHead>
                            <TableHead>Login Time</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loginLogs.filter(log => log.user_type === 'technician').map((log) => (
                            <TableRow key={log._id || log.id}>
                              <TableCell className="font-medium">{log.full_name || '-'}</TableCell>
                              <TableCell>{log.phone_number || '-'}</TableCell>
                              <TableCell>
                                {new Date(log.login_time || log.created_at || '').toLocaleString()}
                              </TableCell>
                              <TableCell>
                                <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                                  Success
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      {loginLogs.filter(log => log.user_type === 'technician').length === 0 && (
                        <div className="text-center py-8">
                          <p className="text-gray-500">No technician login logs found</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <ConfirmationDialog
        open={deleteCustomerDialog.open}
        onOpenChange={(open) => setDeleteCustomerDialog({ ...deleteCustomerDialog, open })}
        title="Confirm Delete"
        description={`Are you sure you want to delete "${deleteCustomerDialog.customerName}"?`}
        onConfirm={confirmDeleteCustomer}
        confirmText="Ok"
        cancelText="Cancel"
      />

      <ConfirmationDialog
        open={deleteAdminDialog.open}
        onOpenChange={(open) => setDeleteAdminDialog({ ...deleteAdminDialog, open })}
        title="Confirm Delete"
        description={`Are you sure you want to delete "${deleteAdminDialog.adminName}"?`}
        onConfirm={confirmDeleteAdmin}
        confirmText="Ok"
        cancelText="Cancel"
      />
    </div>
  );
};

export default SuperAdminDashboard;
