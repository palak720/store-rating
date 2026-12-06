// Creates the first System Administrator from SEED_ADMIN_* values in .env
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { createUserSchema } = require('../utils/validators');

(async () => {
  const data = createUserSchema.parse({
    name: process.env.SEED_ADMIN_NAME,
    email: process.env.SEED_ADMIN_EMAIL,
    password: process.env.SEED_ADMIN_PASSWORD,
    address: process.env.SEED_ADMIN_ADDRESS,
    role: 'ADMIN',
  });
  await db.execute(
    `INSERT INTO users (name, email, password_hash, address, role) VALUES (?, ?, ?, ?, 'ADMIN')
     ON DUPLICATE KEY UPDATE role = 'ADMIN'`,
    [data.name, data.email, await bcrypt.hash(data.password, 10), data.address]
  );
  console.log(`Admin ready: ${data.email}`);
  await db.end();
})().catch((e) => { console.error(e.errors || e.message); process.exit(1); });
