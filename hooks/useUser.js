// Mock useUser hook for frontend role checking (Phase 12)
import { useState, useEffect } from 'react';

// This should ideally reflect the same user logic as in `utils/authMiddleware.js`
// For simplicity, we'll hardcode it here. In a real app, this would come from a context,
// a session endpoint, or a global state manager like Redux/Zustand.

const mockUsers = {
  admin: {
    _id: 'mockAdminId123',
    name: 'Mock Admin',
    email: 'admin@example.com',
    role: 'admin',
    isLoggedIn: true,
  },
  user: {
    _id: 'mockUserId123',
    name: 'Mock User',
    email: 'user@example.com',
    role: 'user',
    isLoggedIn: true,
  },
  guest: {
    isLoggedIn: false,
    role: 'guest',
  }
};

// Switch this to 'user' or 'guest' to test non-admin access to admin page
const currentMockUserType = 'admin';

export default function useUser() {
  const [user, setUser] = useState(mockUsers[currentMockUserType]);
  const [loading, setLoading] = useState(false); // In a real app, might be true initially

  // Simulate fetching user data if it were async
  // useEffect(() => {
  //   setLoading(true);
  //   // Simulate API call to /api/auth/session or similar
  //   setTimeout(() => {
  //     setUser(mockUsers[currentMockUserType]);
  //     setLoading(false);
  //   }, 500);
  // }, []);

  return { user, loading };
}
