# SmartMeet AI – Intelligent Conference Room Optimization Platform

A comprehensive AI-powered meeting room booking and management system featuring employee/manager roles, intelligent recommendations, and predictive analytics.

## 🌟 Key Features (4 Core + 1 Bonus)

### 1. **Employee & Manager Dual Login**
- **Employee Dashboard**: Book rooms, view recommendations, check-in to meetings
- **Manager Dashboard**: Create/manage rooms, monitor utilization
- Role-based access control and distinct UI experiences

### 2. **AI Room Recommendations** 
- Smart scoring algorithm that considers:
  - Room capacity vs. participant count
  - Equipment availability (projector, whiteboard, video-conference, etc.)
- Shows top 3 recommended rooms instantly
- Real-time recommendations on the dashboard

### 3. **No-Show Prediction**
- **ML Model**: Logistic regression trained on booking patterns
- **Predictive Features**:
  - User's historical no-show rate
  - User's cancellation rate
  - Past attendance rate
  - Meeting size and time
- Risk assessment helps send reminders for high-risk bookings
- Percentage probability display with actionable recommendations

### 4. **Auto Room Release**
- Automatically identifies bookings past their end time
- One-click release to free up rooms for future bookings
- Helps optimize space utilization throughout the day
- Displays eligible bookings with visual indicators

### 5. **Analytics Dashboard** (Bonus)
- **Visualizations**:
  - Room Utilization (total minutes per room)
  - Peak Meeting Hours (bar chart)
  - Most Used Rooms (pie chart)
- **Metrics**: Total meetings, total rooms, no-show %, avg duration
- Real-time analytics from seeded demo data

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- Python 3.7+
- MongoDB (local or connection string)

### Installation & Setup

1. **Clone & navigate to project**:
   ```bash
   cd "d:\classroom\SmartMeet AI – Intelligent Conference Room Optimization Platform"
   ```

2. **Install dependencies**:
   ```bash
   # Backend
   cd backend && npm install
   
   # Frontend
   cd ../frontend && npm install
   
   # AI Service
   cd ../ai-service
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Start services** (in separate terminals):
   ```bash
   # Terminal 1: AI Service (FastAPI)
   cd ai-service
   .venv\Scripts\activate
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   
   # Terminal 2: Backend (Node/Express)
   cd backend
   npm start
   
   # Terminal 3: Frontend (React)
   cd frontend
   npm start
   ```

4. **Seed database** (from backend folder):
   ```bash
   node src/seed.js
   ```

5. **Access application**:
   - Frontend: `http://localhost:3001`
   - Backend API: `http://localhost:5000`
   - AI API Docs: `http://localhost:8000/docs`

---

## 👥 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Employee | `demo@example.com` | `Password123` |
| Manager | `manager@example.com` | `Manager123` |

---

## 🎯 Feature Walkthrough for Reviewers

### **Step 1: Features Showcase Page** (Home)
- Visit `http://localhost:3001` before logging in
- See all 5 features with descriptions
- Click any feature to navigate

### **Step 2: Employee Login & AI Recommendations**
1. Login as employee (demo@example.com / Password123)
2. Dashboard auto-loads with AI recommendations for today at 09:00
3. See top 3 rooms ranked by capacity + equipment match
4. Try changing date/time and click "Get AI Recommendations"
5. "Quick Book" any recommended room

### **Step 3: No-Show Prediction**
1. Navigate to **No-Show Risk** from navbar
2. Adjust meeting size (1-12) and start time
3. Click "Predict No-Show Risk"
4. View probability and recommendation:
   - Green (low): No action needed
   - Yellow (medium): Monitor closely
   - Red (high): Send reminder

### **Step 4: Auto Room Release**
1. Navigate to **Auto Release** from navbar
2. Shows all bookings (including past ones seeded from yesterday)
3. Click "Run Auto-Release" to release rooms past their end time
4. Watch count increase and status change to "released"

