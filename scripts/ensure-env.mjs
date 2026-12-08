import { existsSync, writeFileSync } from "node:fs";

if (!existsSync(".env")) {
  writeFileSync(".env", 'DATABASE_URL="file:./dev.db"\n', "utf8");
  console.log("Created .env with the local SQLite database URL.");
}
