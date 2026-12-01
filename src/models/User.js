import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  socketId: {
    type: String,
    required: true,
    unique: true,
  },
  username: {
    type: String,
    required: true,
    trim: true,
    maxlength: 30,
  },
  avatar: {
    type: String,
    default: null,
  },
  avatarColor: {
    type: String,
    default: '#6c63ff',
  },
  joinedAt: {
    type: Date,
    default: Date.now,
  },
  isOnline: {
    type: Boolean,
    default: true,
  },
});

const User = mongoose.model('User', userSchema);

export {User};
