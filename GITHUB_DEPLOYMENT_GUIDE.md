# 🗳️ Voter Authentication System v2 - GitHub & Render Deployment Guide

**Status**: ✅ Self-contained, Ready for GitHub & Render Deployment  
**Date**: November 12, 2025

---

## 📦 Project Structure (Self-Contained)

```
voter-authentication_2/
├── frontend/                          # React + Vite + Tailwind
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   ├── styles/
│   │   └── main.jsx
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── dist/                          # Built frontend (after npm run build)
│
├── backend/                           # Node.js + Express API
│   ├── index.js                       # Main server
│   ├── package.json
│   ├── uploads/                       # Temp file uploads
│   └── .env.example
│
├── facerecog_service/                 # Flask Microservice (Python)
│   ├── app.py                         # Face verification API
│   ├── requirements.txt
│   └── README.md
│
├── passport_images/                   # ✅ INTERNAL: Voter face database
│   ├── AM.EN.U4ECE23108.jpg          # 18 voter images
│   ├── AM.EN.U4ECE23111.jpg
│   └── ... (16 more)
│
├── .env.example                       # Example environment variables
├── .gitignore                         # Git ignore rules
├── seed_voters.js                     # Seed MongoDB with test voters
├── seed_admin.js                      # Seed admin account
├── README.md                          # Full documentation
└── package.json                       # Root package (optional)
```

**All paths are NOW relative!** No external dependencies on `D:\sarah\openlab`.

---

## 🚀 Local Development (Before GitHub)

### 1️⃣ Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install

# Flask (Python)
cd ../facerecog_service
pip install -r requirements.txt
```

### 2️⃣ Setup Environment Variables

Create `.env` file in project root:

```bash
# Database
MONGO_URI=mongodb+srv://sarahsaju05:Sarah2005@cluster0.6ythqkk.mongodb.net/?appName=Cluster0
DB_NAME=voter_verification

# API Configuration
PORT=4000
FACE_API_URL=http://localhost:5000/verify-face
JWT_SECRET=your-super-secret-key-change-in-production
NODE_ENV=development

# Face Recognition (Flask uses relative paths now)
FACE_SIM_THRESHOLD=0.59
# PASSPORT_IMAGES_DIR not needed - uses relative path automatically
```

### 3️⃣ Start Services (3 terminals)

**Terminal 1 - Flask Service**:
```bash
cd facerecog_service
python app.py
# Running on http://127.0.0.1:5000
```

**Terminal 2 - Backend API**:
```bash
cd backend
npm run dev  # or node index.js
# Server on http://localhost:4000
```

**Terminal 3 - Frontend UI**:
```bash
cd frontend
npm run dev
# Local: http://localhost:5173/
```

---

## 📤 GitHub Upload Steps

### 1️⃣ Initialize Git (if not already done)

```bash
cd voter-authentication_2
git init
git add .
git commit -m "Initial commit: Voter authentication system v2"
```

### 2️⃣ Create GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Create repo: `voter-authentication` (or your choice)
3. **DO NOT** initialize with README (we already have one)

### 3️⃣ Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/voter-authentication.git
git branch -M main
git push -u origin main
```

---

## 🌐 Render Deployment

### Option A: Deploy All 3 Services on Render

#### A1. Deploy Backend + Frontend (Node.js)

