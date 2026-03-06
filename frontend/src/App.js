import React from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import BookMeetingPage from './pages/BookMeetingPage';
import AnalyticsPage from './pages/AnalyticsPage';
import NoShowPredictionPage from './pages/NoShowPredictionPage';
import AutoRoomReleasePage from './pages/AutoRoomReleasePage';
import ManagerPage from './pages/ManagerPage';
import TimeSlotSuggestionPage from './pages/TimeSlotSuggestionPage';
import FeaturesShowcasePage from './pages/FeaturesShowcasePage';
import { getToken, clearToken } from './services/auth';

const Layout = ({ children }) => {
  const location = useLocation();
  const isLoggedIn = !!getToken();

  const handleLogout = () => {
    clearToken();
    window.location.href = '/login';
  };

  // Don't show nav on features showcase page
  const hideNav = location.pathname === '/' || location.pathname === '/features';

  return (
    <div className="app-container">
      {isLoggedIn && !hideNav && (
        <nav className="top-nav">
          <div className="logo">SmartMeet AI</div>
          <div className="nav-links">
            <Link className={location.pathname === '/features' ? 'active' : ''} to="/features">
              Features
            </Link>
            <Link className={location.pathname === '/dashboard' ? 'active' : ''} to="/dashboard">
              Dashboard
            </Link>
            <Link className={location.pathname === '/book' ? 'active' : ''} to="/book">
              Book Meeting
            </Link>
            <Link className={location.pathname === '/no-show-predict' ? 'active' : ''} to="/no-show-predict">
              No-Show Predict
            </Link>
            <Link className={location.pathname === '/time-suggest' ? 'active' : ''} to="/time-suggest">
              Time Suggest
            </Link>
            <Link className={location.pathname === '/auto-release' ? 'active' : ''} to="/auto-release">
              Auto Release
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
        <Route path="/" element={<FeaturesShowcasePage />} />
        <Route path="/features" element={<FeaturesShowcasePage />} />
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
          path="/no-show-predict"
          element={
            <PrivateRoute>
              <NoShowPredictionPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/time-suggest"
          element={
            <PrivateRoute>
              <TimeSlotSuggestionPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/auto-release"
          element={
            <PrivateRoute>
              <AutoRoomReleasePage />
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
        <Route
          path="/manager"
          element={
            <PrivateRoute>
              <ManagerPage />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
};

export default App;

