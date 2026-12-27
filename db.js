// db.js
const mysql = require('mysql2/promise');
require('dotenv').config({ quiet: true });

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Cloud MySQL (Aiven, TiDB) requires TLS; DB_CA_CERT holds the provider's CA (PEM)
  ssl: process.env.DB_SSL === 'true'
    ? (process.env.DB_CA_CERT
        ? { ca: process.env.DB_CA_CERT.replace(/\\n/g, '\n') }
        : { rejectUnauthorized: false })
    : undefined,
  dateStrings: true,
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  connectTimeout: 10000,
  // Cloud databases close idle connections. Keep sockets alive and release
  // idle ones after 30 s so a stale connection is rarely handed out.
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  maxIdle: 0,
  idleTimeout: 30000
});

// Errors that mean the connection itself was dropped, not that the query was wrong
const CONNECTION_ERRORS = new Set([
  'PROTOCOL_CONNECTION_LOST',
  'ECONNRESET',
  'EPIPE',
  'ETIMEDOUT',
  'ECONNREFUSED',
  'PROTOCOL_SEQUENCE_TIMEOUT'
]);
const isConnectionError = err => Boolean(err && (CONNECTION_ERRORS.has(err.code) || err.fatal));

// A serverless function can be frozen for minutes between requests; when it
// wakes, a pooled connection may already be closed by the database. Retry
// such a query once on a fresh connection.
const rawQuery = pool.query.bind(pool);
pool.query = async (...args) => {
  try {
    return await rawQuery(...args);
  } catch (err) {
    if (!isConnectionError(err)) throw err;
    console.warn(`Database connection dropped (${err.code}); retrying once`);
    return rawQuery(...args);
  }
};

pool.isConnectionError = isConnectionError;
module.exports = pool;
