
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usersApi, devicesApi } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import { 
  Shield, 
  Users, 
  LogOut, 
  RefreshCw,
  Smartphone
} from 'lucide-react';

interface Customer {
  _id: string;
  id?: string;
  full_name: string;
  email?: string;
  phone_number: string;
  created_at: string;
}

interface Technician {
  _id: string;
  id?: string;
  full_name: string;
  phone_number: string;
  email?: string;
  created_at: string;
}

interface Device {
  _id: string;
  device_code: string;
  device_name: string;
  is_active: boolean;
  allocated_to_customer_name: string;
  created_at: string;
}

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
  const [isLoadingTechnicians, setIsLoadingTechnicians] = useState(false);
  const [isLoadingDevices, setIsLoadingDevices] = useState(false);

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

  const fetchTechnicians = async () => {
    setIsLoadingTechnicians(true);
    try {
      const result = await usersApi.getTechnicians();
      if (result.success) {
        setTechnicians(result.data || []);
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch technician data.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error fetching technicians:', error);
      toast({
        title: "Error",
        description: "Failed to fetch technician data.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingTechnicians(false);
    }
  };

  const fetchDevices = async () => {
    setIsLoadingDevices(true);
    try {
      const result = await devicesApi.getAll();
      if (result.success) {
        setDevices(result.data || []);
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch device data.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
      toast({
        title: "Error",
        description: "Failed to fetch device data.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingDevices(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
    fetchTechnicians();
    fetchDevices();
  }, []);

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-3">
              <img src="/logoAB.png" alt="Smart Homes" className="w-10 h-10 object-contain" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Smart Homes</h1>
                <p className="text-sm text-gray-600">Admin Portal</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-purple-600 capitalize font-semibold">{user?.role}</p>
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
            Admin Dashboard 🛡️
          </h2>
          <p className="text-gray-600">
            Manage customer accounts and system devices.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-6 mb-8">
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
        </div>

        <Tabs defaultValue="customers" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-3/4">
            <TabsTrigger value="customers">Customers</TabsTrigger>
            <TabsTrigger value="technicians">Technicians</TabsTrigger>
            <TabsTrigger value="devices">Devices</TabsTrigger>
          </TabsList>

          {/* Customers Tab */}
          <TabsContent value="customers" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Customer Details
                </CardTitle>
                <CardDescription>
                  View all registered customers (read-only)
                </CardDescription>
                <Button 
                  onClick={fetchCustomers}
                  disabled={isLoadingCustomers}
                  className="w-fit"
                >
                  {isLoadingCustomers ? (
                    <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-2" />
                  )}
                  Refresh Data
                </Button>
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

          {/* Technicians Tab */}
          <TabsContent value="technicians" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Technician Details
                </CardTitle>
                <CardDescription>
                  View all registered technicians (read-only)
                </CardDescription>
                <Button 
                  onClick={fetchTechnicians}
                  disabled={isLoadingTechnicians}
                  className="w-fit"
                >
                  {isLoadingTechnicians ? (
                    <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-2" />
                  )}
                  Refresh Data
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Full Name</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Registered</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {technicians.map((technician) => (
                        <TableRow key={technician._id || technician.id}>
                          <TableCell>{technician.full_name}</TableCell>
                          <TableCell>{technician.phone_number}</TableCell>
                          <TableCell>
                            {new Date(technician.created_at).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {technicians.length === 0 && !isLoadingTechnicians && (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No technicians found</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Devices Tab */}
          <TabsContent value="devices" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5" />
                  Device Details
                </CardTitle>
                <CardDescription>
                  View all registered devices (read-only)
                </CardDescription>
                <Button 
                  onClick={fetchDevices}
                  disabled={isLoadingDevices}
                  className="w-fit"
                >
                  {isLoadingDevices ? (
                    <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-2" />
                  )}
                  Refresh Data
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Device Code</TableHead>
                        <TableHead>Device Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Allocated To</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {devices.map((device) => (
                        <TableRow key={device._id}>
                          <TableCell className="font-mono text-sm">{device.device_code}</TableCell>
                          <TableCell>{device.device_name || '-'}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              device.is_active 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {device.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </TableCell>
                          <TableCell>{device.allocated_to_customer_name || 'Unallocated'}</TableCell>
                          <TableCell>
                            {device.created_at 
                              ? new Date(device.created_at).toLocaleDateString() 
                              : '-'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {devices.length === 0 && !isLoadingDevices && (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No devices found</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
