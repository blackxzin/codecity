import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (e) => {
    console.error(e);
    errors.push(e);
  });
  await page.goto("http://127.0.0.1:4173");
  await page.waitForSelector(".tag");
  await page.waitForTimeout(600);
  await page.screenshot({ path: "demo.png" });
  await page.fill("#search", "checkout");
  await page.click("#list button");
  assert.match(await page.innerText("#detail"), /client.js/);
  await page.fill("#search", "");
  await page.click("#run");
  await page.waitForSelector("text=CONCLUÍDO");
  await page.click("#back");
  assert.match(await page.innerText("#status"), /INSERT/);
  await page.click("#replay");
  await page.waitForSelector("text=Pedido gravado");
  await page.check("#fail");
  await page.click("#run");
  await page.waitForSelector('#mode:text-is("ERRO")');
  assert.match(await page.innerText("#status"), /UNIQUE/);
  await page.click("#open");
  await page.setInputFiles("#files", "ui");
  await page.waitForSelector('#title:text("Análise estática")');
  assert.equal(await page.isVisible("#run"), false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click("#open");
  await page.click("#demo");
  await page.waitForSelector("#run");
  assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  if (process.env.LIVE) {
    await page.click("#open");
    await page.fill("#repo", process.env.LIVE);
    await page.click("#fetchRepo");
    await page.waitForSelector('#title:text("Análise estática")', {
      timeout: 60000,
    });
    console.log(await page.innerText("#stats"));
  }
  assert.deepEqual(errors, []);
  console.log("E2E OK");
} finally {
  await browser.close();
}
