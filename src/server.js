const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { initSocket } = require('./utils/socket');
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });



const PORT = process.env.PORT || 4000;

const server = http.createServer(app);
initSocket(server); // attach socket.io

connectDB().then(() => {
  server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
});
