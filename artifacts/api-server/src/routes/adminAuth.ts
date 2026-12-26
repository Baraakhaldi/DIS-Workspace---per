import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { ADMIN_FILE_COOKIE, SessionStore, clearFileCookie, setFileCookie } from "../lib/sessions";
import { clearLoginFailures, isLoginBlocked, recordLoginFailure } from "../lib/loginLimit";

const router: IRouter = Router();

export type AdminRole = "admin";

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

const sessions = new SessionStore<AdminSession>(12 * 60 * 60 * 1000);

const ALLOWED_ROLES: AdminRole[] = ["admin"];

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
  return sessions.get(token);
}

router.post("/admin/auth", async (req, res) => {
  const { username, password } = (req.body ?? {}) as Record<string, unknown>;
  if (typeof username !== "string" || typeof password !== "string") {
    res.status(400).json({ error: "username and password required" });
    return;
  }
  if (isLoginBlocked(req, res, username)) return;

  try {
    const rows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, username.trim()))
      .limit(1);

    const user = rows[0];

    if (!user) {
      recordLoginFailure(req, username);
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    if (!user.password) {
      recordLoginFailure(req, username);
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      recordLoginFailure(req, username);
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const role = user.role as AdminRole | null;
    if (!role || !ALLOWED_ROLES.includes(role)) {
      res.status(403).json({ error: "Access denied: insufficient role" });
      return;
    }

    clearLoginFailures(req, username);
    const session: AdminSession = {
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      role,
    };
    const token = sessions.create(session);
    setFileCookie(req, res, ADMIN_FILE_COOKIE, token, sessions.ttlMs);

    res.json({ token, role, firstName: user.firstName, userId: user.id });
  } catch (e) {
    console.error("[admin auth POST]", e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/auth", (req, res) => {
  sessions.delete(req.headers["x-admin-token"]);
  clearFileCookie(req, res, ADMIN_FILE_COOKIE);
  res.json({ ok: true });
});

export default router;
