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

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0); // Start of 7 days ago

    // This assumes campaigns have an `updatedAt` or `createdAt` field that reflects when messages were processed
    // or when the campaign was active. For simplicity, using `updatedAt` for campaigns modified recently.
    // A more accurate approach might involve a separate MessageLog model with timestamps.
    const recentCampaigns = await Campaign.find({
      updatedAt: { $gte: sevenDaysAgo }, // Campaigns updated in the last 7 days
    });

    let messageVolumeLast7Days = 0;
    recentCampaigns.forEach(campaign => {
      messageVolumeLast7Days += (campaign.sentCount || 0) + (campaign.failedCount || 0);
    });

    return res.status(200).json({ success: true, data: { messageVolumeLast7Days } });

  } catch (error) {
    console.error('Error fetching message volume for last 7 days:', error);
    return res.status(500).json({ success: false, message: 'Server error while fetching message volume.' });
  }
}

export default adminAuthMiddleware(handler);
