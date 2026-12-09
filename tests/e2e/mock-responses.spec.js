import {expect, test} from '@playwright/test';
import {installNetworkMocks} from './mocks.js';

test.beforeEach(async ({page}) => {
  await installNetworkMocks(page);
});

test('registering prompts the user to confirm email before sign-in', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByText('Sign in / Register ▾').click();
  await page.getByRole('button', {name: 'Register', exact: true}).click();

  await page.getByLabel('Username').fill('test-user');
  await page.getByLabel('Name', {exact: true}).fill('Test User');
  await page.getByLabel('Email').fill('test@example.invalid');
  await page.getByLabel('Password').fill('not-a-real-password');
  await page.getByRole('button', {name: 'Register', exact: true}).click();

  await expect(
    page.getByText('Check your email to confirm your account, then sign in.'),
  ).toBeVisible();

  await page
    .getByRole('button', {name: 'I already have an account'})
    .click();
  await page.getByLabel('Email').fill('test@example.invalid');
  await page.getByLabel('Password').fill('not-a-real-password');
  await page.getByRole('button', {name: 'Sign in', exact: true}).click();

  await expect(page.getByRole('alert')).toHaveText('Email not confirmed');
});

test('menu displays mocked API data and adds it to the cart', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('navigation', {name: 'MainNavigation'})
    .getByRole('link', {name: 'Menu', exact: true})
    .click();

  await expect(page.getByRole('heading', {name: 'Test pizza'})).toBeVisible();
  await page.getByRole('button', {name: 'Increase Test pizza quantity'}).click();
  await page.getByRole('button', {name: 'Add to cart'}).click();

  await expect(page.getByRole('status')).toHaveText('Added 2 × Test pizza to cart.');
  await expect(
    page.getByRole('link', {name: 'Cart (2)', exact: true}),
  ).toBeVisible();
});
