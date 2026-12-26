import { db, pool, usersTable } from "./index";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

/**
 * Creates the first admin from environment variables. Runs before every API
 * build, so it must never touch an account that already exists.
 *
 *   ADMIN_EMAIL, ADMIN_PASSWORD      required to create the account
 *   ADMIN_FIRST_NAME, ADMIN_LAST_NAME  optional
 *   ADMIN_RESET_PASSWORD=true        set once to replace the password of an
 *                                    existing admin, then remove it
 */
const MIN_PASSWORD_LENGTH = 12;

async function ensureAdmin(): Promise<void> {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.log("[db] ADMIN_EMAIL / ADMIN_PASSWORD not set: admin accounts left as they are.");
    return;
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`ADMIN_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }

  const [existing] = await db
    .select({ id: usersTable.id, role: usersTable.role })
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);

  if (!existing) {
    await db.insert(usersTable).values({
      email,
      firstName: process.env.ADMIN_FIRST_NAME ?? "Admin",
      lastName: process.env.ADMIN_LAST_NAME ?? "",
      phone: "",
      password: await bcrypt.hash(password, 12),
      role: "admin",
    });
    console.log("[db] Admin account created.");
    return;
  }

  if (process.env.ADMIN_RESET_PASSWORD === "true") {
    if (existing.role !== "admin") throw new Error("ADMIN_EMAIL belongs to an account that is not an admin.");
    await db
      .update(usersTable)
      .set({ password: await bcrypt.hash(password, 12) })
      .where(eq(usersTable.id, existing.id));
    console.log("[db] Admin password replaced. Remove ADMIN_RESET_PASSWORD now.");
    return;
  }

  console.log("[db] Admin account already exists: left as it is.");
}

ensureAdmin()
  .then(() => pool.end())
  .catch((e) => {
    console.error("[db] ensure-admins failed:", e);
    process.exit(1);
  });
