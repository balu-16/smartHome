import React, { useState, useEffect } from 'react';
import { Edit, Trash2, ArrowLeft, Lightbulb, Share2, Users, MoveRight, Home, DoorOpen } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';

import { useToast } from '@/hooks/use-toast';
import { switchesApi, usersApi, housesApi, roomsApi } from '@/services/api';
import DeviceControl from './DeviceControl';
import { useAuth } from '../contexts/AuthContext';

interface SwitchType {
  _id: string;
  id?: string;
  device_code?: string;
  device_name?: string;
  electronic_object?: string;
  switch_is_active?: boolean;
  room_id?: string;
  created_at?: string;
}

interface Room {
  _id: string;
  id?: string;
  house_id: string;
  room_name: string;
  room_type?: string;
  created_at?: string;
}

interface SwitchListProps {
  room: Room;
  onBackToRooms?: () => void;
}

// Electronic objects are now handled during device allocation

export const SwitchList: React.FC<SwitchListProps> = ({ 
  room, 
  onBackToRooms 
}) => {
  const { user } = useAuth();
  const [switches, setSwitches] = useState<SwitchType[]>([]);
  const [loading, setLoading] = useState(true);
  // Removed manual switch creation - switches are now created automatically when devices are added
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingSwitch, setEditingSwitch] = useState<SwitchType | null>(null);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [sharingSwitch, setSharingSwitch] = useState<SwitchType | null>(null);
  const [sharePhoneNumber, setSharePhoneNumber] = useState<string>('');
  const [isSharing, setIsSharing] = useState(false);
  
  // Move device state
  const [isMoveDialogOpen, setIsMoveDialogOpen] = useState(false);
  const [movingDevice, setMovingDevice] = useState<SwitchType | null>(null);
  const [userHouses, setUserHouses] = useState<any[]>([]);
  const [selectedMoveHouseId, setSelectedMoveHouseId] = useState<string>('');
  const [availableRooms, setAvailableRooms] = useState<any[]>([]);
  const [selectedMoveRoomId, setSelectedMoveRoomId] = useState<string>('');
  const [isMoving, setIsMoving] = useState(false);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);

  // Reintroduce electronic object selection state for editing existing switches
  const ELECTRONIC_OBJECTS = [
    'LED Light', 'Ceiling Fan', 'Air Conditioner', 'Television', 'Smart TV',
    'Sound System', 'Microwave', 'Refrigerator', 'Dishwasher', 'Coffee Maker',
    'Water Heater', 'Room Heater', 'Security Camera', 'Door Lock', 'Smart Plug',
    'Smart Switch', 'Vacuum Cleaner', 'Air Purifier', 'Washing Machine', 'Dryer',
    'Table Lamp', 'Floor Lamp', 'Exhaust Fan', 'Table Fan', 'Tower Fan',
    'Window AC', 'Split AC', 'Home Theater', 'Music Player', 'Toaster',
    'Blender', 'Rice Cooker', 'Electric Fireplace', 'Motion Sensor', 'Smoke Detector',
    'Smart Thermostat', 'Smart Doorbell', 'Robot Vacuum', 'Iron', 'Garden Light',
    'Pool Pump', 'Sprinkler System', 'Humidifier', 'Dehumidifier', 'Electric Kettle',
    'Garage Door'
  ];
  const [selectedElectronicObject, setSelectedElectronicObject] = useState<string>('');

  const { toast } = useToast();

  // Reset helper for edit form
  const resetForm = () => {
    setSelectedElectronicObject('');
  };

  useEffect(() => {
    fetchSwitches();
  }, [room._id, room.id]);

  const fetchSwitches = async () => {
    try {
      setLoading(true);
      const roomId = room._id || room.id?.toString() || '';
      console.log('Fetching devices for room:', roomId);
      const result = await switchesApi.getByRoom(roomId);
      console.log('Devices result:', result);
      if (result.success) {
        // Show all devices allocated to this room (they become switches)
        const devicesInRoom = result.data || [];
        console.log('Devices in room:', devicesInRoom);
        setSwitches(devicesInRoom);
      }
    } catch (error) {
      console.error('Error fetching switches:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch switches',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSwitch = async (switchId: string, newState: boolean) => {
    try {
      await switchesApi.update(switchId, { switch_is_active: newState });
      setSwitches(switches.map(s => 
        (s._id === switchId || s.id === switchId) ? { ...s, switch_is_active: newState } : s
      ));
    } catch (error) {
      console.error('Error updating switch:', error);
      toast({
        title: 'Error',
        description: 'Failed to update switch',
        variant: 'destructive',
      });
    }
  };

  // Removed handleAddSwitch - switches are now created automatically during device allocation

  const handleEditSwitch = async () => {
    if (!editingSwitch || !selectedElectronicObject) {
      toast({
        title: 'Error',
        description: 'Electronic object is required',
        variant: 'destructive',
      });
      return;
    }

    try {
      const switchId = editingSwitch._id || editingSwitch.id?.toString() || '';
      const result = await switchesApi.update(switchId, {
        electronic_object: selectedElectronicObject,
      });

      if (result.success) {
        setSwitches(switches.map(s => 
          (s._id === switchId || s.id === switchId) ? { ...s, electronic_object: selectedElectronicObject } : s
        ));
        resetForm();
        setEditingSwitch(null);
        setIsEditDialogOpen(false);
        toast({
          title: 'Success',
          description: 'Switch updated successfully',
        });
      }
    } catch (error) {
      console.error('Error updating switch:', error);
      toast({
        title: 'Error',
        description: 'Failed to update switch',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteSwitch = async (switchId: string, deviceName: string) => {
    if (!confirm(`Are you sure you want to delete "${deviceName}"?`)) {
      return;
    }

    try {
      await switchesApi.delete(switchId);
      setSwitches(switches.filter(s => s._id !== switchId && s.id !== switchId));
      toast({
        title: 'Success',
        description: 'Switch deleted successfully',
      });
    } catch (error) {
      console.error('Error deleting switch:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete switch',
        variant: 'destructive',
      });
    }
  };



  const openEditDialog = (switchItem: SwitchType) => {
    setEditingSwitch(switchItem);
    setSelectedElectronicObject(switchItem.electronic_object || '');
    setIsEditDialogOpen(true);
  };

  // Removed resetForm - no longer needed without manual switch creation

  const openShareDialog = (switchItem: SwitchType) => {
    setSharingSwitch(switchItem);
    setSharePhoneNumber('');
    setIsShareDialogOpen(true);
  };

  // Move device functions
  const fetchUserHouses = async () => {
    if (!user) return;
    try {
      const result = await housesApi.getByUser(user.id);
      if (result.success) {
        setUserHouses(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching houses:', error);
    }
  };

  const fetchRoomsForHouse = async (houseId: string) => {
    setIsLoadingRooms(true);
    try {
      const result = await roomsApi.getByHouse(houseId);
      if (result.success) {
        setAvailableRooms(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setIsLoadingRooms(false);
    }
  };

  const openMoveDialog = async (switchItem: SwitchType) => {
    setMovingDevice(switchItem);
    setSelectedMoveHouseId('');
    setSelectedMoveRoomId('');
    setAvailableRooms([]);
    await fetchUserHouses();
    setIsMoveDialogOpen(true);
  };

  const handleHouseChange = async (houseId: string) => {
    setSelectedMoveHouseId(houseId);
    setSelectedMoveRoomId('');
    if (houseId) {
      await fetchRoomsForHouse(houseId);
    } else {
      setAvailableRooms([]);
    }
  };

  const handleMoveDevice = async () => {
    if (!movingDevice || !selectedMoveRoomId) {
      toast({
        title: 'Error',
        description: 'Please select a destination room',
        variant: 'destructive',
      });
      return;
    }

    setIsMoving(true);
    try {
      const deviceId = movingDevice._id || movingDevice.id?.toString() || '';
      const result = await switchesApi.update(deviceId, { room_id: selectedMoveRoomId });

      if (result.success) {
        // Remove device from current list since it moved to another room
        setSwitches(switches.filter(s => s._id !== deviceId && s.id !== deviceId));
        toast({
          title: 'Success',
          description: 'Device moved successfully',
        });
        setIsMoveDialogOpen(false);
        setMovingDevice(null);
      } else {
        toast({
          title: 'Error',
          description: 'Failed to move device',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      console.error('Error moving device:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to move device',
        variant: 'destructive',
      });
    } finally {
      setIsMoving(false);
    }
  };

  const handleShareSwitch = async () => {
    if (!sharingSwitch || !sharePhoneNumber.trim()) {
      toast({
        title: 'Error',
        description: 'Phone number is required',
        variant: 'destructive',
      });
      return;
    }

    setIsSharing(true);
    try {
      // Share functionality - need to implement in switches API
      // For now, sharing is not supported directly on switches
      toast({
        title: 'Info',
        description: 'Share functionality coming soon',
      });
      setIsShareDialogOpen(false);
      setSharingSwitch(null);
      setSharePhoneNumber('');
    } catch (error: any) {
      console.error('Error sharing switch:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to share switch',
        variant: 'destructive',
      });
    } finally {
      setIsSharing(false);
    }
  };

  const getIconForObject = (iconName: string | null) => {
    // You can expand this with more icons based on the icon_name
    switch (iconName) {
      case 'lightbulb':
      case 'light':
        return <Lightbulb className="h-5 w-5" />;
      default:
        return <Lightbulb className="h-5 w-5" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading switches...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {onBackToRooms && (
            <Button variant="ghost" size="sm" onClick={onBackToRooms}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Rooms
            </Button>
          )}
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Lightbulb className="h-6 w-6" />
            {room.room_type} - Switches
          </h2>
        </div>
        {/* Switches are now created automatically when devices are added */}
      </div>

      {switches.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Lightbulb className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No switches yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              Switches will appear here automatically when you add devices via QR code or device code
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {switches.map((switchItem) => (
            <Card key={switchItem._id || switchItem.id} className="transition-all hover:shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getIconForObject(null)}
                    <span className="truncate">{switchItem.electronic_object || switchItem.device_name || switchItem.device_code || 'Unnamed Device'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openMoveDialog(switchItem)}
                      title="Move to another room"
                    >
                      <MoveRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openShareDialog(switchItem)}
                      title="Share switch"
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(switchItem)}
                      title="Edit switch"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteSwitch(switchItem._id || switchItem.id?.toString() || '', switchItem.electronic_object || '')}
                      title="Delete switch"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <DeviceControl 
                    deviceType={switchItem.electronic_object}
                    isActive={switchItem.switch_is_active || false}
                    onToggle={() => handleToggleSwitch(switchItem._id || switchItem.id?.toString() || '', !switchItem.switch_is_active)}
                    onSettingChange={(setting, value) => {
                      console.log(`${switchItem.electronic_object} ${setting} changed to:`, value);
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Switch</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="editElectronicObject">Electronic Object</Label>
              <Select 
                 value={selectedElectronicObject} 
                 onValueChange={(value) => setSelectedElectronicObject(value)}
               >
                 <SelectTrigger>
                   <SelectValue placeholder="Select electronic object" />
                 </SelectTrigger>
                 <SelectContent>
                   {ELECTRONIC_OBJECTS.map((obj) => (
                     <SelectItem key={obj} value={obj}>
                       {obj}
                     </SelectItem>
                   ))}
                 </SelectContent>
               </Select>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => {
                setIsEditDialogOpen(false);
                resetForm();
                setEditingSwitch(null);
              }}>
                Cancel
              </Button>
              <Button onClick={handleEditSwitch}>
                Update Switch
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Switch</DialogTitle>
            <DialogDescription>
              Share "{sharingSwitch?.electronic_object}" with another user by entering their phone number.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="sharePhoneNumber">Phone Number</Label>
              <Input
                id="sharePhoneNumber"
                type="tel"
                placeholder="Enter phone number"
                value={sharePhoneNumber}
                onChange={(e) => setSharePhoneNumber(e.target.value)}
                disabled={isSharing}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Enter the phone number of the user you want to share this switch with.
              </p>
            </div>
            <div className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsShareDialogOpen(false);
                  setSharingSwitch(null);
                  setSharePhoneNumber('');
                }}
                disabled={isSharing}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleShareSwitch}
                disabled={isSharing || !sharePhoneNumber.trim()}
              >
                {isSharing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Sharing...
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 mr-2" />
                    Share Switch
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Move Device Dialog */}
      <Dialog open={isMoveDialogOpen} onOpenChange={setIsMoveDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MoveRight className="h-5 w-5" />
              Move Device
            </DialogTitle>
            <DialogDescription>
              Move "{movingDevice?.electronic_object}" to a different room or house.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="moveHouse" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Select House
              </Label>
              <Select 
                value={selectedMoveHouseId} 
                onValueChange={handleHouseChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a house" />
                </SelectTrigger>
                <SelectContent>
                  {userHouses.map((house) => (
                    <SelectItem key={house._id || house.id} value={house._id || house.id}>
                      {house.house_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="moveRoom" className="flex items-center gap-2">
                <DoorOpen className="h-4 w-4" />
                Select Room
              </Label>
              <Select 
                value={selectedMoveRoomId} 
                onValueChange={setSelectedMoveRoomId}
                disabled={!selectedMoveHouseId || isLoadingRooms}
              >
                <SelectTrigger>
                  <SelectValue placeholder={isLoadingRooms ? "Loading rooms..." : "Choose a room"} />
                </SelectTrigger>
                <SelectContent>
                  {availableRooms.map((room) => (
                    <SelectItem key={room._id || room.id} value={room._id || room.id}>
                      {room.room_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedMoveHouseId && availableRooms.length === 0 && !isLoadingRooms && (
                <p className="text-sm text-muted-foreground mt-1">
                  No rooms found in this house. Create a room first.
                </p>
              )}
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsMoveDialogOpen(false);
                  setMovingDevice(null);
                  setSelectedMoveHouseId('');
                  setSelectedMoveRoomId('');
                }}
                disabled={isMoving}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleMoveDevice}
                disabled={isMoving || !selectedMoveRoomId}
              >
                {isMoving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Moving...
                  </>
                ) : (
                  <>
                    <MoveRight className="h-4 w-4 mr-2" />
                    Move Device
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SwitchList;