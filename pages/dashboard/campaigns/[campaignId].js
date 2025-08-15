import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

// Mock data - replace with actual API calls
const mockCampaignData = {
  id: '123',
  name: 'My Awesome Campaign',
  createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
  status: 'completed',
  recipients: [
    { id: 'rec1', email: 'test1@example.com', status: 'sent', retryAttempts: 0, error: null },
    { id: 'rec2', email: 'test2@example.com', status: 'failed', retryAttempts: 1, error: 'Invalid email address' },
    { id: 'rec3', email: 'test3@example.com', status: 'pending', retryAttempts: 0, error: null },
    { id: 'rec4', email: 'test4@example.com', status: 'queued', retryAttempts: 0, error: null },
    { id: 'rec5', email: 'test5@example.com', status: 'sent', retryAttempts: 0, error: null },
    { id: 'rec6', email: 'test6@example.com', status: 'failed', retryAttempts: 2, error: 'SMTP server timeout' },
  ],
};

const mockAnalyticsData = {
  totalRecipients: 6,
  sent: 2,
  failed: 2,
  pending: 1,
  queued: 1,
  successRate: (2 / 6) * 100,
};

function calculateDuration(startTime, endTime) {
  if (!startTime) return 'N/A';
  const start = new Date(startTime);
  const end = endTime ? new Date(endTime) : new Date(); // If no endTime, campaign is ongoing, calculate up to now

  let duration = (end - start) / 1000; // duration in seconds

  const days = Math.floor(duration / (24 * 3600));
  duration %= (24 * 3600);
  const hours = Math.floor(duration / 3600);
  duration %= 3600;
  const minutes = Math.floor(duration / 60);
  const seconds = Math.floor(duration % 60);

  let result = '';
  if (days > 0) result += `${days}d `;
  if (hours > 0) result += `${hours}h `;
  if (minutes > 0) result += `${minutes}m `;
  if (seconds > 0 || result === '') result += `${seconds}s`;

  return result.trim() || '0s';
}

