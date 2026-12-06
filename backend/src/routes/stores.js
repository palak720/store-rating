const router = require('express').Router();
const db = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler, HttpError, buildOrderBy, like } = require('../utils/helpers');
const { ratingSchema } = require('../utils/validators');

router.use(authenticate, authorize('USER'));

const SELECT_STORE = `
  SELECT s.id, s.name, s.address,
         ROUND(AVG(r.rating), 1) AS overallRating,
         (SELECT rating FROM ratings WHERE user_id = ? AND store_id = s.id) AS myRating
  FROM stores s LEFT JOIN ratings r ON r.store_id = s.id`;

// All stores, searchable by name and address.
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { name, address } = req.query;
    const where = [];
    const params = [req.user.id];
    if (name) { where.push('s.name LIKE ?'); params.push(like(name)); }
    if (address) { where.push('s.address LIKE ?'); params.push(like(address)); }

    const orderBy = buildOrderBy(
      req.query,
      { name: 's.name', address: 's.address', overallRating: 'overallRating', myRating: 'myRating' },
      'name'
    );
    const [rows] = await db.execute(
      `${SELECT_STORE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} GROUP BY s.id ${orderBy}`,
      params
    );
    res.json(rows);
  })
);

// Submit or modify the signed-in user's rating (one rating per user per store).
router.put(
  '/:id/rating',
  asyncHandler(async (req, res) => {
    const { rating } = ratingSchema.parse(req.body);
    const [exists] = await db.execute('SELECT id FROM stores WHERE id = ?', [req.params.id]);
    if (!exists[0]) throw new HttpError(404, 'Store not found');

    await db.execute(
      `INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating)`,
      [req.user.id, req.params.id, rating]
    );
    const [rows] = await db.execute(`${SELECT_STORE} WHERE s.id = ? GROUP BY s.id`, [req.user.id, req.params.id]);
    res.json(rows[0]);
  })
);

module.exports = router;
