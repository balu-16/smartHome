// API Configuration for NestJS Backend
// This file centralizes all API endpoint configurations for the new NestJS + MongoDB backend

// Backend API Base URL - Update this to point to the new NestJS backend
// For development: 'http://localhost:3001'
// For production: Update to your deployed NestJS backend URL
export const API_BASE_URL = 'http://localhost:3001';

// API Endpoints - Same structure as before, pointing to NestJS backend
export const API_ENDPOINTS = {
  AUTH: {
    SEND_OTP: `${API_BASE_URL}/v1/auth/send-otp`,
    VERIFY_OTP: `${API_BASE_URL}/v1/auth/verify-otp`,
    REGISTER: `${API_BASE_URL}/v1/auth/register`,
    PROFILE: `${API_BASE_URL}/v1/auth/profile`,
    CLEANUP_OTPS: `${API_BASE_URL}/v1/auth/cleanup-otps`,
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

// Instructions for switching to NestJS backend:
// 1. Start the NestJS backend: cd backend && npm install && npm run start:dev
// 2. Replace the import in your code:
//    - OLD: import { API_BASE_URL, API_ENDPOINTS } from '@/config/api';
//    - NEW: import { API_BASE_URL, API_ENDPOINTS } from '@/config/api.nestjs';
// 3. Or simply update the API_BASE_URL in the original api.ts file
