const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'skillforge_dev_jwt_secret_change_in_prod_2026',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, industrialField, experienceLevel, jobTitle } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const allowedSelfRole = role === 'trainer' ? 'trainer' : 'learner';
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: allowedSelfRole,
      profile: {
        industrialField: industrialField || 'General Manufacturing',
        experienceLevel: experienceLevel || 'Beginner',
        jobTitle: jobTitle || (allowedSelfRole === 'trainer' ? 'Technical Instructor' : 'Apprentice Technician'),
      },
      badges: [{ title: 'SkillForge Member', icon: 'Award' }],
    });

    const token = signToken(user);
    res.status(201).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        skills: user.skills,
        badges: user.badges,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated. Contact an administrator.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        skills: user.skills,
        badges: user.badges,
        enrolledCourses: user.enrolledCourses,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
});

router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-passwordHash')
    .populate('enrolledCourses', 'title slug category skillLevel thumbnailUrl');
  res.json({ user });
});

router.put('/profile', protect, async (req, res) => {
  try {
    const { name, industrialField, experienceLevel, department, jobTitle, bio, skills } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name.trim();
    if (industrialField) user.profile.industrialField = industrialField;
    if (experienceLevel) user.profile.experienceLevel = experienceLevel;
    if (department !== undefined) user.profile.department = department;
    if (jobTitle !== undefined) user.profile.jobTitle = jobTitle;
    if (bio !== undefined) user.profile.bio = bio;
    if (Array.isArray(skills)) user.skills = skills;

    await user.save();
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile', error: err.message });
  }
});

router.put('/password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Provide current password and a new password of at least 6 characters.' });
    }
    const user = await User.findById(req.user._id).select('+passwordHash');
    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }
    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();
    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Password update failed', error: err.message });
  }
});

module.exports = router;
