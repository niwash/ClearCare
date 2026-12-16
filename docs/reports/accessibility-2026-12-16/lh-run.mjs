// Lighthouse accessibility on the eight templates in three presentations, in the Edge already running on port 9333.
import { writeFileSync } from "node:fs";
import lighthouse from "lighthouse";
const [, , outFile] = process.argv;
const BASE = "https://clearcare.ie";
const TEMPLATES = [["Home", "/"], ["Search", "/search"], ["County", "/nursing-homes/cavan"], ["Centre", "/nursing-homes/cavan/esker-lodge-nursing-home-135"], ["National figures", "/national-figures"], ["Compare", "/compare"], ["Guide", "/guides/getting-long-term-care"], ["Calculator", "/guides/fair-deal/calculator"]];
const PRESENTATIONS = [
  ["Standard", `localStorage.setItem("theme","light"); localStorage.removeItem("design");`],
  ["Easier to read", `localStorage.setItem("theme","light"); localStorage.setItem("design","adult-centred");`],
  ["Dark mode", `localStorage.setItem("theme","dark"); localStorage.removeItem("design");`],
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function setStorage(js) {
  const tab = await (await fetch(`http://127.0.0.1:9333/json/new?${BASE}/`, { method: "PUT" })).json();
  await sleep(4000);
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  await new Promise((r) => { ws.addEventListener("message", r, { once: true }); ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression: js + " 1" } })); });
  ws.close();
  await fetch(`http://127.0.0.1:9333/json/close/${tab.id}`);
}
const results = [];
for (const [pname, js] of PRESENTATIONS) {
  await setStorage(js);
  for (const [tname, path] of TEMPLATES) {
    const r = await lighthouse(BASE + path, { port: 9333, output: "json", logLevel: "error", onlyCategories: ["accessibility"], disableStorageReset: true, formFactor: "mobile", screenEmulation: { mobile: true, width: 412, height: 823, deviceScaleFactor: 1.75, disabled: false } });
    const lhr = r.lhr;
    const score = Math.round(lhr.categories.accessibility.score * 100);
    const failed = Object.values(lhr.audits).filter((a) => a.score === 0 && a.scoreDisplayMode === "binary").map((a) => a.id);
    results.push({ presentation: pname, template: tname, url: BASE + path, accessibility: score, failedAudits: failed, lighthouse: lhr.lighthouseVersion });
    console.log(`${pname.padEnd(15)} ${tname.padEnd(17)} accessibility=${score} ${failed.length ? "failed: " + failed.join(",") : ""}`);
  }
}
writeFileSync(outFile, JSON.stringify({ date: new Date().toISOString(), preset: "mobile", results }, null, 2));
process.exit(0);
