import React, { useEffect, useState } from 'react';
import api from '../services/api';

const DashboardPage = () => {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({
    date: '',
    time: '',
    participants: 4,
    equipment: '',
  });
  const [recommendations, setRecommendations] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [roomsRes, bookingsRes] = await Promise.all([
          api.get('/rooms'),
          api.get('/bookings'),
        ]);
        setRooms(roomsRes.data);
        setBookings(bookingsRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRecommend = async () => {
    setMessage('');
    try {
      const equipmentList = form.equipment
        ? form.equipment.split(',').map((e) => e.trim()).filter(Boolean)
        : [];
      const res = await api.post('/ai/recommend-room', {
        participants: Number(form.participants),
        equipment: equipmentList,
        date: form.date,
        time: form.time,
      });
      setRecommendations(res.data);
    } catch (err) {
      console.error(err);
      setMessage('Failed to fetch recommendations');
    }
  };

  const handleQuickBook = async (roomName) => {
    const room = rooms.find((r) => r.roomName === roomName);
    if (!room) return;
    try {
      await api.post('/book-room', {
        roomId: room._id,
        date: form.date,
        startTime: form.time,
        endTime: form.time ? `${String(Number(form.time.split(':')[0]) + 1).padStart(2, '0')}:00` : '01:00',
        participants: Number(form.participants),
        equipmentRequired: form.equipment
          ? form.equipment.split(',').map((e) => e.trim()).filter(Boolean)
          : [],
      });
      setMessage('Meeting booked successfully.');
    } catch (err) {
      console.error(err);
      setMessage('Failed to book meeting');
    }
  };

  const upcoming = bookings.slice(0, 5);

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="grid-2">
        <div className="card">
          <h3>Upcoming Meetings</h3>
          {upcoming.length === 0 && <p className="muted">No bookings yet.</p>}
          <ul className="list">
            {upcoming.map((b) => (
              <li key={b._id}>
                <strong>{b.roomId?.roomName}</strong> on {b.date} from {b.startTime} to{' '}
                {b.endTime} ({b.participants} participants) – {b.status}
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3>Quick AI Booking</h3>
          <div className="form-inline">
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
            />
            <input
              type="time"
              name="time"
              value={form.time}
              onChange={handleChange}
            />
            <input
              type="number"
              min="1"
              name="participants"
              value={form.participants}
              onChange={handleChange}
              placeholder="Participants"
            />
            <input
              type="text"
              name="equipment"
              value={form.equipment}
              onChange={handleChange}
              placeholder="Equipment (comma-separated)"
            />
            <button className="primary-btn" type="button" onClick={handleRecommend}>
              Get AI Recommendations
            </button>
          </div>
          {message && <div className="info">{message}</div>}
          {recommendations.length > 0 && (
            <div className="recommendations">
              <h4>Top Recommended Rooms</h4>
              <ul className="list">
                {recommendations.map((r) => (
                  <li key={r.roomName}>
                    <div>
                      <strong>{r.roomName}</strong> (capacity {r.capacity}) – score {r.score}
                    </div>
                    <div className="muted">Equipment: {r.equipment.join(', ') || 'None'}</div>
                    <button
                      className="secondary-btn"
                      type="button"
                      onClick={() => handleQuickBook(r.roomName)}
                    >
                      Book this room
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;

