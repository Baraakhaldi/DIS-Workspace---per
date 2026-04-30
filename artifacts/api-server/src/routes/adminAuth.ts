import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

export type AdminRole = "super_admin" | "admin" | "evaluator";

export interface AdminSession {
  userId: number;
  email: string;
  firstName: string;
  role: AdminRole;
}

declare global {
  namespace Express {
    interface Request {
      adminUser?: AdminSession;
    }
  }
}

const sessions = new Map<string, AdminSession>();

function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

const ALLOWED_ROLES: AdminRole[] = ["super_admin", "admin", "evaluator"];

export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers["x-admin-token"];
  if (typeof token !== "string") {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const session = sessions.get(token);
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.adminUser = session;
  next();
}

export function requireRole(...roles: AdminRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers["x-admin-token"];
    if (typeof token !== "string") {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const session = sessions.get(token);
    if (!session) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    if (!roles.includes(session.role)) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    req.adminUser = session;
    next();
  };
}

export function lookupAdminSession(token: unknown): AdminSession | undefined {
  if (typeof token !== "string") return undefined;
  return sessions.get(token);
}

router.post("/admin/auth", async (req, res) => {
  const { username, password } = (req.body ?? {}) as Record<string, unknown>;
  if (typeof username !== "string" || typeof password !== "string") {
    res.status(400).json({ error: "username and password required" });
    return;
  }

  try {
    const rows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, username.trim()))
      .limit(1);

    const user = rows[0];

    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    if (!user.password) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const role = user.role as AdminRole | null;
    if (!role || !ALLOWED_ROLES.includes(role)) {
      res.status(403).json({ error: "Access denied: insufficient role" });
      return;
    }

    const token = generateToken();
    const session: AdminSession = {
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      role,
    };
    sessions.set(token, session);

    res.json({ token, role, firstName: user.firstName, userId: user.id });
  } catch (e) {
    console.error("[admin auth POST]", e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/auth", (req, res) => {
  const token = req.headers["x-admin-token"];
  if (typeof token === "string") {
    sessions.delete(token);
  }
  res.json({ ok: true });
});

export default router;
