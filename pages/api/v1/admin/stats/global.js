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

    const totalCampaigns = await Campaign.countDocuments();

    // Aggregate sent and failed counts from all campaigns
    // This is a simplified aggregation. For very large datasets,
    // consider more optimized queries or pre-aggregated stats if performance becomes an issue.
    const campaignStats = await Campaign.aggregate([
      {
        $group: {
          _id: null, // Group all documents together
          totalSent: { $sum: '$sentCount' },
          totalFailed: { $sum: '$failedCount' },
        },
      },
    ]);

    let totalMessagesSent = 0;
    let totalMessagesFailed = 0;
    if (campaignStats.length > 0) {
      totalMessagesSent = campaignStats[0].totalSent || 0;
      totalMessagesFailed = campaignStats[0].totalFailed || 0;
    }

    const totalProcessed = totalMessagesSent + totalMessagesFailed;
    const overallFailureRate = totalProcessed > 0 ? (totalMessagesFailed / totalProcessed) * 100 : 0;

    return res.status(200).json({
      success: true,
      data: {
        totalCampaigns,
        totalMessagesSent,
        totalMessagesFailed, // Added for more clarity
        overallFailureRate: parseFloat(overallFailureRate.toFixed(2)), // Rounded to 2 decimal places
      },
    });

  } catch (error) {
    console.error('Error fetching global campaign stats:', error);
    return res.status(500).json({ success: false, message: 'Server error while fetching global stats.' });
  }
}

export default adminAuthMiddleware(handler);
