import React from 'react';
import { useNavigate } from 'react-router-dom';

const FeaturesShowcasePage = () => {
  const navigate = useNavigate();

  const features = [
    {
      id: 1,
      title: 'Employee & Manager Login',
      description: 'Separate login roles with distinct dashboards and permissions.',
      link: '/login',
      icon: '👤',
      details: [
        'Employee: Access booking dashboard and AI recommendations',
        'Manager: Manage rooms and create new spaces',
      ],
    },
    {
      id: 2,
      title: 'AI Room Recommendations',
      description: 'Intelligent room suggestions based on participants, equipment, and availability.',
      link: '/dashboard',
      icon: '🤖',
      details: [
        'Scores rooms by capacity and equipment match',
        'Shows top 3 recommended rooms instantly',
      ],
    },
    {
      id: 3,
      title: 'No-Show Prediction',
      description: 'Machine learning model predicts likelihood of meeting no-shows.',
      link: '/no-show-predict',
      icon: '⚠️',
      details: [
        'Analyzes user history and meeting parameters',
        'Helps prioritize reminders for high-risk bookings',
      ],
    },
    {
      id: 4,
      title: 'AI Time Slot Suggestions',
      description: 'Smart time recommendations based on room availability and booking patterns.',
      link: '/time-suggest',
      icon: '🕐',
      details: [
        'Analyzes current bookings for optimal timing',
        'Suggests least congested time slots',
        'Considers meeting duration and room availability',
      ],
    },
    {
      id: 5,
      title: 'Auto Room Release',
      description: 'Automatically release meeting rooms after end time.',
      link: '/auto-release',
      icon: '🔄',
      details: [
        'Identifies bookings past their end time',
        'Auto-releases rooms to free them for future use',
      ],
    },
    {
      id: 6,
      title: 'Analytics Dashboard',
      description: 'Visual insights into room utilization, peak hours, and no-show rates.',
      link: '/analytics',
      icon: '📊',
      details: [
        'Room utilization charts',
        'Peak meeting hours analysis',
        'Most used rooms pie chart',
      ],
    },
  ];

  return (
    <div>
      <h1>SmartMeet AI Features Showcase</h1>
      <p className="muted">
        Click on any feature below to explore and demonstrate live functionality.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
        {features.map((feature) => (
          <div
            key={feature.id}
            className="card"
            style={{
              cursor: 'pointer',
              transition: 'transform 0.2s, box-shadow 0.2s',
              border: '2px solid transparent',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            onClick={() => navigate(feature.link)}
          >
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
              {feature.icon}
            </div>
            <h3>{feature.title}</h3>
            <p className="muted">{feature.description}</p>
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                marginTop: '1rem',
                fontSize: '0.9rem',
              }}
            >
              {feature.details.map((detail, idx) => (
                <li key={idx} style={{ marginBottom: '0.5rem' }}>
                  ✓ {detail}
                </li>
              ))}
            </ul>
            <button
              className="secondary-btn"
              style={{ marginTop: '1rem', width: '100%' }}
              onClick={(e) => {
                e.stopPropagation();
                navigate(feature.link);
              }}
            >
              Explore →
            </button>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: '2rem', backgroundColor: '#f0f9ff', borderLeft: '4px solid #3b82f6' }}>
        <h3>🎯 Demo Guide</h3>
        <ol style={{ marginLeft: '1.5rem' }}>
          <li>
            <strong>Try Logout & Re-login:</strong> Use employee (demo@example.com) and manager
            (manager@example.com) accounts to see role-based UIs.
          </li>
          <li>
            <strong>Dashboard:</strong> Auto-loaded AI recommendations show intelligent room
            scoring.
          </li>
          <li>
            <strong>No-Show Prediction:</strong> Input meeting size and time to get risk assessment.
          </li>
          <li>
            <strong>Auto Release:</strong> Shows past bookings eligible for release; one click to
            auto-release them.
          </li>
          <li>
            <strong>Analytics:</strong> View seeded data metrics (utilization, peak hours, no-show
            rates).
          </li>
        </ol>
      </div>
    </div>
  );
};

export default FeaturesShowcasePage;
