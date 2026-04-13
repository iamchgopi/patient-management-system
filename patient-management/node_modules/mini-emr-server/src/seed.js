import dotenv from "dotenv";
import { connectDatabase } from "./config/db.js";
import { seedDatabase } from "./services/seedService.js";

dotenv.config();

async function run() {
  await connectDatabase(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mini-emr");
  await seedDatabase({ force: true });
  console.log("Database seeded.");
}

run().catch((error) => {
  console.error("Seed failed", error);
  process.exit(1);
});
