const db = require('./db');

function configureSockets(io) {
  io.on('connection', (socket) => {
    console.log(`[Socket] Connection established: ${socket.id}`);

    // Triggered when the user enters the chat room and sets their profile
    socket.on('user:join', (userProfile) => {
      if (!userProfile || !userProfile.username) {
        socket.emit('error', 'Invalid profile provided on registration');
        return;
      }
      
      db.addOnlineUser(socket.id, userProfile);
      
      // Notify all clients of the newly updated online users list
      io.emit('users:update', db.getOnlineUsers());
      console.log(`[Socket] ${userProfile.username} successfully registered`);
    });

    // Real-time message exchange
    socket.on('message:send', async (data) => {
      try {
        const { text, user } = data;
        if (!text || !user) {
          socket.emit('error', 'Message text and user profile are required');
          return;
        }

        const newMessage = await db.addMessage(text, user);
        
        // Broadcast the new message to everyone, including the sender
        io.emit('message:receive', newMessage);
      } catch (err) {
        console.error('[Socket] Error posting message:', err);
        socket.emit('error', 'System was unable to deliver message');
      }
    });

    // Typing states
    socket.on('typing:start', (username) => {
      if (username) {
        socket.broadcast.emit('typing:update', { username, isTyping: true });
      }
    });

    socket.on('typing:stop', (username) => {
      if (username) {
        socket.broadcast.emit('typing:update', { username, isTyping: false });
      }
    });

    // Handle connection termination
    socket.on('disconnect', () => {
      const user = db.removeOnlineUser(socket.id);
      if (user) {
        // Broadcast updated user presence list
        io.emit('users:update', db.getOnlineUsers());
        
        // Turn off typing indicator in case they were typing when they disconnected
        socket.broadcast.emit('typing:update', { username: user.username, isTyping: false });
        console.log(`[Socket] ${user.username} session ended`);
      }
      console.log(`[Socket] Connection closed: ${socket.id}`);
    });
  });
}

module.exports = configureSockets;
