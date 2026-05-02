import { test, expect, type Page, type APIRequestContext } from "@playwright/test";

const ADMIN_EMAIL = "admin@kfupm.edu.sa";
const ADMIN_PASSWORD = "admin123456";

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
      window.localStorage.setItem("k_admin_role", "super_admin");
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

  test("evaluator role cannot read /api/admin/databases (403)", async ({ request }) => {
    const login = await request.post("/api/admin/auth", {
      data: { username: "eval@kfupm.edu.sa", password: "eval123456" },
    });
    if (!login.ok()) test.skip(true, "evaluator account not provisioned in this environment");
    const { token } = (await login.json()) as { token: string };
    const blocked = await request.get("/api/admin/databases", {
      headers: { "x-admin-token": token },
    });
    expect(blocked.status()).toBe(403);
  });
});
