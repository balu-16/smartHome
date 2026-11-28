import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_ENDPOINTS } from '@/config/api';
import { usersApi, authApi } from '@/services/api';

export interface User {
  id: string;
  name: string;
  phone_number: string;
  email?: string;
  role: 'customer' | 'admin' | 'superadmin' | 'technician';
  employee_id?: string;
}

interface AuthContextType {
  user: User | null;
  login: (phone_number: string, otp: string, role: 'customer' | 'admin' | 'technician') => Promise<boolean>;
  logout: () => void;
  signup: (userData: any) => Promise<boolean>;
  superAdminLogin: (phone_number: string, otp: string) => Promise<boolean>;
  technicianLogin: (phone_number: string, otp: string) => Promise<boolean>;
  generateOtp: (phone_number: string, role: 'customer' | 'admin' | 'superadmin' | 'technician', isSignup?: boolean) => Promise<boolean>;
  verifyOtp: (phone_number: string, otp: string, name?: string) => Promise<boolean>;
  isLoading: boolean;
  requestLocationPermission: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored auth data on mount
    const storedUser = localStorage.getItem('auth_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('auth_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (phone_number: string, otp: string, role: 'customer' | 'admin'): Promise<boolean> => {
    setIsLoading(true);

    try {
      // Use backend API to find user by phone
      const userResult = await usersApi.findByPhone(phone_number);

      if (!userResult.exists || !userResult.user) {
        setIsLoading(false);
        return false;
      }

      // Verify user type matches requested role
      if (role === 'customer' && userResult.userType !== 'customer') {
        setIsLoading(false);
        return false;
      }
      if (role === 'admin' && userResult.userType !== 'admin') {
        setIsLoading(false);
        return false;
      }

      // Verify OTP using the backend API
      const isOtpValid = await verifyOtp(phone_number, otp);
      if (!isOtpValid) {
        setIsLoading(false);
        return false;
      }

      const userData = {
        id: userResult.user.id,
        name: userResult.user.full_name,
        phone_number: userResult.user.phone_number,
        role: role as 'customer' | 'admin',
        employee_id: userResult.user.employee_id,
      };

      setUser(userData);
      localStorage.setItem('auth_user', JSON.stringify(userData));
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('Login error:', error);
      setIsLoading(false);
      return false;
    }
  };

  const superAdminLogin = async (phone_number: string, otp: string): Promise<boolean> => {
    setIsLoading(true);

    try {
      // Use backend API to find user by phone
      const userResult = await usersApi.findByPhone(phone_number);

      if (!userResult.exists || !userResult.user || userResult.userType !== 'superadmin') {
        setIsLoading(false);
        return false;
      }

      // Verify OTP using the backend API
      const isOtpValid = await verifyOtp(phone_number, otp);
      if (!isOtpValid) {
        setIsLoading(false);
        return false;
      }

      const userData = {
        id: userResult.user.id,
        name: userResult.user.full_name,
        phone_number: userResult.user.phone_number,
        role: 'superadmin' as const,
      };

      setUser(userData);
      localStorage.setItem('auth_user', JSON.stringify(userData));
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('Super admin login error:', error);
      setIsLoading(false);
      return false;
    }
  };

  const signup = async (userData: any): Promise<boolean> => {
    setIsLoading(true);

    try {
      // Check if user already exists using backend API
      const existingUser = await usersApi.findByPhone(userData.phone_number);

      if (existingUser.exists) {
        setIsLoading(false);
        return false;
      }

      // Use verify OTP endpoint which will create the user if they don't exist
      const response = await fetch(API_ENDPOINTS.AUTH.VERIFY_OTP, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: userData.phone_number,
          otp: userData.otp,
          name: userData.name,
          email: userData.email,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        setIsLoading(false);
        return false;
      }

      const authData = {
        id: result.user.id,
        name: result.user.name || userData.name,
        phone_number: result.user.phoneNumber || userData.phone_number,
        email: result.user.email || userData.email,
        role: 'customer' as const,
      };

      setUser(authData);
      localStorage.setItem('auth_user', JSON.stringify(authData));
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('Signup error:', error);
      setIsLoading(false);
      return false;
    }
  };

  const generateOtp = async (phone_number: string, role: 'customer' | 'admin' | 'superadmin', isSignup: boolean = false): Promise<boolean> => {
    try {
      console.log(`🔍 Generating OTP for phone: ${phone_number}, role: ${role}, isSignup: ${isSignup}`);
      
      const result = await authApi.sendOtp(phone_number);
      
      console.log('📱 Backend OTP response:', result);

      if (!result.success) {
        console.error(`❌ Backend OTP generation failed`);
        return false;
      }

      console.log(`✅ OTP generated successfully for ${phone_number}`);
      return true;
    } catch (error) {
      console.error('Generate OTP error:', error);
      return false;
    }
  };

  const verifyOtp = async (phone_number: string, otp: string, name?: string): Promise<boolean> => {
    try {
      console.log(`🔐 Verifying OTP for phone: ${phone_number}`);
      
      const response = await fetch(API_ENDPOINTS.AUTH.VERIFY_OTP, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: phone_number, otp: otp, name: name }),
      });

      const result = await response.json();
      
      console.log('🔐 Backend OTP verification response:', result);

      if (!result.success) {
        console.error(`❌ Backend OTP verification failed: ${result.message || result.error}`);
        return false;
      }

      console.log(`✅ OTP verified successfully for ${phone_number}`);
      return true;
    } catch (error) {
      console.error('Verify OTP error:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('auth_user');
  };

  const technicianLogin = async (phone_number: string, otp: string): Promise<boolean> => {
    setIsLoading(true);

    try {
      // Use backend API to find user by phone
      const userResult = await usersApi.findByPhone(phone_number);

      if (!userResult.exists || !userResult.user || userResult.userType !== 'technician') {
        setIsLoading(false);
        return false;
      }

      // Verify OTP using the backend API
      const isOtpValid = await verifyOtp(phone_number, otp);
      if (!isOtpValid) {
        setIsLoading(false);
        return false;
      }

      const userData = {
        id: userResult.user.id,
        name: userResult.user.full_name,
        phone_number: userResult.user.phone_number,
        role: 'technician' as const,
      };

      setUser(userData);
      localStorage.setItem('auth_user', JSON.stringify(userData));
      setIsLoading(false);
      
      // Request location permission after successful login
      requestLocationPermission();
      
      return true;
    } catch (error) {
      console.error('Technician login error:', error);
      setIsLoading(false);
      return false;
    }
  };

  const requestLocationPermission = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log('📍 Location permission granted:', position.coords);
        },
        (error) => {
          console.error('📍 Location permission denied:', error);
        }
      );
    }
  };

  const value = {
    user,
    login,
    logout,
    signup,
    superAdminLogin,
    technicianLogin,
    generateOtp,
    verifyOtp,
    isLoading,
    requestLocationPermission,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
