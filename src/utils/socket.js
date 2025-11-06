const { Server } = require('socket.io');
let io;

exports.initSocket = (server) => {
  io = new Server(server, { cors: { origin: '*' } });
  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);
    socket.on('joinEvent', (eventId) => socket.join(eventId));
  });
};

exports.emitAvailability = (eventId, data) => {
  if (io) io.to(eventId).emit('availability', data);
};
