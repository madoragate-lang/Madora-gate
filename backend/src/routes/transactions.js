const express = require('express');
const { requireAuth } = require('../middleware/auth');
const db = require('../utils/db');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const data = await db.query(
    'SELECT * FROM transactions WHERE user_id = $1 ORDER BY created_at DESC',
    [req.user.userId]
  );
  res.json({ transactions: data.rows });
});

module.exports = router;
