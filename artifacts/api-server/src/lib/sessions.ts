import crypto from "crypto";
import type { CookieOptions, Request, Response } from "express";

/**
 * In-memory login sessions with an expiry. Sessions are lost when the server
 * restarts, and are not shared between several running copies of the server.
 */
export class SessionStore<T> {
  private readonly sessions = new Map<string, { data: T; expiresAt: number }>();

  constructor(readonly ttlMs: number) {}

  create(data: T): string {
    this.removeExpired();
    const token = crypto.randomBytes(32).toString("hex");
    this.sessions.set(token, { data, expiresAt: Date.now() + this.ttlMs });
    return token;
  }

  get(token: unknown): T | undefined {
    if (typeof token !== "string" || !token) return undefined;
    const entry = this.sessions.get(token);
    if (!entry) return undefined;
    if (entry.expiresAt <= Date.now()) {
      this.sessions.delete(token);
      return undefined;
    }
    return entry.data;
  }

  delete(token: unknown): void {
    if (typeof token === "string") this.sessions.delete(token);
  }

  private removeExpired(): void {
    const now = Date.now();
    for (const [token, entry] of this.sessions) {
      if (entry.expiresAt <= now) this.sessions.delete(token);
    }
  }
}

/**
 * Links, images and iframes can't send the x-user-token / x-admin-token
 * headers, so login also sets a cookie. It is only sent to, and only read by,
 * the file routes. No other route accepts it.
 */
export const USER_FILE_COOKIE = "dis_user_files";
export const ADMIN_FILE_COOKIE = "dis_admin_files";

function fileCookieOptions(req: Request): CookieOptions {
  return { httpOnly: true, sameSite: "lax", secure: req.secure, path: "/api/storage" };
}

export function setFileCookie(req: Request, res: Response, name: string, token: string, ttlMs: number): void {
  res.cookie(name, token, { ...fileCookieOptions(req), maxAge: ttlMs });
}

export function clearFileCookie(req: Request, res: Response, name: string): void {
  res.clearCookie(name, fileCookieOptions(req));
}
