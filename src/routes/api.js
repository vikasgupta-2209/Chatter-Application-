import express from 'express';
import  {Router} from 'express';
import {Message} from '../models/Message.js';
const router=Router();



// GET /api/messages — fetch chat history (last 50 messages)
router.get('/messages', async (req, res) => {
  try {
    const messages = await Message.find()
      .sort({ timestamp: -1 })
      .limit(50)
      .lean();
    res.json({ success: true, messages: messages.reverse() });
  } catch (err) {
    console.error('Error fetching messages:', err.message);
    res.json({ success: true, messages: [] });
  }
});



// GET /api/health — health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export {router};
