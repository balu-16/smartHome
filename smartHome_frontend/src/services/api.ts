import { API_ENDPOINTS } from '@/config/api';

// Generic API request helper
async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.message || 'API request failed');
  }

  return data;
}

// ==================== AUTH API ====================
export const authApi = {
  sendOtp: async (phoneNumber: string, name?: string) => {
    return apiRequest<{ success: boolean; message: string; phoneNumber: string }>(
      API_ENDPOINTS.AUTH.SEND_OTP,
      { method: 'POST', body: JSON.stringify({ phoneNumber, name }) }
    );
  },

  verifyOtp: async (phoneNumber: string, otp: string, name?: string) => {
    return apiRequest<{
      success: boolean;
      message: string;
      isNewUser: boolean;
      userType: string;
      user: any;
      sessionToken: string;
    }>(API_ENDPOINTS.AUTH.VERIFY_OTP, {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, otp, name }),
    });
  },
};

// ==================== USERS API ====================
export const usersApi = {
  findByPhone: async (phoneNumber: string) => {
    return apiRequest<{
      success: boolean;
      exists: boolean;
      userType?: string;
      user?: any;
    }>(API_ENDPOINTS.USERS.FIND_BY_PHONE, {
      method: 'POST',
      body: JSON.stringify({ phoneNumber }),
    });
  },

  getById: async (id: string) => {
    return apiRequest<{ success: boolean; userType: string; user: any }>(
      API_ENDPOINTS.USERS.GET_BY_ID(id)
    );
  },

  getSuperAdmins: async () => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.USERS.SUPER_ADMINS);
  },

  getEmployees: async () => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.USERS.EMPLOYEES);
  },

  getCustomers: async () => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.USERS.CUSTOMERS);
  },

  getTechnicians: async () => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.USERS.TECHNICIANS);
  },

  getAdmins: async () => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.USERS.EMPLOYEES);
  },

  createCustomer: async (data: { phone_number: string; full_name: string; email?: string }) => {
    return apiRequest<{ success: boolean; data: any; message: string }>(
      API_ENDPOINTS.USERS.CREATE_CUSTOMER,
      { method: 'POST', body: JSON.stringify(data) }
    );
  },

  createAdmin: async (data: { phone_number: string; full_name: string; email?: string; admin_id?: string }) => {
    return apiRequest<{ success: boolean; data: any; message: string }>(
      API_ENDPOINTS.USERS.CREATE_ADMIN,
      { method: 'POST', body: JSON.stringify(data) }
    );
  },

  deleteCustomer: async (id: string) => {
    return apiRequest<{ success: boolean; message: string }>(
      API_ENDPOINTS.USERS.DELETE_CUSTOMER(id),
      { method: 'DELETE' }
    );
  },

  deleteAdmin: async (id: string) => {
    return apiRequest<{ success: boolean; message: string }>(
      API_ENDPOINTS.USERS.DELETE_ADMIN(id),
      { method: 'DELETE' }
    );
  },
};

// ==================== DEVICES API ====================
export const devicesApi = {
  getAll: async () => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.DEVICES.GET_ALL);
  },

  getById: async (id: string) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.DEVICES.GET_BY_ID(id));
  },

  getByUser: async (userId: string) => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.DEVICES.GET_BY_USER(userId));
  },

  getByRoom: async (roomId: string) => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.DEVICES.GET_BY_ROOM(roomId));
  },

  getByCode: async (code: string) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.DEVICES.GET_BY_CODE(code));
  },

  getSharedWithUser: async (userId: string) => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.DEVICES.SHARED_WITH_USER(userId));
  },

  allocate: async (data: {
    device_code: string;
    user_id: string;
    user_name?: string;
    device_name?: string;
    room_id: string;
    house_id: string;
    electronic_object?: string;
  }) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.DEVICES.ALLOCATE, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  create: async (data: any) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.DEVICES.CREATE, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: string, data: any) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.DEVICES.UPDATE(id), {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: string) => {
    return apiRequest<{ success: boolean; message: string }>(API_ENDPOINTS.DEVICES.DELETE(id), {
      method: 'DELETE',
    });
  },

  share: async (id: string, phoneNumber: string) => {
    return apiRequest<{ success: boolean; message: string }>(API_ENDPOINTS.DEVICES.SHARE(id), {
      method: 'POST',
      body: JSON.stringify({ phoneNumber }),
    });
  },

  unshare: async (id: string, userId: string) => {
    return apiRequest<{ success: boolean; message: string }>(
      API_ENDPOINTS.DEVICES.UNSHARE(id, userId),
      { method: 'DELETE' }
    );
  },
};

