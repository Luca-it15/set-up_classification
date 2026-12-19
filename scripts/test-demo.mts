import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";
import assert from "node:assert/strict";
import { watchBrowserErrors } from "./lib/watch-browser-errors.mts";
const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.AWDF_NODE_MODULES
    ? path.join(process.env.AWDF_NODE_MODULES, "playwright")
    : "playwright",
);
const browser = await chromium
  .launch()
  .catch(() => chromium.launch({ channel: "msedge" }));
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 950 },
  });
  const errors: string[] = [];
  await watchBrowserErrors(page, errors);
  page.setDefaultTimeout(7500);
  await page.goto(pathToFileURL(process.argv[2]).href);
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const ready = () =>
    page
      .locator(".awdf-flow-panel[aria-busy=false] .react-flow__edge-path")
      .first()
      .waitFor({ state: "attached" });
  await ready();
  assert.equal(await page.locator(".map-dates select option").count(), 3);
  for (const [code, label] of Object.entries({
    en: "Dependencies",
    fr: "Dépendances",
    pt: "Dependências",
    de: "Abhängigkeiten",
    es: "Dependencias",
    it: "Dipendenze",
  })) {
    await page.locator(".atlas-language").selectOption(code);
    if(code==="en")await page.locator(".atlas-category-list").getByText("Instructions",{exact:true}).waitFor();
    await page.getByRole("button", { name: label, exact: true }).waitFor();
    await page
      .locator("html[lang=" + code + "]")
      .waitFor({ state: "attached" });
  }
  await click("Minimappa");
  await page.locator(".react-flow__minimap").waitFor();
  await click("Minimappa");
  await click("Dipendenze");
  await ready();
  const labels = await page
    .locator(".react-flow__edge")
    .evaluateAll((nodes: Element[]) => nodes.map((n: Element) => n.getAttribute("aria-label")));
  assert(!labels.some((l: string|null) => l!.includes("Codex → copilot-instructions.md")));
  assert(labels.some((l: string|null) => l!.includes("AGENTS.md → copilot-instructions.md")));
  await page.locator(".atlas-visible-connections summary").click();
  await page
    .locator(".atlas-visible-connections button")
    .filter({ hasText: "AGENTS.md → copilot-instructions.md" })
    .first()
    .click();
  assert.match(
    await page.locator(".trace").innerText(),
    /Codex → AGENTS.md → copilot-instructions.md/,
  );
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    click("Esporta vista SVG"),
  ]);
  assert.equal(file.suggestedFilename(), "atlas.svg");
  await click("Presentazione");
  await page.keyboard.press("Escape");
  await click("Governance");
  await ready();
  await page.locator(".review-grid").waitFor();
  await page.locator(".map-dates select").selectOption("0");
  await ready();
  await page.locator(".map-dates select").selectOption("2");
  await ready();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(500);
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  );
  assert.deepEqual(errors, []);
  console.log(
    "Demo PASS: 6 locales, 3 snapshots, links, minimap, SVG, presentation, governance, mobile",
  );
} finally {
  await browser.close();
}
