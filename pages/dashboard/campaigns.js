import { useState, useEffect } from 'react';
import { useRouter } from 'next/router'; // If needed for navigation after creation

export default function CreateCampaignPage(props) { // Accept props
  const [campaignName, setCampaignName] = useState('');
  // In a real app, you'd have more fields: recipient lists, scheduling options, etc.
  const [selectedTemplateId, setSelectedTemplateId] = useState('');

  const [templates, setTemplates] = useState([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);
  const [templateError, setTemplateError] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);

  // State for template preview modal/section
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewSampleVars, setPreviewSampleVars] = useState('{\n  "name": "Jane Doe",\n  "order_id": "12345XYZ",\n  "discount_code": "SAVE20"\n}');
  const [previewContent, setPreviewContent] = useState('');
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewApiError, setPreviewApiError] = useState(null);


  // const router = useRouter(); // For navigation

  // Initialize state with server-side props for templates
  const { initialTemplates, initialTemplatesError, user: ssrUser } = props; // Assuming props are passed directly now
  const [templates, setTemplates] = useState(initialTemplates || []);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(!initialTemplates && !initialTemplatesError);
  const [templateError, setTemplateError] = useState(initialTemplatesError || null);


  // Fetch templates for the dropdown - only if not provided by SSR
  useEffect(() => {
    const fetchTemplatesForSelect = async () => {
      // This condition ensures we only fetch if SSR failed or didn't run
      if (templates.length === 0 && !templateError && isLoadingTemplates) {
        try {
          const res = await fetch('/api/v1/templates');
          if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.message || `Failed to fetch templates (status: ${res.status})`);
          }
          const data = await res.json();
          setTemplates(data.data || []);
          setTemplateError(null); // Clear error on successful fetch
        } catch (err) {
          console.error("Client Fetch templates for select error:", err);
          setTemplateError(err.message);
          setTemplates([]);
        } finally {
          setIsLoadingTemplates(false);
        }
      }
    };

    if (!initialTemplates && !initialTemplatesError) { // If SSR didn't provide data
        fetchTemplatesForSelect();
    } else if (initialTemplates) { // If SSR provided data, ensure loading is false
        setIsLoadingTemplates(false);
    }
    // If initialTemplatesError is present, isLoadingTemplates should be false, error is set.

  }, [initialTemplates, initialTemplatesError, templates.length, templateError, isLoadingTemplates]);

  const handleSubmitCampaign = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    setFormSuccess(null);

    if (!campaignName.trim()) {
      setFormError('Campaign name is required.');
      setIsSubmitting(false);
      return;
    }
    if (!selectedTemplateId) {
      setFormError('Please select a message template.');
      setIsSubmitting(false);
      return;
    }

    // Placeholder for actual campaign creation API call
    console.log('Submitting campaign:', {
      name: campaignName,
      templateId: selectedTemplateId,
      // ... other campaign data
    });

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // try {
    //   const res = await fetch('/api/v1/campaigns', { // Assuming this endpoint exists
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ name: campaignName, templateId: selectedTemplateId, /* other data */ }),
    //   });
    //   const result = await res.json();
    //   if (!res.ok) {
    //     throw new Error(result.message || 'Failed to create campaign');
    //   }
    //   setFormSuccess(`Campaign "${campaignName}" created successfully!`);
    //   setCampaignName('');
    //   setSelectedTemplateId('');
    //   // router.push(`/dashboard/campaigns/${result.data._id}`); // Navigate to campaign detail
    // } catch (err) {
    //   setFormError(err.message);
    // } finally {
    //   setIsSubmitting(false);
    // }

    // Mock success for now as campaign creation API is out of scope
    setFormSuccess(`Campaign "${campaignName}" would be created with template ID ${selectedTemplateId}.`);
    // setCampaignName('');
    // setSelectedTemplateId('');
    setIsSubmitting(false);
  };

  const handlePreviewSelectedTemplate = async () => {
    if (!selectedTemplateId) {
      setPreviewApiError("Please select a template first.");
      setShowPreviewModal(true); // Show modal to display this error too
      return;
    }

    setIsPreviewLoading(true);
    setPreviewApiError(null);
    setPreviewContent('');
    setShowPreviewModal(true);

    try {
      let vars = {};
      if (previewSampleVars.trim()) {
        vars = JSON.parse(previewSampleVars);
      }
      if (typeof vars !== 'object' || Array.isArray(vars)) {
        throw new Error('Sample variables must be a valid JSON object.');
      }

      const res = await fetch(`/api/v1/templates/${selectedTemplateId}/preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variables: vars }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || `Failed to fetch preview (status: ${res.status})`);
      }
      setPreviewContent(result.data.preview);
    } catch (err) {
      console.error("Template preview API error:", err);
      setPreviewApiError(err.message);
      setPreviewContent(''); // Clear previous preview on error
    } finally {
      setIsPreviewLoading(false);
    }
  };

  // Basic styling
  const styles = {
    page: { padding: '15px', fontFamily: 'Arial, sans-serif', maxWidth: '700px', margin: '0 auto' }, // Adjusted padding
    section: { marginBottom: '20px', padding: '15px', border: '1px solid #eee', borderRadius: '8px', backgroundColor: '#f9f9f9' }, // Adjusted padding/margin
    title: { marginTop: '0', color: '#333', fontSize: '1.5em'}, // Adjusted title size
    form: { display: 'flex', flexDirection: 'column', gap: '15px' },
    input: { padding: '10px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '1em' },
    select: { padding: '10px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '1em', backgroundColor: 'white' },
    submitButton: { padding: '10px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1em', alignSelf: 'flex-start' },
    error: { color: 'red', border: '1px solid red', padding: '10px', borderRadius: '4px', backgroundColor: '#ffe0e0'},
    success: { color: 'green', border: '1px solid green', padding: '10px', borderRadius: '4px', backgroundColor: '#e0ffe0' },
    modalBackdrop: { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
    modalContent: { backgroundColor: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', width: '90%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto' },
  };

  return (
    <div style={styles.page}>
      <h1>Create New Campaign</h1>

      <section style={styles.section}>
        <form onSubmit={handleSubmitCampaign} style={styles.form}>
          <div>
            <label htmlFor="campaignName">Campaign Name:</label>
            <input
              id="campaignName"
              type="text"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              style={styles.input}
              placeholder="e.g., Q4 Product Launch"
            />
          </div>

          <div>
            <label htmlFor="messageTemplate">Message Template:</label>
            {isLoadingTemplates && <p>Loading templates...</p>}
            {templateError && <p style={{color: 'red'}}>Error loading templates: {templateError}</p>}
            {!isLoadingTemplates && !templateError && (
              <select
                id="messageTemplate"
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                style={styles.select}
              >
                <option value="">-- Select a Template --</option>
                {templates.length > 0 ? (
                  templates.map(template => (
                    <option key={template._id} value={template._id}>
                      {template.name}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>No templates available. Create one first.</option>
                )}
              </select>
            )}
            {selectedTemplateId && (
              <button
                type="button"
                onClick={handlePreviewSelectedTemplate}
                style={{...styles.submitButton, backgroundColor: '#6c757d', marginTop: '10px', fontSize: '0.9em'}}
                disabled={isPreviewLoading}
              >
                {isPreviewLoading ? 'Loading Preview...' : 'Preview Selected Template'}
              </button>
            )}
          </div>

          {/* Other campaign fields would go here, e.g., recipient list selection */}

          {formError && <p style={styles.error}>{formError}</p>}
          {formSuccess && <p style={styles.success}>{formSuccess}</p>}

          <button type="submit" disabled={isSubmitting || isLoadingTemplates} style={styles.submitButton}>
            {isSubmitting ? 'Creating Campaign...' : 'Create Campaign'}
          </button>
        </form>
      </section>

      {/* Preview Modal */}
      {showPreviewModal && (
        <div style={styles.modalBackdrop}>
          <div style={styles.modalContent}>
            <h3 style={{marginTop: 0}}>Template Preview</h3>
            <div style={{marginBottom: '15px'}}>
              <label htmlFor="previewSampleVarsCampaign" style={{fontWeight:'normal', fontSize:'0.9em'}}>Sample Variables (JSON):</label>
              <textarea
                id="previewSampleVarsCampaign"
                value={previewSampleVars}
                onChange={(e) => setPreviewSampleVars(e.target.value)}
                style={{...styles.input, minHeight: '80px', fontSize: '0.9em', width:'100%', boxSizing:'border-box'}}
                placeholder='e.g., { "name": "Alice", "code": "XMAS100" }'
                disabled={isPreviewLoading}
              />
              <button
                type="button"
                onClick={handlePreviewSelectedTemplate}
                style={{...styles.submitButton, backgroundColor: '#007bff', marginTop: '10px', fontSize: '0.9em'}}
                disabled={!selectedTemplateId || isPreviewLoading}
              >
                {isPreviewLoading ? 'Reloading Preview...' : 'Reload Preview with Variables'}
              </button>
            </div>

            {previewApiError && <p style={{...styles.error, fontSize: '0.9em'}}>{previewApiError}</p>}

            <strong>Preview Output:</strong>
            <div style={{
              whiteSpace: 'pre-wrap',
              padding: '10px',
              border: '1px solid #eee',
              backgroundColor: '#f8f9fa',
              borderRadius: '4px',
              minHeight: '100px',
              marginTop: '5px',
              maxHeight: '300px',
              overflowY: 'auto'
            }}>
              {isPreviewLoading ? 'Loading...' : previewContent || 'No content to display.'}
            </div>
            <button onClick={() => setShowPreviewModal(false)} style={{...styles.submitButton, backgroundColor: '#6c757d', marginTop: '20px'}}>
              Close Preview
            </button>
          </div>
        </div>
      )}

      <style jsx global>{`
        label {
          display: block;
          margin-bottom: 5px;
          font-weight: bold;
        }
        input, select {
          width: 100%;
          box-sizing: border-box;
        }
      `}</style>
    </div>
  );
}

export async function getServerSideProps(context) {
  const { adminUser, regularUser } = await import('../../utils/authMiddlewareHelper');
  // Determine current user based on some logic, e.g. a fixed role for SSR or from session
  // For dashboards, usually a logged-in user is required.
  const MOCK_CURRENT_USER_ROLE_CAMPAIGN_PAGE = 'admin'; // or 'user'
  const currentUser = MOCK_CURRENT_USER_ROLE_CAMPAIGN_PAGE === 'admin' ? adminUser : regularUser;

  if (!currentUser || !currentUser.isLoggedIn) {
    return {
      redirect: {
        destination: '/login', // Or appropriate unauthorized page
        permanent: false,
      },
    };
  }

  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  let initialTemplatesData = [];
  let fetchTemplatesError = null;

  try {
    const res = await fetch(`${baseUrl}/api/v1/templates`); // Uses mock auth on API
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || `Failed to fetch templates (status: ${res.status})`);
    }
    const data = await res.json();
    initialTemplatesData = data.data || [];
  } catch (err) {
    console.error("getServerSideProps (campaigns page): Fetch templates error:", err.message);
    fetchTemplatesError = err.message;
  }

  return {
    props: {
      initialTemplates: initialTemplatesData,
      initialTemplatesError: fetchTemplatesError,
      user: { role: currentUser.role, name: currentUser.name }
    },
  };
}