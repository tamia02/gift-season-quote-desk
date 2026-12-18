import puppeteer from "puppeteer-core";
import fs from "node:fs";
const OUT = process.env.OUT_DIR || "./frames";
fs.mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--window-size=1500,900"],
  defaultViewport: { width: 1500, height: 860 },
});
const page = await browser.newPage();
const shot = async (n) => { await page.screenshot({ path: `${OUT}/${n}.png` }); console.log("shot", n); };
await page.goto("http://localhost:8099/", { waitUntil: "networkidle0" });
await new Promise(r => setTimeout(r, 800));
await shot("01-empty");

const setVal = async (sel, val) => {
  await page.$eval(sel, (el, v) => {
    el.value = String(v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, val);
};
const fill = async (cust, desc, qty, price, rush) => {
  await setVal('input[name=customer]', cust);
  await setVal('input[name=desc]', desc);
  await setVal('input[name=qty]', qty);
  await setVal('input[name=price]', price);
  const checked = await page.$eval('input[name=rush]', el => el.checked);
  if (rush !== checked) await page.click('input[name=rush]');
};
await fill("Frostline Events", "Custom gift boxes", 20, 45, true);
await shot("02-filled");
await page.click('button[type=submit]');
await new Promise(r => setTimeout(r, 1200));
await shot("03-first-quote");
await fill("Marigold Cafe", "Festive hampers", 12, 30, false);
await page.click('button[type=submit]');
await new Promise(r => setTimeout(r, 1000));
await fill("Night Owl Studio", "Printed cards", 250, 1.2, false);
await page.click('button[type=submit]');
await new Promise(r => setTimeout(r, 1200));
await shot("04-three");
await page.evaluate(() => { window.prompt = () => "Called Marigold Cafe - splitting the quote into two deliveries, sending revision today."; });
const btns = await page.$$('button.small');
if (btns[1]) { await btns[1].click(); await new Promise(r => setTimeout(r, 1200)); }
await shot("05-followup");
await page.goto("http://localhost:8099/debug/table", { waitUntil: "networkidle0" });
await new Promise(r => setTimeout(r, 600));
await shot("06-dynamodb-table");
await browser.close();
