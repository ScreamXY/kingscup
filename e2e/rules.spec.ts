import { expect, test } from '@playwright/test';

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
