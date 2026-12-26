import {
  db,
  initiativeDeliverablesTable,
  initiativeDeliverableSubmissionsTable,
  initiativeDraftsTable,
  initiativeFinanceEntriesTable,
  initiativeResourcesTable,
  initiativesTable,
  initiativeTasksTable,
  usersTable,
} from "@workspace/db";
import { like, or } from "drizzle-orm";
import { canUserReadDashboard } from "./dashboardAccess";

/** Uploaded files are stored as /objects/uploads/<random id>. */
const OBJECT_PATH_RE = /^\/objects\/[A-Za-z0-9/-]+$/;

/**
 * Files that were just uploaded and aren't saved on any record yet. Only the
 * uploader can open them. The list is lost on restart, which only affects the
 * preview of a file whose form was never saved.
 */
const PENDING_TTL_MS = 24 * 60 * 60 * 1000;
const pendingUploads = new Map<string, { userId: number; expiresAt: number }>();

export function rememberUpload(objectPath: string, userId: number): void {
  const now = Date.now();
  for (const [path, entry] of pendingUploads) {
    if (entry.expiresAt <= now) pendingUploads.delete(path);
  }
  pendingUploads.set(objectPath, { userId, expiresAt: now + PENDING_TTL_MS });
}

/**
 * Decides whether a signed-in user may open a private file. Admins are handled
 * by the caller.
 *
 * The user must be allowed to see EVERY record that points at the file. If one
 * were enough, someone holding a leaked link could save it on a record of
 * their own and gain access that way.
 */
export async function canUserReadFile(objectPath: string, userId: number): Promise<boolean> {
  if (!OBJECT_PATH_RE.test(objectPath)) return false;
  const match = `%${objectPath}%`;

  const [initiatives, drafts, finance, tasks, deliverables, submissions, resources, avatars] = await Promise.all([
    db.select({ userId: initiativesTable.userId }).from(initiativesTable)
      .where(or(like(initiativesTable.fileUrl, match), like(initiativesTable.answers, match))),
    db.select({ userId: initiativeDraftsTable.userId }).from(initiativeDraftsTable)
      .where(like(initiativeDraftsTable.answers, match)),
    db.select({ dashboardId: initiativeFinanceEntriesTable.dashboardId }).from(initiativeFinanceEntriesTable)
      .where(or(like(initiativeFinanceEntriesTable.attachmentUrl, match), like(initiativeFinanceEntriesTable.proofUrl, match))),
    db.select({ dashboardId: initiativeTasksTable.dashboardId }).from(initiativeTasksTable)
      .where(or(like(initiativeTasksTable.inputFileUrls, match), like(initiativeTasksTable.outputFileUrls, match))),
    db.select({ dashboardId: initiativeDeliverablesTable.dashboardId }).from(initiativeDeliverablesTable)
      .where(like(initiativeDeliverablesTable.templateUrl, match)),
    db.select({ dashboardId: initiativeDeliverableSubmissionsTable.dashboardId }).from(initiativeDeliverableSubmissionsTable)
      .where(like(initiativeDeliverableSubmissionsTable.submittedFileUrl, match)),
    db.select({ dashboardId: initiativeResourcesTable.dashboardId }).from(initiativeResourcesTable)
      .where(or(like(initiativeResourcesTable.url, match), like(initiativeResourcesTable.fileRef, match))),
    db.select({ id: usersTable.id }).from(usersTable).where(like(usersTable.avatarUrl, match)).limit(1),
  ]);

  const owners = [...initiatives, ...drafts].map(r => r.userId);
  // A resource without a dashboard is shared with every signed-in user.
  const dashboardIds = new Set(
    [...finance, ...tasks, ...deliverables, ...submissions, ...resources]
      .map(r => r.dashboardId)
      .filter((id): id is number => id !== null),
  );

  if (owners.some(id => id !== userId)) return false;
  for (const dashboardId of dashboardIds) {
    if (!(await canUserReadDashboard(dashboardId, userId))) return false;
  }
  if (owners.length > 0 || dashboardIds.size > 0) return true;

  const pending = pendingUploads.get(objectPath);
  if (pending && pending.expiresAt > Date.now() && pending.userId !== userId && avatars.length === 0) return false;

  // Only profile pictures, shared resources, or the user's own fresh upload are left.
  return avatars.length > 0 || resources.length > 0 || pending?.userId === userId;
}
