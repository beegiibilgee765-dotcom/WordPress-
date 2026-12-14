const mysql = require("mysql2/promise");
const fs = require("fs");
require("dotenv").config();

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  console.log("✅ MySQL connected");

  const [tables] = await connection.query(`
    SHOW TABLES LIKE '%posts'
  `);

  let allPosts = [];

  for (const row of tables) {
    const tableName = Object.values(row)[0];

    console.log(`📖 Reading ${tableName}`);

    const [posts] = await connection.query(`
      SELECT
        ID,
        post_title,
        post_content,
        post_date,
        post_name,
        '${tableName}' as source_table
      FROM ${tableName}
      WHERE post_status='publish'
      AND post_type='post'
    `);

    allPosts.push(...posts);
  }

  fs.mkdirSync("data", { recursive: true });

  fs.writeFileSync(
    "./data/posts.json",
    JSON.stringify(allPosts, null, 2),
    "utf8"
  );

  console.log(`✅ Export completed.`);
  console.log(`📄 Total posts: ${allPosts.length}`);

  await connection.end();
}

main().catch(console.error);