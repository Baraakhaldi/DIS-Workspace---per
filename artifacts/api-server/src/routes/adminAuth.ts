import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import crypto from "crypto";

const router: IRouter = Router();

const ADMIN_USERNAME = "Baraa";
const ADMIN_PASSWORD = "Abokhloud1122@#";

const ADMIN_SECRET = process.env.SESSION_SECRET ?? "kfupm-admin-hmac-2024";

function generateToken(username: string): string {
  return crypto.createHmac("sha256", ADMIN_SECRET).update(`${username}:admin`).digest("hex");
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers["x-admin-token"];
  if (typeof token !== "string" || token !== generateToken(ADMIN_USERNAME)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

router.post("/admin/auth", (req, res) => {
  const { username, password } = req.body ?? {};
  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = generateToken(username);
    res.json({ token });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

router.delete("/admin/auth", (_req, res) => {
  res.json({ ok: true });
});

export default router;
