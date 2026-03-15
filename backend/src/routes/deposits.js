const express = require('express');
const { body, validationResult } = require('express-validator');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const db = require('../utils/db');
const router = express.Router();

const platforms = ['Spotify', 'YouTube', 'Audiomack', 'Other'];

router.post(
  '/',
  requireAuth,
  upload.single('screenshot'),
  [
    body('platform').isIn(platforms).withMessage('Invalid platform'),
    body('amount_usd').isFloat({ gt: 0 }).withMessage('Amount must be greater than zero'),
    body('transaction_id').trim().notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Screenshot is required' });
    }
    const { platform, amount_usd, transaction_id } = req.body;
    const result = await db.query(
      `INSERT INTO deposits (user_id, platform, amount_usd, transaction_id, status, screenshot_path)
       VALUES ($1, $2, $3, $4, 'pending', $5)
       RETURNING *`,
      [req.user.userId, platform, amount_usd, transaction_id, req.file.filename]
    );
    res.status(201).json({ deposit: result.rows[0] });
  }
);

router.get('/', requireAuth, async (req, res) => {
  const deposits = await db.query(
    'SELECT * FROM deposits WHERE user_id = $1 ORDER BY created_at DESC',
    [req.user.userId]
  );
  res.json({ deposits: deposits.rows });
});

module.exports = router;
