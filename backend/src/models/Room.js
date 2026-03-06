const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomName: { type: String, required: true, unique: true },
    capacity: { type: Number, required: true },
    equipment: [{ type: String }],
    location: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);

