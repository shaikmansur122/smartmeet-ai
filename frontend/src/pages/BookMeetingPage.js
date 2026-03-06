import React, { useEffect, useState } from 'react';
import api from '../services/api';

const BookMeetingPage = () => {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({
    date: '',
    startTime: '',
    endTime: '',
    participants: 4,
    equipmentRequired: '',
    roomId: '',
  });
  const [recommendations, setRecommendations] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await api.get('/rooms');
        setRooms(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchRooms();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRecommend = async () => {
    setMessage('');
    try {
      const equipmentList = form.equipmentRequired
        ? form.equipmentRequired.split(',').map((e) => e.trim()).filter(Boolean)
        : [];
      const res = await api.post('/ai/recommend-room', {
        participants: Number(form.participants),
        equipment: equipmentList,
        date: form.date,
        time: form.startTime,
      });
      setRecommendations(res.data);
    } catch (err) {
      console.error(err);
      setMessage('Failed to fetch recommendations');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('/book-room', {
        roomId: form.roomId,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        participants: Number(form.participants),
        equipmentRequired: form.equipmentRequired
          ? form.equipmentRequired.split(',').map((e) => e.trim()).filter(Boolean)
          : [],
      });
      setMessage('Meeting booked successfully.');
    } catch (err) {
      console.error(err);
      setMessage('Failed to book meeting');
    }
  };

  const applyRecommendation = (roomName) => {
    const room = rooms.find((r) => r.roomName === roomName);
    if (!room) return;
    setForm((prev) => ({ ...prev, roomId: room._id }));
  };

  return (
    <div className="card">
      <h2>Book a Meeting</h2>
      <form onSubmit={handleSubmit} className="form-grid">
        <label>
          Date
          <input type="date" name="date" value={form.date} onChange={handleChange} required />
        </label>
        <label>
          Start Time
          <input
            type="time"
            name="startTime"
            value={form.startTime}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          End Time
          <input
            type="time"
            name="endTime"
            value={form.endTime}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Participants
          <input
            type="number"
            min="1"
            name="participants"
            value={form.participants}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Equipment Required
          <input
            type="text"
            name="equipmentRequired"
            value={form.equipmentRequired}
            onChange={handleChange}
            placeholder="e.g. projector, whiteboard"
          />
        </label>
        <label>
          Room
          <select name="roomId" value={form.roomId} onChange={handleChange} required>
            <option value="">Select a room</option>
            {rooms.map((r) => (
              <option key={r._id} value={r._id}>
                {r.roomName} (cap {r.capacity})
              </option>
            ))}
          </select>
        </label>
        <div className="full-width">
          <button type="button" className="secondary-btn" onClick={handleRecommend}>
            Get AI Room Recommendations
          </button>
        </div>
        <div className="full-width">
          <button type="submit" className="primary-btn">
            Book Meeting
          </button>
        </div>
      </form>
      {message && <div className="info">{message}</div>}
      {recommendations.length > 0 && (
        <div className="recommendations">
          <h3>Recommended Rooms</h3>
          <ul className="list">
            {recommendations.map((r) => (
              <li key={r.roomName}>
                <div>
                  <strong>{r.roomName}</strong> – score {r.score}
                </div>
                <div className="muted">Equipment: {r.equipment.join(', ') || 'None'}</div>
                <button
                  className="secondary-btn"
                  type="button"
                  onClick={() => applyRecommendation(r.roomName)}
                >
                  Use this room
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default BookMeetingPage;

