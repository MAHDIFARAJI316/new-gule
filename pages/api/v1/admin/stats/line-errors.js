import dbConnect from '../../../../../utils/dbConnect';
import adminAuthMiddleware from '../../../../../utils/adminAuthMiddleware';
import Campaign from '../../../../../models/CampaignModel'; // Using the mock CampaignModel

async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ success: false, message: `Method ${req.method} Not Allowed` });
  }

  try {
    await dbConnect();

    const lineErrorStats = await Campaign.aggregate([
      {
        $match: { // Optionally filter for campaigns that have processed messages
          $or: [
            { sentCount: { $gt: 0 } },
            { failedCount: { $gt: 0 } }
          ]
        }
      },
      {
        $group: {
          _id: '$lineId', // Group by lineId
          totalSentOnLine: { $sum: '$sentCount' },
          totalFailedOnLine: { $sum: '$failedCount' },
          totalCampaignsOnLine: { $sum: 1 }, // Count of campaigns that used this line
        },
      },
      {
        $project: {
          _id: 0, // Exclude the default _id
          lineId: '$_id', // Rename _id to lineId
          totalSentOnLine: 1,
          totalFailedOnLine: 1,
          totalCampaignsOnLine: 1,
          failureRate: {
            $cond: {
              if: { $gt: [{ $add: ['$totalSentOnLine', '$totalFailedOnLine'] }, 0] }, // Check if total processed is > 0
              then: {
                $multiply: [
                  { $divide: ['$totalFailedOnLine', { $add: ['$totalSentOnLine', '$totalFailedOnLine'] }] },
                  100,
                ],
              },
              else: 0, // Avoid division by zero, return 0% failure rate
            },
          },
        },
      },
      {
        $sort: { failureRate: -1 }, // Sort by failure rate, highest first
      },
    ]);

    // Round failureRate to 2 decimal places
    const formattedStats = lineErrorStats.map(stat => ({
      ...stat,
      failureRate: parseFloat(stat.failureRate.toFixed(2)),
    }));

    return res.status(200).json({ success: true, data: formattedStats });

  } catch (error) {
    console.error('Error fetching line error stats:', error);
    return res.status(500).json({ success: false, message: 'Server error while fetching line error stats.' });
  }
}

export default adminAuthMiddleware(handler);
