const express = require('express');
const db = require('../utils/db');

const router = express.Router();

router.get('/', async (_req, res) => {
  const stats = await db.query(
    `SELECT
      COALESCE(SUM(w.net_amount), 0) AS total_paid,
      COALESCE(MAX(w.net_amount), 0) AS largest_payout
     FROM withdrawals w
     WHERE w.status = 'approved'`
  );
  const artists = await db.query("SELECT COUNT(*) AS total_artists FROM users WHERE role = 'artist'");

  res.json({
    total_paid_to_artists: Number(stats.rows[0].total_paid),
    largest_payout: Number(stats.rows[0].largest_payout),
    artists: Number(artists.rows[0].total_artists),
  });
});

module.exports = router;
