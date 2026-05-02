export type DashboardRole = "leader" | "finance_lead" | "track_lead" | "member" | "submitter";

export function isLeader(role: string | undefined): boolean {
  return role === "leader";
}

export function isFinanceLead(role: string | undefined): boolean {
  return role === "finance_lead";
}

export function canManageFinance(role: string | undefined): boolean {
  return role === "leader" || role === "finance_lead" || role === "admin" || role === "super_admin";
}

export function canManageTimeline(role: string | undefined): boolean {
  return role === "leader" || role === "track_lead";
}

export function canAddPhase(role: string | undefined): boolean {
  return role === "leader";
}

export function canApproveFinance(role: string | undefined): boolean {
  return role === "leader" || role === "finance_lead" || role === "admin" || role === "super_admin";
}

export function canEditFinanceSheet(role: string | undefined): boolean {
  return role === "admin" || role === "super_admin";
}
