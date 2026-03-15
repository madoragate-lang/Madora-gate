const express = require('express');
const { requireAuth } = require('../middleware/auth');
const db = require('../utils/db');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const userQuery = await db.query(
    'SELECT wallet_balance_usd, pending_balance_usd FROM users WHERE id = $1',
    [req.user.userId]
  );
  if (!userQuery.rowCount) {
    return res.status(404).json({ message: 'Artist not found' });
  }
  const wallet = userQuery.rows[0];
  const pendingDeposits = await db.query(
    `SELECT COALESCE(SUM(amount_usd), 0) AS total FROM deposits WHERE user_id = $1 AND status = 'pending'`,
    [req.user.userId]
  );
  const recentTrans = await db.query(
    'SELECT * FROM transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5',
    [req.user.userId]
  );
  res.json({
    wallet_balance_usd: Number(wallet.wallet_balance_usd || 0),
    pending_balance_usd: Number(wallet.pending_balance_usd || 0),
    pending_deposits_usd: Number(pendingDeposits.rows[0].total || 0),
    recent_transactions: recentTrans.rows,
  });
});

module.exports = router;
