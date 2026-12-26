import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { db, usersTable } from "@workspace/db";
import { desc, eq, ilike, or } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { requireAdminAuth, requireRole, lookupAdminSession } from "./adminAuth";
import { USER_FILE_COOKIE, SessionStore, clearFileCookie, setFileCookie } from "../lib/sessions";
import { clearLoginFailures, isLoginBlocked, recordLoginFailure } from "../lib/loginLimit";

const router: IRouter = Router();

const ALLOWED_ROLES = new Set(["admin", "user"]);

interface UserSession {
  userId: number;
  email: string;
}

const userSessions = new SessionStore<UserSession>(7 * 24 * 60 * 60 * 1000);

export function lookupUserSession(token: unknown): { userId: number; email: string } | undefined {
  return userSessions.get(token);
}

export function requireUserAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers["x-user-token"];
  if (typeof token !== "string") {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const session = userSessions.get(token);
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  (req as Request & { userSession?: UserSession }).userSession = session;
  next();
}

router.post("/auth/user", async (req, res) => {
  const { email, password } = (req.body ?? {}) as Record<string, unknown>;
  if (typeof email !== "string" || typeof password !== "string") {
    res.status(400).json({ error: "email and password required" });
    return;
  }
  if (isLoginBlocked(req, res, email)) return;
  try {
    const rows = await db.select().from(usersTable).where(eq(usersTable.email, email.trim())).limit(1);
    const user = rows[0];
    if (!user) {
      recordLoginFailure(req, email);
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    if (!user.password) {
      recordLoginFailure(req, email);
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      recordLoginFailure(req, email);
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    clearLoginFailures(req, email);
    const token = userSessions.create({ userId: user.id, email: user.email });
    setFileCookie(req, res, USER_FILE_COOKIE, token, userSessions.ttlMs);
    res.json({
      token,
      id: user.id,
      name: `${user.firstName} ${user.lastName}`.trim(),
      email: user.email,
      position: user.position ?? null,
      firstName: user.firstName ?? null,
      lastName: user.lastName ?? null,
      firstNameEn: user.firstNameEn ?? null,
      lastNameEn: user.lastNameEn ?? null,
      avatarUrl: user.avatarUrl ?? null,
    });
  } catch (e) {
    console.error("[auth/user POST]", e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/auth/user", async (req, res) => {
  const token = req.headers["x-user-token"];
  if (typeof token !== "string" || !token) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const sessionEntry = userSessions.get(token);
  if (!sessionEntry) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  try {
    const rows = await db.select().from(usersTable).where(eq(usersTable.id, sessionEntry.userId)).limit(1);
    const user = rows[0];
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json({
      id: user.id,
      name: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
      email: user.email,
      position: user.position ?? null,
      firstName: user.firstName ?? null,
      lastName: user.lastName ?? null,
      firstNameEn: user.firstNameEn ?? null,
      lastNameEn: user.lastNameEn ?? null,
      avatarUrl: user.avatarUrl ?? null,
    });
  } catch (e) {
    req.log.error({ err: e }, "[auth/user GET]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/auth/user", (req, res) => {
  userSessions.delete(req.headers["x-user-token"]);
  clearFileCookie(req, res, USER_FILE_COOKIE);
  res.json({ ok: true });
});

function userRow(r: typeof usersTable.$inferSelect) {
  return {
    id: r.id,
    firstName: r.firstName,
    lastName: r.lastName,
    firstNameEn: r.firstNameEn,
    lastNameEn: r.lastNameEn,
    email: r.email,
    phone: r.phone,
    position: r.position ?? null,
    role: r.role ?? null,
    gender: r.gender ?? null,
    avatarUrl: r.avatarUrl ?? null,
    studentId: r.studentId ?? null,
    graduationYear: r.graduationYear ?? null,
    major: r.major ?? null,
    hoursTerm261: r.hoursTerm261 ?? null,
    hoursTerm262: r.hoursTerm262 ?? null,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/users/check-email", async (req, res) => {
  const email = req.query.email;
  if (typeof email !== "string" || !email.includes("@")) {
    res.status(400).json({ error: "Valid email query param required" });
    return;
  }
  try {
    const rows = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email));
    res.json({ exists: rows.length > 0 });
  } catch {
    res.status(500).json({ error: "Failed to check email" });
  }
});

router.get("/users/check-phone", async (req, res) => {
  const phone = req.query.phone;
  if (typeof phone !== "string" || !phone.trim()) {
    res.status(400).json({ error: "phone query param required" });
    return;
  }
  try {
    const rows = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.phone, phone));
    res.json({ exists: rows.length > 0 });
  } catch {
    res.status(500).json({ error: "Failed to check phone" });
  }
});

router.get("/users/check-student-id", async (req, res) => {
  const studentId = req.query.studentId;
  if (typeof studentId !== "string" || !studentId.trim()) {
    res.status(400).json({ error: "studentId query param required" });
    return;
  }
  try {
    const rows = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.studentId, studentId));
    res.json({ exists: rows.length > 0 });
  } catch {
    res.status(500).json({ error: "Failed to check studentId" });
  }
});

router.post("/users", async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object") {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const {
    firstName, lastName, firstNameEn, lastNameEn, email, phone,
    gender, avatarUrl, studentId,
    graduationYear, major, hoursTerm261, hoursTerm262,
    password,
  } = body as Record<string, unknown>;

  if (typeof email !== "string" || !email.includes("@")) {
    res.status(400).json({ error: "Valid email is required" });
    return;
  }

  if (!email.toLowerCase().endsWith("@kfupm.edu.sa")) {
    res.status(400).json({ error: "يجب أن يكون البريد الإلكتروني من نطاق @kfupm.edu.sa", field: "email" });
    return;
  }

  const AR_RE = /^[\u0600-\u06FF\s]+$/;
  const EN_RE = /^[A-Za-z\s]+$/;

  if (typeof firstName === "string" && firstName.trim() && !AR_RE.test(firstName.trim())) {
    res.status(400).json({ error: "firstName must contain Arabic characters only", field: "firstName" });
    return;
  }
  if (typeof lastName === "string" && lastName.trim() && !AR_RE.test(lastName.trim())) {
    res.status(400).json({ error: "lastName must contain Arabic characters only", field: "lastName" });
    return;
  }
  if (typeof firstNameEn !== "string" || !firstNameEn.trim() || !EN_RE.test(firstNameEn.trim())) {
    res.status(400).json({ error: "firstNameEn must be non-empty and contain Latin characters only", field: "firstNameEn" });
    return;
  }
  if (typeof lastNameEn !== "string" || !lastNameEn.trim() || !EN_RE.test(lastNameEn.trim())) {
    res.status(400).json({ error: "lastNameEn must be non-empty and contain Latin characters only", field: "lastNameEn" });
    return;
  }

  try {
    const emailCheck = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email));
    if (emailCheck.length > 0) {
      res.status(409).json({ error: "email_exists", field: "email" });
      return;
    }

    if (typeof phone === "string" && phone.trim()) {
      const phoneCheck = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.phone, phone));
      if (phoneCheck.length > 0) {
        res.status(409).json({ error: "phone_exists", field: "phone" });
        return;
      }
    }

    if (typeof studentId === "string" && studentId.trim()) {
      const sidCheck = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.studentId, studentId));
      if (sidCheck.length > 0) {
        res.status(409).json({ error: "student_id_exists", field: "studentId" });
        return;
      }
    }
  } catch {
    res.status(500).json({ error: "Failed to validate user data" });
    return;
  }

  try {
    const hashedPassword = typeof password === "string" && password
      ? await bcrypt.hash(password, 10)
      : null;

    const [inserted] = await db
      .insert(usersTable)
      .values({
        firstName: typeof firstName === "string" ? firstName : "",
        lastName: typeof lastName === "string" ? lastName : "",
        firstNameEn: typeof firstNameEn === "string" ? firstNameEn : "",
        lastNameEn: typeof lastNameEn === "string" ? lastNameEn : "",
        email,
        phone: typeof phone === "string" ? phone : "",
        password: hashedPassword,
        role: "user",
        gender: typeof gender === "string" ? gender : null,
        avatarUrl: typeof avatarUrl === "string" ? avatarUrl : null,
        studentId: typeof studentId === "string" && studentId ? studentId : null,
        graduationYear: typeof graduationYear === "string" ? graduationYear : null,
        major: typeof major === "string" ? major : null,
        hoursTerm261: typeof hoursTerm261 === "string" ? hoursTerm261 : null,
        hoursTerm262: typeof hoursTerm262 === "string" ? hoursTerm262 : null,
      })
      .returning();
    res.status(201).json(userRow(inserted));
  } catch {
    res.status(500).json({ error: "Failed to create user" });
  }
});

