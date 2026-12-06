const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler, HttpError, buildOrderBy, like } = require('../utils/helpers');
const { createUserSchema, createStoreSchema } = require('../utils/validators');

router.use(authenticate, authorize('ADMIN'));

router.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    const [[row]] = await db.query(
      `SELECT (SELECT COUNT(*) FROM users)   AS totalUsers,
              (SELECT COUNT(*) FROM stores)  AS totalStores,
              (SELECT COUNT(*) FROM ratings) AS totalRatings`
    );
    res.json(row);
  })
);

router.post(
  '/users',
  asyncHandler(async (req, res) => {
    const d = createUserSchema.parse(req.body);
    const hash = await bcrypt.hash(d.password, 10);
    const [r] = await db.execute(
      'INSERT INTO users (name, email, password_hash, address, role) VALUES (?, ?, ?, ?, ?)',
      [d.name, d.email, hash, d.address, d.role]
    );
    res.status(201).json({ id: r.insertId, name: d.name, email: d.email, address: d.address, role: d.role });
  })
);

// Lists users (normal, admin, owner) with filters + sorting.
router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const { name, email, address, role } = req.query;
    const where = [];
    const params = [];
    if (name) { where.push('u.name LIKE ?'); params.push(like(name)); }
    if (email) { where.push('u.email LIKE ?'); params.push(like(email)); }
    if (address) { where.push('u.address LIKE ?'); params.push(like(address)); }
    if (['ADMIN', 'USER', 'OWNER'].includes(role)) { where.push('u.role = ?'); params.push(role); }

    const orderBy = buildOrderBy(
      req.query,
      { name: 'u.name', email: 'u.email', address: 'u.address', role: 'u.role' },
      'name'
    );
    const [rows] = await db.execute(
      `SELECT u.id, u.name, u.email, u.address, u.role FROM users u
       ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ${orderBy}`,
      params
    );
    res.json(rows);
  })
);

// User details; store owners also get their store's average rating.
router.get(
  '/users/:id',
  asyncHandler(async (req, res) => {
    const [rows] = await db.execute('SELECT id, name, email, address, role FROM users WHERE id = ?', [req.params.id]);
    const user = rows[0];
    if (!user) throw new HttpError(404, 'User not found');
    if (user.role === 'OWNER') {
      const [[s]] = await db.execute(
        `SELECT s.name AS storeName, ROUND(AVG(r.rating), 1) AS rating, COUNT(r.id) AS ratingCount
         FROM stores s LEFT JOIN ratings r ON r.store_id = s.id WHERE s.owner_id = ? GROUP BY s.id`,
        [user.id]
      );
      user.store = s || null;
      user.rating = s ? s.rating : null;
    }
    res.json(user);
  })
);

router.post(
  '/stores',
  asyncHandler(async (req, res) => {
    const d = createStoreSchema.parse(req.body);
    if (d.ownerId) {
      const [o] = await db.execute('SELECT role FROM users WHERE id = ?', [d.ownerId]);
      if (!o[0] || o[0].role !== 'OWNER') throw new HttpError(400, 'Selected user is not a Store Owner');
    }
    const [r] = await db.execute('INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)', [
      d.name, d.email, d.address, d.ownerId || null,
    ]);
    res.status(201).json({ id: r.insertId, name: d.name, email: d.email, address: d.address });
  })
);

router.get(
  '/stores',
  asyncHandler(async (req, res) => {
    const { name, email, address } = req.query;
    const where = [];
    const params = [];
    if (name) { where.push('s.name LIKE ?'); params.push(like(name)); }
    if (email) { where.push('s.email LIKE ?'); params.push(like(email)); }
    if (address) { where.push('s.address LIKE ?'); params.push(like(address)); }

    const orderBy = buildOrderBy(
      req.query,
      { name: 's.name', email: 's.email', address: 's.address', rating: 'rating' },
      'name'
    );
    const [rows] = await db.execute(
      `SELECT s.id, s.name, s.email, s.address, ROUND(AVG(r.rating), 1) AS rating
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
       ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
       GROUP BY s.id ${orderBy}`,
      params
    );
    res.json(rows);
  })
);

module.exports = router;
