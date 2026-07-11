const express = require('express');
const db = require('./db');

const router = express.Router();

// GET /api/messages - Fetch all chat history
router.get('/messages', (req, res) => {
  try {
    const history = db.getMessages();
    res.json(history);
  } catch (error) {
    console.error('Error fetching chat history:', error);
    res.status(500).json({ error: 'Failed to retrieve message history' });
  }
});

// POST /api/messages - Send a message via REST API
router.post('/messages', async (req, res) => {
  try {
    const { text, user } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Message content text is required' });
    }
    if (!user || !user.username) {
      return res.status(400).json({ error: 'User profile with username is required' });
    }

    const newMessage = await db.addMessage(text, user);

    // Retrieve the Socket.io instance from the app context to broadcast the message
    const io = req.app.get('io');
    if (io) {
      io.emit('message:receive', newMessage);
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.error('Error creating message:', error);
    res.status(500).json({ error: 'Failed to deliver message' });
  }
});

// GET /api/users/online - Fetch current list of online users
router.get('/users/online', (req, res) => {
  try {
    const users = db.getOnlineUsers();
    res.json(users);
  } catch (error) {
    console.error('Error fetching online users:', error);
    res.status(500).json({ error: 'Failed to retrieve online users' });
  }
});

module.exports = router;
