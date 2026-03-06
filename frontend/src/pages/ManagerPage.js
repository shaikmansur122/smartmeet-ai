import React, { useState } from 'react';
import api from '../services/api';

const ManagerPage = () => {
  const [form, setForm] = useState({
    roomName: '',
    capacity: 0,
    equipment: '',
    location: '',
  });
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const equipmentList = form.equipment
        ? form.equipment.split(',').map((e) => e.trim()).filter(Boolean)
        : [];
      await api.post('/rooms', {
        roomName: form.roomName,
        capacity: Number(form.capacity),
        equipment: equipmentList,
        location: form.location,
      });
      setMessage('Room created successfully.');
      setForm({ roomName: '', capacity: 0, equipment: '', location: '' });
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || 'Failed to create room');
    }
  };

  return (
    <div>
      <h1>Manager Dashboard</h1>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Room Name
          <input
            type="text"
            name="roomName"
            value={form.roomName}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Capacity
          <input
            type="number"
            name="capacity"
            min="1"
            value={form.capacity}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Equipment (comma-separated)
          <input
            type="text"
            name="equipment"
            value={form.equipment}
            onChange={handleChange}
          />
        </label>
        <label>
          Location
          <input
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
          />
        </label>
        {message && <div className="info">{message}</div>}
        <button type="submit" className="primary-btn">
          Create Room
        </button>
      </form>
    </div>
  );
};

export default ManagerPage;
