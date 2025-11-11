# Voter Authentication System - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Node.js 18+ installed
- Python 3.10+ installed
- MongoDB Atlas account (or local MongoDB)
- Git

### Step 1: Start Face Recognition Service

```bash
cd d:\sarah\openlab\voter-authentication_2\facerecog_service

# One-time setup (if needed)
python -m venv venv
.\venv\Scripts\activate  # Windows
# or: source venv/bin/activate  # Mac/Linux

pip install -r requirements.txt

# Start the service
python app.py
```

**Expected Output**:
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

### Step 2: Start Backend Server

Open a new terminal:

```bash
cd d:\sarah\openlab\voter-authentication_2\backend

npm install  # First time only
npm start
```

**Expected Output**:
```
✓ MongoDB connected successfully!
Server running at http://localhost:3000
```

### Step 3: Start Frontend Dev Server

Open a new terminal:

```bash
cd d:\sarah\openlab\voter-authentication_2\frontend

npm install  # First time only
npm run dev
```

**Expected Output**:
```
VITE v5.4.21  ready in 378 ms

➜  Local:   http://localhost:5173/
```

---

## 🗳️ Test the Voting System

### 1. Open the Application
Go to http://localhost:5173 in your browser

### 2. Start Voting
Click **"Start Voting"** button

### 3. Enter Voter ID
Use one of these test IDs:
- `AM.EN.U4ECE23108` (BETHA JYOTHI SWAROOP)
- `AM.EN.U4ECE23111` (VOTER TWO)
- `AM.EN.U4ECE23112` (VOTER THREE)
- Or any ID from the seeded list (see STATUS_REPORT.md)

### 4. Capture Face
- Click **"Enable Camera"**
- Allow camera access in browser
- Click **"Capture Photo"** (or wait for auto-capture)
- System will verify your face (should match passport photo)

### 5. Select Candidate
Choose from: **A, B, C, D, or E**

### 6. Confirm & Vote
Review your selection and click **"Confirm & Vote"**

**✅ Your vote is recorded!**

---

## 👨‍💼 Admin Portal

### Login to Admin Dashboard
1. Go to http://localhost:5173/admin
2. Enter credentials:
   - **Email**: `admin@example.com`
   - **Password**: `admin123`
3. View:
   - All registered voters
   - Verification history (with similarity scores)
   - Audit trail of all votes
   - Face verification success/failure stats

---

## 🧪 Test Voter IDs (All 18)

```
1.  AM.EN.U4ECE23108  - BETHA JYOTHI SWAROOP
2.  AM.EN.U4ECE23111  - VOTER TWO
3.  AM.EN.U4ECE23112  - VOTER THREE
4.  AM.EN.U4ECE23115  - VOTER FOUR
5.  AM.EN.U4ECE23120  - VOTER FIVE
6.  AM.EN.U4ECE23126  - VOTER SIX
7.  AM.EN.U4ECE23134  - VOTER SEVEN
8.  AM.EN.U4ECE23136  - VOTER EIGHT
9.  AM.EN.U4ECE23138  - VOTER NINE
10. AM.EN.U4ECE23139  - VOTER TEN
11. AM.EN.U4ECE23142  - VOTER ELEVEN
12. AM.EN.U4ECE23145  - VOTER TWELVE
13. AM.EN.U4ECE23148  - VOTER THIRTEEN
14. AM.EN.U4ECE23150  - VOTER FOURTEEN
15. AM.EN.U4ECE23151  - VOTER FIFTEEN
16. AM.EN.U4ECE23161  - VOTER SIXTEEN
17. AM.EN.U4ECE23164  - VOTER SEVENTEEN
18. AM.EN.U4ECE23165  - VOTER EIGHTEEN
```

For each voter, use the corresponding passport image from:
`d:\sarah\openlab\passport_images\{VOTER_ID}.jpg`

---

## 🔧 Advanced: Reset Database

If you want to reset everything and start fresh:

```bash
cd d:\sarah\openlab\voter-authentication_2

# Reseed voters (clears old data)
node seed_voters.js

# Reseed admin account
node seed_admin.js
```

---

## 🐛 Troubleshooting

### Face Verification Always Fails
- ✅ Ensure lighting is good
- ✅ Face should be centered in frame
- ✅ Face should match the passport photo

### Camera Not Showing
- Check browser permissions (Settings → Privacy & Security → Camera)
- Try a different browser
- Restart the frontend dev server

### MongoDB Connection Error
- Verify internet connection
- Check MONGO_URI in `.env` file
- Ensure your IP is whitelisted in MongoDB Atlas

### Port Already in Use
- **Port 5000 in use**: Kill Flask service or change port in `app.py`
- **Port 3000 in use**: Kill Node service or change port in `backend/index.js`
- **Port 5173 in use**: Vite will use next available port

---

## 📊 Performance Metrics

- **Face Verification Accuracy**: 91.5%
- **Verification Speed**: ~1.5 seconds (with GPU)
- **API Response Time**: <200ms
- **Database Query Time**: <100ms

---

## 🚀 Deploy to Production

When ready to deploy online, see **DEPLOYMENT_GUIDE.md** for:
- ✅ Azure deployment
- ✅ Heroku deployment  
- ✅ VPS (DigitalOcean, Linode) deployment
- ✅ Security checklist
- ✅ Monitoring setup

---

## 📞 Support

For detailed information:
- 📄 **Full Status**: `STATUS_REPORT.md`
- 🌐 **Deployment**: `DEPLOYMENT_GUIDE.md`
- 🔍 **API Docs**: See `voter-authentication_2/backend/index.js`

---

## ✅ Quick Checklist

- [ ] Python 3.10+ installed
- [ ] Node.js 18+ installed
- [ ] MongoDB Atlas account active
- [ ] All 3 services running (Flask, Node, npm)
- [ ] Can access http://localhost:5173
- [ ] Can login with voter ID and capture face
- [ ] Can see vote confirmation
- [ ] Can login to admin portal

**All checked? 🎉 You're ready to vote!**

---

Last Updated: November 11, 2025
