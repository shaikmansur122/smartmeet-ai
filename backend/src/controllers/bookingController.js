const Booking = require('../models/Booking');
const Attendance = require('../models/Attendance');
const Room = require('../models/Room');
const aiService = require('../services/aiService');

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
    const { participants, equipment, date, time } = req.body;
    const rooms = await Room.find({});

    const response = await aiService.recommendRoom({
      participants,
      equipment,
      date,
      time,
      rooms,
    });
    return res.json(response);
  } catch (err) {
    console.error(err.response?.data || err.message);
    return res.status(500).json({ message: 'AI service error' });
  }
};

exports.aiNoShow = async (req, res) => {
  try {
    const payload = req.body;
    const response = await aiService.predictNoShow(payload);
    return res.json(response);
  } catch (err) {
    console.error(err.response?.data || err.message);
    return res.status(500).json({ message: 'AI service error' });
  }
};

exports.aiSuggestTime = async (req, res) => {
  try {
    const payload = req.body;
    const response = await aiService.suggestTime(payload);
    return res.json(response);
  } catch (err) {
    console.error(err.response?.data || err.message);
    return res.status(500).json({ message: 'AI service error' });
  }
};

