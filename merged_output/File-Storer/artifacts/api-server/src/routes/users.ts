import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { requireAdminAuth } from "./adminAuth";

const router: IRouter = Router();

function userRow(r: typeof usersTable.$inferSelect) {
  return {
    id: r.id,
    firstName: r.firstName,
    lastName: r.lastName,
    email: r.email,
    phone: r.phone,
    position: r.position ?? null,
    password: r.password ?? null,
    createdAt: r.createdAt.toISOString(),
  };
}

router.post("/users", async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object") {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const { firstName, lastName, email, phone } = body as Record<string, unknown>;
  if (typeof email !== "string" || !email.includes("@")) {
    res.status(400).json({ error: "Valid email is required" });
    return;
  }
  try {
    const [inserted] = await db
      .insert(usersTable)
      .values({
        firstName: typeof firstName === "string" ? firstName : "",
        lastName: typeof lastName === "string" ? lastName : "",
        email,
        phone: typeof phone === "string" ? phone : "",
      })
      .returning();
    res.status(201).json(userRow(inserted));
  } catch {
    res.status(500).json({ error: "Failed to create user" });
  }
});

router.get("/users/by-email", async (req, res) => {
  const email = req.query.email;
  if (typeof email !== "string" || !email.includes("@")) {
    res.status(400).json({ error: "Valid email query param required" });
    return;
  }
  try {
    const rows = await db.select().from(usersTable).where(eq(usersTable.email, email));
    if (rows.length === 0) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json(userRow(rows[0]));
  } catch {
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

router.get("/admin/users", requireAdminAuth, async (_req, res) => {
  try {
    const rows = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
    res.json(rows.map(userRow));
  } catch {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

router.patch("/admin/users/:id", requireAdminAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const updates: Partial<typeof usersTable.$inferInsert> = {};

  if ("firstName" in body && typeof body.firstName === "string") updates.firstName = body.firstName;
  if ("lastName"  in body && typeof body.lastName  === "string") updates.lastName  = body.lastName;
  if ("email"     in body && typeof body.email     === "string") updates.email     = body.email;
  if ("phone"     in body && typeof body.phone     === "string") updates.phone     = body.phone;
  if ("position"  in body) updates.position = (typeof body.position === "string" ? body.position : null) ?? undefined;
  if ("password"  in body) updates.password = (typeof body.password === "string" && body.password ? body.password : null) ?? undefined;

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: "No valid fields to update" });
    return;
  }
  try {
    const [updated] = await db
      .update(usersTable)
      .set(updates)
      .where(eq(usersTable.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json(userRow(updated));
  } catch {
    res.status(500).json({ error: "Failed to update user" });
  }
});

export default router;
