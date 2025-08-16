import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "687d500c569e2bd4f330f70d", 
  requiresAuth: true // Ensure authentication is required for all operations
});
