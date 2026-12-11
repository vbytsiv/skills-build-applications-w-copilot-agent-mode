import { expect, test } from '@playwright/test';

test('activities render seeded data', async ({ page }) => {
  await page.goto('/activities');
  await expect(page.getByRole('listitem').filter({ hasText: 'run' })).toBeVisible();
});

test('activities show an empty state', async ({ page }) => {
  await page.route('**/api/**', (route) => route.fulfill({ json: { activities: [] } }));
  await page.goto('/activities');
  await expect(page.getByText('No activities yet.')).toBeVisible();
});

test('activities announce API errors', async ({ page }) => {
  await page.route('**/api/**', (route) => route.fulfill({ status: 500 }));
  await page.goto('/activities');
  await expect(page.getByRole('alert')).toHaveText('Unable to load activities.');
});

test('teams render seeded mascots and member counts', async ({ page }) => {
  await page.goto('/teams');
  await expect(page.getByRole('listitem').filter({ hasText: 'Octocats' })).toHaveText('Octocats (Mona) — 1 member');
  await expect(page.getByRole('listitem').filter({ hasText: 'Robocats' })).toHaveText('Robocats (Hubot) — 1 member');
});

test('leaderboard sorts seeded teams by points', async ({ page }) => {
  await page.goto('/leaderboard');
  const entries = page.getByRole('listitem');
  await expect(entries).toHaveText(['Octocats — 40 pts', 'Robocats — 25 pts']);
});

test('workouts use the real suggestions service for Mona', async ({ page }) => {
  const response = page.waitForResponse((response) =>
    response.url().endsWith('/api/workouts/suggestions/mona%40example.com') && response.status() === 200,
  );
  await page.goto('/workouts');
  await response;
  await expect(page.getByRole('listitem').filter({ hasText: 'Intervals' })).toContainText(/endurance/i);
});

test('navigation redirects home and visits every section', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/activities$/);
  await expect(page.getByRole('heading', { name: 'Activities', exact: true })).toBeVisible();

  const navigation = page.getByRole('navigation', { name: 'OctoFit sections' });
  for (const [name, path] of [
    ['Teams', '/teams'],
    ['Leaderboard', '/leaderboard'],
    ['Workout suggestions', '/workouts'],
    ['Activities', '/activities'],
  ]) {
    await navigation.getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
});
