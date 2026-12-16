// Run axe-core on the live site's eight templates in three presentations, through Edge's DevTools protocol.
import { readFileSync, writeFileSync } from "node:fs";
const [, , axePath, outFile] = process.argv;
const AXE = readFileSync(axePath, "utf8");
const BASE = "https://clearcare.ie";
const TEMPLATES = [
  ["Home", "/"],
  ["Search", "/search"],
  ["County", "/nursing-homes/cavan"],
  ["Centre", "/nursing-homes/cavan/esker-lodge-nursing-home-135"],
  ["National figures", "/national-figures"],
  ["Compare", "/compare"],
  ["Guide", "/guides/getting-long-term-care"],
  ["Calculator", "/guides/fair-deal/calculator"],
];
const PRESENTATIONS = [
  ["Standard", `localStorage.setItem("theme","light"); localStorage.removeItem("design");`],
  ["Easier to read", `localStorage.setItem("theme","light"); localStorage.setItem("design","adult-centred");`],
  ["Dark mode", `localStorage.setItem("theme","dark"); localStorage.removeItem("design");`],
];
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tab = await (await fetch("http://127.0.0.1:9333/json/new?about:blank", { method: "PUT" })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expression, awaitPromise = false) => (await send("Runtime.evaluate", { expression, awaitPromise, returnByValue: true })).result;
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
const results = [];
for (const [pname, setup] of PRESENTATIONS) {
  await send("Page.navigate", { url: BASE + "/" });
  await sleep(3000);
  await evaluate(setup + " 1");
  for (const [tname, path] of TEMPLATES) {
    await send("Page.navigate", { url: BASE + path });
    await sleep(7000);
    const state = (await evaluate(`({design: document.documentElement.dataset.design || "standard", theme: document.documentElement.dataset.theme || "system"})`)).result.value;
    await evaluate(AXE + "; 1");
    const r = await evaluate(`axe.run(document, {runOnly: {type: "tag", values: ${JSON.stringify(TAGS)}}}).then(r => ({
      violations: r.violations.map(v => ({id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, targets: v.nodes.slice(0,3).map(n => n.target.join(" "))})),
      passes: r.passes.length, incomplete: r.incomplete.length, version: r.testEngine.version}))`, true);
    const v = r.result.value;
    results.push({ presentation: pname, template: tname, url: BASE + path, state, ...v });
    const serious = v.violations.filter((x) => x.impact === "critical" || x.impact === "serious").length;
    console.log(`${pname.padEnd(15)} ${tname.padEnd(17)} ${state.design}/${state.theme}  violations=${v.violations.length} (critical/serious=${serious}) passes=${v.passes}`);
  }
}
writeFileSync(outFile, JSON.stringify({ date: new Date().toISOString(), viewport: "1280x900", tags: TAGS, results }, null, 2));
ws.close();
await fetch(`http://127.0.0.1:9333/json/close/${tab.id}`);
