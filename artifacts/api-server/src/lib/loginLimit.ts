import type { Request, Response } from "express";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 10;

const failures = new Map<string, { count: number; resetAt: number }>();

function keyFor(req: Request, email: string): string {
  return `${req.ip ?? "unknown"}|${email.trim().toLowerCase()}`;
}

/** Answers 429 and returns true when this address has failed too often for this email. */
export function isLoginBlocked(req: Request, res: Response, email: string): boolean {
  const entry = failures.get(keyFor(req, email));
  if (!entry || entry.resetAt <= Date.now() || entry.count < MAX_FAILURES) return false;
  res.setHeader("Retry-After", String(Math.ceil((entry.resetAt - Date.now()) / 1000)));
  res.status(429).json({ error: "too_many_attempts" });
  return true;
}

export function recordLoginFailure(req: Request, email: string): void {
  const now = Date.now();
  for (const [key, entry] of failures) {
    if (entry.resetAt <= now) failures.delete(key);
  }
  const key = keyFor(req, email);
  const entry = failures.get(key);
  if (entry) entry.count += 1;
  else failures.set(key, { count: 1, resetAt: now + WINDOW_MS });
}

export function clearLoginFailures(req: Request, email: string): void {
  failures.delete(keyFor(req, email));
}
