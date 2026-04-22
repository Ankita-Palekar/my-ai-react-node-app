const mysql = require('mysql2/promise');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../../../../.env') });

const pool = mysql.createPool({
  host: process.env.MYSQDB_HOST,
  port: parseInt(process.env.DB_PORT || '3306'),
  database: process.env.DB_DATABASE,
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;
