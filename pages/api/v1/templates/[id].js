// Placeholder for GET /api/v1/templates/:id and DELETE /api/v1/templates/:id
// Logic will be added in a later step.
import mongoose from 'mongoose';
import dbConnect from '../../../../utils/dbConnect';
import authMiddleware from '../../../../utils/authMiddleware';
import MessageTemplate from '../../../../models/MessageTemplateModel';

async function handler(req, res) {
  await dbConnect();
  const { query: { id }, method } = req;
  const userId = req.user._id; // From authMiddleware

  if (!mongoose.Types.ObjectId.isValid(id) && (method === 'GET' || method === 'DELETE')) {
    // For methods that require a valid ObjectId, check it early.
    // The create ('POST' in index.js) does not use this [id].js file.
    // List ('GET' in index.js) also does not use this.
    return res.status(400).json({ success: false, message: 'Invalid template ID format.' });
  }

  let template;

  switch (method) {
    case 'GET': // getTemplateById
      try {
        template = await MessageTemplate.findById(id);

        if (!template) {
          return res.status(404).json({ success: false, message: 'Template not found.' });
        }

        // Security: Validate ownership
        if (template.userId.toString() !== userId) {
          return res.status(403).json({ success: false, message: 'Access denied. You do not own this template.' });
        }

        return res.status(200).json({ success: true, data: template });
      } catch (error) {
        console.error(`Error fetching template ${id}:`, error);
        return res.status(500).json({ success: false, message: `Server error while fetching template ${id}.` });
      }

    case 'DELETE': // deleteTemplate
      try {
        template = await MessageTemplate.findById(id);

        if (!template) {
          return res.status(404).json({ success: false, message: 'Template not found.' });
        }

        // Security: Validate ownership
        if (template.userId.toString() !== userId) {
          return res.status(403).json({ success: false, message: 'Access denied. You do not own this template.' });
        }

        await MessageTemplate.deleteOne({ _id: id });

        return res.status(200).json({ success: true, message: 'Template deleted successfully.', data: {} }); // data: {} or removed template id
      } catch (error) {
        console.error(`Error deleting template ${id}:`, error);
        return res.status(500).json({ success: false, message: `Server error while deleting template ${id}.` });
      }

    default:
      res.setHeader('Allow', ['GET', 'DELETE']);
      return res.status(405).json({ success: false, message: `Method ${method} Not Allowed on /api/v1/templates/${id}` });
  }
}

export default authMiddleware(handler);
