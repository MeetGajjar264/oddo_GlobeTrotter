const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { dbGet, dbRun, dbAll } = require('../db/database');
const { JWT_SECRET, requireAuth } = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, first_name, last_name, phone, city, country, bio, avatar_url, role } = req.body;

    if (!email || !password || !first_name || !last_name) {
      return res.status(400).json({ error: 'Please provide all required fields: First Name, Last Name, Email, and Password.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    // Check existing email
    const existing = await dbGet('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email address already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    const userId = uuidv4();

    const userRole = role === 'admin' ? 'admin' : 'user';
    const defaultAvatar = avatar_url || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(first_name + '_' + last_name)}`;

    await dbRun(`
      INSERT INTO users (id, email, password_hash, first_name, last_name, phone, city, country, avatar_url, bio, role, language_preference)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      userId,
      email.toLowerCase().trim(),
      password_hash,
      first_name.trim(),
      last_name.trim(),
      phone || null,
      city || null,
      country || null,
      defaultAvatar,
      bio || 'Travel enthusiast ready to explore the globe.',
      userRole,
      'en'
    ]);

    const token = jwt.sign({ id: userId, email: email.toLowerCase().trim(), role: userRole }, JWT_SECRET, { expiresIn: '7d' });

    const user = await dbGet('SELECT id, email, first_name, last_name, phone, city, country, avatar_url, bio, role, language_preference, created_at FROM users WHERE id = ?', [userId]);

    return res.status(201).json({
      message: 'Account created successfully! Welcome to GlobeTrotter.',
      token,
      user
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'An unexpected server error occurred during registration.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide both email and password.' });
    }

    const userRecord = await dbGet('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!userRecord) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, userRecord.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign({ id: userRecord.id, email: userRecord.email, role: userRecord.role }, JWT_SECRET, { expiresIn: '7d' });

    const user = {
      id: userRecord.id,
      email: userRecord.email,
      first_name: userRecord.first_name,
      last_name: userRecord.last_name,
      phone: userRecord.phone,
      city: userRecord.city,
      country: userRecord.country,
      avatar_url: userRecord.avatar_url,
      bio: userRecord.bio,
      role: userRecord.role,
      language_preference: userRecord.language_preference,
      created_at: userRecord.created_at
    };

    return res.json({
      message: 'Login successful.',
      token,
      user
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Server error during authentication.' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = req.user;
    // Get user stats: total trips, saved destinations count
    const tripStats = await dbGet(`
      SELECT 
        COUNT(*) as total_trips,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_trips,
        SUM(CASE WHEN status = 'upcoming' THEN 1 ELSE 0 END) as upcoming_trips,
        SUM(CASE WHEN status = 'ongoing' THEN 1 ELSE 0 END) as ongoing_trips
      FROM trips WHERE user_id = ?
    `, [user.id]);

    const savedStats = await dbGet(`SELECT COUNT(*) as saved_count FROM saved_destinations WHERE user_id = ?`, [user.id]);

    return res.json({
      user,
      stats: {
        ...tripStats,
        saved_count: savedStats ? savedStats.saved_count : 0
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({ error: 'Server error retrieving profile.' });
  }
});

// PUT /api/auth/profile
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const { first_name, last_name, phone, city, country, bio, avatar_url, language_preference, password } = req.body;
    const userId = req.user.id;

    if (first_name && last_name) {
      await dbRun(`
        UPDATE users 
        SET first_name = ?, last_name = ?, phone = ?, city = ?, country = ?, bio = ?, avatar_url = ?, language_preference = ?
        WHERE id = ?
      `, [
        first_name.trim(),
        last_name.trim(),
        phone || null,
        city || null,
        country || null,
        bio || null,
        avatar_url || req.user.avatar_url,
        language_preference || 'en',
        userId
      ]);
    }

    if (password && password.length >= 6) {
      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);
      await dbRun('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash, userId]);
    }

    const updatedUser = await dbGet('SELECT id, email, first_name, last_name, phone, city, country, avatar_url, bio, role, language_preference FROM users WHERE id = ?', [userId]);

    return res.json({
      message: 'Profile updated successfully.',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ error: 'Server error updating profile.' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Please enter your registered email address.' });
    }

    const user = await dbGet('SELECT id, email, first_name FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(404).json({ error: 'No account found with this email address.' });
    }

    // Reset password to default temporary passcode 'travel123' for hackathon demonstration
    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash('travel123', salt);
    await dbRun('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, user.id]);

    return res.json({
      message: `Password reset instructions sent. For instant demo access, temporary password is reset to: travel123`
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ error: 'Server error processing password reset.' });
  }
});

// DELETE /api/auth/account
router.delete('/account', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    await dbRun('DELETE FROM users WHERE id = ?', [userId]);
    return res.json({ message: 'Account and associated trips deleted permanently.' });
  } catch (error) {
    console.error('Delete account error:', error);
    return res.status(500).json({ error: 'Server error deleting account.' });
  }
});

module.exports = router;
