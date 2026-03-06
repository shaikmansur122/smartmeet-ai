const Room = require('../models/Room');

exports.getRooms = async (req, res) => {
  try {
    const rooms = await Room.find({});
    return res.json(rooms);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.createRoom = async (req, res) => {
  try {
    const { roomName, capacity, equipment, location } = req.body;
    const room = await Room.create({ roomName, capacity, equipment, location });
    return res.status(201).json(room);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

