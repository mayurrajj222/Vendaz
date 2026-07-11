const fs = require('fs/promises');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'messages.json');

const SEED_MESSAGES = [
  {
    id: 'seed-1',
    text: "Welcome to the real-time chat room! 🚀 Feel free to drop a message.",
    timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
    user: {
      username: "System Bot",
      avatarColor: "#8B5CF6",
      avatarEmoji: "🤖"
    }
  },
  {
    id: 'seed-2',
    text: "Hey team! I just completed the styling for our chat bubbles. Let me know what you think.",
    timestamp: new Date(Date.now() - 2.5 * 3600000).toISOString(),
    user: {
      username: "Chloe Design",
      avatarColor: "#EC4899",
      avatarEmoji: "🎨"
    }
  },
  {
    id: 'seed-3',
    text: "They look amazing Chloe! Super smooth shadows and transitions. Fits perfectly with the premium theme.",
    timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
    user: {
      username: "Marcus Backend",
      avatarColor: "#10B981",
      avatarEmoji: "⚡"
    }
  },
  {
    id: 'seed-4',
    text: "Awesome, I'm setting up the socket connection right now. We should test typing indicators next.",
    timestamp: new Date(Date.now() - 1 * 3600000).toISOString(),
    user: {
      username: "Alex Lead",
      avatarColor: "#3B82F6",
      avatarEmoji: "💻"
    }
  }
];

let messages = [];
const onlineUsers = new Map();

async function initDb() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      const data = await fs.readFile(DB_FILE, 'utf8');
      messages = JSON.parse(data);
      console.log(`[Database] Loaded ${messages.length} messages from disk.`);
    } catch (readErr) {
      messages = [...SEED_MESSAGES];
      await saveDb();
      console.log('[Database] Seeded initial chat history.');
    }
  } catch (err) {
    console.error('[Database] Initialization error, falling back to in-memory store:', err);
    messages = [...SEED_MESSAGES];
  }
}

async function saveDb() {
  try {
    await fs.writeFile(DB_FILE, JSON.stringify(messages, null, 2), 'utf8');
  } catch (err) {
    console.error('[Database] Failed to save messages to file:', err);
  }
}

async function addMessage(text, user) {
  if (!text || typeof text !== 'string' || !text.trim()) {
    throw new Error('Message text cannot be empty');
  }
  if (!user || !user.username) {
    throw new Error('Valid user profile is required');
  }

  const newMessage = {
    id: uuidv4(),
    text: text.trim(),
    timestamp: new Date().toISOString(),
    user: {
      username: user.username,
      avatarColor: user.avatarColor || '#94A3B8',
      avatarEmoji: user.avatarEmoji || '👤'
    }
  };

  messages.push(newMessage);
  await saveDb();
  return newMessage;
}

function getMessages() {
  return messages;
}

function addOnlineUser(socketId, user) {
  if (user && user.username) {
    onlineUsers.set(socketId, user);
    console.log(`[Presence] User online: ${user.username} (Socket: ${socketId})`);
  }
}

function removeOnlineUser(socketId) {
  const user = onlineUsers.get(socketId);
  if (user) {
    onlineUsers.delete(socketId);
    console.log(`[Presence] User offline: ${user.username} (Socket: ${socketId})`);
  }
  return user;
}

function getOnlineUsers() {
  const uniqueUsers = new Map();
  for (const user of onlineUsers.values()) {
    uniqueUsers.set(user.username, user);
  }
  return Array.from(uniqueUsers.values());
}

module.exports = {
  initDb,
  addMessage,
  getMessages,
  addOnlineUser,
  removeOnlineUser,
  getOnlineUsers
};
