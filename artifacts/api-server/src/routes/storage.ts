import { Router, type IRouter, type Request, type Response } from "express";
import { Readable } from "stream";
import {
  RequestUploadUrlBody,
  RequestUploadUrlResponse,
} from "@workspace/api-zod";
import { ObjectStorageService, ObjectNotFoundError } from "../lib/objectStorage";
import { canUserReadFile, rememberUpload } from "../lib/fileAccess";
import { ADMIN_FILE_COOKIE, USER_FILE_COOKIE } from "../lib/sessions";
import { lookupAdminSession } from "./adminAuth";
import { lookupUserSession } from "./users";

const router: IRouter = Router();
const objectStorageService = new ObjectStorageService();

/** The signed-in uploader. userId is null for admins, who can open every file anyway. */
function getUploader(req: Request): { userId: number | null } | null {
  const user = lookupUserSession(req.headers["x-user-token"]);
  if (user) return { userId: user.userId };
  const admin = lookupAdminSession(req.headers["x-admin-token"]);
  return admin ? { userId: null } : null;
}

/** File types a browser may show in the page. Anything else is downloaded. */
const INLINE_TYPES = /^(application\/pdf|image\/(png|jpe?g|gif|webp|avif|bmp))\b/i;

const ALLOWED_AVATAR_TYPES = ["image/png", "image/jpeg"];

/**
 * POST /storage/avatars/request-url
 *
 * Avatar-specific presigned URL endpoint with server-side MIME type enforcement.
 * Only image/png and image/jpeg are accepted.
 */
router.post("/storage/avatars/request-url", async (req: Request, res: Response) => {
  const uploader = getUploader(req);
  if (!uploader) { res.status(401).json({ error: "Unauthorized" }); return; }

  const parsed = RequestUploadUrlBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Missing or invalid required fields" });
    return;
  }

  const { contentType } = parsed.data;
  if (!ALLOWED_AVATAR_TYPES.includes(contentType)) {
    res.status(422).json({ error: "Avatar must be a PNG or JPEG image" });
    return;
  }

  try {
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    const objectPath = objectStorageService.normalizeObjectEntityPath(uploadURL);
    if (uploader.userId !== null) rememberUpload(objectPath, uploader.userId);

    res.json(
      RequestUploadUrlResponse.parse({
        uploadURL,
        objectPath,
        metadata: { name: parsed.data.name, size: parsed.data.size, contentType },
      }),
    );
  } catch (error) {
    req.log.error({ err: error }, "Error generating avatar upload URL");
    res.status(500).json({ error: "Failed to generate upload URL" });
  }
});

/**
 * POST /storage/uploads/request-url
 *
 * Request a presigned URL for file upload.
 * The client sends JSON metadata (name, size, contentType) — NOT the file.
 * Then uploads the file directly to the returned presigned URL.
 */
router.post("/storage/uploads/request-url", async (req: Request, res: Response) => {
  const uploader = getUploader(req);
  if (!uploader) { res.status(401).json({ error: "Unauthorized" }); return; }

  const parsed = RequestUploadUrlBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Missing or invalid required fields" });
    return;
  }

  try {
    const { name, size, contentType } = parsed.data;

    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    const objectPath = objectStorageService.normalizeObjectEntityPath(uploadURL);
    if (uploader.userId !== null) rememberUpload(objectPath, uploader.userId);

    res.json(
      RequestUploadUrlResponse.parse({
        uploadURL,
        objectPath,
        metadata: { name, size, contentType },
      }),
    );
  } catch (error) {
    req.log.error({ err: error }, "Error generating upload URL");
    res.status(500).json({ error: "Failed to generate upload URL" });
  }
});

/**
 * GET /storage/public-objects/*
 *
 * Serve public assets from PUBLIC_OBJECT_SEARCH_PATHS.
 * These are unconditionally public — no authentication or ACL checks.
 * IMPORTANT: Always provide this endpoint when object storage is set up.
 */
router.get("/storage/public-objects/*filePath", async (req: Request, res: Response) => {
  try {
    const raw = req.params.filePath;
    const filePath = Array.isArray(raw) ? raw.join("/") : raw;
    const file = await objectStorageService.searchPublicObject(filePath);
    if (!file) {
      res.status(404).json({ error: "File not found" });
      return;
    }

    const response = await objectStorageService.downloadObject(file);

    res.status(response.status);
    response.headers.forEach((value, key) => res.setHeader(key, value));

    if (response.body) {
      const nodeStream = Readable.fromWeb(response.body as ReadableStream<Uint8Array>);
      nodeStream.pipe(res);
    } else {
      res.end();
    }
  } catch (error) {
    req.log.error({ err: error }, "Error serving public object");
    res.status(500).json({ error: "Failed to serve public object" });
  }
});

/**
 * GET /storage/objects/*
 *
 * Serve private files. Admins can open any file; users only files that belong
 * to them or to a dashboard they are on. See lib/fileAccess.ts.
 */
router.get("/storage/objects/*path", async (req: Request, res: Response) => {
  try {
    const raw = req.params.path;
    const wildcardPath = Array.isArray(raw) ? raw.join("/") : raw;
    const objectPath = `/objects/${wildcardPath}`;

    const isAdmin = !!lookupAdminSession(req.headers["x-admin-token"])
      || !!lookupAdminSession(req.cookies?.[ADMIN_FILE_COOKIE]);
    if (!isAdmin) {
      const session = lookupUserSession(req.headers["x-user-token"])
        ?? lookupUserSession(req.cookies?.[USER_FILE_COOKIE]);
      if (!session) { res.status(401).json({ error: "Unauthorized" }); return; }
      if (!(await canUserReadFile(objectPath, session.userId))) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }
    }

    const objectFile = await objectStorageService.getObjectEntityFile(objectPath);
    const response = await objectStorageService.downloadObject(objectFile);

    res.status(response.status);
    response.headers.forEach((value, key) => res.setHeader(key, value));
    // Uploaded files are untrusted: never let one run as a page of this site,
    // and don't keep a copy that would outlive the login.
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");
    if (!INLINE_TYPES.test(response.headers.get("content-type") ?? "")) {
      res.setHeader("Content-Disposition", "attachment");
    }

    if (response.body) {
      const nodeStream = Readable.fromWeb(response.body as ReadableStream<Uint8Array>);
      nodeStream.pipe(res);
    } else {
      res.end();
    }
  } catch (error) {
    if (error instanceof ObjectNotFoundError) {
      req.log.warn({ err: error }, "Object not found");
      res.status(404).json({ error: "Object not found" });
      return;
    }
    req.log.error({ err: error }, "Error serving object");
    res.status(500).json({ error: "Failed to serve object" });
  }
});

export default router;
