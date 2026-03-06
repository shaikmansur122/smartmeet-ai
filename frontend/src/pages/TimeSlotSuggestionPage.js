import React, { useState } from 'react';
import api from '../services/api';

const TimeSlotSuggestionPage = () => {
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    duration: 60,
  });
  const [suggestions, setSuggestions] = useState(null);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSuggest = async () => {
    setMessage('');
    setSuggestions(null);
    try {
      const res = await api.post('/ai/suggest-time', {
        date: form.date,
        duration: Number(form.duration),
      });
      setSuggestions(res.data);
      setMessage(`Found ${res.data.suggestions.length} time slot suggestions for ${form.date}`);
    } catch (err) {
      console.error(err);
      setMessage('Failed to get time suggestions');
    }
  };

  return (
    <div>
      <h1>AI Time Slot Suggestions</h1>
      <p className="muted">
        Get intelligent time recommendations based on current bookings and room availability.
      </p>
      <div className="card">
        <div className="form">
          <label>
            Date
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
            />
          </label>
          <label>
            Meeting Duration (minutes)
            <select name="duration" value={form.duration} onChange={handleChange}>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="90">1.5 hours</option>
              <option value="120">2 hours</option>
            </select>
          </label>
          <button type="button" className="primary-btn" onClick={handleSuggest}>
            Get AI Time Suggestions
          </button>
        </div>
        {message && (
          <div className={suggestions ? 'info' : 'error'} style={{ marginTop: '1rem' }}>
            {message}
          </div>
        )}
        {suggestions && (
          <div style={{ marginTop: '2rem' }}>
            <h3>Recommended Time Slots</h3>
            <p className="muted">{suggestions.analysis}</p>
            <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
              {suggestions.suggestions.map((slot, index) => (
                <div
                  key={index}
                  className="card"
                  style={{
                    borderLeft: slot.recommendation === 'Excellent' ? '4px solid #10b981' :
                               slot.recommendation === 'Good' ? '4px solid #3b82f6' : '4px solid #f59e0b',
                    backgroundColor: slot.recommendation === 'Excellent' ? '#f0fdf4' :
                                   slot.recommendation === 'Good' ? '#eff6ff' : '#fffbeb'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ margin: '0 0 0.5rem 0' }}>{slot.timeSlot}</h4>
                      <p style={{ margin: '0', color: '#6b7280' }}>
                        Current bookings: {slot.congestion} | Duration: {form.duration} min
                      </p>
                    </div>
                    <div style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '20px',
                      fontSize: '0.875rem',
                      fontWeight: 'bold',
                      backgroundColor: slot.recommendation === 'Excellent' ? '#10b981' :
                                     slot.recommendation === 'Good' ? '#3b82f6' : '#f59e0b',
                      color: 'white'
                    }}>
                      {slot.recommendation}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TimeSlotSuggestionPage;