1. **Push code to GitHub** (see above)
2. Go to [render.com](https://render.com)
3. Create new **Web Service**
   - Connect GitHub repo
   - Environment: Node
   - Build: `npm install && cd frontend && npm run build && cd ..`
   - Start: `node backend/index.js`
   - Set environment variables in Render dashboard:
     ```
     MONGO_URI=your-mongodb-atlas-uri
     FACE_API_URL=https://your-flask-service-url/verify-face
     JWT_SECRET=strong-random-key-here
     NODE_ENV=production
     ```

#### A2. Deploy Flask Service (Python)

1. Create new **Web Service** on Render
   - Connect same GitHub repo
   - Environment: Python 3.10+
   - Build: `pip install -r facerecog_service/requirements.txt`
   - Start: `cd facerecog_service && python app.py`
   - Port: 10000 (Render requirement)
   - Set environment variables:
     ```
     FACE_SIM_THRESHOLD=0.59
     FLASK_ENV=production
     ```

#### A3. Update Backend to Use Flask URL

Update `backend/index.js`:
```javascript
const FACE_API_URL = process.env.FACE_API_URL || 'https://your-flask-render-app.onrender.com/verify-face';
```

---

### Option B: Deploy on Railway (Simpler)

Railway handles multiple services better:

1. **Connect GitHub repo**
2. **Create Backend Service**:
   - Root: `/backend`
   - Start: `npm install && node index.js`
3. **Create Flask Service**:
   - Root: `/facerecog_service`
   - Start: `pip install -r requirements.txt && python app.py`
4. Set environment variables in Railway dashboard
5. Auto-deploy on GitHub push ✅

---

## ✅ Verification Checklist

Before deploying, verify:

- [ ] All paths in code are relative (✓ Already fixed!)
- [ ] `passport_images/` folder is in project root (✓ Copied!)
- [ ] `.env.example` has all required variables
- [ ] `.gitignore` excludes: `node_modules/`, `.env`, `uploads/`, `dist/`
- [ ] MongoDB Atlas IP whitelist includes deployment servers
- [ ] Flask service is correctly starting
- [ ] Backend can reach Flask service
- [ ] Frontend can reach Backend API

---

## 🔧 Important: Environment Variables for Render

**Backend (.env)**:
```
MONGO_URI=mongodb+srv://...
JWT_SECRET=change-this-in-production-12345!@#$%
NODE_ENV=production
FACE_API_URL=https://your-flask-app.onrender.com/verify-face
```

**Flask (.env)**:
```
FLASK_ENV=production
FACE_SIM_THRESHOLD=0.59
```

---

## 🚨 Troubleshooting

### "Passport images not found"
- ✅ Fixed: Images are now in `./passport_images/`
- Verify: `ls voter-authentication_2/passport_images/`

### "Cannot reach Flask service"
- Ensure Flask is deployed and URL is updated in backend
- Test: `curl https://your-flask-app.onrender.com/health`

### "Face verification always fails"
- Check image quality (good lighting, frontal face)
- Lower threshold: `FACE_SIM_THRESHOLD=0.55`
- Check logs in Render/Railway dashboard

### "MongoDB connection fails"
- Add Render/Railway IPs to MongoDB Atlas whitelist
- Or set to `0.0.0.0/0` for testing (not recommended for production)

---

## 📊 Database (MongoDB Atlas)

Database is **already set up** on MongoDB Atlas:
- **URL**: `mongodb+srv://sarahsaju05:Sarah2005@cluster0.6ythqkk.mongodb.net/?appName=Cluster0`
- **Database**: `voter_verification`
- **Collections**: `users`, `votes`, `admins`, `verifications`
- **Data**: 18 voters pre-seeded

**For your own deployment**:
```bash
# Seed voters (run once after deploying)
npm run seed-voters

# Seed admin user (run once)
npm run seed-admin
```

---

## 🎯 Deployment Order

1. ✅ Push to GitHub
2. ✅ Deploy Flask service first (Python)
3. ✅ Deploy Backend (Node) - set Flask URL
4. ✅ Deploy Frontend (React/Vite)
5. ✅ Test end-to-end

---

## 📝 Files to Update

**Before production deployment**:

1. `.env` (change all secrets)
2. `backend/index.js` (update FACE_API_URL)
3. `frontend/src/App.jsx` (update API base URL if needed)
4. Add HTTPS everywhere
5. Enable rate limiting
6. Add request validation

---

## 🔗 Useful Links

- [Render Docs](https://render.com/docs)
- [Railway Docs](https://docs.railway.app)
- [MongoDB Atlas](https://www.mongodb.com/atlas)
- [Flask Deployment](https://flask.palletsprojects.com/deployment/)
- [Vite Deployment](https://vitejs.dev/guide/static-deploy.html)

---

## ✨ Summary

Your voter authentication system is **fully self-contained** and ready for GitHub/Render deployment!

All hardcoded paths have been converted to relative paths, so the project works anywhere. Just upload to GitHub and deploy to Render/Railway!

**Happy deploying!** 🚀🗳️
