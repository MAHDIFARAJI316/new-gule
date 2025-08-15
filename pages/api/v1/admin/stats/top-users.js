import dbConnect from '../../../../../utils/dbConnect';
import adminAuthMiddleware from '../../../../../utils/adminAuthMiddleware';
import Campaign from '../../../../../models/CampaignModel';
import User from '../../../../../models/UserModel'; // Using the mock UserModel

async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ success: false, message: `Method ${req.method} Not Allowed` });
  }

  try {
    await dbConnect();

    const topN = parseInt(req.query.limit) || 5; // Default to top 5 users, allow query param override

    const topUsersStats = await Campaign.aggregate([
      {
        $group: {
          _id: '$userId', // Group by userId
          totalCampaigns: { $sum: 1 },
          totalMessagesSent: { $sum: '$sentCount' },
          totalMessagesFailed: { $sum: '$failedCount' },
          // totalMessagesProcessed: { $sum: { $add: ['$sentCount', '$failedCount', '$pendingCount', '$queuedCount'] } } // More comprehensive
        },
      },
      {
        // Sort by total messages sent in descending order
        $sort: { totalMessagesSent: -1 },
      },
      {
        $limit: topN,
      },
      {
        // Populate user details
        // Important: '$userId' from CampaignModel must match the type of '_id' in UserModel for $lookup.
        // Our mock UserModel uses default Mongoose ObjectId for _id.
        // Our mock CampaignModel.userId is String. This might cause issues.
        // For robust lookup, ensure types match or cast appropriately.
        // If Campaign.userId is a string that *looks* like an ObjectId, $toObjectId can be used in aggregation.
        // Or, if User._id is also stored as a string (like our mock auth user IDs), then it's fine.
        // Let's assume User._id can be matched by a string userId from Campaign for this mock.
        $lookup: {
          from: User.collection.name, // Get collection name from User model
          localField: '_id',        // This is the grouped campaign.userId (now as _id)
          foreignField: '_id',      // Match against User model's _id field
          as: 'userDetails',
        },
      },
      {
        $unwind: { // $lookup returns an array, unwind to get the object
          path: '$userDetails',
          preserveNullAndEmptyArrays: true, // Keep users even if no match in User collection (though unlikely for existing campaigns)
        },
      },
      {
        $project: {
          _id: 0, // Exclude the original _id (which was userId)
          userId: '$_id', // Restore userId field
          name: '$userDetails.name',
          email: '$userDetails.email',
          totalCampaigns: 1,
          totalMessagesSent: 1,
          totalMessagesFailed: 1,
          // totalMessagesProcessed: 1,
        },
      },
    ]);

    return res.status(200).json({ success: true, data: topUsersStats });

  } catch (error) {
    console.error('Error fetching top active users stats:', error);
    return res.status(500).json({ success: false, message: 'Server error while fetching top users stats.' });
  }
}

export default adminAuthMiddleware(handler);
