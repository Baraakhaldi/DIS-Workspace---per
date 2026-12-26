import {
  db,
  initiativeDashboardsTable,
  initiativeMembersTable,
  initiativesTable,
} from "@workspace/db";
import { and, eq } from "drizzle-orm";

/** True when the user submitted the initiative behind this dashboard, or is on its team. */
export async function canUserReadDashboard(dashboardId: number, userId: number): Promise<boolean> {
  const [owner] = await db
    .select({ userId: initiativesTable.userId })
    .from(initiativeDashboardsTable)
    .innerJoin(initiativesTable, eq(initiativesTable.id, initiativeDashboardsTable.initiativeId))
    .where(eq(initiativeDashboardsTable.id, dashboardId))
    .limit(1);
  if (!owner) return false;
  if (owner.userId === userId) return true;

  const [member] = await db
    .select({ id: initiativeMembersTable.id })
    .from(initiativeMembersTable)
    .where(and(eq(initiativeMembersTable.dashboardId, dashboardId), eq(initiativeMembersTable.userId, userId)))
    .limit(1);
  return !!member;
}
