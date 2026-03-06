import React, { useState, useEffect } from 'react';
import api from '../services/api';

const AutoRoomReleasePage = () => {
  const [bookings, setBookings] = useState([]);
  const [released, setReleased] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings');
      setBookings(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const checkIfEligibleForRelease = (booking) => {
    // Eligible if:
    // 1. Status is 'booked'
    // 2. Check-in status is 'pending' (not checked in)
    // 3. Current time is 10+ minutes after start time
    
    if (booking.status !== 'booked' || booking.checkInStatus !== 'pending') {
      return false;
    }

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const [startHour, startMin] = booking.startTime.split(':').map(Number);
    const startMinutes = startHour * 60 + startMin;
    const diffMinutes = currentMinutes - startMinutes;

    // Eligible if 10 or more minutes past start time
    return diffMinutes >= 10;
  };

  const handleAutoRelease = async () => {
    setLoading(true);
    setMessage('');
    try {
      const releasedList = [];

      for (const booking of bookings) {
        // Check eligibility: 10+ minutes after start && not checked in
        if (checkIfEligibleForRelease(booking)) {
          await api.delete(`/booking/${booking._id}`);
          releasedList.push(booking.roomId.roomName);
        }
      }

      setReleased(releasedList);
      await fetchBookings();

      if (releasedList.length > 0) {
        setMessage(
          `✅ Released ${releasedList.length} room(s): ${releasedList.join(
            ', '
          )} (no check-in within 10 minutes)`
        );
      } else {
        setMessage('No rooms to release at this time.');
      }
    } catch (err) {
      console.error(err);
      setMessage('Error releasing rooms');
    } finally {
      setLoading(false);
    }
  };

  const now = new Date();
  const nowStr = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  return (
    <div>
      <h1>Auto Room Release</h1>
      <p className="muted">
        Automatically release meeting rooms if employee doesn't check in within 10 minutes of meeting start.
      </p>
      <button
        className="primary-btn"
        onClick={handleAutoRelease}
        disabled={loading}
        style={{ marginBottom: '1rem' }}
      >
        {loading ? 'Processing...' : 'Run Auto-Release'}
      </button>
      {message && (
        <div className={released.length > 0 ? 'info' : 'muted'}>
          {message}
        </div>
      )}
      <div className="card">
        <h3>Active Bookings (Pending Check-In)</h3>
        <div style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
          Current Time: <strong>{nowStr}</strong>
          <br />
          <em>Bookings 10+ min after start with no check-in are eligible for release.</em>
        </div>
        {bookings.length === 0 ? (
          <p className="muted">No bookings found.</p>
        ) : (
          <ul className="list">
            {bookings.map((b) => {
              const eligible = checkIfEligibleForRelease(b);

              return (
                <li
                  key={b._id}
                  style={{
                    opacity: eligible ? 1 : 0.6,
                    backgroundColor: eligible ? '#fef2f2' : 'transparent',
                    padding: '0.5rem',
                    borderRadius: '4px',
                    borderLeft: eligible ? '3px solid #ef4444' : 'none',
                  }}
                >
                  <strong>{b.roomId?.roomName}</strong> – {b.date} from{' '}
                  <span style={{ fontWeight: 'bold' }}>{b.startTime}</span> to {b.endTime} (
                  {b.participants} participants) – Status: {b.status} | Check-in:{' '}
                  {b.checkInStatus}
                  {eligible && (
                    <span
                      style={{
                        marginLeft: '1rem',
                        color: '#ef4444',
                        fontWeight: 'bold',
                      }}
                    >
                      ⚠️ ELIGIBLE FOR RELEASE (no check-in)
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AutoRoomReleasePage;
