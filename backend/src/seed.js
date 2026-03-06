require('dotenv').config();
const connectDB = require('./config/db');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const User = require('./models/User');

const run = async () => {
  await connectDB();

  await Room.deleteMany({});
  await Booking.deleteMany({});
  await User.deleteMany({});

  const user = await User.create({
    name: 'Demo User',
    email: 'demo@example.com',
    password: '$2a$10$KIX/8VhWsP5uO3ffdHTh7.0Gz9Ktiq8zUfGe6iM3ASV1xhcWdq8wS', // 'Password123'
    role: 'user',
  });

  const rooms = await Room.insertMany([
    {
      roomName: 'Orion',
      capacity: 4,
      equipment: ['tv', 'whiteboard'],
      location: '1st Floor',
    },
    {
      roomName: 'Pegasus',
      capacity: 8,
      equipment: ['projector', 'whiteboard', 'video-conference'],
      location: '2nd Floor',
    },
    {
      roomName: 'Phoenix',
      capacity: 12,
      equipment: ['projector', 'video-conference'],
      location: '3rd Floor',
    },
  ]);

  const today = new Date().toISOString().slice(0, 10);

  await Booking.insertMany([
    {
      roomId: rooms[0]._id,
      userId: user._id,
      date: today,
      startTime: '09:00',
      endTime: '10:00',
      participants: 3,
      equipmentRequired: ['tv'],
      status: 'booked',
      checkInStatus: 'checked_in',
    },
    {
      roomId: rooms[1]._id,
      userId: user._id,
      date: today,
      startTime: '11:00',
      endTime: '12:00',
      participants: 6,
      equipmentRequired: ['projector'],
      status: 'booked',
      checkInStatus: 'no_show',
    },
    {
      roomId: rooms[2]._id,
      userId: user._id,
      date: today,
      startTime: '15:00',
      endTime: '16:30',
      participants: 10,
      equipmentRequired: ['video-conference'],
      status: 'booked',
      checkInStatus: 'checked_in',
    },
  ]);

  console.log('Seed data inserted');
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

