/* ---------------- 时间：现实时间（按所选地区）/ 跟剧情时间 ---------------- */
// 地区列表：[中文名, IANA 时区]，夏令时由 Intl 自动处理
const TZ_LIST = [
    ['中国 北京', 'Asia/Shanghai'], ['中国 香港', 'Asia/Hong_Kong'], ['中国 澳门', 'Asia/Macau'], ['中国 台湾', 'Asia/Taipei'], ['中国 乌鲁木齐', 'Asia/Urumqi'],
    ['日本 东京', 'Asia/Tokyo'], ['韩国 首尔', 'Asia/Seoul'], ['蒙古 乌兰巴托', 'Asia/Ulaanbaatar'],
    ['新加坡', 'Asia/Singapore'], ['马来西亚 吉隆坡', 'Asia/Kuala_Lumpur'], ['泰国 曼谷', 'Asia/Bangkok'], ['越南 胡志明市', 'Asia/Ho_Chi_Minh'],
    ['柬埔寨 金边', 'Asia/Phnom_Penh'], ['缅甸 仰光', 'Asia/Yangon'], ['印尼 雅加达', 'Asia/Jakarta'], ['印尼 巴厘岛', 'Asia/Makassar'], ['菲律宾 马尼拉', 'Asia/Manila'],
    ['印度 新德里', 'Asia/Kolkata'], ['尼泊尔 加德满都', 'Asia/Kathmandu'], ['孟加拉 达卡', 'Asia/Dhaka'], ['斯里兰卡 科伦坡', 'Asia/Colombo'], ['巴基斯坦 卡拉奇', 'Asia/Karachi'],
    ['哈萨克斯坦 阿拉木图', 'Asia/Almaty'], ['阿联酋 迪拜', 'Asia/Dubai'], ['沙特 利雅得', 'Asia/Riyadh'], ['卡塔尔 多哈', 'Asia/Qatar'], ['以色列 耶路撒冷', 'Asia/Jerusalem'], ['伊朗 德黑兰', 'Asia/Tehran'],
    ['土耳其 伊斯坦布尔', 'Europe/Istanbul'], ['俄罗斯 莫斯科', 'Europe/Moscow'], ['俄罗斯 符拉迪沃斯托克', 'Asia/Vladivostok'],
    ['英国 伦敦', 'Europe/London'], ['爱尔兰 都柏林', 'Europe/Dublin'], ['法国 巴黎', 'Europe/Paris'], ['德国 柏林', 'Europe/Berlin'], ['意大利 罗马', 'Europe/Rome'],
    ['西班牙 马德里', 'Europe/Madrid'], ['葡萄牙 里斯本', 'Europe/Lisbon'], ['荷兰 阿姆斯特丹', 'Europe/Amsterdam'], ['比利时 布鲁塞尔', 'Europe/Brussels'], ['瑞士 苏黎世', 'Europe/Zurich'],
    ['奥地利 维也纳', 'Europe/Vienna'], ['瑞典 斯德哥尔摩', 'Europe/Stockholm'], ['挪威 奥斯陆', 'Europe/Oslo'], ['芬兰 赫尔辛基', 'Europe/Helsinki'], ['丹麦 哥本哈根', 'Europe/Copenhagen'],
    ['波兰 华沙', 'Europe/Warsaw'], ['捷克 布拉格', 'Europe/Prague'], ['匈牙利 布达佩斯', 'Europe/Budapest'], ['希腊 雅典', 'Europe/Athens'], ['乌克兰 基辅', 'Europe/Kiev'],
    ['埃及 开罗', 'Africa/Cairo'], ['南非 约翰内斯堡', 'Africa/Johannesburg'], ['肯尼亚 内罗毕', 'Africa/Nairobi'], ['尼日利亚 拉各斯', 'Africa/Lagos'], ['摩洛哥 卡萨布兰卡', 'Africa/Casablanca'],
    ['美国 纽约（东部）', 'America/New_York'], ['美国 芝加哥（中部）', 'America/Chicago'], ['美国 丹佛（山地）', 'America/Denver'], ['美国 凤凰城', 'America/Phoenix'],
    ['美国 洛杉矶（西部）', 'America/Los_Angeles'], ['美国 安克雷奇', 'America/Anchorage'], ['美国 夏威夷', 'Pacific/Honolulu'],
    ['加拿大 多伦多', 'America/Toronto'], ['加拿大 温哥华', 'America/Vancouver'], ['墨西哥 墨西哥城', 'America/Mexico_City'],
    ['巴西 圣保罗', 'America/Sao_Paulo'], ['阿根廷 布宜诺斯艾利斯', 'America/Argentina/Buenos_Aires'], ['智利 圣地亚哥', 'America/Santiago'], ['秘鲁 利马', 'America/Lima'], ['哥伦比亚 波哥大', 'America/Bogota'],
    ['澳大利亚 悉尼', 'Australia/Sydney'], ['澳大利亚 墨尔本', 'Australia/Melbourne'], ['澳大利亚 布里斯班', 'Australia/Brisbane'], ['澳大利亚 珀斯', 'Australia/Perth'], ['新西兰 奥克兰', 'Pacific/Auckland'],
];
const TZ_OK = {};
function tzOk(z) { if (!z) return true; if (z in TZ_OK) return TZ_OK[z]; try { new Intl.DateTimeFormat('en-US', { timeZone: z }); TZ_OK[z] = true; } catch (e) { TZ_OK[z] = false; } return TZ_OK[z]; }
function timeMode() { return S().timeMode === 'story' ? 'story' : 'real'; }
// 当前选的时区：'' = 跟随手机
function tzZone() { const z = S().tz || ''; return tzOk(z) ? z : ''; }
function tzLabel(z) { if (z == null) z = tzZone(); if (!z) return '跟随手机'; const f = TZ_LIST.find(x => x[1] === z); return f ? f[0] : z; }
const WD_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
// 某个时刻在某个时区的年月日时分（z 不传 = 设置里选的；'' = 手机本地）
function zParts(d, z) {
    d = d || new Date(); if (z == null) z = tzZone();
    if (z) {
        try {
            const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: z, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', weekday: 'short', hourCycle: 'h23' }).formatToParts(d).forEach(x => { p[x.type] = x.value; });
            return { y: +p.year, mo: +p.month, d: +p.day, h: (+p.hour) % 24, m: +p.minute, wd: WD_EN.indexOf(p.weekday) };
        } catch (e) { /* 退回本地 */ }
    }
    return { y: d.getFullYear(), mo: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), m: d.getMinutes(), wd: d.getDay() };
}
function tzOffset(z) {
    const d = new Date(); d.setSeconds(0, 0); const p = zParts(d, z == null ? tzZone() : z);
    const off = Math.round((Date.UTC(p.y, p.mo - 1, p.d, p.h, p.m) - d.getTime()) / 60000);
    const a = Math.abs(off); return 'UTC' + (off < 0 ? '-' : '+') + Math.floor(a / 60) + (a % 60 ? ':' + z2(a % 60) : '');
}
function zHM(z) { const p = zParts(null, z); return z2(p.h) + ':' + z2(p.m); }
// 现实时间（所选地区）
function realTime() {
    const p = zParts(); const seg = segOf(p.h); const date = `${p.mo}月${p.d}日`;
    return { h: p.h, m: p.m, seg, date, real: true, wd: p.wd, y: p.y,
        text: `${p.y}年${date} 星期${'日一二三四五六'[p.wd] || ''} ${seg} ${z2(p.h)}:${z2(p.m)}`,
        chip: `${date} ${seg}${z2(p.h)}:${z2(p.m)}` };
}
// 写进提示词的现实时间：「2026年12月14日 星期一 下午 14:58（中国 北京时间）」
function nowStr() { const z = tzZone(); return `${realTime().text}（${z ? tzLabel(z) + '时间' : '手机本地时间'}）`; }
