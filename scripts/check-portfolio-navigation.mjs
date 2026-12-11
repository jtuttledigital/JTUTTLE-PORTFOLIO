// Run with a local preview on PORTFOLIO_URL and headless Chrome on CDP_URL.
// Example: PORTFOLIO_URL=http://127.0.0.1:3000 CDP_URL=http://127.0.0.1:9222 node scripts/check-portfolio-navigation.mjs
import assert from "node:assert/strict";

const base = process.env.PORTFOLIO_URL || "http://127.0.0.1:3000";
const cdp = process.env.CDP_URL || "http://127.0.0.1:9222";
const target = await (await fetch(`${cdp}/json/new?${encodeURIComponent(base)}`, { method: "PUT" })).json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.addEventListener("open", resolve, { once: true }); socket.addEventListener("error", reject, { once: true }); });
let id = 0;
const pending = new Map();
socket.addEventListener("message", ({ data }) => {
  const message = JSON.parse(data);
  if (!pending.has(message.id)) return;
  const [resolve, reject] = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) reject(new Error(message.error.message));
  else resolve(message.result);
});
function send(method, params = {}) {
  return new Promise((resolve, reject) => { const key = ++id; pending.set(key, [resolve, reject]); socket.send(JSON.stringify({ id: key, method, params })); });
}
async function evaluate(expression) {
  const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
}
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(expression, label) {
  for (let i = 0; i < 60; i++) { if (await evaluate(expression)) return; await delay(100); }
  throw new Error(`Timed out: ${label}`);
}
async function navigate(url) { await send("Page.navigate", { url }); await delay(1000); }
try {
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  await navigate(`${base}/`);
  await until(`document.querySelector('main')?.dataset.portfolioReady==='true' && !!document.querySelector('#project-card-signal')`, "hydrated home card");
  await evaluate(`window.scrollTo({top:450,behavior:'instant'})`);
  await delay(200);
  const homeY = await evaluate(`window.scrollY`);
  await evaluate(`document.querySelector('#project-card-signal').click()`);
  await until(`document.querySelector('h1')?.textContent.trim()==='Signal'`, "open Signal");
  assert.match(await evaluate(`location.search`), /project=signal/);
  assert.equal(await evaluate(`document.querySelectorAll('main').length`), 1);
  await evaluate(`window.scrollTo({top:700,behavior:'instant'})`);
  await delay(250);
  const projectY = await evaluate(`window.scrollY`);
  await evaluate(`history.back()`);
  await until(`!!document.querySelector('#project-card-signal')`, "browser Back to grid");
  await delay(500);
  assert.ok(Math.abs((await evaluate(`scrollY`)) - homeY) < 4, "Back restores index scroll");
  assert.equal(await evaluate(`document.activeElement?.id`), "project-card-signal", "Back restores card focus");
  await evaluate(`history.forward()`);
  await until(`document.querySelector('h1')?.textContent.trim()==='Signal'`, "browser Forward to Signal");
  await delay(500);
  assert.ok(Math.abs((await evaluate(`scrollY`)) - projectY) < 4, "Forward restores project scroll");
  await send("Page.reload");
  await until(`document.querySelector('h1')?.textContent.trim()==='Signal'`, "refresh Signal");
  assert.match(await evaluate(`location.search`), /project=signal/);
  await evaluate(`document.querySelector('[aria-label="Close project"]').click()`);
  await until(`!!document.querySelector('#project-card-signal')`, "close project");
  await navigate(`${base}/?project=brand-designer`);
  await until(`document.querySelector('h1')?.textContent.trim()==='Brand Designer'`, "direct Brand Designer");
  await evaluate(`[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Back to projects')).click()`);
  await until(`!!document.querySelector('#project-card-brand-designer')`, "direct-link back control");
  assert.equal(await evaluate(`location.search`), "");
  await delay(300);
  assert.equal(await evaluate(`document.activeElement?.id`), "project-card-brand-designer", "direct-link back restores card focus");
  await navigate(`${base}/?project=not-a-project`);
  await until(`document.querySelector('[role="status"]')?.textContent.includes('could not be found')`, "invalid project recovery");
  assert.equal(await evaluate(`location.search`), "");
  await navigate(`${base}/?project=`);
  await until(`document.querySelector('[role="status"]')?.textContent.includes('could not be found')`, "empty project recovery");
  assert.equal(await evaluate(`location.search`), "");
  console.log("PASS: project URL, direct load, refresh, Back/Forward, scroll and focus restoration, close, back control, and invalid project recovery");
} finally {
  socket.close();
  await fetch(`${cdp}/json/close/${target.id}`).catch(() => {});
}
