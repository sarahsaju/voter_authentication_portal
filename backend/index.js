require('dotenv').config();
const express = require('express');
const path = require('path');
const multer = require('multer');
const axios = require('axios');
const { MongoClient } = require('mongodb');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://sarahsaju05:Sarah2005@cluster0.6ythqkk.mongodb.net/?appName=Cluster0';
const FACE_API_URL = process.env.FACE_API_URL || 'http://localhost:5000/verify-face';
const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production';
const DB_NAME = process.env.DB_NAME || 'voter_verification';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// static frontend if built
app.use('/', express.static(path.join(__dirname, '..', 'frontend', 'dist')));

// multer for uploads (probe images)
const upload = multer({ dest: path.join(__dirname, 'uploads') });

// Mongo setup
let dbClient, db;
let usersColl, votesColl, adminsColl, developersColl, verificationsColl;

async function connectDb() {
  try {
    dbClient = new MongoClient(MONGO_URI);
    await dbClient.connect();
    db = dbClient.db(DB_NAME);
    usersColl = db.collection('users');
    votesColl = db.collection('votes');
    adminsColl = db.collection('admins');
    developersColl = db.collection('developers');
    verificationsColl = db.collection('verifications');
    console.log(`✓ Connected to MongoDB database: ${DB_NAME}`);
  } catch (e) {
    console.error('✗ Database connection failed:', e.message);
    throw e;
  }
}

// Middleware: Verify JWT token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ success: false, error: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    return res.status(401).json({ success: false, error: 'Invalid token' });
  }
};

