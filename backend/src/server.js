require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const initScheduler = require('./services/scheduler');

const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.json({ message: 'SmartMeet backend API' });
});

app.use('/auth', authRoutes);
app.use('/rooms', roomRoutes);
app.use('/', bookingRoutes);
app.use('/analytics', analyticsRoutes);

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  initScheduler();
  app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
  });
};

start();