export default function CampaignDetail() {
  const router = useRouter();
  const { campaignId } = router.query;
  const [campaign, setCampaign] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loadingRetry, setLoadingRetry] = useState(false);
  const [retryError, setRetryError] = useState(null);
  const [retrySuccess, setRetrySuccess] = useState(null);

  // Calculate hasFailedRecipients based on campaign data
  const hasFailedRecipients = campaign ? campaign.recipients.some(r => r.status === 'failed') : false;

  useEffect(() => {
    if (campaignId) {
      // Simulate fetching campaign data
      console.log(`Fetching data for campaign ${campaignId} (initial load)`);
      // Replace with: fetch(`/api/v1/campaigns/${campaignId}`)
      setCampaign(mockCampaignData); // Initial mock load

      // Simulate fetching analytics data
      // Replace with: fetch(`/api/v1/campaigns/${campaignId}/analytics`)
      setAnalytics(mockAnalyticsData); // Initial mock load
    }
  }, [campaignId]);

  const fetchCampaignData = () => {
    // Simulate re-fetching campaign data
    console.log(`Re-fetching data for campaign ${campaignId}`);
    // In a real app, this would be: const response = await fetch(`/api/v1/campaigns/${campaignId}`);
    // const data = await response.json();
    // setCampaign(data);

    // For mock, let's simulate some changes, e.g., one failed recipient is now pending
    const updatedRecipients = mockCampaignData.recipients.map(r => {
      if (r.id === 'rec2' && r.status === 'failed') { // Assuming rec2 was the one retried
        return { ...r, status: 'pending', retryAttempts: r.retryAttempts + 1, error: null };
      }
      return r;
    });
    setCampaign(prev => ({ ...prev, recipients: updatedRecipients }));

    // Also re-fetch/re-calculate analytics
    // For mock, adjust analytics based on the change
    setAnalytics(prev => ({
      ...prev,
      failed: prev.failed -1,
      pending: prev.pending +1,
      // Success rate might change if a retry leads to sent, but here it's just pending
    }));
  };


  const handleRetryFailed = async () => {
    setLoadingRetry(true);
    setRetryError(null);
    setRetrySuccess(null);
    console.log(`Attempting to retry failed recipients for campaign ${campaignId}`);

    // Simulate API Call: POST /api/v1/campaigns/:campaignId/retry-failed
    try {
      // const response = await fetch(`/api/v1/campaigns/${campaignId}/retry-failed`, { method: 'POST' });
      // if (!response.ok) {
      //   const errorData = await response.json();
      //   throw new Error(errorData.message || 'Failed to retry recipients.');
      // }
      // const result = await response.json();

      // Simulate a delay for the API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Simulate a successful response
      const mockRetryResult = { message: "Successfully queued failed recipients for retry." };
      console.log("Retry API call successful:", mockRetryResult.message);
      setRetrySuccess(mockRetryResult.message);

      // Optionally, re-fetch campaign data to update statuses
      fetchCampaignData();

    } catch (error) {
      console.error("Retry API call failed:", error);
      setRetryError(error.message);
      setRetrySuccess(null);
    } finally {
      setLoadingRetry(false);
    }
  };

  if (!campaign || !analytics) {
    return <div>Loading campaign details...</div>;
  }

  const analyticBoxStyle = {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    backgroundColor: '#f9f9f9',
    textAlign: 'center',
    flex: '1 1 150px', // Added for flex layout
  };

  const tableHeaderStyle = {
    padding: '10px 8px',
    textAlign: 'left',
    fontWeight: 'bold',
  };

  const tableCellStyle = {
    padding: '8px',
    textAlign: 'left',
  };

  const getStatusChipStyle = (status) => {
    let backgroundColor = '#e0e0e0'; // Default gray for pending/queued
    let color = '#333';

    switch (status.toLowerCase()) {
      case 'sent':
        backgroundColor = '#d4edda'; // Light green
        color = '#155724'; // Dark green
        break;
      case 'failed':
        backgroundColor = '#f8d7da'; // Light red
        color = '#721c24'; // Dark red
        break;
      case 'pending':
        backgroundColor = '#fff3cd'; // Light yellow
        color = '#856404'; // Dark yellow
        break;
      case 'queued':
        backgroundColor = '#e2e3e5'; // Light gray
        color = '#383d41'; // Dark gray
        break;
    }
    return {
      display: 'inline-block',
      padding: '4px 8px',
      borderRadius: '12px',
      fontSize: '0.85em',
      fontWeight: 'bold',
      backgroundColor,
      color,
    };
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Campaign: {campaign.name}</h1>

      {/* Placeholder for Campaign Metadata */}
      <section style={{ marginBottom: '30px', padding: '15px', border: '1px solid #eee', borderRadius: '5px' }}>
        <h2>Campaign Metadata</h2>
        <p><strong>ID:</strong> {campaign.id}</p>
        <p><strong>Status:</strong> <span style={{ fontWeight: 'bold', color: campaign.status === 'completed' ? 'green' : campaign.status === 'failed' ? 'red' : 'orange' }}>{campaign.status}</span></p>
        <p><strong>Created At:</strong> {new Date(campaign.createdAt).toLocaleString()}</p>
        <p><strong>Duration:</strong> {calculateDuration(campaign.createdAt, campaign.status === 'completed' || campaign.status === 'failed' ? new Date() : null)}</p>

        {/* Progress Bar */}
        <div style={{ marginTop: '15px' }}>
          <strong>Progress:</strong>
          <div style={{ backgroundColor: '#e0e0e0', borderRadius: '4px', padding: '2px', width: '100%', marginTop: '5px' }}>
            <div style={{
              backgroundColor: analytics.successRate > 70 ? '#4CAF50' : analytics.successRate > 40 ? '#ffc107' : '#f44336',
              width: `${Math.max(0, Math.min(100, (analytics.sent + analytics.failed) / analytics.totalRecipients * 100))}%`,
              textAlign: 'center',
              color: 'white',
              padding: '3px 0',
              borderRadius: '3px',
              fontSize: '0.8em'
            }}>
              {`${((analytics.sent + analytics.failed) / analytics.totalRecipients * 100).toFixed(1)}%`}
            </div>
          </div>
          <small>({analytics.sent} Sent, {analytics.failed} Failed out of {analytics.totalRecipients} Total)</small>
        </div>
      </section>

      {/* Retry Button Section */}
      <section style={{ marginBottom: '30px' }}>
        <button
          onClick={handleRetryFailed}
          disabled={!hasFailedRecipients || loadingRetry}
          style={{
            padding: '10px 15px',
            backgroundColor: (!hasFailedRecipients || loadingRetry) ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: (!hasFailedRecipients || loadingRetry) ? 'not-allowed' : 'pointer',
            fontSize: '1em'
          }}
        >
          {loadingRetry ? 'Retrying...' : 'Retry Failed Recipients'}
        </button>
        {retrySuccess && <p style={{ color: 'green', marginTop: '10px' }}>{retrySuccess}</p>}
        {retryError && <p style={{ color: 'red', marginTop: '10px' }}>Error: {retryError}</p>}
      </section>

      {/* Campaign Analytics Section */}
      <section style={{ marginBottom: '30px', padding: '15px', border: '1px solid #eee', borderRadius: '5px' }}>
        <h2>Campaign Analytics</h2>
        {analytics ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px' }}> {/* Changed to flexbox for better control */}
            <div style={analyticBoxStyle}><strong>Total Recipients:</strong> {analytics.totalRecipients}</div>
            <div style={analyticBoxStyle}><strong>Sent:</strong> <span style={{color: 'green'}}>{analytics.sent}</span></div>
            <div style={analyticBoxStyle}><strong>Failed:</strong> <span style={{color: 'red'}}>{analytics.failed}</span></div>
            <div style={analyticBoxStyle}><strong>Pending:</strong> <span style={{color: 'orange'}}>{analytics.pending}</span></div>
            <div style={analyticBoxStyle}><strong>Queued:</strong> <span style={{color: 'gray'}}>{analytics.queued}</span></div>
            <div style={analyticBoxStyle}>
              <strong>Success Rate:</strong>
              <span style={{color: analytics.successRate > 70 ? 'green' : analytics.successRate > 40 ? 'orange' : 'red', fontWeight: 'bold'}}>
                {` ${analytics.successRate.toFixed(2)}%`}
              </span>
            </div>
          </div>
        ) : (
          <p>Loading analytics...</p>
        )}
        {/* Optional: Placeholder for recharts chart */}
        {/* <div style={{ marginTop: '20px', height: '300px', border: '1px dashed #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <p>Chart placeholder (e.g., Recharts pie chart)</p>
        </div> */}
      </section>

      {/* Recipient Table Section */}
      <section style={{ overflowX: 'auto' }}> {/* Added for horizontal scrolling on small screens */}
        <h2>Recipients ({campaign.recipients.length})</h2>
        <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse', marginTop: '10px' }}> {/* Added minWidth */}
          <thead>
            <tr style={{ borderBottom: '2px solid #ddd', backgroundColor: '#f2f2f2' }}>
              <th style={tableHeaderStyle}>Email</th>
              <th style={tableHeaderStyle}>Status</th>
              <th style={tableHeaderStyle}>Retry Attempts</th>
              <th style={tableHeaderStyle}>Error Message</th>
            </tr>
          </thead>
          <tbody>
            {campaign.recipients.map(recipient => (
              <tr key={recipient.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={tableCellStyle}>{recipient.email}</td>
                <td style={tableCellStyle}>
                  <span style={getStatusChipStyle(recipient.status)}>
                    {recipient.status.charAt(0).toUpperCase() + recipient.status.slice(1)}
                  </span>
                </td>
                <td style={tableCellStyle}>{recipient.retryAttempts}</td>
                <td style={tableCellStyle} title={recipient.status === 'failed' && recipient.error ? recipient.error : ''}>
                  {recipient.status === 'failed' && recipient.error ?
                    (recipient.error.length > 50 ? recipient.error.substring(0, 50) + '...' : recipient.error)
                    : 'N/A'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {campaign.recipients.length === 0 && <p>No recipients in this campaign.</p>}
      </section>

      {/* Basic Styling */}
      <style jsx global>{`
        body {
          margin: 0;
          background-color: #f4f4f4;
        }
        h1, h2 {
          color: #333;
        }
      `}</style>
    </div>
  );
}
