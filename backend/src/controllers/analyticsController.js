const Booking = require('../models/Booking');
const Room = require('../models/Room');

const toMinutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

exports.getSummary = async (req, res) => {
  try {
    const bookings = await Booking.find({}).populate('roomId');
    const rooms = await Room.find({});

    if (bookings.length === 0) {
      return res.json({
        roomUtilization: [],
        peakHours: [],
        noShowRate: 0,
        avgDuration: 0,
        mostUsedRooms: [],
      });
    }

    // Duration and utilization
    let totalDuration = 0;
    const roomDuration = {};
    const roomCounts = {};
    const hourHistogram = {};
    let noShowCount = 0;

    bookings.forEach((b) => {
      const duration = toMinutes(b.endTime) - toMinutes(b.startTime);
      totalDuration += duration;
      const roomName = b.roomId?.roomName || 'Unknown';

      roomDuration[roomName] = (roomDuration[roomName] || 0) + duration;
      roomCounts[roomName] = (roomCounts[roomName] || 0) + 1;

      const hour = parseInt(b.startTime.split(':')[0], 10);
      hourHistogram[hour] = (hourHistogram[hour] || 0) + 1;

      if (b.checkInStatus === 'no_show') {
        noShowCount += 1;
      }
    });

    const avgDuration = totalDuration / bookings.length;
    const noShowRate = bookings.length > 0 ? (noShowCount / bookings.length) * 100 : 0;

    const roomUtilization = Object.keys(roomDuration).map((roomName) => ({
      roomName,
      totalMinutes: roomDuration[roomName],
    }));

    const peakHours = Object.keys(hourHistogram).map((h) => ({
      hour: Number(h),
      meetings: hourHistogram[h],
    }));

    const mostUsedRooms = Object.keys(roomCounts)
      .map((roomName) => ({
        roomName,
        bookings: roomCounts[roomName],
      }))
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 5);

    return res.json({
      roomUtilization,
      peakHours,
      noShowRate,
      avgDuration,
      mostUsedRooms,
      totalMeetings: bookings.length,
      totalRooms: rooms.length,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

