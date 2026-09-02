# SmartVote - Secure Voter Authentication System

A complete, production-ready voter authentication system using face recognition, Flask microservices, React frontend, and MongoDB backend.

read the complete research paper here at https://doi.org/10.1109/ICECCC70334.2026.11633277

## 🎯 Features

### Voter Portal
- **Multi-Step Voter Flow**:
  1. Voter ID verification
  2. Camera-based face recognition using FaceNet + MTCNN
  3. Candidate ballot selection
  4. Vote review and confirmation
  5. Confirmation with vote code

- **Face Recognition**:
  - Real-time face detection and embedding computation
  - Similarity-based matching against enrolled faces
  - Configurable threshold (default 0.59)
  - Audit logging of all verification attempts

### Admin Portal
- **Authentication**: Secure JWT-based login
- **Verification Audit**: View all face verification attempts with:
  - Voter ID, Similarity score, Result, Timestamp
  - Verifier output for debugging
  - Detailed modal view

- **Voter Management**:
  - List all registered voters
  - View enrollment status
  - Track who has voted

## 🏗️ Architecture

Frontend (React) → Backend (Node.js/Express) → Flask Face Service + MongoDB

## 📦 Quick Start

### Prerequisites
- Node.js 18+, Python 3.8+, MongoDB

### Installation

```bash
# Install all dependencies
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
cd facerecog_service && pip install -r requirements.txt && cd ..

# Seed database
node seed_voters.js    # Creates 10 test voters
node seed_admin.js     # Creates admin account
```

### Running (3 terminals)

**Terminal 1 - Flask Face Service**:
```bash
cd facerecog_service && python app.py
```

**Terminal 2 - Node Backend**:
```bash
cd backend && npm start
```

**Terminal 3 - React Frontend**:
```bash
cd frontend && npm run dev
```

### Access
Open browser: `http://localhost:5173`

**Test Voter**: ID `AM.EN.U4ECE23108`  
**Admin Login**: `admin@example.com` / `admin123`

## 📚 Documentation

- **[DEPLOYMENT_SUMMARY.md](../DEPLOYMENT_SUMMARY.md)** - Full deployment & API guide
- **[SMOKE_TEST_GUIDE.md](../SMOKE_TEST_GUIDE.md)** - Complete testing checklist

## 📁 Project Structure

```
├── backend/           (Node.js + Express API)
│   ├── index.js      (All endpoints & DB logic)
│   └── package.json
├── frontend/         (React + Vite + Tailwind)
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   │       ├── VoterLogin.jsx
│   │       ├── AdminLogin.jsx
│   │       └── AdminDashboard.jsx
│   └── package.json
├── facerecog_service/ (Flask microservice)
│   ├── app.py         (FaceNet + MTCNN)
│   └── requirements.txt
├── seed_voters.js     (Database seeding)
├── seed_admin.js      (Admin account)
└── README.md
```

## 🔒 Security

✅ JWT authentication  
✅ Password hashing (bcrypt)  
✅ CORS enabled  
✅ Input validation  
✅ Audit logging

## 📊 Database Collections

- `users` - Registered voters
- `votes` - Cast votes with vote codes
- `admins` - Admin accounts
- `verifications` - Face verification audit trail

## 🚀 Status

✅ **Production Ready** - All core features implemented and tested

---

**Version**: 1.0.0 | **Updated**: November 11, 2025 | **Deployment**: Ready
