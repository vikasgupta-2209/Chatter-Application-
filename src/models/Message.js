import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  username: {
    type: String,
    required: true,
    trim: true,
    maxlength: 30,
  },
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000,
  },
  avatar: {
    type: String,
    default: null,
  },
  avatarColor: {
    type: String,
    default: '#6c63ff',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Index for efficient querying
messageSchema.index({ timestamp: -1 });

const Message = mongoose.model('Message', messageSchema);

export { Message};
