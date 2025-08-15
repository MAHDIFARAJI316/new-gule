// Helper to access mock user definitions for getServerSideProps
// This avoids duplicating user objects and keeps it somewhat consistent with authMiddleware.js

export const regularUser = {
  _id: 'mockUserId123',
  name: 'Mock User',
  email: 'user@example.com',
  role: 'user',
  isLoggedIn: true, // Added for clarity in getServerSideProps
};

export const adminUser = {
  _id: 'mockAdminId123',
  name: 'Mock Admin',
  email: 'admin@example.com',
  role: 'admin',
  isLoggedIn: true, // Added for clarity in getServerSideProps
};

// You could also export the `currentUser` logic if needed,
// but getServerSideProps might want to make its own decision or get it from a session.
// For now, just exporting the user definitions.