// Health check
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Start voter session
app.post('/api/auth/voter/start', async (req, res) => {
  try {
    const { id_visible } = req.body;
    if (!id_visible) return res.status(400).json({ success: false, error: 'id_visible required' });
    const user = await usersColl.findOne({ id_visible });
    if (!user) return res.status(404).json({ success: false, error: 'Voter not found' });
    if (user.voted) return res.json({ success: true, alreadyVoted: true, voter: user });
    return res.json({ success: true, alreadyVoted: false, voter: user });
  } catch (e) {
    console.error('auth/voter/start error', e);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Admin/Developer login with email and role

app.post('/api/auth/admin/login', async (req, res) => {
  try {
    const { email, password, role = 'admin' } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password required' });
    }
    
    // Determine collection based on role
    const collection = role === 'developer' ? db.collection('developers') : adminsColl;
    const user = await collection.findOne({ email });
    
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
    const token = jwt.sign({ sub: user._id.toString(), role: role, email }, JWT_SECRET, { expiresIn: '8h' });
    return res.json({
      success: true,
      token,
      admin: { _id: user._id, email: user.email, name: user.name, role: user.role || role }
    });
  } catch (e) {
    console.error('admin login error', e);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Face verification proxy
app.post('/api/verify-face', upload.single('image'), async (req, res) => {
  try {
    const { id_visible } = req.body;
    if (!id_visible || !req.file) {
      return res.status(400).json({ success: false, error: 'Missing id_visible or image' });
    }

    const FormData = require('form-data');
    const form = new FormData();
    form.append('id_visible', id_visible);
    form.append('image', fs.createReadStream(req.file.path));

    const resp = await axios.post(FACE_API_URL, form, {
      headers: form.getHeaders(),
      timeout: 30000
    });

    // Record audit entry
    try {
      const similarity = parseFloat(resp.data.sim || resp.data.similarity || 0);
      const THRESHOLD = 0.59;
      const result = similarity >= THRESHOLD ? 'MATCH' : 'NO_MATCH';
      
      await verificationsColl.insertOne({
        id_visible,
        similarity: similarity,
        result: result,
        timestamp: new Date(),
        stdout: resp.data.stdout || '',
        stderr: resp.data.stderr || '',
        exit_code: resp.data.code || 0,
        attempt_image_path: req.file.path
      });
    } catch (e) {
      console.error('audit insert failed', e);
    }

    // cleanup upload
    try { fs.unlinkSync(req.file.path); } catch (e) {}

    return res.json(resp.data);
  } catch (err) {
    console.error('verify-face proxy error', err.message);
    return res.status(500).json({ success: false, error: 'Face verification failed', details: err.message });
  }
});

// Cast vote
app.post('/api/cast-vote', async (req, res) => {
  try {
    const { id_visible, selected_candidate } = req.body;
    if (!id_visible || !selected_candidate) {
      return res.status(400).json({ success: false, error: 'Missing fields' });
    }
    const user = await usersColl.findOne({ id_visible });
    if (!user) return res.status(404).json({ success: false, error: 'Voter not found' });
    if (user.voted) return res.status(400).json({ success: false, error: 'Already voted' });
    
    const voteCode = `VOTE-${Date.now()}`;
    await votesColl.insertOne({ id_visible, selected_candidate, timestamp: new Date(), vote_code: voteCode });
    await usersColl.updateOne({ id_visible }, {
      $set: { voted: true, vote_code: voteCode, vote_time: new Date(), selected_candidate }
    });
    return res.json({ success: true, vote_code: voteCode });
  } catch (e) {
    console.error('cast-vote error', e);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Admin: Get all voters (protected)
app.get('/api/admin/voters', verifyToken, async (req, res) => {
  try {
    const voters = await usersColl.find({}).toArray();
    return res.json({ success: true, voters });
  } catch (e) {
    console.error('admin/voters error', e);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Admin: Get audit logs (protected)
app.get('/api/admin/audit', verifyToken, async (req, res) => {
  try {
    const list = await verificationsColl.find({}).sort({ timestamp: -1 }).limit(200).toArray();
    return res.json({ success: true, verifications: list });
  } catch (e) {
    console.error('admin/audit error', e);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Developer: Get all votes with voter details (protected)
app.get('/api/developer/votes', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'developer') {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }
    const votes = await votesColl.find({}).toArray();
    // Enrich with voter names
    const enrichedVotes = await Promise.all(votes.map(async (vote) => {
      const voter = await usersColl.findOne({ id_visible: vote.id_visible });
      return { ...vote, voter_name: voter?.name || 'Unknown' };
    }));
    return res.json({ success: true, votes: enrichedVotes });
  } catch (e) {
    console.error('developer/votes error', e);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Developer: Clear a vote (protected)
app.post('/api/developer/clear-vote', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'developer') {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }
    const { id_visible } = req.body;
    if (!id_visible) {
      return res.status(400).json({ success: false, error: 'id_visible required' });
    }
    
    // Delete vote from votes collection
    await votesColl.deleteMany({ id_visible });
    
    // Mark voter as not voted
    await usersColl.updateOne({ id_visible }, {
      $set: { voted: false },
      $unset: { vote_code: '', vote_time: '', selected_candidate: '' }
    });
    
    return res.json({ success: true, message: 'Vote cleared' });
  } catch (e) {
    console.error('developer/clear-vote error', e);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Admin: Add new voter with photo (protected)
app.post('/api/admin/add-voter', verifyToken, upload.single('photo'), async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'developer') {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }
    
    const { id_visible, name, email } = req.body;
    
    if (!id_visible || !name || !req.file) {
      return res.status(400).json({ success: false, error: 'Missing id_visible, name, or photo' });
    }
    
    // Check if voter already exists
    const existingVoter = await usersColl.findOne({ id_visible });
    if (existingVoter) {
      return res.status(400).json({ success: false, error: 'Voter ID already exists' });
    }
    
    // Save photo to passport_images folder
    const baseDir = path.join(__dirname, '..', 'passport_images');
    const photoFilename = `${id_visible}.jpg`;
    const photoPath = path.join(baseDir, photoFilename);
    
    // Ensure directory exists
    if (!fs.existsSync(baseDir)) {
      fs.mkdirSync(baseDir, { recursive: true });
    }
    
    // Copy uploaded file to passport_images
    fs.copyFileSync(req.file.path, photoPath);
    
    // Add voter to database
    const newVoter = {
      id_visible,
      name,
      email: email || `${id_visible}@example.com`,
      enrolled: true,
      voted: false,
      created_at: new Date()
    };
    
    await usersColl.insertOne(newVoter);
    
    // Clean up uploaded temp file
    try { fs.unlinkSync(req.file.path); } catch (e) {}
    
    return res.json({ 
      success: true, 
      message: `Voter ${name} added successfully`,
      voter: newVoter
    });
  } catch (e) {
    console.error('admin/add-voter error', e);
    // Clean up on error
    try { fs.unlinkSync(req.file?.path); } catch (e) {}
    return res.status(500).json({ success: false, error: 'Server error: ' + e.message });
  }
});

// Start server and connect DB
connectDb()
  .catch(e => {
    console.error('DB connect failed', e);
    process.exit(1);
  })
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`✓ Backend Server Running`);
      console.log(`  URL: http://localhost:${PORT}`);
      console.log(`  Face API: ${FACE_API_URL}`);
      console.log(`  Database: ${DB_NAME}`);
      console.log(`${'='.repeat(60)}\n`);
    });
  });

