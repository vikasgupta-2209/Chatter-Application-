import {Message} from '../src/models/Message.js';

// In-memory user store (also works without DB)
const onlineUsers = new Map();

// Avatar color palette
const AVATAR_COLORS = [
  '#FF6B6B', '#FF8E53', '#FFA94D', '#FFD93D',
  '#6BCB77', '#4D96FF', '#C77DFF', '#FF6BD6',
  '#00D2D3', '#54A0FF', '#FF9FF3', '#48DBFB',
];

function getAvatarColor(username) {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function formatTimestamp(date) {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

const socketFunc= (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // ─── USER JOIN ────────────────────────────────────────────────────────────
    socket.on('user:join', async ({ username, avatar }) => {
      const avatarColor = getAvatarColor(username);
      const user = {
        id: socket.id,
        username: username.trim(),
        avatar: avatar || null,
        avatarColor,
        joinedAt: new Date(),
      };

      onlineUsers.set(socket.id, user);

      // Emit welcome + history to the joining user
      try {
        const messages = await Message.find()
          .sort({ timestamp: -1 })
          .limit(50)
          .lean();
        socket.emit('chat:history', messages.reverse());
      } catch {
        socket.emit('chat:history', []);
      }

      // Send current online users list to joining user
      socket.emit('users:list', Array.from(onlineUsers.values()));

      // Notify everyone else of new user
      socket.broadcast.emit('user:joined', {
        user,
        userCount: onlineUsers.size,
      });

      // Update user count for everyone
      io.emit('users:count', onlineUsers.size);

      // Broadcast updated user list
      io.emit('users:list', Array.from(onlineUsers.values()));

      console.log(`👋 ${username} joined. Total users: ${onlineUsers.size}`);
    });

    // ─── SEND MESSAGE ─────────────────────────────────────────────────────────
    socket.on('message:send', async ({ text }) => {
      const user = onlineUsers.get(socket.id);
      if (!user || !text || !text.trim()) return;

      const messageData = {
        userId: socket.id,
        username: user.username,
        text: text.trim().substring(0, 1000),
        avatar: user.avatar,
        avatarColor: user.avatarColor,
        timestamp: new Date(),
      };

      // Save to DB (non-blocking, graceful fail)
      try {
        const msg = new Message(messageData);
        await msg.save();
        messageData._id = msg._id;
      } catch (err) {
        console.warn('DB save skipped:', err.message);
      }

      // Broadcast to ALL connected clients
      io.emit('message:received', messageData);
    });

    // ─── TYPING INDICATORS ───────────────────────────────────────────────────
    socket.on('typing:start', () => {
      const user = onlineUsers.get(socket.id);
      if (!user) return;
      socket.broadcast.emit('typing:update', {
        userId: socket.id,
        username: user.username,
        isTyping: true,
      });
    });

    socket.on('typing:stop', () => {
      const user = onlineUsers.get(socket.id);
      if (!user) return;
      socket.broadcast.emit('typing:update', {
        userId: socket.id,
        username: user.username,
        isTyping: false,
      });
    });

    // ─── DISCONNECT ──────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      const user = onlineUsers.get(socket.id);
      if (!user) return;

      onlineUsers.delete(socket.id);

      // Notify all users of disconnection
      io.emit('user:left', {
        user,
        userCount: onlineUsers.size,
      });

      // Stop any lingering typing indicator
      socket.broadcast.emit('typing:update', {
        userId: socket.id,
        username: user.username,
        isTyping: false,
      });

      io.emit('users:count', onlineUsers.size);
      io.emit('users:list', Array.from(onlineUsers.values()));

      console.log(`👋 ${user.username} left. Total users: ${onlineUsers.size}`);
    });
  });
};


export {
  socketFunc
}
