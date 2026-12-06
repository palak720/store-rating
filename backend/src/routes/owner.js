const router = require('express').Router();
const db = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler, buildOrderBy } = require('../utils/helpers');

router.use(authenticate, authorize('OWNER'));

router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const [stores] = await db.execute(
      `SELECT s.id, s.name, s.address, ROUND(AVG(r.rating), 1) AS averageRating, COUNT(r.id) AS ratingCount
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id WHERE s.owner_id = ? GROUP BY s.id`,
      [req.user.id]
    );
    const store = stores[0];
    if (!store) return res.json({ store: null, raters: [] });

    const orderBy = buildOrderBy(
      req.query,
      { name: 'u.name', email: 'u.email', rating: 'r.rating', date: 'r.updated_at' },
      'date'
    );
    const [raters] = await db.execute(
      `SELECT u.id, u.name, u.email, u.address, r.rating, r.updated_at AS ratedAt
       FROM ratings r JOIN users u ON u.id = r.user_id WHERE r.store_id = ? ${orderBy}`,
      [store.id]
    );
    res.json({ store, raters });
  })
);

module.exports = router;
