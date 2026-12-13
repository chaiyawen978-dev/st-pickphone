// 纯函数测试：把 src/00_core.js 放进沙箱跑 parseLog / stripNarr
const fs = require('fs'), vm = require('vm');
const code = fs.readFileSync(__dirname + '/../src/00_core.js', 'utf8').replace("try { import('/scripts/personas.js')", "try { (()=>Promise.reject())()");
const sb = { window: {}, console, document: { querySelectorAll: () => [] }, localStorage: {}, setTimeout };
vm.createContext(sb); vm.runInContext(code + '\nthis.parseLog=parseLog;this.stripNarr=stripNarr;', sb);
const t = `#时间 昨天 21:03
我：到家了吗
小夏：（她打开手机看了一眼）刚到 *打哈欠*
此时沈砚拿着手机沉默了很久
旁白：夜深了
小夏：[语音]6|你别又熬到三点啊（小声）
我：[转账]520|夜宵
小夏：[撤回]
沈砚：在吗
小夏：沈砚盯着屏幕
1. 老周：报告(已经)放桌上了`;
const r = sb.parseLog(t, ['沈砚']);
console.log(JSON.stringify(r));
const ok = r.length === 8 && r[2].text === '刚到' && r[3].k === 'text' && r[3].text === '你别又熬到三点啊' && r[4].amount === '520' && r[6].me === true && r[7].text === '报告放桌上了';
console.log(ok ? 'PARSE OK' : 'PARSE FAIL'); process.exit(ok ? 0 : 1);
