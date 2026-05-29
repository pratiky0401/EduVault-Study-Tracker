# EduVault – Study Tracker & Productivity App

EduVault is a mobile productivity application built using React Native and Firebase. The application helps students track study sessions, manage study plans, monitor productivity, organize reminders, track expenses, and analyze learning progress through interactive reports and analytics.

## Features

### Authentication
- Secure User Registration
- Secure User Login
- Firebase Authentication Integration

### Study Tracking
- Check In / Check Out Study Sessions
- Automatic Study Time Calculation
- Daily Goal Tracking
- Session History Storage

### Study Planner
- Subject-wise Topic Management
- Topic Completion Tracking
- Curriculum Progress Monitoring
- Firebase Synchronization

### Reports & Analytics
- Daily Study Summary
- Weekly Activity Reports
- Study Streak Tracking
- Subject Completion Analytics
- Productivity Insights

### Focus Timer
- Pomodoro Timer
- Automatic Focus & Break Cycles
- Session Tracking

### Expense Tracker
- Expense Recording
- Category-wise Expense Management
- Spending Analytics
- Firebase Storage

### Reminder Management
- Create Reminders
- Edit Reminders
- Delete Reminders
- Persistent Firebase Storage

### Profile Management
- User Profile
- Bio Section
- Daily Goal Customization
- Personal Statistics

---

## Technology Stack

### Frontend
- React Native
- Expo
- JavaScript

### Backend
- Firebase Authentication
- Cloud Firestore Database

### Libraries
- React Navigation
- Expo Linear Gradient
- React Native SVG Charts
- Async Storage

---

## Database Structure

### Users Collection

```plaintext
users
 └── userId
      ├── name : string
      ├── email : string
      ├── bio : string
      ├── goal : number
      ├── sessionsByDate : map
      └── study : map
```

### Subcollections

```plaintext
users
 └── userId
      ├── expenses
      └── reminders
```

---

## Screenshots

### Dashboard

| Home Screen | Active Study Session |
|------------|------------|
| ![](screenshots/dashboard1.png) | ![](screenshots/dashboard2.png) |

### Study Planner

![](screenshots/study-planner.png)

### Expense Tracker

| Expense Overview | Expense Analytics |
|------------|------------|
| ![](screenshots/expense1.png) | ![](screenshots/expense2.png) |

### Pomodoro Focus Timer

| Focus Session | Short Break | Long Break |
|------------|------------|------------|
| ![](screenshots/pomodoro1.png) | ![](screenshots/pomodoro2.png) | ![](screenshots/pomodoro3.png) |

### Reports & Analytics

| Analytics Dashboard | Weekly Insights |
|------------|------------|
| ![](screenshots/reports1.png) | ![](screenshots/reports2.png) |

### Profile

![](screenshots/profile.png)

---

## Installation

```bash
git clone https://github.com/pratiky0401/EduVault-Study-Tracker.git

cd EduVault-Study-Tracker

npm install

npx expo start
```

---

## Learning Outcomes

This project provided practical experience in:

- React Native Development
- Firebase Authentication
- Cloud Firestore Database
- CRUD Operations
- State Management with React Hooks
- Mobile UI/UX Design
- Data Visualization & Analytics
- Real-Time Data Synchronization

---

## Future Enhancements

- Push Notifications
- AI Study Recommendations
- Dark Mode
- Calendar Integration
- Cloud Backup & Export
- Social Study Groups

---

## Author

**Pratik Yadav**

React Native Developer | JavaScript | Firebase

GitHub: https://github.com/pratiky0401