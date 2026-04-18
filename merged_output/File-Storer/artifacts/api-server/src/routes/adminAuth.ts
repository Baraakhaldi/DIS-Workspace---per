import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import crypto from "crypto";

const router: IRouter = Router();

const ADMIN_USERNAME = "Baraa";
const ADMIN_PASSWORD = "Abokhloud1122@#";

const validTokens = new Set<string>();

export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers["x-admin-token"];
  if (typeof token !== "string" || !validTokens.has(token)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

router.post("/admin/auth", (req, res) => {
  const { username, password } = req.body ?? {};
  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = crypto.randomUUID();
    validTokens.add(token);
    res.json({ token });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

router.delete("/admin/auth", (req, res) => {
  const token = req.headers["x-admin-token"];
  if (typeof token === "string") validTokens.delete(token);
  res.json({ ok: true });
});

export default router;
