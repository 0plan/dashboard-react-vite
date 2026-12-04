import { expect, test } from '@playwright/test';

test.use({ locale: 'en-US' });

test('collapsed navigation, a paid order, and sales totals stay in sync', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/manage/sales/summary');
  await expect(page).toHaveURL(/\/login$/);
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Wait for dashboard to load
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto('/manage/sales/summary');

  // Collapse sidebar using the trigger button
  const sidebarTrigger = page.locator('[data-sidebar="trigger"]');
  await expect(sidebarTrigger).toHaveAttribute('aria-label', 'Collapse sidebar');
  await sidebarTrigger.click();

  // Verify sidebar is collapsed (icon-only state) - check peer wrapper attribute
  const sidebarPeer = page.locator('[data-slot="sidebar"][data-collapsible="icon"]');
  await expect(sidebarPeer).toHaveAttribute('data-state', 'collapsed');
  // Also verify trigger label changed
  await expect(sidebarTrigger).toHaveAttribute('aria-label', 'Expand sidebar');

  await page.reload();

  // Verify sidebar stays collapsed after reload
  await expect(page.locator('[data-slot="sidebar"][data-collapsible="icon"]')).toHaveAttribute('data-state', 'collapsed');
  await expect(page.locator('[data-sidebar="trigger"]')).toHaveAttribute('aria-label', 'Expand sidebar');

  // Expand sidebar to navigate
  await sidebarTrigger.click();
  await expect(sidebarTrigger).toHaveAttribute('aria-label', 'Collapse sidebar');

  // Navigate to orders page
  await page.getByRole('link', { name: 'Orders' }).click();
  await expect(page.getByRole('heading', { name: 'Orders' })).toBeVisible();

  // Mark order as paid
  await page.getByRole('button', { name: 'Mark as paid · O-208' }).click();
  await expect(page.getByRole('row').filter({ hasText: 'O-208' })).toContainText('Paid');

  // Go back to summary
  await page.getByRole('link', { name: 'Sales summary' }).click();
  // Wait for metrics to load
  await expect(page.locator('.console-counts')).toBeVisible();
  await expect(page.locator('.console-counts dd')).toHaveText(['₩294,000', '6']);

  // Sign out and sign in again
  await page.getByRole('button', { name: 'Sign Out' }).click();
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.locator('.console-queue strong')).toHaveText(['2', '1', '1']);
});

test('the mobile drawer opens, discloses children, and closes after navigation', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Wait for dashboard to load
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto('/dashboard');

  // Wait until the responsive hook has switched to the mobile drawer.
  await expect(page.locator('[data-slot="sidebar"]')).toHaveCount(0, { timeout: 5000 });

  // Open mobile sidebar using the trigger button
  const sidebarTrigger = page.locator('[data-sidebar="trigger"]');
  await sidebarTrigger.click();

  // The mobile drawer is a Sheet dialog
  const drawer = page.locator('[role="dialog"][data-mobile="true"]');
  await expect(drawer).toBeVisible({ timeout: 10000 });

  // Find the Site management group button; groups start expanded
  const group = drawer.locator('button[data-sidebar="menu-button"]').filter({ hasText: 'Site management' });
  const settings = drawer.getByRole('link', { name: 'Site settings' });
  await expect(settings).toBeVisible();

  // Collapse, then expand again
  await group.click();
  await expect(settings).toBeHidden();
  await group.click();
  await expect(settings).toBeVisible();

  // Navigate; the drawer closes on mobile
  await settings.click();
  await expect(drawer).toBeHidden({ timeout: 10000 });

  // Verify settings page loaded
  await page.getByLabel('Site display name').fill('Sample storefront');
  await page.getByRole('button', { name: 'Save settings' }).click();
  await page.reload();
  await expect(page.getByLabel('Site display name')).toHaveValue('Sample storefront');
});
