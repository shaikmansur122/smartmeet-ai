const cron = require('node-cron');
const Booking = require('../models/Booking');

// Runs every minute to auto-release rooms if not checked in within 10 minutes
const initScheduler = () => {
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const currentDate = now.toISOString().slice(0, 10); // YYYY-MM-DD
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      const bookings = await Booking.find({
        date: currentDate,
        status: 'booked',
        checkInStatus: 'pending',
      });

      for (const booking of bookings) {
        const [startHour, startMin] = booking.startTime.split(':').map(Number);
        const startMinutes = startHour * 60 + startMin;
        const diff = currentMinutes - startMinutes;

        if (diff >= 10 && diff <= 60) {
          booking.status = 'released';
          booking.checkInStatus = 'no_show';
          await booking.save();
        }
      }
    } catch (err) {
      console.error('Scheduler error', err);
    }
  });
};

module.exports = initScheduler;

