import { test, expect } from '@playwright/test';

test.describe('Login page', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('should display login form', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    await expect(page.getByPlaceholder('Email')).toBeVisible();
    await expect(page.getByPlaceholder('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Register' }))
      .toHaveAttribute('href', '/register');
  });

  test('should show validation error when fields are empty', async ({ page }) => {
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(
      page.getByText('Please enter your email and password')
    ).toBeVisible();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.route('**/api/auth/login', async route => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid credentials' })
      });
    });

    await page.getByPlaceholder('Email').fill('wrong@example.com');
    await page.getByPlaceholder('Password').fill('wrongpassword');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(
      page.getByText('Invalid email or password. Please try again.')
    ).toBeVisible();
  });

  test('should login successfully and store JWT', async ({ page }) => {
    const mockToken = 'mock-jwt-token-123';

    await page.route('**/api/auth/login', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          message: 'Login successful',
          token: mockToken
        })
      });
    });

    await page.getByPlaceholder('Email').fill('test@example.com');
    await page.getByPlaceholder('Password').fill('password123');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/\/home$/);

    const storedToken = await page.evaluate(() =>
      localStorage.getItem('token')
    );

    expect(storedToken).toBe(mockToken);
  });

});