// API Configuration
// This file centralizes all API endpoint configurations

// Backend API Base URL - NestJS + MongoDB Backend
// Use environment variable if available, fallback to production URL
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://smart-home-backend-silk.vercel.app';

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    SEND_OTP: `${API_BASE_URL}/v1/auth/send-otp`,
    VERIFY_OTP: `${API_BASE_URL}/v1/auth/verify-otp`,
    REGISTER: `${API_BASE_URL}/v1/auth/register`,
    PROFILE: `${API_BASE_URL}/v1/auth/profile`,
    CLEANUP_OTPS: `${API_BASE_URL}/v1/auth/cleanup-otps`,
  },
  USERS: {
    FIND_BY_PHONE: `${API_BASE_URL}/v1/users/find-by-phone`,
    GET_BY_ID: (id: string) => `${API_BASE_URL}/v1/users/${id}`,
    SUPER_ADMINS: `${API_BASE_URL}/v1/users/list/super-admins`,
    EMPLOYEES: `${API_BASE_URL}/v1/users/list/employees`,
    CUSTOMERS: `${API_BASE_URL}/v1/users/list/customers`,
    TECHNICIANS: `${API_BASE_URL}/v1/users/list/technicians`,
    CREATE_CUSTOMER: `${API_BASE_URL}/v1/users/create/customer`,
    CREATE_ADMIN: `${API_BASE_URL}/v1/users/create/admin`,
    DELETE_CUSTOMER: (id: string) => `${API_BASE_URL}/v1/users/customer/${id}`,
    DELETE_ADMIN: (id: string) => `${API_BASE_URL}/v1/users/admin/${id}`,
  },
  DEVICES: {
    BASE: `${API_BASE_URL}/v1/devices`,
    GET_ALL: `${API_BASE_URL}/v1/devices`,
    GET_BY_ID: (id: string) => `${API_BASE_URL}/v1/devices/${id}`,
    GET_BY_USER: (userId: string) => `${API_BASE_URL}/v1/devices/user/${userId}`,
    GET_BY_ROOM: (roomId: string) => `${API_BASE_URL}/v1/devices/room/${roomId}`,
    GET_BY_CODE: (code: string) => `${API_BASE_URL}/v1/devices/code/${code}`,
    ALLOCATE: `${API_BASE_URL}/v1/devices/allocate`,
    CREATE: `${API_BASE_URL}/v1/devices`,
    UPDATE: (id: string) => `${API_BASE_URL}/v1/devices/${id}`,
    DELETE: (id: string) => `${API_BASE_URL}/v1/devices/${id}`,
    SHARE: (id: string) => `${API_BASE_URL}/v1/devices/${id}/share`,
    UNSHARE: (id: string, userId: string) => `${API_BASE_URL}/v1/devices/${id}/unshare/${userId}`,
    SHARED_WITH_USER: (userId: string) => `${API_BASE_URL}/v1/devices/shared-with/${userId}`,
  },
  HOUSES: {
    BASE: `${API_BASE_URL}/v1/houses`,
    GET_BY_USER: (userId: string) => `${API_BASE_URL}/v1/houses/user/${userId}`,
    GET_BY_ID: (id: string) => `${API_BASE_URL}/v1/houses/${id}`,
    CREATE: `${API_BASE_URL}/v1/houses`,
    UPDATE: (id: string) => `${API_BASE_URL}/v1/houses/${id}`,
    DELETE: (id: string) => `${API_BASE_URL}/v1/houses/${id}`,
  },
  ROOMS: {
    BASE: `${API_BASE_URL}/v1/rooms`,
    GET_BY_HOUSE: (houseId: string) => `${API_BASE_URL}/v1/rooms/house/${houseId}`,
    GET_BY_ID: (id: string) => `${API_BASE_URL}/v1/rooms/${id}`,
    CREATE: `${API_BASE_URL}/v1/rooms`,
    UPDATE: (id: string) => `${API_BASE_URL}/v1/rooms/${id}`,
    DELETE: (id: string) => `${API_BASE_URL}/v1/rooms/${id}`,
  },
  SWITCHES: {
    BASE: `${API_BASE_URL}/v1/switches`,
    GET_BY_DEVICE: (deviceId: string) => `${API_BASE_URL}/v1/switches/device/${deviceId}`,
    GET_BY_ROOM: (roomId: string) => `${API_BASE_URL}/v1/switches/room/${roomId}`,
    GET_BY_HOUSE: (houseId: string) => `${API_BASE_URL}/v1/switches/house/${houseId}`,
    GET_BY_USER: (userId: string) => `${API_BASE_URL}/v1/switches/user/${userId}`,
    GET_BY_ID: (id: string) => `${API_BASE_URL}/v1/switches/${id}`,
    CREATE: `${API_BASE_URL}/v1/switches`,
    UPDATE: (id: string) => `${API_BASE_URL}/v1/switches/${id}`,
    TOGGLE: (id: string) => `${API_BASE_URL}/v1/switches/${id}/toggle`,
    DELETE: (id: string) => `${API_BASE_URL}/v1/switches/${id}`,
  },
  GPS: {
    UPDATE_LOCATION: `${API_BASE_URL}/v1/gps-signal/update-location`,
    CURRENT_LOCATION: `${API_BASE_URL}/v1/gps-signal/current-location`,
    DEVICE_DATA: (deviceCode: string) => `${API_BASE_URL}/v1/gps-signal/device/${deviceCode}/data`,
    DEVICE_HISTORY: (deviceCode: string) => `${API_BASE_URL}/v1/gps-signal/${deviceCode}/history`,
    DEVICE_CLEAR: (deviceCode: string) => `${API_BASE_URL}/v1/gps-signal/device/${deviceCode}/clear`,
    DEVICE_ACTIVE: (deviceCode: string) => `${API_BASE_URL}/v1/gps-signal/device/${deviceCode}/active`,
  },
  SMS: {
    SEND: `${API_BASE_URL}/v1/sms/send`,
  },
  HEALTH: `${API_BASE_URL}/health`,
};