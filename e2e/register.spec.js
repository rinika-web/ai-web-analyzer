import { test, expect } from '@playwright/test';

test.describe('Registration page', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/register');
  });

  test('should display registration form', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Create Account' })
    ).toBeVisible();

    await expect(page.getByPlaceholder('Name')).toBeVisible();
    await expect(page.getByPlaceholder('Email')).toBeVisible();
    await expect(page.getByPlaceholder('Password')).toBeVisible();

    await expect(
      page.getByRole('button', { name: 'Register' })
    ).toBeVisible();

    await expect(
      page.getByRole('link', { name: 'Login' })
    ).toHaveAttribute('href', '/login');
  });

  test('should display API validation error', async ({ page }) => {

    await page.route('**/api/auth/register', async route => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Name is required'
        })
      });
    });

    await page.getByPlaceholder('Name').fill('Test User');
    await page.getByPlaceholder('Email').fill('test@example.com');
    await page.getByPlaceholder('Password').fill('password123');

    await page.getByRole('button', { name: 'Register' }).click();

    await expect(
      page.getByText('Name is required')
    ).toBeVisible();
  });

  test('should handle duplicate email', async ({ page }) => {

    await page.route('**/api/auth/register', async route => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'User already exists'
        })
      });
    });

    await page.getByPlaceholder('Name').fill('Test User');
    await page.getByPlaceholder('Email').fill('existing@example.com');
    await page.getByPlaceholder('Password').fill('password123');

    await page.getByRole('button', { name: 'Register' }).click();

    await expect(
      page.getByText('User already exists')
    ).toBeVisible();
  });

  test('should register successfully and store JWT', async ({ page }) => {

    const mockToken = 'mock-registration-jwt-123';

    await page.route('**/api/auth/register', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          message: 'User created',
          token: mockToken
        })
      });
    });

    await page.getByPlaceholder('Name').fill('Test User');
    await page.getByPlaceholder('Email').fill('test@example.com');
    await page.getByPlaceholder('Password').fill('password123');

    await page.getByRole('button', { name: 'Register' }).click();

    await expect(page).toHaveURL(/\/home$/);

    const storedToken = await page.evaluate(() =>
      localStorage.getItem('token')
    );

    expect(storedToken).toBe(mockToken);
  });

});