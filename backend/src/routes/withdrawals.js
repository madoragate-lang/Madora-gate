const express = require('express');
const { body, validationResult } = require('express-validator');
const { requireAuth } = require('../middleware/auth');
const { FEE_RATE } = require('../utils/helpers');
const db = require('../utils/db');

const router = express.Router();
const payoutMethods = ['Airtel Money', 'Mpamba'];

router.post(
  '/',
  requireAuth,
  [
    body('amount_usd').isFloat({ gt: 0 }).withMessage('Amount must be greater than zero'),
    body('payout_method').isIn(payoutMethods),
    body('phone').trim().notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const amount = Number(req.body.amount_usd);
    const userResult = await db.query(
      'SELECT wallet_balance_usd FROM users WHERE id = $1',
      [req.user.userId]
    );
    if (!userResult.rowCount) {
      return res.status(404).json({ message: 'Artist not found' });
    }
    const walletBalance = Number(userResult.rows[0].wallet_balance_usd || 0);
    if (amount > walletBalance) {
      return res.status(400).json({ message: 'Insufficient wallet balance' });
    }
    const platformFee = Number((amount * FEE_RATE).toFixed(2));
    const netAmount = Number((amount - platformFee).toFixed(2));

    await db.query(
      'UPDATE users SET wallet_balance_usd = wallet_balance_usd - $1, pending_balance_usd = pending_balance_usd + $1 WHERE id = $2',
      [amount, req.user.userId]
    );

    const withdrawal = await db.query(
      `INSERT INTO withdrawals (user_id, amount_usd, payout_method, phone, platform_fee, net_amount, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending')
       RETURNING *`,
      [req.user.userId, amount, req.body.payout_method, req.body.phone, platformFee, netAmount]
    );

    res.status(201).json({ withdrawal: withdrawal.rows[0] });
  }
);

router.get('/', requireAuth, async (req, res) => {
  const withdrawals = await db.query(
    'SELECT * FROM withdrawals WHERE user_id = $1 ORDER BY created_at DESC',
    [req.user.userId]
  );
  res.json({ withdrawals: withdrawals.rows });
});

module.exports = router;
