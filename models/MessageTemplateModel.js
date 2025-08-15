import mongoose from 'mongoose';

const MessageTemplateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Template name is required.'],
    trim: true,
  },
  body: {
    type: String,
    required: [true, 'Template body is required.'],
    maxlength: [1000, 'Template body cannot exceed 1000 characters.'],
  },
  userId: {
    type: String, // Using String to store mockUser._id, in a real scenario with mongoose.Schema.Types.ObjectId, ensure it's 'mongoose.Schema.Types.ObjectId'
    // type: mongoose.Schema.Types.ObjectId,
    // ref: 'User', // Assuming a User model exists and is registered with Mongoose
    required: [true, 'User ID is required.'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Ensure the model is not recompiled if it already exists
export default mongoose.models.MessageTemplate || mongoose.model('MessageTemplate', MessageTemplateSchema);
