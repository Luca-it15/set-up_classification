export async function watchBrowserErrors(page, errors) {
  page.on('pageerror', error => errors.push(error.message));
  // Chromium dispatches ResizeObserver delivery errors on window without
  // necessarily surfacing them as Playwright pageerror events.
  await page.exposeFunction('recordResizeError', message => errors.push(message));
  await page.addInitScript(() => {
    window.addEventListener('error', event => {
      if (/ResizeObserver loop/i.test(event.message)) window.recordResizeError(event.message);
    });
  });
}
