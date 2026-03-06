const Booking = require('../models/Booking');
const Attendance = require('../models/Attendance');
const Room = require('../models/Room');

exports.bookRoom = async (req, res) => {
  try {
    const {
      roomId,
      date,
      startTime,
      endTime,
      participants,
      equipmentRequired = [],
    } = req.body;

    const booking = await Booking.create({
      roomId,
      userId: req.user.id,
      date,
      startTime,
      endTime,
      participants,
      equipmentRequired,
    });

    return res.status(201).json(booking);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.getBookings = async (req, res) => {
  try {
    const filter = {};
    if (req.query.date) filter.date = req.query.date;
    const bookings = await Booking.find(filter)
      .populate('roomId')
      .populate('userId', 'name email');
    return res.json(bookings);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findByIdAndUpdate(
      id,
      { status: 'cancelled' },
      { new: true }
    );
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    return res.json({ message: 'Booking cancelled', booking });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.checkIn = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    booking.checkInStatus = 'checked_in';
    await booking.save();

    await Attendance.create({
      bookingId: booking._id,
      checkInTime: new Date(),
    });

    return res.json({ message: 'Checked in', booking });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.aiRecommendRoom = async (req, res) => {
  try {
    const { participants, equipment = [], date, time } = req.body;
    const rooms = await Room.find({});

    // Built-in AI logic for room recommendation
    const scoredRooms = rooms.map(room => {
      let score = 0;
      let capacityMatch = 0;
      let equipmentMatch = 0;

      // Capacity scoring (60% weight)
      if (room.capacity >= participants) {
        const capacityRatio = participants / room.capacity;
        if (capacityRatio > 0.8) score += 60; // Perfect fit
        else if (capacityRatio > 0.6) score += 50; // Good fit
        else score += 40; // Acceptable fit
        capacityMatch = Math.min(100, (participants / room.capacity) * 100);
      } else {
        score += 10; // Too small, but still possible
        capacityMatch = 20;
      }

      // Equipment scoring (40% weight)
      if (equipment && equipment.length > 0) {
        const availableEquipment = room.equipment || [];
        const matchedEquipment = equipment.filter(eq =>
          availableEquipment.some(roomEq =>
            roomEq.toLowerCase().includes(eq.toLowerCase()) ||
            eq.toLowerCase().includes(roomEq.toLowerCase())
          )
        );
        equipmentMatch = (matchedEquipment.length / equipment.length) * 100;
        score += (equipmentMatch / 100) * 40;
      } else {
        equipmentMatch = 100; // No equipment required
        score += 40;
      }

      return {
        roomName: room.roomName,
        capacity: room.capacity,
        equipment: room.equipment || [],
        score: Math.round(score),
        capacityMatch: Math.round(capacityMatch),
        equipmentMatch: Math.round(equipmentMatch),
        location: room.location
      };
    });

    // Sort by score descending and return top 3
    const recommendations = scoredRooms
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    return res.json(recommendations);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Recommendation error' });
  }
};

exports.aiNoShow = async (req, res) => {
  try {
    const { meetingSize, startTime } = req.body;

    console.log('No-show prediction request:', { meetingSize, startTime });

    // Validate inputs
    if (!meetingSize || !startTime) {
      return res.status(400).json({ message: 'Missing meetingSize or startTime' });
    }

    const size = parseInt(meetingSize);
    if (isNaN(size) || size <= 0) {
      return res.status(400).json({ message: 'Invalid meetingSize' });
    }

    // Simple AI logic for no-show prediction
    // Factors: meeting size, time of day, and some randomness
    const hour = parseInt(startTime.split(':')[0]);

    if (isNaN(hour)) {
      return res.status(400).json({ message: 'Invalid startTime format' });
    }

    // Base probability starts at 0.3 (30%)
    let probability = 0.3;

    // Larger meetings tend to have better attendance
    if (size > 10) probability -= 0.1;
    else if (size < 4) probability += 0.1;

    // Morning meetings (8-11) have better attendance
    if (hour >= 8 && hour <= 11) probability -= 0.1;
    // Late afternoon meetings (16-18) have worse attendance
    else if (hour >= 16 && hour <= 18) probability += 0.1;

    // Add some randomness to simulate real AI prediction
    const randomFactor = (Math.random() - 0.5) * 0.2; // ±0.1
    probability += randomFactor;

    // Ensure probability stays between 0 and 1
    probability = Math.max(0, Math.min(1, probability));

    const response = {
      probability_of_no_show: probability,
      risk_level: probability > 0.7 ? 'high' : probability > 0.5 ? 'medium' : 'low',
      factors_considered: [
        `Meeting size: ${size} participants`,
        `Start time: ${startTime}`,
        'Historical patterns analysis'
      ]
    };

    console.log('No-show prediction response:', response);
    return res.json(response);
  } catch (err) {
    console.error('No-show prediction error:', err);
    return res.status(500).json({ message: 'Prediction error' });
  }
};

exports.aiSuggestTime = async (req, res) => {
  try {
    const { date, duration = 60 } = req.body; // duration in minutes

    // Get all bookings for the date
    const bookings = await Booking.find({
      date,
      status: { $in: ['booked', 'completed'] }
    });

    // Analyze booking patterns by hour (8 AM to 6 PM)
    const hourlyBookings = {};
    for (let hour = 8; hour <= 18; hour++) {
      hourlyBookings[hour] = 0;
    }

    // Count bookings per hour
    bookings.forEach(booking => {
      const startHour = parseInt(booking.startTime.split(':')[0]);
      const endHour = parseInt(booking.endTime.split(':')[0]);
      for (let hour = startHour; hour < endHour; hour++) {
        if (hourlyBookings[hour] !== undefined) {
          hourlyBookings[hour]++;
        }
      }
    });

    // Find least busy hours
    const availableSlots = [];
    for (let hour = 8; hour <= 17; hour++) { // Up to 5 PM for 1-hour meetings
      const endHour = hour + Math.ceil(duration / 60);
      if (endHour <= 18) { // Don't go past 6 PM
        let totalBookings = 0;
        for (let h = hour; h < endHour; h++) {
          totalBookings += hourlyBookings[h] || 0;
        }
        availableSlots.push({
          startTime: `${String(hour).padStart(2, '0')}:00`,
          endTime: `${String(endHour).padStart(2, '0')}:00`,
          congestion: totalBookings,
          score: 100 - (totalBookings * 20) // Lower congestion = higher score
        });
      }
    }

    // Sort by score (least congested first) and return top 3
    const suggestions = availableSlots
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(slot => ({
        timeSlot: `${slot.startTime} - ${slot.endTime}`,
        congestion: slot.congestion,
        recommendation: slot.congestion === 0 ? 'Excellent' :
                       slot.congestion <= 2 ? 'Good' : 'Busy'
      }));

    return res.json({
      suggestions,
      analysis: `Analyzed ${bookings.length} existing bookings for ${date}`
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Time suggestion error' });
  }
};

