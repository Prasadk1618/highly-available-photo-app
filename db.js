const mysql = require('mysql2/promise');
async function createPool(cfg){
  return mysql.createPool({
    host: cfg.DB_HOST,
    user: cfg.DB_USER,
    password: cfg.DB_PASS,
    database: cfg.DB_NAME,
    waitForConnections: true,
    connectionLimit: 5,
  });
}
module.exports = { createPool };
