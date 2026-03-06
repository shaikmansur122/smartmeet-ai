import React, { useEffect, useState } from 'react';
import api from '../services/api';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#4F46E5', '#10B981', '#F97316', '#EF4444', '#6366F1'];

const AnalyticsPage = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/analytics/summary');
        setData(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  if (!data) return <p>Loading analytics...</p>;

  return (
    <div>
      <h2>AI Analytics Dashboard</h2>
      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-label">Total Meetings</span>
          <span className="stat-value">{data.totalMeetings}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Rooms</span>
          <span className="stat-value">{data.totalRooms}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">No-show Rate</span>
          <span className="stat-value">{data.noShowRate.toFixed(1)}%</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Avg Duration</span>
          <span className="stat-value">{data.avgDuration.toFixed(0)} min</span>
        </div>
      </div>
      <div className="grid-2">
        <div className="card chart-card">
          <h3>Room Utilization (total minutes)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.roomUtilization}>
              <XAxis dataKey="roomName" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="totalMinutes" fill="#4F46E5" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card chart-card">
          <h3>Peak Meeting Hours</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.peakHours}>
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="meetings" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="card chart-card">
        <h3>Most Used Rooms</h3>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={data.mostUsedRooms}
              dataKey="bookings"
              nameKey="roomName"
              outerRadius={100}
              label
            >
              {data.mostUsedRooms.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AnalyticsPage;

