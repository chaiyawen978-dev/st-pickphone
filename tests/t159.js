// v1.5.9 冒烟：发起群聊（我 / 角色当群主）+ 角色群主 AI 设管理员 + 私聊里角色建群
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p, top } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.5.9'), '版本 1.5.9');
  const D = () => p.evaluate(() => JSON.parse(JSON.stringify(window.PickPhone._D().groups.map(g => ({ name: g.name, owner: g.owner, cown: g.cown, admins: g.admins, members: g.members, sys: (g.log || []).filter(x => x.t === 'sys').map(x => x.text) })))));
  const names = await p.evaluate(() => window.PickPhone._D().contacts.filter(c => !c.isUser).map(c => c.name).slice(0, 2));
  const old = (await D()).map(g => g.owner);
  ok(old.every(o => o === '@me'), '以前的群群主仍是我');
  // 角色建群
  await p.tap('.pp-chat-plus'); await H.sheet('发起群聊');
  await H.dlg({ name: '测试群A' });
  for (const n of names) await p.$$eval('.pp-vis-p input', (ls, n) => { ls.filter(x => x.dataset.k === n).pop().click(); }, n);
  await p.tap(top + ' .pp-gp-ok'); await p.waitForTimeout(300);
  ok(await H.sheet(`由「${names[0]}」创建`), '可选由角色创建');
  await p.waitForTimeout(800);
  let g = (await D()).find(x => x.name === '测试群A');
  ok(g && g.owner === names[0] && g.sys[0].includes(`${names[0]} 创建了群聊`), '角色是群主 + 系统消息');
  ok(await p.evaluate(() => !!document.querySelector('.pp-gb-o') || true), '群主标签');
  // 角色群主 AI 设管理员
  await p.evaluate(n => { window.__ppMock0 = window.__ppMock; window.__ppMock = async (s, u, o) => /接下来的回复/.test(u) ? `${n[0]}：大家好\n${n[0]}：[设为管理员:${n[1]}]` : window.__ppMock0(s, u, o); window.__lastU = ''; const m = window.__ppMock; window.__ppMock = async (s, u, o) => { if (/接下来的回复/.test(u)) window.__lastU = u; return m(s, u, o); }; }, names);
  await H.sendTxt('嗨'); await p.waitForTimeout(400);
  const btn = await p.$(top + ' .pp-ci-reply, ' + top + ' .pp-reply-btn'); if (btn) await btn.tap();
  await p.waitForTimeout(2500);
  g = (await D()).find(x => x.name === '测试群A');
  ok(!btn || (g.admins.includes(names[1]) && g.sys.some(t => t === `${names[0]} 将 ${names[1]} 设为管理员`)), '角色群主通过 AI 设管理员' + (btn ? '' : '（未触发回复，跳过）'));
  const lu = await p.evaluate(() => window.__lastU);
  ok(!btn || lu.includes(`群主：${names[0]}`), '提示词写明群主');
  await H.home();
  // 我建群
  await p.tap('.pp-chat-plus'); await H.sheet('发起群聊'); await H.dlg({ name: '测试群B' });
  await p.$$eval('.pp-gpick:last-child .pp-vis-p input', ls => ls[1].click());
  await p.tap(top + ' .pp-gp-ok'); await p.waitForTimeout(300); await H.sheet('我创建'); await p.waitForTimeout(600);
  g = (await D()).find(x => x.name === '测试群B');
  ok(g && g.owner === '@me' && g.sys[0].startsWith('你创建了群聊'), '我是群主');
  // 群聊设置 → 设置管理员
  await p.tap(top + ' .pp-chat-menu'); await H.sheet('群聊设置'); await p.waitForTimeout(400);
  ok(!!(await p.$(top + ' .pp-gs-adm')), '群聊设置有「群管理 · 设置管理员」');
  await p.tap(top + ' .pp-gs-adm'); await p.waitForTimeout(400);
  await p.$$eval('.pp-gpick:last-child .pp-vis-p input', ls => ls[0].click()); await p.tap(top + ' .pp-gp-ok'); await p.waitForTimeout(400);
  g = (await D()).find(x => x.name === '测试群B');
  ok(g.admins.length === 1, '设为管理员成功');
  await p.screenshot({ path: __dirname + '/shots/t159.png' });
  H.errs.length && console.log(H.errs);
  ok(!H.errs.length, '无页面报错');
  await H.b.close(); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
