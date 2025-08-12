const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  password: "root",
  host: "localhost",
  port: 5432,
  database: "order_management",
});

pool.on("connect", () => {
  console.log("Connected to PostgreSQL");
});

module.exports = {pool};