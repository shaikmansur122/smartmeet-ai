const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    startTime: { type: String, required: true }, // HH:mm
    endTime: { type: String, required: true }, // HH:mm
    participants: { type: Number, required: true },
    equipmentRequired: [{ type: String }],
    status: {
      type: String,
      enum: ['booked', 'cancelled', 'completed', 'released'],
      default: 'booked',
    },
    checkInStatus: {
      type: String,
      enum: ['pending', 'checked_in', 'no_show'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);

