import { useEffect, useState } from 'react';
import useUser from '../../hooks/useUser'; // Mock hook for user role

// Helper component for stat cards
const StatCard = ({ title, value, details, isLoading }) => (
  <div style={styles.statCard}>
    <h3 style={styles.statTitle}>{title}</h3>
    {isLoading ? (
      <p style={styles.statValue}>Loading...</p>
    ) : (
      <>
        <p style={styles.statValue}>{value}</p>
        {details && <p style={styles.statDetails}>{details}</p>}
      </>
    )}
  </div>
);

// Helper component for tables (basic)
const DataTable = ({ title, headers, data, dataKeys, isLoading, error }) => {
  if (isLoading) return <p style={{textAlign: 'center'}}>Loading {title.toLowerCase()}...</p>;
  if (error) return <p style={styles.error}>Error loading {title.toLowerCase()}: {error}</p>;
  if (!data || data.length === 0) return <p style={{textAlign: 'center'}}>No {title.toLowerCase()} data available.</p>;

  return (
    // tableContainer style is already set to overflowX: 'auto'
    <div style={styles.tableContainer}>
      <h3 style={styles.subSectionTitle}>{title}</h3>
      <table style={styles.table}>
        <thead>
          <tr>
            {headers.map(header => <th key={header} style={styles.th}>{header}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={index} style={styles.tr}>
              {dataKeys.map(key => {
                let cellValue = row[key];
                if (typeof cellValue === 'number' && key.toLowerCase().includes('rate')) {
                    cellValue = `${cellValue}%`;
                }
                return <td key={key} style={styles.td}>{cellValue === undefined || cellValue === null ? 'N/A' : String(cellValue)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};


export default function AdminDashboardPage({
  initialAdminSummaryStats,
  initialTopUsers,
  initialLineErrors,
  fetchError: ssrFetchError
}) {
  const { user, loading: userLoading } = useUser(); // Still useful for client-side checks or dynamic UI based on user

  // Initialize state with server-side props
  const [summaryStats, setSummaryStats] = useState(initialAdminSummaryStats);
  const [topUsers, setTopUsers] = useState(initialTopUsers || []);
  const [lineErrors, setLineErrors] = useState(initialLineErrors || []);

  // Loading states: if data is preloaded, not loading initially.
  // If specific data is missing from SSR (e.g. one API failed but others succeeded),
  // that part might show "N/A" or its specific error if we set individual error states.
  const [loadingGlobal, setLoadingGlobal] = useState(!initialAdminSummaryStats && !ssrFetchError);
  const [loadingUsers, setLoadingUsers] = useState(!initialTopUsers && !ssrFetchError);
  const [loadingLines, setLoadingLines] = useState(!initialLineErrors && !ssrFetchError);

  // A general error from SSR, or specific errors if fetched client-side
  const [overallError, setOverallError] = useState(ssrFetchError || null);


  // Optional: Client-side refetch logic if needed, or if SSR fails for some parts
  // For now, we'll rely on SSR data primarily.
  // If ssrFetchError is present, it means something went wrong during SSR.
  // We could add buttons for manual refresh on the client.

  // useEffect(() => {
  //   // Example: if summaryStats were not loaded by SSR, fetch them client-side
  //   if (!summaryStats && !overallError && user && user.role === 'admin') {
  //     setLoadingGlobal(true);
  //     fetch('/api/v1/admin/stats/global') // This would be part of a more complex refetch
  //       .then(res => res.json())
  //       .then(data => { /* update summaryStats */ })
  //       .catch(err => setOverallError(err.message)) // Or specific error for global
  //       .finally(() => setLoadingGlobal(false));
  //   }
  //   // Similar for other stats if needed
  // }, [user, summaryStats, topUsers, lineErrors, overallError]);


  if (userLoading && !summaryStats) { // Show loading if user is loading AND no SSR data yet
    return <div style={styles.page}><p>Loading user information...</p></div>;
  }

  // Client-side role check remains important, even if SSR does a redirect.
  // This handles cases where user state might change client-side, or if SSR check is bypassed.
  if (!user || user.role !== 'admin') {
    return (
      <div style={{...styles.page, ...styles.accessDenied}}>
        <h1>Access Denied</h1>
        <p>You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <h1 style={styles.mainTitle}>Admin Dashboard</h1>

      {ssrFetchError && <p style={{...styles.error, textAlign: 'center', marginBottom: '20px'}}>Failed to load all dashboard data during server render: {ssrFetchError}</p>}

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Summary Statistics</h2>
        {/* {loadingGlobal && !summaryStats && <p>Loading summary stats...</p>} */}
        <div style={styles.statsGrid}>
          <StatCard
            title="Total Users"
            value={summaryStats?.totalUsers ?? 'N/A'}
            isLoading={loadingGlobal && !summaryStats?.totalUsers} // Only loading if this specific stat is missing
          />
          <StatCard
            title="Total Campaigns"
            value={summaryStats?.totalCampaigns ?? 'N/A'}
            isLoading={loadingGlobal && !summaryStats?.totalCampaigns}
          />
          <StatCard
            title="Avg. Success Rate"
            value={summaryStats?.averageSuccessRate !== null && summaryStats?.averageSuccessRate !== undefined ? `${summaryStats.averageSuccessRate}%` : 'N/A'}
            isLoading={loadingGlobal && summaryStats?.averageSuccessRate === null}
          />
          <StatCard
            title="Message Volume (Last 7 Days)"
            value={summaryStats?.messageVolumeLast7Days ?? 'N/A'}
            isLoading={loadingGlobal && !summaryStats?.messageVolumeLast7Days}
          />
        </div>
      </section>

      <section style={styles.section}>
        <DataTable
          title="Top Active Users (by Messages Sent)"
          headers={['User Name', 'Email', 'Total Campaigns', 'Messages Sent', 'Messages Failed']}
          data={topUsers} // SSR or client-fetched
          dataKeys={['name', 'email', 'totalCampaigns', 'totalMessagesSent', 'totalMessagesFailed']}
          isLoading={loadingUsers} // True if client-fetching
          error={overallError} // General error for the section if SSR or client fetch fails
        />
      </section>

      <section style={styles.section}>
         <DataTable
          title="Error Rate Per Line"
          headers={['Line ID', 'Campaigns on Line', 'Sent on Line', 'Failed on Line', 'Failure Rate (%)']}
          data={lineErrors} // SSR or client-fetched
          dataKeys={['lineId', 'totalCampaignsOnLine', 'totalSentOnLine', 'totalFailedOnLine', 'failureRate']}
          isLoading={loadingLines} // True if client-fetching
          error={overallError} // General error for the section
        />
      </section>
    </div>
  );
}

export async function getServerSideProps(context) {
  const { adminUser, regularUser } = await import('../../hooks/useUser'); // Re-using mock user definitions from useUser for consistency

  // In a real app, you'd parse a session cookie from context.req.cookies
  // For mock, we'll assume the role is determined like this:
  const MOCK_ADMIN_SSR_ROLE = 'admin'; // Change to 'user' to test unauthorized redirect
  const currentUser = MOCK_ADMIN_SSR_ROLE === 'admin' ? adminUser : regularUser;

  if (!currentUser || !currentUser.isLoggedIn || currentUser.role !== 'admin') {
    return {
      redirect: {
        destination: '/dashboard/templates', // Redirect to a non-admin page or a login page
        permanent: false,
      },
    };
  }

  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  let initialAdminSummaryStats = { // Renamed for clarity
    totalUsers: null,
    totalCampaigns: null,
    averageSuccessRate: null,
    messageVolumeLast7Days: null,
  };
  let initialTopUsers = [];
  let initialLineErrors = [];
  let fetchError = null;

  try {
    // Fetch all stats in parallel
    const [
      globalStatsRes,
      totalUsersStatRes, // Changed variable name to avoid conflict with UserModel
      messageVolumeRes,
      topUsersRes,
      lineErrorsRes
    ] = await Promise.all([
      fetch(`${baseUrl}/api/v1/admin/stats/global`),
      fetch(`${baseUrl}/api/v1/admin/stats/total-users`),
      fetch(`${baseUrl}/api/v1/admin/stats/message-volume-7days`),
      fetch(`${baseUrl}/api/v1/admin/stats/top-users?limit=5`), // Fetch top 5 for SSR
      fetch(`${baseUrl}/api/v1/admin/stats/line-errors`)
    ]);

    // Process global stats
    if (globalStatsRes.ok) {
      const globalData = await globalStatsRes.json();
      if (globalData.success) {
        initialAdminSummaryStats.totalCampaigns = globalData.data.totalCampaigns;
        initialAdminSummaryStats.averageSuccessRate = parseFloat((100 - globalData.data.overallFailureRate).toFixed(2));
      } else {
        console.warn('Global stats fetch not successful:', globalData.message);
      }
    } else {
      console.warn(`Global stats API error: ${globalStatsRes.statusText}`);
    }

    // Process total users
    if (totalUsersStatRes.ok) {
      const usersData = await totalUsersStatRes.json();
      if (usersData.success) {
        initialAdminSummaryStats.totalUsers = usersData.data.totalUsers;
      } else {
        console.warn('Total users fetch not successful:', usersData.message);
      }
    } else {
      console.warn(`Total users API error: ${totalUsersStatRes.statusText}`);
    }

    // Process message volume
    if (messageVolumeRes.ok) {
      const volumeData = await messageVolumeRes.json();
      if (volumeData.success) {
        initialAdminSummaryStats.messageVolumeLast7Days = volumeData.data.messageVolumeLast7Days;
      } else {
        console.warn('Message volume fetch not successful:', volumeData.message);
      }
    } else {
      console.warn(`Message volume API error: ${messageVolumeRes.statusText}`);
    }

    // Process Top Users
    if (topUsersRes.ok) {
      const topUsersData = await topUsersRes.json();
      if (topUsersData.success) {
        initialTopUsers = topUsersData.data;
      } else {
        console.warn('Top users fetch not successful:', topUsersData.message);
      }
    } else {
      console.warn(`Top users API error: ${topUsersRes.statusText}`);
    }

    // Process Line Errors
    if (lineErrorsRes.ok) {
      const lineErrorsData = await lineErrorsRes.json();
      if (lineErrorsData.success) {
        initialLineErrors = lineErrorsData.data;
      } else {
        console.warn('Line errors fetch not successful:', lineErrorsData.message);
      }
    } else {
      console.warn(`Line errors API error: ${lineErrorsRes.statusText}`);
    }

  } catch (err) { // This will catch critical errors like network issues or JSON parsing failures in Promise.all
    console.error("getServerSideProps (admin dashboard): Critical fetch error:", err.message);
    fetchError = "Failed to load some dashboard data. Please try refreshing.";
    // Individual data pieces will remain null/empty if their specific fetch failed before this.
  }

  return {
    props: {
      initialAdminSummaryStats,
      initialTopUsers,
      initialLineErrors,
      fetchError, // A general error if any part of Promise.all failed catastrophically or if specific errors were re-thrown
    },
  };
}
const styles = {
  page: { padding: '10px', fontFamily: 'Arial, sans-serif', backgroundColor: '#f4f7f6' }, // Reduced padding for mobile
  mainTitle: { fontSize: '1.8em', color: '#333', borderBottom: '2px solid #007bff', paddingBottom: '10px', marginBottom: '20px' }, // Adjusted for mobile
  accessDenied: { textAlign: 'center', paddingTop: '50px', color: '#d9534f' },
  section: {
    marginBottom: '20px', // Reduced margin for mobile
    padding: '15px', // Reduced padding for mobile
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  sectionTitle: { marginTop: '0', color: '#007bff', borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '20px' },
  subSectionTitle: { marginTop: '0', color: '#333', marginBottom: '15px' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' },
  statCard: { padding: '20px', border: '1px solid #e0e0e0', borderRadius: '8px', backgroundColor: '#f9f9f9', textAlign: 'center' },
  statTitle: { fontSize: '1.1em', color: '#555', marginBottom: '10px', fontWeight: 'bold' },
  statValue: { fontSize: '2em', color: '#007bff', margin: '0 0 5px 0', fontWeight: 'bold' },
  statDetails: { fontSize: '0.9em', color: '#777' },
  tableContainer: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
  th: { backgroundColor: '#007bff', color: 'white', padding: '12px 15px', textAlign: 'left', borderBottom: '1px solid #ddd' },
  td: { padding: '10px 15px', borderBottom: '1px solid #eee', color: '#444' },
  tr: { '&:hover': { backgroundColor: '#f1f1f1' } }, // Note: pseudo-classes don't work directly in JS style objects
  error: { color: 'red', padding: '10px', backgroundColor: '#ffe0e0', border: '1px solid red', borderRadius: '4px' },
};
// For tr:hover, you'd typically use CSS classes or a styled-components approach.
// For simplicity here, it's just noted.
