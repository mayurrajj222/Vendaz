const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./db');
const routes = require('./routes');
const configureSockets = require('./socket');

// Load environment variables
dotenv.config();

const app = express();
const server = http.createServer(app);

// Initialize Socket.io with open CORS for development
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Standard Middlewares
app.use(cors());
app.use(express.json());

// Bind the Socket.io instance to the application container so REST routers can broadcast
app.set('io', io);

// Mount REST routes
app.use('/api', routes);

// Base healthcheck route
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    service: 'realtime-chat-backend',
    timestamp: new Date().toISOString()
  });
});

// Initialize socket listeners
configureSockets(io);

const PORT = process.env.PORT || 3001;

async function startServer() {
  // Wait for file-based database initialization before binding port
  await db.initDb();
  
  server.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Chat Server is actively running on Port: ${PORT}`);
    console.log(`====================================================`);
  });
}

startServer().catch((err) => {
  console.error('Fatal bootstrap sequence failure:', err);
  process.exit(1);
});
