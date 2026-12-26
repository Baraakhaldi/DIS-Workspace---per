import type { Slide } from "@/types/blocks";
import type { NewsArticle } from "@workspace/api-zod";

const BASE = "/api";

const USER_AUTH_KEY = "k_user_auth";

export function getUserToken(): string {
  try {
    const raw = localStorage.getItem(USER_AUTH_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw) as { token?: string };
    return parsed.token ?? "";
  } catch { return ""; }
}

const ADMIN_TOKEN_KEY   = "k_admin_token";
const ADMIN_ROLE_KEY    = "k_admin_role";
const ADMIN_NAME_KEY    = "k_admin_name";
const ADMIN_USER_ID_KEY = "k_admin_user_id";

export function getAdminToken(): string {
  return localStorage.getItem(ADMIN_TOKEN_KEY) ?? "";
}

/** Login headers for whichever sessions this browser has. */
export function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {};
  const userToken = getUserToken();
  const adminToken = getAdminToken();
  if (userToken) headers["x-user-token"] = userToken;
  if (adminToken) headers["x-admin-token"] = adminToken;
  return headers;
}

/** Turns a stored file path (/objects/...) into an address the browser can open. */
export function resolveFileUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  return path.startsWith("/objects/") ? `/api/storage${path}` : path;
}

export function getAdminRole(): string {
  return localStorage.getItem(ADMIN_ROLE_KEY) ?? "";
}

export function getAdminName(): string {
  return localStorage.getItem(ADMIN_NAME_KEY) ?? "";
}

export function getAdminUserId(): number | null {
  const raw = localStorage.getItem(ADMIN_USER_ID_KEY);
  if (!raw) return null;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : null;
}

export function clearAdminToken(): void {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_ROLE_KEY);
  localStorage.removeItem(ADMIN_NAME_KEY);
  localStorage.removeItem(ADMIN_USER_ID_KEY);
}

export class SessionExpiredError extends Error {
  constructor() { super("session_expired"); this.name = "SessionExpiredError"; }
}

