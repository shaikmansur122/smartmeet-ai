import React, { useState } from 'react';
import api from '../services/api';

const NoShowPredictionPage = () => {
  const [form, setForm] = useState({
    meetingSize: 5,
    startTime: '10:00',
  });
  const [prediction, setPrediction] = useState(null);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePredict = async () => {
    setMessage('');
    setPrediction(null);
    try {
      const res = await api.post('/ai/no-show', {
        meetingSize: Number(form.meetingSize),
        startTime: form.startTime,
      });
      setPrediction(res.data);
      const riskPercent = (res.data.probability_of_no_show * 100).toFixed(1);
      setMessage(
        `No-show risk: ${riskPercent}% – ${
          res.data.probability_of_no_show > 0.5
            ? '⚠️ High risk, consider reminder'
            : '✅ Low risk'
        }`
      );
    } catch (err) {
      console.error(err);
      setMessage('Failed to predict');
    }
  };

  return (
    <div>
      <h1>No-Show Prediction</h1>
      <p className="muted">
        Uses AI to predict the likelihood a user won't show up for their booking.
      </p>
      <div className="card">
        <div className="form">
          <label>
            Meeting Size
            <input
              type="number"
              name="meetingSize"
              min="1"
              value={form.meetingSize}
              onChange={handleChange}
            />
          </label>
          <label>
            Start Time
            <input
              type="time"
              name="startTime"
              value={form.startTime}
              onChange={handleChange}
            />
          </label>
          <button type="button" className="primary-btn" onClick={handlePredict}>
            Predict No-Show Risk
          </button>
        </div>
        {message && (
          <div className={prediction && prediction.probability_of_no_show > 0.5 ? 'error' : 'info'}>
            {message}
          </div>
        )}
        {prediction && (
          <div style={{ marginTop: '1rem' }}>
            <h3>Prediction Details</h3>
            <ul>
              <li>
                <strong>Probability:</strong> {(prediction.probability_of_no_show * 100).toFixed(2)}%
              </li>
              <li>
                <strong>Recommendation:</strong>{' '}
                {prediction.probability_of_no_show > 0.7
                  ? 'Send reminder email/SMS'
                  : prediction.probability_of_no_show > 0.5
                  ? 'Monitor closely'
                  : 'No action needed'}
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default NoShowPredictionPage;
