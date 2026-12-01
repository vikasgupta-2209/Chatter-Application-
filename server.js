import dotenv from 'dotenv';
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';


import {connectDB} from './src/config/database.js';
import {router as apiRoutes} from './src/routes/api.js';
import {socketFunc as setupSocket} from './src/socket.js';


import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// ─── Connect Database ────────────────────────────────────────
connectDB();

// ─── Middleware ───────────────────────
dotenv.config();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

//  API Routes 
app.use('/api', apiRoutes);

//  Frontend 
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

//  Socket.IO 
setupSocket(io);

//  Start Server 
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(` Chatter App running at http://localhost:${PORT}`);
  console.log(`Socket.IO ready`);
  console.log(` Environment: ${process.env.NODE_ENV || 'development'}\n`);
});
