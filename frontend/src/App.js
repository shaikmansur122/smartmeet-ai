import React from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import BookMeetingPage from './pages/BookMeetingPage';
import RoomSchedulePage from './pages/RoomSchedulePage';
import AnalyticsPage from './pages/AnalyticsPage';
import { getToken, clearToken } from './services/auth';

const Layout = ({ children }) => {
  const location = useLocation();
  const isLoggedIn = !!getToken();

  const handleLogout = () => {
    clearToken();
    window.location.href = '/login';
  };

  return (
    <div className="app-container">
      {isLoggedIn && (
        <nav className="top-nav">
          <div className="logo">SmartMeet AI</div>
          <div className="nav-links">
            <Link className={location.pathname === '/dashboard' ? 'active' : ''} to="/dashboard">
              Dashboard
            </Link>
            <Link className={location.pathname === '/book' ? 'active' : ''} to="/book">
              Book Meeting
            </Link>
            <Link className={location.pathname === '/schedule' ? 'active' : ''} to="/schedule">
              Room Schedule
            </Link>
            <Link className={location.pathname === '/analytics' ? 'active' : ''} to="/analytics">
              Analytics
            </Link>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </nav>
      )}
      <main className="main-content">{children}</main>
    </div>
  );
};

const PrivateRoute = ({ children }) => {
  const token = getToken();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const App = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/book"
          element={
            <PrivateRoute>
              <BookMeetingPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/schedule"
          element={
            <PrivateRoute>
              <RoomSchedulePage />
            </PrivateRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <PrivateRoute>
              <AnalyticsPage />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Layout>
  );
};

export default App;

