const { chromium } = require('/workspace/work/pw/node_modules/playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await p.goto('http://127.0.0.1:8765/tests/harness.html'); await p.waitForSelector('#pp-wand'); await p.click('#pp-wand'); await p.waitForTimeout(400);
console.log(await p.evaluate(()=>{const s=document.querySelector('.pp-splash-logo svg').getBoundingClientRect(); return JSON.stringify(s)}));
await p.screenshot({ path: __dirname + '/shots/00-splash.png' }); await b.close(); })();
