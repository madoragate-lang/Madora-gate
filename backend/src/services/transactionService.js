const db = require('../utils/db');

async function createTransaction({ userId, type, amount_usd, description, related_id = null, metadata = {} }) {
  const payload = Object.keys(metadata || {}).length ? JSON.stringify(metadata) : null;
  const result = await db.query(
    INSERT INTO transactions (user_id, type, amount_usd, description, related_id, metadata)
     VALUES (, , , , , )
     RETURNING *,
    [userId, type, amount_usd, description, related_id, payload]
  );
  return result.rows[0];
}

module.exports = {
  createTransaction,
};
