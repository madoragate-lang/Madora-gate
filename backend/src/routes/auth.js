const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../utils/db');
const { generateReferralCode } = require('../utils/helpers');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 8 }).withMessage('Password min 8 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { name, email, password, referral_code } = req.body;
    const normalizedEmail = email.toLowerCase();

    const existing = await db.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existing.rowCount) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    let referrerId = null;
    if (referral_code) {
      const ref = await db.query('SELECT id FROM users WHERE referral_code = $1', [referral_code]);
      if (ref.rowCount) {
        referrerId = ref.rows[0].id;
      }
    }

    let newReferralCode = generateReferralCode();
    let uniqueCheck = await db.query('SELECT 1 FROM users WHERE referral_code = $1', [newReferralCode]);
    while (uniqueCheck.rowCount) {
      newReferralCode = generateReferralCode();
      uniqueCheck = await db.query('SELECT 1 FROM users WHERE referral_code = $1', [newReferralCode]);
    }

    const hashed = await bcrypt.hash(password, 12);
    const result = await db.query(
      `INSERT INTO users (name, email, password, referral_code, referred_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, role, wallet_balance_usd, referral_code`,
      [name, normalizedEmail, hashed, newReferralCode, referrerId]
    );

    const user = result.rows[0];
    const token = jwt.sign(
      { userId: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ user, token });
  }
);

router.post(
  '/login',
  [
    body('email').isEmail(),
    body('password').notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase();
    const existing = await db.query('SELECT id, password, role, name FROM users WHERE email = $1', [normalizedEmail]);
    if (!existing.rowCount) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const user = existing.rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { userId: user.id, role: user.role, email: normalizedEmail },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ user: { id: user.id, name: user.name, role: user.role, email: normalizedEmail }, token });
  }
);

router.get('/me', requireAuth, async (req, res) => {
  const user = await db.query(
    'SELECT id, name, email, referral_code, referred_by, wallet_balance_usd, pending_balance_usd, role FROM users WHERE id = $1',
    [req.user.userId]
  );
  if (!user.rowCount) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json({ user: user.rows[0] });
});

module.exports = router;
