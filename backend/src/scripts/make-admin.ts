/**
 * Gives an existing account admin rights (registering always creates a normal user).
 *
 *   npm run make-admin -- someone@example.com            (local, uses MONGO_URI from .env)
 *   node dist/scripts/make-admin.js someone@example.com  (after npm run build)
 *
 * Add --revoke to turn an admin back into a normal user.
 */
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { UserModel } from "../modules/users/user.model.js";

async function main() {
  const args = process.argv.slice(2);
  const revoke = args.includes("--revoke");
  const email = args.find((a) => !a.startsWith("--"))?.trim().toLowerCase();

  if (!email) {
    console.error("Usage: npm run make-admin -- <email> [--revoke]");
    process.exit(1);
  }

  await mongoose.connect(env.mongoUri());
  try {
    const role = revoke ? "user" : "admin";
    const user = await UserModel.findOneAndUpdate({ email }, { role }, { returnDocument: "after" });
    if (!user) {
      console.error(`No account with the email ${email}. Register it first, then run this again.`);
      process.exitCode = 1;
      return;
    }
    console.log(`${user.firstName} ${user.lastName} <${user.email}> is now: ${user.role}`);
    if (user.status !== "active") {
      console.log(`Note: this account is ${user.status}, so it still can't log in.`);
    }
    console.log("They need to log out and log in again for the dashboard to pick it up.");
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
