const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { asyncHandler, HttpError } = require('../utils/helpers');
const { signupSchema, loginSchema, passwordSchema } = require('../utils/validators');

const sign = (u) =>
  jwt.sign({ id: u.id, role: u.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, address: u.address, role: u.role });

// Public signup always creates a Normal User.
router.post(
  '/signup',
  asyncHandler(async (req, res) => {
    const data = signupSchema.parse(req.body);
    const hash = await bcrypt.hash(data.password, 10);
    const [result] = await db.execute(
      "INSERT INTO users (name, email, password_hash, address, role) VALUES (?, ?, ?, ?, 'USER')",
      [data.name, data.email, hash, data.address]
    );
    const user = { id: result.insertId, ...data, role: 'USER' };
    res.status(201).json({ token: sign(user), user: publicUser(user) });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      throw new HttpError(401, 'Incorrect email or password');
    }
    res.json({ token: sign(user), user: publicUser(user) });
  })
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const [rows] = await db.execute('SELECT id, name, email, address, role FROM users WHERE id = ?', [req.user.id]);
    if (!rows[0]) throw new HttpError(401, 'Account no longer exists');
    res.json({ user: rows[0] });
  })
);

router.put(
  '/password',
  authenticate,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = passwordSchema.parse(req.body);
    const [rows] = await db.execute('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    if (!rows[0] || !(await bcrypt.compare(currentPassword, rows[0].password_hash))) {
      throw new HttpError(400, 'Current password is incorrect');
    }
    await db.execute('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(newPassword, 10), req.user.id]);
    res.json({ message: 'Password updated' });
  })
);

module.exports = router;
