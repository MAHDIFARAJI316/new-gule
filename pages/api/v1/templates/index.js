// Placeholder for POST /api/v1/templates and GET /api/v1/templates
// Logic will be added in a later step.
import dbConnect from '../../../../utils/dbConnect';
import authMiddleware from '../../../../utils/authMiddleware';
import MessageTemplate from '../../../../models/MessageTemplateModel';

async function handler(req, res) {
  await dbConnect();
  const { method } = req;

  switch (method) {
    case 'POST': // createTemplate
      try {
        const { name, body } = req.body;
        const userId = req.user._id; // From authMiddleware

        if (!name || !body) {
          return res.status(400).json({ success: false, message: 'Name and body are required.' });
        }

        if (body.length > 1000) {
          return res.status(400).json({ success: false, message: 'Template body cannot exceed 1000 characters.' });
        }

        const newTemplate = new MessageTemplate({ name, body, userId });
        await newTemplate.save();

        return res.status(201).json({ success: true, data: newTemplate });
      } catch (error) {
        console.error('Error creating template:', error);
        if (error.name === 'ValidationError') {
          return res.status(400).json({ success: false, message: error.message });
        }
        return res.status(500).json({ success: false, message: 'Server error while creating template.' });
      }

    case 'GET': // getUserTemplates
      try {
        const userId = req.user._id; // From authMiddleware
        const templates = await MessageTemplate.find({ userId }).sort({ createdAt: -1 });

        return res.status(200).json({ success: true, data: templates });
      } catch (error) {
        console.error('Error fetching templates:', error);
        return res.status(500).json({ success: false, message: 'Server error while fetching templates.' });
      }

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({ success: false, message: `Method ${method} Not Allowed` });
  }
}

export default authMiddleware(handler);
