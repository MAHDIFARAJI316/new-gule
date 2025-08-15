import mongoose from 'mongoose';
import dbConnect from '../../../../utils/dbConnect';
import authMiddleware from '../../../../utils/authMiddleware';
import MessageTemplate from '../../../../models/MessageTemplateModel';

// Helper function to replace placeholders
const renderTemplate = (body, variables) => {
  if (!variables || typeof variables !== 'object') {
    return body; // No variables to replace or invalid format
  }
  let renderedBody = body;
  for (const key in variables) {
    if (Object.hasOwnProperty.call(variables, key)) {
      // Regex to match {{key}}, {{ key }}, {{ key}}, {{key }} variations
      const placeholder = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      renderedBody = renderedBody.replace(placeholder, variables[key]);
    }
  }
  return renderedBody;
};

async function handler(req, res) {
  await dbConnect();
  const { method } = req;
  const { templateId } = req.query;
  const userId = req.user._id; // From authMiddleware

  if (method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ success: false, message: `Method ${method} Not Allowed` });
  }

  if (!templateId || !mongoose.Types.ObjectId.isValid(templateId)) {
    return res.status(400).json({ success: false, message: 'Valid Template ID is required.' });
  }

  const { variables } = req.body;
  if (typeof variables !== 'object' && variables !== undefined) { // variables can be undefined if user wants to see template as is
      return res.status(400).json({ success: false, message: 'Variables must be an object if provided.' });
  }

  try {
    const template = await MessageTemplate.findById(templateId);

    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found.' });
    }

    // Security: Validate ownership
    if (template.userId.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Access denied. You do not own this template.' });
    }

    const preview = renderTemplate(template.body, variables || {}); // Pass empty object if variables are undefined

    return res.status(200).json({ success: true, data: { preview } });

  } catch (error) {
    console.error(`Error generating preview for template ${templateId}:`, error);
    return res.status(500).json({ success: false, message: `Server error while generating preview for template ${templateId}.` });
  }
}

export default authMiddleware(handler);
