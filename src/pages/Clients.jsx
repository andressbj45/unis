import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCog } from 'lucide-react';

export default function Clients() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <UserCog className="w-8 h-8 text-red-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Client Management</h1>
            <p className="text-gray-600 mt-2">Oversee and manage client accounts.</p>
          </div>
        </div>

        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle>Clients Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-16">
              <p className="text-gray-500">Client management interface will be built here.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}