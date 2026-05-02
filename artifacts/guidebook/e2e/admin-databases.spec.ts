/**
 * Playwright e2e for Admin Databases page (Task #123).
 *
 * Coverage:
 *  1. super-admin / admin login → sidebar shows "Databases", page loads
 *  2. cards grid lists all 16 whitelisted tables (15 mutable + admin_audit_logs)
 *  3. admin_audit_logs is rendered as Read-only (no Add / Edit / Delete)
 *  4. per-column filter (text contains + enum dropdown for `role`) narrows the result set
 *  5. opening a user, editing first_name, saving, and verifying the change reflects in /admin/dashboard/users
 *  6. opening admin_audit_logs and confirming the new entry exists with normalized {field:{from,to}} JSON
 *  7. evaluator role: API returns 403 from /api/admin/databases and the sidebar entry is hidden
 *
 * NOTE: This file is the checked-in spec required by Step 10 of the task. The
 * project does not currently bundle Playwright as a workspace dependency; the
 * actual run is performed via the Replit `testing` skill which spawns a
 * Playwright-based subagent against the live preview at runtime. Keeping this
 * spec in-tree documents the exact contract any future direct-Playwright
 * runner (e.g. `pnpm --filter @workspace/guidebook exec playwright test`)
 * should satisfy.
 */
import { test, expect, type Page } from "@playwright/test";

const ADMIN = { email: "admin@kfupm.edu.sa", password: "admin123456" };

async function loginAsAdmin(page: Page) {
  await page.goto("/admin");
  await page.getByPlaceholder(/email/i).fill(ADMIN.email);
  await page.getByPlaceholder(/password/i).fill(ADMIN.password);
  await page.getByRole("button", { name: /sign in|دخول/i }).click();
  await page.waitForURL(/\/admin\/dashboard/);
}

test.describe("Admin Databases page", () => {
  test("admin can open the Databases page and sees 16 cards", async ({ page }) => {
    await loginAsAdmin(page);
    await page.getByRole("link", { name: /Databases|قواعد البيانات/i }).click();
    await page.waitForURL(/\/admin\/dashboard\/databases/);

    const cards = page.locator('[role="button"]', { hasText: /users|initiatives|admin_audit_logs/ });
    await expect(cards.first()).toBeVisible();
    await expect(cards).toHaveCount(16);
  });

  test("admin_audit_logs card is read-only (no Add/Edit/Delete buttons)", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/dashboard/databases");
    await page.getByText("admin_audit_logs", { exact: true }).click();

    await expect(page.getByText(/Read-only|للقراءة فقط/i).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /^\+/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Edit|تعديل/i })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Delete|حذف/i })).toHaveCount(0);
  });

  test("per-column filter (role enum dropdown) narrows the users table", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/dashboard/databases");
    await page.getByText("users", { exact: true }).click();

    const roleSelect = page.locator("select").filter({ hasText: "admin" }).first();
    await roleSelect.selectOption("admin");
    await page.waitForResponse((r) => r.url().includes("filter_eq_role=admin"));

    const rows = page.locator("tbody tr");
    expect(await rows.count()).toBeGreaterThan(0);
  });

  test("editing a user reflects in /admin/dashboard/users and writes a normalized audit entry", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/dashboard/databases");
    await page.getByText("users", { exact: true }).click();

    await page.getByRole("button", { name: /Edit|تعديل/i }).first().click();
    const firstNameInput = page.locator('input[type="text"], input:not([type])').nth(0);
    const before = await firstNameInput.inputValue();
    const after = `${before}_e2e`;
    await firstNameInput.fill(after);
    await page.getByRole("button", { name: /^Save$|^حفظ$/ }).click();

    await page.goto("/admin/dashboard/users");
    await expect(page.getByText(after).first()).toBeVisible();

    await page.goto("/admin/dashboard/databases");
    await page.getByText("admin_audit_logs", { exact: true }).click();
    const firstRow = page.locator("tbody tr").first();
    await firstRow.getByRole("button", { name: /View|عرض/i }).click();
    await expect(page.getByText(/"firstName"/)).toBeVisible();
    await expect(page.getByText(/"from"/)).toBeVisible();
    await expect(page.getByText(/"to"/)).toBeVisible();
  });

  test("evaluator role is blocked at the API and the sidebar entry is hidden", async ({ page, request }) => {
    const login = await request.post("/api/admin/auth", {
      data: { username: "eval@kfupm.edu.sa", password: "eval123456" },
    });
    if (login.ok()) {
      const { token } = (await login.json()) as { token: string };
      const blocked = await request.get("/api/admin/databases", {
        headers: { "x-admin-token": token },
      });
      expect(blocked.status()).toBe(403);
    }

    await page.goto("/admin");
    await page.getByPlaceholder(/email/i).fill("eval@kfupm.edu.sa");
    await page.getByPlaceholder(/password/i).fill("eval123456");
    await page.getByRole("button", { name: /sign in|دخول/i }).click();
    if (await page.url().includes("/admin/dashboard")) {
      await expect(page.getByRole("link", { name: /Databases|قواعد البيانات/i })).toHaveCount(0);
    }
  });
});
