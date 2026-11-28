import React, { useState, useEffect } from 'react';
import { devicesApi, usersApi } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const DebugInfo = () => {
  const { user } = useAuth();
  const [debugData, setDebugData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const runDebugQueries = async () => {
    setIsLoading(true);
    const results: any = {};

    try {
      // Check user info
      results.user = user;
      results.userId = user?.id;
      results.userIdType = typeof user?.id;

      // Check all devices via API
      const devicesResult = await devicesApi.getAll();
      results.allDevices = devicesResult.data;
      results.totalDevicesCount = devicesResult.data?.length || 0;

      // Check devices for current user
      if (user?.id) {
        const userDevicesResult = await devicesApi.getByUser(user.id);
        results.userDevices = userDevicesResult.data;
        results.userDevicesCount = userDevicesResult.data?.length || 0;
      }

      // Check users via API
      const customersResult = await usersApi.getCustomers();
      results.allUsers = customersResult.data;
      results.totalUsersCount = customersResult.data?.length || 0;

      setDebugData(results);
    } catch (error) {
      console.error('Debug query error:', error);
      results.error = error;
      setDebugData(results);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      runDebugQueries();
    }
  }, [user]);

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Debug Information</CardTitle>
        <Button onClick={runDebugQueries} disabled={isLoading}>
          {isLoading ? 'Loading...' : 'Refresh Debug Info'}
        </Button>
      </CardHeader>
      <CardContent>
        <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto max-h-96">
          {JSON.stringify(debugData, null, 2)}
        </pre>
      </CardContent>
    </Card>
  );
};

export default DebugInfo;