### **Step 5: Analytics Dashboard**
1. Navigate to **Analytics** from navbar
2. See charts:
   - Room utilization (how many minutes each room was booked)
   - Peak hours (8-18 office hours breakdown)
   - Most used rooms (pie chart)
3. Metrics display: total meetings, total rooms, no-show %, avg duration

### **Step 6: Manager Login & Room Management**
1. Logout and login as manager (manager@example.com / Manager123)
2. Navigate to **Manage Rooms** in navbar
3. Fill in room details and click "Create Room"
4. New room is saved and broadcasts to employees

---

## 📁 Project Structure

```
SmartMeet AI/
├── backend/                 # Node.js/Express server
│   ├── src/
│   │   ├── controllers/     # Business logic
│   │   ├── models/          # MongoDB schemas
│   │   ├── routes/          # API endpoints
│   │   ├── services/        # AI service wrapper
│   │   ├── middleware/      # Auth & logger
│   │   └── seed.js          # Demo data script
│   └── package.json
├── frontend/                # React app
│   ├── src/
│   │   ├── pages/           # Page components
│   │   ├── services/        # API & auth helpers
│   │   ├── App.js           # Main router
│   │   └── styles.css       # Global styles
│   └── package.json
├── ai-service/              # FastAPI/Python ML
│   ├── main.py              # API & ML models
│   ├── requirements.txt
│   └── .venv/               # Virtual environment
└── README.md
```

---

## 🔧 API Endpoints

### Authentication
- `POST /auth/register` – Register new user
- `POST /auth/login` – Login and get JWT

### Bookings
- `GET /bookings` – List all bookings
- `POST /book-room` – Create booking
- `DELETE /booking/:id` – Cancel/Release booking
- `POST /bookings/ai/recommend-room` – Get AI recommendations
- `POST /bookings/ai/no-show` – Predict no-show risk
- `POST /bookings/ai/suggest-time` – Suggest available time slots

### Rooms
- `GET /rooms` – List all rooms
- `POST /rooms` – Create room (manager only)

### Analytics
- `GET /analytics/summary` – Get analytics data

---

## 🤖 AI Models

### Room Recommendation Engine
- **Algorithm**: Weighted scoring
- **Inputs**: Capacity, equipment, availability
- **Output**: Top 3 ranked rooms

### No-Show Prediction Model
- **Algorithm**: Logistic Regression
- **Features**: User history (no-show rate, cancellations, attendance) + meeting context
- **Output**: Probability (0-1)

### Time Slot Suggestion
- **Algorithm**: Congestion analysis
- **Input**: Existing bookings, date, duration
- **Output**: Top 3 least-congested time slots

---

## 📊 Seeded Demo Data

The `seed.js` script automatically creates:
- **3 rooms** with varying capacities and equipment
- **20 bookings** distributed across past/present/future dates
- **2 user accounts** (employee + manager)
- **Varied booking statuses** (booked, cancelled, completed, released)
- **Check-in patterns** (pending, checked_in, no_show)

This ensures all features have meaningful data to display on first run.

---

## 🛠️ Technologies Used

**Frontend**: React, React Router, Axios, Recharts (for analytics)
**Backend**: Node.js, Express, MongoDB, Mongoose, Bcryptjs, JWT
**AI**: Python, FastAPI, Scikit-learn, Uvicorn
**DevOps**: Git, npm

---

## 📝 Notes for Hackathon Judges

✅ **All 4 core features fully functional**
- Employee/Manager login with RBAC
- AI Room Recommendations (live scoring)
- No-Show Prediction (ML-powered)
- Auto Room Release (data-driven)

✅ **Bonus**: Analytics Dashboard with real-time metrics

✅ **Demo-ready**: Seeded data, credentials, showcases page

✅ **Production-ready structure**: Separation of concerns, error handling, API docs

---

## 🚀 Future Enhancements

- Real-time notifications for booking confirmations
- Video conferencing integration
- Calendar sync (Google/Outlook)
- Mobile app
- Advanced ML models (time-series forecasting)
- Multi-office support with geolocation

---

**Happy reviewing! 🎉**
