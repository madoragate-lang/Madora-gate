const express = require('express');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const db = require('../utils/db');
const { createTransaction } = require('../services/transactionService');
const { FEE_RATE } = require('../utils/helpers');

const router = express.Router();

router.get('/deposits', requireAuth, requireAdmin, async (_req, res) => {
  const data = await db.query('SELECT * FROM deposits ORDER BY created_at DESC');
  res.json({ deposits: data.rows });
});

router.post('/deposits/:id/approve', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const depositResult = await db.query(
    'UPDATE deposits SET status = $1 WHERE id = $2 AND status = $3 RETURNING *',
    ['approved', id, 'pending']
  );
  if (!depositResult.rowCount) {
    return res.status(404).json({ message: 'Pending deposit not found' });
  }
  const deposit = depositResult.rows[0];
  await db.query(
    'UPDATE users SET wallet_balance_usd = wallet_balance_usd + $1 WHERE id = $2',
    [deposit.amount_usd, deposit.user_id]
  );
  await createTransaction({
    userId: deposit.user_id,
    type: 'deposit',
    amount_usd: deposit.amount_usd,
    description: `Deposit approved from ${deposit.platform}`,
    related_id: deposit.id,
  });
  res.json({ deposit });
});

router.post('/deposits/:id/reject', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const depositResult = await db.query(
    'UPDATE deposits SET status = $1 WHERE id = $2 AND status = $3 RETURNING *',
    ['rejected', id, 'pending']
  );
  if (!depositResult.rowCount) {
    return res.status(404).json({ message: 'Pending deposit not found' });
  }
  res.json({ deposit: depositResult.rows[0] });
});

router.get('/withdrawals', requireAuth, requireAdmin, async (_req, res) => {
  const data = await db.query('SELECT * FROM withdrawals ORDER BY created_at DESC');
  res.json({ withdrawals: data.rows });
});

router.post('/withdrawals/:id/approve', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const withdrawalQuery = await db.query('SELECT * FROM withdrawals WHERE id = $1 AND status = $2', [
    id,
    'pending',
  ]);
  if (!withdrawalQuery.rowCount) {
    return res.status(404).json({ message: 'Pending withdrawal not found' });
  }
  const withdrawal = withdrawalQuery.rows[0];
  await db.query(
    'UPDATE withdrawals SET status = $1, approved_at = NOW() WHERE id = $2',
    ['approved', id]
  );
  await db.query(
    'UPDATE users SET pending_balance_usd = pending_balance_usd - $1 WHERE id = $2',
    [withdrawal.amount_usd, withdrawal.user_id]
  );
  await createTransaction({
    userId: withdrawal.user_id,
    type: 'withdrawal',
    amount_usd: withdrawal.net_amount,
    description: `${withdrawal.payout_method} withdrawal`,
    related_id: withdrawal.id,
  });
  const referrer = await db.query('SELECT referred_by FROM users WHERE id = $1', [withdrawal.user_id]);
  if (referrer.rowCount && referrer.rows[0].referred_by) {
    const commission = Number((withdrawal.amount_usd * 0.01).toFixed(2));
    await db.query('UPDATE users SET wallet_balance_usd = wallet_balance_usd + $1 WHERE id = $2', [
      commission,
      referrer.rows[0].referred_by,
    ]);
    await createTransaction({
      userId: referrer.rows[0].referred_by,
      type: 'referral',
      amount_usd: commission,
      description: `Referral commission for withdrawal ${withdrawal.id}`,
      related_id: withdrawal.id,
    });
  }
  res.json({ withdrawal: { ...withdrawal, status: 'approved' } });
});

router.get('/users', requireAuth, requireAdmin, async (_req, res) => {
  const users = await db.query(
    'SELECT id, name, email, wallet_balance_usd, pending_balance_usd FROM users ORDER BY created_at DESC'
  );
  res.json({ users: users.rows });
});

router.get('/metrics', requireAuth, requireAdmin, async (_req, res) => {
  const totalPaid = await db.query(
    "SELECT COALESCE(SUM(net_amount),0) AS total_paid FROM withdrawals WHERE status = 'approved'"
  );
  const biggest = await db.query(
    "SELECT COALESCE(MAX(net_amount),0) AS largest_payout FROM withdrawals WHERE status = 'approved'"
  );
  const artists = await db.query("SELECT COUNT(*) AS total_artists FROM users WHERE role = 'artist'");
  const revenue = await db.query(
    "SELECT COALESCE(SUM(platform_fee),0) AS platform_revenue FROM withdrawals WHERE status = 'approved'"
  );
  res.json({
    total_paid_to_artists: Number(totalPaid.rows[0].total_paid),
    largest_payout: Number(biggest.rows[0].largest_payout),
    artists: Number(artists.rows[0].total_artists),
    platform_revenue: Number(revenue.rows[0].platform_revenue),
  });
});

module.exports = router;
