// Placeholder Notification Utility
// In a real application, these functions would use libraries like nodemailer,
// or SDKs for transactional email services (SendGrid, Mailgun) and Slack.

/**
 * Mock function to simulate sending an email notification.
 * Logs to the console instead of sending a real email.
 * @param {string} to - The recipient's email address.
 * @param {string} subject - The subject of the email.
 * @param {string} text - The plain text content of the email.
 * @param {string} [html] - Optional HTML content of the email.
 */
export async function sendEmailNotification(to, subject, text, html) {
  const mailerFromAddress = process.env.MAILER_FROM_ADDRESS || 'noreply@example.com';
  console.log('--- CONSOLE_EMAIL_NOTIFICATION ---');
  console.log(`From: ${mailerFromAddress}`);
  console.log(`To: ${to}`);
  console.log(`Subject: ${subject}`);
  console.log('Text Body:');
  console.log(text);
  if (html) {
    console.log('HTML Body (mock):');
    console.log(html);
  }
  console.log('---------------------------------');
  // In a real app:
  // const transporter = nodemailer.createTransport({
  //   host: process.env.MAILER_HOST,
  //   port: process.env.MAILER_PORT,
  //   auth: { user: process.env.MAILER_USER, pass: process.env.MAILER_PASS }
  // });
  // await transporter.sendMail({ from: mailerFromAddress, to, subject, text, html });
  return Promise.resolve(); // Simulate async operation
}

/**
 * Mock function to simulate sending a Slack notification.
 * Logs to the console instead of sending a real Slack message.
 * @param {string} message - The message to send to Slack.
 */
export async function sendSlackNotification(message) {
  const slackWebhookUrl = process.env.SLACK_WEBHOOK_URL;
  console.log('--- CONSOLE_SLACK_NOTIFICATION ---');
  console.log(`Target Webhook (mock): ${slackWebhookUrl ? 'Configured' : 'NOT CONFIGURED'}`);
  console.log(`Message: ${message}`);
  console.log('---------------------------------');
  // In a real app:
  // if (slackWebhookUrl) {
  //   await fetch(slackWebhookUrl, {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify({ text: message })
  //   });
  // } else {
  //   console.warn('SLACK_WEBHOOK_URL is not configured. Cannot send Slack notification.');
  // }
  return Promise.resolve(); // Simulate async operation
}

/**
 * Helper to get admin email recipient from environment variables.
 * @returns {string|null} Admin email address or null if not configured.
 */
export function getAdminEmailRecipient() {
    return process.env.ADMIN_EMAIL_RECIPIENT || null;
}