router.get("/users/by-email/:email", async (req: Request, res: Response) => {
  const token = req.headers["x-user-token"];
  const session = lookupUserSession(token);
  if (!session) { res.status(401).json({ error: "Unauthorized" }); return; }

  const email = String(req.params["email"] || "").trim();
  if (!email.includes("@")) {
    res.status(400).json({ error: "Valid email required" });
    return;
  }
  try {
    const rows = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (rows.length === 0) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    const u = rows[0];
    res.json({ id: u.id, firstName: u.firstName, lastName: u.lastName, firstNameEn: u.firstNameEn, lastNameEn: u.lastNameEn, email: u.email });
  } catch {
    res.status(500).json({ error: "Failed to lookup user" });
  }
});

router.get("/users/by-email", requireAdminAuth, async (req, res) => {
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

router.get("/users/search", async (req: Request, res: Response) => {
  const userSession = lookupUserSession(req.headers["x-user-token"]);
  const adminSession = lookupAdminSession(req.headers["x-admin-token"]);
  if (!userSession && !adminSession) { res.status(401).json({ error: "Unauthorized" }); return; }

  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (q.length < 2) { res.json([]); return; }

  try {
    const pattern = `%${q}%`;
    const rows = await db.select({
      id: usersTable.id,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      firstNameEn: usersTable.firstNameEn,
      lastNameEn: usersTable.lastNameEn,
      email: usersTable.email,
    }).from(usersTable)
      .where(or(
        ilike(usersTable.email, pattern),
        ilike(usersTable.firstName, pattern),
        ilike(usersTable.lastName, pattern),
        ilike(usersTable.firstNameEn, pattern),
        ilike(usersTable.lastNameEn, pattern),
      ))
      .limit(8);
    res.json(rows);
  } catch {
    res.status(500).json({ error: "Search failed" });
  }
});

router.get("/users/lookup", async (req: Request & { userSession?: UserSession }, res) => {
  const token = req.headers["x-user-token"];
  const session = lookupUserSession(token);
  if (!session) { res.status(401).json({ error: "Unauthorized" }); return; }

  const email = req.query.email;
  if (typeof email !== "string" || !email.includes("@")) {
    res.status(400).json({ error: "Valid email query param required" });
    return;
  }
  try {
    const rows = await db.select({
      id: usersTable.id,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      firstNameEn: usersTable.firstNameEn,
      lastNameEn: usersTable.lastNameEn,
      email: usersTable.email,
    }).from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (rows.length === 0) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json(rows[0]);
  } catch {
    res.status(500).json({ error: "Failed to lookup user" });
  }
});

router.get("/admin/users", requireRole("admin"), async (_req, res) => {
  try {
    const rows = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
    res.json(rows.map(userRow));
  } catch {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

router.patch("/admin/users/:id", requireRole("admin"), async (req, res) => {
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
  if ("role"      in body) {
    const newRole = typeof body.role === "string" ? body.role : null;
    if (newRole !== null && !ALLOWED_ROLES.has(newRole)) {
      res.status(400).json({ error: `Invalid role. Must be one of: ${[...ALLOWED_ROLES].join(", ")}` });
      return;
    }
    updates.role = newRole ?? undefined;
  }
  if ("gender"    in body) updates.gender = (typeof body.gender === "string" ? body.gender : null) ?? undefined;
  if ("studentId" in body) updates.studentId = (typeof body.studentId === "string" ? body.studentId : null) ?? undefined;
  if ("graduationYear" in body) updates.graduationYear = (typeof body.graduationYear === "string" ? body.graduationYear : null) ?? undefined;
  if ("major"     in body) updates.major = (typeof body.major === "string" ? body.major : null) ?? undefined;
  if ("hoursTerm261" in body) updates.hoursTerm261 = (typeof body.hoursTerm261 === "string" ? body.hoursTerm261 : null) ?? undefined;
  if ("hoursTerm262" in body) updates.hoursTerm262 = (typeof body.hoursTerm262 === "string" ? body.hoursTerm262 : null) ?? undefined;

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

router.get("/users/:id", requireUserAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }
  const session = (req as Request & { userSession?: UserSession }).userSession!;
  if (session.userId !== id) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  try {
    const rows = await db.select().from(usersTable).where(eq(usersTable.id, id));
    if (rows.length === 0) { res.status(404).json({ error: "User not found" }); return; }
    res.json(userRow(rows[0]));
  } catch {
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

router.patch("/users/:id", requireUserAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }
  const session = (req as Request & { userSession?: UserSession }).userSession!;
  if (session.userId !== id) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const updates: Partial<typeof usersTable.$inferInsert> = {};

  const PATCH_AR_RE = /^[\u0600-\u06FF\s]+$/;
  const PATCH_EN_RE = /^[A-Za-z\s]+$/;

  if ("firstName" in body && typeof body.firstName === "string") {
    if (body.firstName.trim() && !PATCH_AR_RE.test(body.firstName.trim())) {
      res.status(400).json({ error: "firstName must contain Arabic characters only", field: "firstName" });
      return;
    }
    updates.firstName = body.firstName;
  }
  if ("lastName" in body && typeof body.lastName === "string") {
    if (body.lastName.trim() && !PATCH_AR_RE.test(body.lastName.trim())) {
      res.status(400).json({ error: "lastName must contain Arabic characters only", field: "lastName" });
      return;
    }
    updates.lastName = body.lastName;
  }
  if ("firstNameEn" in body && typeof body.firstNameEn === "string") {
    if (!body.firstNameEn.trim() || !PATCH_EN_RE.test(body.firstNameEn.trim())) {
      res.status(400).json({ error: "firstNameEn must contain Latin characters only", field: "firstNameEn" });
      return;
    }
    updates.firstNameEn = body.firstNameEn;
  }
  if ("lastNameEn" in body && typeof body.lastNameEn === "string") {
    if (!body.lastNameEn.trim() || !PATCH_EN_RE.test(body.lastNameEn.trim())) {
      res.status(400).json({ error: "lastNameEn must contain Latin characters only", field: "lastNameEn" });
      return;
    }
    updates.lastNameEn = body.lastNameEn;
  }
  if ("phone"          in body && typeof body.phone          === "string") updates.phone          = body.phone;
  if ("gender"         in body) updates.gender         = (typeof body.gender         === "string" ? body.gender         : null) ?? undefined;
  if ("studentId"      in body) updates.studentId      = (typeof body.studentId      === "string" ? body.studentId      : null) ?? undefined;
  if ("graduationYear" in body) updates.graduationYear = (typeof body.graduationYear === "string" ? body.graduationYear : null) ?? undefined;
  if ("major"          in body) updates.major          = (typeof body.major          === "string" ? body.major          : null) ?? undefined;
  if ("hoursTerm261"   in body) updates.hoursTerm261   = (typeof body.hoursTerm261   === "string" ? body.hoursTerm261   : null) ?? undefined;
  if ("hoursTerm262"   in body) updates.hoursTerm262   = (typeof body.hoursTerm262   === "string" ? body.hoursTerm262   : null) ?? undefined;
  if ("avatarUrl"      in body) updates.avatarUrl      = (typeof body.avatarUrl      === "string" ? body.avatarUrl      : null) ?? undefined;

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: "No valid fields to update" });
    return;
  }
  try {
    const [updated] = await db.update(usersTable).set(updates).where(eq(usersTable.id, id)).returning();
    if (!updated) { res.status(404).json({ error: "User not found" }); return; }
    res.json(userRow(updated));
  } catch {
    res.status(500).json({ error: "Failed to update user" });
  }
});

router.delete("/admin/users/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }
  try {
    const deleted = await db
      .delete(usersTable)
      .where(eq(usersTable.id, id))
      .returning({ id: usersTable.id });
    if (deleted.length === 0) { res.status(404).json({ error: "User not found" }); return; }
    res.json({ ok: true, id });
  } catch (e) {
    console.error("[users DELETE]", e);
    res.status(500).json({ error: "Failed to delete user" });
  }
});

export default router;
