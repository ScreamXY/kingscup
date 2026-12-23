import { expect, test } from '@playwright/test';

test('flips a card to reveal its rule', async ({ page }) => {
  await page.goto('/home');

  const king = page.getByRole('main').getByTestId('card-hearts_king');
  await expect(king).toHaveAttribute('aria-pressed', 'false');

  await king.click();
  await expect(king).toHaveAttribute('aria-pressed', 'true');
});
