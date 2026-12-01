import { expect, test } from "@playwright/test";

test.describe("Consent flow", () => {
  test("consent is protected and redirects unauthenticated users to login", async ({ page }) => {
    await page.goto("/consent");

    await expect(page).toHaveURL(/\/login(?:\?.*)?$/);
    await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible();
  });

  test("login page links to registration", async ({ page }) => {
    await page.goto("/login");

    await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await page.getByRole("link", { name: /create one/i }).click();
    await expect(page).toHaveURL(/\/register$/);
  });

  test("registration page links back to login", async ({ page }) => {
    await page.goto("/register");

    await expect(page.getByRole("heading", { name: /create your account/i })).toBeVisible();
    await expect(page.getByLabel(/display name/i)).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await page.getByRole("link", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
});