async function json<T>(res: Response): Promise<T> {
  if (res.status === 401) throw new SessionExpiredError();
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body?.error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchSlides(): Promise<Slide[]> {
  return json<Slide[]>(await fetch(`${BASE}/slides`));
}

export async function fetchSlide(id: number): Promise<Slide> {
  return json<Slide>(await fetch(`${BASE}/slides/${id}`));
}

export async function fetchNews(): Promise<NewsArticle[]> {
  return json<NewsArticle[]>(await fetch(`${BASE}/news`));
}

export interface ApiInitiative {
  id: number;
  userId: number | null;
  name: string;
  description: string;
  category: string;
  status: string;
  audience: string;
  budget: string;
  teamSize: string;
  submitterName: string;
  submitterPhone: string;
  submitterStudentId: string;
  submitterFirstName: string;
  submitterLastName: string;
  answers: string;
  fileUrl?: string | null;
  createdAt: string;
}

export interface CreateInitiativePayload {
  userId?: number | null;
  name: string;
  description: string;
  category: string;
  audience: string;
  budget: string;
  teamSize: string;
  submitterName: string;
  submitterPhone: string;
  submitterStudentId: string;
  answers: string;
  fileUrl?: string | null;
}

export interface AdminUpdateInitiativePayload {
  name?: string;
  description?: string;
  category?: string;
  status?: string;
  audience?: string;
  budget?: string;
  teamSize?: string;
  answers?: string;
}

export async function checkUserSubmission(): Promise<{ hasSubmission: boolean; initiativeId: number | null }> {
  const res = await fetch(`${BASE}/initiatives/check-user`, { headers: { "x-user-token": getUserToken() } });
  return json<{ hasSubmission: boolean; initiativeId: number | null }>(res);
}

export async function fetchInitiatives(): Promise<ApiInitiative[]> {
  return json<ApiInitiative[]>(await fetch(`${BASE}/initiatives`, {
    headers: { "x-admin-token": getAdminToken() },
  }));
}

export interface InitiativeScores {
  avgScore: number | null;
  evalCount: number;
}

export async function fetchInitiativeScores(): Promise<Record<number, InitiativeScores>> {
  return json<Record<number, InitiativeScores>>(
    await fetch(`${BASE}/admin/initiative-scores`, {
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export async function submitInitiative(payload: CreateInitiativePayload): Promise<ApiInitiative> {
  return json<ApiInitiative>(
    await fetch(`${BASE}/initiatives`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function adminUpdateInitiative(id: number, payload: AdminUpdateInitiativePayload): Promise<ApiInitiative> {
  return json<ApiInitiative>(
    await fetch(`${BASE}/admin/initiatives/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export interface ApiUser {
  id: number;
  firstName: string;
  lastName: string;
  firstNameEn: string;
  lastNameEn: string;
  email: string;
  phone: string;
  position: string | null;
  role: string | null;
  gender: string | null;
  avatarUrl: string | null;
  studentId: string | null;
  graduationYear: string | null;
  major: string | null;
  hoursTerm261: string | null;
  hoursTerm262: string | null;
  createdAt: string;
}

export interface AdminUpdateUserPayload {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  position?: string | null;
  role?: string | null;
  gender?: string | null;
  studentId?: string | null;
  graduationYear?: string | null;
  major?: string | null;
  hoursTerm261?: string | null;
  hoursTerm262?: string | null;
}

export async function adminUpdateUser(id: number, payload: AdminUpdateUserPayload): Promise<ApiUser> {
  return json<ApiUser>(
    await fetch(`${BASE}/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function fetchUserByEmail(email: string): Promise<ApiUser> {
  return json<ApiUser>(await fetch(`${BASE}/users/by-email?email=${encodeURIComponent(email)}`));
}

export interface ApiUserPublic {
  id: number;
  firstName: string;
  lastName: string;
  firstNameEn: string;
  lastNameEn: string;
  email: string;
}

export async function lookupUserByEmail(email: string): Promise<ApiUserPublic> {
  return json<ApiUserPublic>(await fetch(`${BASE}/users/by-email/${encodeURIComponent(email)}`, {
    headers: { "x-user-token": getUserToken() },
  }));
}

export async function searchUsers(q: string): Promise<ApiUserPublic[]> {
  if (q.trim().length < 2) return [];
  const res = await fetch(`${BASE}/users/search?q=${encodeURIComponent(q.trim())}`, {
    headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
  });
  if (!res.ok) return [];
  return res.json() as Promise<ApiUserPublic[]>;
}

export interface CreateUserPayload {
  firstName: string;
  lastName: string;
  firstNameEn: string;
  lastNameEn: string;
  email: string;
  phone?: string;
  password?: string;
  role?: string;
  gender?: string;
  avatarUrl?: string;
  studentId?: string;
  graduationYear?: string;
  major?: string;
  hoursTerm261?: string;
  hoursTerm262?: string;
}

export async function registerUser(payload: CreateUserPayload): Promise<ApiUser> {
  return json<ApiUser>(
    await fetch(`${BASE}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  );
}

export async function checkEmail(email: string): Promise<{ exists: boolean }> {
  const res = await fetch(`${BASE}/users/check-email?email=${encodeURIComponent(email)}`);
  return res.json() as Promise<{ exists: boolean }>;
}

export async function checkPhone(phone: string): Promise<{ exists: boolean }> {
  const res = await fetch(`${BASE}/users/check-phone?phone=${encodeURIComponent(phone)}`);
  return res.json() as Promise<{ exists: boolean }>;
}

export async function checkStudentId(studentId: string): Promise<{ exists: boolean }> {
  const res = await fetch(`${BASE}/users/check-student-id?studentId=${encodeURIComponent(studentId)}`);
  return res.json() as Promise<{ exists: boolean }>;
}

export async function adminLogin(username: string, password: string): Promise<{ role: string; firstName: string }> {
  const data = await json<{ token: string; role: string; firstName: string; userId: number }>(
    await fetch(`${BASE}/admin/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    }),
  );
  localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
  localStorage.setItem(ADMIN_ROLE_KEY, data.role);
  localStorage.setItem(ADMIN_NAME_KEY, data.firstName);
  if (data.userId) localStorage.setItem(ADMIN_USER_ID_KEY, String(data.userId));
  return { role: data.role, firstName: data.firstName };
}

export async function adminLogout(): Promise<void> {
  const token = getAdminToken();
  if (token) {
    await fetch(`${BASE}/admin/auth`, {
      method: "DELETE",
      headers: { "x-admin-token": token },
    }).catch(() => {});
  }
  clearAdminToken();
}

export async function fetchAdminUsers(): Promise<ApiUser[]> {
  return json<ApiUser[]>(
    await fetch(`${BASE}/admin/users`, {
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export async function adminDeleteInitiative(id: number): Promise<void> {
  await json<{ ok: boolean }>(
    await fetch(`${BASE}/admin/initiatives/${id}`, {
      method: "DELETE",
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export async function adminDeleteUser(id: number): Promise<void> {
  await json<{ ok: boolean }>(
    await fetch(`${BASE}/admin/users/${id}`, {
      method: "DELETE",
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export interface ApiEvaluation {
  id: number;
  initiativeId: number;
  evaluatorId: number;
  evaluatorFirstName: string | null;
  evaluatorLastName: string | null;
  questionKey: string;
  score: number;
  comment: string;
  createdAt: string | null;
}

export async function fetchEvaluations(initiativeId: number): Promise<ApiEvaluation[]> {
  return json<ApiEvaluation[]>(
    await fetch(`${BASE}/evaluations/${initiativeId}`, {
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export async function submitEvaluation(payload: {
  initiativeId: number;
  questionKey: string;
  score: number;
  comment: string;
}): Promise<ApiEvaluation> {
  return json<ApiEvaluation>(
    await fetch(`${BASE}/evaluations`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export interface AdminStats {
  total: number;
  byStatus: Record<string, number>;
  evaluatorCount: number;
  evaluatedCount: number;
  remaining: number;
}

export async function fetchAdminStats(): Promise<AdminStats> {
  return json<AdminStats>(
    await fetch(`${BASE}/admin/stats`, {
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export interface UserSelfUpdatePayload {
  firstName?: string;
  lastName?: string;
  firstNameEn?: string;
  lastNameEn?: string;
  phone?: string;
  gender?: string | null;
  studentId?: string | null;
  graduationYear?: string | null;
  major?: string | null;
  hoursTerm261?: string | null;
  hoursTerm262?: string | null;
  avatarUrl?: string | null;
}

export async function uploadAvatarFile(file: File): Promise<string> {
  const requestRes = await fetch("/api/storage/avatars/request-url", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type }),
  });
  if (!requestRes.ok) throw new Error("Failed to get upload URL");
  const { uploadURL, objectPath } = await requestRes.json() as { uploadURL: string; objectPath: string };
  const putRes = await fetch(uploadURL, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type },
  });
  if (!putRes.ok) throw new Error("Failed to upload avatar");
  return objectPath;
}

export interface LoginUserResponse {
  token: string;
  id: number;
  name: string;
  email: string;
  position: string | null;
  firstName?: string | null;
  lastName?: string | null;
  firstNameEn?: string | null;
  lastNameEn?: string | null;
  avatarUrl?: string | null;
}

export async function loginUser(email: string, password: string): Promise<LoginUserResponse> {
  return json<LoginUserResponse>(
    await fetch(`${BASE}/auth/user`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }),
  );
}

export async function fetchCurrentUser(): Promise<Omit<LoginUserResponse, "token"> | null> {
  const token = getUserToken();
  if (!token) return null;
  const res = await fetch(`${BASE}/auth/user`, {
    headers: { "x-user-token": token },
  });
  if (!res.ok) return null;
  return res.json() as Promise<Omit<LoginUserResponse, "token">>;
}

export async function fetchUserById(id: number): Promise<ApiUser> {
  return json<ApiUser>(
    await fetch(`${BASE}/users/${id}`, {
      headers: { "x-user-token": getUserToken() },
    }),
  );
}

export async function updateUserSelf(id: number, payload: UserSelfUpdatePayload): Promise<ApiUser> {
  return json<ApiUser>(
    await fetch(`${BASE}/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function getMyInitiative(userId: number): Promise<ApiInitiative | null> {
  const token = getUserToken();
  const headers: Record<string, string> = {};
  if (token) headers["x-user-token"] = token;
  const res = await fetch(`${BASE}/initiatives/user/${userId}`, { headers });
  if (!res.ok) return null;
  const data = await res.json();
  return data as ApiInitiative | null;
}

export async function userUpdateInitiative(id: number, payload: { answers?: string; name?: string; description?: string; category?: string; teamSize?: string; budget?: string; fileUrl?: string | null }): Promise<ApiInitiative> {
  const res = await fetch(`${BASE}/initiatives/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "x-user-token": getUserToken() },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new SessionExpiredError();
  return json<ApiInitiative>(res);
}

export interface AdminDbTableInfo {
  name: string;
  ar: string;
  en: string;
  descAr: string;
  descEn: string;
  insertAllowed: boolean;
  mutateAllowed: boolean;
  rowCount: number;
}

export interface AdminDbDependent {
  table: string;
  column: string;
  count: number;
}

export interface AdminDbColumn {
  name: string;
  jsName: string;
  dataType: string;
  isPrimary: boolean;
  isForeignKey: boolean;
  notNull: boolean;
  hasDefault: boolean;
  isSensitive: boolean;
  isPassword: boolean;
  editable: boolean;
}

export interface AdminDbRowsResponse {
  table: string;
  ar: string;
  en: string;
  insertAllowed: boolean;
  mutateAllowed: boolean;
  columns: AdminDbColumn[];
  passwordColumns: string[];
  rows: Record<string, unknown>[];
  total: number;
  page: number;
  pageSize: number;
}

export async function fetchAdminDbTables(): Promise<AdminDbTableInfo[]> {
  return json<AdminDbTableInfo[]>(
    await fetch(`${BASE}/admin/databases`, {
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export async function fetchAdminDbRows(
  table: string,
  opts: { search?: string; sort?: string; order?: "asc" | "desc"; page?: number; pageSize?: number; filters?: Record<string, string> } = {},
): Promise<AdminDbRowsResponse> {
  const params = new URLSearchParams();
  if (opts.search) params.set("search", opts.search);
  if (opts.sort) params.set("sort", opts.sort);
  if (opts.order) params.set("order", opts.order);
  if (opts.page) params.set("page", String(opts.page));
  if (opts.pageSize) params.set("pageSize", String(opts.pageSize));
  if (opts.filters) {
    for (const [k, v] of Object.entries(opts.filters)) {
      if (v) params.set(`filter_${k}`, v);
    }
  }
  return json<AdminDbRowsResponse>(
    await fetch(`${BASE}/admin/databases/${encodeURIComponent(table)}?${params.toString()}`, {
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export async function adminDbInsertRow(table: string, payload: Record<string, unknown>): Promise<Record<string, unknown>> {
  return json<Record<string, unknown>>(
    await fetch(`${BASE}/admin/databases/${encodeURIComponent(table)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function adminDbUpdateRow(table: string, id: number, payload: Record<string, unknown>): Promise<Record<string, unknown>> {
  return json<Record<string, unknown>>(
    await fetch(`${BASE}/admin/databases/${encodeURIComponent(table)}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function fetchAdminDbDependents(table: string, id: number): Promise<{ dependents: AdminDbDependent[] }> {
  return json<{ dependents: AdminDbDependent[] }>(
    await fetch(`${BASE}/admin/databases/${encodeURIComponent(table)}/${id}/dependents`, {
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export async function adminDbDeleteRow(table: string, id: number): Promise<void> {
  await json<{ ok: boolean }>(
    await fetch(`${BASE}/admin/databases/${encodeURIComponent(table)}/${id}`, {
      method: "DELETE",
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export interface ApiDraft {
  answers: string;
  updatedAt: string;
}

export async function loadDraft(): Promise<ApiDraft | null> {
  const token = getUserToken();
  if (!token) return null;
  try {
    const res = await fetch(`${BASE}/drafts`, {
      headers: { "x-user-token": token },
    });
    if (!res.ok) return null;
    const data = await res.json() as { draft: ApiDraft | null };
    return data.draft;
  } catch { return null; }
}

export async function saveDraft(answers: Record<string, unknown>): Promise<void> {
  const token = getUserToken();
  if (!token) return;
  try {
    await fetch(`${BASE}/drafts`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "x-user-token": token },
      body: JSON.stringify({ answers: JSON.stringify(answers) }),
    });
  } catch { /* ignore errors — best effort */ }
}

export async function deleteDraft(): Promise<void> {
  const token = getUserToken();
  if (!token) return;
  try {
    await fetch(`${BASE}/drafts`, {
      method: "DELETE",
      headers: { "x-user-token": token },
    });
  } catch { /* ignore errors */ }
}

export interface ApiInitiativeDashboard {
  id: number;
  initiativeId: number;
  slug: string;
  type: string;
  tracks: string[];
  setupComplete: boolean;
  editingLocked?: boolean;
  adminNotes?: string;
  reviewedAt?: string | null;
  eventLifecycle?: "before_event" | "during_event" | "after_event";
  financeSheetUrl?: string | null;
  createdAt: string;
  initiativeName?: string;
  initiativeBudget?: string;
  initiativeStatus?: string;
  userRole?: string;
}

export async function fetchDashboardBySlug(slug: string): Promise<ApiInitiativeDashboard> {
  return json<ApiInitiativeDashboard>(
    await fetch(`${BASE}/initiative-dashboard/by-slug/${encodeURIComponent(slug)}`, {
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function setupInitiativeDashboard(payload: { initiativeId: number; type: string; tracks: string[] }): Promise<ApiInitiativeDashboard> {
  return json<ApiInitiativeDashboard>(
    await fetch(`${BASE}/initiative-dashboard/setup`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function fetchMyDashboards(): Promise<Array<{ slug: string; initiativeName: string; role: string }>> {
  return json<Array<{ slug: string; initiativeName: string; role: string }>>(
    await fetch(`${BASE}/initiative-dashboard/my`, {
      headers: { "x-user-token": getUserToken() },
    }),
  );
}

export async function fetchSlugForInitiative(initiativeId: number): Promise<{ slug: string; setupComplete: boolean }> {
  return json<{ slug: string; setupComplete: boolean }>(
    await fetch(`${BASE}/initiative-dashboard/slug-for/${initiativeId}`, {
      headers: { "x-user-token": getUserToken() },
    }),
  );
}

export interface FileAttachment {
  name: string;
  url: string;
}

export interface LinkAttachment {
  label: string;
  url: string;
}

export interface ApiInitiativeTask {
  id: number;
  phaseId: number;
  dashboardId: number;
  title: string;
  titleEn: string;
  description: string;
  status: string;
  assigneeName: string | null;
  assignedUserId: number | null;
  trackKey: string | null;
  dueDate: string | null;
  financeEntryId: number | null;
  financeItemName: string | null;
  inputFileUrls: FileAttachment[];
  inputLinkUrls: FileAttachment[];
  outputDescription: string;
  outputFileUrls: FileAttachment[];
  outputLinkUrls: FileAttachment[];
  notes: string;
  isPlaceholder: boolean;
  createdAt: string;
}

export interface ApiInitiativePhase {
  id: number;
  dashboardId: number;
  name: string;
  nameEn: string;
  startDate: string;
  endDate: string;
  status: string;
  trackKey: string | null;
  order: number;
  isPlaceholder: boolean;
  createdAt: string;
  tasks: ApiInitiativeTask[];
}

export type FinancePaymentType = "university" | "custody" | "direct";
export type FinancePaymentStatus = "paid" | "not_paid";

export interface ApiFinanceEntry {
  id: number;
  dashboardId: number;
  itemName: string;
  category: string;
  quantity: string;
  cost: string;
  total: string;
  estimatedCost: string;
  actualCost: string | null;
  paymentType: string;
  paymentStatus: string;
  paidFrom: string | null;
  iban: string | null;
  recipientName: string | null;
  responsiblePerson: string | null;
  attachmentUrl: string | null;
  paid: boolean;
  paidBy: string | null;
  transferStatus: string | null;
  transferDate: string | null;
  proofUrl: string | null;
  approvalStatus: string;
  rejectionReason: string | null;
  createdByUserId: number | null;
  createdByName?: string | null;
  updatedByUserId: number | null;
  phaseId: number | null;
  isPlaceholder: boolean;
  airtableRecordId: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function fetchDashboardPhases(dashboardId: number): Promise<ApiInitiativePhase[]> {
  return json<ApiInitiativePhase[]>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/phases`, {
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function createDashboardPhase(dashboardId: number, payload: {
  name: string; nameEn?: string; description?: string; startDate?: string; endDate?: string;
  status?: string; trackKey?: string; order?: number;
}): Promise<ApiInitiativePhase> {
  return json<ApiInitiativePhase>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/phases`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function updateDashboardPhase(dashboardId: number, phaseId: number, payload: Partial<{
  name: string; nameEn: string; description: string; startDate: string; endDate: string; status: string; trackKey: string; order: number;
}>): Promise<ApiInitiativePhase> {
  return json<ApiInitiativePhase>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/phases/${phaseId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function createDashboardTask(dashboardId: number, payload: {
  phaseId: number; title: string; titleEn?: string; description?: string; status?: string;
  assigneeName?: string; trackKey?: string; dueDate?: string; financeEntryId?: number;
}): Promise<ApiInitiativeTask> {
  return json<ApiInitiativeTask>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function updateDashboardTask(dashboardId: number, taskId: number, payload: Partial<{
  title: string; titleEn: string; description: string; status: string; assigneeName: string;
  assignedUserId: number | null; trackKey: string; dueDate: string; financeEntryId: number;
  inputFileUrls: FileAttachment[]; inputLinkUrls: FileAttachment[];
  outputDescription: string; outputFileUrls: FileAttachment[]; outputLinkUrls: FileAttachment[]; notes: string;
}>): Promise<ApiInitiativeTask> {
  return json<ApiInitiativeTask>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function deleteDashboardTask(dashboardId: number, taskId: number): Promise<void> {
  await json<{ ok: boolean }>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/tasks/${taskId}`, {
      method: "DELETE",
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function deleteDashboardPhase(dashboardId: number, phaseId: number): Promise<void> {
  await json<{ ok: boolean }>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/phases/${phaseId}`, {
      method: "DELETE",
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function fetchFinanceEntry(dashboardId: number, entryId: number): Promise<ApiFinanceEntry> {
  return json<ApiFinanceEntry>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/finance/${entryId}`, {
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function fetchDashboardFinance(dashboardId: number): Promise<ApiFinanceEntry[]> {
  return json<ApiFinanceEntry[]>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/finance`, {
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function createFinanceEntry(dashboardId: number, payload: Partial<ApiFinanceEntry>): Promise<ApiFinanceEntry> {
  return json<ApiFinanceEntry>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/finance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function updateFinanceEntry(dashboardId: number, entryId: number, payload: Partial<ApiFinanceEntry>): Promise<ApiFinanceEntry> {
  return json<ApiFinanceEntry>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/finance/${entryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function deleteFinanceEntry(dashboardId: number, entryId: number): Promise<{ ok: true }> {
  return json<{ ok: true }>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/finance/${entryId}`, {
      method: "DELETE",
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

// ─── Team Positions ─────────────────────────────────────────────────────────

export interface ApiTeamPosition {
  id: number;
  dashboardId: number;
  title: string;
  titleEn: string;
  layer: number;
  parentId: number | null;
  order: number;
  trackKey: string | null;
  assignedUserId: number | null;
  assignedNameOverride: string | null;
  assignedUserName: string | null;
  assignedUserEmail: string | null;
  createdAt: string;
}

export async function fetchTeamPositions(dashboardId: number): Promise<ApiTeamPosition[]> {
  return json<ApiTeamPosition[]>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/team`, {
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function createTeamPosition(dashboardId: number, payload: {
  title: string; titleEn?: string; layer: number; parentId?: number; order?: number; assignedNameOverride?: string; trackKey?: string;
}): Promise<ApiTeamPosition> {
  return json<ApiTeamPosition>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/team/positions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function updateTeamPosition(dashboardId: number, positionId: number, payload: {
  email?: string;
  assignedUserId?: number | null;
  assignedNameOverride?: string | null;
  title?: string;
  titleEn?: string;
  layer?: number;
  order?: number;
  trackKey?: string | null;
}): Promise<ApiTeamPosition> {
  return json<ApiTeamPosition>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/team/positions/${positionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function deleteTeamPosition(dashboardId: number, positionId: number): Promise<void> {
  const res = await fetch(`${BASE}/initiative-dashboard/${dashboardId}/team/positions/${positionId}`, {
    method: "DELETE",
    headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
  });
  if (!res.ok) throw new Error(await res.text());
}

// ─── Initiative Logs ─────────────────────────────────────────────────────────

export interface ApiInitiativeLog {
  id: number;
  dashboardId: number;
  actorUserId: number | null;
  action: string;
  category: string;
  detail: string;
  createdAt: string;
  actorName: string | null;
  actorEmail: string | null;
}

export async function fetchDashboardLogs(dashboardId: number, type?: string): Promise<ApiInitiativeLog[]> {
  const url = type
    ? `${BASE}/initiative-dashboard/${dashboardId}/logs?type=${encodeURIComponent(type)}`
    : `${BASE}/initiative-dashboard/${dashboardId}/logs`;
  return json<ApiInitiativeLog[]>(
    await fetch(url, {
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

// ─── Event Lifecycle (admin) ──────────────────────────────────────────────────

export type EventLifecycleStage = "before_event" | "during_event" | "after_event";

export async function adminSetEventLifecycle(dashboardId: number, lifecycle: EventLifecycleStage): Promise<{ eventLifecycle: EventLifecycleStage }> {
  return json<{ eventLifecycle: EventLifecycleStage }>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/lifecycle`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify({ lifecycle }),
    }),
  );
}

// ─── Budget Sources ───────────────────────────────────────────────────────────

export interface ApiBudgetSource {
  id: number;
  dashboardId: number;
  sourceType: "deanship" | "sponsorship" | "other";
  sourceName: string;
  amount: string;
  addedByAdminId: number | null;
  createdAt: string;
}

export async function fetchBudgetSources(dashboardId: number): Promise<ApiBudgetSource[]> {
  return json<ApiBudgetSource[]>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/budget-sources`, {
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function adminCreateBudgetSource(
  dashboardId: number,
  payload: { sourceType: ApiBudgetSource["sourceType"]; sourceName: string; amount: string },
): Promise<ApiBudgetSource> {
  return json<ApiBudgetSource>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/budget-sources`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function adminUpdateBudgetSource(
  dashboardId: number,
  sourceId: number,
  payload: Partial<{ sourceType: ApiBudgetSource["sourceType"]; sourceName: string; amount: string }>,
): Promise<ApiBudgetSource> {
  return json<ApiBudgetSource>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/budget-sources/${sourceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function adminDeleteBudgetSource(dashboardId: number, sourceId: number): Promise<void> {
  await json<{ ok: boolean }>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/budget-sources/${sourceId}`, {
      method: "DELETE",
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

// ─── Budget Distributions ─────────────────────────────────────────────────────

export interface ApiBudgetDistribution {
  id: number;
  dashboardId: number;
  category: string;
  amount: string;
  note: string | null;
  setByAdminId: number | null;
  createdAt: string;
  updatedAt: string;
}

export async function fetchBudgetDistributions(dashboardId: number): Promise<ApiBudgetDistribution[]> {
  return json<ApiBudgetDistribution[]>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/budget-distributions`, {
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function adminSetBudgetDistributions(
  dashboardId: number,
  distributions: Array<{ category: string; amount: string; note?: string }>,
): Promise<ApiBudgetDistribution[]> {
  return json<ApiBudgetDistribution[]>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/budget-distributions`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify({ distributions }),
    }),
  );
}

export async function approveFinanceEntry(dashboardId: number, entryId: number): Promise<ApiFinanceEntry> {
  return json<ApiFinanceEntry>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/finance/${entryId}/approve`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
      body: JSON.stringify({}),
    }),
  );
}

export async function rejectFinanceEntry(dashboardId: number, entryId: number, reason: string): Promise<ApiFinanceEntry> {
  return json<ApiFinanceEntry>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/finance/${entryId}/reject`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
      body: JSON.stringify({ reason }),
    }),
  );
}

// ─── Admin Initiative Dashboards ─────────────────────────────────────────────

export interface ApiAdminInitiativeDashboard {
  id: number;
  initiativeId: number;
  slug: string | null;
  type: string;
  initiativeName: string;
  initiativeStatus: string;
  leaderName: string;
  leaderEmail: string;
  trackCount: number;
  lastLogAt: string | null;
  createdAt: string;
  hasDashboard: boolean;
}

export async function fetchAdminInitiativeDashboards(): Promise<ApiAdminInitiativeDashboard[]> {
  return json<ApiAdminInitiativeDashboard[]>(
    await fetch(`${BASE}/admin/initiative-dashboards`, {
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export interface ApiAdminDashboardPhase {
  id: number;
  name: string;
  nameEn: string;
  startDate: string;
  endDate: string;
  status: string;
  order: number;
}

export interface ApiAdminDashboardDetail {
  id: number;
  slug: string;
  type: string;
  tracks: string[];
  trackCount: number;
  setupComplete: boolean;
  adminNotes: string;
  editingLocked: boolean;
  reviewedAt: string | null;
  adminRejected: boolean;
  adminRejectionReason: string | null;
  createdAt: string;
  initiativeName: string;
  initiativeStatus: string;
  initiativeBudget: string;
  leaderName: string;
  leaderEmail: string;
  phases: ApiAdminDashboardPhase[];
}

export async function fetchDashboardBySlugAdmin(slug: string): Promise<ApiAdminDashboardDetail> {
  return json<ApiAdminDashboardDetail>(
    await fetch(`${BASE}/admin/initiative-dashboards/by-slug/${encodeURIComponent(slug)}`, {
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export async function adminUpdateInitiativeStatus(dashboardId: number, status: string): Promise<{ initiativeStatus: string }> {
  return json(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify({ status }),
    }),
  );
}

export async function adminAddSupervisionNote(dashboardId: number, note: string): Promise<{ adminNotes: string }> {
  return json(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify({ note }),
    }),
  );
}

export async function adminToggleLock(dashboardId: number, locked: boolean): Promise<{ editingLocked: boolean }> {
  return json(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/lock`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify({ locked }),
    }),
  );
}

export async function adminMarkReviewed(dashboardId: number): Promise<{ reviewedAt: string }> {
  return json(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/mark-reviewed`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify({}),
    }),
  );
}

export async function adminApproveFiance(dashboardId: number, entryId: number): Promise<ApiFinanceEntry> {
  return json<ApiFinanceEntry>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/finance/${entryId}/approve`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify({}),
    }),
  );
}

export async function adminRejectFinance(dashboardId: number, entryId: number, reason: string): Promise<ApiFinanceEntry> {
  return json<ApiFinanceEntry>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/finance/${entryId}/reject`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify({ reason }),
    }),
  );
}

export async function adminRejectInitiative(dashboardId: number, reason: string): Promise<{ adminRejected: boolean; adminRejectionReason: string | null; reviewedAt: string | null }> {
  return json(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify({ reason }),
    }),
  );
}

export interface ApiTeamMember {
  positionId: number;
  positionTitle: string;
  positionTitleEn: string;
  trackKey: string | null;
  userId: number | null;
  email: string | null;
  name: string | null;
  layer: number;
}

export async function fetchTeamMembers(dashboardId: number): Promise<ApiTeamMember[]> {
  return json<ApiTeamMember[]>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/team/members`, {
      headers: { "x-user-token": getUserToken() },
    }),
  );
}

export async function fetchDashboardFinanceAdmin(dashboardId: number): Promise<ApiFinanceEntry[]> {
  return json<ApiFinanceEntry[]>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/finance`, {
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export async function adminCreateFinanceEntry(dashboardId: number, payload: Partial<ApiFinanceEntry>): Promise<ApiFinanceEntry> {
  return json<ApiFinanceEntry>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/finance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function fetchTeamPositionsAdmin(dashboardId: number): Promise<ApiTeamPosition[]> {
  return json<ApiTeamPosition[]>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/team`, {
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

export async function fetchDashboardLogsAdmin(dashboardId: number, type?: string): Promise<ApiInitiativeLog[]> {
  const url = type
    ? `${BASE}/initiative-dashboard/${dashboardId}/logs?type=${encodeURIComponent(type)}`
    : `${BASE}/initiative-dashboard/${dashboardId}/logs`;
  return json<ApiInitiativeLog[]>(
    await fetch(url, {
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

// ─── Initiative Notes ─────────────────────────────────────────────────────────

export interface ApiInitiativeNote {
  id: number;
  dashboardId: number;
  content: string;
  context: string;
  authorId: number | null;
  createdAt: string;
  updatedAt: string;
}

export async function fetchInitiativeNotes(dashboardId: number): Promise<ApiInitiativeNote[]> {
  return json<ApiInitiativeNote[]>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/notes`, {
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function createInitiativeNote(dashboardId: number, payload: { content: string; context: string }): Promise<ApiInitiativeNote> {
  return json<ApiInitiativeNote>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function updateInitiativeNote(dashboardId: number, noteId: number, payload: { content: string; context: string }): Promise<ApiInitiativeNote> {
  return json<ApiInitiativeNote>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/notes/${noteId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function deleteInitiativeNote(dashboardId: number, noteId: number): Promise<void> {
  await json<{ ok: boolean }>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/notes/${noteId}`, {
      method: "DELETE",
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

// ─── Initiative Chat ──────────────────────────────────────────────────────────

export interface ChatAttachment {
  label: string;
  url: string;
}

export interface ApiChatMessage {
  id: number;
  dashboardId: number;
  senderId: number | null;
  senderRole: string;
  senderName: string | null;
  senderPositionTitle: string | null;
  senderPositionTitleEn: string | null;
  text: string;
  attachments: ChatAttachment[];
  chatDate: string;
  createdAt: string;
}

export async function fetchChatMessages(dashboardId: number, date?: string): Promise<ApiChatMessage[]> {
  const url = date
    ? `${BASE}/initiative-dashboard/${dashboardId}/chat?date=${encodeURIComponent(date)}`
    : `${BASE}/initiative-dashboard/${dashboardId}/chat`;
  return json<ApiChatMessage[]>(
    await fetch(url, {
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function fetchChatDates(dashboardId: number): Promise<string[]> {
  return json<string[]>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/chat/dates`, {
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function sendChatMessage(dashboardId: number, payload: { text: string; attachments?: ChatAttachment[] }): Promise<ApiChatMessage> {
  return json<ApiChatMessage>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export interface ApiInitiativeResource {
  id: number;
  dashboardId: number | null;
  title: string;
  titleEn: string;
  description: string;
  category: string;
  relatedType: string | null;
  relatedTrack: string | null;
  url: string | null;
  fileRef: string | null;
  createdAt: string;
}

export async function fetchInitiativeResources(dashboardId: number): Promise<ApiInitiativeResource[]> {
  return json<ApiInitiativeResource[]>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/resources`, {
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function createInitiativeResource(dashboardId: number, payload: {
  title: string;
  titleEn?: string;
  description?: string;
  category: string;
  relatedType?: string | null;
  relatedTrack?: string | null;
  url?: string | null;
  fileRef?: string | null;
}): Promise<ApiInitiativeResource> {
  return json<ApiInitiativeResource>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/resources`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export interface ApiInitiativeAlert {
  id: number;
  dashboardId: number;
  message: string;
  messageEn: string;
  severity: string;
  scopeType: string;
  scopeKey: string | null;
  createdByUserId: number | null;
  resolvedAt: string | null;
  resolvedByUserId: number | null;
  createdAt: string;
}

export interface CreateAlertPayload {
  message: string;
  messageEn?: string;
  severity?: "info" | "warning" | "critical";
  scopeType?: "general" | "track" | "finance" | "timeline";
  scopeKey?: string;
}

export async function fetchInitiativeAlerts(dashboardId: number, includeResolved = false): Promise<ApiInitiativeAlert[]> {
  const url = `${BASE}/initiative-dashboard/${dashboardId}/alerts${includeResolved ? "?includeResolved=true" : ""}`;
  return json<ApiInitiativeAlert[]>(await fetch(url, {
    headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
  }));
}

export async function createInitiativeAlert(dashboardId: number, payload: CreateAlertPayload): Promise<ApiInitiativeAlert> {
  return json<ApiInitiativeAlert>(await fetch(`${BASE}/initiative-dashboard/${dashboardId}/alerts`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    body: JSON.stringify(payload),
  }));
}

export async function resolveInitiativeAlert(dashboardId: number, alertId: number): Promise<ApiInitiativeAlert> {
  return json<ApiInitiativeAlert>(await fetch(`${BASE}/initiative-dashboard/${dashboardId}/alerts/${alertId}/resolve`, {
    method: "PATCH",
    headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
  }));
}

export interface ApiActivityEntry {
  id: number;
  descriptionAr: string;
  descriptionEn: string;
  actorName: string | null;
  createdAt: string;
  category: string;
}

export async function fetchInitiativeActivity(dashboardId: number, limit = 10): Promise<ApiActivityEntry[]> {
  return json<ApiActivityEntry[]>(await fetch(`${BASE}/initiative-dashboard/${dashboardId}/activity?limit=${limit}`, {
    headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
  }));
}

export interface ApiTaskSnapshot {
  id: number;
  title: string;
  titleEn: string | null;
  status: string;
  dueDate: string | null;
  trackKey: string | null;
  createdAt: string;
}

export interface ApiTimelineSnapshot {
  upcoming: ApiTaskSnapshot[];
  overdue: ApiTaskSnapshot[];
  recentDone: ApiTaskSnapshot[];
}

export async function fetchTimelineSnapshot(dashboardId: number): Promise<ApiTimelineSnapshot> {
  return json<ApiTimelineSnapshot>(await fetch(`${BASE}/initiative-dashboard/${dashboardId}/timeline-snapshot`, {
    headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
  }));
}

export interface ApiDeliverableSubmission {
  id: number;
  deliverableId: number;
  dashboardId: number;
  status: string;
  submittedText: string | null;
  submittedFileUrl: string | null;
  submittedLinkUrl: string | null;
  submittedNote: string | null;
  reviewNote: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  reviewedByAdminId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiDeliverable {
  id: number;
  dashboardId: number;
  titleAr: string;
  titleEn: string;
  description: string;
  outputType: string;
  deadline: string | null;
  eventStage: string;
  templateUrl: string | null;
  order: number;
  createdByAdminId: number | null;
  effectiveStatus: string;
  createdAt: string;
  updatedAt: string;
  submission?: ApiDeliverableSubmission | null;
}

export async function fetchDeliverables(dashboardId: number): Promise<ApiDeliverable[]> {
  return json<ApiDeliverable[]>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/deliverables`, {
      headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
    }),
  );
}

export async function adminCreateDeliverable(dashboardId: number, payload: {
  titleAr: string;
  titleEn?: string;
  description?: string;
  outputType?: string;
  deadline?: string | null;
  eventStage?: string;
  templateUrl?: string | null;
  order?: number;
}): Promise<ApiDeliverable> {
  return json<ApiDeliverable>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/deliverables`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function adminUpdateDeliverable(dashboardId: number, deliverableId: number, payload: Partial<{
  titleAr: string;
  titleEn: string;
  description: string;
  outputType: string;
  deadline: string | null;
  eventStage: string;
  templateUrl: string | null;
  order: number;
}>): Promise<ApiDeliverable> {
  return json<ApiDeliverable>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/deliverables/${deliverableId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function adminDeleteDeliverable(dashboardId: number, deliverableId: number): Promise<void> {
  await json<{ ok: boolean }>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/deliverables/${deliverableId}`, {
      method: "DELETE",
      headers: { "x-admin-token": getAdminToken() },
    }),
  );
}

// ── Library / Setup types ─────────────────────────────────────────────────

export interface SetupInitiativeType {
  id: number;
  key: string;
  labelAr: string;
  labelEn: string;
  order: number;
}

export interface SetupTrack {
  id: number;
  key: string;
  labelAr: string;
  labelEn: string;
  order: number;
}

export interface SetupConfig {
  types: SetupInitiativeType[];
  tracks: SetupTrack[];
}

export interface ApiLibraryRelation {
  id: number;
  resourceId: number;
  relationType: string;
  relationKey: string;
}

export interface ApiLibraryBlock {
  id: number;
  resourceId: number;
  blockType: "text" | "video" | "link" | "divider";
  content: Record<string, unknown>;
  order: number;
  createdAt: string;
}

export interface ApiLibraryResource {
  id: number;
  sectionId: number;
  titleAr: string;
  titleEn: string;
  description: string;
  resourceType: string;
  url: string | null;
  order: number;
  relations: ApiLibraryRelation[];
  blocks?: ApiLibraryBlock[];
}

export interface ApiLibrarySection {
  id: number;
  titleAr: string;
  titleEn: string;
  icon: string;
  color: string;
  order: number;
  isGeneral: boolean;
  resources: ApiLibraryResource[];
}

export interface ApiLibraryGroup {
  section: Omit<ApiLibrarySection, "resources">;
  resources: ApiLibraryResource[];
}

export interface ApiDashboardLibrary {
  general: ApiLibraryGroup[];
  personalized: ApiLibraryGroup[];
}

// ── Setup config ──────────────────────────────────────────────────────────

export async function fetchSetupConfig(): Promise<SetupConfig> {
  return json<SetupConfig>(await fetch(`${BASE}/setup/config`));
}

// ── Admin: setup types ────────────────────────────────────────────────────

export async function adminFetchSetupTypes(): Promise<SetupInitiativeType[]> {
  return json<SetupInitiativeType[]>(await fetch(`${BASE}/admin/setup/initiative-types`, {
    headers: { "x-admin-token": getAdminToken() },
  }));
}

export async function adminCreateSetupType(payload: { key: string; labelAr: string; labelEn?: string; order?: number }): Promise<SetupInitiativeType> {
  return json<SetupInitiativeType>(await fetch(`${BASE}/admin/setup/initiative-types`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
    body: JSON.stringify(payload),
  }));
}

export async function adminUpdateSetupType(id: number, payload: Partial<{ key: string; labelAr: string; labelEn: string; order: number }>): Promise<SetupInitiativeType> {
  return json<SetupInitiativeType>(await fetch(`${BASE}/admin/setup/initiative-types/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
    body: JSON.stringify(payload),
  }));
}

export async function adminDeleteSetupType(id: number): Promise<void> {
  const res = await fetch(`${BASE}/admin/setup/initiative-types/${id}`, {
    method: "DELETE",
    headers: { "x-admin-token": getAdminToken() },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

// ── Admin: setup tracks ───────────────────────────────────────────────────

export async function adminFetchSetupTracks(): Promise<SetupTrack[]> {
  return json<SetupTrack[]>(await fetch(`${BASE}/admin/setup/tracks`, {
    headers: { "x-admin-token": getAdminToken() },
  }));
}

export async function adminCreateSetupTrack(payload: { key: string; labelAr: string; labelEn?: string; order?: number }): Promise<SetupTrack> {
  return json<SetupTrack>(await fetch(`${BASE}/admin/setup/tracks`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
    body: JSON.stringify(payload),
  }));
}

export async function adminUpdateSetupTrack(id: number, payload: Partial<{ key: string; labelAr: string; labelEn: string; order: number }>): Promise<SetupTrack> {
  return json<SetupTrack>(await fetch(`${BASE}/admin/setup/tracks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
    body: JSON.stringify(payload),
  }));
}

export async function adminDeleteSetupTrack(id: number): Promise<void> {
  const res = await fetch(`${BASE}/admin/setup/tracks/${id}`, {
    method: "DELETE",
    headers: { "x-admin-token": getAdminToken() },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

// ── Admin: library sections ───────────────────────────────────────────────

export async function adminFetchLibrarySections(): Promise<ApiLibrarySection[]> {
  return json<ApiLibrarySection[]>(await fetch(`${BASE}/admin/library/sections`, {
    headers: { "x-admin-token": getAdminToken() },
  }));
}

export async function adminCreateLibrarySection(payload: {
  titleAr: string; titleEn?: string; icon?: string; color?: string; order?: number; isGeneral?: boolean;
}): Promise<ApiLibrarySection> {
  return json<ApiLibrarySection>(await fetch(`${BASE}/admin/library/sections`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
    body: JSON.stringify(payload),
  }));
}

export async function adminUpdateLibrarySection(id: number, payload: Partial<{
  titleAr: string; titleEn: string; icon: string; color: string; order: number; isGeneral: boolean;
}>): Promise<ApiLibrarySection> {
  return json<ApiLibrarySection>(await fetch(`${BASE}/admin/library/sections/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
    body: JSON.stringify(payload),
  }));
}

export async function adminDeleteLibrarySection(id: number): Promise<void> {
  const res = await fetch(`${BASE}/admin/library/sections/${id}`, {
    method: "DELETE",
    headers: { "x-admin-token": getAdminToken() },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

// ── Admin: library resources ──────────────────────────────────────────────

export async function adminCreateLibraryResource(payload: {
  sectionId: number; titleAr: string; titleEn?: string; description?: string;
  resourceType?: string; url?: string | null; order?: number;
  relations?: { relationType: string; relationKey: string }[];
}): Promise<ApiLibraryResource> {
  return json<ApiLibraryResource>(await fetch(`${BASE}/admin/library/resources`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
    body: JSON.stringify(payload),
  }));
}

export async function adminUpdateLibraryResource(id: number, payload: Partial<{
  titleAr: string; titleEn: string; description: string; resourceType: string;
  url: string | null; order: number; relations: { relationType: string; relationKey: string }[];
}>): Promise<ApiLibraryResource> {
  return json<ApiLibraryResource>(await fetch(`${BASE}/admin/library/resources/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
    body: JSON.stringify(payload),
  }));
}

export async function adminDeleteLibraryResource(id: number): Promise<void> {
  const res = await fetch(`${BASE}/admin/library/resources/${id}`, {
    method: "DELETE",
    headers: { "x-admin-token": getAdminToken() },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

// ── Admin: library resource blocks ────────────────────────────────────────

export async function adminFetchResourceBlocks(resourceId: number): Promise<ApiLibraryBlock[]> {
  return json<ApiLibraryBlock[]>(await fetch(`${BASE}/admin/library/resources/${resourceId}/blocks`, {
    headers: { "x-admin-token": getAdminToken() },
  }));
}

export async function adminCreateResourceBlock(resourceId: number, payload: {
  blockType: string; content?: Record<string, unknown>; order?: number;
}): Promise<ApiLibraryBlock> {
  return json<ApiLibraryBlock>(await fetch(`${BASE}/admin/library/resources/${resourceId}/blocks`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
    body: JSON.stringify(payload),
  }));
}

export async function adminUpdateResourceBlock(resourceId: number, blockId: number, payload: {
  content?: Record<string, unknown>; order?: number;
}): Promise<ApiLibraryBlock> {
  return json<ApiLibraryBlock>(await fetch(`${BASE}/admin/library/resources/${resourceId}/blocks/${blockId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
    body: JSON.stringify(payload),
  }));
}

export async function adminDeleteResourceBlock(resourceId: number, blockId: number): Promise<void> {
  const res = await fetch(`${BASE}/admin/library/resources/${resourceId}/blocks/${blockId}`, {
    method: "DELETE",
    headers: { "x-admin-token": getAdminToken() },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

// ── Dashboard library endpoint ────────────────────────────────────────────

export async function fetchDashboardLibrary(dashboardId: number): Promise<ApiDashboardLibrary> {
  return json<ApiDashboardLibrary>(await fetch(`${BASE}/initiative-dashboard/${dashboardId}/library`, {
    headers: { "x-user-token": getUserToken(), "x-admin-token": getAdminToken() },
  }));
}

export async function adminSetFinanceSheetUrl(dashboardId: number, url: string | null): Promise<{ financeSheetUrl: string | null }> {
  return json<{ financeSheetUrl: string | null }>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/finance-sheet`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify({ url }),
    }),
  );
}

export async function submitDeliverable(dashboardId: number, deliverableId: number, payload: {
  submittedText?: string;
  submittedFileUrl?: string;
  submittedLinkUrl?: string;
  submittedNote?: string;
}): Promise<ApiDeliverableSubmission> {
  return json<ApiDeliverableSubmission>(
    await fetch(`${BASE}/initiative-dashboard/${dashboardId}/deliverables/${deliverableId}/submit`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-user-token": getUserToken() },
      body: JSON.stringify(payload),
    }),
  );
}

export async function adminReviewDeliverable(dashboardId: number, deliverableId: number, payload: {
  action: "approve" | "reject" | "revision";
  reviewNote?: string;
}): Promise<ApiDeliverableSubmission> {
  return json<ApiDeliverableSubmission>(
    await fetch(`${BASE}/admin/initiative-dashboards/${dashboardId}/deliverables/${deliverableId}/review`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(payload),
    }),
  );
}
