const express = require('express');
const cors = require('cors');
const { encryptData, decryptData } = require('./utils/crypto');
const { authenticateToken, generateToken } = require('./utils/auth');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

// Auth endpoints
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, fullName } = req.body;
    
    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Email, password, and full name are required' });
    }

    const userId = await db.createUser(email, password, fullName);
    const token = generateToken({ userId, email });
    
    res.status(201).json({ token, userId, email, fullName });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await db.loginUser(email, password);
    const token = generateToken({ userId: user.id, email: user.email });
    
    res.json({ 
      token, 
      userId: user.id, 
      email: user.email, 
      fullName: user.full_name 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Encryption endpoints
app.post('/api/encrypt-aadhaar', authenticateToken, (req, res) => {
  try {
    const { aadhaar } = req.body;
    
    if (!aadhaar) {
      return res.status(400).json({ error: 'Aadhaar number is required' });
    }

    const encrypted = encryptData(aadhaar);
    res.json({ encrypted });
  } catch (error) {
    console.error('Encryption error:', error);
    res.status(500).json({ error: 'Encryption failed' });
  }
});

app.post('/api/decrypt-aadhaar', authenticateToken, (req, res) => {
  try {
    const { encrypted } = req.body;
    
    if (!encrypted) {
      return res.status(400).json({ error: 'Encrypted data is required' });
    }

    const aadhaar = decryptData(encrypted);
    res.json({ aadhaar });
  } catch (error) {
    console.error('Decryption error:', error);
    res.status(500).json({ error: 'Decryption failed' });
  }
});

// Token validation
app.post('/api/validate-token', authenticateToken, (req, res) => {
  res.json({ 
    valid: true, 
    payload: req.user 
  });
});

// Profile endpoints
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const profile = await db.getProfile(req.user.userId);
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(profile);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to retrieve profile' });
  }
});

app.post('/api/profile', authenticateToken, async (req, res) => {
  try {
    const { fullName, email, phone, dateOfBirth, address, aadhaar } = req.body;
    
    // Encrypt aadhaar if provided
    const encryptedAadhaar = aadhaar ? encryptData(aadhaar) : null;
    
    const profileData = {
      userId: req.user.userId,
      fullName,
      email,
      phone,
      dateOfBirth,
      address,
      encryptedAadhaar
    };

    await db.createProfile(profileData);
    
    res.status(201).json({ message: 'Profile created successfully' });
  } catch (error) {
    console.error('Create profile error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/profile', authenticateToken, async (req, res) => {
  try {
    const { fullName, email, phone, dateOfBirth, address, aadhaar } = req.body;
    
    // Encrypt aadhaar if provided
    const encryptedAadhaar = aadhaar ? encryptData(aadhaar) : undefined;
    
    const profileData = {
      fullName,
      email,
      phone,
      dateOfBirth,
      address,
      ...(encryptedAadhaar !== undefined && { encryptedAadhaar })
    };

    await db.updateProfile(req.user.userId, profileData);
    
    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  console.log(`Database: ${db.getDatabasePath()}`);
});
