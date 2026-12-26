import { test, expect, type Page, type APIRequestContext } from "@playwright/test";

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? "";
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "";
const USER_EMAIL = process.env.E2E_USER_EMAIL ?? "";
const USER_PASSWORD = process.env.E2E_USER_PASSWORD ?? "";

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error("Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD.");

async function loginAdminViaApi(request: APIRequestContext): Promise<string> {
  const res = await request.post("/api/admin/auth", {
    data: { username: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  expect(res.ok()).toBeTruthy();
  const body = (await res.json()) as { token: string };
  return body.token;
}

async function seedAdminSession(page: Page, token: string): Promise<void> {
  await page.goto("/");
  await page.evaluate(
    ({ token, email }) => {
      window.localStorage.setItem("k_admin_auth", "true");
      window.localStorage.setItem("k_admin_token", token);
      window.localStorage.setItem("k_admin_role", "admin");
      window.localStorage.setItem("k_admin_name", email);
    },
    { token, email: ADMIN_EMAIL },
  );
}

test.describe("Admin Databases page", () => {
  test("lists 16 whitelisted tables, including admin_audit_logs", async ({ page, request }) => {
    const token = await loginAdminViaApi(request);
    await seedAdminSession(page, token);

    await page.goto("/admin/dashboard/databases");
    await expect(page.getByText("admin_audit_logs", { exact: true })).toBeVisible();
    await expect(page.getByText("users", { exact: true })).toBeVisible();

    const cards = page.locator('[data-admin-db-card]');
    const count = await cards.count();
    expect(count).toBeGreaterThanOrEqual(16);
  });

  test("admin_audit_logs is read-only (no Add / Edit / Delete actions)", async ({ page, request }) => {
    const token = await loginAdminViaApi(request);
    await seedAdminSession(page, token);

    await page.goto("/admin/dashboard/databases");
    await page.getByText("admin_audit_logs", { exact: true }).click();

    await expect(page.locator("table")).toBeVisible();
    await expect(page.getByRole("button", { name: /^\+/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Edit$|^تعديل$/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Delete$|^حذف$/ })).toHaveCount(0);
  });

  test("locked-field PATCH (id) is rejected with 400 by the API", async ({ request }) => {
    const token = await loginAdminViaApi(request);
    const res = await request.patch("/api/admin/databases/users/5", {
      headers: { "x-admin-token": token, "Content-Type": "application/json" },
      data: { id: 99 },
    });
    expect(res.status()).toBe(400);
    const body = (await res.json()) as { error: string };
    expect(body.error).toMatch(/Locked field/i);
  });

  test("filter_eq_role=admin narrows the users table to admins only", async ({ request }) => {
    const token = await loginAdminViaApi(request);
    const res = await request.get("/api/admin/databases/users?filter_eq_role=admin&pageSize=200", {
      headers: { "x-admin-token": token },
    });
    expect(res.ok()).toBeTruthy();
    const body = (await res.json()) as { rows: Array<{ role: string }> };
    expect(body.rows.length).toBeGreaterThan(0);
    for (const row of body.rows) expect(row.role).toBe("admin");
  });

  test("admin_audit_logs default sort is createdAt DESC and changes is jsonb", async ({ request }) => {
    const token = await loginAdminViaApi(request);
    const res = await request.get("/api/admin/databases/admin_audit_logs?pageSize=10", {
      headers: { "x-admin-token": token },
    });
    expect(res.ok()).toBeTruthy();
    const body = (await res.json()) as {
      rows: Array<{ createdAt: string; changes: unknown }>;
    };
    if (body.rows.length >= 2) {
      const first = new Date(body.rows[0]!.createdAt).getTime();
      const second = new Date(body.rows[1]!.createdAt).getTime();
      expect(first).toBeGreaterThanOrEqual(second);
    }
    if (body.rows.length >= 1) {
      const c = body.rows[0]!.changes;
      expect(c === null || typeof c === "object").toBeTruthy();
    }
  });

  test("editing a user firstName via the Databases page UI is reflected on /api/admin/users and writes a normalized audit row", async ({ page, request }) => {
    const token = await loginAdminViaApi(request);
    await seedAdminSession(page, token);

    const initial = await request.get("/api/admin/databases/users?filter_eq_role=admin&pageSize=1", {
      headers: { "x-admin-token": token },
    });
    expect(initial.ok()).toBeTruthy();
    const { rows } = (await initial.json()) as { rows: Array<{ id: number; firstName: string | null }> };
    expect(rows.length).toBeGreaterThan(0);
    const target = rows[0]!;
    const before = target.firstName ?? "";
    const after = `${before || "Admin"}_e2e`;

    try {
      await page.goto("/admin/dashboard/databases");
      await page.getByText("users", { exact: true }).first().click();
      await expect(page.locator("table")).toBeVisible();

      const targetRow = page.locator(`tr[data-row-id="${target.id}"]`);
      await expect(targetRow).toBeVisible({ timeout: 10_000 });
      await targetRow.locator("button[data-test-edit]").click();

      const firstNameInput = page.locator('input[data-test-field="firstName"]');
      await expect(firstNameInput).toBeVisible();
      await firstNameInput.fill(after);
      await page.locator("button[data-test-save]").click();

      await expect(page.locator("button[data-test-save]")).toHaveCount(0, { timeout: 10_000 });

      const usersList = await request.get("/api/admin/users", {
        headers: { "x-admin-token": token },
      });
      expect(usersList.ok()).toBeTruthy();
      const usersBody = (await usersList.json()) as {
        users?: Array<{ id: number; firstName?: string; first_name?: string }>;
      };
      const list =
        usersBody.users ?? (usersBody as unknown as Array<{ id: number; firstName?: string; first_name?: string }>);
      const updated = list.find((u) => u.id === target.id);
      expect(updated).toBeDefined();
      const updatedName = updated?.firstName ?? updated?.first_name;
      expect(updatedName).toBe(after);

      const audit = await request.get("/api/admin/databases/admin_audit_logs?pageSize=10", {
        headers: { "x-admin-token": token },
      });
      const { rows: auditRows } = (await audit.json()) as {
        rows: Array<{
          action: string;
          tableName: string;
          rowId: string;
          changes: Record<string, { from: unknown; to: unknown }>;
        }>;
      };
      const entry = auditRows.find(
        (r) => r.action === "update" && r.tableName === "users" && r.rowId === String(target.id),
      );
      expect(entry, "expected an audit row for the UI-driven user update").toBeDefined();
      expect(typeof entry!.changes).toBe("object");
      expect(entry!.changes.firstName).toBeDefined();
      expect(entry!.changes.firstName.from).toBe(before);
      expect(entry!.changes.firstName.to).toBe(after);
    } finally {
      await request.patch(`/api/admin/databases/users/${target.id}`, {
        headers: { "x-admin-token": token, "Content-Type": "application/json" },
        data: { firstName: before },
      });
    }
  });

  test("a normal user cannot sign in as admin or read /api/admin/databases", async ({ request }) => {
    test.skip(!USER_EMAIL || !USER_PASSWORD, "E2E_USER_EMAIL and E2E_USER_PASSWORD not set");
    const adminLogin = await request.post("/api/admin/auth", {
      data: { username: USER_EMAIL, password: USER_PASSWORD },
    });
    expect(adminLogin.ok()).toBeFalsy();

    const login = await request.post("/api/auth/user", {
      data: { email: USER_EMAIL, password: USER_PASSWORD },
    });
    expect(login.ok()).toBeTruthy();
    const { token } = (await login.json()) as { token: string };
    const blocked = await request.get("/api/admin/databases", { headers: { "x-admin-token": token } });
    expect(blocked.status()).toBe(401);
  });
});
