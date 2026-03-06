import React, { useEffect, useState } from 'react';
import api from '../services/api';

const RoomSchedulePage = () => {
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState('');
  const [date, setDate] = useState('');
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await api.get('/rooms');
        setRooms(res.data);
        if (res.data.length > 0) {
          setSelectedRoom(res.data[0]._id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchRooms();
  }, []);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const params = {};
        if (date) params.date = date;
        const res = await api.get('/bookings', { params });
        setBookings(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchBookings();
  }, [date]);

  const filtered = bookings
    .filter((b) => b.roomId?._id === selectedRoom)
    .sort((a, b) => (a.startTime > b.startTime ? 1 : -1));

  const selectedRoomName =
    rooms.find((r) => r._id === selectedRoom)?.roomName || 'Room';

  return (
    <div className="card">
      <h2>Room Schedule</h2>
      <div className="form-inline">
        <label>
          Room
          <select
            value={selectedRoom}
            onChange={(e) => setSelectedRoom(e.target.value)}
          >
            {rooms.map((r) => (
              <option key={r._id} value={r._id}>
                {r.roomName}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
      </div>
      <div className="schedule-list">
        <h3>
          {selectedRoomName} – {date || 'All dates'}
        </h3>
        {filtered.length === 0 && <p className="muted">No bookings for this selection.</p>}
        <ul className="list">
          {filtered.map((b) => (
            <li key={b._id}>
              <strong>
                {b.startTime}–{b.endTime}
              </strong>{' '}
              with {b.participants} participants – {b.status} (
              {b.checkInStatus})
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default RoomSchedulePage;

