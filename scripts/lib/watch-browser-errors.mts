export async function watchBrowserErrors(page: {on:(event:string,handler:(error:Error)=>void)=>void;exposeFunction:(name:string,handler:(message:string)=>number)=>Promise<void>;addInitScript:(script:()=>void)=>Promise<void>}, errors: string[]) {
  page.on('pageerror', (error: Error) => errors.push(error.message));
  // Chromium dispatches ResizeObserver delivery errors on window without
  // necessarily surfacing them as Playwright pageerror events.
  await page.exposeFunction('recordResizeError', (message: string) => errors.push(message));
  await page.addInitScript(() => {
    window.addEventListener('error', event => {
      if (/ResizeObserver loop/i.test(event.message)) window.recordResizeError?.(event.message);
    });
  });
}
