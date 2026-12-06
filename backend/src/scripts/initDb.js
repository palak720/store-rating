// Creates the database and tables from schema.sql
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
  });
  const sql = fs.readFileSync(path.join(__dirname, '../../schema.sql'), 'utf8')
    .replace(/store_ratings/g, process.env.DB_NAME || 'store_ratings');
  await conn.query(sql);
  console.log('Database and tables are ready.');
  await conn.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
