import type { Slide } from "@/types/blocks";
import type { NewsArticle } from "@workspace/api-zod";

const BASE = "/api";

const ADMIN_TOKEN_KEY = "k_admin_token";

export function getAdminToken(): string {
  return localStorage.getItem(ADMIN_TOKEN_KEY) ?? "";
}

export function clearAdminToken(): void {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function json<T>(res: Response): Promise<T> {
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

export async function checkUserSubmission(userId: number): Promise<{ hasSubmission: boolean; initiativeId: number | null }> {
  const res = await fetch(`${BASE}/initiatives/check-user?userId=${userId}`);
  return res.json() as Promise<{ hasSubmission: boolean; initiativeId: number | null }>;
}

export async function fetchInitiatives(): Promise<ApiInitiative[]> {
  return json<ApiInitiative[]>(await fetch(`${BASE}/initiatives`));
}

export async function submitInitiative(payload: CreateInitiativePayload): Promise<ApiInitiative> {
  return json<ApiInitiative>(
    await fetch(`${BASE}/initiatives`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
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
  email: string;
  phone: string;
  position: string | null;
  password: string | null;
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
  password?: string | null;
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

export interface CreateUserPayload {
  firstName: string;
  lastName: string;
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

export async function adminLogin(username: string, password: string): Promise<string> {
  const data = await json<{ token: string }>(
    await fetch(`${BASE}/admin/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    }),
  );
  localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
  return data.token;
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