// ==================== HOUSES API ====================
export const housesApi = {
  getByUser: async (userId: string) => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.HOUSES.GET_BY_USER(userId));
  },

  getById: async (id: string) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.HOUSES.GET_BY_ID(id));
  },

  create: async (data: { user_id: string; house_name: string }) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.HOUSES.CREATE, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: string, data: { house_name: string }) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.HOUSES.UPDATE(id), {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: string) => {
    return apiRequest<{ success: boolean; message: string }>(API_ENDPOINTS.HOUSES.DELETE(id), {
      method: 'DELETE',
    });
  },
};

// ==================== ROOMS API ====================
export const roomsApi = {
  getByHouse: async (houseId: string) => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.ROOMS.GET_BY_HOUSE(houseId));
  },

  getById: async (id: string) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.ROOMS.GET_BY_ID(id));
  },

  create: async (data: { house_id: string; room_name: string }) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.ROOMS.CREATE, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: string, data: { room_name: string }) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.ROOMS.UPDATE(id), {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: string) => {
    return apiRequest<{ success: boolean; message: string }>(API_ENDPOINTS.ROOMS.DELETE(id), {
      method: 'DELETE',
    });
  },
};

// ==================== SWITCHES API ====================
export const switchesApi = {
  getByDevice: async (deviceId: string) => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.SWITCHES.GET_BY_DEVICE(deviceId));
  },

  getByRoom: async (roomId: string) => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.SWITCHES.GET_BY_ROOM(roomId));
  },

  getByHouse: async (houseId: string) => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.SWITCHES.GET_BY_HOUSE(houseId));
  },

  getByUser: async (userId: string) => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.SWITCHES.GET_BY_USER(userId));
  },

  getById: async (id: string) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.SWITCHES.GET_BY_ID(id));
  },

  create: async (data: any) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.SWITCHES.CREATE, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: string, data: any) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.SWITCHES.UPDATE(id), {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  toggle: async (id: string) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.SWITCHES.TOGGLE(id), {
      method: 'PUT',
    });
  },

  delete: async (id: string) => {
    return apiRequest<{ success: boolean; message: string }>(API_ENDPOINTS.SWITCHES.DELETE(id), {
      method: 'DELETE',
    });
  },
};

// ==================== GPS API ====================
export const gpsApi = {
  updateLocation: async (data: {
    device_code: string;
    device_m2m_number: string;
    latitude: number;
    longitude: number;
    accuracy?: number;
  }) => {
    return apiRequest<{ success: boolean; data: any }>(API_ENDPOINTS.GPS.UPDATE_LOCATION, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getCurrentLocation: async () => {
    return apiRequest<{ status: string; location: any }>(API_ENDPOINTS.GPS.CURRENT_LOCATION);
  },

  getDeviceData: async (deviceCode: string) => {
    return apiRequest<{ success: boolean; data: any[] }>(API_ENDPOINTS.GPS.DEVICE_DATA(deviceCode));
  },

  getDeviceHistory: async (deviceCode: string) => {
    return apiRequest<{ status: string; data: any[] }>(API_ENDPOINTS.GPS.DEVICE_HISTORY(deviceCode));
  },

  clearDeviceData: async (deviceCode: string) => {
    return apiRequest<{ success: boolean; message: string }>(API_ENDPOINTS.GPS.DEVICE_CLEAR(deviceCode), {
      method: 'DELETE',
    });
  },

  setDeviceActive: async (deviceCode: string, isActive: boolean) => {
    return apiRequest<{ success: boolean; is_active: boolean }>(API_ENDPOINTS.GPS.DEVICE_ACTIVE(deviceCode), {
      method: 'POST',
      body: JSON.stringify({ is_active: isActive }),
    });
  },
};

// Export all APIs
export const api = {
  auth: authApi,
  users: usersApi,
  devices: devicesApi,
  houses: housesApi,
  rooms: roomsApi,
  switches: switchesApi,
  gps: gpsApi,
};

export default api;
