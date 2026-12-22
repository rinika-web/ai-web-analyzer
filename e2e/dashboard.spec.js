import { test, expect } from '@playwright/test';

test.describe('Dashboard page', () => {

  test('should display dashboard data for authenticated user', async ({ page }) => {

    await page.addInitScript(() => {
      localStorage.setItem('token', 'mock-valid-jwt');
    });

    await page.route('**/api/dashboard', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          total: 10,
          averageScore: 85,
          recent: [
            {
              id: '1',
              url: 'https://example.com',
              createdAt: '2026-12-20T10:00:00.000Z',
              overallScore: 90,
              health: 'Good',
              grade: 'A'
            }
          ]
        })
      });
    });

    await page.goto('/home');

    await expect(
      page.getByRole('heading', { name: 'Welcome Back' })
    ).toBeVisible();

    await expect(page.getByText('10', { exact: true })).toBeVisible();

    await expect(page.getByText('85%', { exact: true })).toBeVisible();

    await expect(page.getByText('https://example.com')).toBeVisible();

  });


  test('should handle unauthorized dashboard response', async ({ page }) => {

    await page.addInitScript(() => {
      localStorage.setItem('token', 'invalid-jwt');
    });

    await page.route('**/api/dashboard', async route => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Invalid token'
        })
      });
    });

    await page.goto('/home');

    await expect(page).toHaveURL(/\/login$/);
  });

});