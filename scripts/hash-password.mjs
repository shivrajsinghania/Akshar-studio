#!/usr/bin/env node
/**
 * Generate ADMIN_PASSWORD_HASH for Vercel Environment Variables.
 * Usage:
 *   node scripts/hash-password.mjs "your-strong-password-here"
 *   or run without args to enter interactively.
 */
import crypto from "node:crypto";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const N = 16384;
const r = 8;
const p = 1;
const KEYLEN = 64;

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, KEYLEN, { N, r, p });
  return `scrypt$${N}$${salt.toString("hex")}$${derived.toString("hex")}`;
}

async function main() {
  let password = process.argv[2] || "";

  if (!password) {
    const rl = readline.createInterface({ input, output });
    try {
      password = await rl.question("Enter owner admin password (min 10 characters): ");
    } finally {
      rl.close();
    }
  }

  if (password.length < 10) {
    console.error("Error: Password must be at least 10 characters long.");
    process.exit(1);
  }

  const hash = hashPassword(password);
  const sampleSecret = crypto.randomBytes(32).toString("hex");

  console.log("\nAdd these to Vercel > Project > Settings > Environment Variables:\n");
  console.log(`ADMIN_PASSWORD_HASH=${hash}`);
  console.log(`\n(If you also need a fresh session secret, you can use:)`);
  console.log(`ADMIN_SESSION_SECRET=${sampleSecret}\n`);
}

main();
