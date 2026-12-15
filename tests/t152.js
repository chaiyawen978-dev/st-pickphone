// v1.5.2 冒烟：世界书条目默认全开（disable 字符串/常驻）；线下剧情读当前聊天 + 当前 swipe + 关系提示
const { launch, ok } = require('./h140');
(async () => {
  const H = await launch(); const { p } = H;
  await H.open();
  ok(await p.evaluate(() => window.PickPhone.version === '1.5.2'), '版本 1.5.2');
  const r = await p.evaluate(async () => {
    const c = window.__c0;
    c.loadWorldInfo = async () => ({ entries: { 0: { uid: 0, comment: '防人机', key: [], content: 'A规则', constant: true, disable: 'false' }, 1: { uid: 1, comment: '叔侄线', key: [], content: 'B设定', constant: true, disable: false }, 2: { uid: 2, comment: '卡书', key: [], content: 'C设定', enabled: true }, 3: { uid: 3, comment: '真禁用', key: [], content: 'D设定', disable: true } } });
    const s = __ES.st_pickphone; s.wi = Object.assign(s.wi || {}, { on: true, books: ['城南分局'], ov: {} });
    c.chat.push({ is_user: false, name: '沈砚', mes: '旧回复', swipes: ['旧回复', '他们已经分手三年，是前任。她冷淡地说：我们早就结束了。'], swipe_id: 1 });
    return 1;
  });
  // 打开世界书条目页会强制重载；这里直接走 preload
  const w = await p.evaluate(async () => { const l = await window.PickPhone._wiLoad('城南分局'); const h = window.PickPhone._wi('沈砚', '').hits.map(x => x.name); return { dis: l.filter(e => e.disable).map(e => e.name), h }; });
  ok(w.dis.join() === '真禁用', '只有明确 disable:true 才标禁用 ' + w.dis);
  ok(['防人机', '叔侄线', '卡书', '真禁用'].every(n => w.h.includes(n)), '所有条目（含常驻）默认开启 ' + w.h);
  await H.p.waitForTimeout(200);
  const st = await p.evaluate(() => window.PickPhone._story());
  ok(/分手三年/.test(st) && !/旧回复/.test(st), '读当前 swipe 的最新剧情');
  ok(/线下当前关系\/状态以此为准，线上聊天须与之一致/.test(st), '关系以线下为准的提示');
  ok(/你今天又加班/.test(st), '带上更早的剧情');
  H.errs.length && console.log(H.errs);
  ok(!H.errs.length, '无页面报错');
  await H.b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
