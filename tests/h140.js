// v1.4.0 测试公用：手机模拟器（小米浏览器 UA，393×873，触摸）+ 页面操作小工具
const { chromium } = require('/workspace/work/pw/node_modules/playwright');
const fs = require('fs');
const OUT = __dirname + '/shots/'; fs.mkdirSync(OUT, { recursive: true });
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
const UA = 'Mozilla/5.0 (Linux; U; Android 12; zh-cn; 2201123C Build/SKQ1.211006.001) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/89.0.4389.116 Mobile Safari/537.36 XiaoMi/MiuiBrowser/16.5.10';
const setup = () => {
  __ES.st_pickphone = Object.assign(__ES.st_pickphone || {}, { lock: false, splash: false, sound: true });
  // 固定 context（这样测试里可以往酒馆聊天追加消息）
  const c0 = window.SillyTavern.getContext(); window.SillyTavern.getContext = () => c0; window.__c0 = c0;
  window.__ppMoSpeed = window.__ppMoSpeed || 60;   // 1.4.3 朋友圈互动按时间陆续出现：测试里加速 60 倍
  const m = window.__ppMock; window.__replies = []; window.__R = []; window.__mo = [];
  window.__ppMock = async (sys, u, ov) => {
    if (/【母语识别】/.test(u)) return '{"native":"中文","sure":true}';
    if (/接下来的回复/.test(u)) {
      window.__replies.push(u);
      await new Promise(r => setTimeout(r, 900));
      if (/群聊「/.test(u)) return '老周：收到\n小李：好的好的';
      return window.__R.length ? window.__R.shift() : (/和「老周」/.test(u) ? '老周：好的沈队' : /和「妈」/.test(u) ? '妈：回家吃饭' : '小夏：嗯嗯');
    }
    if (/发了一条朋友圈/.test(u)) { window.__mo.push(u); return JSON.stringify({ likes: ['老周', '妈'], comments: [{ from: '老周', to: '', text: '沈队威武' }, { from: '妈', to: '', text: '早点回家' }] }); }
    if (/写出/.test(u) && /聊天记录/.test(u) && /群聊「/.test(u)) return '#时间 昨天 21:00\n老周：今晚加班\n小李：外卖到了！';
    return m(sys, u, ov);
  };
};
async function launch() {
  const exe = process.env.PP_CHROME || (fs.existsSync('/home/sandbox/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux-arm64/chrome-headless-shell') ? '/home/sandbox/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux-arm64/chrome-headless-shell' : undefined);
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const ctxx = await b.newContext({ viewport: { width: 393, height: 873 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true, userAgent: UA });
  const p = await ctxx.newPage(); p.setDefaultTimeout(8000);
  const errs = [], cerr = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') cerr.push(m.text()); });
  p.on('requestfailed', r => cerr.push('requestfailed ' + r.url()));
  const resp404 = []; p.on('response', r => { if (r.status() >= 400) resp404.push(r.status() + ' ' + r.url()); });
  const cdp = await ctxx.newCDPSession(p);
  const touch = async (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const top = '.pp-push.pp-in:last-child';
  const H = {
    b, p, errs, cerr, resp404, touch, top, OUT, ok,
    sheet: async label => { await p.waitForSelector('.pp-layer .pp-sheet-i'); await p.waitForTimeout(380); const i = await p.$$eval('.pp-layer .pp-sheet-i', (e, l) => e.findIndex(x => x.textContent.indexOf(l) === 0), label); if (i < 0) return false; await p.tap(`.pp-layer .pp-sheet-i[data-i="${i}"]`); await p.waitForTimeout(450); return true; },
    back: async () => { await p.tap(top + ' .pp-back'); await p.waitForTimeout(400); },
    home: async () => { for (let i = 0; i < 8 && await p.$(top + ' .pp-back'); i++) { await p.tap(top + ' .pp-back'); await p.waitForTimeout(330); } },
    open: async (url) => {
      await p.goto(url || 'http://127.0.0.1:8765/tests/harness.html'); await p.waitForSelector('#pp-wand');
      await p.evaluate(setup);
      await p.$eval('#pp-wand', e => e.click()); await p.waitForTimeout(1300);
      if (await p.$('.pp-dlg-ok')) await p.tap('.pp-dlg-ok');
      await p.waitForSelector('.pp-ci[data-id]'); await p.waitForTimeout(300);
    },
    chatId: async t => p.evaluate(t => { const x = [...document.querySelectorAll('.pp-ci[data-id]')].find(x => x.querySelector('.pp-ci-t b').textContent.indexOf(t) === 0); return x && x.dataset.id; }, t),
    openChat: async id => { await p.tap(`.pp-ci[data-id="${id}"]`); await p.waitForSelector(top + ' .pp-chat-inner'); await p.waitForTimeout(500); },
    sendTxt: async t => { await p.fill(top + ' .pp-ci-in', t); await p.tap(top + ' .pp-ci-send'); },
    toasts: () => p.$$eval('.pp-toast', e => e.map(x => x.textContent).join(' ')),
    dlg: async (vals, okBtn = true) => { await p.waitForSelector('.pp-layer .pp-dlg'); await p.waitForTimeout(260); for (const k in vals) await p.fill(`.pp-layer .pp-in[data-k="${k}"]`, vals[k]); await p.tap(okBtn ? '.pp-layer .pp-dlg-ok' : '.pp-layer .pp-dlg-no'); await p.waitForTimeout(420); },
    tab: async k => { await p.click(`.pp-tab[data-tab=${k}]`); await p.waitForTimeout(350); },
    // TA的设定：从聊天 → 查看资料 → TA的设定
    taSet: async id => { await H.openChat(id); await p.tap(top + ' .pp-chat-menu'); await H.sheet('查看资料'); await p.tap(top + ' .pp-pd-tab[data-k="set"]'); await p.waitForTimeout(350); },
    stRow: async k => { const s = `${top} .pp-st-r[data-k="${k}"]`; await p.$eval(s, e => e.scrollIntoView({ block: 'center' })); await p.tap(s); await p.waitForTimeout(500); },
    flip: async k => { const s = `${top} input[data-fl="${k}"]`; await p.$eval(s, e => e.closest('.pp-st-r').scrollIntoView({ block: 'center' })); await p.$eval(s, e => e.closest('label').click()); await p.waitForTimeout(450); },
    noOverflow: async () => p.evaluate(top => { const pg = document.querySelector(top); if (!pg) return 'no page'; const bad = [...pg.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > window.innerWidth + 1); }).map(e => e.className).slice(0, 3); return bad.length ? JSON.stringify(bad) : ''; }, top),
    shot: n => p.screenshot({ path: OUT + n + '.png' }),
    fails: () => fails,
  };
  return H;
}
module.exports = { launch, ok };
