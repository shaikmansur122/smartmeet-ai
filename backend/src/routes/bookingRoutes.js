const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const auth = require('../middleware/auth');

// Basic bookings
router.post('/book-room', auth, bookingController.bookRoom);
router.get('/bookings', auth, bookingController.getBookings);
router.delete('/booking/:id', auth, bookingController.deleteBooking);

// Check-in
router.post('/checkin/:bookingId', auth, bookingController.checkIn);

// AI-related endpoints proxied to Python service
router.post('/ai/recommend-room', auth, bookingController.aiRecommendRoom);
router.post('/ai/no-show', auth, bookingController.aiNoShow);
router.post('/ai/suggest-time', auth, bookingController.aiSuggestTime);

module.exports = router;

