// Placeholder for authentication middleware
// In a real application, this would involve token validation (e.g., JWT)
// and fetching user details from the database.

// For now, we'll simulate a logged-in user.
// This should be replaced with actual authentication logic.

// To simulate an admin user for testing Phase 12,
// you can temporarily change mockUserId123 to mockAdminId123
const regularUser = {
  _id: 'mockUserId123',
  name: 'Mock User',
  email: 'user@example.com',
  role: 'user',
};

const adminUser = {
  _id: 'mockAdminId123',
  name: 'Mock Admin',
  email: 'admin@example.com',
  role: 'admin',
};

// Set this to adminUser for testing admin routes, regularUser otherwise
const currentUser = adminUser; // Switch this to test different roles

const authMiddleware = (handler) => async (req, res) => {
  // Simulate attaching user to request object
  // In a real scenario: verify token, find user, etc.
  req.user = currentUser;

  if (!req.user) {
    // This part would be reached if token is invalid or user not found
    // For the mock, this won't be hit unless we explicitly clear req.user
    return res.status(401).json({ message: 'Authentication required. Please log in.' });
  }

  return handler(req, res);
};

export default authMiddleware;

// Example of how it might be used with a real JWT strategy (for illustration):
/*
import jwt from 'jsonwebtoken';
import User from '../models/UserModel'; // Assuming you have a UserModel
import dbConnect from './dbConnect';

const authMiddleware = (handler) => async (req, res) => {
  await dbConnect();
  const token = req.headers.authorization?.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ message: 'Authentication token missing.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password'); // Don't send password

    if (!user) {
      return res.status(401).json({ message: 'User not found or token invalid.' });
    }

    req.user = user; // Attach user object to request
    return handler(req, res);
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

export default authMiddleware;
*/
