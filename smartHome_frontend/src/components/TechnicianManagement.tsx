import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { API_BASE_URL } from '@/config/api';
import { 
  Wrench, 
  Plus, 
  RefreshCw, 
  Trash2, 
  Edit2,
  UserCheck,
  UserX
} from 'lucide-react';
import ConfirmationDialog from './ConfirmationDialog';

interface Technician {
  _id: string;
  phone_number: string;
  full_name: string;
  email?: string;
  employee_id?: string;
  is_active: boolean;
  added_by: string;
  created_at: string;
}

const TechnicianManagement = () => {
  const { user } = useAuth();
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTechnician, setEditingTechnician] = useState<Technician | null>(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, technicianId: '', technicianName: '' });
  
  const [formData, setFormData] = useState({
    phone_number: '',
    full_name: '',
    email: '',
    employee_id: '',
  });

  useEffect(() => {
    fetchTechnicians();
  }, []);

  const fetchTechnicians = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/v1/technicians`);
      const result = await response.json();
      if (result.success) {
        setTechnicians(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching technicians:', error);
      toast({
        title: "Error",
        description: "Failed to fetch technicians.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTechnician = async () => {
    if (!formData.phone_number || !formData.full_name) {
      toast({
        title: "Error",
        description: "Phone number and name are required.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/v1/technicians`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          added_by: user?.id,
        }),
      });

      const result = await response.json();
      if (result.success) {
        toast({
          title: "Success",
          description: "Technician added successfully.",
        });
        setIsAddDialogOpen(false);
        resetForm();
        fetchTechnicians();
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to add technician.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error adding technician:', error);
      toast({
        title: "Error",
        description: "Failed to add technician.",
        variant: "destructive",
      });
    }
  };

  const handleEditTechnician = async () => {
    if (!editingTechnician || !formData.full_name) {
      toast({
        title: "Error",
        description: "Name is required.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/v1/technicians/${editingTechnician._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: formData.full_name,
          email: formData.email,
        }),
      });

      const result = await response.json();
      if (result.success) {
        toast({
          title: "Success",
          description: "Technician updated successfully.",
        });
        setIsEditDialogOpen(false);
        setEditingTechnician(null);
        resetForm();
        fetchTechnicians();
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to update technician.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error updating technician:', error);
      toast({
        title: "Error",
        description: "Failed to update technician.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteTechnician = async () => {
    if (!deleteDialog.technicianId) return;

    try {
      const response = await fetch(`${API_BASE_URL}/v1/technicians/${deleteDialog.technicianId}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      if (result.success) {
        toast({
          title: "Success",
          description: "Technician deleted successfully.",
        });
        fetchTechnicians();
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to delete technician.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error deleting technician:', error);
      toast({
        title: "Error",
        description: "Failed to delete technician.",
        variant: "destructive",
      });
    } finally {
      setDeleteDialog({ open: false, technicianId: '', technicianName: '' });
    }
  };

  const handleToggleActive = async (technician: Technician) => {
    try {
      const response = await fetch(`${API_BASE_URL}/v1/technicians/${technician._id}/toggle-active`, {
        method: 'POST',
      });

      const result = await response.json();
      if (result.success) {
        toast({
          title: "Success",
          description: `Technician ${result.data.is_active ? 'activated' : 'deactivated'} successfully.`,
        });
        fetchTechnicians();
      }
    } catch (error) {
      console.error('Error toggling technician status:', error);
      toast({
        title: "Error",
        description: "Failed to update technician status.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      phone_number: '',
      full_name: '',
      email: '',
      employee_id: '',
    });
  };

  const openEditDialog = (technician: Technician) => {
    setEditingTechnician(technician);
    setFormData({
      phone_number: technician.phone_number,
      full_name: technician.full_name,
      email: technician.email || '',
      employee_id: technician.employee_id || '',
    });
    setIsEditDialogOpen(true);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              Technician Management
            </CardTitle>
            <CardDescription>Add and manage technicians</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchTechnicians}
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Technician
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Technician</DialogTitle>
                  <DialogDescription>Enter technician details below</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      placeholder="Enter phone number"
                      value={formData.phone_number}
                      onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      placeholder="Enter full name"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="employee_id">Employee ID</Label>
                    <Input
                      id="employee_id"
                      placeholder="Enter employee ID"
                      value={formData.employee_id}
                      onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                    />
                  </div>
                  <Button onClick={handleAddTechnician} className="w-full">
                    Add Technician
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin text-purple-600" />
          </div>
        ) : technicians.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No technicians found. Add your first technician.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Added</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {technicians.map((technician) => (
                <TableRow key={technician._id}>
                  <TableCell className="font-medium">{technician.full_name}</TableCell>
                  <TableCell>{technician.phone_number}</TableCell>
                  <TableCell>{technician.email || '-'}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      technician.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {technician.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  <TableCell>
                    {technician.created_at 
                      ? new Date(technician.created_at).toLocaleDateString() 
                      : '-'}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleActive(technician)}
                        title={technician.is_active ? 'Deactivate' : 'Activate'}
                      >
                        {technician.is_active ? (
                          <UserX className="h-4 w-4 text-red-500" />
                        ) : (
                          <UserCheck className="h-4 w-4 text-green-500" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(technician)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteDialog({
                          open: true,
                          technicianId: technician._id,
                          technicianName: technician.full_name,
                        })}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Technician</DialogTitle>
            <DialogDescription>Update technician details</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Full Name *</Label>
              <Input
                id="edit-name"
                placeholder="Enter full name"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                placeholder="Enter email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <Button onClick={handleEditTechnician} className="w-full">
              Update Technician
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
        onConfirm={handleDeleteTechnician}
        title="Delete Technician"
        description={`Are you sure you want to delete ${deleteDialog.technicianName}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </Card>
  );
};

export default TechnicianManagement;
