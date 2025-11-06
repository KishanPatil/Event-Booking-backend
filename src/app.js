const express = require('express');
const cors = require('cors');
const eventRoutes = require('./routes/eventRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const errorHandler = require('./middleware/errorHandler');
const authRoute = require('./routes/authRoute');



const app = express();
app.use(cors());
app.use(express.json());

// mock auth
app.use((req, res, next) => {
  req.user = { id: 'user123', role: 'user' }; // or 'manager'
  next();
});

app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/auth', authRoute);
app.use(errorHandler);

module.exports = app;
