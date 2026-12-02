// Shared setup for the existing optional-privacy/timer regression suites.
// The workshop browser suite separately observes incomplete state, movement,
// recovery, all consequences, input methods, and authored assembly exports.
export async function completeWorkshop(page, {optionalMystery = false, position = 'beside'} = {}) {
  const click = action => page.locator(`[data-action="${action}"]`).click();
  await click('example-object'); await click('contribute'); await click('ready-build-b');
  await click('example-object'); await click('contribute');
  await page.locator(`[data-action="arrange"][data-position="${position}"]`).click();
  await click('test-invention'); await click('seal-invention');
  if (optionalMystery) await click('start-mystery');
}
