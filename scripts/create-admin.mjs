// Creates an admin account in MongoDB (admins have no signup page).
//
// Usage:
//   npm run create-admin                 -> asks for username and password
//   npm run create-admin -- <username>   -> asks only for the password
//
// Reads MONGODB_URI from .env.local (passed in by the npm script).

import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set. Add it to .env.local");
  process.exit(1);
}

const rl = readline.createInterface({ input, output });

const username = (process.argv[2] ?? (await rl.question("Admin username: "))).trim();
const password = await rl.question("Admin password (min 6 characters): ");
rl.close();

// Same rules as the app (src/lib/validation.ts)
if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
  console.error("Username must be 3-20 characters: letters, numbers and _ only.");
  process.exit(1);
}
if (password.length < 6) {
  console.error("Password must be at least 6 characters.");
  process.exit(1);
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const admins = mongoose.connection.db.collection("admins");

  // Usernames are how admins log in, so they must be unique (ignoring upper/lower case)
  const existing = await admins.findOne({ username }, { collation: { locale: "en", strength: 2 } });
  if (existing) {
    console.error(`The username "${existing.username}" is already taken. Admin usernames must be unique.`);
    process.exitCode = 1;
  } else {
    const now = new Date();
    await admins.insertOne({
      username,
      password: await bcrypt.hash(password, 10),
      createdAt: now,
      updatedAt: now,
    });
    console.log(`Admin "${username}" created. Log in at http://localhost:3000/admin/login`);
  }
} catch (error) {
  console.error("Could not create admin:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
