import dbConnect from '../../../../../utils/dbConnect';
import adminAuthMiddleware from '../../../../../utils/adminAuthMiddleware';
import User from '../../../../../models/UserModel'; // Using the mock UserModel

async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ success: false, message: `Method ${req.method} Not Allowed` });
  }

  try {
    await dbConnect();
    const totalUsers = await User.countDocuments();
    return res.status(200).json({ success: true, data: { totalUsers } });
  } catch (error) {
    console.error('Error fetching total users count:', error);
    return res.status(500).json({ success: false, message: 'Server error while fetching total users count.' });
  }
}

export default adminAuthMiddleware(handler);
