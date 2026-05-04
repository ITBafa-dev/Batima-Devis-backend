require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

async function main() {
  const { DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT = 3306 } = process.env;

  const conn = await mysql.createConnection({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    port: Number(DB_PORT),
    multipleStatements: true,
  });

  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await conn.query(`USE \`${DB_NAME}\`;`);

  const schemaSql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  await conn.query(schemaSql);

  await conn.end();
  console.log("✅ DB + tables créées.");
}

main().catch((e) => {
  console.error("❌ init-db error:", e);
  process.exit(1);
});
