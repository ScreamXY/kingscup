import { Page, expect, test } from '@playwright/test';

const longRule = {
  title: 'A long custom title that needs more than one line',
  text: 'Everyone has to do this. '.repeat(30) + 'Donaudampfschifffahrt'.repeat(8),
};

for (const viewport of [
  { width: 320, height: 640 },
  { width: 1366, height: 850 },
]) {
  test(`every rule is readable by keyboard at ${viewport.width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize(viewport);
    await page.addInitScript(
      (rule) => localStorage.setItem('rules', JSON.stringify({ three: rule, king: rule })),
      longRule,
    );
    await page.goto('/rules');

    const texts = page.getByRole('main').getByTestId('rule-text');
    await expect(texts).toHaveCount(14);
    await expect(texts.last()).toHaveText(longRule.text);
    // Normal text size, not scaled down, and nothing is cut off or scrolls on its own.
    const problems = await texts.evaluateAll(
      (elements) =>
        elements.filter((element) => {
          const row = element.closest('.rules__row');
          return (
            element.getBoundingClientRect().bottom > (row?.getBoundingClientRect().bottom ?? 0) ||
            element.scrollWidth > element.clientWidth ||
            parseFloat(getComputedStyle(element).fontSize) < 16 ||
            getComputedStyle(element).overflow !== 'visible'
          );
        }).length,
    );
    expect(problems).toBe(0);

    // The page needs a focusable element, or some browsers cannot scroll it by keyboard.
    await page.getByRole('main').getByRole('link', { name: 'settings' }).focus();
    // Press again if the page grew because the fonts loaded late.
    await expect(async () => {
      await page.keyboard.press('End');
      await expect(texts.last()).toBeInViewport({ timeout: 500 });
      const isAtEnd = await page
        .locator('.shell__content')
        .evaluate((el) => Math.ceil(el.scrollTop + el.clientHeight) >= el.scrollHeight);
      expect(isAtEnd).toBe(true);
    }).toPass({ timeout: 5000 });
  });
}

/** Saves house rules and a game with the two of spades in play. */
function seedGame(page: Page, rules: Record<string, typeof longRule>) {
  return page.addInitScript((saved) => {
    localStorage.setItem('rules', JSON.stringify(saved));
    localStorage.setItem(
      'game',
      JSON.stringify({ deck: ['spades_two', 'hearts_three'], drawnCount: 1 }),
    );
  }, rules);
}

test('line breaks in a custom rule are shown everywhere', async ({ page }) => {
  const text = 'First line.\nSecond line.';
  await seedGame(page, { two: { title: 'Two lines', text } });
  const main = page.getByRole('main');

  await page.goto('/rules');
  const listed = main.getByTestId('rule-text').filter({ hasText: 'First line.' });
  // `innerText` is what the browser shows; `toHaveText` would ignore line breaks.
  expect(await listed.innerText()).toBe(text);

  await page.goto('/game');
  await page.getByTestId('resume-game').click();
  expect(await main.locator('.game__decree-text').innerText()).toBe(text);
  await main.getByTestId('card-spades_two').click();
  const back = main.locator('.card__text');
  await expect(back).toBeVisible();
  expect(await back.innerText()).toBe(text);
});

test('a very long word in a custom rule does not overflow the game page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const rule = { ...longRule, title: 'Donaudampfschifffahrt'.repeat(4) };
  await seedGame(page, { two: rule, five: rule });
  const main = page.getByRole('main');

  await page.goto('/game');
  await page.getByTestId('resume-game').click();
  await main.getByTestId('card-spades_two').click();
  for (const text of [main.locator('.game__decree-text'), main.locator('.card__text')]) {
    await expect(text).toBeVisible();
    expect(await text.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  // The panel grows with its text, so also check that the page does not scroll sideways.
  const content = page.locator('.shell__content');
  expect(await content.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});
