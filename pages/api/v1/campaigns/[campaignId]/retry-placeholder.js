// Placeholder for demonstrating logging for abusive retries
import dbConnect from '../../../../../utils/dbConnect';
import authMiddleware from '../../../../../utils/authMiddleware';
import Campaign from '../../../../../models/CampaignModel'; // Assuming CampaignModel exists
import User from '../../../../../models/UserModel'; // To fetch user email for notification
import { sendEmailNotification, getAdminEmailRecipient } from '../../../../../utils/notifications';

// In-memory store for simple rate limiting demonstration (not suitable for production)
const retryAttemptsStore = {}; // e.g., { 'campaignId_userId': { count: 0, timestamp: 0 } }
const MAX_RETRY_ATTEMPTS = 5; // Max retries within a time window
const RETRY_WINDOW_MS = 60 * 60 * 1000; // 1 hour window

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Only POST method allowed for retrying.' });
  }

  await dbConnect();
  const userId = req.user._id;
  const { campaignId } = req.query;

  // --- Conceptual Logging for Abusive Retries ---
  const retryKey = `${campaignId}_${userId}`;
  const now = Date.now();

  if (!retryAttemptsStore[retryKey] || (now - retryAttemptsStore[retryKey].timestamp > RETRY_WINDOW_MS)) {
    // Reset attempts if outside window or first attempt
    retryAttemptsStore[retryKey] = { count: 1, timestamp: now };
  } else {
    retryAttemptsStore[retryKey].count++;
    retryAttemptsStore[retryKey].timestamp = now;
  }

  if (retryAttemptsStore[retryKey].count > MAX_RETRY_ATTEMPTS) {
    // Log abusive retry attempt
    console.warn(
      `ABUSIVE RETRY DETECTED: User ${userId} attempting to retry campaign ${campaignId} too frequently. Attempt ${retryAttemptsStore[retryKey].count} within window.`
    );
    // Optionally, you could implement a temporary block or a more sophisticated rate limiter here.
    return res.status(429).json({
      success: false,
      message: 'Too many retry attempts for this campaign recently. Please try again later.'
    });
  }

  // Fetch campaign and ensure ownership (essential for any action endpoint)
  try {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    }
    if (campaign.userId.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Access denied to this campaign.' });
    }

    // Proceed with retry logic...
    // (e.g., find failed recipients and re-queue them)
    console.log(`User ${userId} initiated retry for failed recipients in campaign ${campaignId} (${campaign.name}). Attempt: ${retryAttemptsStore[retryKey].count}`);

    // --- Send Notification ---
    // Fetch user email for notification
    const user = await User.findById(userId); // Assuming userId on campaign is the same as req.user._id
    if (user && user.email) {
      const subject = `Retry Initiated for Campaign: ${campaign.name}`;
      const textBody = `Hello ${user.name || 'User'},\n\nA retry attempt has been successfully initiated for your campaign "${campaign.name}" (ID: ${campaignId}).\n\nWe will attempt to resend messages to previously failed recipients.\n\nThank you.`;
      sendEmailNotification(user.email, subject, textBody)
        .catch(err => console.error(`Failed to send retry initiation email to user ${user.email}:`, err));
    }

    const adminEmail = getAdminEmailRecipient();
    if (adminEmail) {
        const adminSubject = `User Initiated Retry: Campaign ${campaign.name}`;
        const adminText = `User ${user ? user.name : userId} (ID: ${userId}) initiated a retry for campaign "${campaign.name}" (ID: ${campaignId}).\nAttempt number: ${retryAttemptsStore[retryKey].count}.`;
        sendEmailNotification(adminEmail, adminSubject, adminText)
            .catch(err => console.error(`Failed to send retry initiation email to admin ${adminEmail}:`, err));
    }
    // --- End Notification ---

    // Simulate success
    return res.status(200).json({ success: true, message: 'Failed recipients queued for retry (placeholder).' });

  } catch (error) {
    console.error(`Error during retry for campaign ${campaignId}:`, error);
    return res.status(500).json({ success: false, message: 'Server error during retry process.' });
  }
}

export default authMiddleware(handler);
