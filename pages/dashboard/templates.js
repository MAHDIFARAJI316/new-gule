import { useState, useEffect } from 'react';

// Helper function for formatting date (optional)
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Helper to truncate text
const truncateText = (text, maxLength) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};


export default function TemplatesPage({ initialTemplates, initialError, user: ssrUser }) {
  // Initialize state with server-side props
  const [templates, setTemplates] = useState(initialTemplates || []);
  //isLoading is false initially if data is provided by SSR, true if fetching client-side
  const [isLoading, setIsLoading] = useState(!initialTemplates && !initialError);
  const [error, setError] = useState(initialError || null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Preview state for template creation form
  const [previewVariables, setPreviewVariables] = useState('{\n  "name": "John Doe",\n  "product": "Awesome Product"\n}');
  const [renderedPreview, setRenderedPreview] = useState('');
  const [previewError, setPreviewError] = useState('');

  // Client-side template rendering function (mirrors backend logic for {{key}})
  const clientRenderTemplate = (body, variables) => {
    if (!variables || typeof variables !== 'object') {
      return body;
    }
    let renderedBody = body;
    for (const key in variables) {
      if (Object.hasOwnProperty.call(variables, key)) {
        const placeholder = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
        renderedBody = renderedBody.replace(placeholder, variables[key]);
      }
    }
    return renderedBody;
  };

  const handlePreview = () => {
    setPreviewError('');
    setRenderedPreview('');
    try {
      const currentBody = formBody; // Use the body from the form state
      const vars = previewVariables.trim() ? JSON.parse(previewVariables) : {};
      if (typeof vars !== 'object' || Array.isArray(vars)) {
        setPreviewError('Sample variables must be a valid JSON object.');
        return;
      }
      setRenderedPreview(clientRenderTemplate(currentBody, vars));
    } catch (e) {
      setPreviewError('Invalid JSON format for sample variables. Please check the syntax.');
      console.error("JSON parsing error for preview:", e);
    }
  };


  // Fetch templates
  const fetchTemplates = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/templates');
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || `Failed to fetch templates (status: ${res.status})`);
      }
      const data = await res.json();
      setTemplates(data.data || []);
    } catch (err) {
      console.error("Fetch templates error:", err);
      setError(err.message);
      setTemplates([]); // Clear templates on error
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Only fetch client-side if data wasn't provided by SSR or if there was an initial error
    if (!initialTemplates && !initialError) {
      fetchTemplates();
    }
    // If there was an initialError from SSR, the error state is already set.
    // User might want a manual refresh button in that case, or we could retry.
  }, [initialTemplates, initialError]); // Depend on these props

  // Handle Create Template
  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setIsSubmitting(true);

    if (!formName.trim() || !formBody.trim()) {
      setFormError('Template name and body cannot be empty.');
      setIsSubmitting(false);
      return;
    }
    if (formBody.length > 1000) {
        setFormError('Template body cannot exceed 1000 characters.');
        setIsSubmitting(false);
        return;
    }

    try {
      const res = await fetch('/api/v1/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formName, body: formBody }),
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || `Failed to create template (status: ${res.status})`);
      }
      setFormSuccess('Template created successfully!');
      setFormName('');
      setFormBody('');
      fetchTemplates(); // Refresh the list
    } catch (err) {
      console.error("Create template error:", err);
      setFormError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete Template
  const handleDeleteTemplate = async (templateId) => {
    if (!confirm('Are you sure you want to delete this template?')) {
      return;
    }
    try {
      const res = await fetch(`/api/v1/templates/${templateId}`, { method: 'DELETE' });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || `Failed to delete template (status: ${res.status})`);
      }
      alert('Template deleted successfully!'); // Simple feedback
      fetchTemplates(); // Refresh list
    } catch (err) {
      console.error("Delete template error:", err);
      alert(`Error deleting template: ${err.message}`); // Simple feedback
    }
  };

  // Basic styling (can be moved to CSS modules or a global CSS file)
  const styles = {
    page: { padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' },
    section: { marginBottom: '30px', padding: '20px', border: '1px solid #eee', borderRadius: '8px', backgroundColor: '#f9f9f9' },
    title: { marginTop: '0', color: '#333', fontSize: '1.5em' }, // Adjusted title size
    list: { listStyle: 'none', padding: 0 },
    listItem: {
      marginBottom: '15px',
      padding: '15px',
      border: '1px solid #ddd',
      borderRadius: '5px',
      backgroundColor: 'white',
      display: 'flex', // Added for flex layout
      flexDirection: 'column', // Stack content vertically
      gap: '10px', // Space between elements in list item
    },
    listItemHeader: { // New style for name and delete button row
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap', // Allow wrapping if name is too long
      gap: '10px',
    },
    templateName: { fontSize: '1.2em', fontWeight: 'bold', color: '#007bff', margin: 0 }, // Removed margin
    templateMeta: { fontSize: '0.9em', color: '#666', margin: '0' }, // Removed margin, ensure it's block or flex item for gap
    templateBody: { fontSize: '1em', color: '#444', whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: '100px', overflowY: 'auto', border: '1px solid #eee', padding: '5px', marginTop: '5px' },
    deleteButton: { padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.9em' }, // Adjusted padding/fontSize
    form: { display: 'flex', flexDirection: 'column', gap: '15px' },
    input: { padding: '10px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '1em' },
    textarea: { padding: '10px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '1em', minHeight: '100px', resize: 'vertical' },
    submitButton: { padding: '10px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1em', alignSelf: 'flex-start' },
    loading: { textAlign: 'center', fontSize: '1.2em', color: '#555' },
    error: { color: 'red', border: '1px solid red', padding: '10px', borderRadius: '4px', backgroundColor: '#ffe0e0'},
    success: { color: 'green', border: '1px solid green', padding: '10px', borderRadius: '4px', backgroundColor: '#e0ffe0' },
    placeholdersInfo: { fontSize: '0.9em', color: '#555', marginTop: '5px', padding:'5px', backgroundColor:'#f0f0f0', borderRadius:'4px' }
  };

  return (
    <div style={styles.page}>
      <h1>Template Management</h1>

      {/* Create New Template Form */}
      <section style={styles.section}>
        <h2 style={styles.title}>Create New Template</h2>
        <form onSubmit={handleCreateTemplate} style={styles.form}>
          <div>
            <label htmlFor="templateName">Template Name:</label>
            <input
              id="templateName"
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              required
              style={styles.input}
              placeholder="e.g., Welcome Email"
            />
          </div>
          <div>
            <label htmlFor="templateBody">Template Body:</label>
            <textarea
              id="templateBody"
              value={formBody}
              onChange={(e) => setFormBody(e.target.value)}
              required
              maxLength={1000}
              style={styles.textarea}
              placeholder="Enter your template content here..."
            />
            <div style={styles.placeholdersInfo}>
              You can use placeholders like <code>{"{{name}}"}</code>, <code>{"{{email}}"}</code>, <code>{"{{orderId}}"}</code>, etc. These will be replaced with actual data when the campaign is sent.
            </div>
            <small>{formBody.length}/1000 characters</small>
          </div>

          {/* Client-side Preview Section */}
          <div style={{ border: '1px dashed #ccc', padding: '15px', borderRadius: '5px', marginTop: '15px' }}>
            <h4 style={{marginTop: 0}}>Live Preview (Client-Side)</h4>
            <div>
              <label htmlFor="previewVariables">Sample Variables (JSON):</label>
              <textarea
                id="previewVariables"
                value={previewVariables}
                onChange={(e) => setPreviewVariables(e.target.value)}
                style={{...styles.textarea, minHeight: '60px', fontSize: '0.9em'}}
                placeholder='e.g., { "name": "Alice", "code": "XMAS100" }'
              />
            </div>
            <button type="button" onClick={handlePreview} style={{...styles.submitButton, backgroundColor: '#6c757d', marginTop: '10px', marginBottom: '10px' }}>
              Generate Preview
            </button>
            {previewError && <p style={{...styles.error, fontSize: '0.9em'}}>{previewError}</p>}
            {renderedPreview && (
              <div>
                <strong>Preview Output:</strong>
                <div style={{ whiteSpace: 'pre-wrap', padding: '10px', border: '1px solid #eee', backgroundColor: '#f8f9fa', borderRadius: '4px', minHeight: '50px', marginTop: '5px' }}>
                  {renderedPreview}
                </div>
              </div>
            )}
          </div>

          {formError && <p style={{...styles.error, marginTop: '10px'}}>{formError}</p>}
          {formSuccess && <p style={{...styles.success, marginTop: '10px'}}>{formSuccess}</p>}
          <button type="submit" disabled={isSubmitting} style={styles.submitButton}>
            {isSubmitting ? 'Creating...' : 'Create Template'}
          </button>
        </form>
      </section>

      {/* List of Templates */}
      <section style={styles.section}>
        <h2 style={styles.title}>Your Templates</h2>
        {isLoading && <p style={styles.loading}>Loading templates...</p>}
        {error && <p style={{...styles.error, textAlign: 'center'}}>{error}</p>}
        {!isLoading && !error && templates.length === 0 && <p>No templates found. Create one above!</p>}
        {!isLoading && !error && templates.length > 0 && (
          <ul style={styles.list}>
            {templates.map((template) => (
              <li key={template._id} style={styles.listItem}>
                <div style={styles.listItemHeader}>
                  <h3 style={styles.templateName}>{template.name}</h3>
                  <button
                    onClick={() => handleDeleteTemplate(template._id)}
                    style={styles.deleteButton}
                  >
                    Delete
                  </button>
                </div>
                <p style={styles.templateMeta}>Created: {formatDate(template.createdAt)}</p>
                <div> {/* Encapsulate preview label and body for better layout control if needed */}
                  <p style={{...styles.templateMeta, marginBottom: '5px'}}>Body (preview):</p>
                  <div style={styles.templateBody}>{truncateText(template.body, 200)}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <style jsx global>{`
        label {
          display: block;
          margin-bottom: 5px;
          font-weight: bold;
        }
        input, textarea {
          width: 100%;
          box-sizing: border-box; /* Ensures padding and border don't add to width */
        }
      `}</style>
    </div>
  );
}

export async function getServerSideProps(context) {
  // Simulate fetching user for auth (mirroring logic from utils/authMiddleware.js)
  // In a real app, this would involve session/token parsing from context.req.cookies
  const { adminUser, regularUser } = await import('../../utils/authMiddlewareHelper'); // Helper to access mock users
  const MOCK_CURRENT_USER_ROLE = 'admin'; // or 'user', align with authMiddleware.js for consistency if needed
  const currentUser = MOCK_CURRENT_USER_ROLE === 'admin' ? adminUser : regularUser;

  if (!currentUser || !currentUser.isLoggedIn) {
    return {
      redirect: {
        destination: '/login', // Assuming a login page exists
        permanent: false,
      },
    };
  }

  // Fetch templates data
  // Note: APP_URL should be set in your .env.local or use a fixed URL for dev
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  let templatesData = [];
  let fetchError = null;

  try {
    // We need to pass the cookie to the API route if it relies on it for auth.
    // The current mock authMiddleware doesn't use cookies, it directly assigns req.user.
    // For a real app, you'd forward context.req.headers.cookie.
    // Here, since our API's authMiddleware directly sets a mock user, we don't strictly need to pass cookies
    // for THIS mock setup, but it's good practice if the API expects it.
    const res = await fetch(`${baseUrl}/api/v1/templates`, {
      headers: {
        // If your API routes were checking cookies from `context.req.headers.cookie`
        // 'Cookie': context.req.headers.cookie || '',
        // For our mock, the authMiddleware sets req.user without cookies.
        // However, to simulate a real scenario where an API might need *some* indication of user context
        // even if it's mocked deeper, we can send a mock user ID if the API was built to expect it in a header.
        // For now, our API /api/v1/templates relies on the authMiddleware setting req.user directly.
      }
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || `Failed to fetch templates (status: ${res.status})`);
    }
    const data = await res.json();
    templatesData = data.data || [];
  } catch (err) {
    console.error("getServerSideProps: Fetch templates error:", err.message);
    fetchError = err.message; // Pass error to the page
  }

  return {
    props: {
      initialTemplates: templatesData,
      initialError: fetchError,
      // Pass the user role for client-side checks if needed, though SSR already gates access
      // For this page, it's not strictly for admin, but user needs to be logged in.
      user: { role: currentUser.role, name: currentUser.name } // Pass some user info
    },
  };
}