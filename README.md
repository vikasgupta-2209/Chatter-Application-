<<<<<<< HEAD
# 💬 Chatter — Real-Time Chat Application

A full-stack real-time chat app built with **Node.js**, **Express.js**, **Socket.IO**, and **MongoDB**.

## Features
- ✅ Real-time messaging with Socket.IO
- ✅ User onboarding with emoji avatar selection
- ✅ Chat history from MongoDB (last 50 messages)
- ✅ Live typing indicators
- ✅ Online users list with live count
- ✅ Join/leave notifications panel
- ✅ Responsive dark UI (mobile-friendly)
- ✅ Graceful fallback if MongoDB is unavailable

## Tech Stack
| Layer    | Technology            |
|----------|-----------------------|
| Runtime  | Node.js               |
| Server   | Express.js            |
| Realtime | Socket.IO             |
| Database | MongoDB + Mongoose    |
| Frontend | HTML, CSS, Vanilla JS |

## Project Structure
```
chatter/
├── server.js                  # Entry point
├── .env.example               # Environment variables template
├── src/
│   ├── config/database.js     # MongoDB connection
│   ├── models/
│   │   ├── Message.js         # Message schema
│   │   └── User.js            # User schema
│   ├── routes/api.js          # REST API routes
│   └── socket.js              # Socket.IO event handlers
└── public/
    ├── index.html             # SPA frontend
    ├── css/style.css          # Styles
    └── js/app.js              # Frontend logic
```

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your MongoDB URI
```

### 3. Start MongoDB
```bash
# Local MongoDB
mongod
# OR use MongoDB Atlas (update MONGODB_URI in .env)
```

### 4. Run the app
```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

### 5. Open in browser
```
http://localhost:3000
```

## Socket.IO Events

### Client → Server
| Event          | Payload                        | Description              |
|----------------|-------------------------------|--------------------------|
| `user:join`    | `{ username, avatar }`        | User joins the chat      |
| `message:send` | `{ text }`                    | Send a message           |
| `typing:start` | —                              | User started typing      |
| `typing:stop`  | —                              | User stopped typing      |

### Server → Client
| Event            | Payload                          | Description                 |
|------------------|----------------------------------|-----------------------------|
| `chat:history`   | `Message[]`                      | Last 50 messages on join    |
| `message:received` | `Message`                      | New message broadcast       |
| `users:list`     | `User[]`                         | Current online users        |
| `users:count`    | `number`                         | Total online count          |
| `user:joined`    | `{ user, userCount }`            | New user notification       |
| `user:left`      | `{ user, userCount }`            | User left notification      |
| `typing:update`  | `{ userId, username, isTyping }` | Typing indicator update     |

## REST API
| Method | Endpoint       | Description               |
|--------|----------------|---------------------------|
| GET    | `/api/messages`| Fetch chat history        |
| GET    | `/api/health`  | Health check              |

## Notes
- The app works without MongoDB — messages just won't be persisted between sessions.
- Messages are limited to 1000 characters.
- Usernames are limited to 30 characters.
- Chat history loads the last 50 messages.
=======
# Chatter-Application-
this is a basic realtime chat application 
>>>>>>> da4f45aef37c8d77c76e910819c249e9890f5360
