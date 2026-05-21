import { createApp } from "./app";
import { env } from "./config/env";
import { connectDb } from "./db/sequelize";

async function main() {
  await connectDb();
  console.log("Database connected");

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`API listening on http://localhost:${env.port}`);
  });
}

main().catch((err) => {
  console.error("Failed to start API:", err);
  process.exit(1);
});
