import authMiddleware from './authMiddleware'; // The base auth middleware

const adminAuthMiddleware = (handler) => {
  // First, apply the standard authentication middleware
  return authMiddleware(async (req, res) => {
    // After standard auth, check for admin role
    if (req.user && req.user.role === 'admin') {
      // User is authenticated and is an admin, proceed to the handler
      return handler(req, res);
    } else {
      // User is not an admin or not authenticated properly by base middleware
      return res.status(403).json({ success: false, message: 'Access denied. Administrator privileges required.' });
    }
  });
};

export default adminAuthMiddleware;
