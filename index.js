// 捡手机 · SillyTavern 扩展（由 build.py 生成，改 src/ 里的文件）
(function () {
'use strict';
var ppRescue = function (e) {
    var msg = '捡手机加载失败：' + ((e && (e.message || e)) || '未知错误');
    try { console.error('[捡手机] 加载失败', e); } catch (x) { /* ignore */ }
    var show = function () { try { if (window.toastr) window.toastr.error(msg, '', { timeOut: 10000 }); else alert(msg); } catch (x) { /* ignore */ } };
    var add = function () {
        if (document.getElementById('pp-wand')) return true;
        var menu = document.getElementById('extensionsMenu'); if (!menu) return false;
        var it = document.createElement('div'); it.id = 'pp-wand'; it.className = 'list-group-item flex-container flexGap5 interactable'; it.title = '捡手机';
        it.innerHTML = '<div class="fa-solid fa-mobile-screen-button extensionsMenuExtensionButton"></div><span>捡手机</span>';
        it.addEventListener('click', show); menu.appendChild(it); return true;
    };
    try { if (window.toastr) show(); } catch (x) { /* ignore */ }
    if (!add()) { var n = 0; var t = setInterval(function () { if (add() || ++n > 60) clearInterval(t); }, 1000); }
};
try {

/* ===== 00_core.js ===== */
// 扩展所在目录：不写死路径。兼容安装器改了文件夹名（大小写 / 改名）、酒馆部署在子路径（/st/）、https 页面
const PP_BASE = (() => {
    const dir = u => String(u || '').split(/[?#]/)[0].replace(/[^/]*$/, '');
    const fix = u => { try { const x = new URL(u, location.href); if (location.protocol === 'https:' && x.protocol === 'http:' && x.host === location.host) x.protocol = 'https:'; return x.href; } catch (e) { return u; } };
    let u = '';
    try { u = document.currentScript && document.currentScript.src; } catch (e) { /* ignore */ }
    if (!u) { try { const sc = [].slice.call(document.querySelectorAll('script[src]')).map(x => x.src).filter(x => /pick-?phone/i.test(x) && /index\.js(\?|#|$)/i.test(x)); u = sc[sc.length - 1] || ''; } catch (e) { /* ignore */ } }
    if (!u) { try { const st = String(new Error().stack || ''); const m = st.match(/(https?:\/\/[^\s()'"]+?\/index\.js)/i); if (m) u = m[1]; } catch (e) { /* ignore */ } }
    if (!u) { try { const l = [].slice.call(document.querySelectorAll('link[href]')).map(x => x.href).filter(x => /pick-?phone/i.test(x) && /style\.css/i.test(x)); u = l[0] || ''; } catch (e) { /* ignore */ } }
    return fix(u ? dir(u) : new URL('scripts/extensions/third-party/st-pickphone/', location.href).href);
})();
// 酒馆根目录（子路径部署时是 /st/），用来拼 /scripts、/thumbnail
const ST_ROOT = (() => { const i = PP_BASE.toLowerCase().indexOf('/scripts/extensions/'); if (i >= 0) return PP_BASE.slice(0, i + 1); try { return new URL('/', location.href).href.replace(location.origin, '') || '/'; } catch (e) { return '/'; } })();
const stUrl = path => (ST_ROOT === '/' ? '/' : ST_ROOT) + String(path).replace(/^\//, '');
// 出错时给个看得见的提示（toastr → 手机内 toast → alert）
function ppErr(where, e) {
    const msg = '捡手机' + (where ? '（' + where + '）' : '') + '出错：' + ((e && (e.message || e)) || '未知错误');
    try { console.error('[捡手机]', where, e); } catch (x) { /* ignore */ }
    try { if (window.toastr) { window.toastr.error(msg, '', { timeOut: 8000 }); return; } } catch (x) { /* ignore */ }
    try { if (typeof toast === 'function' && root) { toast(msg); return; } } catch (x) { /* ignore */ }
    try { alert(msg); } catch (x) { /* ignore */ }
}
/* ---------------- 基础 ---------------- */
const VERSION = '1.7.7';
const MODULE = 'st_pickphone';
const CHANGELOG = [ // 每个版本一条，最新的在最前；改版本号时在最前面加一条
    { v: '1.7.7', d: '2026-12-21', items: ['美化页新增开关：聊天里显示时间（可关）'] },
    { v: '1.7.6', d: '2026-12-21', items: ['美化：夜间模式和黑色下，翻译改成夜间的灰色'] },
    { v: '1.7.5', d: '2026-12-21', items: ['美化：bubble ♥ + N 这一行收矮，白色顶栏占的地方变小'] },
    { v: '1.7.4', d: '2026-12-21', items: ['美化：开夜间模式时，不管选哪个颜色，聊天页都是纯黑（只留主色在 ARTIST 标、翻译、头像圈）；黑色改成纯黑', '美化：新增八个小众淡色：雾蓝、藕荷、燕麦、鼠尾草、奶杏、冰川、豆沙、烟灰'] },
    { v: '1.7.3', d: '2026-12-21', items: ['美化：顶栏名字那行恢复原位，只把 bubble ♥ + N 这一行往上挪'] },
    { v: '1.7.2', d: '2026-12-21', items: ['美化：聊天页顶栏整体往上挪一点'] },
    { v: '1.7.1', d: '2026-12-21', items: ['美化照 bubble 原版改：对方气泡改白色，翻译放在虚线下面、用主色（蓝 / 紫…）同样字号；气泡加宽，一句话不再折成好几行，字不加粗；头像缩小、细圈；ARTIST 标、名字、时间改小；顶栏 bubble ♥ + N 改小'] },
    { v: '1.7.0', d: '2026-12-21', items: ['美化重做：只换聊天页，其他页面恢复原样。聊天页 1:1 仿星泡（bubble）聊天室：两行顶栏（返回 / 名字 / 搜索 / ⋮，下面 bubble ♥ + 亲密度），圆头像框，对方名字前 ARTIST 标，对方淡色气泡、自己白色气泡，底栏只有输入框（里面笑脸）和纸飞机。输入框空着点纸飞机 = 让对方回复。＋ 功能面板、礼物、括号、切换说话人在右上角 ⋮ 里。六种配色：星泡蓝、星泡紫、白色、黑色、淡粉、淡绿'] },
    { v: '1.6.9', d: '2026-12-21', items: ['美化：整个手机一起换肤（页面、标签栏、聊天底色、两边气泡、头像框、按钮），有星泡蓝、星泡紫、白色、黑色、淡粉、淡绿六款，在 我的 →「美化」或 设置 →「美化」随时切换，也能换回默认'] },
    { v: '1.6.8', d: '2026-12-20', items: ['修复酒馆线下剧情老是不同步进手机：新剧情里没直接写到联系人名字时，以前这一批会被直接跳过、以后也不再推；现在没点到名就推给「你」（没有就推给最近聊天的人），生成失败会在下次打开手机时重试（最多 2 次）', '修复打开手机时不同步：酒馆刚生成完、结束事件没传过来时，打开手机会被当成「酒馆还在生成」而跳过；现在打开手机总会检查一次新剧情', '新增「快速生成」（设置 → 聊天，默认开启）：精简发给模型的内容，生成快很多。最新线下剧情不再在提示词里重复发两遍；线下剧情带最近 10 条（约 5000 字）；世界书最多 6000 字、预设最多 3000 字。关掉就和以前一样全带上'] },
    { v: '1.6.7', d: '2026-12-16', items: ['从酒馆同步改成按酒馆卡格式直接读整张角色卡的「角色描述」：酒馆开了懒加载时角色列表里只有简版卡，以前读到的是不完整的那份；现在同步前先向酒馆要完整卡再导入，原文不删字'] },
    { v: '1.6.6', d: '2026-12-16', items: ['从酒馆同步只导入角色卡的角色描述（人设），不再带性格、场景等其他内容', '编辑人物页计数不再显示 /12、/50 上限'] },
    { v: '1.6.5', d: '2026-12-16', items: ['所有输入框去掉字数上限：昵称、出处、开场白、简介、语言风格、聊天输入、通话输入、论坛标题等，计数改为只显示已写字数', '语言风格保存不再截到 200 字，开场白 AI 生成不再截到 50 字，社交编辑不再截到 500 字'] },
    { v: '1.6.4', d: '2026-12-16', items: ['剧情线页在手机上完全没样式（文字贴左边、「主线当前」挤在一起、✎ ✕ 乱飘）：样式没加 #pp-root 前缀被全局重置清掉了；现在重做成和设置页一样：卡片列表、名字 + 「当前」小标、下面一行是描述（没填显示「未填写」）、编辑 / 删除图标按钮（主线不能删）、底部整宽的「新建剧情线」按钮，夜间模式也正常', '新建剧情线现在是完全空白的新线：名字和描述都可以不填（自动叫「支线1」「支线2」…）；没有聊天记录、记忆、事件、时间线、备注、TA的世界、运势，亲密度为 0；主线的数据原样保留。以前新线一打开聊天就会自动生成一大段聊天记录，看起来像接着主线；建完也只是退回资料页。现在建好 / 点一条线会直接进入这条线的聊天，空白线不再自动生成', '空白剧情线的聊天里（和右上角 ≡ 菜单）有「根据酒馆生成聊天记录」：按酒馆当前聊天剧情为这条线生成聊天记录；也可以直接发消息从头开始', '人物资料页：「剧情线」条原来浮在「TA的世界 / TA的设定」上方、靠左没对齐；现在放进「TA的设定 → 基础设定」里（人物设定下面一行，显示当前线名，点开就是剧情线页），聊天右上角 ≡ 里的入口照旧', '编辑人物 →「从酒馆同步」只拉到一百来字（「我自己的号」里角色本人被当成普通联系人，只挑了描述里含名字的几句）：现在角色本人同步整张角色卡——描述全文 + 性格 + 场景（带标签），不截断、不按关键词筛；生成时用的角色卡描述 / 性格 / 场景也去掉了字数上限', 'TA的世界视角：所有卡片（一键生成 / 单项 / 刷新 / 情绪日历 / 今日运势）都明确是「这个人物自己的手机」，用TA本人的第一人称口吻写；备忘录、日记、搜索等是TA记下的，提到你时用名字或TA对你的称呼，不再混成你写的；「你」那条联系人的TA的世界对象也修正了。旧的内容需要点右上角刷新才会按新规则重写'] },
    { v: '1.6.3', d: '2026-12-16', items: ['切换角色或账号时，正在生成的内容（TA的世界、联系人、朋友圈、线下剧情同步等）会被写进新角色的手机：现在生成途中切换了，结果直接丢弃，不会串到别的角色', '剧情线：「你」的 TA的世界一键生成 / 情绪 / 运势 / 记忆 / 事件还在生成时也能切换剧情线，生成结果会落到切过去的那条线：现在会提示「等生成完再切换」', '刚打开一个页面不到 0.6 秒就在新页面里点下一项（如「更多」→「常见问题」）时没反应：防重复点击误把它当成重复，现在新页面里的点击照常打开', '关掉手机再打开 / 切换账号时，没点返回的页面不会收尾：语言风格里刚打的字丢失、陪伴模式的计时器在后台一直跑；现在会先保存、停掉计时器', '夜间模式：今日运势卡片在夜间是浅色底配白字（标题和运势一句话看不见）；搜索结果页标题深蓝色看不清；TA的世界详情 / 设置 / 列表里的分隔线、物流时间线在夜间是刺眼的白线；成就页未解锁说明文字太暗'] },
    { v: '1.6.2', d: '2026-12-16', items: ['TA的世界每一项都能点开：所有卡片（浏览记录、消费记录、位置、备忘录、信箱、情绪、日记、搜索记录、购物车、外卖订单、通话记录、运动步数、音乐歌单、快递、闹钟/日程、草稿箱）列表里的每一条都能点开独立详情页（网页、账单、足迹、备忘录正文、信件、日记全文、搜索结果页、商品页、订单详情、通话详情、播放页、物流时间线等）；情绪日历的日期和最近记录也能点开', '新增 3 张卡片：快递（物流列表，点开看状态时间线，有的是 TA 偷偷买给你的礼物）、闹钟/日程（闹钟列表 + 课表 / 加班 / 约会等日程）、草稿箱（TA 打了没发、发了又撤回的话，点开看全文和时间）', '「记事本」改名「备忘录」（同一张卡片，旧数据保留），内容偏向 TA 记下的关于你的事：喜好、生日、要给你买的东西；日记改为从今天往前每天一篇，写 TA 对你没说出口的真实想法；搜索记录点开是仿真的搜索结果页；消费记录就是账单（带分类、支付方式、备注）', '一键生成合批：每 3 张卡片合成一次请求（情绪日历单独一次），16 项只需约 6 次调用，比原来更少；合批里没生成出来的卡片自动单独补一次。内容仍按人物、按剧情线分开缓存，打开才生成，右上角可重新生成'] },
    { v: '1.6.1', d: '2026-12-16', items: ['剧情线：聊天右上角 ≡ →「剧情线」，或人物资料页顶部「剧情线」条，可为同一个人新建多条完全分开的剧情线（名字 + 关系设定 / 身份，如 养父线·养父、恋爱线·恋人），可改名、删除（确认一次）、点一下切换；每条线各有自己的聊天记录、关系设定、亲密度、备注、记忆库 / 事件 / 时间线 / 相册、TA的世界和今日运势，你本人那条聊天还分开机主的空间和朋友圈；表情包、气泡、聊天背景等设置共用。原来的数据自动成为默认的「主线」，不丢任何数据', '生成时只用当前线的关系设定和这条线的聊天记录（线下酒馆剧情背景照旧带上）；聊天列表和聊天标题在名字后显示当前线（如「哥哥 · 养父线」，只有一条线时不显示）；通知、主动消息、线下同步都进当前线'] },
    { v: '1.6.0', d: '2026-12-16', items: ["收藏夹：聊天里长按气泡 →「收藏」，在 我的 →「收藏夹」（设置里也有入口）查看，可按 全部 / 消息 / 图片 筛选，点一条跳回原聊天并闪烁那条，✕ 移除", "长按气泡菜单新增「翻译」「朗读」「收藏」（引用、复制、转发、置顶、撤回、编辑等照旧）：翻译把外语译成中文、把中文译成角色母语，译文缓存在这条消息下面；朗读用浏览器自带语音，按说话人的母语选发音", "主题商店：我的 →「主题商店」（设置里也有），樱花粉 / 海盐蓝 / 薄荷绿 / 焦糖奶茶 / 薰衣草 / 墨夜 6 套整机配色（页面、标签栏、聊天底色、自己的气泡、按钮），每套都有夜间版；用金币买，薰衣草、墨夜也可在任一人物亲密度达到 100 / 200 时免费兑换；已拥有的随时切换。联系人单独的气泡皮肤和聊天背景优先", "成就：我的 →「成就」，第一次发消息 / 语音通话 / 拆红包 / 送礼物 / 建群 / 收藏 / 翻译 / 朗读 / 换主题 / 看运势 / 翻通讯录 / 收到节日祝福、亲密度 100 / 520 / 1000（满分）等 15 个；解锁时弹出提示并奖励 5 金币", "今日运势：人物资料页「TA 的世界」顶部的小卡片，每人每天一张；默认按模板显示（不调用 API），点「✨ 专属解读」才按TA的人设生成一次，当天缓存", "在线状态：在线 / 忙碌 / 离开 / 隐身，聊天列表头像右下角小圆点、聊天标题旁小字，点一下看原因；按时间、刚刚是否在聊、线下剧情是否出现自动变化，不调用 API；忙碌 / 离开时回复稍慢一点", "推荐群聊：聊天页右上角 + →「推荐群聊」，按联系人的人设和关系推荐 3-4 个群（点开才生成，缓存，右上角换一批），点「一键创建」直接建群（用 1.5.9 的建群，可由角色当群主）", "TA的通讯录：我的 →「TA的通讯录」，显示TA在自己手机里给每个人存的备注（第一次打开生成一次并缓存，点人可改备注），按 特殊 / 家人 / 同事 / 同学 / 朋友 分组（可移动）；没生成前按关系自动分组", "骚扰拦截：TA的通讯录 顶部「骚扰拦截」，TA手机拦截的骚扰电话和垃圾短信，第一次点开才生成、缓存；生成失败显示示例", "季节 / 节日限定：春节、除夕、元宵、情人节、520、七夕、中秋、国庆、平安夜、圣诞、元旦、跨年等（农历自动换算），以及你 / 机主 / 联系人的生日，所有生成都带上季节和节日提示；节日或生日当天打开手机时，最多 3 个联系人各发来一条特别问候（一次 API 调用，每人每天一次，不在后台生成）。没有天气数据，下雨天这一项没做"] },
    { v: '1.5.9', d: '2026-12-16', items: ["发起群聊：聊天页右上角 + →「发起群聊」，填群名、勾选成员，再选谁创建——「我创建」你是群主，或「由某个角色创建」那个角色当群主，群里显示「XX 创建了群聊」", "角色也会自己建群：私聊里角色决定拉群时会真的建一个群（TA是群主），不会自己乱刷群", "群管理：群主在 群聊设置 →「群管理 · 设置管理员」里勾选成员设为 / 取消管理员（成员菜单里也能设）；群主 / 管理员标签显示在聊天名字旁和成员列表", "角色当群主时，只有TA能设管理员：TA在群聊里可能把某人设为 / 取消管理员，群里出现「XX 将 YY 设为管理员」；群成员回复时都知道谁是群主 / 管理员", "以前的群照旧，你仍是群主"] },
    { v: '1.5.8', d: '2026-12-16', items: ['修复手机里生成的内容和酒馆（线下）最新剧情对不上：续写生成、重新生成最后一段、重新生成聊天记录、回复、群聊、主动消息、通话、TA的世界 / 朋友圈 / 论坛 等所有生成，每次都现读酒馆当前聊天的最新剧情（最新几条永远保留，只裁最旧的），并放在提示词最后，明确要求手机内容从线下最新的时间、地点、关系和刚发生的事接着写；旧的手机聊天记录和线下冲突时以线下最新剧情为准'] },
    { v: '1.5.7', d: '2026-12-16', items: ['线上线下剧情同步（设置 → 聊天 →「线上线下剧情同步」，默认开启）：酒馆（线下）有了新剧情，打开手机（或手机开着时新剧情到来）会自动推送：剧情里涉及的人物在手机里接着发来 1-3 条消息，和线下剧情一致（外语角色照样原文 + 中文翻译、表情包按规则显示）。一批新剧情只生成一次（一次 API 调用），没有新剧情不调用；顶部显示小提示「线下剧情同步中…」，不会整页重绘。第一次打开某个酒馆聊天时从当时开始算新剧情'] },
    { v: '1.5.6', d: '2026-12-16', items: ['点击页面偶尔连续闪几秒：手机忙时原生点击晚到，触摸补发和真点击各执行一次（页面推两遍、落到新页面上又点开一层）。现在补发后迟到的同位置点击会被吞掉，同一页面 600ms 内只推一次'] },
    { v: '1.5.5', d: '2026-12-16', items: ['表情包：文字中间夹的「[表情包]xx」「[表情:xx]」「（表情包xx）」拆开，文字单独一条，表情变成真表情包；旧消息里的也会自动修好', '删掉角色发的纯数字气泡（如「20」「15」），旧消息里的也清掉', '撤掉 1.5.4 每个聊天单独的「通知栏」开关；改为在聊天右上角 ≡ 菜单里「通知栏：已开启 / 已关闭」一键开关（私聊、群聊都有）；设置 → 聊天 →「通知栏」照旧'] },
    { v: '1.5.4', d: '2026-12-15', items: ['每个聊天自己的「通知栏」开关：私聊在 TA的设定 →「关系」→「通知栏」，群聊在 群聊设置 →「通知栏」，开启 / 隐藏（默认开启）。开启时TA的消息一条一条出现在下拉通知栏里（开了「合并显示」就合并）；隐藏后这个聊天的消息不进通知栏，在这个聊天里也拉不出通知栏。设置 → 聊天 →「通知栏」保留为总开关，总开关隐藏时哪里都打不开'] },
    { v: '1.5.3', d: '2026-12-15', items: ['第一次进入某个角色的聊天（还没生成聊天记录、也没设过语言）时，先弹出语言选择：中文 / English / 日本語 / 한국어 / Français / Deutsch / Español / Русский / 其他自填 / AI按角色卡判断，选好后才生成聊天记录；每个角色单独保存，之后可在「TA的设定 → 角色母语」里改', '修复聊天里外语消息又没有中文翻译的问题：外语角色每条消息原文在上、中文翻译在下；模型漏翻的行会自动一次性补译并保存'] },
    { v: '1.5.2', d: '2026-12-15', items: ['世界书：修复条目被错误显示成「酒馆里已禁用」、默认全关的问题。现在所有条目（包括常驻）默认全部开启，不会再自动关闭任何条目，想关哪条自己关；旧版被错误关掉的条目会自动恢复为开启', '预设：酒馆里开着的条目默认开启（思维链/状态栏类也不再自动关，输出里的思考过程和状态栏仍会删掉）', '线下剧情背景：每次都读酒馆当前聊天的最新内容（当前选中的那条回复），带最近约 20 条剧情；明确要求「线下当前关系/状态以此为准，线上聊天须与之一致」，线下还是前任/冷战时手机里不会再表现成别的关系'] },
    { v: '1.5.1', d: '2026-12-15', items: ['设置 → 聊天 新增「通知栏」开关（默认开启）：关掉后通知栏完全隐藏——不能下拉、不能点开，顶部小横条也不显示；顶部横幅通知照常弹出。打开开关恢复原样'] },
    { v: '1.5.0', d: '2026-12-15', items: ['发送和回复分开：点「发送」只发出你的消息，对方不会自动回。想让对方回复时，点输入栏右边黄色的「回复」按钮（输入框空着、最后一条是你发的消息时才出现）。可以先连发几条，再点一次「回复」，对方会把这几条一起回应。私聊、群聊都一样。', '修复消息引用：引用块改到气泡下面（微信样式），不再在翻译里露出 [引用:…] 字样；对方引用的内容对不上时引用你最近的一条，不再显示错的原文；连发几条带引用的消息，对方都会针对回应。'] },
    { v: '1.4.9', d: '2026-12-15', items: ['聊天输入框恢复成 1.4.4 以前的单行胶囊样子（去掉框里多出来的浅色方块，日间夜间都正常）；回车仍然只换行，点「发送」才发出去，字多了会自动变高'] },
    { v: '1.4.8', d: '2026-12-15', items: ['论坛帖子里外语角色的标题、正文、每条回帖下面都显示中文翻译（原文在上、中文在下，每个角色用自己的母语）；修复正文下面显示的其实是标题翻译、正文没翻译的问题；模型漏翻的行会自动一次性补译并保存'] },
    { v: '1.4.7', d: '2026-12-15', items: ['聊天右上角「重新生成聊天记录」改成两个选项自己选：「删除聊天记录」（确认一次后清空这个聊天的记录）和「续写生成」（一条都不删，接着已有消息往后生成）；最后一段是自动生成的记录时，还可以选「重新生成最后一段」'] },
    { v: '1.4.6', d: '2026-12-15', items: ['世界书改回手动：用哪个开哪个。每本世界书和每个条目都能自己开关，只发送你开着的条目，不再按最近剧情关键词自动触发；条目默认跟酒馆一致（酒馆里禁用的默认关），设置里显示每本已开几条', '预设、世界书都不再截断字数；省额度只靠自己关掉不需要的预设条目 / 世界书条目', '论坛：手机里的所有角色（角色卡 + 所有联系人）都能被选成发帖人，也会经常发帖、回帖，不再全是 NPC；NPC 照样可以发帖回帖', '打电话：外国角色每句都是原文在上、中文翻译在下（之前会写反成中文在上）'] },
    { v: '1.4.4', d: '2026-12-15', items: ['论坛「让AI生成」可以选发帖人：AI挑选 / 角色 / 联系人 / NPC（可自己填名字）/ 我本人，不再总是用户发帖；批量生成也能选发帖人。新增 7 种论坛类型：日常、安利、晒图、投票、吐槽大会、同人、寻物', '送礼物：点礼物直接送给对方，不再每次弹确认框', '聊天输入框：回车 / 键盘换行键只换行，不会自动发送；只有点「发送」按钮才发出去，对方也只在你点发送后才回复', '通知栏：只有从屏幕最上沿（状态栏）往下拉、而且明显是竖直下拉才会拉出来，横划和滑动内容不再误触', '酒馆同步改成纯线上：不再把酒馆台词 / 状态栏搬进手机聊天（去掉了「把酒馆聊天带进手机」），酒馆剧情只作为背景知识，角色在线上聊天里可以自然提起线下发生的事；手机内容也不会写进酒馆。设置里「线下剧情作背景」默认开，关掉就完全不读酒馆', '外国角色说自己的语言：聊天、打电话、论坛发帖回帖都按角色卡 / 母语设置来，不再默认说中文；开了双语翻译时下面带中文翻译', '通知栏默认每条消息单独一条通知；设置 → 聊天 →「通知栏同一人的消息合并显示」可改成合并', '表情包：角色想发表情会真的发一个表情包，文字里不再出现「[委屈]」「[表情:委屈]」这类括号表情'] },
    { v: '1.4.3', d: '2026-12-15', items: ['亲密度页的头像：以前两边都显示角色的头像，现在一边是TA、一边是你（用户）自己的头像；登「我自己的号」时也一样。共同相册顶部同理', '朋友圈互动更真实：不再是每个人立刻齐刷刷点赞评论——一次生成全部互动，按各自的时间在接下来几秒到几小时里陆续出现（越亲近回得越快）；不是人人都互动，评论长短不一、各有各的口吻，不再千篇一律地夸；评论区有人回复别人的评论。点别人的评论可以回复TA，TA过一会儿会回你（只在你回复时生成一次）。有人赞了 / 评论了 / 回复了你，通知栏会提醒', '通知栏真的能「拉」下来：手指从屏幕最上沿往下拉，面板跟着手指走，背后慢慢变暗；松手时拉过一定距离或往下一甩就展开，不够就弹回去。展开后在面板上往上滑，面板跟着手指收回；快速一甩也能收起。轻点顶部小横条仍可直接展开', '酒馆剧情自动同步进手机：酒馆每收到 / 发出一条消息（以及重新生成、左右切换回复、编辑、删除）都会自动带进手机，不用再点按钮、不额外调用 API；手机里生成内容时会带上这些剧情（包括比最近 15 条更早的部分），手机里的人知道剧情走到哪了。手机开着时会提示「已同步酒馆最新剧情」', '重新生成不再删聊天记录：酒馆里重新生成 / 切换回复，只替换手机里记下的那一条剧情，手机聊天一条都不动；手机里「重新生成聊天记录」只换掉最后一段自动生成的记录，之前的记录都保留，最后一段里有你发过的消息时不会覆盖，而是问你要不要接着往后生成；「重新生成联系人和群聊」会保留聊过的人和群（连同聊天记录）；重新生成朋友圈会保留你自己发的动态', '更省额度：主动打招呼一次只来一个人（以前最多 3 个）；主动打招呼 + 主动发朋友圈合起来每天最多 6 次、两次之间至少隔 20 分钟，手机没打开时不会自己生成；同一个人主动发圈的间隔从 12 小时改为 24 小时，所有人之间从 2 小时改为 6 小时；朋友圈的所有互动只调用一次 API', '背景图：设了聊天背景（图片、纯色、渐变、动态壁纸）以后，夜间模式也照样显示，只在上面加一层暗色；没设背景时夜间是纯深色。夜间模式修复：编辑人物等页面的输入框白底浅字看不清、「已读」看不见、底部标签栏文字太暗、朋友圈名字太暗、选中的选项看不出来、浅色彩色底上的字变白看不清'] },
    { v: '1.4.2', d: '2026-12-15', items: ['TA的世界新增 7 张卡片：日记、搜索记录、购物车、外卖订单、通话记录、运动步数、音乐歌单，和原来的卡片一样按这个人物的人设生成、按人物分开保存，右上角可以重新生成。「浏览记录」现在专门记看过的网页 / 帖子 / 视频（带所在网站或App），搜过的词放在新的「搜索记录」里，不再重复', 'TA的世界「一键生成」：TA 的世界 页顶部的按钮一次生成这个人物的全部 13 项（新旧卡片都算）。有进度条，每张卡片显示 生成中 / 已生成 / 生成失败；某几项失败不影响其他项，失败的点开卡片可以单独重新生成', '论坛体批量生成：论坛体右上角 + →「批量生成」，可多选 帖子 / 八卦 / 树洞 / 问答 / 吐槽 / CP讨论 / 新闻 / 热搜 / 表白墙 / 求助，篇数选 3 / 5 / 8 / 10，一次生成；列表上方可按类型筛选', '论坛里 NPC 也会发帖、回帖：除了主角和联系人，世界书 / 剧情里的配角、路人、记者、粉丝等也会出场，回帖里认得出的角色名字旁有小标签；帖子底部「再来几楼」让 NPC 和网友继续回复（自己发的帖子也可以）', '消息提示音音色：设置 → 聊天 →「提示音音色」可选 叮咚 / 清脆 / 水滴 / 木琴 / 风铃 / 气泡 / 和弦 / 电子 / 星光 / 无，点一下试听；TA的设定 → 其他设置 →「消息提示音」可以给这个人单独设（默认跟随全局）。特别关心没单独设时仍用专属的「星光」', '消息弹窗样式：设置 → 聊天 →「消息弹窗样式」可选 iOS横幅 / 安卓通知 / 微信式 / QQ式 / 灵动岛 / 卡片气泡 / 极简 / 毛玻璃，每种都有预览，点一下屏幕顶部会真的弹一次；TA的设定 → 其他设置 →「弹窗样式」可以给这个人单独设。免打扰仍然不弹、特别关心仍带 ★'] },
    { v: '1.4.1', d: '2026-12-15', items: ['你永远是群主：新建的群和以前的群都默认你是群主（以前由别人当群主的群，原群主改为管理员）', '群成员页：群聊右上角菜单 →「群成员」，或 群聊设置 →「群成员 · 查看全部」。可搜索成员 / 头衔，点一下或长按成员打开管理菜单', '拉人：群成员页右上角「邀请」或 群聊设置 →「邀请成员」，勾选联系人（或以前在群里的人）拉进群，群里出现「你邀请了X加入群聊」', '踢人：成员菜单 →「踢出群聊」，可选「踢出并拉黑」；群里出现「X被移出群聊」', '群黑名单：群聊设置 →「群黑名单」，可添加 / 移出；被拉黑的人会被移出群聊、不能再被邀请、不会在群里说话', '禁言：成员菜单 →「禁言」→ 10分钟 / 1小时 / 1天 / 自定义时长（如 30分钟、2小时、3天，最长 30 天）/ 解除禁言；全员禁言开关在群聊设置里；被禁言的人不会在群聊回复里说话，群里有系统消息', '设置 / 取消管理员：成员菜单里操作，群里有系统消息', 'QQ 式专属头衔：成员菜单 →「设置头衔」（最多 6 个字，留空取消，也能给自己设），群聊消息里名字旁边显示彩色头衔标签（和群主 / 管理员标签一起），群成员列表也显示；群成员聊天时可能拿头衔调侃或称呼'] },
    { v: '1.4.0', d: '2026-12-15', items: ['通知栏下拉：从手机屏幕最上沿往下拉（或点顶部中间的小横条）打开通知栏，能看到最近收到的消息、未接来电和生日提醒；点一条直接跳到对应聊天，可一键清除。不在聊天页时收到消息，顶部会弹出横幅通知', '朋友圈可见范围：发圈时「谁可以看」可选 公开 / 仅自己可见 / 部分可见 / 不给谁看（后两项勾选联系人）；只有能看到的人会点赞评论，自己的动态上会显示可见范围，·· 菜单里可以随时修改', '群公告：群聊右上角菜单 →「群公告」，或 群聊设置 →「群公告」。群主和管理员可以发布 / 修改 / 删除，聊天里出现公告卡片；进群时弹出新公告（每条只弹一次），群成员聊天会参考公告', '黑名单 / 消息免打扰：TA的设定 →「关系」里打开。加入黑名单后不再收到TA的消息、主动打招呼和来电，聊天底部可以「移出黑名单」；免打扰的人和群收到消息不响铃、不弹横幅，聊天列表只显示小红点和静音图标（群聊在 群聊设置 里开）', '特别关心：TA的设定 →「关系」→「特别关心」。TA的消息有专属提示音、震动和带 ★ 的横幅，聊天列表名字旁有 ★', '亲密度解锁背景：TA的设定 →「聊天背景」改成和这个人的专属背景，亲密度越高解锁越多（含动态背景），只对和TA的聊天生效', '动态壁纸：我的 →「聊天背景」新增 流光 / 星空 / 飘雪 / 樱花 / 泡泡 五种动态壁纸（系统开了“减少动态效果”时会停住）', '酒馆一键带进手机：聊天页右上角 + →「把酒馆聊天带进手机」，或酒馆扩展设置里「一键带进手机」，把酒馆当前聊天最近的对话（去掉动作描写，只留台词）变成手机里你和TA的私聊；再点只带入新的部分', '多账号切换：我的 →「切换账号」，登过的号都在列表里，一点就切；可以添加 角色的号 / 我自己的号 / 其他角色的号，每个号的聊天、零钱、朋友圈分开保存', '记忆时间线：TA的设定 →「记忆时间线」，自动记下第一次聊天、亲密度里程碑、第一次送某个礼物、语音通话、放进相册的照片、生日等重要时刻，也能手动添加 / 删除；TA回复时会记得这些', '共同相册：TA的设定 →「共同相册」或聊天加号面板第二页 →「共同相册」。聊天里互发的照片自动收进来，也能上传图片或描述一张照片；点开看大图、删除', '生日提醒：我的 →「生日提醒」给机主、你和联系人设置生日（TA的设定 里也能改），生日当天和前 3 天在通知栏提醒，生日当天聊天列表有 🎂，TA也知道今天是谁的生日', '适配本地酒馆和 TT 酒馆：拿不到酒馆设置 / 事件 / 扩展菜单时不报错（设置改存浏览器本地、自动检测换角色、没有魔棒菜单就显示一个浮动入口），路径都按酒馆实际地址拼；新页面都按手机竖屏排版'] },
    { v: '1.3.9', d: '2026-12-15', items: ['零钱：「我」→「零钱」，微信样式的余额 + 零钱明细（每笔的来源和时间）。拆开TA的红包、收下TA的转账会存入零钱；你发红包 / 转账会从零钱扣（红包不填金额就随机一个金额）；你的转账被TA退还会退回零钱。零钱不够时提示「零钱不足」并可以直接充值；零钱页也能充值。初始为 0，按登录的账号分开保存。', '拍一拍不再每次都必回：拍完TA按自己的性格、心情决定——回一句、拍回来，或者干脆不理（不出任何消息、也不报错）。连着拍几下只算一次。拍一拍会留在之后的聊天上下文里，TA知道你拍过。', '群聊也有已读：你在群里发的消息下面显示「未读 → N人已读 → 全部已读」。群聊设置里新增「已读回执」开关；私聊仍在 TA的设定 → 聊天模式 →「已读回执」里单独开关。默认都开。', '修复「气泡皮肤」页滑不动 / 卡住、最后一行看不全：锁定的皮肤卡片误用了锁屏的样式（禁止触摸滚动），手指按在上面就滑不动；同时去掉了全屏时一直挂着的、会让滑动等 JS 的触摸监听，底部留出安全区。查找聊天记录、转发、字体与气泡、群聊设置、零钱这些全屏页也一并检查过。', '修复部分旧内核上气泡左上角的小尾巴变成一块白色色块：不支持 clip-path 时改用小方块尾巴。'] },
    { v: '1.3.8', d: '2026-12-15', items: ['撤回后可重新编辑：长按自己发的消息 →「撤回」，聊天里显示「你撤回了一条消息 重新编辑」，点「重新编辑」原文回到输入框；被引用过的话，引用块里的原文还在。', '复制 / 转发：长按菜单新增「复制」「转发」。转发可选其他联系人或群聊（需要已有聊天记录），对方聊天里会收到这条消息，气泡上带「转发自「某某」」小标记。', '查找聊天记录：聊天右上角 ☰ →「查找聊天记录」：输入关键词搜索，结果里关键词高亮，点一条跳回聊天并闪烁那条消息；上方「图片 / 红包 / 转账」标签只看这一类。', '已读 / 未读：私聊里你发的消息下面显示灰色小字「未读」，TA回复后或过几秒变「已读」。TA的设定 → 聊天模式 → 聊天功能 →「已读回执」可关。', '群聊 @：群聊输入 @ 弹出成员列表（第一项「所有人」），选了自动插入；气泡里 @ 高亮。被 @ 的成员会回复，@所有人 时大家都回应；群成员也会 @你，会弹「有人@你」并高亮。', '拍一拍：双击聊天里的头像（对方的或自己的）：出现「你拍了拍「某某」」，头像抖一下，TA可能吐槽、回一句或拍回来；TA也会主动拍你（「某某」拍了拍你）。设置 → 聊天 →「拍一拍后缀」可以加自己的后缀，如「的小脑袋」。', '红包可以拆开：点TA的红包弹出微信样式的红包，点「開」转一下后显示金额，聊天里出现「你领取了某某的红包」，红包变成已领取；你发的红包可填金额（选填），TA会写 [领红包] 来领，显示「某某领取了你的红包」。', '转账收款 / 退还：点TA的转账打开收款页（待你收款 / 收款 / 退还），收了以后你这边出现「已收款」气泡、原转账显示已被接收；你给TA的转账由TA按性格决定收下还是退还。', '位置消息：位置气泡下面带地址，点开是模拟地图（街道 + 大头针 + 地名地址 + 距离），「导航」只是提示，不会真的导航。', '提示音：发送和收到消息有很短的提示音（WebAudio 生成），设置 → 聊天 →「消息提示音」可关，默认开。', '消息置顶：长按消息 →「置顶」，聊天顶部出现置顶条，点一下跳到那条；多条置顶时显示 1/2，每点一次换下一条；点 ✕ 取消当前这条。', '字体与气泡细调：设置 → 聊天 →「字体与气泡」：字体大小、气泡圆角、消息间距三个滑块，上面有实时预览，所有聊天生效；联系人的气泡皮肤仍会叠加在上面。', '日/夜快速切换：在手机里两根手指同时轻点两下，或长按页面顶部标题栏，即可切换夜间模式（两指滑动不会误触发）。'] },
    { v: '1.3.7', d: '2026-12-15', items: ['新增「语音通话」：聊天加号面板第二页 →「语音通话」打给TA；TA也会主动来电（亲密度越高越常打，可在 TA的设定 关掉「主动来电」）。通话中有计时，TA说的话以字幕文字一句句出现，你打字回话；有静音 / 免提按钮。来电有铃声和震动（来电界面右上角可关铃声）', '挂断后聊天里留下通话记录（通话时长 / 已取消 / 已拒绝 / 未接听），点开能看这通电话说了什么，TA之后也会记得', '新增「气泡皮肤」：TA的设定 →「气泡皮肤」，粉 / 蓝 / 绿 / 紫 / 黑夜、圆角大 / 方角 / 描边 / 渐变 / 便签，只对这个人的聊天生效；部分皮肤要亲密度解锁'] },
    { v: '1.3.6', d: '2026-12-15', items: ['新增「备注」：TA的设定 → 备注，可随时改，留空显示原名；聊天列表、聊天标题、气泡名字、人物列表都显示备注，生成时仍用真名。登角色的号时可以给角色的联系人改备注（按账号分开保存）', '新增群聊管理：群聊菜单 →「群聊设置」，群主可设置管理员、踢人、禁言（10分钟～永久）、全员禁言；管理员可禁言 / 踢出普通成员；名字旁显示群主 / 管理员标签', '被禁言、被踢出的成员不会在群聊回复里说话；你被禁言时输入框显示「你已被禁言」'] },
    { v: '1.3.5', d: '2026-12-15', items: ['消息引用：长按任意气泡 →「引用」，输入框上方出现引用预览（点 ✕ 取消），发出的消息上方带灰色引用块，点一下跳到原消息；TA会针对你引用的那句话回复，TA也会引用你的消息', '角色母语改成单独一页（和「所在地区」一样：顶部搜索 + 可滚动列表，当前语言高亮），手机上也能顺畅滑动；「让角色说中文」开关保留', '人物设定不再限制 5000 字，从酒馆同步会拉取完整设定，保存和生成时都不截断'] },
    { v: '1.3.4', d: '2026-12-15', items: ['修复部分安卓手机（如小米 MIUI / 澎湃系统的浏览器或内置 WebView）上手机打不开、点不动的问题：兼容较旧的浏览器内核，扩展文件夹被改名或酒馆部署在子路径下也能正常加载', '手机打开时点击、滑动不会再穿透到下面的酒馆（不会误触重新生成 / 侧边栏）；按钮点一下就有反应', '适配刘海屏 / 底部手势条的安全区，地址栏伸缩时高度不再错位', '加载或打开出错时会弹出提示，魔棒里的「捡手机」入口一直都在；浏览器禁用存储时也能用（本次关闭前有效）'] },
    { v: '1.3.3', d: '2026-12-14', items: ['编辑人物 · 人物设定直接显示酒馆里的原文：手机主人显示角色卡的描述 + 性格（+ 简短场景），联系人显示世界书里名字对得上的条目（找不到就取角色卡描述里提到TA的句子），上限提到 5000 字、输入框会自动变高可滚动', '人物设定旁新增「从酒馆同步」按钮，随时重新拉取；你手动改过的设定会一直保留，直到你再点同步', '生成聊天和手机内容时用的也是这份完整设定'] },
    { v: '1.3.2', d: '2026-12-14', items: [
        '「时间模式」「所在地区」「记忆系统」更好找了：TA的设定 里在「角色母语」下面直接加了这三行，点进去就能改（所在地区可搜索）',
        '设置里的「时间」「记忆系统」两块挪到了「双语翻译」下面',
    ] },
    { v: '1.3.1', d: '2026-12-14', items: [
        '「角色母语」选项扩到 37 种，带国家 / 地区：新增粤语、繁体中文（台湾）、英语（澳洲）、葡萄牙语（含巴西）、意大利语、荷兰语、瑞典语、挪威语、丹麦语、芬兰语、波兰语、捷克语、希腊语、土耳其语、阿拉伯语、希伯来语、波斯语、印地语、印尼语、马来语、菲律宾语、蒙古语、乌克兰语、匈牙利语、罗马尼亚语、斯瓦希里语，还能自定义；可以搜索',
        '新增「让角色说中文」开关（在角色母语下面）：打开后TA直接说中文、不带翻译；TA的设定 里显示「韩语 · 双语」或「说中文」',
    ] },
    { v: '1.3.0', d: '2026-12-14', items: [
        '新增「角色母语 · 双语翻译」：每个人物可以设母语（中文、韩语、日语、英语美式 / 英式、法语、德语、西班牙语、俄语、泰语、越南语或自定义）',
        '外国角色自动识别：角色卡、世界书、人物介绍里写了外国国籍或母语，第一次打开时自动开启双语；拿不准时用当前 API 判断一次',
        '母语不是中文时：TA用母语发消息，气泡里原文下面带灰色小字中文翻译，不能关闭；点一下气泡可以收起 / 展开这一条的翻译',
        '聊天、朋友圈、空间都生效；你自己发的消息不变。在「TA的设定 → 角色母语」或「编辑人物」里改，总开关在 设置 →「双语翻译」',
    ] },
    { v: '1.2.9', d: '2026-12-14', items: [
        '修复时间乱跳（一会儿下午2点一会儿深夜23:25）：新增「时间模式」，默认「现实时间」，手机时间只按真实时间走，不再跳到剧情时间；想跟剧情走可以改成「跟剧情时间」。同一段聊天里时间不会往回走',
        '新增「所在地区」：可以选你住在哪个国家 / 城市（70多个，可搜索），或跟随手机；时间按那里算（自动处理夏令时），回复也会按这个时间来，不会下午2点说晚安',
        '新增「记忆系统」：手机聊天每 30 条（可改成 50 条或自定义）自动总结一次，总结会带进之后的回复里，人物不会忘了以前聊过的事；设置里可以查看、修改、删除总结，或点「立即总结」',
    ] },
    { v: '1.2.8', d: '2026-12-13', items: [
        '修复手机不跟酒馆剧情时间的问题：以酒馆最新剧情时间为准，不会剧情下午了手机还在深夜',
        '新消息时间不会再比上一条早',
        '拉取模型改成正常的下拉列表，能看到全部模型',
    ] },
    { v: '1.2.7', d: '2026-12-13', items: ['聊天页顶部和导出截图里的「内容由AI生成」字样删掉了'] },
    { v: '1.2.6', d: '2026-12-13', items: [
        '手机消息会读取酒馆最新剧情，时间、地点、发生的事都跟剧情走，不会剧情到白天了手机还在说晚安',
    ] },
    { v: '1.2.5', d: '2026-12-13', items: [
        '「更新记录」改成单独的页面：我的 → 更多 / 设置 里点「更新记录」打开，最新版本在最上面，以前的版本可展开查看；更新弹窗只显示这次的内容，点「查看全部更新记录」跳到这个页面',
    ] },
    { v: '1.2.4', d: '2026-12-13', items: [
        '新增「更新记录」：更新弹窗只显示这次更新的内容，点「查看历史更新」可以看以前每个版本更新了什么；设置里也能随时打开',
    ] },
    { v: '1.2.3', d: '2026-12-13', items: [
        '亲密度「解锁AI技能」真的生效了（每个人物单独算）：亲密度到了就自动解锁，亲密度页可以用开关关掉',
        '主动打招呼（亲密度100）：好久没聊（3小时以上）时，打开手机 / 聊天列表，TA会按人设、酒馆剧情、记忆库和事件主动发来 1-3 条消息，聊天列表有未读角标；每段空档最多一次',
        '人物主动发朋友圈（亲密度200）：打开发现 / 朋友圈时，好久没发圈的人偶尔会发一条新动态，内容贴合TA的人设',
        '人物入驻空间（亲密度400）：TA的浏览记录、消费记录、记事本、位置、信箱、情绪打开时每天自动更新，不用再点「根据角色生成」；没到400仍是手动生成',
        '去掉「语音消息」技能，聊天里也不再出现语音条（模型写了语音只保留文字）',
        '亲密度页新增「礼物墙」：你送给TA的礼物按次数排列，点开看全部；以前在聊天里送过的礼物也会算进来',
    ] },
    { v: '1.2.2', d: '2026-12-13', items: [
        '「重回」移到聊天输入框加号面板第二页（第一个）；聊天里不再显示重回小条。不满意就点重回重新生成；长按这批回复可切换上一版 / 下一版',
    ] },
    { v: '1.2.1', d: '2026-12-13', items: [
        '小窗长按一下（约半秒不动）就直接关闭，不想玩时不用再放大去点 ✕；点魔棒可重新打开',
    ] },
    { v: '1.2.0', d: '2026-12-13', items: [
        '新增「亲密度」页：人物资料页的爱心、聊天页右上角的爱心都能点开；亲密度按真实互动累计（聊天每条+1、每天最多10；朋友圈点赞/评论+1、每天最多2；送礼物加对应亲密度），显示你们一共聊了几天和「解锁AI技能」进度',
        '朋友圈每条动态右下角的 ·· 可以点赞、评论（算朋友圈互动亲密度）',
        'TA 的设定页重做：人物设定 → 编辑人物、对话设定 → 聊天模式、记忆库、长记忆、事件、自设、模型切换、重启、聊天背景',
        '新增「记忆库」：兴趣爱好、职业、性格、口头禅、MBTI 等 15 个标签，按角色卡自动点亮，点标签可查看、修改或让 AI 单独生成，也能 +添加 自己的标签；点亮的记忆会写进聊天提示词',
        '新增「人物事件」：记录你们共同经历的重要事件，可手动添加，也可以根据酒馆聊天记录和手机聊天自动整理；事件会写进聊天提示词',
        '新增「聊天模式」（每个人物单独设置）：剧情模式（消息里可带简短的（）动作表情）/ 简洁模式（纯台词，默认）；语言风格可手写或点 冷酷 / 傲娇 / 强势 / 奶狗 / AI生成 按人设生成；表情回复、时间感知（读真实北京时间）、输入状态（对方正在输入…）开关都会真的生效',
        '新增「切换大模型」：每个人物可以单独用 酒馆当前 API、或自定义 API 里拉取过的任一模型，不满意就换',
        '新增「编辑人物」：头像、昵称、性别、类型（AI互动 / 做饭：自己写双方的消息）、出处、人物设定和开场白（都能 AI 按角色生成）、人物状态',
        '「重启」改成重启AI：TA会忘掉之前的聊天记忆（记录还在），对话跑偏时可以用；「长记忆」打开后回复会参考更多聊天记录',
        '浏览记录、消费记录、记事本、位置、信箱：没生成前显示空状态，点「根据角色生成」或右上角刷新才生成，内容更贴合角色；空间页也能直接进 TA的空间',
        '情绪改成月历：本月每天的情绪表情和颜色、今天有标记，下面是「本月情绪」总结和「最近记录」',
    ] },
    { v: '1.1.9', d: '2026-12-13', items: [
        '聊天里新增「重回」：对方回复后，最后一批回复下面有 重回 和 ‹ 1/2 › ，不满意可以重新生成，旧版本都保留，可以来回切换',
        '长按消息 →「多选 · 导出长图」：点消息选一段连续的聊天，一键导出成带头像、气泡和联系人名的长图片（PNG）',
        '长按消息 →「编辑」：可以修改消息内容和显示的时间，时间分隔条也能改',
        '新增锁屏：从魔棒打开手机时先显示锁屏，拖动滑块或上滑解锁；不想要可以在 我的 → 更多 → 账号管理 里关掉「锁屏」',
        '「切换人设」改成酒馆面具选择器的样子：每个人设显示头像、名字和简介，当前选中的高亮；选中的人设头像也会用在手机里',
    ] },
    { v: '1.1.8', d: '2026-12-13', items: [
        '我的人设：直接读取酒馆里的全部用户人设（面具），每个角色单独选一个，不用再自己添加',
        '小窗：去掉右下角的斜杠和「我的」下面的横线（右下角仍可拖动调大小）',
    ] },
    { v: '1.1.7', d: '2026-12-13', items: [
        '新增「使用酒馆预设」开关（我的 → 更多 → 生成用的 API）：打开后会带上你当前预设的文风和规则',
        '预设里的思维链、状态栏、小剧场、总结等条目自动跳过，输出里的思考过程和状态栏也会被删掉，不会出现在手机里',
    ] },
    { v: '1.1.6', d: '2026-12-13', items: [
        '小窗点一下顶部小条就回到全屏（拖它是移动位置）',
        '修复：「此次更新了什么」等弹窗内容太长时滑不动，现在可以上下滑',
    ] },
    { v: '1.1.5', d: '2026-12-13', items: [
        '人设（面具）按角色分开记：每个角色卡单独选自己的人设，换角色自动换；没选过的角色跟随酒馆当前面具',
        '修复：打开「我的人设」等页面时报错的问题',
    ] },
    { v: '1.1.4', d: '2026-12-13', items: [
        '小窗去掉顶部的 ⤢ 和 ✕，只留一个小拖动条：拖它移位置，双击它回到全屏；两指捏合或拖右下角调大小',
        '长句不再被拆成两个气泡：一句话会完整放在一个框里，提示词也改成不许把一句话断开发',
        '世界书可以搜索：世界书列表和条目页顶部都有搜索框，按名字或内容筛选',
    ] },
    { v: '1.1.2', d: '2026-12-13', items: [
        '小窗可自由调整大小：拖小窗右下角的斜纹角标，宽高随意拉；去掉了 －＋ 按钮',
        '输入栏的语音按钮换成括号按钮，点一下插入（），光标落在括号中间，方便写动作',
    ] },
    { v: '1.1.1', d: '2026-12-13', items: [
        '去掉小窗的黑色手机边框，改成白色圆角卡片+柔和阴影；小窗顶部控制条也改成白色',
    ] },
    { v: '1.1.0', d: '2026-12-13', items: [
        '聊天底部输入栏往下移，贴近屏幕底部',
    ] },
    { v: '1.0.9', d: '2026-12-13', items: [
        '表情包全部换成新的 45 个高清小鸡表情',
        '去掉顶部显示时间的状态栏',
        '全屏时去掉右侧小圆钮；在首页按手机返回键，直接退出全屏、缩成小窗',
    ] },
    { v: '1.0.8', d: '2026-12-13', items: [
        '表情包不再发透：白色身体是实心的，聊天背景和夜间模式下都能看清',
    ] },
    { v: '1.0.7', d: '2026-12-13', items: [
        '优化卡顿：加载时的灰色占位不再逐条闪动画，减少手机发热和卡顿；生成联系人时会显示「正在生成…」和已等待秒数，不再像卡死',
    ] },
    { v: '1.0.6', d: '2026-12-13', items: [
        '手机上也能开小窗：屏幕右侧的小圆钮一点就缩成小窗，可以边玩酒馆边看；拖动小窗顶部的黑条移位置，用 －＋ 调大小，⤢ 回到全屏',
    ] },
    { v: '1.0.5', d: '2026-12-13', items: [
        '新增表情包（64个）和礼物（96个）：聊天输入框可发表情、送礼物，送礼加亲密度；金币不够可以买（模拟，不扣真钱）',
        '「我的」页面补全：修改背景、切换人设、紧急联系人、青少年模式、实名认证、问题反馈、关注列表、我的主页、更多',
        '夜间模式重做：深灰底，聊天区也变暗',
        '修复：登录账号列表头像被拉成椭圆，现在是正常圆头像',
        '修复：世界书条目点选后页面跳空白',
        '去掉底部那条横杠',
    ] },
    { v: '1.0.4', d: '2026-12-13', items: [
        '设置里新增「登录账号」：可以登角色的号（捡到TA的手机）、登自己的号，或任选一个角色的号',
        '人物页「TA的设定」按 TalkMaker 重做：基础设定 / 进阶设定 / 其他设置，可查看人物设定、对话设定、记忆库、事件、自设等',
        '聊天页加号旁边的按钮进入「我的人物」列表',
        '新增日间 / 夜间模式：「我的」右上角月亮一键切换，设置里也能开关',
        '人物页右上角和 ☰ 菜单按原样：分享 + 菜单，菜单带 👍点赞 / 🦶踩一下 / 删除人物',
    ] },
    { v: '1.0.3', d: '2026-12-13', items: [
        '聊天气泡按 TalkMaker 重做：顶角小尖、名字在气泡上方、时间在气泡外侧；+ 面板「头像显示」切换我的消息带不带头像',
        '新增小窗模式：手机变成可拖动的小窗，后面酒馆照常聊；小窗上可放大、缩小、回全屏、关闭',
        '不再自己退出：点遮罩、切换聊天都不会关掉手机；底部横条改为返回上一页 / 收成小窗',
        '自定义 API 可选流式或非流式输出',
        '设置里可以使用世界书：勾选要用的世界书，还能逐条选择条目',
    ] },
    { v: '1.0.1', d: '2026-12-13', items: [
        '修复聊天页一直卡在「正在翻看聊天记录…」：显示已等待秒数，150 秒没返回就报错并给重试按钮',
        '同一段聊天重复点开时会等同一次生成，不会再空白或重复生成',
    ] },
    { v: '1.0.0', d: '2026-12-13', items: [
        '新插件「捡手机」：捡到当前角色的手机，翻看 TA 的聊天记录',
        '聊天 / 人物 / 发现 / 我的 四个页面与开屏，按 TalkMaker 的样子还原',
        '联系人与线上聊天记录按角色卡 + 酒馆聊天记录生成，新增群聊',
        '只生成线上消息：自动过滤动作、心理、旁白和括号描写',
        'TA的世界、朋友圈、论坛体、空间、香香饭（捡手机文学）按需生成，每项都能重新生成',
    ] },
];
const ctx = () => { try { return (window.SillyTavern && window.SillyTavern.getContext && window.SillyTavern.getContext()) || {}; } catch (e) { return {}; } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const el = html => { const t = document.createElement('template'); t.innerHTML = String(html).trim(); return t.content.firstElementChild; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const PALETTE = ['#6aa9b8', '#e8a37c', '#8fb27a', '#b39ddb', '#f0b65e', '#7fa7d9', '#e58f9e', '#7cbfa8', '#c9a27e', '#9aa7c4'];
const colorOf = name => PALETTE[hash(name) % PALETTE.length];
const initialOf = name => { const t = String(name || '?').trim(); return t ? Array.from(t)[0].toUpperCase() : '?'; };

/* ---------------- 设置 ---------------- */
function S() {
    const c = ctx();
    const all = (c.extensionSettings && typeof c.extensionSettings === 'object') ? c.extensionSettings : lsSettings();
    if (!all[MODULE] || typeof all[MODULE] !== 'object') { const b = lsSettings()[MODULE]; all[MODULE] = b && typeof b === 'object' ? b : {}; }
    const s = all[MODULE];
    if (!s.api || typeof s.api !== 'object') s.api = {};
    const a = s.api;
    if (a.mode !== 'custom') a.mode = 'st';
    a.url = a.url || ''; a.key = a.key || ''; a.model = a.model || '';
    if (typeof a.temp !== 'number') a.temp = 0.9;
    if (!Array.isArray(a.models)) a.models = [];
    if (typeof a.stream !== 'boolean') a.stream = false;
    if (typeof a.preset !== 'boolean') a.preset = false;
    if (typeof s.mini !== 'boolean') s.mini = false;
    if (s.timeMode !== 'story') s.timeMode = 'real';   // 默认现实时间
    if (typeof s.tz !== 'string') s.tz = '';           // '' = 跟随手机
    if (!s.mem || typeof s.mem !== 'object') s.mem = {};
    if (typeof s.mem.on !== 'boolean') s.mem.on = true;
    if (!(+s.mem.every >= 10)) s.mem.every = 30;
    if (typeof s.dark !== 'boolean') s.dark = false;
    if (!Array.isArray(s.personas)) s.personas = [];
    if (!s.personaByChar || typeof s.personaByChar !== 'object') s.personaByChar = {};
    if (!s.account || typeof s.account !== 'object') s.account = {};
    if (!['char', 'user', 'other'].includes(s.account.mode)) s.account.mode = 'char';
    s.account.avatar = s.account.avatar || '';
    if (!s.wi || typeof s.wi !== 'object') s.wi = {};
    if (typeof s.wi.on !== 'boolean') s.wi.on = false;
    if (!Array.isArray(s.wi.books)) s.wi.books = [];
    if (!s.wi.off || typeof s.wi.off !== 'object') s.wi.off = {};
    if (!s.wi.ov || typeof s.wi.ov !== 'object') s.wi.ov = {};
    // 1.4.6 旧版「关掉的条目」迁移成手动开关
    for (const b of Object.keys(s.wi.off)) { const o = s.wi.ov[b] = s.wi.ov[b] || {}; (s.wi.off[b] || []).forEach(u => { if (typeof o[u] !== 'boolean') o[u] = false; }); }
    s.wi.off = {};
    // 1.5.2 迁移：之前的错误默认把条目都关了，一次性清掉所有「关」的记录，恢复为开启（之后用户自己关的会正常保存）
    if (!s.wi.m152) { for (const b of Object.keys(s.wi.ov)) { const o = s.wi.ov[b] || {}; for (const u of Object.keys(o)) if (o[u] === false) delete o[u]; } s.wi.m152 = 1; }
    if (!s.api.pM152 && s.api.pOv && typeof s.api.pOv === 'object') { for (const k of Object.keys(s.api.pOv)) { const o = s.api.pOv[k] || {}; for (const u of Object.keys(o)) if (o[u] === false) delete o[u]; } }
    if (s.api) s.api.pM152 = 1;
    if (!s.api.pOv || typeof s.api.pOv !== 'object') s.api.pOv = {};
    if (!Number.isFinite(s.miniScale)) s.miniScale = 0.6;
    if (!Number.isFinite(s.miniW)) s.miniW = 250;
    if (!Number.isFinite(s.miniH)) s.miniH = 470;
    if (!s.miniPos || typeof s.miniPos !== 'object') s.miniPos = { x: -1, y: -1 };
    if (!Number.isFinite(s.nContacts)) s.nContacts = 6;
    if (!Number.isFinite(s.nGroups)) s.nGroups = 2;
    if (!Number.isFinite(s.nMsgs)) s.nMsgs = 30;
    if (!Number.isFinite(s.nHistory)) s.nHistory = 20;
    if (s.strict !== 'normal' && s.strict !== 'loose') s.strict = 'strict';
    if (typeof s.splash !== 'boolean') s.splash = true;
    if (typeof s.lock !== 'boolean') s.lock = true;
    if (typeof s.follow !== 'boolean') s.follow = true;
    if (typeof s.bi !== 'boolean') s.bi = true;        // 双语翻译总开关（外国角色）
    return s;
}
// 1.4.0：拿不到酒馆的设置（精简版 / 改版酒馆）就存在浏览器本地
function lsSettings() { if (!window.__ppSettings || typeof window.__ppSettings !== 'object') { let o = {}; try { o = JSON.parse(localStorage.getItem('pp:settings') || '{}') || {}; } catch (e) { o = {}; } window.__ppSettings = o; } return window.__ppSettings; }
const saveSettings = () => {
    const c = ctx(); let ok = false;
    try { if (c.extensionSettings && typeof c.saveSettingsDebounced === 'function') { c.saveSettingsDebounced(); ok = true; } } catch (e) { /* ignore */ }
    if (!ok) { try { const o = lsSettings(); if (c.extensionSettings && c.extensionSettings[MODULE]) o[MODULE] = c.extensionSettings[MODULE]; localStorage.setItem('pp:settings', JSON.stringify(o)); } catch (e) { /* ignore */ } }
};

/* ---------------- 存储（IndexedDB，失败退回 localStorage） ---------------- */
const KV = {
    db: null, bad: false, mem: {},   // IndexedDB 不可用 / 卡住 → localStorage → 内存
    open() {
        if (this.db) return Promise.resolve(this.db);
        if (this.bad) return Promise.reject(new Error('no idb'));
        return new Promise((res, rej) => {
            const fail = e => { this.bad = true; clearTimeout(to); rej(e || new Error('idb')); };
            const to = setTimeout(() => fail(new Error('idb timeout')), 3000);
            try {
                if (!window.indexedDB) return fail(new Error('no idb'));
                const r = indexedDB.open('st_pickphone', 1);
                r.onupgradeneeded = () => r.result.createObjectStore('kv');
                r.onsuccess = () => { clearTimeout(to); this.db = r.result; res(this.db); };
                r.onerror = () => fail(r.error);
                r.onblocked = () => fail(new Error('idb blocked'));
            } catch (e) { fail(e); }
        });
    },
    async get(k) {
        try {
            const db = await this.open();
            const v = await new Promise((res, rej) => { const to = setTimeout(() => rej(new Error('idb slow')), 4000); const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => { clearTimeout(to); res(q.result); }; q.onerror = () => { clearTimeout(to); rej(q.error); }; });
            if (v === undefined) { try { const l = localStorage.getItem('pp:' + k); if (l) return JSON.parse(l); } catch (e2) { /* ignore */ } return this.mem[k]; }
            return v;
        } catch (e) { try { const v = localStorage.getItem('pp:' + k); if (v) return JSON.parse(v); } catch (e2) { /* ignore */ } return this.mem[k]; }
    },
    async set(k, v) {
        try {
            const db = await this.open();
            await new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); });
        } catch (e) { this.mem[k] = v; try { localStorage.setItem('pp:' + k, JSON.stringify(v)); } catch (e2) { /* ignore */ } }
    },
    async del(k) {
        try { const db = await this.open(); await new Promise(res => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = res; t.onerror = res; }); } catch (e) { /* ignore */ }
        delete this.mem[k]; try { localStorage.removeItem('pp:' + k); } catch (e) { /* ignore */ }
    },
};

/* ---------------- 角色 / 用户 ---------------- */
let wiMod = null;
try { import(stUrl('scripts/world-info.js')).then(m => { wiMod = m; }).catch(() => { /* ignore */ }); } catch (e) { /* ignore */ }
function wiNames() { try { const n = (wiMod && wiMod.world_names) || ctx().worldNames || []; return Array.isArray(n) ? [...n] : []; } catch (e) { return []; } }
const wiCache = {};
// 1.5.2 读酒馆的禁用字段要严格：只有明确 disable===true（或 enabled===false）才算禁用；字符串 "false" 等不再被当成禁用
function wiDis(e) { const t = v => v === true || v === 1 || v === 'true' || v === '1'; const f = v => v === false || v === 0 || v === 'false' || v === '0'; if ('disable' in e && e.disable != null) return t(e.disable); if ('enabled' in e && e.enabled != null) return f(e.enabled); return false; }
async function wiEntries(book, force) {
    if (wiCache[book] && !force) return wiCache[book];
    const f = ctx().loadWorldInfo || (wiMod && wiMod.loadWorldInfo);
    if (!f) return [];
    let d = null; try { d = await f(book); } catch (e) { d = null; }
    const arr = d && d.entries ? Object.values(d.entries).filter(e => e && e.content).map(e => ({ uid: String(e.uid), name: e.comment || (Array.isArray(e.key) ? e.key.join('、') : '') || clip(e.content, 16), comment: e.comment || '', keys: Array.isArray(e.key) ? e.key.map(String).filter(k => k.trim()) : [], content: e.content, disable: wiDis(e), constant: e.constant === true || e.constant === 'true' || e.constant === 1, order: +e.order || 100, depth: +e.scanDepth > 0 ? +e.scanDepth : 0, cs: !!e.caseSensitive })) : [];
    wiCache[book] = arr; return arr;
}
async function wiPreload() { const w = S().wi; if (!w.on) return; for (const b of w.books) await wiEntries(b); }
// 1.4.6 世界书改为手动：用哪个开哪个。只发送「勾选的世界书」里「开着的条目」，不再按关键词扫描剧情；条目默认跟酒馆一致（酒馆里禁用的默认关）
let wiLast = { at: 0, hits: [] };   // 最近一次生成实际发送的条目（设置页显示用）
// 1.5.2 条目默认全部开启（含常驻），绝不自动关闭；想关哪条自己关
function wiOn(book, e) { const o = (S().wi.ov || {})[book] || {}; return typeof o[e.uid] === 'boolean' ? o[e.uid] : true; }
function wiSet(book, uid, v) { const w = S().wi; w.ov = w.ov || {}; const o = w.ov[book] = w.ov[book] || {}; o[uid] = !!v; }
function wiTriggered() {
    const w = S().wi; if (!w.on) return [];
    const hits = [];
    for (const b of w.books) (wiCache[b] || []).forEach(e => { if (wiOn(b, e)) hits.push({ book: b, uid: e.uid, name: e.name, why: '已开', order: e.order, content: e.content }); });
    hits.sort((a, b) => a.order - b.order);
    return hits;
}
function wiText(cn) {
    const hits = wiTriggered();
    wiLast = { at: Date.now(), hits: hits.map(h => ({ book: h.book, uid: h.uid, name: h.name, why: h.why })) };
    if (!hits.length) return '';
    const t = hits.map(h => sub(h.content, cn)).join('\n');
    return fastOn() && t.length > 6000 ? t.slice(0, 6000) + '…' : t;   // 1.6.8 快速生成：世界书最多 6000 字
}
let personaMod = null;
try { import(stUrl('scripts/personas.js')).then(m => { personaMod = m; }).catch(() => { /* ignore */ }); } catch (e) { /* ignore */ }
function rawChar() {
    const c = ctx();
    let ch = null;
    try { const a = S().account; if (a.mode === 'other' && a.avatar && c.characters) { const o = c.characters.find(x => x.avatar === a.avatar); if (o) return o; } } catch (e) { /* ignore */ }
    if (c.characterId !== undefined && c.characterId !== null && c.characters) ch = c.characters[c.characterId];
    if (!ch && c.groupId && c.groups && c.characters) {
        const g = c.groups.find(x => x.id === c.groupId);
        const av = g && g.members && g.members[0];
        if (av) ch = c.characters.find(x => x.avatar === av);
    }
    return ch || null;
}
function isUserAcct() { try { return S().account.mode === 'user'; } catch (e) { return false; } }
function personaKey() { const ch = rawChar(); return ch ? (ch.avatar || ch.name || '_') : '_'; }
function stPersonas() {
    try {
        const pu = ctx().powerUserSettings || {}; const ds = pu.persona_descriptions || {};
        return Object.entries(pu.personas || {}).map(([key, name]) => ({ key, name: String(name || key), desc: (ds[key] && ds[key].description) || '' }));
    } catch (e) { return []; }
}
function personaSel() { const v = (S().personaByChar || {})[personaKey()]; return typeof v === 'string' ? v : ''; }
function selPersona() { const k = personaSel(); return k ? (stPersonas().find(p => p.key === k) || null) : null; }
function realUserName() { const p = selPersona(); return (p && p.name) || ctx().name1 || '你'; }
// 登自己的号时，手机主人是用户，“对方”是角色
function userName() { if (isUserAcct()) { const ch = rawChar(); return (ch && ch.name) || 'TA'; } return realUserName(); }
function sub(t, cn) { return String(t || '').replace(/\{\{char\}\}/gi, cn || 'TA').replace(/\{\{user\}\}/gi, realUserName()); }
function clip(t, n) { t = String(t || '').trim(); return t.length > n ? t.slice(0, n) + '…' : t; }
function curChar() {
    if (isUserAcct()) {
        const ch = charCard(); const u = realUser();
        return { key: 'me#' + (u.key || u.name) + '#' + (ch ? ch.key : '_'), name: u.name, avatar: u.avatar, desc: u.desc || '（用户本人）', personality: '', scenario: ch ? ch.scenario : '', world: ch ? ch.world : '', isMe: true };
    }
    return charCard();
}
function charCard() {
    const ch = rawChar();
    if (!ch) return null;
    const name = ch.name || 'TA';
    const d = ch.data || {};
    const avatar = ch.avatar && ch.avatar !== 'none' ? `${stUrl('thumbnail')}?type=avatar&file=${encodeURIComponent(ch.avatar)}` : '';
    const book = (d.character_book && Array.isArray(d.character_book.entries)) ? d.character_book.entries.filter(e => e && e.enabled !== false && e.content).map(e => sub(e.content, name)) : [];
    return {
        key: ch.avatar || name, name, avatar,
        desc: String(sub(ch.description || d.description, name) || '').trim(),   // 1.6.4 角色卡人设不截断
        personality: String(sub(ch.personality || d.personality, name) || '').trim(),
        scenario: String(sub(ch.scenario || d.scenario, name) || '').trim(),
        world: clip(book.join('\n'), 1600),
    };
}
function curUser() {
    if (isUserAcct()) { const ch = charCard() || { name: 'TA', avatar: '', desc: '' }; return { name: ch.name, avatar: ch.avatar, desc: [ch.desc, ch.personality && ('性格：' + ch.personality), ch.scenario && ('场景：' + ch.scenario)].filter(Boolean).join('\n') }; }
    return realUser();
}
function realUser() {
    let avatar = '';
    const sp0 = selPersona();
    const f = (sp0 && sp0.key) || (personaMod && personaMod.user_avatar);
    if (f) avatar = `${stUrl('thumbnail')}?type=persona&file=${encodeURIComponent(f)}`;
    else {
        const img = document.querySelector('#chat .mes[is_user="true"] .avatar img');
        if (img && img.getAttribute('src')) avatar = img.getAttribute('src');
    }
    const c = ctx();
    let desc = '';
    try { desc = (c.powerUserSettings && c.powerUserSettings.persona_description) || ''; } catch (e) { /* ignore */ }
    const sp = selPersona(); if (sp) desc = sp.desc || '';
    return { name: realUserName(), key: f || '', avatar, desc: clip(sub(desc), 800), descFull: String(sub(desc) || '').trim() };
}
function recentHistory(n) {
    const c = ctx(); const chat = Array.isArray(c.chat) ? c.chat : [];
    const ch = rawChar(); const cn = ch ? ch.name : 'TA';
    return chat.filter(m => m && !m.is_system && m.mes).slice(-n).map(m => `${m.is_user ? (m.name || userName()) : (m.name || cn)}：${clip(String(m.mes).replace(/<[^>]+>/g, '').replace(/\s+/g, ' '), 260)}`).join('\n');
}

/* ---------------- 跟随酒馆剧情：最新剧情 + 剧情里的时间 ---------------- */
function followOn() { return S().follow !== false; }
function fastOn() { try { return S().fast !== false; } catch (e) { return true; } }   // 1.6.8 快速生成：精简提示词
const FAST_TAIL = 4;
// 1.5.2 读酒馆「当前」聊天：getContext().chat（每次现取，不缓存）→ 精简版/TT 的 window.chat；每条取当前选中的 swipe
function stChatArr() { const c = ctx(); if (Array.isArray(c.chat) && c.chat.length) return c.chat; try { if (Array.isArray(window.chat) && window.chat.length) return window.chat; } catch (e) { /* ignore */ } return Array.isArray(c.chat) ? c.chat : []; }
function stMes(m) { if (!m) return ''; let t = m.mes; if (Array.isArray(m.swipes) && Number.isInteger(m.swipe_id) && typeof m.swipes[m.swipe_id] === 'string' && m.swipes[m.swipe_id].trim()) t = m.swipes[m.swipe_id]; return typeof t === 'string' ? t : ''; }
function stMsgs() { return stChatArr().filter(m => m && !m.is_system && stMes(m).trim()).map(m => (m.mes === stMes(m) ? m : Object.assign({}, m, { mes: stMes(m), _o: m }))); }
function stClean(t) { return stPlain(t).replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim(); }
// 最新的 N 条酒馆消息（最后的最重要：太长时保留开头一点 + 结尾大部分）
function latestStory() {
    const fast = fastOn();
    const all0 = stMsgs(); if (!all0.length) return { latest: '', older: '' };
    const all = fast && followOn() ? all0.slice(0, Math.max(0, all0.length - FAST_TAIL)) : all0;   // 1.6.8 最后几条在用户提示词末尾（storyTail）里，不再重复发
    if (!all.length) return { latest: '（最新几条见本次任务末尾的「最新线下剧情」）', older: '' };
    const ch = rawChar(); const cn = ch ? ch.name : 'TA';
    const nh = S().nHistory; const N = fast ? 10 : clamp(Math.max(nh || 0, 20), 12, 24);   // 1.5.2 至少带最近 20 条
    const line = (m, n) => { let t = stClean(m.mes).replace(/\n/g, ' '); if (t.length > n) t = t.slice(0, Math.round(n * 0.3)) + '……' + t.slice(-Math.round(n * 0.7)); return `${m.is_user ? (m.name || userName()) : (m.name || cn)}：${t}`; };
    const out = []; let used = 0; let i = all.length - 1;
    for (; i >= 0 && out.length < N; i--) {
        const l = line(all[i], out.length < 2 ? 1200 : 600);
        if (out.length && used + l.length > (fast ? 5000 : 10000)) break;
        out.unshift(l); used += l.length;
    }
    const olderMsgs = nh > out.length ? all.slice(Math.max(0, i + 1 - (nh - out.length)), i + 1) : [];
    let older = olderMsgs.map(m => line(m, 200)).join('\n');
    // 1.4.3 自动同步进手机的剧情：比当前窗口更早的部分也带上（只是文字，不额外调用 API）
    try {
        const first = i + 1 < all.length ? all[i + 1] : null; const ca = stChatArr(); const fi = first ? ca.indexOf(first._o || first) : -1;
        const syn = fi > 0 && typeof syncedOlder === 'function' ? syncedOlder(fi, Math.max(20, nh - out.length)) : [];
        if (syn.length > olderMsgs.length) {
            let s = syn.map(x => { let t = String(x.t).replace(/\n/g, ' '); if (t.length > 200) t = t.slice(0, 60) + '……' + t.slice(-140); return `${x.n}：${t}`; });
            while (s.join('\n').length > 4000 && s.length > 4) s.shift();
            older = s.join('\n');
        }
    } catch (e) { /* ignore */ }
    return { latest: out.join('\n'), older };
}
const CN_D = { '零': 0, '〇': 0, '一': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
// 中文数字（0-99）：五 / 十二 / 四十二 / 二十 / 零五
function cnNum(s) {
    s = String(s || ''); if (/^\d+$/.test(s)) return +s;
    if (!s || /[^零〇一二两三四五六七八九十]/.test(s)) return NaN;
    if (s.includes('十')) { const [a, b] = s.split('十'); return (a ? CN_D[a] : 1) * 10 + (b ? CN_D[b] : 0); }
    if (s.length === 2) return CN_D[s[0]] * 10 + CN_D[s[1]];
    return CN_D[s];
}
const STORY_SEG = [['凌晨', 3], ['黎明', 5], ['拂晓', 5], ['清晨', 6], ['早晨', 7], ['早上', 7], ['一大早', 7], ['天亮', 7], ['上午', 9], ['中午', 12], ['正午', 12], ['午后', 14], ['下午', 15], ['傍晚', 18], ['黄昏', 18], ['日落', 18], ['入夜', 20], ['晚上', 20], ['夜里', 21], ['夜晚', 21], ['深夜', 23], ['半夜', 0], ['午夜', 0]];
const SEG_RE = new RegExp('(' + STORY_SEG.map(x => x[0]).join('|') + ')', 'g');   // 前一个字不能是 昨今明前后每（不用后行断言，兼容旧 WebView）
function segOf(h) { return h < 5 ? '凌晨' : h < 8 ? '早上' : h < 11 ? '上午' : h < 13 ? '中午' : h < 18 ? '下午' : h < 23 ? '晚上' : '深夜'; }
const PRE_W = '凌晨|清晨|早上|早晨|一早|上午|中午|正午|午后|下午|傍晚|黄昏|晚上|夜里|夜晚|夜间|深夜|半夜|午夜|今早|今晨|今天下午|今天上午|今天中午|今天早上';
function fixH(h, pre, ap) {
    pre = pre || ''; ap = String(ap || '').toLowerCase().replace(/\./g, '');
    if (ap === 'pm') return h < 12 ? h + 12 : h;
    if (ap === 'am') return h === 12 ? 0 : h;
    if (/半夜|午夜|凌晨/.test(pre)) return h === 12 ? 0 : h;
    if (/晚|夜/.test(pre)) return h === 12 ? 0 : h >= 4 && h < 12 ? h + 12 : h;
    if (/下午|午后|傍晚|黄昏/.test(pre)) return h < 12 ? h + 12 : h;
    if (/中午|正午/.test(pre)) return h < 5 ? h + 12 : h;
    if (/早|上午|晨/.test(pre)) return h === 12 ? 0 : h;
    return h;
}
const NOT_NOW = /(明[天早晚日]|后天|昨[天晚日夜]|前天|上次|那天|那晚|约好|约在|定在|改到|推到|等到|直到|截止|之前|以前)\s*$/;
// 从一段文字里找最后提到的时间。loose：标注过的「时间：」文字，可以放宽（裸的「五点」也算）
function timeIn(t, loose) {
    t = String(t || ''); let best = null;
    const take = (idx, h, m, pre) => { if (!(h >= 0 && h <= 24) || !(m >= 0 && m < 60)) return; if (NOT_NOW.test(t.slice(Math.max(0, idx - 6), idx))) return; if (!best || idx >= best.idx) best = { idx, h: h % 24, m, pre }; };
    // 17:42 / 下午5:42 / 5:42 PM / PM 5:42 / 17:42:30
    const reA = new RegExp(`(${PRE_W})?\\s*(AM|PM|am|pm|A\\.M\\.|P\\.M\\.)?\\s*(\\d{1,2})\\s*[:：]\\s*(\\d{2})(?:[:：]\\d{2})?(?![\\d:：])\\s*(AM|PM|am|pm|a\\.m\\.|p\\.m\\.)?`, 'g');
    let m;
    while ((m = reA.exec(t))) { const g3 = m.index + m[0].search(/\d/); if (g3 > 0 && /[\d:：.]/.test(t[g3 - 1])) { reA.lastIndex = m.index + 1; continue; } take(m.index, fixH(+m[3], m[1], m[5] || m[2]), +m[4], m[1]); }
    // 17点42分 / 17时42分 / 下午五点四十二 / 五点半 / 下午5点
    const N = '(\\d{1,2}|[零〇一二两三四五六七八九十]{1,3})';
    const reB = new RegExp(`(${PRE_W})?\\s*${N}\\s*[点點时時](?:(半|一刻|三刻|${N}分?)|(钟|整))?`, 'g');
    while ((m = reB.exec(t))) {
        const h = cnNum(m[2]); if (isNaN(h)) continue;
        const mm = m[3] === '半' ? 30 : m[3] === '一刻' ? 15 : m[3] === '三刻' ? 45 : m[4] != null ? cnNum(m[4]) : 0;
        if (isNaN(mm)) continue;
        // 「一点」「快一点」之类：没有时间段词、没有分钟、也不是「钟/整」时，只在标注过的时间里才算
        if (!loose && !m[1] && m[3] == null && !m[5] && !(/\d/.test(m[2]) && /[时時]/.test(m[0]))) continue;
        take(m.index, fixH(h, m[1]), mm, m[1]);
    }
    if (best) return { h: best.h, m: best.m };
    let seg = null; SEG_RE.lastIndex = 0;
    while ((m = SEG_RE.exec(t))) { if (m.index > 0 && '昨今明前后每'.indexOf(t[m.index - 1]) >= 0) { SEG_RE.lastIndex = m.index + 1; continue; } seg = m[1]; }
    if (seg) return { h: STORY_SEG.find(x => x[0] === seg)[1], m: null, seg };
    return null;
}
// 日期：6月22日 / 六月二十二日 / 2026-06-22 / 6/22
function dateIn(t) {
    t = String(t || ''); let r = null, m;
    const re1 = /(\d{1,2}|[一二三四五六七八九十]{1,3})\s*月\s*(\d{1,2}|[一二三四五六七八九十]{1,3})\s*[日号號]/g;
    while ((m = re1.exec(t))) { const mo = cnNum(m[1]), d = cnNum(m[2]); if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) r = { mo, d, idx: m.index }; }
    const re2 = /(?:\d{4}[-/.年])(\d{1,2})[-/.月](\d{1,2})(?!\d)/g;
    while ((m = re2.exec(t))) { if (m.index > 0 && /\d/.test(t[m.index - 1])) { re2.lastIndex = m.index + 1; continue; } const mo = +m[1], d = +m[2]; if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && (!r || m.index > r.idx)) r = { mo, d, idx: m.index }; }
    return r ? `${r.mo}月${r.d}日` : '';
}
// 一条酒馆消息的纯文字：去掉思维链、注释、HTML 标签（状态栏、代码块里的字保留）
function stPlain(raw) {
    return String(raw || '').replace(/<(think|thinking|reasoning)>[\s\S]*?<\/\1>/gi, '').replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/```[\w-]*/g, '\n')
        .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(div|p|li|tr|td|th|span|section|details|summary|h\d)>/gi, '\n').replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}
const TIME_LABEL = /(?:【\s*(?:当前|现在)?\s*(?:时间|时刻|日期|Time)\s*】\s*[:：]?|\[\s*(?:当前|现在)?\s*(?:时间|时刻|日期|Time)\s*\]\s*[:：]?|(?:⏰|🕐|🕒|🕘|⌚)\s*[:：]?|(?:当前时间|现在时间|当前时刻|时间|时刻|日期|Time|time|TIME)\s*[:：|｜])\s*([^\n|｜<>]{1,60})/g;
function z2(n) { return String(n).padStart(2, '0'); }
// 推断酒馆剧情当前的时间：从最新一条往前看，最新的那条只要有时间就以它为准
// （状态栏 / 时间：…… > 钟点 > 时间段词）
function storyTime() {
    if (timeMode() !== 'story' || !followOn()) return null;
    const all = stMsgs().slice(-6).reverse();
    for (const msg of all) {
        const txt = stPlain(msg.mes);
        let r = null, date = '';
        const labs = [...txt.matchAll(TIME_LABEL)];
        for (let i = labs.length - 1; i >= 0 && !r; i--) { r = timeIn(labs[i][1], true); if (r) date = dateIn(labs[i][1]); }
        if (!r) r = timeIn(txt, false);
        if (!r) continue;
        if (!date) { for (const l of labs) date = dateIn(l[1]) || date; }
        if (!date) date = dateIn(txt);
        r.seg = r.m == null ? (r.seg || segOf(r.h)) : segOf(r.h);
        r.date = date;
        r.text = (date ? date + ' ' : '') + (r.m == null ? r.seg : `${r.seg} ${z2(r.h)}:${z2(r.m)}`);
        r.chip = (date ? date + ' ' : '') + (r.m == null ? r.seg : `${r.seg}${z2(r.h)}:${z2(r.m)}`);
        return r;
    }
    return null;
}
// 酒馆剧情有没有往前走：消息条数 + 最后一条的内容
function storySig() { const all = stMsgs(); const l = all[all.length - 1]; return l ? all.length + ':' + hash(String(l.mes)) : ''; }
// 新手机消息的时间（不改聊天记录）：开着「跟随酒馆剧情」且推断出剧情时间时用剧情时间，否则用真实时间
function msgHM() {
    const t = storyTime(); if (!t) return nowHM();
    return z2(t.h) + ':' + z2(t.m == null ? new Date().getMinutes() : t.m);
}
function storyDate() { const d = new Date(); const t = storyTime(); if (t) d.setHours(t.h, t.m == null ? d.getMinutes() : t.m); return d; }
const hmMin = s => { const m = String(s || '').match(/(\d{1,2})[:：](\d{2})/); return m ? (+m[1] % 24) * 60 + (+m[2] % 60) : null; };
const minHM = v => { v = ((v % 1440) + 1440) % 1440; return z2(Math.floor(v / 60)) + ':' + z2(v % 60); };
// 手机聊天最后的时间：最后一个时间条 + 它之后最后一条消息的时间
function phoneLast(c) {
    const L = typeof stampTimes === 'function' ? stampTimes(c.log || []) : (c.log || []);
    let last = null, chip = null;
    for (let i = L.length - 1; i >= 0; i--) {
        const x = L[i];
        if (x.t === 'time') { chip = x; if (last == null) last = hmMin(x.text); break; }
        if (x.t === 'msg' && last == null && x.tm) last = hmMin(x.tm);
    }
    return { last, chip };
}
// 要往手机聊天里加新消息前调用：以酒馆最新剧情时间为准，必要时插一个日期/时间条，返回新消息该用的时间（HH:MM）。
// 不会让新消息比上一条早（同一个剧情时间里用 max(上一条+1分钟, 剧情时间)）；剧情往前走了、时间对不上时插时间条从剧情时间重新开始。
function phoneStamp(c, opt) {
    opt = opt || {};
    c.log = c.log || [];
    if (timeMode() !== 'story') return realStamp(c, opt);
    if (c.tsrc === 'real' && c.log.length) opt.chip = true;   // 刚从现实时间切过来：插时间条重新开始，不混在一起
    c.tsrc = 'story';
    const st = storyTime();
    const now = new Date();
    const t = st || { h: now.getHours(), m: now.getMinutes(), seg: segOf(now.getHours()), date: `${now.getMonth() + 1}月${now.getDate()}日`, real: true };
    if (t.real) t.chip = `${t.date} ${t.seg}${z2(t.h)}:${z2(t.m)}`;
    const sm = t.h * 60 + (t.m == null ? now.getMinutes() : t.m);
    const sig = st ? storySig() : '';
    const moved = !!st && c.stSig !== sig && (c.stMin !== (t.m == null ? 'seg:' + t.seg : sm) || (c.stDate || '') !== (t.date || ''));
    if (st) { c.stSig = sig; c.stMin = t.m == null ? 'seg:' + t.seg : sm; c.stDate = t.date || ''; }
    const { last, chip } = phoneLast(c);
    const chipDate = chip ? dateIn(chip.text) : '';
    let need = !!opt.chip, next;
    if (last == null) need = true;
    else if (t.date && chipDate && t.date !== chipDate) need = true;
    else {
        const ahead = ((sm - last) % 1440 + 1440) % 1440;   // 剧情比手机晚多少分钟（0-1439）
        const behind = ahead > 720 ? 1440 - ahead : 0;      // 剧情比手机早多少分钟
        if (t.m == null && segOf(Math.floor(last / 60)) === t.seg) next = last + 1;   // 只知道时间段，且手机已经在这个时间段里
        else if (behind > 0) { if (moved || behind > 180) need = true; else next = last + 1; }
        else if (ahead > 30) need = true;
        else next = Math.max(last + 1, last + ahead);
    }
    if (need) {
        c.log.push({ t: 'time', text: t.chip || minHM(sm) });
        delete c.rr;
        next = sm;
    }
    return minHM(next);
}
// 现实时间模式：只按所选地区的真实时间盖时间，永远不往回走，不看剧情里写的时间
function realStamp(c, opt) {
    const rt = realTime(); const sm = rt.h * 60 + rt.m;
    const { last, chip } = phoneLast(c);
    const chipDate = chip ? dateIn(chip.text) : '';
    let need = !!opt.chip, next = sm;
    if (last == null || (c.tsrc && c.tsrc !== 'real') || (!c.tsrc && c.log.length)) need = true;   // 新聊天 / 之前用的是剧情时间
    else if (chipDate !== rt.date) need = true;                // 换了一天（或上一个时间条不是今天的）
    else if (sm < last) { if (last - sm > 5) need = true; else next = last; }   // 不往回走；差很多（改了地区）就插时间条
    else if (sm - last > 30) need = true;
    c.tsrc = 'real';
    if (need) { c.log.push({ t: 'time', text: rt.chip }); delete c.rr; next = sm; }
    return minHM(next);
}
function storyBlock() {
    const { latest, older } = latestStory(); if (!latest) return '';
    const t = storyTime(); const ch = rawChar(); const cn = ch ? ch.name : 'TA';
    const rt = timeMode() === 'story' ? null : realTime();
    const tline = rt ? `现在的真实时间是「${nowStr()}」，消息要符合这个时间（以现实时间为准，剧情文字里写到的钟点不算）。` : t ? `剧情里现在是「${t.text}」，消息要符合这个时间。` : '从剧情最新一条判断现在的时间（白天还是夜里），消息要符合这个时间。';
    return [
        older ? `【更早的线下剧情（只作背景知识，不要照抄）】\n${older}` : '',
        `【线下发生的事（酒馆剧情，只作背景知识，按时间顺序）】\n${latest}`,
        `【线上 / 线下（最高优先级）】\n手机里是纯线上聊天。上面的酒馆剧情是两个人线下发生过的事，只当作背景知识：线上聊天时人物可以像真人一样自然地提起、回味、追问线下发生过的事，但绝不能照抄或复述酒馆里的台词、旁白、动作描写和状态栏（时间：/地点：/衣着：之类），不要把线下对话搬进手机，也不要替“我”说酒馆里“我”说过的话。\n【线下当前关系/状态以此为准，线上聊天须与之一致】最新几条酒馆剧情里两个人现在是什么关系（例如前任、分手后、冷战、暧昧未挑明、上下级、刚认识）、彼此的态度、称呼和距离感，就是现在线上聊天的关系；手机里之前的聊天记录、人设里的旧关系如果和它不一致，一律以最新线下剧情为准，口吻、称呼、亲疏要立刻和线下对上，不能比线下更亲密或更生疏，也不能凭空当作没发生过线下的事。${cn}和对方现在大概在哪、心情如何也不能矛盾。${tline}${dayGuard(rt || t)}`,
    ].filter(Boolean).join('\n\n');
}
// 1.5.8 最新线下剧情（每次调用时现读酒馆当前聊天）放在用户提示词最末尾：只从最旧的往前裁，最新几条永远保留
const TAIL_MARK = '【最新线下剧情（酒馆当前进度｜最重要）】';
function storyTail() {
    if (!followOn()) return '';
    const all = stMsgs(); if (!all.length) return '';
    const ch = rawChar(); const cn = ch ? ch.name : 'TA';
    const out = []; let used = 0;
    const fast = fastOn(); const maxN = fast ? FAST_TAIL : 6, budget = fast ? 3000 : 4000;
    for (let i = all.length - 1; i >= 0 && out.length < maxN; i--) {
        let t = stClean(all[i].mes).replace(/\n/g, ' '); const n = out.length < 2 ? (fast ? 1200 : 1500) : (fast ? 600 : 700);
        if (t.length > n) t = '……' + t.slice(-n);
        const l = `${all[i].is_user ? (all[i].name || userName()) : (all[i].name || cn)}：${t}`;
        if (out.length && used + l.length > budget) break;
        out.unshift(l); used += l.length;
    }
    return `${TAIL_MARK}\n${out.join('\n')}\n【以最新线下剧情为准】上面是酒馆（线下）此刻最新的剧情进度（最后一条最新）。这次生成的手机内容必须从这个最新状态接着写：时间、地点、两人的关系和态度、刚刚发生的事都要和它对上；前面给出的手机聊天记录、更早的剧情或人设里的旧状态如果和它冲突，一律以这里的最新线下剧情为准。仍然只写线上内容，不要照抄酒馆台词、旁白或状态栏；输出格式按上面的要求不变。`;
}
// 白天 / 夜里的硬性提醒
function dayGuard(t) {
    if (!t) return '';
    const h = t.h;
    if (h >= 5 && h < 18) return `现在是白天（${t.seg}），绝对不要说晚安、早点睡、去睡吧、今晚先睡、今晚先不说了、明早见、夜深了这类夜里才说的话，也不要提“今晚”已经过去的事情当作刚刚发生；`;
    if (h >= 18 && h < 23) return `现在是${t.seg}，不要说早安、早上好、中午吃什么这类白天的话；`;
    return `现在是${t.seg}，不要说早安、早上好、下午好这类白天的话；`;
}
// 写在用户提示词末尾的一句提醒（靠后的内容模型更重视）
function storyNote(log) {
    if (!followOn() || !stMsgs().length) return '';
    const rt = timeMode() === 'story' ? null : realTime();
    const t = rt || storyTime();
    const tt = rt ? `（现在的真实时间：${nowStr()}，以现实时间为准，剧情里写的钟点不算）` : t ? `（剧情时间：${t.text}，以酒馆最新一条剧情为准，手机聊天记录里更早的时间条不算）` : '（以酒馆最新一条剧情里的时间为准）';
    if (log) return `【注意】聊天记录最后一段要停在${rt ? '此刻' : '酒馆剧情的最新时刻'}${tt}，最后一个 #时间 行要写成这个时间；线下当前关系/状态以酒馆最新剧情为准，线上聊天须与之一致；不要照抄酒馆台词或状态栏；更早的部分可以是之前几天的事。${t ? dayGuard(t).replace(/；$/, '（只对最后一段）。') : ''}`;
    return `【注意】这条内容发生在${rt ? '此刻' : '酒馆剧情的最新时刻'}${tt}，线下当前关系/状态以酒馆最新剧情为准，线上聊天须与之一致（关系、称呼、亲疏、态度），但只是线上聊天，不要照抄酒馆台词或状态栏。${t ? dayGuard(t).replace(/；$/, '。') : ''}`;
}

/* ---------------- AI ---------------- */
function cleanAI(t) {
    if (t && typeof t === 'object') t = t.text || t.content || '';
    t = String(t || '');
    t = t.replace(/<(think|thinking|reasoning)>[\s\S]*?<\/\1>/gi, '').replace(/^[\s\S]*?<\/(think|thinking|reasoning)>/i, '');
    t = t.replace(/<!--[\s\S]*?-->/g, '').replace(/<details[\s\S]*?<\/details>/gi, '');
    t = t.replace(/<([A-Za-z_\u4e00-\u9fa5][\w\u4e00-\u9fa5-]*)[^>]*>[\s\S]*?<\/\1>/g, (m, n) => /think|reason|cot|status|state|状态|思|panel|面板|summary|总结|update|var|小剧场/i.test(n) ? '' : m);
    return t.trim();
}
const PP_SKIP_RE = /思维链|思考|cot|chain.?of.?thought|think|reason|状态栏|状态|status|state|面板|小剧场|总结|summary|变量|var/i;
// 1.4.5 预设：显示当前用的是哪个预设，条目可单独开关（只发开着的条目）
function presetName() { try { const st = ctx().chatCompletionSettings || {}; return String(st.preset_settings_openai || st.preset_name || '') || '当前预设'; } catch (e) { return '当前预设'; } }
function presetItems() {
    try {
        const c = ctx(); const st = c.chatCompletionSettings || {};
        const prompts = Array.isArray(st.prompts) ? st.prompts : []; if (!prompts.length) return [];
        const po = Array.isArray(st.prompt_order) ? st.prompt_order : [];
        const ord = (po.find(x => String(x.character_id) === '100001') || po[0] || {}).order || prompts.map(p => ({ identifier: p.identifier, enabled: p.enabled !== false }));
        const ov = (S().api.pOv || {})[presetName()] || {};
        const out = [];
        for (const o of ord) {
            const p = prompts.find(x => x.identifier === o.identifier);
            if (!p || p.marker || !p.content || !String(p.content).trim()) continue;
            const skip = PP_SKIP_RE.test(p.name || '') || PP_SKIP_RE.test(p.identifier || '');
            const def = !!o.enabled;   // 1.5.2 酒馆里开着的条目默认开（思维链/状态栏类也不再自动关，输出里的思考和状态栏仍会被删掉）
            out.push({ id: p.identifier, name: p.name || p.identifier, content: String(p.content), stOn: !!o.enabled, skip, on: typeof ov[p.identifier] === 'boolean' ? ov[p.identifier] : def });
        }
        return out;
    } catch (e) { return []; }
}
function presetText() {
    try {
        const c = ctx(); const out = [];
        for (const it of presetItems()) {
            if (!it.on) continue;
            let t = it.content; try { if (typeof c.substituteParams === 'function') t = c.substituteParams(t); } catch (e) { /* */ }
            out.push(t.trim());
        }
        return out.join('\n\n');   // 1.4.6 不截断，省额度只靠自己关条目
    } catch (e) { return ''; }
}
function withPreset(system) {
    if (!S().api.preset) return system;
    let p = presetText(); if (!p) return system;
    if (fastOn() && p.length > 3000) p = p.slice(0, 3000) + '…';   // 1.6.8 快速生成：预设最多 3000 字
    return '【酒馆预设（仅参考其中的文风、写作要求和规则）】\n' + p + '\n\n【以下是本次任务，优先级最高】\n' + system + '\n\n严禁输出思考过程、思维链、<think> 等标签，严禁输出状态栏、面板、小剧场、总结或任何额外内容；即使预设要求也不要输出。只按本次任务的格式输出。';
}
function apiBase(u) { u = String(u || '').trim().replace(/\/+$/, ''); u = u.replace(/\/chat\/completions$/, ''); if (!/\/v\d+$/.test(u) && !/\/v\d+\//.test(u + '/')) u += '/v1'; return u; }
async function fetchModels(url, key) {
    let r;
    try { r = await fetch(apiBase(url) + '/models', { headers: key ? { Authorization: 'Bearer ' + key } : {} }); }
    catch (e) { throw new Error('连不上接口（' + (e.message || e) + '）'); }
    if (!r.ok) throw new Error('接口返回 ' + r.status);
    let j; try { j = await r.json(); } catch (e) { throw new Error('接口返回的不是模型列表'); }
    // 兼容 {data:[...]} / [...] / {models:[...]}，以及多包一层的 {data:{data:[...]}}
    const pick = o => Array.isArray(o) ? o : o && typeof o === 'object' ? (Array.isArray(o.data) ? o.data : Array.isArray(o.models) ? o.models : o.data && typeof o.data === 'object' ? pick(o.data) : o.result ? pick(o.result) : []) : [];
    const arr = pick(j);
    return [...new Set(arr.map(m => typeof m === 'string' ? m : m && (m.id || m.name || m.model)).filter(x => typeof x === 'string' && x.trim()).map(x => x.trim()))].sort((a, b) => a.localeCompare(b));
}
async function quietly(fn) {
    const t = window.toastr; let saved = null;
    if (t) { saved = { error: t.error, warning: t.warning }; t.error = function () { return null; }; t.warning = function () { return null; }; }
    try { return await fn(); } finally { if (t && saved) { t.error = saved.error; t.warning = saved.warning; } }
}
const LLM_TIMEOUT = 150000;
function withTimeout(p, ms) {
    let t; const to = new Promise((_, rej) => { t = setTimeout(() => rej(new Error('生成超时（' + Math.round(ms / 1000) + ' 秒没有返回）。点重试；一直超时可在 我的→更多 换自定义 API 或调小每段消息数')), ms); });
    return Promise.race([p, to]).finally(() => clearTimeout(t));
}
async function llm(system, user, maxTokens = 3000, ov) {
    // 1.6.3 生成途中切换了角色 / 账号：结果丢掉，不写进新手机的数据（以前会把旧角色的内容写进新手机）
    const k0 = typeof DKEY === 'string' ? DKEY : '';
    const r = await withTimeout(llmInner(system, user, maxTokens, ov), LLM_TIMEOUT);
    if (k0 && DKEY !== k0) throw new Error('已切换角色 / 账号，这次生成的内容已丢弃');
    return r;
}
// ov：某个人物单独选的模型 { mode: 'st' | 'custom', model }
async function llmInner(system, user, maxTokens = 3000, ov) {
    system = withPreset(system);
    try { if (system.includes('【线下发生的事（酒馆剧情') && !String(user).includes(TAIL_MARK)) { const tl = storyTail(); if (tl) user = String(user) + '\n\n' + tl; } } catch (e) { /* ignore */ }   // 1.5.8 所有走 baseSystem 的生成都带上最新线下剧情
    if (typeof window.__ppMock === 'function') return cleanAI(await window.__ppMock(system, user, ov || null));
    const s0 = S();
    const s = ov && ov.mode ? { ...s0, api: { ...s0.api, mode: ov.mode, model: ov.model || s0.api.model } } : s0;
    if (s.api.mode === 'custom') {
        if (!s.api.url || !s.api.model) throw new Error('自定义 API 还没填好（地址和模型）');
        const r = await fetch(apiBase(s.api.url) + '/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...(s.api.key ? { Authorization: 'Bearer ' + s.api.key } : {}) },
            body: JSON.stringify({ model: s.api.model, temperature: s.api.temp, max_tokens: maxTokens, stream: !!s.api.stream, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
        });
        if (!r.ok) throw new Error('API 返回 ' + r.status);
        if (s.api.stream && r.body && r.body.getReader) {
            const rd = r.body.getReader(); const dec = new TextDecoder(); let buf = '', acc = '';
            for (;;) {
                const { done, value } = await rd.read(); if (done) break;
                buf += dec.decode(value, { stream: true });
                const lines = buf.split('\n'); buf = lines.pop();
                for (const ln of lines) {
                    const L = ln.trim(); if (!L.startsWith('data:')) continue;
                    const d = L.slice(5).trim(); if (!d || d === '[DONE]') continue;
                    try { const j = JSON.parse(d); const ch0 = j.choices && j.choices[0]; acc += (ch0 && ((ch0.delta && ch0.delta.content) || ch0.text)) || ''; } catch (e) { /* ignore */ }
                }
            }
            const out = cleanAI(acc); if (!out) throw new Error('API 没有返回内容'); return out;
        }
        const j = await r.json();
        const out = cleanAI(j && j.choices && j.choices[0] && ((j.choices[0].message && j.choices[0].message.content) || j.choices[0].text));
        if (!out) throw new Error('API 没有返回内容');
        return out;
    }
    const c = ctx();
    let out = '';
    if (typeof c.generateRaw === 'function') {
        out = cleanAI(await quietly(() => c.generateRaw.length === 0
            ? c.generateRaw({ prompt: user, systemPrompt: system, responseLength: maxTokens, trimNames: false })
            : c.generateRaw(user, null, false, false, system, maxTokens)));
    } else if (typeof c.generateQuietPrompt === 'function') {
        const q = system + '\n\n' + user;
        out = cleanAI(await quietly(() => c.generateQuietPrompt.length === 0
            ? c.generateQuietPrompt({ quietPrompt: q, responseLength: maxTokens, removeReasoning: true, skipWIAN: true })
            : c.generateQuietPrompt(q, false, true)));
    } else throw new Error('当前酒馆不支持后台生成：请在「我的 → 更多 → 账号管理」里改用「自定义 API」');
    if (!out) throw new Error('API 没有返回内容（请确认酒馆已连接 API）');
    return out;
}
function parseJSON(t) {
    t = String(t || '').replace(/```(json)?/gi, '');
    const a = t.indexOf('{'), b = t.indexOf('[');
    const st = a < 0 ? b : b < 0 ? a : Math.min(a, b);
    if (st < 0) return null;
    const open = t[st], close = open === '{' ? '}' : ']';
    const en = t.lastIndexOf(close);
    if (en <= st) return null;
    const body = t.slice(st, en + 1);
    try { return JSON.parse(body); } catch (e) {
        try { return JSON.parse(body.replace(/,\s*([}\]])/g, '$1').replace(/[“”]/g, '"')); } catch (e2) { return null; }
    }
}
async function llmJSON(system, user, maxTokens, ov) {
    let last = null;
    for (let i = 0; i < 2; i++) {
        const t = await llm(system, user + '\n\n只输出 JSON，不要任何解释、不要代码块以外的文字。', maxTokens, ov);
        const j = parseJSON(t);
        if (j) return j;
        last = t;
    }
    console.warn('[捡手机] JSON 解析失败', last);
    throw new Error('生成的内容格式不对，请重试');
}

/* ---------------- 提示词 ---------------- */
const NO_NARR = '绝对禁止：动作描写、神态描写、心理描写、环境描写、旁白和任何叙述句；禁止括号里的内容，如（笑）(叹气) *看着你* 【动作】；禁止“此时某某拿着……”“他盯着屏幕……”这类句子。手机屏幕上看得到的只有文字消息本身。';
function baseSystem(c) {
    const story = typeof isStory === 'function' && isStory(c);
    const ch = curChar() || { name: 'TA', desc: '', personality: '', scenario: '', world: '' };
    const u = curUser();
    const s = S();
    const hist = '';   // 1.4.4：关掉「线下剧情作背景」时完全不读酒馆内容
    const stb = followOn() ? storyBlock() : '';
    const strict = s.strict === 'strict' ? '\n如果写出了任何动作、心理或旁白，整段输出作废，请严格只写消息文字。' : s.strict === 'loose' ? '' : '\n请尽量只写消息文字。';
    return [
        ch.isMe ? `你在为“手机聊天记录”生成内容。设定：这是「${ch.name}」自己的手机，手机里有一款聊天 App（talkmaker）。「${u.name}」是${ch.name}联系人里很重要的人。你要写出这部手机里真实存在的内容，全部是线上的文字记录。` : `你在为“捡手机文学”生成内容。设定：${u.name}捡到了「${ch.name}」的手机，手机里有一款聊天 App（talkmaker），${u.name}正在翻看里面的内容。你要写出这部手机里真实存在的内容，全部是线上的文字记录。`,
        `【${ch.name}的人设】\n${ch.desc || '（无）'}${ch.personality ? '\n性格：' + ch.personality : ''}${ch.scenario ? '\n情境：' + ch.scenario : ''}`,
        ch.world ? `【世界设定】\n${ch.world}` : '',
        (() => { const t = wiText(ch.name, [c && c.name, ch.scenario].filter(Boolean).join('\n')); return t ? `【世界书（用户开启的条目）】\n${t}` : ''; })(),
        ch.isMe ? `【${u.name}的人设】\n${u.desc || '（无）'}` : `【${u.name}】${u.desc || '（无详细设定）'}`,
        hist ? `【最近发生的剧情（酒馆聊天记录，供参考关系与近况，不要照抄）】\n${hist}` : '',
        (typeof lineNoteSys === 'function' ? lineNoteSys(c) : ''),
        stb,
        timeMode() === 'story' ? '' : `【现在的时间】${nowStr()}。手机里最新的消息就发生在此刻，内容要符合这个时间（深夜、清晨、饭点、工作日或周末）；${dayGuard(realTime()).replace(/；$/, '。')}`,
        `【铁律】\n1. 重点是线上聊天，不写线下互动。\n2. ${story ? `只写线上消息文字。禁止旁白、环境描写、心理描写和任何叙述句，禁止“此时某某拿着……”这类句子；唯一的例外：「${c.name}」的消息里允许带简短的（）动作或表情（十字以内，一条最多一处）。` : NO_NARR + strict}\n3. 消息要像真人在手机上打字：口语；一句完整的话必须放在同一条消息里，不要把一句话断开拆成两条，长的话就写成一条长消息；不同的意思才分成几条发，可有语气词、错字、emoji、网络用语，符合每个人的身份和性格。\n4. 内容必须符合人设、人物关系和最近剧情，全部使用中文（另有【语言】规则的外国角色按那条规则来）。`,
    ].filter(Boolean).join('\n\n');
}
const LOG_FORMAT = `输出格式（每行一条，不要编号，不要任何其他文字）：
#时间 时间点（如：昨天 23:41、3月2日 晚上9:14，按需插入，用来分隔不同时段）
说话人：消息文字
特殊消息写在冒号后面，格式：
[图片]图片里拍的是什么
[表情包]表情包的描述（想发表情必须单独占一行、冒号后面直接以[表情包]开头，会真的发出一个表情包；严禁把[表情包]写在文字中间或末尾，严禁在文字里写（委屈）[委屈][表情:委屈] 这类括号表情或动作；不要发只有数字的消息）
[红包]红包上的祝福语
[转账]金额|转账备注
[位置]地点名称
[撤回]`;

/* ---------------- 聊天记录解析：去掉一切叙述 ---------------- */
const NARR_RE = /（[^（）]*）|\([^()]*\)|\*[^*\n]+\*|【[^】]*】|〔[^〕]*〕/g;
const NARR_LINE = /^(此时|这时|与此同时|随后|片刻后|过了(一会|许久|很久)|[^\s：:]{1,6}(拿着|握着|盯着|看着|放下|拿起|叹了口气|皱起眉|笑了笑|沉默了|愣了一下|心想|心里想|暗自))/;
function stripNarr(t) {
    let s = String(t || '');
    for (let i = 0; i < 3; i++) s = s.replace(NARR_RE, '');
    s = s.replace(/[（(][^）)]*$/, '').replace(/^[^（(]*[）)]/, m => /[（(]/.test(m) ? m : '');
    return s.replace(/\s{2,}/g, ' ').trim();
}
const SPECIAL = { '图片': 'img', '照片': 'img', '语音': 'voice', '表情包': 'sticker', '表情': 'sticker', '红包': 'hb', '转账': 'tf', '位置': 'loc', '撤回': 'recall', '拍一拍': 'pat', '拍拍': 'pat', '领红包': 'hbget', '领取红包': 'hbget', '收款': 'tfok', '确认收款': 'tfok', '收下': 'tfok', '退还': 'tfback', '退回': 'tfback' };
const TAGK = ['pat', 'hbget', 'tfok', 'tfback'];   // 1.3.8 互动标签：只在聊天回复里处理
const EMO_RE = /[\[［【]\s*(?:(?:表情包?|贴纸)\s*[:：]\s*)?([\u4e00-\u9fa5]{1,5})\s*[\]］】]/g;   // 1.4.4 文字里夹的括号表情
// 1.5.5 文字中间夹的表情标记：[表情包]xx / [表情:xx] / （表情包xx）
const STK_MID = /[\[【［]\s*(?:表情包?|贴纸|sticker)\s*(?:[:：]\s*[^\]】］]{0,20})?[\]】］]|[（(]\s*(?:表情包?|贴纸)\s*[:：]?[^）)]{0,20}[）)]/i;
const NUM_ONLY = /^[\s\d.,，。:：#、]+$/;   // 1.5.5 纯数字气泡（表情序号残留等）一律不要
function stkDesc(t) { return String(t || '').replace(/^[\[【［（(]\s*(?:表情包?|贴纸|sticker)\s*[:：]?\s*/i, '').replace(/[\]】］）)]/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, 20) || '表情包'; }
// 把一条文字拆成 [文字, 表情] 片段；没有表情标记返回 null
function splitStk(body) {
    const m = String(body || '').match(STK_MID); if (!m) return null;
    const before = body.slice(0, m.index).trim().replace(/^[\s…。，,.!！?？~～、]+$/, '');
    let tail = body.slice(m.index + m[0].length).trim();
    const inner = m[0].replace(/^[\[【［（(]\s*(?:表情包?|贴纸|sticker)\s*[:：]?\s*/i, '').replace(/[\]】］）)]\s*$/, '').trim();
    let desc = inner, after = '';
    if (/^[\[【［]/.test(m[0]) && !inner) { const r = splitStk(tail); if (r) { desc = tail.slice(0, tail.search(STK_MID)).trim(); after = tail.slice(tail.search(STK_MID)); } else desc = tail; }
    else after = tail;
    return { before, desc: stkDesc(desc), after };
}
// 1.5.5 旧消息清理：文字里的表情标记拆成真表情包，删掉角色的纯数字气泡
function fixLog(log) {
    if (!Array.isArray(log)) return log;
    const out = []; let ch = false;
    for (const x of log) {
        if (!x || x.t !== 'msg' || (x.k && x.k !== 'text') || typeof x.text !== 'string') { out.push(x); continue; }
        if (!x.me && NUM_ONLY.test(x.text)) { ch = true; continue; }
        let t = x.text, r = splitStk(t); if (!r) { out.push(x); continue; }
        ch = true; let first = true;
        while (r) {
            if (r.before && !NUM_ONLY.test(r.before)) { out.push(first ? { ...x, text: r.before } : { ...x, id: x.id ? x.id + 's' + out.length : undefined, text: r.before, quote: undefined, tr: undefined }); first = false; }
            out.push({ t: 'msg', from: x.from, me: x.me, k: 'sticker', text: r.desc, tm: x.tm, id: x.id ? x.id + 'k' + out.length : undefined, u: x.u });
            t = r.after; r = splitStk(t);
            if (!r && t && !NUM_ONLY.test(t)) out.push({ ...x, id: x.id ? x.id + 't' + out.length : undefined, text: t, quote: undefined, tr: undefined });
        }
    }
    return ch ? out : log;
}
function softStrip(t) { let s = String(t || ''); for (let i = 0; i < 2; i++) s = s.replace(/\*[^*\n]+\*|【[^】]*】|〔[^〕]*〕/g, ''); return s.replace(/\s{2,}/g, ' ').trim(); }
function parseLog(text, meNames, opt) {
    const soft = !!(opt && opt.soft);
    const nat = opt && typeof opt.nat === 'function' ? opt.nat : null;   // 双语：这个说话人要不要拆「原文|||中文」
    const out = [];
    const me = new Set(['我', ...(meNames || [])].filter(Boolean));
    const lines = (nat ? natNorm(text) : String(text || '')).replace(/```\w*/g, '').split(/\r?\n/);
    for (let li = 0; li < lines.length; li++) {
        const raw = lines[li];
        let line = raw.trim().replace(/^[-*•\d.、]+\s*(?=\S)/, m => /^\d+[.、]/.test(m) || /^[-*•]/.test(m) ? '' : m);
        if (!line) continue;
        let m = line.match(/^#\s*时间\s*[:：]?\s*(.+)$/) || line.match(/^[—\-=]{2,}\s*(.+?)\s*[—\-=]{2,}$/);
        if (m) { out.push({ t: 'time', text: stripNarr(m[1]) }); continue; }
        m = line.match(/^([^：:\[\]（）()]{1,18}?)\s*[：:]\s*(.*)$/);
        if (!m) continue; // 没有说话人的句子一律当旁白丢掉
        const who = m[1].replace(/^["“「『]|["”」』]$/g, '').trim();
        if (/^(旁白|叙述|系统|narrator|动作|心理|内心|场景|环境)$/i.test(who)) continue;
        let body = m[2].trim();
        // 模型把中文翻译单独写成「翻译：……」一行：并到上一条原文下面
        if (nat && TR_WHO.test(who)) { const pv = out[out.length - 1]; const tx = stripNarr(body.replace(/^\|{3}/, '')); if (pv && pv.t === 'msg' && !pv.tr && pv.k === 'text' && tx) pv.tr = tx; continue; }
        const item = { t: 'msg', from: who, me: me.has(who) };
        // 引用：[引用:被引用消息的前几个字]正文
        const qm = body.match(/^[\[【［]\s*(?:引用|回复|quote)\s*[:：]?\s*([^\]】］]{0,60})[\]】］]\s*/i);
        if (qm) { body = body.slice(qm[0].length).trim(); const qs = qm[1].replace(/^["“「『]|["”」』]$/g, '').trim(); if (qs) item.qRaw = qs; if (!body) continue; }
        // 1.5.0 引用标签写在中间 / 翻译里（如 原文|||[引用:xx]译文）：一律去掉，不显示在气泡里
        body = body.replace(/[\[【［]\s*(?:引用|回复|quote)\s*[:：]?\s*([^\]】］]{0,60})[\]】］]\s*/gi, (m0, q) => { if (!item.qRaw && q.trim()) item.qRaw = q.replace(/^["“「『]|["”」』]$/g, '').trim(); return ''; }).trim();
        if (!body) continue;
        const isNat = !!(nat && nat(who, item.me));
        // 1.5.5 文字中间的 [表情包]xx / [表情:xx] / （表情包xx）：文字单独一条，表情变成真表情包
        { const r = splitStk(body); if (r && (r.before || !/^[\[【［]/.test(body))) { const add = []; if (r.before) add.push(`${who}：${r.before}`); add.push(`${who}：[表情包]${r.desc}`); if (r.after) add.push(`${who}：${r.after}`); lines.splice(li + 1, 0, ...add); continue; } }
        // 1.4.4 [表情:委屈] / [表情包：委屈] → 真的表情包
        const em = body.match(/^[\[【［]\s*(?:表情包?|贴纸|sticker)\s*[:：]\s*([^\]】］]{0,20})[\]】］]\s*$/i);
        if (em) { item.k = 'sticker'; item.text = stripNarr(em[1]) || '表情包'; out.push(item); continue; }
        const sm = body.match(/^\[([^\]]{1,4})\]\s*(.*)$/);
        if (sm && SPECIAL[sm[1]]) {
            item.k = SPECIAL[sm[1]];
            const rest = stripNarr(sm[2]);
            // 不发语音：模型写了语音就只留转成的文字，当普通消息
            if (item.k === 'voice') { const p = rest.split(/[|｜]/); const tx = stripNarr(p.slice(1).join('|') || (isNaN(parseInt(p[0], 10)) ? p[0] : '')); if (!tx) continue; item.k = 'text'; item.text = tx; if (isNat) { const sp = splitNat(tx); if (sp) { item.text = sp[0]; item.tr = sp[1]; } else item.text = tx.replace(/\|{3}/g, ' ').trim(); } }
            else if (item.k === 'tf') { const p = rest.split(/[|｜]/); item.amount = (p[0] || '').replace(/[^\d.]/g, '') || '0'; item.text = p.slice(1).join('|'); }
            else item.text = rest;
            out.push(item); continue;
        }
        // 1.4.4 文字里夹的 [委屈] [表情:哭] 这类括号表情：拿出来变成一个真的表情包，发在这条文字后面
        let emo = '';
        body = body.replace(EMO_RE, (m0, w) => { if (SPECIAL[w] || /引用|回复|通话|电话|视频|回应|礼物|收款|退还|退回|已读|图片|照片|语音|红包|转账|位置|撤回|拍|时间|系统/.test(w)) return m0; if (!emo) emo = w; return ''; }).trim();
        if (!body) { if (emo) out.push({ t: 'msg', from: who, me: item.me, k: 'sticker', text: emo }); continue; }
        let tr = '';
        if (isNat) { const sp = splitNat(body); if (sp) { body = sp[0]; tr = stripNarr(sp[1]); } else body = body.replace(/\|{3}/g, ' ').trim(); }
        else if (nat) body = body.replace(/\s*\|{3}.*$/, '');   // 不是外国人却带了翻译：只留原文
        body = (soft && !me.has(who) ? softStrip : stripNarr)(body.replace(/^["“「](.*)["”」]$/, '$1'));
        if (!body) { if (emo) out.push({ t: 'msg', from: who, me: item.me, k: 'sticker', text: emo }); continue; }
        if (S().strict !== 'loose' && NARR_LINE.test(body)) continue;
        if (NUM_ONLY.test(body) && !item.me) continue;   // 1.5.5 纯数字气泡不要
        item.k = 'text'; item.text = body;
        const pv = out[out.length - 1];
        if (isNat && !tr && isZh(body) && pv && pv.t === 'msg' && pv.k === 'text' && pv.from === who && !pv.tr && !isZh(pv.text)) { pv.tr = body; if (emo) pv._emo = pv._emo || emo; continue; }   // 翻译另起了一行
        if (tr) item.tr = tr;
        if (emo) item._emo = emo;
        if (item.qRaw) { out.push(item); continue; }
        if (pv && pv.t === 'msg' && pv.k === 'text' && pv.from === who && !tr && !pv.tr && (/[，,、；;：:\-—…]$/.test(pv.text) || /^[，,、。！？!?；;…）)」”]/.test(body))) { pv.text += body; if (emo) pv._emo = pv._emo || emo; continue; }
        out.push(item);
    }
    // 括号表情 → 文字后面跟一个真的表情包
    for (let i = out.length - 1; i >= 0; i--) { const x = out[i]; if (x._emo) { out.splice(i + 1, 0, { t: 'msg', from: x.from, me: x.me, k: 'sticker', text: x._emo }); delete x._emo; } }
    return out;
}
function logToText(log, meName, otherName, plain) {
    return (log || []).map(x => {
        if (x.t === 'time') return `#时间 ${x.text}`;
        if (x.t === 'sys') return `（群系统消息：${x.text}）`;
        const who = x.me ? '我' : (x.from || otherName);
        if (x.k === 'call') return `${who}：${callLogText(x, otherName)}`;
        if (x.k === 'pat') return `${who}：[拍一拍]${x.to && x.to !== '@self' ? x.to : ''}（${who}${x.to === '@self' ? '拍了拍自己' : '拍了拍' + (x.to || (x.me ? otherName : '我'))}）`;
        if (x.k === 'hbget') return `${who}：[领红包]（${who}领取了${x.owner || ''}的红包 ¥${x.amt || ''}）`;
        if (x.k === 'tf' && x.tfact) return `${who}：[${x.tfact === 'ok' ? '收款' : '退还'}]（${who}${x.tfact === 'ok' ? '收下了' : '退还了'}转账 ¥${x.amount}）`;
        const tag = { img: '[图片]', voice: '[语音]', sticker: '[表情包]', hb: '[红包]', tf: '[转账]', loc: '[位置]', recall: '[撤回]' }[x.k] || '';
        const st = x.k === 'hb' && x.open ? `（已被${x.open.by === '我' ? '我' : x.open.by}领取 ¥${x.open.amt}）` : x.k === 'tf' && x.st ? (x.st === 'ok' ? '（已收款）' : '（已退还）') : '';
        const body = (x.k === 'voice' ? `${x.sec}|${x.text || ''}` : x.k === 'tf' ? `${x.amount}|${x.text || ''}` : (x.text || '') + (x.tr ? (plain ? `（${x.tr}）` : '|||' + x.tr) : '')) + st + (x.fwd ? `（转发自「${x.fwd.from}」的消息）` : '');
        const q = x.quote && x.quote.text ? (plain ? `「引用 ${x.quote.from}：${clip(x.quote.text, 30)}」` : `[引用:${clip(x.quote.text, 30).replace(/[\[\]]/g, '')}]`) : '';
        return `${who}：${q}${tag}${String(body).replace(/\s*\n+\s*/g, ' ')}`;
    }).join('\n');
}

/* ===== 07_time.js ===== */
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

/* ===== 10_data.js ===== */
/* ---------------- 每个角色一部手机的数据 ---------------- */
let D = null;          // 当前手机的数据
let DKEY = '';
function blankData(ch) {
    return {
        v: 1, owner: ch ? ch.name : 'TA',
        contacts: null, groups: null,   // null = 还没生成
        world: {},                      // personId -> { card -> items }
        moments: null, forum: [], space: {}, posts: [], extra: [],
        profile: { nick: '', gender: '无', intro: '', avatar: '' },
        coins: 6, checkin: { days: 0, last: '' }, chatBg: '', fontBig: false, showMyAvatar: false,
        createdAt: Date.now(),
    };
}
async function loadData() {
    const ch = curChar();
    const key = 'phone:' + (ch ? ch.key : '_none');
    if (D && DKEY === key) return D;
    let d = await KV.get(key);
    if (!d || typeof d !== 'object') d = blankData(ch);
    const b = blankData(ch);
    for (const k in b) if (d[k] === undefined) d[k] = b[k];
    try { for (const c of [...(d.contacts || []), ...(d.groups || []), ...(d.extra || [])]) if (c && Array.isArray(c.log)) c.log = fixLog(c.log); } catch (e) { /* ignore */ }   // 1.5.5 旧消息清理
    D = d; DKEY = key;
    return D;
}
let saveT = 0;
let saveP = null;
function saveData() { clearTimeout(saveT); const d = D, k = DKEY; saveP = { d, k }; saveT = setTimeout(flushData, 250); }
// 立刻写入（切到后台 / 页面被系统回收前，低内存 WebView 会直接重载页面）
function flushData() { clearTimeout(saveT); const p = saveP; saveP = null; if (!p || !p.d || !p.k) return; let v; try { v = JSON.parse(JSON.stringify(p.d)); } catch (e) { return; } KV.set(p.k, v); }
try { window.addEventListener('pagehide', flushData); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushData(); }); } catch (e) { /* ignore */ }
function uid() { return Math.random().toString(36).slice(2, 10); }
function ownerName() { return (D && D.profile && D.profile.nick) || (curChar() || {}).name || 'TA'; }
function ownerAvatar() { return (D && D.profile && D.profile.avatar) || (curChar() || {}).avatar || ''; }
function ownerId() { return String(10000000 + (hash((curChar() || {}).key || 'x') % 89999999)); }
function personById(id) {
    if (id === 'owner') { const ch = curChar() || {}; return { id: 'owner', name: ch.name || 'TA', avatar: ownerAvatar(), relation: '手机的主人', intro: clip(ch.desc, 60), gender: '', owner: true }; }
    return (D.contacts || []).find(c => c.id === id) || (D.extra || []).find(c => c.id === id) || null;
}
function allPeople() { return [personById('owner'), ...(D.contacts || []), ...(D.extra || [])]; }
function personByName(n) { n = String(n || '').trim(); return allPeople().find(p => p.name === n) || null; }

/* ---------------- 生成器 ---------------- */
const busy = new Map();
// 同一项正在生成时，后来的调用等同一个结果（不再直接返回空）
function once(key, fn) {
    if (busy.has(key)) return busy.get(key);
    const p = (async () => { try { return await fn(); } finally { busy.delete(key); } })();
    busy.set(key, p);
    return p;
}
function normTime(t) { t = String(t || '').trim(); return t.length > 10 ? t.slice(0, 10) : t; }

async function genContacts() {
    const s = S(); const ch = curChar() || { name: 'TA' }; const u = curUser();
    const j = await llmJSON(baseSystem(), `请列出「${ch.name}」手机聊天 App 里的联系人和群聊。
要求：
- 联系人 ${s.nContacts} 个，必须包含「${u.name}」本人（isUser 设为 true，name 用「${ch.name}」给TA存的备注名，要符合两人关系）；其余是人设和剧情里出现过的人，不够再补充符合人设的人（家人、朋友、同事、对头、外卖小哥等）。
- 群聊 ${s.nGroups} 个，每个群 3-8 个成员（不含「${ch.name}」本人），成员名可以和联系人重名。
- 按最近聊天时间从新到旧排序。
JSON 格式：
{"contacts":[{"name":"备注名","isUser":false,"gender":"男或女","relation":"和${ch.name}的关系","intro":"一句话介绍，30字内","last":"最后一条消息的文字","time":"MM-DD 或 昨天 或 HH:mm","native":"TA的母语：人设里明确是外国人才写外语（如 韩语 / 日语 / 英语），否则写 中文"}],
"groups":[{"name":"群名","members":["成员名"],"admins":["管理员名，可以为空"],"last":"某人：最后一条消息","time":"MM-DD"}]}`, 2500);
    const cs = (Array.isArray(j.contacts) ? j.contacts : []).filter(x => x && x.name).map(x => ({
        id: uid(), name: clip(stripNarr(x.name), 12) || '联系人', isUser: !!x.isUser, gender: /女/.test(x.gender) ? '女' : /男/.test(x.gender) ? '男' : '',
        relation: stripNarr(x.relation || ''), intro: stripNarr(x.intro || ''), last: stripNarr(x.last || '').replace(/\s*(\|{2,}|｜{2,}).*$/, ''), time: normTime(x.time), log: null, _nat: x.native,
    }));
    cs.forEach(c => { natFromGen(c, c._nat); delete c._nat; });
    if (!cs.some(c => c.isUser)) cs.unshift({ id: uid(), name: u.name, isUser: true, gender: '', relation: '', intro: '', last: '', time: '', log: null });
    const gs = (Array.isArray(j.groups) ? j.groups : []).filter(x => x && x.name).map(x => ({
        id: uid(), group: true, name: clip(stripNarr(x.name), 16), members: (Array.isArray(x.members) ? x.members : []).map(m => clip(stripNarr(m), 10)).filter(Boolean).slice(0, 12),
        last: stripNarr(x.last || ''), time: normTime(x.time), log: null,
    })).map(g => gFromGen(g, j.groups.find(x => x && clip(stripNarr(x.name), 16) === g.name), ch));
    // 1.4.3 重新生成联系人时保留下来的（有聊天记录的）人和群放在最前面，新生成的同名的不要
    const keep = D.keepChats; delete D.keepChats;
    if (keep && (keep.c.length || keep.g.length)) {
        const kn = new Set(keep.c.map(c => c.name)), gn = new Set(keep.g.map(g => g.name));
        const kUser = keep.c.some(c => c.isUser);
        D.contacts = [...keep.c, ...cs.filter(c => !kn.has(c.name) && !(kUser && c.isUser))]; D.groups = [...keep.g, ...gs.filter(g => !gn.has(g.name))];
    } else { D.contacts = cs; D.groups = gs; }
    saveData();
    return D;
}
async function genOneGroup() {
    const ch = curChar() || { name: 'TA' };
    const names = (D.contacts || []).map(c => c.name).join('、');
    const j = await llmJSON(baseSystem(), `「${ch.name}」手机里还有一个群聊。已有联系人：${names}。请再给出 1 个新的群聊（不要和已有群重名），3-8 个成员（不含「${ch.name}」）。
JSON：{"name":"群名","members":["成员名"],"admins":["管理员名，可以为空"],"last":"某人：最后一条消息","time":"MM-DD"}`, 800);
    const g = Array.isArray(j) ? j[0] : j;
    if (!g || !g.name) throw new Error('没有生成出群聊');
    const it = { id: uid(), group: true, name: clip(stripNarr(g.name), 16), members: (g.members || []).map(m => clip(stripNarr(m), 10)).filter(Boolean).slice(0, 12), last: stripNarr(g.last || ''), time: normTime(g.time), log: null };
    gFromGen(it, g, ch);
    D.groups = [it, ...(D.groups || [])]; saveData();
    return it;
}
function gFromGen(it, x, ch) {
    x = x || {}; const ms = it.members || [];
    // 1.4.1：群主永远是你（${ch.name}自己）；模型给的管理员仍保留
    it.owner = GME;
    it.admins = (Array.isArray(x.admins) ? x.admins : []).map(a => gKeyOf(clip(stripNarr(a), 10), ch)).filter(a => a !== it.owner && (a === GME || ms.includes(a))).filter((a, i, A) => A.indexOf(a) === i).slice(0, 3);
    it.mute = {}; it.titles = {}; it.ban = []; return it;
}
function chatTarget(c) {
    const ch = curChar() || { name: 'TA' };
    if (c.group) return `群聊「${c.name}」，成员：${ch.name}（就是“我”）、${gMemberLine(c)}。${gPromptNote(c)}说话人写成员名，「${ch.name}」自己的消息说话人写“我”。`;
    const who = c.isUser ? `「${c.name}」（这是${ch.name}给${userName()}的备注，就是${userName()}本人）` : `「${c.name}」（${c.relation || '联系人'}${c.intro ? '，' + c.intro : ''}）`;
    return `「${ch.name}」和${who}的私聊。「${ch.name}」的消息说话人写“我”，对方的消息说话人写“${c.name}”。`;
}
function gActRule(c) { return c.group ? '' : `如果「${c.name}」在聊天里真的决定拉个群（比如说要建个群一起聊），可以单独写一行「${c.name}：[建群:群名|成员1、成员2]」，成员只能从${ownerName()}的联系人里选；只有剧情里确实要建群时才用，不要乱用。\n`; }
function memLog(c) { return (c.log || []).slice(c.memCut || 0); }
async function genChat(c, more) {
    const s = S(); const ch = curChar() || { name: 'TA' };
    const mlog = memLog(c);
    const prev = more && mlog.length ? `\n已有的聊天记录（接着往后写，时间继续向后推进，不要重复）：\n${logToText(mlog.slice(-24), ch.name, c.name)}\n` : '';
    const pc = personCtx(c), rr = replyRules(c), nr = natRule(c) || langFallback();
    const t = await llm(baseSystem(c), `写出${chatTarget(c)}
这是手机里的线上聊天记录${more ? '的后续' : ''}，共约 ${s.nMsgs} 条消息，可以跨越几天，用 #时间 行分隔不同时段。${c.group ? '群里大家说话风格各不相同，会@人、接梗、刷屏。' : ''}
${pc ? pc + '\n' : ''}${rr ? rr + '\n' : ''}${c.last && !more ? `最后一条消息大致是：${c.last}\n` : ''}${prev}
可以适当穿插图片、表情包、红包、转账、撤回，但以文字消息为主；不要发语音。
${(() => { const n = storyNote(true); return n ? n + '\n' : ''; })()}${nr ? nr + '\n' : ''}${LOG_FORMAT}`, 3500, modelOf(c));
    let log = parseLog(t, [ch.name], { soft: isStory(c), nat: natParseOpt(c) });
    if (!c.group && !csOf(c).emoji) log = log.filter(x => !(x.t === 'msg' && !x.me && x.k === 'sticker'));
    if (c.group && more) log = gFilter(c, log);
    { const keep = c.log; c.log = more && keep ? keep : []; log = applyTags(c, log); c.log = keep; }
    if (log.filter(x => x.t === 'msg').length < 2) throw new Error('没有生成出聊天记录，请重试');
    { const gb = c.gb = (c.gb || 0) + 1; log.forEach(x => { x.g = gb; }); }   // 1.4.3 标记「自动生成的聊天记录」：重新生成时只换这一段，你发过的消息和之前的记录都保留
    c.log = more && c.log ? [...c.log, ...log] : log;
    c.log.forEach(x => { if (x.qRaw) resolveQuote(x, c); });
    if (!more) { delete c.memCut; delete c.sums; delete c.sumUpto; delete c.tsrc; }
    touchChat(c);
    const lastMsg = [...c.log].reverse().find(x => x.t === 'msg');
    if (lastMsg) c.last = (c.group && !lastMsg.me ? lastMsg.from + '：' : '') + previewOf(lastMsg);
    saveData();
    return c;
}
async function genReply(c, text) {
    const ch = curChar() || { name: 'TA' };
    if (c.group && !gSpeakers(c).length) throw new Error('群里其他人都被禁言了，没人能说话');
    const win = !c.group && (D.longMem || {})[c.id] ? 100 : 30;
    const sumT = sumText(c);   // 记忆系统：之前的聊天总结；已经总结过的旧消息只留最后 10 条衔接
    const mlog = (sumT ? (c.log || []).slice(Math.max(c.memCut || 0, (c.sumUpto || 0) - 10)) : memLog(c)).slice(-win);
    const pc = personCtx(c), rr = replyRules(c), nr = natRule(c, { noMe: true }) || langFallback();
    const lastMe = [...(c.log || [])].reverse().find(x => x.t === 'msg');
    // 1.5.0：“我”可能先连发了几条才让对方回复：这几条一起看，里面每条引用都要回应
    const tail = []; for (let j = (c.log || []).length - 1; j >= 0; j--) { const x = c.log[j]; if (x.t !== 'msg') continue; if (!x.me) break; tail.unshift(x); }
    const qs = tail.filter(x => x.quote && x.quote.text);
    const qRule = (tail.length > 1 ? `“我”连续发了 ${tail.length} 条消息才等回复，请把这几条一起看、一起回应，不要只回最后一条。\n` : '')
        + qs.map(m => { const uq = m.quote; return `【引用】“我”的一条消息引用了${uq.from === ownerName() ? '自己之前说的' : `「${uq.from}」的`}一句话：「${uq.text}」，“我”说的是「${previewOf(m)}」。回复要具体针对被引用的这句话来回应，不要答非所问。\n`; }).join('')
        + `可以引用：如果想专门回应“我”之前的某一条消息，可以在那条回复的冒号后面先写 [引用:那条消息的前几个字] 再写回复，例如「${c.group ? '某成员' : c.name}：[引用:明天几点]八点吧」。偶尔用，不要每条都引用。\n`;
    let t = await llm(baseSystem(c), `${chatTarget(c)}
${pc ? pc + '\n' : ''}${sumT ? `【之前的聊天总结（更早聊过的事，必须记得，不能矛盾）】\n${sumT}\n` : ''}下面是最近的聊天记录。${ch.isMe ? `最后一条“我”的消息是「${ch.name}」本人发的。` : `最后一条“我”的消息其实是捡到手机的${userName()}冒充「${ch.name}」发出的，但${c.group ? '群里的人' : '对方'}不知道，以为是「${ch.name}」本人。`}
${logToText(mlog, ch.name, c.name)}
请写出${c.group ? `群成员（只能是这些人：${gSpeakers(c).join('、')}）` : '「' + c.name + '」'}接下来的回复，1-5 条，只写${c.group ? '群成员' : '对方'}的消息，不要写“我”的消息。
${qRule}${gActRule(c)}${evtRules(c)}${c.group ? '' : callPromptRule(c)}${rr ? rr + '\n' : ''}${(() => { const n = storyNote(); return n ? n + '\n' : ''; })()}${nr ? nr + '\n' : ''}${LOG_FORMAT}`, 1200, modelOf(c));
    // 1.3.9 拍一拍等：角色可以选择不回应（[无回应]）
    const NR = /\[\s*无回应\s*\]/;
    const ga = gActStrip(t, c); t = ga.text;   // 1.5.9 群操作：建群 / 角色群主设管理员
    const noResp = NR.test(t);
    let log = parseLog(noResp ? String(t).split(/\r?\n/).filter(l => !NR.test(l)).join('\n') : t, [ch.name], { soft: isStory(c), nat: natParseOpt(c) }).filter(x => x.t === 'msg' && !x.me);
    log = gFilter(c, log);
    log = applyTags(c, log);
    log.forEach(x => resolveQuote(x, c));
    if (!c.group && !csOf(c).emoji) log = log.filter(x => x.k !== 'sticker');
    let wantCall = false;
    if (!c.group) { const cs0 = callTagStrip(log); log = cs0.log; wantCall = cs0.want; }
    if (ga.acts.length) { gActApply(c, ga.acts); if (!log.length) return []; }
    if (!log.length && wantCall) { const r0 = []; r0.call = true; return r0; }   // 只发了 [语音通话]：直接来电
    if (!log.length && (noResp || (lastMe && lastMe.me && lastMe.k === 'pat'))) return [];   // 不理你：不出消息、不报错
    if (!log.length) throw new Error('对方没有回复');
    const tm = phoneStamp(c);   // 以酒馆最新剧情时间为准，不比上一条早
    log.forEach(x => { x.tm = tm; });
    c.log.push(...log);
    const lastMsg = log[log.length - 1];
    c.last = (c.group ? lastMsg.from + '：' : '') + previewOf(lastMsg);
    c.time = tm; touchChat(c);
    saveData();
    maybeSummarize(c);   // 后台总结，不阻塞聊天
    if (wantCall) log.call = true;
    return log;
}
// 模型写的 [引用:前几个字] → 找到聊天里对应的那条（优先“我”的消息，从新到旧）
function resolveQuote(x, c) {
    const raw = x.qRaw; delete x.qRaw; if (!raw) return;
    const key = raw.replace(/[…\.。！？!?，,\s]+$/g, '').replace(/\s+/g, '');
    const log = (c.log || []).filter(m => m.t === 'msg' && m.k !== 'recall');
    const norm = m => String(previewOf(m) || '').replace(/\s+/g, '');
    const hit = ms => ms.reverse().find(m => key && (norm(m).indexOf(key) === 0)) || ms.find(m => key && norm(m).indexOf(key) >= 0);
    const m = hit(log.filter(m => m.me).slice()) || hit(log.slice());
    // 1.5.0：对不上（比如模型把引用写成了外语）就引用“我”最近的一条，不再把模型写的字当原文
    const lm = log.slice().reverse().find(m => m.me);
    x.quote = m ? quoteOf(m, c) : lm ? quoteOf(lm, c) : { id: '', from: ownerName(), text: raw };
}
function previewOf(x) {
    if (!x) return '';
    if (x.k === 'tf' && x.tfact) return x.tfact === 'ok' ? '[已收款]' : '[已退还]';
    return { call: '[语音通话]', img: '[图片]', voice: '[语音]', sticker: '[表情包]', gift: '[礼物]', hb: '[红包]', tf: '[转账]', loc: '[位置]', recall: '撤回了一条消息', pat: '[拍一拍]', hbget: '[领取红包]' }[x.k] || x.text || '';
}
function nowHM() { return zHM(); }   // 所选地区的现实时间

/* TA的世界 */
const WORLD_CARDS = [
    { k: 'browse', name: '浏览记录', sub: 'TA的浏览记录', fmt: '[{"title":"看过的网页 / 帖子 / 视频 / App页面的标题","site":"所在的网站或App","summary":"这个页面上写了什么，40-80字","time":"时间"}]，8-12 条，像手机浏览器和各个App里的浏览历史（只写点开看过的内容，搜索词放在「搜索记录」里）' },
    { k: 'spend', name: '消费记录', sub: 'TA的账单流水', fmt: '[{"item":"买了什么/付给谁","amount":"-38.00","category":"分类，如 餐饮 / 交通 / 购物 / 转账 / 收入","method":"支付方式，如 零钱 / 银行卡","note":"账单备注或一句话，说明这笔钱的来龙去脉","time":"时间"}]，8-12 条，金额带正负号' },
    { k: 'loc', name: '位置', sub: 'TA最近的足迹', fmt: '[{"place":"地点","time":"时间","note":"手机定位备注，10字内","stay":"停留时长，如 2小时","detail":"TA去那里做了什么，一两句"}]，6-10 条' },
    { k: 'note', name: '备忘录', sub: 'TA偷偷记下的关于你', fmt: '[{"title":"备忘录标题","tag":"关于{U} / 生活 / 工作","content":"备忘录正文，{O}自己随手记的，像手机备忘录的样子，可以分行、带清单","time":"时间"}]，5-7 条，全部是{O}本人写给自己看的（我={O}）；其余是{O}自己的生活 / 工作琐事，至少一半是{O}记下的关于{U}的事：{U}的喜好和忌口、生日和纪念日、要给{U}买的东西、{U}随口说过的话——写成{O}的笔记（如「{U}不吃香菜」「下周三{U}生日，礼物还没买」），不是{U}写的，也不要用“你”称呼{U}' },
    { k: 'mail', name: '信箱', sub: 'TA收到的信件', fmt: '[{"from":"发件人","subject":"标题","content":"正文","time":"时间"}]，4-6 封，可以是邮件、短信、通知' },
    { k: 'mood', name: '情绪', sub: 'TA的情绪记录', fmt: '[{"mood":"情绪词","score":0到100的数字,"text":"手机情绪App里记下的一句话","time":"时间"}]，6-8 条' },
    // 1.4.2 新增
    { k: 'diary', name: '日记', sub: 'TA偷偷写下的心事', fmt: '[{"date":"日期，如 12月14日","weather":"天气","title":"这篇日记的标题，可以为空","content":"日记正文，{O}的第一人称（我={O}），120-260字"}]，从今天往前连续 5-7 天、每天一篇；是{O}写的日记，写{O}当天对{U}的真实想法和心情，尤其是聊天里没说出口的话、嘴硬背后的在意，结合当天发生的具体的事' },
    { k: 'search', name: '搜索记录', sub: 'TA都搜过些什么', max: 3400, fmt: '[{"query":"{O}在搜索框里输入的原话","app":"在哪搜的（浏览器 / 某个App / 地图等）","time":"时间","results":[{"title":"搜索结果标题","site":"来源网站","snippet":"摘要，30-50字"}]}]，10-12 条，像真实的搜索历史，口语化、可以有错别字和连续改搜的痕迹，其中几条和{U}有关（如 怎么哄生气的人 / 送什么礼物）；每条带 2-3 个搜索结果' },
    { k: 'cart', name: '购物车', sub: '想买还没下单的', fmt: '[{"item":"商品名（带规格）","price":"¥199.00","shop":"店铺名","note":"一句话：为什么加购 / 犹豫什么 / 打算送谁","time":"加入时间"}]，5-8 件' },
    { k: 'takeout', name: '外卖订单', sub: 'TA最近点的外卖', fmt: '[{"shop":"店名","items":"菜品×数量，用顿号隔开","amount":"¥38.50","status":"已送达 / 已取消 / 配送中","note":"订单备注，如 不要香菜，没有就空","addr":"送到哪里，如 公司前台 / 家","time":"下单时间"}]，5-8 单，可以有一两单是点给{U}的' },
    { k: 'calls', name: '通话记录', sub: 'TA和谁打过电话', fmt: '[{"name":"联系人备注名（陌生号码就写号码）","type":"呼入 / 呼出 / 未接","duration":"通话时长，如 3分12秒，未接写空","note":"一句话：大概聊了什么 / 为什么没接","time":"时间"}]，8-12 条' },
    { k: 'steps', name: '运动步数', sub: 'TA最近一周的步数', fmt: '[{"date":"日期，如 12-14","steps":步数数字,"km":"公里数，如 5.6","note":"这天走这么多 / 这么少的原因，一句话"}]，最近 7 天' },
    { k: 'music', name: '音乐歌单', sub: 'TA最近在听的歌', fmt: '[{"playlist":"所在歌单名","song":"歌名","artist":"歌手","note":"TA听这首歌的原因或写下的评论，一句话"}]，8-12 首，分属 2-3 个歌单；歌曲要符合TA所在世界（现代世界用真实存在的歌，非现代世界就写这个世界里的曲子）' },
    // 1.6.2 新增
    { k: 'express', name: '快递', sub: 'TA的快递和包裹', fmt: '[{"item":"包裹里是什么","company":"快递公司","no":"运单号","from":"寄件方 / 店铺","status":"已下单 / 运输中 / 派送中 / 待取件 / 已签收","gift":是否是买给{U}的礼物 true/false,"note":"一句话，TA为什么买 / 打算怎么送","time":"最新状态时间","track":[{"time":"时间","text":"物流节点描述"}]}]，5-7 个，其中 1-2 个是给{U}的礼物；track 3-5 个节点，最新的在最前' },
    { k: 'alarm', name: '闹钟/日程', sub: 'TA的闹钟和日程安排', fmt: '[{"type":"闹钟 或 日程","time":"闹钟写 07:30；日程写 日期+时间段，如 12月18日 19:00-21:00","label":"闹钟标签 / 日程标题（课表、加班、和{U}约会等）","repeat":"闹钟的重复，如 工作日 / 每天 / 仅一次；日程写空","on":闹钟是否开着 true/false,"place":"日程地点，闹钟写空","note":"备注，一句话"}]，闹钟 4-6 个，日程 4-6 个' },
    { k: 'draft', name: '草稿箱', sub: 'TA打了没发 / 撤回的话', fmt: '[{"kind":"草稿 或 已撤回","to":"本来要发给谁","text":"完整内容，TA真正想说的话","time":"打字 / 撤回的时间，如 12月14日 23:47","why":"为什么没发出去 / 为什么撤回，一句话"}]，5-7 条，大部分是想发给{U}却没发出去或发了又撤回的话' },
];
function personBrief(p) {
    const ch = curChar() || { name: 'TA' };
    if (!p || p.owner) return `「${ch.name}」本人`;
    return `「${p.name}」（${ch.name}的联系人：${p.relation || ''}${p.intro ? '，' + p.intro : ''}${p.isUser ? '，就是' + userName() + '本人' : ''}${(() => { const t = settingOf(p); return t ? '。设定：' + t : ''; })()}）`;
}
// 1.6.4 TA的世界：手机主人 = 这个人物自己（{O}），{U} = TA最在意的那个人（手机主人页 → 使用者；联系人页 → 手机主人）
function worldOwn(p) { return pName(p); }
function worldTgt(p) { const ch = curChar() || {}; const t = isOwnerP(p) ? userName() : (ch.name || 'TA'); return t === worldOwn(p) ? (isOwnerP(p) ? 'TA在意的人' : userName()) : t; }
function worldFmt(p, def) { return def.fmt.replace(/\{U\}/g, worldTgt(p)).replace(/\{O\}/g, worldOwn(p)); }
// 视角一致性规则（一键生成 / 单项生成 / 刷新 / 情绪日历 / 今日运势共用）
function worldPov(p) {
    const o = worldOwn(p), u = worldTgt(p);
    return `【视角（必须遵守）】这是「${o}」自己的手机，所有内容都是「${o}」本人的：${o}的日记、${o}的备忘录、${o}的搜索、${o}的账单、${o}的足迹……由${o}亲手记下 / 产生，用${o}自己的第一人称口吻（“我”=${o}），符合${o}的性格和说话方式。「${u}」不是作者：提到${u}时写名字或${o}平时对${u}的称呼（第三人称），不要用“你”称呼${u}，不要写成${u}写的或${u}视角的内容；关于${u}的条目是${o}记下的关于${u}的事。别人发给${o}的信件 / 来电，收件人是${o}；草稿箱里是${o}准备发给对方的原话，可以直接对收信人说“你”。所有条目视角统一，不要一会儿是${o}、一会儿是${u}的口吻。`;
}
function worldClean(j) { return (Array.isArray(j) ? j : ((j && (j.items || j.list)) || [])).filter(x => x && typeof x === 'object').map(x => { const o = {}; for (const k in x) o[k] = typeof x[k] === 'string' ? stripNarr(x[k]) : x[k]; return o; }); }
function worldIntro(p) { const pc = personCtx(p); return `${worldPov(p)}\n内容要具体、生活化，能从中看出TA的性格、身份、处境、最近在忙什么、和身边人（尤其是${worldTgt(p)}）的关系，最好藏一些耐人寻味的细节。\n${pc ? pc + '\n' : ''}${fitRule()}\n时间按从近到远排列。`; }
async function genWorld(p, card) {
    const def = WORLD_CARDS.find(x => x.k === card);
    const j = await llmJSON(baseSystem(p), `生成${personBrief(p)}（「${worldOwn(p)}」自己的手机）里的「${def.name}」。${worldIntro(p)}
JSON 数组：${worldFmt(p, def)}`, def.max || 2200, modelOf(p));
    const arr = worldClean(j);
    if (!arr.length) throw new Error('没有生成出内容');
    if (!D.world[p.id]) D.world[p.id] = {};
    D.world[p.id][card] = arr; stampWorld(p, card); saveData();
    return arr;
}
// 1.6.2 一键生成：几张卡片合成一次请求（少调用 API），返回成功的卡片
async function genWorldBatch(p, ks) {
    const defs = ks.map(k => WORLD_CARDS.find(x => x.k === k)).filter(Boolean);
    const j = await llmJSON(baseSystem(p), `一次生成${personBrief(p)}（「${worldOwn(p)}」自己的手机）里的 ${defs.length} 个App内容：${defs.map(d => '「' + d.name + '」').join('、')}。${worldIntro(p)}
各项格式：
${defs.map(d => `"${d.k}"（${d.name}）：${worldFmt(p, d)}`).join('\n')}
JSON 对象：{${defs.map(d => `"${d.k}":[…]`).join(',')}}`, Math.min(7000, defs.reduce((a, d) => a + (d.max || 2000), 0)), modelOf(p));
    const okk = [];
    defs.forEach(d => { const arr = worldClean(j && !Array.isArray(j) ? j[d.k] : null); if (!arr.length) return; if (!D.world[p.id]) D.world[p.id] = {}; D.world[p.id][d.k] = arr; stampWorld(p, d.k); okk.push(d.k); });
    if (okk.length) saveData();
    return okk;
}

/* 朋友圈 */
async function genMoments() {
    const ch = curChar() || { name: 'TA' };
    const names = (D.contacts || []).map(c => c.name).join('、');
    const j = await llmJSON(baseSystem(), `生成「${ch.name}」手机里朋友圈能看到的 6 条动态：其中 2-3 条是「${ch.name}」自己发的，其余是联系人（${names}）发的。每条带点赞的人和评论（评论是线上文字，可以互相回复）。
${MO_REAL}
${(() => { const r = natJSONRule([ch.name, ...(D.contacts || []).map(c => c.name)].map(n => n === ch.name ? '我' : n)).replace(/「我」/g, `「${ch.name}」`); return r ? r + '\n' : ''; })()}JSON 数组：[{"author":"发布者名字（${ch.name}本人写“${ch.name}”）","text":"正文","image":"配图内容描述，没有配图就写空字符串","time":"MM-DD HH:mm","likes":["点赞人"],"comments":[{"from":"评论人","to":"被回复的人，没有就空字符串","text":"评论"}]}]`, 2600);
    const own = a => (a === ch.name ? '我' : a);
    const arr = (Array.isArray(j) ? j : []).filter(x => x && x.author).map(x => natFixTr({ id: uid(), author: stripNarr(x.author), text: natNorm(x.text), tr: x.tr, image: stripNarr(x.image || ''), time: clip(String(x.time || ''), 16).replace(/…$/, ''), likes: (x.likes || []).map(stripNarr).filter(Boolean), comments: (x.comments || []).map(c => natFixTr({ from: stripNarr(c.from), to: stripNarr(c.to || ''), text: natNorm(c.text), tr: c.tr }, own(stripNarr(c.from)))).map(c => ({ ...c, text: stripNarr(c.text) })).filter(c => c.from && c.text) }, own(stripNarr(x.author)))).map(x => ({ ...x, text: stripNarr(x.text) }));
    if (!arr.length) throw new Error('没有生成出朋友圈');
    // 1.4.3 重新生成朋友圈时，你自己发的和人物主动发的动态保留
    const keep = Array.isArray(D.moKeep) ? D.moKeep : []; delete D.moKeep;
    D.moments = [...keep, ...arr]; saveData();
    return arr;
}
async function genMomentReplies(post) {
    const ch = curChar() || { name: 'TA' };
    const allow = visNames(post); if (!allow.length) { post.likes = []; post.comments = []; saveData(); return; }
    const names = allow.join('、');
    const vNote = visNorm(post.vis).m !== 'all' ? `这条朋友圈设置了可见范围（${visText(post.vis)}），只有这些人能看到：${names}。其他人看不到，绝对不要写其他人点赞或评论。\n` : '';
    const me = ownerName();
    // 1.4.3 一次生成全部互动（带出现时间），之后按时间陆续显示；不替动态的主人回复（你自己点评论回复）
    const j = await llmJSON(baseSystem(), `${vNote}${ch.isMe ? `「${ch.name}」发了一条朋友圈：` : `${userName()}用「${ch.name}」的手机发了一条朋友圈（大家以为是${ch.name}发的）：`}
“${post.text}”${post.image ? '（配图：' + post.image + '）' : ''}
写出联系人（只能从这些人里选：${names}）看到后的点赞和评论（评论 2-5 条）。
${MO_REAL}
- 不要写「${ch.name}」/「${me}」本人的回复（TA会自己回）。
- 每个点赞和评论写上它在发布后第几分钟出现（min：0-180 的数字，大多数在 30 分钟内，越亲近越快；回复别人的评论要比那条晚）。
${(() => { const r = natJSONRule((D.contacts || []).map(c => c.name)); return r ? r + '\n' : ''; })()}JSON：{"likes":[{"name":"名字","min":2}],"comments":[{"from":"评论人","to":"被回复的人，没有就空字符串","text":"评论","min":5}]}`, 1200);
    const okSet = new Set(allow);
    const fx = moFx(post, j, n => okSet.has(n) && n !== me && n !== ch.name, { t0: post.at || Date.now() });
    post.likes = fx.likes; post.likeAt = fx.likeAt;
    post.comments = [...(post.comments || []).filter(c => c.from === me), ...fx.comments];
    saveData(); moSchedule();
}

/* 论坛体 */
// 1.4.2 多种论坛体：一次生成多种类型、多篇；主角、联系人和世界里的 NPC 都可以发帖 / 回帖
const FORUM_KINDS = [
    ['帖子', '普通讨论帖，楼主分享或讨论一件事'],
    ['八卦', '扒一扒 / 爆料帖，楼主以知情人口吻爆料，楼里有人补料、有人质疑'],
    ['树洞', '匿名倾诉心事，author 写“匿名”，不暴露真名，但字里行间能看出是谁'],
    ['问答', '标题是一个问题，正文补充背景；回复都是回答，其中一条是被采纳的最佳回答（text 开头写【最佳回答】）'],
    ['吐槽', '吐槽身边的人和事，语气冲、有梗'],
    ['CP讨论', '磕这个世界里两个人的CP，列糖点、分析细节，楼里有人嗑有人拆'],
    ['新闻', '新闻通稿体，发布者是这个世界里的媒体 / 官方账号，正文写清时间地点人物，评论区是网友和相关NPC'],
    ['热搜', '热搜词条：title 是词条（可带 #），content 是词条导语，heat 写热度（如 128.6万），回复是热评'],
    ['表白墙', '匿名投稿的表白墙，author 写“表白墙投稿”，正文是投稿内容，楼里有人起哄、有人认领'],
    ['求助', '求助帖，楼主遇到难题求支招，楼里有人出主意、有人歪楼'],
    ['日常', '日常碎碎念 / 生活记录帖，楼主分享今天的小事，楼里闲聊'],
    ['安利', '安利帖，楼主真心推荐一样东西（店、作品、好物、地方），楼里有人种草有人拔草'],
    ['晒图', '晒图帖，正文描述晒出的照片内容（用【图】开头描述画面），楼里夸、酸、追问'],
    ['投票', '投票帖，正文写投票问题和 2-4 个选项（A. B. C.）及当前票数，回复是网友投了哪个和理由'],
    ['吐槽大会', '多人接力吐槽同一个主题的帖子，楼里每层都在玩梗、互相接话，比普通吐槽更热闹'],
    ['同人', '同人创作帖：楼主发一段关于这个世界里角色的同人小段子 / 设定脑洞，楼里催更、嗑、点评'],
    ['寻物', '寻人寻物 / 失物招领帖，楼主描述丢了什么或捡到什么，楼里有人提供线索'],
];
function forumNames() {
    const ch = curChar() || { name: 'TA' };
    const names = [...(D.contacts || []), ...(D.extra || [])].filter(c => c && c.name && !c.isUser).map(c => c.name);
    return { ch, names };
}
// 1.4.6 主要角色：酒馆角色卡上的角色（群聊的所有成员）+ 联系人里同名的角色；登自己号时不含用户本人
function forumMains() {
    const out = []; const add = n => { n = String(n || '').trim(); if (n && !out.includes(n)) out.push(n); };
    let me = '';
    try {
        const ch = curChar() || {}; if (ch.isMe) me = ch.name; else add(ch.name);
        const card = charCard(); if (card) add(card.name);
        const c = ctx(); const chars = Array.isArray(c.characters) ? c.characters : [];
        if (c.groupId && c.groups) { const g = c.groups.find(x => x.id === c.groupId); ((g && g.members) || []).forEach(av => { const o = chars.find(x => x.avatar === av); if (o) add(o.name); }); }
        const stNames = new Set(chars.map(x => x && x.name).filter(Boolean));
        [...(D.contacts || []), ...(D.extra || [])].forEach(p => { if (p && p.name && (p.isUser && ch.isMe || stNames.has(p.name))) add(p.name); });
    } catch (e) { /* ignore */ }
    return out.filter(n => n !== me);
}
function forumCast() { const m = forumMains(); const { names } = forumNames(); return [...new Set([...m, ...names])]; }
function forumWhoRule() {
    const { ch } = forumNames(); const cast = forumCast();
    return `【谁来发帖 / 回帖】手机里的角色（${cast.length ? cast.join('、') : ch.name}）都要经常出场：发帖人经常是这些角色本人（可以用小号/匿名但要看得出是TA），每篇的回帖里也要有几位角色本人出来回复或楼中楼互动，不要整篇都是NPC。此外这个世界里的 NPC——世界书、人设和剧情里出现过的配角、同事、邻居、店主、记者、粉丝、对头等，以及看热闹的匿名网友也可以发帖回帖；每篇的回帖里至少有 2 个已知角色或 NPC 出场，各说各的立场和口吻。回帖用论坛昵称 nick；如果回帖的是角色或 NPC 本人，在 who 里写TA的真名（匿名网友 who 写空字符串）。回复之间可以楼中楼（to 写被回复的昵称）。`;
}
// 1.4.8 论坛双语：外语的标题 / 正文 / 回帖都要有中文翻译（tr 存下来，模型把「原文|||中文」塞进同一字段也拆开）
function fTrPair(t, tr) { t = natNorm(t || ''); tr = tr ? stripNarr(String(tr)) : ''; const sp = splitNat(t); if (sp) { t = sp[0]; tr = tr || sp[1]; } t = stripNarr(t); if (tr && isZh(t)) tr = ''; return [t, tr]; }
function fForeign(t) { t = String(t || ''); return !!t.trim() && !isZh(t) && /[A-Za-z\u00c0-\u024f\u0400-\u04ff\u0590-\u06ff\u0e00-\u0e7f\u3040-\u30ff\uac00-\ud7af]{2,}/.test(t); }
function forumReply(r) { const [text, tr] = fTrPair(r && r.text, r && r.tr); const o = { nick: stripNarr((r && r.nick) || '匿名'), who: stripNarr((r && r.who) || ''), to: stripNarr((r && r.to) || ''), text }; if (tr) o.tr = tr; return o; }
// 1.4.4 外国人物发帖 / 回帖用母语，另给 tr 中文翻译
function forumLangRule(extra) { const { ch, names } = forumNames(); const r = natJSONRule([ch.name, ...names, ...(extra || [])]); return (r ? r.replace('text（正文、评论）', 'title / content / text（标题、正文、回帖）') : langFallback()) + '\n【翻译格式｜必须遵守】每个人用自己的母语写；只要 title / content / text 不是中文（不管谁写的、是不是匿名昵称），就必须带简体中文翻译：标题的翻译写在 "ttr"，正文的翻译写在 "ctr"（翻译完整正文，不是标题），每条回帖的翻译写在该回帖的 "tr"。一条都不能漏；中文的内容不要写翻译字段。\n'; }
function forumPost(j, kind, opt) {
    const [title, ttr0] = fTrPair((j && j.title) || (opt && opt.title) || '无题', j && j.ttr);
    const [content, ctr0] = fTrPair((j && j.content) || (opt && opt.content) || '', j && j.ctr);
    let ttr = ttr0, ctr = ctr0;
    // 模型常把标题的翻译写进 ctr：ctr 比正文短得多、又没有 ttr → 当作标题翻译，正文翻译留给补译
    if (ctr && !ttr && fForeign(title) && content.length > 80 && ctr.length < content.length * 0.25) { ttr = ctr; ctr = ''; }
    return { id: uid(), kind: FORUM_KINDS.some(k => k[0] === kind) ? kind : '帖子', title, author: stripNarr((j && j.author) || (opt && opt.author) || '匿名'), content, heat: stripNarr((j && j.heat) || ''), ...(ttr ? { ttr } : {}), ...(ctr ? { ctr } : {}), replies: ((j && j.replies) || []).map(forumReply).filter(r => r.text), time: nowHM() };
}
async function genForum(opt) {
    const ch = curChar() || { name: 'TA' };
    // 1.4.4 发帖人可选：角色 / 联系人 / NPC / 用户本人（opt.author）；没指定时由 AI 从角色、联系人、NPC 里挑，不再默认是用户
    const auto = !(opt && opt.author);
    const who = auto ? '' : opt.author;
    const kind = opt && opt.kind && FORUM_KINDS.some(k => k[0] === opt.kind) ? opt.kind : '帖子';
    const kd = (FORUM_KINDS.find(k => k[0] === kind) || [])[1] || '';
    const mains = forumCast(); const mainS = mains.length ? mains.join('、') : ch.name;
    const whoDesc = auto ? `发帖人由你挑：优先（大约一半以上的概率）是手机里的某个角色（${mainS}）本人，每次随机换不同的角色，其次是这个世界里的 NPC（不要是“我”/用户本人），author 写TA的名字或论坛昵称` : `发帖人是「${who}」${who === ch.name ? '' : mains.includes(who) ? '（角色本人）' : opt.isUser ? '（用户本人）' : '（' + ch.name + '身边的人 / NPC）'}，用TA自己的口吻和立场来写`;
    const given = opt && (opt.title || opt.content) ? `帖子标题：${opt.title || '（自拟）'}\n帖子正文：${opt.content || '（根据标题自拟）'}\n` : '';
    const j = await llmJSON(baseSystem(), `生成一篇论坛「${kind}」${kd ? '（' + kd + '）' : ''}（像匿名论坛/贴吧的帖子），${whoDesc}，内容和${ch.name}的生活、人际关系或最近剧情有关，发帖人可以用匿名口吻。
${given}再生成 6-10 条楼层回复（网友口吻，各不相同，可以楼中楼互相回复，可以有知情人爆料）。
${forumWhoRule()}
${forumLangRule(who ? [who] : [])}${fitRule()}
JSON：{"title":"标题","ttr":"标题中文翻译（标题不是中文才写）","author":"${who || '发帖人'}","content":"正文","ctr":"正文中文翻译（正文不是中文才写）","heat":"","replies":[{"nick":"网友昵称","who":"","to":"","text":"回复","tr":"回复中文翻译（不是中文才写）"}]}`, 2200);
    const p = forumPost(j, kind, { ...opt, author: who || undefined });
    if (who) p.author = who;
    D.forum = [p, ...(D.forum || [])]; saveData();
    return p;
}
// 一次生成一批（一批最多 3 篇），kinds 是这一批每篇的类型
async function genForumBatch(kinds, poster) {
    const ch = curChar() || { name: 'TA' };
    const have = (D.forum || []).slice(0, 12).map(f => f.title).join('、');
    const j = await llmJSON(baseSystem(), `【论坛批量】生成「${ch.name}」所在世界的论坛 / 社交平台上的 ${kinds.length} 篇内容，按顺序类型分别是：${kinds.map((k, i) => `${i + 1}.「${k}」`).join(' ')}。
各类型的写法：
${[...new Set(kinds)].map(k => `· ${k}：${(FORUM_KINDS.find(x => x[0] === k) || [k, ''])[1]}`).join('\n')}
内容都要和「${ch.name}」的生活、身边的人、所在世界或最近剧情有关，篇与篇之间话题不要重复${have ? '，也不要和已有的帖子重复：' + have : ''}。每篇正文 60-220 字，回复 5-9 条，口吻各不相同。
${poster ? `【发帖人】这一批每篇的发帖人（author）都是「${poster}」，用TA的口吻和立场写（匿名类帖子也要看得出是TA）。\n` : '【发帖人】至少一半的帖子由手机里的角色（' + (forumCast().join('、') || (curChar() || {}).name || 'TA') + '）本人发，不同帖子换不同角色（可用小号/匿名口吻），其余由世界里的 NPC 发，不要写成“我”/用户本人。\n'}${forumWhoRule()}
${forumLangRule(poster ? [poster] : [])}${fitRule()}
JSON 数组：[{"type":"类型","title":"标题","ttr":"标题中文翻译（标题不是中文才写）","author":"发帖人（论坛昵称或真名）","content":"正文","ctr":"完整正文的中文翻译（正文不是中文才写）","heat":"热度，只有热搜 / 新闻写，其余写空字符串","replies":[{"nick":"昵称","who":"已知角色或NPC的真名，匿名网友写空","to":"被回复的昵称，没有就空","text":"回复","tr":"回复中文翻译（不是中文才写）"}]}]`, 3600);
    const arr = Array.isArray(j) ? j : (j && (j.posts || j.items || j.list)) || [];
    const out = arr.filter(x => x && (x.title || x.content)).slice(0, kinds.length).map((x, i) => { const p = forumPost(x, FORUM_KINDS.some(k => k[0] === x.type) ? x.type : kinds[i]); if (poster && !/匿名|投稿/.test(p.author)) p.author = poster; return p; });
    if (!out.length) throw new Error('没有生成出帖子');
    D.forum = [...out, ...(D.forum || [])]; saveData();
    return out;
}
// 批量：按选的类型轮流分配篇数，分批生成（两批并行），某一批失败不影响其他批
async function genForumMany(kinds, n, onStep, poster) {
    const list = Array.from({ length: n }, (_, i) => kinds[i % kinds.length]);
    const chunks = []; for (let i = 0; i < list.length; i += 3) chunks.push(list.slice(i, i + 3));
    let done = 0, fail = 0, made = 0; const errs = [];
    const q = chunks.slice();
    const worker = async () => { while (q.length) { const c = q.shift(); try { const r = await genForumBatch(c, poster); made += r.length; } catch (e) { fail += c.length; errs.push(e); } done += c.length; if (onStep) onStep(done, n, made); } };
    await Promise.all([worker(), worker()]);
    return { made, fail, errs };
}
// 帖子下面再来几楼（NPC / 联系人 / 网友回复）
async function genForumReplies(f) {
    const j = await llmJSON(baseSystem(), `【论坛加楼】下面这篇论坛${f.kind && f.kind !== '帖子' ? '「' + f.kind + '」' : '帖子'}下面再来 4-6 条新的回复，接着已有的楼层往下聊，可以回应之前的楼层（to 写被回复的昵称），不要重复已有的观点。
标题：${f.title}
发帖人：${f.author}
正文：${f.content}
已有回复：
${(f.replies || []).slice(-12).map(r => `${r.nick}${r.who && r.who !== r.nick ? '（' + r.who + '）' : ''}：${r.text}`).join('\n') || '（还没有回复）'}
${forumWhoRule()}
${forumLangRule()}${fitRule()}
JSON 数组：[{"nick":"昵称","who":"","to":"","text":"回复","tr":"回复中文翻译（不是中文才写）"}]`, 1600);
    const add = (Array.isArray(j) ? j : (j && j.replies) || []).map(forumReply).filter(r => r.text);
    if (!add.length) throw new Error('没有生成出回复');
    f.replies = [...(f.replies || []), ...add]; saveData();
    return add.length;
}

// 1.4.8 兜底补译：模型漏了翻译的外语标题 / 正文 / 回帖，一次批量翻译，结果存进帖子（缓存，不重复调）
function forumMissing(f) {
    // 旧帖：标题翻译被存进了 ctr（正文下面只有一句标题翻译）→ 挪到标题下，正文重新补译
    if (!f.ttr && f.ctr && fForeign(f.title) && String(f.content || '').length > 80 && f.ctr.length < f.content.length * 0.25) { f.ttr = f.ctr; delete f.ctr; }
    const m = [];
    if (fForeign(f.title) && !f.ttr) m.push({ k: 't', s: f.title });
    if (fForeign(f.content) && !f.ctr) m.push({ k: 'c', s: f.content });
    (f.replies || []).forEach((r, i) => { if (fForeign(r.text) && !r.tr) m.push({ k: i, s: r.text }); });
    return m;
}
async function forumFillTr(f) {
    if (!biOn() || !f) return 0;
    const m = forumMissing(f); if (!m.length) return 0;
    const key = m.map(x => x.k + ':' + x.s.length).join(',');
    if (f.trTried === key) return 0;
    f.trTried = key;
    let j; try { j = await llmJSON('你是翻译。把每一条外语逐条翻成自然的简体中文，条数和顺序不变，不要解释。', `${m.map((x, i) => `${i + 1}. ${x.s.replace(/\n+/g, ' / ')}`).join('\n')}\nJSON 数组（${m.length} 个字符串，按编号顺序）：["第1条的中文翻译", ...]`, Math.min(3000, 300 + m.reduce((a, x) => a + x.s.length, 0) * 2)); } catch (e) { delete f.trTried; throw e; }
    const arr = Array.isArray(j) ? j : (j && (j.list || j.tr || j.items)) || [];
    let n = 0;
    m.forEach((x, i) => { const t = arr[i] && stripNarr(String(arr[i])).replace(/^\d+[.、]\s*/, ''); if (!t) return; n++; if (x.k === 't') f.ttr = t; else if (x.k === 'c') f.ctr = t; else if (f.replies[x.k]) f.replies[x.k].tr = t; });
    if (n) saveData();
    return n;
}

/* 空间 */
const SPACE_ROWS = [
    { k: 'letter', name: 'TA写的信', sub: 'TA会给你写什么样的信', ask: `「${'{C}'}」写给{U}的一封信（300-500字，信件正文，第一人称，有称呼和落款）` },
    { k: 'impress', name: '好友印象', sub: 'TA对你的印象是什么样的', ask: '「{C}」对{U}的好友印象：先写 4-6 个印象标签（用 # 开头，一行），再写一段 150 字左右的评价，第一人称' },
    { k: 'diary', name: 'TA的日记', sub: 'TA会在日记里写什么', ask: '「{C}」最近的 3 篇日记，每篇以“日期 天气”开头一行，正文 120-220 字，第一人称，写真实的想法（日记本身是文字，允许写心情）' },
    { k: 'whisper', name: '想对你说的悄悄话', sub: 'TA想对你说的悄悄话', ask: '「{C}」想对{U}说、但当面说不出口的 5 句悄悄话，每句一行' },
    { k: 'praise', name: 'TA的夸夸', sub: 'TA会如何夸奖你？', ask: '「{C}」夸{U}的 5 句话，符合性格（嘴硬的就别扭地夸），每句一行' },
    { k: 'mood', name: '情绪状态', sub: 'TA此刻有着什么样的情绪', ask: '「{C}」此刻的情绪状态：第一行写“情绪：xx”和“指数：0-100”，然后写一段 100-180 字的第一人称心情签名' },
    { k: 'memory', name: '回忆', sub: 'TA会如何回忆你们', ask: '「{C}」回忆和{U}之间的 4 个片段，每段以“· 时间/地点”开头一行，接 60-120 字第一人称回忆' },
];
async function genSpace(k) {
    const row = SPACE_ROWS.find(x => x.k === k);
    const ch = curChar() || { name: 'TA' };
    const ask = row.ask.replace(/\{C\}/g, ch.name).replace(/\{U\}/g, userName());
    const n = natOf(personById('owner'));
    const nr = n ? `\n【语言｜最高优先级】「${ch.name}」是${n.who}，母语是${n.lang}：正文用${n.lang}写，每一行原文后面在同一行加「|||」再写这一行的简体中文翻译（格式：原文|||中文翻译；#标签、日期这类短行也一样）。` : '';
    const t = await llm(baseSystem(), `生成${ask}。这是写在手机“空间”App 里的文字。只输出正文，不要标题说明，不要括号动作。${nr}`, 1800);
    const text = t.split(/\r?\n/).map(l => { if (!n) return stripNarr(l.replace(/\s*(\|{2,}|｜{2,}).*$/, '')); const sp = splitNat(l); return sp ? stripNarr(sp[0]) + '|||' + stripNarr(sp[1]) : stripNarr(natNorm(l).replace(/\|{3}/g, ' ')); }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    if (!text) throw new Error('没有生成出内容');
    D.space[k] = { text, at: Date.now() }; saveData();
    return text;
}

/* 香香饭（捡手机文学） */
async function genPost(seed) {
    const ch = curChar() || { name: 'TA' };
    const names = (D.contacts || []).map(c => c.name).join('、');
    const t = await llm(baseSystem(), `写一篇“捡手机文学”短篇：故事完全由「${ch.name}」手机里的聊天记录构成，没有任何叙述。主角是「${ch.name}」和联系人中的 1-2 人（可选：${names}）。${seed ? '素材：' + seed : '要有起承转合和反转，让读者看完聊天记录自己拼出故事。'}
共 4-6 页，每页 10-18 条消息，页与页之间时间推进。
格式：第一行写“标题：xxx”，第二行写“作者：一个网友昵称”，第三行写“主角：名字1、名字2”，然后每页以一行“=== 第N页”开始，页内按下面的聊天格式写；「${ch.name}」的消息说话人写“${ch.name}”。
${LOG_FORMAT}`, 4000);
    const title = (t.match(/标题[:：]\s*(.+)/) || [])[1] || '';
    const author = (t.match(/作者[:：]\s*(.+)/) || [])[1] || '';
    const cast = ((t.match(/主角[:：]\s*(.+)/) || [])[1] || '').split(/[、,，\s]+/).map(x => x.trim()).filter(Boolean);
    const body = t.replace(/^.*(标题|作者|主角)[:：].*$/gm, '');
    const pages = body.split(/^[ \t]*={2,}[^\n]*$/m).map(p => parseLog(p, []).filter(x => TAGK.indexOf(x.k) < 0)).filter(p => p.some(x => x.t === 'msg'));
    if (!pages.length) throw new Error('没有生成出故事，请重试');
    const speakers = []; pages.flat().forEach(x => { if (x.t === 'msg' && !speakers.includes(x.from)) speakers.push(x.from); });
    const right = speakers.includes(ch.name) ? ch.name : speakers[0];
    pages.forEach(pg => pg.forEach(x => { if (x.t === 'msg') x.me = x.from === right; }));
    const p = { id: uid(), title: stripNarr(title) || '无题', author: stripNarr(author) || '匿名太太', cast: cast.length ? cast : speakers.slice(0, 3), right, pages, likes: 20 + hash(title) % 900, fav: false, liked: false, time: Date.now() };
    D.posts = [p, ...(D.posts || [])]; saveData();
    return p;
}

/* 扩列 */
async function genMatches() {
    const ch = curChar() || { name: 'TA' };
    const j = await llmJSON(baseSystem(), `「${ch.name}」在聊天 App 的“角色扩列”里寻找同频角色。请给出 3 个和${ch.name}气场相投或者有戏剧性火花的新角色（不在现有联系人里）。
JSON 数组：[{"name":"昵称","gender":"男或女","tags":["标签1","标签2","标签3"],"intro":"一句话介绍，30字内"}]`, 1200);
    return (Array.isArray(j) ? j : []).filter(x => x && x.name).slice(0, 3).map(x => ({ id: uid(), name: clip(stripNarr(x.name), 12), gender: /女/.test(x.gender) ? '女' : /男/.test(x.gender) ? '男' : '', tags: (x.tags || []).map(stripNarr).slice(0, 4), intro: stripNarr(x.intro || ''), relation: '扩列好友', log: null }));
}

/* 陪伴模式 */
async function genCompany(p, act) {
    const ch = curChar() || { name: 'TA' };
    const who = p.owner ? ch.name : p.name;
    const t = await llm(baseSystem(), `陪伴模式：「${who}」在线上陪「${ch.name}」${p.owner ? '（这里是陪手机的使用者）' : ''}一起${act}。请写出「${who}」发来的 3-5 条鼓励消息，符合TA的性格。
${LOG_FORMAT}
说话人写“${who}”。`, 800);
    return parseLog(t, []).filter(x => x.t === 'msg' && TAGK.indexOf(x.k) < 0).map(x => ({ ...x, from: who, me: false }));
}

/* ===== 15_memory.js ===== */
/* ---------------- 记忆系统：每 N 条手机聊天自动总结，总结带进之后的回复 ---------------- */
const SUM_BUSY = new Set();
function sumEvery() { const n = Math.round(+S().mem.every); return n >= 10 ? n : 30; }
function sumsOf(c) { if (!Array.isArray(c.sums)) c.sums = []; return c.sums; }
// 还没总结的部分（从上次总结的位置 / 重启AI的位置往后）
function sumPending(c) {
    const log = c.log || []; let from = Math.max(c.sumUpto || 0, c.memCut || 0);
    if (from > log.length) from = log.length;
    const list = log.slice(from);
    return { from, list, n: list.filter(x => x.t === 'msg').length };
}
// 写进提示词的总结（开着记忆系统才带；太长时保留最近的）
function sumText(c) {
    if (!c || !S().mem.on || !Array.isArray(c.sums) || !c.sums.length) return '';
    let t = c.sums.map(x => String(x.text || '').trim()).filter(Boolean).join('\n');
    if (t.length > 4000) t = '…' + t.slice(-4000);
    return t;
}
function chatLabel(c) { return c.group ? `群聊「${c.name}」` : `「${c.name}」`; }
async function summarize(c, force) {
    if (SUM_BUSY.has(c.id)) { if (force) throw new Error('正在总结中'); return false; }
    const { from, list, n } = sumPending(c);
    if (!n) { if (force) throw new Error('没有新的聊天可以总结'); return false; }
    SUM_BUSY.add(c.id);
    try {
        const ch = curChar() || { name: 'TA' };
        const prev = (c.sums || []).map(x => x.text).join('\n');
        const t = await llm('你是聊天记录总结助手。只输出总结正文，不要标题、不要任何其他文字。',
            `下面是手机聊天 App 里「${ch.name}」（记录里的“我”）和${chatLabel(c)}的聊天记录。请只总结【新的聊天记录】，写成一段中文，150-400 字：发生过的事、约定和计划、提到的重要信息（时间、地点、人名、喜好）、彼此关系和情绪的变化。第三人称，按时间顺序，只写记录里有的，不要编造。${prev ? '【之前的聊天总结】只用来衔接，不要重复里面的内容。' : ''}
${prev ? `【之前的聊天总结】\n${clip(prev, 3000)}\n\n` : ''}【新的聊天记录】
${logToText(list, ch.name, c.name)}`, 900, modelOf(c));
        const text = cleanAI(t).replace(/^(总结|聊天总结)[:：]\s*/, '').trim();
        if (!text) throw new Error('总结为空');
        sumsOf(c).push({ id: uid(), text: clip(text, 1500), n, at: Date.now() });
        c.sumUpto = from + list.length; delete c.sumFail;
        saveData();
        return true;
    } catch (e) {
        c.sumFail = Date.now(); saveData();   // 失败了过一会儿再试，不影响聊天
        console.warn('[捡手机] 聊天总结失败', e);
        if (force) throw e;
        return false;
    } finally { SUM_BUSY.delete(c.id); }
}
function maybeSummarize(c) {
    if (!c || !S().mem.on || SUM_BUSY.has(c.id)) return;
    if (c.sumFail && Date.now() - c.sumFail < 120000) return;
    if (sumPending(c).n < sumEvery()) return;
    summarize(c).catch(() => { /* 已记录 */ });
}

/* ===== 20_ui.js ===== */
/* ---------------- 图标（内联 SVG） ---------------- */
const sv = (body, vb = '0 0 24 24', extra = '') => `<svg viewBox="${vb}" ${extra} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const I = {
    back: sv('<path d="M15 4l-8 8 8 8"/>'),
    plus: sv('<path d="M12 4v16M4 12h16"/>'),
    menu: sv('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    card: sv('<rect x="5" y="3.5" width="14.5" height="17" rx="3.5"/><circle cx="12.3" cy="10" r="2.6"/><path d="M8.3 16.5c.8-2 2.3-3 4-3s3.2 1 4 3M3.5 8h2.5M3.5 12h2.5M3.5 16h2.5"/>'),
    collapse: sv('<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M9 13.5l3-3 3 3"/>'),
    expand: sv('<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M9 10.5l3 3 3-3"/>'),
    search: sv('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>'),
    copy: sv('<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
    shareBox: sv('<path d="M12 4h-6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="M14 4h6v6M20 4l-9 9"/>'),
    share: sv('<path d="M14 5l6 6-6 6M20 11h-8a7 7 0 0 0-7 7"/>'),
    addUser: sv('<circle cx="10" cy="8.5" r="3.8"/><path d="M3.5 20c.8-3.6 3.4-5.6 6.5-5.6 1.4 0 2.7.4 3.7 1.1M18 13.5v6M15 16.5h6"/>'),
    chevR: sv('<path d="M9 5l7 7-7 7"/>'),
    close: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
    gift: sv('<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1-3-5-4-5-1.5S11 8 12 8zM12 8c1-3 5-4 5-1.5S13 8 12 8z"/>'),
    smile: sv('<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c1 1.4 2.1 2 3.5 2s2.5-.6 3.5-2"/><path d="M9 9.8h.01M15 9.8h.01" stroke-width="2.6"/>'),
    voiceIn: sv('<path d="M9 4.5c-2.6 2-3.8 4.6-3.8 7.5s1.2 5.5 3.8 7.5M15 4.5c2.6 2 3.8 4.6 3.8 7.5s-1.2 5.5-3.8 7.5"/>'),
    vdots: sv('<path d="M12 5.5h.01M12 12h.01M12 18.5h.01" stroke-width="3"/>'),
    plane: sv('<path d="M20.5 3.5L3.5 10.5l7 2.6 2.6 7 7.4-16.6z"/><path d="M10.5 13.1l4.3-4.3"/>'),
    heart: sv('<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>'),
    heartF: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z" fill="currentColor"/></svg>',
    star: sv('<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>'),
    comment: sv('<path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V16h0a2.5 2.5 0 0 1-2-2.5z"/>'),
    edit: sv('<path d="M5 19h14M7 15l9-9 2.5 2.5-9 9H7z"/>'),
    refresh: sv('<path d="M19 12a7 7 0 1 1-2.1-5M19 4.5v4h-4"/>'),
    moon: sv('<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/><path d="M17 3.5v3M15.5 5h3"/>'),
    // 加号面板
    photo: sv('<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 16l-5-5-8 8"/>'),
    redpack: sv('<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M5 8.5c2.5 2 4.5 3 7 3s4.5-1 7-3"/><circle cx="12" cy="11.5" r="1.8"/>'),
    transfer: sv('<circle cx="12" cy="12" r="8.5"/><path d="M8 10h8l-2.5-2.5M16 14H8l2.5 2.5"/>'),
    location: sv('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
    calendar: sv('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3v4M15.5 3v4M12 13v4M10 15h4"/>'),
    theater: sv('<path d="M4 5h16v6a8 8 0 0 1-16 0z"/><path d="M8.5 10h.01M15.5 10h.01" stroke-width="2.6"/><path d="M9 14c1.8 1.3 4.2 1.3 6 0"/>'),
    bowl: sv('<path d="M4 11h16a8 8 0 0 1-16 0zM8 20h8M9 7c0-1 1-1.5 1-2.5M13 7c0-1 1-1.5 1-2.5"/>'),
    shot: sv('<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="12" cy="12" r="3"/>'),
    rec: sv('<rect x="3.5" y="6" width="12.5" height="12" rx="3"/><path d="M16 10.5l4.5-2.5v8L16 13.5"/>'),
    font: sv('<path d="M4 19l5-13 5 13M6 14.5h6M15 19l3-8 3 8M16 16.5h4"/>'),
    avatarShow: sv('<circle cx="12" cy="9" r="3.5"/><path d="M5 19.5c1-3.5 3.8-5.3 7-5.3s6 1.8 7 5.3"/>'),
    // 我的
    idcard: sv('<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.7 1.8-2.5 3.2-2.5s2.6.8 3.2 2.5M14.5 10h3.5M14.5 13.5h3.5"/>'),
    bg: sv('<rect x="5" y="4" width="14" height="14" rx="4" transform="rotate(-8 12 11)"/><path d="M8.5 20.5h9a3 3 0 0 0 3-3v-8"/><circle cx="10" cy="9" r="1.6"/>'),
    feedback: sv('<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5v8a2.5 2.5 0 0 1-2.5 2.5H13l-3 3.5V16H7.5A2.5 2.5 0 0 1 5 13.5z"/><path d="M10.5 8a1.6 1.6 0 1 1 2.3 1.4c-.5.3-.8.7-.8 1.3M12 12.8h.01"/>'),
    verify: sv('<circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.2l2.5 2.5 4.9-5"/>'),
    teen: sv('<path d="M12 3.5l7 2.8v5.2c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6.3z"/><circle cx="12" cy="10.5" r="1.9"/><circle cx="12" cy="15" r="1.9"/>'),
    sos: sv('<path d="M12 3.5l7.5 4.3v8.4L12 20.5l-7.5-4.3V7.8z"/><circle cx="12" cy="10" r="2.3"/><path d="M8.3 16c.8-1.6 2.1-2.4 3.7-2.4s2.9.8 3.7 2.4"/>'),
    more: sv('<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" stroke-width="2.6"/>'),
    // 陪伴
    book: sv('<path d="M12 6.5C10 5 7.5 4.5 4.5 5v13c3-.5 5.5 0 7.5 1.5 2-1.5 4.5-2 7.5-1.5V5c-3-.5-5.5 0-7.5 1.5zM12 6.5v13M7 9h2.5M7 12h2.5"/>'),
    mouse: sv('<rect x="6.5" y="3.5" width="11" height="17" rx="5.5"/><path d="M12 7v3"/>'),
    shoe: sv('<path d="M4 15.5c0-3 1-6.5 2.5-8.5l3 2 2 3.5c1.5 1.3 4 1.5 6.5 2.3 1.4.5 2 1.3 2 2.7v1H8.5"/><path d="M4 15.5l1 3h3.5M9.5 11l2-1M10.8 13l2-1"/>'),
    bulb: sv('<path d="M8.5 15.5a6.5 6.5 0 1 1 7 0V17h-7z"/><path d="M9.5 20h5"/>'),
    pencil: sv('<path d="M5 19l1-4.5L15.5 5 19 8.5 9.5 18z"/><path d="M13.5 7l3.5 3.5"/>'),
    trash: sv('<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>'),
    download: sv('<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>'),
    wand: sv('<path d="M4 20L15 9M13 7l4 4"/><path d="M18 3v3M16.5 4.5h3M20 9.5v2M19 10.5h2M10 3.5v2M9 4.5h2"/>'),
    wallet: sv('<path d="M5 7.5h12.5a2.5 2.5 0 0 1 2.5 2.5v7.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5V7a2.5 2.5 0 0 1 2.5-2.5H16v3"/><path d="M20 11.5h-3.5a1.75 1.75 0 0 0 0 3.5H20"/>'),
    upload: sv('<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19.5h14"/>'),
};
// 底部栏（实心）
const TABI = {
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.6c5.2 0 9.2 3.2 9.2 7.3s-4 7.3-9.2 7.3c-.9 0-1.8-.1-2.6-.3l-4.2 2.3c-.6.3-1.2-.2-1-.8l.9-3C3.6 15 2.8 13 2.8 10.9c0-4.1 4-7.3 9.2-7.3z"/></svg>',
    people: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.8" r="4.3" fill="currentColor"/><path fill="currentColor" d="M3.5 19.2c0-3.3 3.8-5.4 8.5-5.4s8.5 2.1 8.5 5.4c0 .8-.6 1.3-1.4 1.3H4.9c-.8 0-1.4-.5-1.4-1.3z"/></svg>',
    discover: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.3" fill="currentColor"/><path fill="#f7f7f7" d="M15.6 8.4c.4-.4.1-1.1-.5-.9l-5 1.7c-.3.1-.6.4-.7.7l-1.7 5c-.2.6.5.9.9.5zm-3.6 4.8a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4z"/></svg>',
    me: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.3" fill="currentColor"/><path fill="#f7f7f7" d="M7.6 12.6h8.8c.4 0 .6.3.5.7-.6 1.8-2.5 3.1-4.9 3.1s-4.3-1.3-4.9-3.1c-.1-.4.1-.7.5-.7z"/></svg>',
};
// 原创的小 logo：黄色圆角方块 + 白色对话框
const LOGO = (s = 120) => `<svg class="pp-logo" width="${s}" height="${s}" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="ppLg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff07a"/><stop offset="1" stop-color="#f7d433"/></linearGradient></defs><rect width="120" height="120" rx="34" fill="url(#ppLg)"/><path d="M34 34h52a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10H56l-14 11v-11h-8a10 10 0 0 1-10-10V44a10 10 0 0 1 10-10z" fill="#fff"/><circle cx="50" cy="57" r="4.2" fill="#2b2b2b"/><circle cx="70" cy="57" r="4.2" fill="#2b2b2b"/><path d="M53 66c4 3 10 3 14 0" stroke="#2b2b2b" stroke-width="3.4" fill="none" stroke-linecap="round"/></svg>`;
// 原创小吉祥物：一颗黄色软糖
const MASCOT = `<svg class="pp-mascot" viewBox="0 0 140 120" aria-hidden="true"><defs><radialGradient id="ppMg" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff6b0"/><stop offset=".6" stop-color="#ffe35a"/><stop offset="1" stop-color="#f5c935"/></radialGradient></defs><path d="M30 92c-14-6-18-28-6-46C36 26 62 14 86 20c26 6 42 30 36 56-5 22-28 34-52 30-16-2-28-8-40-14z" fill="url(#ppMg)"/><ellipse cx="62" cy="56" rx="7" ry="8.5" fill="#3a3228"/><ellipse cx="90" cy="56" rx="7" ry="8.5" fill="#3a3228"/><circle cx="64" cy="53" r="2.2" fill="#fff"/><circle cx="92" cy="53" r="2.2" fill="#fff"/><path d="M68 72c5 5 13 5 18 0" stroke="#3a3228" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="52" cy="70" r="5" fill="#ffb27a" fill-opacity=".7"/><circle cx="102" cy="70" r="5" fill="#ffb27a" fill-opacity=".7"/></svg>`;

/* ---------------- 头像 ---------------- */
function avatarHTML(p, cls = '') {
    p = p || {};
    const name = p.name || '?';
    if (p.group) return groupAvatar(p, cls);
    const src = p.owner ? ownerAvatar() : p.isUser ? (curUser().avatar || '') : (p.avatar || '');
    if (src) return `<span class="pp-av ${cls}"><img src="${esc(src)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('pp-av-txt');this.parentNode.style.background='${colorOf(name)}';this.parentNode.textContent='${esc(initialOf(name))}'"></span>`;
    return `<span class="pp-av pp-av-txt ${cls}" style="background:${colorOf(name)}">${esc(initialOf(name))}</span>`;
}
function groupAvatar(g, cls) {
    const ms = (g.members || []).slice(0, 4);
    return `<span class="pp-av pp-av-grid pp-n${ms.length} ${cls}">${ms.map(n => { const p = personByName(n); const src = p && (p.owner ? ownerAvatar() : p.isUser ? curUser().avatar : p.avatar); return src ? `<i><img src="${esc(src)}" alt=""></i>` : `<i style="background:${colorOf(n)}">${esc(initialOf(n))}</i>`; }).join('')}</span>`;
}
function personForName(n) { return personByName(n) || { name: n }; }

/* ---------------- 外壳 / 路由 ---------------- */
let root = null, screen = null, stackEl = null;
const stack = [];
let curTab = 'chat';
function mount() {
    if (root) return root;
    root = el(`<div id="pp-root" class="pp-hidden" role="dialog" aria-label="捡手机">
  <div class="pp-backdrop"></div>
  <div class="pp-phone">
    <div class="pp-status"><span class="pp-clock"></span><span class="pp-sicons"><i class="pp-sig"></i><i class="pp-wifi"></i><i class="pp-batt"></i></span></div>
    <div class="pp-screen">
      <div class="pp-tabsview"></div>
      <div class="pp-stack"></div>
      <div class="pp-layer"></div>
    </div>
    <div class="pp-homebar" title="返回 / 收成小窗"><i></i></div>
  </div>
  <div class="pp-minibar"><span class="pp-mb-grip"><i></i><i></i><i></i></span></div>
  <button type="button" class="pp-xbtn pp-tomini" title="小窗">▣</button>
  <div class="pp-mini-rs" title="拖动调整大小"></div>
  <button type="button" class="pp-xbtn pp-xclose" title="关闭">${I.close}</button>
</div>`);
    document.body.appendChild(root);
    screen = root.querySelector('.pp-screen');
    stackEl = root.querySelector('.pp-stack');
    // 底部横条：有二级页就返回，否则收成小窗（不再直接关闭）；点遮罩不关闭
    root.querySelector('.pp-homebar').addEventListener('click', () => { if (stack.length) pop(); else setMini(true); });
    root.querySelector('.pp-xclose').addEventListener('click', close);
    root.querySelector('.pp-tomini').addEventListener('click', () => setMini(true));
    root.querySelectorAll('.pp-minibar button').forEach(b => b.addEventListener('click', () => {
        const m = b.dataset.m, s = S();
        if (m === 'x') close(); else if (m === 'full') setMini(false);
    }));
    bindDrag(root.querySelector('.pp-mb-grip'));
    bindDrag(root.querySelector('.pp-status'));
    bindResize(root.querySelector('.pp-mini-rs'));
    bindPinch(root.querySelector('.pp-phone'));
    bindMiniHold();
    root.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); if (stack.length) pop(); else close(); } });
    // 拦截点击，避免冒泡到酒馆（例如关闭抽屉的全局监听）
    // 触摸/点击只在手机里处理，不冒泡到酒馆（防止误触重新生成 / 侧边栏滑动等）；pointermove / pointerup 要给拖动用，不拦
    ['click', 'dblclick', 'contextmenu', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'keydown', 'wheel'].forEach(t => root.addEventListener(t, e => e.stopPropagation(), t.indexOf('touch') === 0 || t === 'wheel' ? { passive: true } : false));
    bindTapFallback();
    try { mountShade(); } catch (e) { /* ignore */ }
    try { bindDarkGesture(); applyLook(); } catch (e) { /* ignore */ }
    const tick = () => { const c = root.querySelector('.pp-clock'); if (c) c.textContent = nowHM(); try { if (D && !root.classList.contains('pp-hidden') && moTick()) stack.forEach(e => { if (e.el._moDraw) e.el._moDraw(true); }); } catch (e) { /* ignore */ } };   // 1.4.3 到点的朋友圈互动进通知栏（不调用 API）
    tick(); setInterval(tick, 20000);
    window.addEventListener('resize', fit); window.addEventListener('orientationchange', () => setTimeout(fit, 300));
    return root;
}
// 部分 WebView 会丢掉 touchend 之后的 click：手指没动、400ms 内没收到 click 就补一次（收到了就不补，不会触发两次）
function bindTapFallback() {
    let tap = null;
    root.addEventListener('touchstart', e => { const t = e.touches[0]; tap = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, el: e.target, t: Date.now() } : null; }, { passive: true, capture: true });
    root.addEventListener('touchmove', e => { const t = e.touches[0]; if (tap && t && Math.abs(t.clientX - tap.x) + Math.abs(t.clientY - tap.y) > 10) tap = null; }, { passive: true, capture: true });
    root.addEventListener('touchcancel', () => { tap = null; }, { passive: true, capture: true });
    root.addEventListener('touchend', () => {
        const tg = tap && Date.now() - tap.t < 450 && tap.el; const tp = tap; tap = null; if (!tg || !tg.closest) return;   // 长按不补发
        const b = tg.closest('button, [role="button"], .pp-tab, .pp-ci, .pp-pi'); if (!b || !root.contains(b) || b.disabled) return;
        let got = false; const on = () => { got = true; };
        root.addEventListener('click', on, true);
        setTimeout(() => { root.removeEventListener('click', on, true); if (!got && document.body.contains(b) && !root.classList.contains('pp-hidden')) { tapSent = { t: Date.now(), x: tp.x, y: tp.y }; try { b.click(); } catch (e) { /* ignore */ } } }, 400);
    }, { passive: true, capture: true });
    // 1.5.6 手机忙时原生点击会晚于 400ms 才到：补发过一次后，迟到的真点击要吞掉，否则同一下点击执行两次（页面推两遍/落到新页面上又点开一页 → 连续闪几秒）
    root.addEventListener('click', e => { if (e.isTrusted && tapSent && Date.now() - tapSent.t < 1500 && Math.abs(e.clientX - tapSent.x) + Math.abs(e.clientY - tapSent.y) < 30) { tapSent = null; e.stopPropagation(); e.preventDefault(); } }, true);
}
let tapSent = null;
function setVH() { try { document.documentElement.style.setProperty('--pp-vh', (window.innerHeight * 0.01) + 'px'); } catch (e) { /* ignore */ } }
function relogin() { D = null; DKEY = ''; toast('正在切换账号…'); open(); }
function setDark(on) { const s = S(); s.dark = !!on; saveSettings(); if (root) root.classList.toggle('pp-dark', s.dark); toast(s.dark ? '已切换到夜间模式' : '已切换到日间模式'); }
function setMini(on) { const s = S(); s.mini = !!on; saveSettings(); fit(); if (!on && root) { root.focus({ preventScroll: true }); armBack(); } }
function bindDrag(h) {
    if (!h) return;
    h.addEventListener('pointerdown', e => {
        if (!root.classList.contains('pp-mini') || e.target.closest('button')) return;
        e.preventDefault(); const s = S(); const sx = e.clientX, sy = e.clientY, ox = s.miniPos.x, oy = s.miniPos.y;
        let moved = false;
        const mv = ev => { if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 6) moved = true; s.miniPos = { x: ox + ev.clientX - sx, y: oy + ev.clientY - sy }; fit(); };
        const up = ev => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); saveSettings(); if (!moved && ev.type === 'pointerup' && h.classList.contains('pp-mb-grip') && !root.classList.contains('pp-hidden')) setMini(false); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
}
// 小窗长按（约0.6秒不动）直接关闭，魔棒可再打开
function bindMiniHold() {
    let t = 0, sx = 0, sy = 0, fired = false;
    const cancel = () => { clearTimeout(t); t = 0; };
    root.addEventListener('pointerdown', e => {
        if (!root.classList.contains('pp-mini') || e.target.closest('.pp-mini-rs')) return;
        fired = false; sx = e.clientX; sy = e.clientY; cancel();
        t = setTimeout(() => { t = 0; if (!root.classList.contains('pp-mini')) return; fired = true; try { navigator.vibrate && navigator.vibrate(20); } catch (er) { /* ignore */ } close(); try { window.toastr && window.toastr.info('小窗已关闭，点魔棒可重新打开'); } catch (er) { /* ignore */ } }, 600);
    }, true);
    root.addEventListener('pointermove', e => { if (t && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 8) cancel(); }, true);
    ['pointerup', 'pointercancel'].forEach(k => root.addEventListener(k, cancel, true));
    ['click', 'contextmenu'].forEach(k => root.addEventListener(k, e => { if (fired) { e.preventDefault(); e.stopPropagation(); if (k === 'click') fired = false; } }, true));
}
function bindResize(h) {
    if (!h) return;
    h.addEventListener('pointerdown', e => {
        if (!root.classList.contains('pp-mini')) return;
        e.preventDefault(); e.stopPropagation(); const s = S(); const sx = e.clientX, sy = e.clientY, ow = s.miniW, oh = s.miniH;
        const mv = ev => { s.miniW = ow + ev.clientX - sx; s.miniH = oh + ev.clientY - sy; fit(); };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); saveSettings(); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
}
function bindPinch(el) {
    if (!el) return; const pts = new Map(); let d0 = 0, w0 = 0, h0 = 0;
    const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    el.addEventListener('pointerdown', e => { if (!root.classList.contains('pp-mini')) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) { const s = S(); d0 = dist(); w0 = s.miniW; h0 = s.miniH; } });
    el.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2 && d0 > 10) { e.preventDefault(); const k = dist() / d0, s = S(); s.miniW = w0 * k; s.miniH = h0 * k; fit(); } });
    const end = e => { if (pts.delete(e.pointerId) && pts.size < 2 && d0) { d0 = 0; saveSettings(); } };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    // 1.3.9：不能阻塞滚动的 touchmove 只在小窗模式下挂上（全屏时一直挂着会让所有页面滑动都要等 JS，卡顿）
    const tm = e => { if (root.classList.contains('pp-mini') && e.touches.length > 1) e.preventDefault(); };
    let on = false;
    pinchSync = () => { const m = root.classList.contains('pp-mini'); if (m === on) return; on = m; if (m) el.addEventListener('touchmove', tm, { passive: false }); else el.removeEventListener('touchmove', tm, { passive: false }); };
    pinchSync();
}
let pinchSync = () => {};
function fit() {
    if (!root) return;
    setVH(); try { document.documentElement.classList.toggle('pp-open-full', !root.classList.contains('pp-hidden') && !S().mini); } catch (e) { /* ignore */ }
    const w = window.innerWidth, h = window.innerHeight;
    const s = S(); const ph = root.querySelector('.pp-phone'); const bar = root.querySelector('.pp-minibar');
    root.classList.toggle('pp-mini', !!s.mini); root.classList.toggle('pp-dark', !!s.dark); try { mhApply(); } catch (e) { /* ignore */ }
    try { pinchSync(); } catch (e) { /* ignore */ }
    if (s.mini) {
        root.classList.add('pp-framed');
        const pw = Math.round(Math.max(180, Math.min(w - 8, s.miniW))), phh = Math.round(Math.max(240, Math.min(h - 40, s.miniH))); s.miniW = pw; s.miniH = phh;
        let x = s.miniPos.x, y = s.miniPos.y;
        if (x < 0 && y < 0) { x = w - pw - 12; y = 60; }
        x = Math.max(4 - pw * 0.7, Math.min(w - pw * 0.3, x)); y = Math.max(0, Math.min(h - 40, y));
        s.miniPos = { x, y };
        bar.style.cssText = `left:${x + pw / 2 - 30}px;top:${y + 4}px;width:60px`;
        ph.style.left = x + 'px'; ph.style.top = (y + 30) + 'px'; const z = Math.max(0.62, Math.min(1, pw / 360)); ph.style.width = (pw / z) + 'px'; ph.style.height = (phh / z) + 'px'; ph.style.transform = `scale(${z})`; ph.style.borderRadius = (22 / z) + 'px';
        const rs = root.querySelector('.pp-mini-rs'); if (rs) rs.style.cssText = `left:${x + pw - 26}px;top:${y + 30 + phh - 26}px`;
        return;
    }
    ph.style.left = ''; ph.style.top = ''; ph.style.width = ''; ph.style.height = ''; ph.style.borderRadius = '';
    const framed = w > 560;
    root.classList.toggle('pp-framed', framed);
    if (framed) { const sc = Math.min(1, (h - 40) / 844, (w - 40) / 390); ph.style.transform = `translate(-50%,-50%) scale(${sc})`; }
    else ph.style.transform = '';
}
async function open(opt) {
    const fresh = !root || root.classList.contains('pp-hidden');
    mount(); fit();
    root.classList.remove('pp-hidden'); fit();
    root.setAttribute('tabindex', '-1'); if (!S().mini) { root.focus({ preventScroll: true }); armBack(); }
    dropStack();
    stackEl.innerHTML = '';
    try { shadeApply(); } catch (er) { /* ignore */ }
    const lockP = opt && opt.lock === true && fresh && S().lock ? lockScreen() : null;
    const ch = curChar();
    await loadData();
    try { syncSoon('open'); moTick(); moSchedule(); } catch (e) { /* ignore */ }   // 1.4.3 打开手机时补上没同步的酒馆剧情
    try { await wiPreload(); } catch (e) { /* ignore */ }
    try { await stWarm(); } catch (e) { /* ignore */ }
    natBoot();   // 第一次打开：识别机主是不是外国人（双语翻译）
    if (lockP) await lockP;
    if (!ch) { showTabs(); renderNoChar(); return; }
    if (S().splash) await splash();
    showTabs();
    switchTab('chat');
    try { acctRemember(); shadeDot(); } catch (e) { /* ignore */ }
    setTimeout(() => { try { bdayCheck(); } catch (e) { console.warn('[捡手机] 生日提醒', e); } }, 2600);
    setTimeout(showChangelog, 200);
}
function close() { if (root) root.classList.add('pp-hidden'); try { document.documentElement.classList.remove('pp-open-full'); } catch (e) { /* ignore */ } closeLayer(); if (histArmed) { histArmed = false; try { history.back(); } catch (e) { /* ignore */ } } }
// 全屏时按手机的「返回」：先关弹层 / 返回上一页；已在首页就退出全屏，收成小窗
let histArmed = false;
function armBack() { if (histArmed) return; try { history.pushState({ ppPhone: 1 }, ''); histArmed = true; } catch (e) { /* ignore */ } }
window.addEventListener('popstate', () => {
    if (!histArmed) return; histArmed = false;
    if (!root || root.classList.contains('pp-hidden') || S().mini) return;
    const l = layer(); if (l && l.firstElementChild) { closeLayer(); armBack(); return; }
    const sh = root.querySelector('.pp-shade'); if (sh) { sh.classList.remove('pp-in'); setTimeout(() => sh.remove(), 280); armBack(); return; }
    if (stack.length) { pop(); armBack(); return; }
    setMini(true);
});
// 锁屏：大号时间日期 + 滑块；拖动滑块或在屏幕上上滑解锁
function lockScreen() {
    if (screen.querySelector('.pp-lock')) return null;
    return new Promise(res => {
        const d = zParts();
        const lk = el(`<div class="pp-lock"><div class="pp-lk-top"><div class="pp-lk-t">${nowHM()}</div><div class="pp-lk-d">${d.mo}月${d.d}日 星期${'日一二三四五六'[d.wd]}</div></div><div class="pp-lk-up">${I.back}</div><div class="pp-lk-sl"><span class="pp-lk-tx">滑动解锁</span><i class="pp-lk-k">${I.chevR}</i></div></div>`);
        screen.appendChild(lk);
        const tk = setInterval(() => { const t = lk.querySelector('.pp-lk-t'); if (!lk.isConnected) return clearInterval(tk); t.textContent = nowHM(); }, 10000);
        let gone = false;
        const unlock = () => { if (gone) return; gone = true; clearInterval(tk); lk.classList.add('pp-out'); setTimeout(() => lk.remove(), 360); res(); };
        const sl = lk.querySelector('.pp-lk-sl'), kn = lk.querySelector('.pp-lk-k'), tx = lk.querySelector('.pp-lk-tx');
        kn.addEventListener('pointerdown', e => {
            e.preventDefault(); e.stopPropagation(); const sx = e.clientX; const z = sl.getBoundingClientRect().width / sl.offsetWidth || 1; const max = sl.clientWidth - kn.offsetWidth - 8; let dx = 0;
            kn.style.transition = 'none'; try { kn.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
            const mv = ev => { dx = clamp((ev.clientX - sx) / z, 0, max); kn.style.transform = `translateX(${dx}px)`; tx.style.opacity = String(1 - dx / max); };
            const up = () => { kn.removeEventListener('pointermove', mv); kn.removeEventListener('pointerup', up); kn.removeEventListener('pointercancel', up); kn.style.transition = ''; if (dx > max * 0.75) { kn.style.transform = `translateX(${max}px)`; unlock(); } else { kn.style.transform = ''; tx.style.opacity = ''; } };
            kn.addEventListener('pointermove', mv); kn.addEventListener('pointerup', up); kn.addEventListener('pointercancel', up);
        });
        lk.addEventListener('pointerdown', e => {
            if (e.target.closest('.pp-lk-k')) return;
            const sy = e.clientY; let dy = 0; lk.style.transition = 'none'; try { lk.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
            const mv = ev => { dy = Math.min(0, ev.clientY - sy); lk.style.transform = `translateY(${dy}px)`; };
            const up = () => { lk.removeEventListener('pointermove', mv); lk.removeEventListener('pointerup', up); lk.removeEventListener('pointercancel', up); lk.style.transition = ''; if (dy < -90) unlock(); else lk.style.transform = ''; };
            lk.addEventListener('pointermove', mv); lk.addEventListener('pointerup', up); lk.addEventListener('pointercancel', up);
        });
    });
}
function splash() {
    return new Promise(res => {
        const sp = el(`<div class="pp-splash"><div class="pp-splash-logo">${LOGO(120)}</div><div class="pp-splash-txt">talkmaker</div></div>`);
        screen.appendChild(sp);
        setTimeout(() => { sp.classList.add('pp-out'); setTimeout(() => { sp.remove(); }, 300); res(); }, 1300);
    });
}
function renderNoChar() {
    const v = root.querySelector('.pp-tabsview');
    v.innerHTML = `<div class="pp-page pp-white"><div class="pp-empty pp-empty-full">${LOGO(72)}<b>还没有捡到手机</b><span>先在酒馆里打开一个角色的聊天，再来捡 TA 的手机。</span></div></div>`;
}

const TABS = [['chat', '聊天'], ['people', '人物'], ['discover', '发现'], ['me', '我的']];
function showTabs() {
    const v = root.querySelector('.pp-tabsview');
    v.innerHTML = `<div class="pp-tabpage"></div><nav class="pp-tabbar">${TABS.map(([k, n]) => `<button type="button" class="pp-tab" data-tab="${k}">${TABI[k]}<span>${n}</span></button>`).join('')}</nav>`;
    v.querySelectorAll('.pp-tab').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
}
function switchTab(k) {
    curTab = k;
    const v = root.querySelector('.pp-tabsview');
    v.querySelectorAll('.pp-tab').forEach(b => b.classList.toggle('pp-on', b.dataset.tab === k));
    const page = v.querySelector('.pp-tabpage');
    page.innerHTML = '';
    page.scrollTop = 0;
    ({ chat: tabChat, people: tabPeople, discover: tabDiscover, me: tabMe })[k](page);
}
function refreshTab() { if (root && !root.classList.contains('pp-hidden')) { const page = root.querySelector('.pp-tabpage'); if (page) { const st = page.scrollTop; switchTab(curTab); page.scrollTop = st; } } }

// 推入一个新页面
let lastPush = { k: '', t: 0, e: null };
function push(build, cls = '') {
    // 1.5.6 同一个页面 600ms 内只推一次（连点/重复点击不再叠两层页面来回闪）
    const pk = String(build) + '|' + cls, now = Date.now();
    // 1.6.3 在刚推出的新页面里点的（如「更多」→「常见问题」，两页用同一个 simplePage）不算重复
    let inNew = false; try { const ev = window.event; inNew = !!(ev && ev.target && ev.target.nodeType && lastPush.e && lastPush.e.el.contains(ev.target)); } catch (e) { /* ignore */ }
    if (!inNew && lastPush.k === pk && now - lastPush.t < 600 && lastPush.e && stack.includes(lastPush.e)) return lastPush.e;
    const pg = el(`<div class="pp-page pp-push ${cls}"></div>`);
    stackEl.appendChild(pg);
    const entry = { el: pg, onPop: null };
    stack.push(entry);
    build(pg, entry);
    requestAnimationFrame(() => pg.classList.add('pp-in'));
    lastPush = { k: pk, t: now, e: entry };
    return entry;
}
// 1.6.3 一次清空所有页面（重新打开手机 / 切换账号）：也执行各页的收尾（保存没点返回的编辑、停掉计时器）
function dropStack() { stack.splice(0).reverse().forEach(e => { if (e.onPop) try { e.onPop(); } catch (er) { /* ignore */ } e.el.remove(); }); }
function pop() {
    const e = stack.pop(); if (!e) return;
    if (e.onPop) try { e.onPop(); } catch (er) { /* ignore */ }
    e.el.classList.remove('pp-in');
    setTimeout(() => e.el.remove(), 260);
}
function header(title, opt = {}) {
    return `<header class="pp-hd ${opt.cls || ''}"><button type="button" class="pp-ib pp-back" aria-label="返回">${I.back}</button><div class="pp-hd-t">${title}</div><div class="pp-hd-r">${opt.right || ''}</div></header>`;
}
function bindBack(pg) { pg.querySelectorAll('.pp-back').forEach(b => b.addEventListener('click', pop)); }

/* ---------------- 浮层：动作面板 / 弹窗 / 提示 ---------------- */
function layer() { return root.querySelector('.pp-layer'); }
function closeLayer() { const l = root && layer(); if (!l) return; const k = l.firstElementChild; if (!k) return; k.classList.remove('pp-in'); setTimeout(() => { k.remove(); }, 220); }
function actionSheet(items, opt = {}) {
    const l = layer();
    const ov = el(`<div class="pp-ov"><div class="pp-sheet ${opt.noCancel ? 'pp-sheet-tall' : ''}">${items.map((it, i) => `<button type="button" class="pp-sheet-i ${it.danger ? 'pp-red' : ''}" data-i="${i}">${esc(it.label)}</button>`).join('')}${opt.noCancel ? '' : '<div class="pp-sheet-gap"></div><button type="button" class="pp-sheet-i pp-cancel">取消</button>'}</div></div>`);
    l.innerHTML = ''; l.appendChild(ov);
    const t0 = Date.now();   // 长按打开时，松手那一下的 click 不算（不会立刻点到选项或关掉）
    ov.addEventListener('click', e => {
        if (Date.now() - t0 < 350) return;
        const b = e.target.closest('.pp-sheet-i');
        if (e.target === ov || (b && b.classList.contains('pp-cancel'))) return closeLayer();
        if (b) { closeLayer(); const it = items[+b.dataset.i]; setTimeout(() => it.fn && it.fn(), 120); }
    });
    requestAnimationFrame(() => ov.classList.add('pp-in'));
}
function shareSheet(title, text) {
    const l = layer();
    const ov = el(`<div class="pp-ov"><div class="pp-share"><div class="pp-share-hd"><b>${esc(title)}</b><button type="button" class="pp-share-x">${I.close}</button></div><div class="pp-share-card"><div class="pp-share-txt">${esc(text)}</div><button type="button" class="pp-share-cp">${I.copy}</button></div></div></div>`);
    l.innerHTML = ''; l.appendChild(ov);
    ov.addEventListener('click', e => {
        if (e.target === ov || e.target.closest('.pp-share-x')) return closeLayer();
        if (e.target.closest('.pp-share-cp')) copyText(text);
    });
    requestAnimationFrame(() => ov.classList.add('pp-in'));
}
function dialog(opt) {
    // opt: {title, text, fields:[{k,label,ph,val,type}], ok, cancel}
    return new Promise(res => {
        const l = layer();
        const ov = el(`<div class="pp-ov pp-ov-c"><div class="pp-dlg"><b class="pp-dlg-t">${esc(opt.title || '')}</b>${opt.text ? `<div class="pp-dlg-x">${opt.html ? opt.text : esc(opt.text)}</div>` : ''}${(opt.fields || []).map(f => (f.label ? `<span class="pp-dlg-l">${esc(f.label)}</span>` : '') + (f.type === 'textarea' ? `<textarea class="pp-in" data-k="${f.k}" placeholder="${esc(f.ph || '')}">${esc(f.val || '')}</textarea>` : `<input class="pp-in" data-k="${f.k}" placeholder="${esc(f.ph || '')}" value="${esc(f.val || '')}">`)).join('')}<div class="pp-dlg-b">${opt.cancel === false ? '' : `<button type="button" class="pp-dlg-no">${esc(opt.cancel || '取消')}</button>`}${opt.alt ? `<button type="button" class="pp-dlg-alt">${esc(opt.alt)}</button>` : ''}<button type="button" class="pp-dlg-ok">${esc(opt.ok || '确定')}</button></div></div></div>`);
        l.innerHTML = ''; l.appendChild(ov);
        const done = v => { closeLayer(); res(v); };
        ov.querySelector('.pp-dlg-ok').addEventListener('click', () => { const o = {}; ov.querySelectorAll('.pp-in').forEach(i => { o[i.dataset.k] = i.value.trim(); }); done(o); });
        const no = ov.querySelector('.pp-dlg-no'); if (no) no.addEventListener('click', () => done(null));
        const alt = ov.querySelector('.pp-dlg-alt'); if (alt) alt.addEventListener('click', () => { const o = { __alt: true }; ov.querySelectorAll('.pp-in').forEach(i => { o[i.dataset.k] = i.value.trim(); }); done(o); });
        ov.addEventListener('click', e => { if (e.target === ov) done(null); });
        requestAnimationFrame(() => { ov.classList.add('pp-in'); const f = ov.querySelector('.pp-in'); if (f) f.focus(); });
    });
}
function toast(msg, logo) {
    if (!root) return;
    const t = el(`<div class="pp-toast">${logo ? LOGO(22) : ''}<span>${esc(msg)}</span></div>`);
    root.querySelector('.pp-screen').appendChild(t);
    requestAnimationFrame(() => t.classList.add('pp-in'));
    setTimeout(() => t.classList.remove('pp-in'), 1800);
    setTimeout(() => t.remove(), 2100);
}
async function copyText(t) {
    // http（非安全上下文，如局域网 IP 打开 Termux 酒馆）没有 navigator.clipboard，退回 execCommand
    try { if (!window.isSecureContext || !navigator.clipboard) throw new Error('no clipboard'); await navigator.clipboard.writeText(t); toast('已复制'); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; document.body.appendChild(ta); ta.setSelectionRange(0, t.length); ta.select(); try { document.execCommand('copy'); toast('已复制'); } catch (e2) { toast('复制失败'); } ta.remove(); }
}
function skeleton(kind, n = 6) {
    if (kind === 'list') return `<div class="pp-skel">${Array.from({ length: Math.min(n, 4) }, () => '<div class="pp-sk-row"><i class="pp-sk-av"></i><div><i class="pp-sk-l1"></i><i class="pp-sk-l2"></i></div></div>').join('')}<div class="pp-sk-tip">正在根据角色卡生成联系人…</div></div>`;
    if (kind === 'chat') return `<div class="pp-skel pp-skel-chat">${Array.from({ length: n }, (_, i) => `<div class="pp-sk-b ${i % 3 === 2 ? 'pp-r' : ''}"><i style="width:${90 + (i * 37) % 120}px"></i></div>`).join('')}<div class="pp-sk-tip">正在翻看聊天记录…</div></div>`;
    return `<div class="pp-skel pp-skel-text">${Array.from({ length: n }, (_, i) => `<i style="width:${60 + (i * 23) % 40}%"></i>`).join('')}</div>`;
}
function errBox(msg, retry) {
    const b = el(`<div class="pp-err"><span>${esc(msg || '生成失败')}</span><button type="button" class="pp-pill">重试</button></div>`);
    b.querySelector('button').addEventListener('click', retry);
    return b;
}
// 通用“懒生成”：有数据就画，没有就骨架 + 生成
async function lazy(box, has, gen, draw, kind) {
    if (has()) { draw(); return; }
    box.innerHTML = skeleton(kind || 'list');
    // 显示已等待秒数，避免看起来像卡死
    const tip = box.querySelector('.pp-sk-tip'); const base = tip ? tip.textContent.replace(/…$/, '') : '';
    const t0 = Date.now(); const tick = tip ? setInterval(() => { if (!tip.isConnected) return clearInterval(tick); tip.textContent = base + '… ' + Math.floor((Date.now() - t0) / 1000) + ' 秒'; }, 1000) : 0;
    try { await gen(); if (box.isConnected) { if (has()) draw(); else { box.innerHTML = ''; box.appendChild(errBox('没有生成出内容', () => lazy(box, has, gen, draw, kind))); } } }
    catch (e) { console.warn('[捡手机]', e); if (box.isConnected) { box.innerHTML = ''; box.appendChild(errBox(e.message, () => lazy(box, has, gen, draw, kind))); } }
    finally { if (tick) clearInterval(tick); }
}

/* ---------------- 更新说明（每个版本一次）+ 更新记录页 ---------------- */
// 弹窗只列这次更新；「查看全部更新记录」关掉弹窗、打开单独的「更新记录」页
function clCur() { return CHANGELOG.find(x => x.v === VERSION) || CHANGELOG[0] || { v: VERSION, items: [] }; }
function clList(it) { return `<ul class="pp-cl">${it.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; }
function changelogHTML() {
    const cur = clCur();
    return `<div class="pp-cl-v">v${esc(cur.v)}${cur.d ? `<small>${esc(cur.d)}</small>` : ''}</div>${clList(cur.items)}`
        + (CHANGELOG.length > 1 ? `<button type="button" class="pp-cl-more"><span>查看全部更新记录</span><i class="pp-cl-chev">${I.chevR}</i></button>` : '');
}
function showChangelog() {
    const s = S(); if (s.seenVersion === VERSION) return;
    const p = dialog({ title: '此次更新了什么', html: true, text: changelogHTML(), ok: '知道了', cancel: false });
    const mark = () => { s.seenVersion = VERSION; saveSettings(); };
    const more = root && layer() && layer().querySelector('.pp-dlg-x .pp-cl-more');
    if (more) more.addEventListener('click', () => { mark(); closeLayer(); openChangelog(); });
    return p.then(mark);
}
// 单独的「更新记录」页：最新版本在最上面，以前的版本是可折叠的卡片
function openChangelog() {
    const cur = clCur(); const past = CHANGELOG.filter(x => x !== cur);
    push(pg => {
        pg.classList.add('pp-gray', 'pp-clpage');
        pg.innerHTML = `${header('更新记录')}<div class="pp-scroll pp-clp">
<div class="pp-clp-cur"><div class="pp-clp-ch"><b>v${esc(cur.v)}</b><span class="pp-clp-tag">当前版本</span>${cur.d ? `<small>${esc(cur.d)}</small>` : ''}</div>${clList(cur.items)}</div>
${past.length ? `<div class="pp-clp-h">以前的版本</div>${past.map(x => `<div class="pp-clp-ver"><button type="button" class="pp-clp-vh" aria-expanded="false"><b>v${esc(x.v)}</b>${x.d ? `<small>${esc(x.d)}</small>` : ''}<em>${x.items.length} 项</em><i class="pp-cl-chev">${I.chevR}</i></button><div class="pp-clp-vb pp-hide">${clList(x.items)}</div></div>`).join('')}` : ''}
<p class="pp-note">捡手机 v${esc(VERSION)}</p></div>`;
        bindBack(pg);
        pg.querySelectorAll('.pp-clp-vh').forEach(b => b.addEventListener('click', () => {
            const open = b.nextElementSibling.classList.toggle('pp-hide') === false;
            b.classList.toggle('pp-open', open); b.setAttribute('aria-expanded', open);
        }));
    });
}

/* ===== 30_chat.js ===== */
/* ---------------- 聊天 tab ---------------- */
let recFold = false;
function tabChat(page) {
    page.innerHTML = `<div class="pp-tophd"><h1>聊天</h1><div class="pp-tophd-r"><button type="button" class="pp-ib pp-go-people" aria-label="人物">${I.card}</button><button type="button" class="pp-ib pp-chat-plus" aria-label="更多">${I.plus}</button></div></div><div class="pp-chatlist-wrap"></div>`;
    page.querySelector('.pp-go-people').addEventListener('click', () => { if (!D.contacts) return toast('联系人还在生成中'); openMyPeople(); });
    page.querySelector('.pp-chat-plus').addEventListener('click', () => actionSheet([
        { label: '发起群聊', fn: gNewGroupUI },
        { label: '推荐群聊（按人设推荐，一键创建）', fn: openGroupRec },
        { label: '再生成一个群聊', fn: () => once('group', async () => { toast('正在生成群聊…'); try { await genOneGroup(); refreshTab(); } catch (e) { toast(e.message); } }) },
        { label: '重新生成联系人和群聊', fn: regenContacts },
    ]));
    const box = page.querySelector('.pp-chatlist-wrap');
    lazy(box, () => !!D.contacts, () => once('contacts:' + DKEY, genContacts), () => drawChatList(box), 'list');
}
async function regenContacts() {
    const ok = await dialog({ title: '重新生成？', text: '会换一批新的联系人和群聊。已经有聊天记录的人和群会连同聊天记录一起保留，不会删除。', ok: '重新生成' });
    if (!ok) return;
    // 1.4.3 不删聊天记录：聊过的人 / 群原样留下，只换掉没聊过的
    const has = c => !!(c && Array.isArray(c.log) && c.log.some(x => x && x.t === 'msg'));
    const kc = (D.contacts || []).filter(has), kg = (D.groups || []).filter(has);
    const ids = new Set(kc.map(c => c.id)); const w = {}; Object.keys(D.world || {}).forEach(k => { if (ids.has(k) || k === 'owner') w[k] = D.world[k]; });
    D.keepChats = { c: kc, g: kg };
    D.contacts = null; D.groups = null; D.world = w; saveData();
    switchTab('chat');
}
function drawChatList(box) {
    const cs = D.contacts || [], gs = D.groups || [];
    const rec = [...cs, ...(D.extra || [])].slice(0, 12);
    const items = [];
    // 群聊和私聊交错：按生成时的顺序，群聊插在第 2、4 位附近
    const rest = cs.slice(); gs.forEach((g, i) => rest.splice(Math.min(rest.length, 1 + i * 2), 0, g));
    // 有未读（主动打招呼）的排到最前面
    rest.filter(x => x.unread).concat(rest.filter(x => !x.unread)).forEach(x => items.push(x));
    box.innerHTML = `<section class="pp-rec ${recFold ? 'pp-fold' : ''}"><div class="pp-rec-hd"><span>推荐人物</span><button type="button" class="pp-ib pp-rec-t">${recFold ? I.expand : I.collapse}</button></div><div class="pp-rec-row">${rec.map(p => `<button type="button" class="pp-rec-i" data-id="${p.id}">${avatarHTML(p, 'pp-av54')}<span>${esc(p.name)}</span></button>`).join('')}</div></section>
<div class="pp-clist">${items.map(c => `<button type="button" class="pp-ci" data-id="${c.id}" data-g="${c.group ? 1 : ''}"><span class="pp-ci-av">${avatarHTML(c, 'pp-av54')}${c.unread ? (isMuted(c) ? '<em class="pp-badge pp-badge-dot"></em>' : `<em class="pp-badge">${c.unread > 99 ? '99+' : c.unread}</em>`) : ''}</span><div class="pp-ci-m"><div class="pp-ci-t"><b>${esc(dn(c))}${c.group ? '' : lineTagHTML(c)}${c.group ? `<em>(${(c.members || []).length + 1})</em>` : ''}${chatMarks(c)}</b><time>${esc(c.time || '')}</time></div><div class="pp-ci-p">${esc(lastDisp(c))}</div></div></button>`).join('')}</div>`;
    box.querySelector('.pp-rec-t').addEventListener('click', () => { recFold = !recFold; drawChatList(box); });
    box.querySelectorAll('.pp-rec-i').forEach(b => b.addEventListener('click', () => openPerson(b.dataset.id)));
    box.querySelectorAll('.pp-ci').forEach(b => b.addEventListener('click', () => {
        const c = b.dataset.g ? gs.find(x => x.id === b.dataset.id) : (cs.find(x => x.id === b.dataset.id));
        if (c) { const bd = b.querySelector('.pp-badge'); if (bd) bd.remove(); openChat(c); }
    }));
    // 亲密度 100「主动打招呼」：好久没聊的人会主动发消息
    runGreetings(c => {
        stack.forEach(e => { if (e.el._chatId === c.id && e.el._refresh) { c.unread = 0; saveData(); try { e.el._refresh(); } catch (er) { /* ignore */ } } });
        if (box.isConnected && !stack.length) drawChatList(box);
    }).then(n => { if (n && box.isConnected && stack.length) drawChatList(box); });
}
function findChat(id) { return (D.contacts || []).find(x => x.id === id) || (D.groups || []).find(x => x.id === id) || (D.extra || []).find(x => x.id === id); }

/* ---------------- 聊天页 ---------------- */
function bubbleHTML(x, c, opt = {}) {
    if (x.t === 'time') return `<div class="pp-tsep">${esc(x.text)}</div>`;
    if (x.t === 'sys' && x.k === 'notice') return noticeCardHTML(x);
    if (x.t === 'sys') return `<div class="pp-tsep pp-gsys">${esc(x.text)}</div>`;
    if (x.k === 'recall') return `<div class="pp-tsep pp-recall">${esc(x.me ? '你' : (c.group ? dnName(x.from) : '对方'))}撤回了一条消息${x.me && x.orig && x.orig.k === 'text' && x.orig.text ? ' <span class="pp-reedit" role="button">重新编辑</span>' : ''}</div>`;
    if (x.k === 'pat' || x.k === 'hbget') return evtHTML(x, c);
    const p = x.me ? { owner: true, name: ownerName() } : (c.group || opt.story ? personForName(x.from) : c);
    let inner = '';
    switch (x.k) {
        case 'img': inner = `<div class="pp-mimg"><div class="pp-mimg-in">${I.photo}<span>${esc(x.text || '图片')}</span></div></div>`; break;
        case 'sticker': inner = `<div class="pp-mstk2" style="${stkStyle(x.n != null ? x.n : hash(x.text || 'x'))}" title="${esc(x.text || '表情')}"></div>`; break;
        case 'gift': inner = `<div class="pp-mgift"><span class="pp-gf-ic" style="${giftStyle(x.n || 0)}"></span><div><b>${esc(x.text)}</b><small>${x.me ? '送出' : '收到'}礼物 · ${x.price || 0}金币</small>${x.words ? `<p>${esc(x.words)}</p>` : ''}</div></div>`; break;
        case 'voice': inner = `<div class="pp-bb pp-mvoice" style="width:${Math.min(210, 76 + x.sec * 4)}px"><span class="pp-wave"><i></i><i></i><i></i></span><span>${x.sec}''</span></div>${x.text ? `<div class="pp-mv-txt">${esc(x.text)}</div>` : ''}`; break;
        case 'hb': inner = `<div class="pp-mpay pp-hb${x.open ? ' pp-paid' : ''}" role="button"><div class="pp-mpay-t"><span class="pp-hb-ic"></span><div><b>${esc(x.text || '恭喜发财，大吉大利')}</b>${x.open ? '<small>已领取</small>' : ''}</div></div><div class="pp-mpay-b">红包</div></div>`; break;
        case 'tf': inner = x.tfact ? `<div class="pp-mpay pp-tf pp-paid pp-tfact" role="button"><div class="pp-mpay-t"><span class="pp-tf-ic">${x.tfact === 'ok' ? '✓' : '↩'}</span><div><b>¥${esc(x.amount || '0')}</b><small>${x.tfact === 'ok' ? '已收款' : '已退还'}</small></div></div><div class="pp-mpay-b">转账</div></div>` : `<div class="pp-mpay pp-tf${x.st ? ' pp-paid' : ''}" role="button"><div class="pp-mpay-t"><span class="pp-tf-ic">${x.st === 'ok' ? '✓' : x.st === 'back' ? '↩' : '¥'}</span><div><b>¥${esc(x.amount || '0')}</b>${x.st ? `<small>${x.st === 'ok' ? '已被接收' : '已退还'}</small>` : x.text ? `<small>${esc(x.text)}</small>` : ''}</div></div><div class="pp-mpay-b">转账</div></div>`; break;
        case 'call': inner = callBubbleHTML(x); break;
        case 'loc': inner = `<div class="pp-mloc" role="button"><b>${esc(x.text || '位置')}</b><small>${esc(locAddr(x))}</small><div class="pp-mloc-map">${I.location}</div></div>`; break;
        default: inner = x.tr && biOn() ? trBubble(x) : `<div class="pp-bb">${atHTML(x.text, c)}</div>`;
    }
    if (x.fwd) inner = `<div class="pp-fwdw"><div class="pp-fwd">转发自「${esc(dnName(x.fwd.from))}」</div>${inner}</div>`;
    const rd = x.me && x.u && opt.i != null && opt.read ? rdHTML(x, c, opt.i < opt.readTo) : '';
    const qb = x.quote && x.quote.text ? quoteHTML(x.quote) : '';
    const showAv = !x.me || opt.myAv;
    const gb = k => c.group ? gBadge(c, k) : '';
    const nm = x.me ? (showAv || opt.story ? `<div class="pp-mn">${esc(ownerName())}${gb(GME)}</div>` : '') : `<div class="pp-mn">${esc(c.group || opt.story ? dnName(x.from) : dn(c))}${gb(x.from)}</div>`;
    return `<div class="pp-msg ${x.me ? 'pp-r' : 'pp-l'}${showAv ? '' : ' pp-noav'}"${x.id ? ` data-mid="${esc(x.id)}"` : ''}>${showAv ? avatarHTML(p, 'pp-av38') : ''}<div class="pp-mb">${nm}<div class="pp-mrow${inner.indexOf('pp-mv-txt') >= 0 ? ' pp-mrow-col' : ''}">${inner}${opt.noTime ? '' : `<time>${esc(x.tm || '')}</time>`}</div>${qb}${rd}</div></div>`;
}
// 引用：灰色小块，点一下跳到原消息
function quoteHTML(q) { return `<div class="pp-quote" role="button" data-qid="${esc(q.id || '')}"><b>${esc(dnName(q.from || ''))}</b>：<span>${esc(clip(q.text, 60))}</span></div>`; }
function quoteOf(x, c) {
    if (!x.id) x.id = uid();
    return { id: x.id, from: x.me ? ownerName() : (x.from || c.name), text: clip(String(previewOf(x) || '').replace(/\s+/g, ' '), 200) };
}
function stickerFace(t) {
    const h = hash(t || 'x') % 4;
    const mouths = ['<path d="M22 34c4 4 12 4 16 0" stroke="#3a3228" stroke-width="3" fill="none" stroke-linecap="round"/>', '<ellipse cx="30" cy="36" rx="5" ry="4" fill="#3a3228"/>', '<path d="M23 37c4-4 10-4 14 0" stroke="#3a3228" stroke-width="3" fill="none" stroke-linecap="round"/>', '<path d="M22 35h16" stroke="#3a3228" stroke-width="3" stroke-linecap="round"/>'];
    const cols = ['#ffe27a', '#ffd0c2', '#cfe6ff', '#d9f2c7'];
    return `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill="${cols[h]}"/><circle cx="22" cy="25" r="3.2" fill="#3a3228"/><circle cx="38" cy="25" r="3.2" fill="#3a3228"/>${mouths[h]}</svg>`;
}
// 给没有具体时间的消息补上小时间（按最近的 #时间 行）
function stampTimes(log) {
    let base = null;
    return log.map((x, i) => {
        if (x.t === 'time') { const m = String(x.text).match(/(\d{1,2})[:：](\d{2})/); base = m ? { h: +m[1] + (/下午|晚上|晚/.test(x.text) && +m[1] < 12 ? 12 : 0), m: +m[2] } : null; return x; }
        if (base && !x.tm) { const mm = base.m + Math.floor(i / 3); const h = (base.h + Math.floor(mm / 60)) % 24; return { ...x, tm: String(h).padStart(2, '0') + ':' + String(mm % 60).padStart(2, '0') }; }
        return x;
    });
}
function openChat(c) {
    push((pg, entry) => {
        const title = c.group ? `${esc(c.name)}(${(c.members || []).length + 1})` : esc(dn(c)) + lineTagHTML(c);
        pg.classList.add('pp-chatpage');
        applyChatBg(pg, c);
        pg.innerHTML = `${header(title, { cls: 'pp-hd-chat', right: `${c.group ? '' : `<button type="button" class="pp-ib pp-chat-heart" aria-label="亲密度">${I.heart}</button>`}<button type="button" class="pp-ib pp-chat-menu" aria-label="菜单">${I.menu}</button><button type="button" class="pp-ib pp-bx-search" aria-label="搜索">${I.search}</button><button type="button" class="pp-ib pp-bx-more" aria-label="更多">${I.vdots}</button>` })}<div class="pp-bx-sub"><i>bubble</i>${c.group ? '' : '<button type="button" class="pp-bx-heart" aria-label="亲密度"><svg viewBox="0 0 24 24"><defs><linearGradient id="ppbxh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--bx-h1,#f7a8c8)"/><stop offset="1" stop-color="var(--bx-h2,#e07bb0)"/></linearGradient></defs><path fill="url(#ppbxh)" d="M12 21s-8-4.7-8-10.6A4.6 4.6 0 0 1 12 7.6a4.6 4.6 0 0 1 8 2.8C20 16.3 12 21 12 21z"/></svg></button>'}<b>+ ${c.group ? (c.members || []).length + 1 : Math.max(1, +(D.intim || {})[c.id] || 0)}</b></div><div class="pp-pinbar"></div>
<div class="pp-chat-body ${D.fontBig ? 'pp-big' : ''}"><div class="pp-chat-inner"></div></div>
<div class="pp-chat-input"><div class="pp-qbar"><div class="pp-qbar-t"></div><button type="button" class="pp-ib pp-qbar-x" aria-label="取消引用">✕</button></div><div class="pp-ci-bar"><button type="button" class="pp-ib pp-cplus" aria-label="更多">${I.plus}</button>${c.group ? '' : '<button type="button" class="pp-ci-who" aria-label="切换说话人"></button>'}<div class="pp-ci-field"><textarea class="pp-ci-in" rows="1" placeholder="" enterkeyhint="enter"></textarea><button type="button" class="pp-ib pp-ci-gift" aria-label="礼物">${I.gift}</button><button type="button" class="pp-ib pp-bx-smile" aria-label="表情">${I.smile}</button></div><button type="button" class="pp-ib pp-bx-send" aria-label="发送">${I.plane}</button><button type="button" class="pp-ib pp-ci-v" aria-label="括号">${I.voiceIn}</button><button type="button" class="pp-ci-reply" aria-label="让对方回复">回复</button><button type="button" class="pp-ib pp-ci-send" aria-label="发送">${I.smile}</button></div><div class="pp-cpanel"></div><div class="pp-spanel"></div><div class="pp-gpanel"></div><div class="pp-selbar"><button type="button" class="pp-sb-x">取消</button><span class="pp-sb-n"></span><button type="button" class="pp-sb-go">导出长图</button></div></div>`;
        bindBack(pg);
        const body = pg.querySelector('.pp-chat-inner');
        const scroller = pg.querySelector('.pp-chat-body');
        const intro = () => {
            const ch = curChar() || { name: 'TA' };
            const txt = c.group ? `这是「${ch.name}」所在的群聊「${c.name}」，成员：${(c.members || []).map(dnName).join('、')}。` : c.isUser ? `「${ch.name}」给你的备注是「${c.name}」。翻翻看，TA和你都聊了些什么。` : `${dn(c)}：${c.relation || '联系人'}${c.intro ? '。' + c.intro : ''}`;
            return `<div class="pp-intro">${esc(txt)}</div>${c.group ? '' : `<button type="button" class="pp-mode-pill">聊天模式：${isStory(c) ? '剧情模式' : '简洁模式'} <span>⇆</span></button>`}`;
        };
        const pinbar = pg.querySelector('.pp-pinbar');
        let pinK = 0;
        const drawPins = () => { const h = pinBarHTML(c, pinK); pinbar.innerHTML = h; pg.classList.toggle('pp-pinned', !!h); };
        const draw = () => {
            const sel = pg._sel, st = scroller.scrollTop;
            const lg = c.log || []; let readTo = -1; for (let j = lg.length - 1; j >= 0; j--) { if (lg[j].t === 'msg' && !lg[j].me) { readTo = j; break; } }
            const read = readOn(c);
            body.innerHTML = intro() + stampTimes(lg).map((x, i) => markMsg(bubbleHTML(x, c, { myAv: D.showMyAvatar, i, readTo, read }), i, sel)).join('') + (lineBlankNow(c) ? `<div class="pp-line-empty"><b>「${esc((curLine(c) || {}).name || '')}」是新的剧情线</b><span>这里还没有聊天记录，直接发消息从头开始；也可以按酒馆当前剧情生成这条线的聊天记录。</span><button type="button" class="pp-ypill pp-line-gen">根据酒馆生成聊天记录</button></div>` : '') + rrBarHTML(c) + (isBlocked(c) ? '<div class="pp-tsep pp-blk-tip">你已把对方加入黑名单，不会再收到TA的消息 <span class="pp-unblk" role="button">移出黑名单</span></div>' : '');
            scroller.scrollTop = sel ? st : scroller.scrollHeight;
            drawPins();
            // 1.5.3 外语行漏了中文翻译：一次批量补译后重画
            if (biOn() && !busy.has('ctr:' + c.id) && chatMissing(c).length) once('ctr:' + c.id, () => chatFillTr(c)).then(n => { if (n && pg.isConnected) draw(); }, () => {});
        };
        applyLook();
        const jump = i => {
            const t = body.querySelector(`[data-i="${i}"]`); if (!t) return toast('原消息找不到了');
            t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.classList.remove('pp-flash'); void t.offsetWidth; t.classList.add('pp-flash'); setTimeout(() => t.classList.remove('pp-flash'), 1300);
        };
        pg._jump = jump;
        pg._pins = () => { pinK = 0; drawPins(); };
        pinbar.addEventListener('click', e => {
            const ps = pinsOf(c); if (!ps.length) return;
            const k = ((pinK % ps.length) + ps.length) % ps.length;
            if (e.target.closest('.pp-pin-x')) { c.pins.splice(k, 1); saveData(); drawPins(); toast('已取消置顶'); return; }
            if (!e.target.closest('.pp-pin-m')) return;
            const i = (c.log || []).findIndex(m => m.id === ps[k]); if (i >= 0) jump(i);
            if (ps.length > 1) { pinK = k + 1; drawPins(); }
        });
        bindChatX(pg, c, { draw, body, scroller });
        bindTrToggle(pg, c, draw);
        bindCallRecords(pg, c, body);
        applySkin(pg, c);
        const manual = () => !c.group && personEdit(c).kind === 'manual';
        let asThem = false;
        const payMe = () => !(manual() && asThem);   // 以TA的身份发（手动模式）不动我的零钱
        const whoBtn = pg.querySelector('.pp-ci-who');
        const upWho = () => { if (!whoBtn) return; pg.classList.toggle('pp-manual', manual()); whoBtn.innerHTML = avatarHTML(asThem ? c : { owner: true, name: ownerName() }, 'pp-av28'); whoBtn.title = asThem ? `以「${c.name}」的身份发` : '以「我」的身份发'; };
        if (whoBtn) whoBtn.addEventListener('click', () => { asThem = !asThem; upWho(); toast(asThem ? `现在以「${c.name}」的身份发消息` : '现在以「我」的身份发消息'); });
        upWho();
        pg._refresh = () => { upWho(); draw(); };
        pg._chatId = c.id;
        if (c.unread) { c.unread = 0; saveData(); }
        if (!c.group) markMet(c.id);
        if (c.group) setTimeout(() => { if (pg.isConnected) showNotice(c, true); }, 450);
        const load = () => {
            if (manual() && !(c.log && c.log.length)) { const g = (personEdit(c).greet || '').trim(); c.log = []; if (g) { const tm = phoneStamp(c); c.log.push({ t: 'msg', me: false, from: c.name, k: 'text', text: g, tm }); } saveData(); draw(); return; }
            if (lineBlankNow(c)) { c.log = c.log || []; draw(); return; }   // 1.6.4 新剧情线：空白，不自动生成
            if (needLangPick(c)) { langPickFirst(c, body, intro()).then(() => { if (pg.isConnected) lazy(body, () => !!(c.log && c.log.length), () => once('chat:' + c.id, () => genChat(c)), draw, 'chat'); }); return; }
            lazy(body, () => !!(c.log && c.log.length), () => once('chat:' + c.id, () => genChat(c)), draw, 'chat');
        };
        load();
        // 1.6.4 空白剧情线：根据酒馆当前剧情生成这条线的聊天记录
        pg._lineGen = () => {
            if (!stMsgs().length) return toast('酒馆当前聊天是空的，没有剧情可以参考');
            if (!lineBlankNow(c)) return toast('这条线已经有聊天记录了，可以用「继续生成聊天记录」');
            body.innerHTML = intro() + skeleton('chat');
            once('chat:' + c.id, () => genChat(c)).then(() => { toast('已根据酒馆剧情生成聊天记录'); }).catch(e => toast(e.message)).finally(() => { if (pg.isConnected) { draw(); scroller.scrollTop = scroller.scrollHeight; } refreshTab(); });
        };
        body.addEventListener('click', e => { if (e.target.closest('.pp-line-gen')) pg._lineGen(); });
        body.addEventListener('click', e => { if (e.target.closest('.pp-mode-pill')) openChatMode(c, () => { if (pg.isConnected) draw(); }); });
        const hb = pg.querySelector('.pp-chat-heart'); if (hb) hb.addEventListener('click', () => openIntimacy(personById(c.id) || c));
        // 1.4.7 重新生成聊天记录：让用户自己选——删除聊天记录（确认一次）/ 续写生成（不删任何记录，接着往后生成）；
        // 最后一段是自动生成的记录时，仍可只重新生成最后一段（之前的记录保留）
        const regen = more => once('chat:' + c.id, async () => {
            delete c.rr; if (pg._selExit && pg._sel) pg._selExit();
            const cut = more ? -1 : regenFrom(c);
            const keep = c.log;
            if (!more) c.log = keep.slice(0, cut);
            const tip = el(`<div class="pp-gen-tip">${more ? '正在续写聊天记录…' : '正在重新生成最后一段…'}</div>`);
            if (more || c.log.length) { if (!more) draw(); body.appendChild(tip); } else body.innerHTML = intro() + skeleton('chat');
            scroller.scrollTop = scroller.scrollHeight;
            try {
                if (!more && c.log.length) await genChat(c, true); else await genChat(c, more);
                if (!more) toast(cut > 0 ? '已重新生成最后一段，之前的聊天记录都保留着' : '已重新生成');
            } catch (e) { if (!more) c.log = keep; toast(e.message); }
            tip.remove(); draw(); refreshTab();
        });
        const clearLog = async () => {
            const ok = await dialog({ title: '删除聊天记录', text: `确定删除和「${c.name}」的全部聊天记录吗？删除后不能恢复。`, ok: '删除' });
            if (!ok) return;
            delete c.rr; if (pg._selExit && pg._sel) pg._selExit();
            c.log = []; saveData(); toast('聊天记录已删除');
            draw(); refreshTab();
        };
        const regenMenu = () => actionSheet([
            ...(regenFrom(c) >= 0 ? [{ label: '重新生成最后一段', fn: () => regen(false) }] : []),
            { label: '续写生成（不删记录，接着往后生成）', fn: () => regen(true) },
            { label: '删除聊天记录', danger: true, fn: clearLog },
        ]);
        const gUpd = () => { if (pg.isConnected) { pg.querySelector('.pp-hd-t').textContent = `${c.name}(${(c.members || []).length + 1})`; upMute(); draw(); } };
        // 1.7.0 美化（仿星泡）：顶栏 搜索 / ⋮ / 心，底栏 笑脸 / 纸飞机；＋、礼物、括号、切换说话人收进 ⋮
        const qc = sel => { const b = pg.querySelector(sel); if (b) b.click(); };
        pg.querySelector('.pp-bx-search').addEventListener('click', () => openChatSearch(c, jump));
        pg.querySelector('.pp-bx-more').addEventListener('click', () => qc('.pp-chat-menu'));
        { const hb2 = pg.querySelector('.pp-bx-heart'); if (hb2) hb2.addEventListener('click', () => openIntimacy(personById(c.id) || c)); }
        const bxMenu = () => mhOf() ? [{ label: '＋ 功能面板', fn: () => qc('.pp-cplus') }, { label: '送礼物', fn: () => qc('.pp-ci-gift') }, { label: '插入括号（动作 / 心理）', fn: () => qc('.pp-ci-v') }, ...(pg.querySelector('.pp-ci-who') ? [{ label: '切换说话人', fn: () => qc('.pp-ci-who') }] : [])] : [];
        pg.querySelector('.pp-chat-menu').addEventListener('click', () => actionSheet([
            ...bxMenu(),
            ...(c.group ? [{ label: '群公告', fn: () => gNotice(c) ? showNotice(c) : editNotice(c, () => { if (pg.isConnected) draw(); }) }, { label: '群成员', fn: () => openGroupMembers(c, gUpd) }, { label: '群聊设置', fn: () => openGroupSettings(c, gUpd) }] : [{ label: '查看资料', fn: () => openPerson(c.id) }, { label: '剧情线' + (lineTag(c) ? '（当前：' + lineTag(c) + '）' : ''), fn: () => openLines(c, lineReopen('chat', c.id)) }, ...(lineBlankNow(c) ? [{ label: '根据酒馆生成聊天记录', fn: () => pg._lineGen() }] : []), { label: '聊天模式', fn: () => openChatMode(c, () => { if (pg.isConnected) draw(); }) }]),
            { label: '查找聊天记录', fn: () => openChatSearch(c, jump) },
            { label: shadeOff() ? '通知栏：已关闭（点击开启）' : '通知栏：已开启（点击关闭）', fn: () => { setShadeOff(!shadeOff()); toast(shadeOff() ? '通知栏已关闭，哪里都拉不出来' : '通知栏已开启'); } },
            { label: '继续生成聊天记录', fn: () => regen(true) },
            { label: '重新生成聊天记录', fn: regenMenu },
            { label: '分享文本', fn: () => shareSheet('分享文本', logToText(c.log || [], ownerName(), c.name, true).replace(/^我：/gm, ownerName() + '：')) },
        ]));
        // 输入：捡到手机的人冒充机主发消息
        const inp = pg.querySelector('.pp-ci-in');
        // 引用（长按消息 → 引用）：输入框上面显示预览条
        let quoting = null;
        const qbar = pg.querySelector('.pp-qbar');
        const setQuote = q => { quoting = q; pg.classList.toggle('pp-quoting', !!q); qbar.querySelector('.pp-qbar-t').innerHTML = q ? `<b>${esc(q.from)}</b>：${esc(clip(q.text, 40))}` : ''; };
        qbar.querySelector('.pp-qbar-x').addEventListener('click', () => setQuote(null));
        pg._quote = i => { const x = (c.log || [])[i]; if (!x || x.t !== 'msg') return; setQuote(quoteOf(x, c)); saveData(); try { inp.focus(); } catch (e) { /* ignore */ } };
        body.addEventListener('click', e => {
            const q = e.target.closest('.pp-quote'); if (!q || pg._sel) return;
            const id = q.dataset.qid; const t = id && body.querySelector(`[data-mid="${id.replace(/"/g, '')}"]`);
            if (!t) return toast('原消息找不到了');
            e.stopPropagation(); t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.classList.remove('pp-flash'); void t.offsetWidth; t.classList.add('pp-flash'); setTimeout(() => t.classList.remove('pp-flash'), 1300);
        });
        const send = async (item) => {
            if (c.group && gIsMuted(c, GME)) { toast('你已被禁言'); return; }
            if (!c.log) c.log = [];
            if (quoting) { item = { ...item, quote: quoting }; setQuote(null); }
            delete c.rr;
            const tm = phoneStamp(c);   // 酒馆剧情往前走了会先插一个新的日期/时间条
            if (manual()) {
                c.log.push(asThem ? { t: 'msg', me: false, from: c.name, tm, ...item, u: 1 } : { t: 'msg', me: true, from: '我', tm, ...item, u: 1 });
                if (!asThem) { bumpIntim(c.id, 'chat'); touchChat(c); }
                c.last = previewOf(item); c.time = tm; saveData(); draw(); maybeSummarize(c); return;
            }
            const nm = { t: 'msg', me: true, from: '我', tm, ...item, u: 1 };
            c.log.push(nm);
            touchChat(c);
            if (!c.group) bumpIntim(c.id, 'chat');
            c.last = previewOf(item); c.time = tm; saveData(); draw(); ppSnd('send');
            armRead(nm);
            // 1.5.0：发送只发出自己的消息，不自动回复；点「回复」按钮才让对方回复（可以先连发几条，再一次回复）
            syncReply();
        };
        const hintOf = item => item.k === 'sticker' ? '[发了一个表情包]' : item.k === 'gift' ? `[送了你一个礼物：${item.text}，价值${item.price}金币]${item.words ? item.words : ''}` : (item.text || '');
        let replying = false;
        const pendingMine = () => { const lg = c.log || []; for (let j = lg.length - 1; j >= 0; j--) { const x = lg[j]; if (x.t !== 'msg') continue; return x.me && x.k !== 'pat' ? x : null; } return null; };
        const syncReply = () => { const b = pg.querySelector('.pp-ci-reply'); if (!b) return; const on = !manual() && !replying && !!pendingMine() && !(inp && inp.value.trim()); pg.classList.toggle('pp-can-reply', on); };
        const doReply = async () => {
            if (replying || manual()) return; const lm = pendingMine(); if (!lm) return toast('先发一条消息，再点「回复」');
            replying = true; syncReply();
            try { await askReply(hintOf(lm)); } finally { replying = false; syncReply(); }
        };
        pg.querySelector('.pp-ci-reply').addEventListener('click', doReply);
        // 已读：对方回复后自动已读；或者随机 2-6 秒后变成「已读」
        const armRead = m => {
            if (m.k === 'pat') return;
            const upd = () => { const i = (c.log || []).indexOf(m); const e = i >= 0 && pg.isConnected && body.querySelector(`[data-i="${i}"] .pp-rd`); if (e) { const t = rdText(m, c, false); e.textContent = t; e.classList.toggle('pp-rd-y', t !== '未读'); } };
            if (!c.group) { setTimeout(() => { if (m.rd) return; m.rd = 1; saveData(); upd(); }, 2000 + Math.random() * 4000); return; }
            // 群聊：先一部分人已读，过几秒全部已读
            const all = gReaders(c);
            setTimeout(() => { if ((+m.rd || 0) >= all) return; m.rd = Math.max(+m.rd || 0, Math.max(1, Math.ceil(all * (0.3 + Math.random() * 0.4)))); saveData(); upd(); }, 2000 + Math.random() * 3000);
            setTimeout(() => { m.rd = all; saveData(); upd(); }, 6000 + Math.random() * 5000);
        };
        const askReply = async (hint, quiet) => {
            if (manual()) return;
            if (isBlocked(c)) { draw(); return; }   // 1.4.0 黑名单：不再收到TA的消息
            const typing = el(!quiet && typingOn(c) ? `<div class="pp-typing">对方正在输入…</div>` : '<div class="pp-typing pp-typing-off"></div>'); body.appendChild(typing); scroller.scrollTop = scroller.scrollHeight;
            let r = null;
            try { r = await once('reply:' + c.id, () => genReply(c, hint)); if (r && r.length) rrSet(c, r); if (r && (r.length || r.call) && !c.group) setTimeout(() => maybeIncomingCall(c, !!r.call), 300); }
            catch (e) { toast(e.message); }
            typing.remove(); draw(); saveData();
            if (r && r.length) {
                if (!isMuted(c) && viewingChat(c.id)) ppSnd('recv', c);
                try { notifyMsgs(c, r); } catch (er) { /* ignore */ }
                if (r.some(x => atsMe(x, c))) toast('有人@你');
                if (r.some(x => x.k === 'pat' && !x.to)) { const av = body.querySelectorAll('.pp-msg.pp-r .pp-av'); const a = av[av.length - 1]; if (a) shakeAv(a); else navVib(); }
            }
        };
        const shakeAv = a => { a.classList.remove('pp-shake'); void a.offsetWidth; a.classList.add('pp-shake'); setTimeout(() => a.classList.remove('pp-shake'), 700); };
        const navVib = () => { try { navigator.vibrate && navigator.vibrate([20, 40, 20]); } catch (e) { /* ignore */ } };
        // 拍一拍：双击头像（两边都可以）
        let patT = 0, lastAv = null, lastAvT = 0;
        const doPat = (a, m) => {
            if (c.group && gIsMuted(c, GME)) { toast('你已被禁言'); return; }
            const to = m.me ? '@self' : (c.group ? m.from : c.name);
            const tm = phoneStamp(c);
            (c.log = c.log || []).push({ t: 'msg', me: true, from: '我', k: 'pat', to, tm, u: 1 });
            delete c.rr; c.last = to === '@self' ? '你拍了拍自己' : `你拍了拍「${dnName(to)}」`; c.time = tm; saveData(); draw();
            const i = c.log.length - 1; const nb = body.querySelectorAll(`.pp-msg.${m.me ? 'pp-r' : 'pp-l'} .pp-av`);
            // 抖动被拍的那个头像（找到最后一个同一人的）
            const all = [...body.querySelectorAll('.pp-msg[data-i]')].filter(e => { const x = c.log[+e.dataset.i]; return x && x.t === 'msg' && !!x.me === !!m.me && (m.me || !c.group || x.from === m.from); });
            const t = all.length && all[all.length - 1].querySelector('.pp-av'); if (t) shakeAv(t); else if (nb[0]) shakeAv(nb[nb.length - 1]);
            navVib(); void i;
            if (to === '@self' || manual()) return;
            clearTimeout(patT); patT = setTimeout(() => askReply('[拍一拍]', true), 1500);   // 1.3.9：TA按性格决定理不理（可能回 [无回应]）
        };
        body.addEventListener('click', e => {
            if (pg._sel) return;
            if (e.target.closest('.pp-unblk')) { setFlag('block', c, false); toast('已移出黑名单'); draw(); refreshTab(); return; }
            const re = e.target.closest('.pp-reedit');
            if (re) { const r0 = re.closest('[data-i]'); const x = r0 && c.log[+r0.dataset.i]; if (x && x.orig) { inp.value = x.orig.text || ''; inp.dispatchEvent(new Event('input')); try { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } catch (er) { /* ignore */ } } return; }
            const row = e.target.closest('.pp-msg[data-i]'); if (!row) return;
            const x = (c.log || [])[+row.dataset.i]; if (!x) return;
            const av = e.target.closest('.pp-av');
            if (av && row.contains(av)) {
                const now = Date.now();
                if (lastAv === row.dataset.i + (x.me ? 'r' : 'l') && now - lastAvT < 400) { lastAv = null; doPat(av, x); }
                else { lastAv = row.dataset.i + (x.me ? 'r' : 'l'); lastAvT = now; }
                return;
            }
            if (x.k === 'hb' && e.target.closest('.pp-hb')) return openHongbao(c, x, () => { if (pg.isConnected) draw(); refreshTab(); });
            if (x.k === 'tf' && e.target.closest('.pp-tf')) { const src = x.tfact ? (c.log || []).find(m => m.id === x.ref) : x; if (src) openTransfer(c, src, () => { if (pg.isConnected) draw(); refreshTab(); }); return; }
            if (x.k === 'loc' && e.target.closest('.pp-mloc')) return openLocMap(x);
        });
        pg._reedit = () => {};
        const upMute = () => {
            if (!c.group) return; const m = gIsMuted(c, GME);
            pg.classList.toggle('pp-gmuted', m); inp.disabled = m; inp.placeholder = m ? '你已被禁言' : '';
            if (m) pg.classList.remove('pp-panel-on', 'pp-stk-on', 'pp-gift-on');
        };
        upMute();
        // 群聊 @：输入 @ 弹出成员列表（含「所有人」）
        let prevV = '';
        inp.addEventListener('input', e => {
            const v = inp.value, typedAt = c.group && (e.data === '@' || (v.length === prevV.length + 1 && v.charAt((inp.selectionStart || v.length) - 1) === '@'));
            prevV = v;
            if (!typedAt) return;
            const pos = inp.selectionStart != null ? inp.selectionStart : v.length;
            const ms = (c.members || []).filter(m => !(c.kicked || []).includes(m));
            const put = n => { const a = inp.value.slice(0, pos), b = inp.value.slice(pos); inp.value = a + n + ' ' + b; prevV = inp.value; const q = pos + n.length + 1; try { inp.focus(); inp.setSelectionRange(q, q); } catch (er) { /* ignore */ } };
            setTimeout(() => actionSheet([{ label: '所有人', fn: () => put('所有人') }, ...ms.map(m => ({ label: dnName(m), fn: () => put(m) }))]), 60);
        });
        // 1.4.4：回车 / 键盘换行键只换行，不发送；只有点发送按钮才发出去，对方也只在点了发送后才回复
        const sendBtn = pg.querySelector('.pp-ci-send');
        const fit = () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 100) + 'px'; const has = !!inp.value.trim(); if (sendBtn.classList.contains('pp-ci-txt') !== has) { sendBtn.classList.toggle('pp-ci-txt', has); sendBtn.innerHTML = has ? '<span class="pp-ci-sendtx">发送</span>' : I.smile; sendBtn.setAttribute('aria-label', has ? '发送' : '表情'); } };
        inp.addEventListener('input', () => { fit(); syncReply(); });
        syncReply();
        const doSend = () => { const v = inp.value.replace(/^\s*\n+|\s+$/g, ''); if (!v.trim()) return; inp.value = ''; fit(); send({ k: 'text', text: v }); };
        const spanel = pg.querySelector('.pp-spanel'), gpanel = pg.querySelector('.pp-gpanel');
        const closeAll = () => { pg.classList.remove('pp-panel-on', 'pp-stk-on', 'pp-gift-on'); pg.querySelector('.pp-cplus').classList.remove('pp-rot'); };
        const openP = cls => { const on = !pg.classList.contains(cls); closeAll(); if (on) { pg.classList.add(cls); inp.blur(); setTimeout(() => { scroller.scrollTop = scroller.scrollHeight; }, 220); } };
        pg.querySelector('.pp-ci-send').addEventListener('click', () => { if (inp.value.trim()) return doSend(); if (!spanel.firstChild) spanel.innerHTML = stickerPanelHTML(); openP('pp-stk-on'); });
        pg.querySelector('.pp-bx-smile').addEventListener('click', () => { if (!spanel.firstChild) spanel.innerHTML = stickerPanelHTML(); openP('pp-stk-on'); });
        pg.querySelector('.pp-bx-send').addEventListener('click', () => { if (inp.value.trim()) return doSend(); qc('.pp-ci-reply'); });
        spanel.addEventListener('click', e => { const b = e.target.closest('.pp-stk-i'); if (b) send({ k: 'sticker', n: +b.dataset.i, text: '表情包' }); });
        const drawGift = () => { gpanel.innerHTML = giftPanelHTML(); };
        gpanel.addEventListener('click', e => {
            if (e.target.closest('.pp-gf-coin')) return openBuyCoins(drawGift);
            const b = e.target.closest('.pp-gf-i'); if (!b) return;
            const g = GIFTS[+b.dataset.i];
            const add = g.p * 5;
            // 1.4.4：点礼物直接送给对方，不再每次弹确认框
            if (D.coins < g.p) { toast('金币余额不足'); return openBuyCoins(drawGift); }
            D.coins -= g.p; if (c.group) { saveData(); } else { bumpIntim(c.id, 'gift', add); if (!(manual() && asThem)) recordGift(c.id, +b.dataset.i); } drawGift(); closeAll();
            toast(`已送出${g.n}${c.group ? '' : '，亲密度+' + add}`, true);
            send({ k: 'gift', n: +b.dataset.i, price: g.p, text: g.n, words: '' });
        });
        scroller.addEventListener('click', () => { if (pg.classList.contains('pp-gift-on') || pg.classList.contains('pp-stk-on')) closeAll(); });
        pg.querySelector('.pp-ci-v').addEventListener('click', () => { const a = inp.selectionStart != null ? inp.selectionStart : inp.value.length, b = inp.selectionEnd != null ? inp.selectionEnd : a; inp.value = inp.value.slice(0, a) + '（' + inp.value.slice(a, b) + '）' + inp.value.slice(b); inp.focus(); const c = a + 1 + (b - a); inp.setSelectionRange(c, c); inp.dispatchEvent(new Event('input')); });
        pg.querySelector('.pp-ci-gift').addEventListener('click', () => { drawGift(); openP('pp-gift-on'); });
        // 加号面板
        const panel = pg.querySelector('.pp-cpanel');
        let pidx = 0;
        const P = [
            [['照片', I.photo, 'img'], ['红包', I.redpack, 'hb'], ['转账', I.transfer, 'tf'], ['位置', I.location, 'loc'], ['添加日期', I.calendar, 'date'], ['小剧场', I.theater, 'more'], ['发布香香饭', I.bowl, 'post'], ['快速截图', I.shot, 'shot']],
            [['重回', I.refresh, 'rr'], ['快速录屏', I.rec, 'rec'], ['字体大小', I.font, 'font'], ['头像显示', I.avatarShow, 'av'], ['语音通话', I.call, 'call'], ['共同相册', I.photo, 'album']],
        ];
        const drawPanel = () => {
            panel.innerHTML = `<div class="pp-cp-grid">${P[pidx].map(([n, ic, k]) => `<button type="button" class="pp-cp-i" data-k="${k}"><span class="pp-cp-c">${ic}</span><span>${n}</span></button>`).join('')}</div><div class="pp-cp-dots"><i class="${pidx === 0 ? 'pp-on' : ''}"></i><i class="${pidx === 1 ? 'pp-on' : ''}"></i></div>`;
        };
        drawPanel();
        let sx = 0;
        panel.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
        panel.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { pidx = dx < 0 ? 1 : 0; drawPanel(); } });
        panel.addEventListener('click', async e => {
            const d = e.target.closest('.pp-cp-dots i'); if (d) { pidx = [...d.parentNode.children].indexOf(d); drawPanel(); return; }
            const b = e.target.closest('.pp-cp-i'); if (!b) return;
            const k = b.dataset.k;
            if (k === 'img') { const r = await dialog({ title: '发送照片', fields: [{ k: 'v', ph: '照片里拍的是什么' }], ok: '发送' }); if (r && r.v) send({ k: 'img', text: r.v }); }
            else if (k === 'hb') {
                const r = await dialog({ title: '发红包', text: `零钱余额 ¥${yuan(walOf().bal)}`, fields: [{ k: 'a', ph: '金额（选填，不填随机，如 6.66）' }, { k: 'v', ph: '恭喜发财，大吉大利' }], ok: '塞进红包' }); if (!r) return;
                const item = { k: 'hb', text: r.v || '恭喜发财，大吉大利', id: uid() };
                const f = fen(r.a) || fen(hbAmt(item)); item.amount = yuan(f);
                if (payMe()) { if (!(await walEnsure(f))) return; walAdd(-f, c.group ? `发红包到群「${c.name}」` : `发红包给${dn(c)}`, null, 'hb:' + item.id); }
                send(item);
            }
            else if (k === 'tf') {
                const r = await dialog({ title: '转账', text: `零钱余额 ¥${yuan(walOf().bal)}`, fields: [{ k: 'a', ph: '金额' }, { k: 'n', ph: '备注（选填）' }], ok: '转账' }); if (!r || !r.a) return;
                const f = fen(r.a); if (!f) { toast('请输入金额'); return; }
                const item = { k: 'tf', amount: r.a.replace(/[^\d.]/g, '') || '0', text: r.n, id: uid() };
                if (payMe()) { if (!(await walEnsure(f))) return; walAdd(-f, c.group ? `转账到群「${c.name}」` : `转账给${dn(c)}`, null, 'tf:' + item.id); }
                send(item);
            }
            else if (k === 'loc') { const r = await dialog({ title: '发送位置', fields: [{ k: 'v', ph: '地点名称' }], ok: '发送' }); if (r && r.v) send({ k: 'loc', text: r.v }); }
            else if (k === 'date') { const r = await dialog({ title: '添加日期', fields: [{ k: 'v', ph: '如：第二天 早上8:30', val: nowHM() }], ok: '添加' }); if (r && r.v) { (c.log = c.log || []).push({ t: 'time', text: r.v }); delete c.rr; saveData(); draw(); } }
            else if (k === 'rr') { pg.classList.remove('pp-panel-on'); pg.querySelector('.pp-cplus').classList.remove('pp-rot'); pg._reroll && pg._reroll(); }
            else if (k === 'more') regen(true);
            else if (k === 'post') { toast('正在把这段聊天改写成香香饭…'); try { const p = await once('post', () => genPost(`以「${c.name}」${c.group ? '这个群' : ''}和${ownerName()}的这段聊天为素材：\n${logToText((c.log || []).slice(-30), ownerName(), c.name)}`)); if (p) { toast('发布成功', true); openPost(p); } } catch (er) { toast(er.message); } }
            else if (k === 'shot' || k === 'rec') toast('请使用手机自带的截图 / 录屏');
            else if (k === 'font') { D.fontBig = !D.fontBig; saveData(); pg.querySelector('.pp-chat-body').classList.toggle('pp-big', D.fontBig); toast(D.fontBig ? '已切换为大字体' : '已切换为标准字体'); }
            else if (k === 'call') { if (c.group) { toast('群聊暂不支持语音通话'); return; } closeAll(); if (!openCall(c, 'out')) toast('正在通话中'); }
            else if (k === 'album') { if (c.group) { toast('群聊没有共同相册'); return; } closeAll(); openAlbum(personById(c.id) || c); }
            else if (k === 'av') { D.showMyAvatar = !D.showMyAvatar; saveData(); draw(); toast(D.showMyAvatar ? '已显示我的头像' : '已隐藏我的头像'); }
        });
        pg.querySelector('.pp-cplus').addEventListener('click', () => { pg.classList.remove('pp-stk-on', 'pp-gift-on'); const on = pg.classList.toggle('pp-panel-on'); pg.querySelector('.pp-cplus').classList.toggle('pp-rot', on); if (on) setTimeout(() => { scroller.scrollTop = scroller.scrollHeight; }, 220); });
        inp.addEventListener('focus', () => { pg.classList.remove('pp-panel-on', 'pp-stk-on', 'pp-gift-on'); pg.querySelector('.pp-cplus').classList.remove('pp-rot'); });
    });
}

/* ===== 32_chatx.js ===== */
/* ---------------- 聊天页扩展：重回 / 编辑 / 多选导出长图 ---------------- */
const jclone = o => JSON.parse(JSON.stringify(o));
// 重回：c.rr = { at: 这批回复在 log 里的起点, vers: [[消息…], …], i: 当前版本 }
function rrOk(c) {
    const r = c && c.rr; const log = (c && c.log) || [];
    if (!r || !Array.isArray(r.vers) || !r.vers.length || !(r.at > 0) || r.at >= log.length) return false;
    return log.slice(r.at).every(x => x.t === 'msg' && !x.me);
}
// 1.4.3 「重新生成聊天记录」能换掉的部分：最后一批自动生成的记录（每次生成一批，g = 批次号）的起点；
// 最后面是你发的消息 / 对方的回复 / 带入的剧情等（没有 g）就返回 -1，不覆盖。
// 没有标记的旧记录：整段里你一条都没发过（全是自动生成的）才能整段换，否则 -1
function regenFrom(c) {
    const log = c.log || []; if (!log.length) return 0;
    if (log.some(x => x.g)) {
        const last = log[log.length - 1].g; if (!last) return -1;
        let i = log.length; while (i > 0 && log[i - 1].g === last) i--;
        return log.slice(i).some(x => x.t === 'msg') ? i : -1;
    }
    if (personEdit(c).kind === 'manual') return -1;
    const mine = log.some(x => x.t === 'msg' && (x.u || x.st || x.hi || x.k === 'gift' || x.k === 'call' || (x.me && TAGK.indexOf(x.k) >= 0)));
    return mine ? -1 : 0;
}
function rrSet(c, batch) { c.rr = { at: c.log.length - batch.length, vers: [jclone(batch)], i: 0 }; }
function chatLast(c) {
    const m = [...(c.log || [])].reverse().find(x => x.t === 'msg');
    if (m) c.last = (c.group && !m.me ? m.from + '：' : '') + previewOf(m);
}
function rrGo(c, i) {
    const r = c.rr; if (!rrOk(c)) return;
    r.vers[r.i] = jclone(c.log.slice(r.at));
    r.i = clamp(i, 0, r.vers.length - 1);
    c.log = c.log.slice(0, r.at).concat(jclone(r.vers[r.i]));
    chatLast(c); saveData();
}
function rrBarHTML(c) {
    return ''; // 重回已移到加号面板
    if (!rrOk(c)) return '';
    const r = c.rr, n = r.vers.length;
    return `<div class="pp-rr">${n > 1 ? `<button type="button" class="pp-rr-p" ${r.i ? '' : 'disabled'} aria-label="上一版">‹</button><span>${r.i + 1}/${n}</span><button type="button" class="pp-rr-n" ${r.i < n - 1 ? '' : 'disabled'} aria-label="下一版">›</button><i></i>` : ''}<button type="button" class="pp-rr-go">${I.refresh}<span>重回</span></button></div>`;
}

/* 绑定：长按菜单、多选、重回控件。h = { draw, body, scroller } */
function bindChatX(pg, c, h) {
    const { body, scroller } = h;
    const reroll = () => once('reply:' + c.id, async () => {
        if (!rrOk(c)) return;
        const r = c.rr; r.vers[r.i] = jclone(c.log.slice(r.at));
        const keep = c.log; c.log = c.log.slice(0, r.at); h.draw();
        const typing = el(typingOn(c) ? `<div class="pp-typing">对方正在输入…</div>` : '<div class="pp-typing pp-typing-off"></div>'); body.appendChild(typing); scroller.scrollTop = scroller.scrollHeight;
        try {
            const out = await genReply(c, '');   // genReply 里已经按剧情时间盖好时间（可能插了新的时间条）
            if (!out.length) throw new Error('对方这次没有回应，保留原来的回复');
            r.at = c.log.length - out.length;
            r.vers.push(jclone(out)); r.i = r.vers.length - 1; c.rr = r;
        } catch (e) { toast(e.message); c.log = keep; c.rr = r; chatLast(c); }
        typing.remove(); saveData(); h.draw(); refreshTab();
    });
    pg._reroll = () => { if (!rrOk(c)) { toast('对方回复后才能重回'); return; } reroll(); };
    // 长按（约 450ms，手指移动就取消）：触屏用 touch 事件，鼠标用 pointer
    let lpT = 0, lpXY = null, lpFired = false, lpTouch = 0;
    const target = e => e.target.closest && e.target.closest('.pp-chat-inner [data-i]');
    const cancel = () => { clearTimeout(lpT); lpT = 0; };
    const arm = (t, x, y) => { lpFired = false; cancel(); if (pg._sel || !t) return; lpXY = [x, y]; lpT = setTimeout(() => { lpT = 0; lpFired = true; try { navigator.vibrate && navigator.vibrate(15); } catch (er) { /* ignore */ } msgMenu(+t.dataset.i); }, 450); };
    const moved = (x, y) => { if (lpT && lpXY && Math.abs(x - lpXY[0]) + Math.abs(y - lpXY[1]) > 10) cancel(); };
    scroller.addEventListener('touchstart', e => { lpTouch = Date.now(); if (e.touches.length !== 1) return cancel(); const p = e.touches[0]; arm(target(e), p.clientX, p.clientY); }, { passive: true });
    scroller.addEventListener('touchmove', e => { const p = e.touches[0]; if (p) moved(p.clientX, p.clientY); }, { passive: true });
    scroller.addEventListener('touchend', e => { cancel(); if (lpFired && e.cancelable) e.preventDefault(); }, { passive: false });
    scroller.addEventListener('touchcancel', cancel, { passive: true });
    scroller.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || Date.now() - lpTouch < 800) return; arm(target(e), e.clientX, e.clientY); });
    scroller.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') moved(e.clientX, e.clientY); });
    ['pointerup', 'pointerleave'].forEach(t => scroller.addEventListener(t, e => { if (e.pointerType !== 'touch') cancel(); }));
    scroller.addEventListener('scroll', cancel, { passive: true });
    scroller.addEventListener('contextmenu', e => { const t = target(e); if (!t) return; e.preventDefault(); cancel(); if (!pg._sel && !lpFired) { lpFired = true; msgMenu(+t.dataset.i); } });
    scroller.addEventListener('click', e => {
        if (lpFired) { lpFired = false; e.stopPropagation(); return; }
        const rb = e.target.closest('.pp-rr button');
        if (rb && !rb.disabled) {
            if (rb.classList.contains('pp-rr-go')) reroll();
            else { rrGo(c, c.rr.i + (rb.classList.contains('pp-rr-n') ? 1 : -1)); h.draw(); refreshTab(); }
            return;
        }
        if (pg._sel) { const t = target(e); if (t) pick(+t.dataset.i); }
    }, true);
    function msgMenu(i) {
        const x = (c.log || [])[i]; if (!x) return;
        const items = [];
        const bubble = x.t === 'msg' && !isEvt(x);
        if (bubble && pg._quote) items.push({ label: '引用', fn: () => pg._quote(i) });
        if (bubble && x.k !== 'sticker' && x.k !== 'gift') items.push({ label: '复制', fn: () => copyText(x.k === 'tf' ? '¥' + x.amount + (x.text ? ' ' + x.text : '') : (x.text || previewOf(x))) });
        if (bubble && !x.tfact) items.push({ label: '转发', fn: () => openForward(x, c) });
        if (bubble) items.push(...ppMsgExtra(x, c, () => h.draw()));   // 1.6.0 翻译 / 朗读 / 收藏
        if (bubble) {
            const pinned = (c.pins || []).indexOf(x.id) >= 0 && !!x.id;
            items.push({ label: pinned ? '取消置顶' : '置顶', fn: () => { const id = msgId(x); c.pins = (c.pins || []).filter(v => v !== id); if (!pinned) c.pins.unshift(id); saveData(); if (pg._pins) pg._pins(); toast(pinned ? '已取消置顶' : '已置顶'); h.draw(); } });
        }
        if (bubble && x.me && !x.tfact && !(x.k === 'hb' && x.open) && !(x.k === 'tf' && x.st)) items.push({ label: '撤回', fn: () => {
            const o = jclone(x); delete o.orig; x.orig = o; msgId(x);
            ['text', 'tr', 'amount', 'n', 'price', 'words', 'sec', 'quote', 'fwd', 'u', 'rd'].forEach(k => delete x[k]); x.k = 'recall';
            c.pins = (c.pins || []).filter(v => v !== x.id);
            delete c.rr; chatLast(c); saveData(); h.draw(); refreshTab();
        } });
        if (x.k !== 'recall' && x.k !== 'call' && !isEvt(x) && !x.tfact) items.push({ label: '编辑', fn: () => editMsg(i) });
        if (rrOk(c) && i >= c.rr.at) {
            items.push({ label: '重回（重新生成这批回复）', fn: reroll });
            const r = c.rr, n = r.vers.length;
            if (r.i > 0) items.push({ label: `上一版（${r.i}/${n}）`, fn: () => { rrGo(c, r.i - 1); h.draw(); refreshTab(); } });
            if (r.i < n - 1) items.push({ label: `下一版（${r.i + 2}/${n}）`, fn: () => { rrGo(c, r.i + 1); h.draw(); refreshTab(); } });
        }
        items.push({ label: '多选 · 导出长图', fn: () => selMode(i) });
        actionSheet(items);
    }
    async function editMsg(i) {
        const x = c.log[i]; if (!x || x.t === 'sys') return;
        if (x.t === 'time') {
            const r = await dialog({ title: '编辑时间', fields: [{ k: 'v', label: '显示的时间', val: x.text }], ok: '保存' });
            if (r && r.v) { x.text = r.v; saveData(); h.draw(); }
            return;
        }
        const shown = stampTimes(c.log)[i].tm || '';
        const hasText = !['sticker', 'gift'].includes(x.k);
        const fields = [];
        if (hasText) fields.push({ k: 'text', label: { tf: '转账备注', img: '图片内容', voice: '语音转文字', hb: '红包祝福语', loc: '地点' }[x.k] || '消息内容', val: x.text || '', type: x.k === 'text' || !x.k ? 'textarea' : '' });
        if (x.k === 'tf') fields.push({ k: 'amount', label: '金额', val: x.amount || '' });
        if (x.tr) fields.push({ k: 'tr', label: '中文翻译', val: x.tr, type: 'textarea' });
        fields.push({ k: 'tm', label: '显示时间', ph: '如 21:30，留空自动', val: shown });
        const r = await dialog({ title: '编辑消息', fields, ok: '保存' });
        if (!r) return;
        if (hasText) { if (!r.text && (x.k === 'text' || !x.k)) return toast('内容不能为空'); x.text = r.text; }
        if (x.k === 'tf') x.amount = (r.amount || '').replace(/[^\d.]/g, '') || x.amount;
        if (x.tr) { if (r.tr && r.tr.trim()) x.tr = r.tr.trim(); else { delete x.tr; delete x.trHide; } }
        if (r.tm) x.tm = r.tm; else delete x.tm;
        chatLast(c); saveData(); h.draw(); refreshTab(); toast('已保存');
    }
    // 多选：只能选一段连续的消息
    const selbar = pg.querySelector('.pp-selbar');
    function selMode(i) { pg._sel = { a: i, b: i }; pg.classList.remove('pp-panel-on', 'pp-stk-on', 'pp-gift-on'); pg.classList.add('pp-selmode'); h.draw(); upBar(); }
    function selExit() { pg._sel = null; pg.classList.remove('pp-selmode'); h.draw(); }
    function pick(i) {
        const s = pg._sel;
        if (!s) return;
        if (s.a < 0) { s.a = s.b = i; }
        else if (i < s.a) s.a = i; else if (i > s.b) s.b = i;
        else if (i === s.a) s.a++; else if (i === s.b) s.b--; else s.b = i;
        if (s.a > s.b) s.a = s.b = -1;
        h.draw(); upBar();
    }
    function upBar() { const s = pg._sel; const n = s && s.a >= 0 ? (c.log || []).slice(s.a, s.b + 1).filter(x => x.t === 'msg').length : 0; selbar.querySelector('.pp-sb-n').textContent = n ? `已选 ${n} 条` : '点消息选择一段'; selbar.querySelector('.pp-sb-go').disabled = !n; }
    selbar.querySelector('.pp-sb-x').addEventListener('click', selExit);
    selbar.querySelector('.pp-sb-go').addEventListener('click', async e => {
        const s = pg._sel; if (!s || s.a < 0) return;
        const b = e.currentTarget; b.disabled = true; b.textContent = '生成中…';
        try { await exportLongImage(c, stampTimes(c.log).slice(s.a, s.b + 1)); toast('长图已导出', true); selExit(); }
        catch (er) { console.warn('[捡手机]', er); toast('导出失败：' + er.message); }
        b.disabled = false; b.textContent = '导出长图';
    });
    pg._selExit = selExit;
}
function markMsg(html, i, sel) {
    const on = sel && sel.a >= 0 && i >= sel.a && i <= sel.b;
    return html.replace(/^<div class="/, `<div data-i="${i}" class="${on ? 'pp-pick ' : ''}`);
}

/* ---------------- 长图：用 canvas 画出聊天界面 ---------------- */
const LI_FONT = '-apple-system, BlinkMacSystemFont, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif';
function loadImg(src) {
    return new Promise(res => {
        if (!src) return res(null);
        const im = new Image(); let done = false;
        const fin = v => { if (!done) { done = true; res(v); } };
        im.onload = () => fin(im.naturalWidth ? im : null); im.onerror = () => fin(null);
        setTimeout(() => fin(null), 6000);
        im.src = src;
    });
}
function avSrc(p) { p = p || {}; return p.owner ? ownerAvatar() : p.isUser ? (curUser().avatar || '') : (p.avatar || ''); }
function rrect(g, x, y, w, h, r) {
    const [a, b, cc, d] = Array.isArray(r) ? r : [r, r, r, r];
    g.beginPath(); g.moveTo(x + a, y); g.lineTo(x + w - b, y); g.quadraticCurveTo(x + w, y, x + w, y + b); g.lineTo(x + w, y + h - cc); g.quadraticCurveTo(x + w, y + h, x + w - cc, y + h); g.lineTo(x + d, y + h); g.quadraticCurveTo(x, y + h, x, y + h - d); g.lineTo(x, y + a); g.quadraticCurveTo(x, y, x + a, y); g.closePath();
}
function wrapText(g, text, maxW) {
    const out = [];
    String(text || '').split('\n').forEach(par => {
        let line = '';
        for (const ch of Array.from(par)) {
            if (line && g.measureText(line + ch).width > maxW) { out.push(line); line = ch.trim() ? ch : ''; }
            else line += ch;
        }
        out.push(line);
    });
    return out;
}
async function exportLongImage(c, items) {
    const W = 390;
    const personOf = x => x.me ? { owner: true, name: ownerName() } : (c.group ? personForName(x.from) : c);
    // 预载图片
    const srcs = new Set();
    items.forEach(x => { if (x.t === 'msg') { const s = avSrc(personOf(x)); if (s) srcs.add(s); } });
    const imgs = {}; await Promise.all([...srcs].map(async s => { imgs[s] = await loadImg(s); }));
    const stk = items.some(x => x.k === 'sticker') ? await loadImg(PP_BASE + 'assets/stickers.webp') : null;
    const gft = items.some(x => x.k === 'gift') ? await loadImg(PP_BASE + 'assets/gifts.webp') : null;
    const bgStr = String(D.chatBg || '');
    const bgImg = /^url\(/.test(bgStr) ? await loadImg(bgStr.replace(/^url\(["']?|["']?\)$/g, '')) : null;
    const title = c.group ? `${c.name}(${(c.members || []).length + 1})` : dn(c);
    const myAv = !!D.showMyAvatar;
    const big = !!D.fontBig;
    const F = (sz, w) => `${w || 400} ${sz}px ${LI_FONT}`;

    const paint = (g, real) => {
        let y = 52 + 8;
        const avatar = (p, x0, y0) => {
            if (!real) return;
            const im = imgs[avSrc(p)];
            g.save(); rrect(g, x0, y0, 38, 38, 14.4); g.clip();
            if (im) { const s = Math.min(im.naturalWidth, im.naturalHeight); g.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, x0, y0, 38, 38); }
            else { g.fillStyle = colorOf(p.name || '?'); g.fillRect(x0, y0, 38, 38); g.fillStyle = '#fff'; g.font = F(16, 600); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(initialOf(p.name), x0 + 19, y0 + 20); g.textAlign = 'left'; }
            g.restore();
        };
        const pill = (txt) => {
            g.font = F(12); const tw = Math.min(W * 0.8 - 20, g.measureText(txt).width); const pw = tw + 20, ph = 20;
            y += 10;
            if (real) { g.fillStyle = 'rgba(120,134,150,.4)'; rrect(g, (W - pw) / 2, y, pw, ph, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(txt, W / 2, y + ph / 2 + .5, tw); g.textAlign = 'left'; }
            y += ph + 12;
        };
        for (const x of items) {
            if (x.t === 'time' || x.t === 'sys') { pill(String(x.text || '')); continue; }
            if (x.k === 'recall') { pill(`${x.me ? '你' : (c.group ? dnName(x.from) : '对方')}撤回了一条消息`); continue; }
            if (x.k === 'pat') { pill(patText(x, c)); continue; }
            if (x.k === 'hbget') { pill(hbgetText(x, c)); continue; }
            const p = personOf(x);
            const showAv = !x.me || myAv;
            const name = x.me ? (showAv ? ownerName() : '') : (c.group ? dnName(x.from) : dn(c));
            const right = !!x.me;
            const colX = showAv ? (right ? W - 15 - 38 - 9 : 15 + 38 + 9) : (right ? W - 17 : 15);
            const maxW = 360 - 92;
            const y0 = y;
            let cy = y;
            if (name) {
                if (real) { g.font = F(12.5); g.fillStyle = 'rgba(40,50,60,.72)'; g.textBaseline = 'top'; g.textAlign = right ? 'right' : 'left'; g.fillText(name, colX, cy + 2, maxW); g.textAlign = 'left'; }
                cy += 2 + 15 + 9;
            } else cy += 2;
            // 主体
            let bw = 0, bh = 0;
            const bx = w => right ? colX - w : colX;
            const fs = big ? 17.5 : 15;
            const drawBubble = (txt, bg) => {
                g.font = F(fs); const lines = wrapText(g, txt, maxW - 20); const lh = fs * 1.3;
                bw = Math.min(maxW, Math.max(...lines.map(l => g.measureText(l).width)) + 20); bh = Math.max(36, lines.length * lh + 16);
                if (!real) return;
                const X = bx(bw);
                g.fillStyle = bg; rrect(g, X, cy, bw, bh, right ? [18, 6, 18, 18] : [6, 18, 18, 18]); g.fill();
                g.beginPath(); if (right) { g.moveTo(X + bw + 3, cy - 4); g.lineTo(X + bw - 8, cy + 1); g.lineTo(X + bw - 8, cy + 6); g.lineTo(X + bw, cy + 6); } else { g.moveTo(X - 2, cy - 4); g.lineTo(X + 9, cy + 1); g.lineTo(X + 9, cy + 6); g.lineTo(X + 1, cy + 6); } g.closePath(); g.fill();
                g.fillStyle = '#222'; g.textBaseline = 'middle';
                const top = cy + (bh - lines.length * lh) / 2;
                lines.forEach((l, k) => g.fillText(l, X + 10, top + lh * k + lh / 2 + .5));
            };
            const k = x.k || 'text';
            if (k === 'sticker') {
                bw = bh = 120;
                if (real && stk) { const n = ((x.n != null ? x.n : hash(x.text || 'x')) % STK_N + STK_N) % STK_N; const cw = stk.naturalWidth / STK_C, ch = stk.naturalHeight / STK_R; g.drawImage(stk, (n % STK_C) * cw, Math.floor(n / STK_C) * ch, cw, ch, bx(120), cy, 120, 120); }
            } else if (k === 'img') {
                bw = 150; bh = 112;
                if (real) { const X = bx(bw); const gr = g.createLinearGradient(X, cy, X + bw, cy + bh); gr.addColorStop(0, '#e9eef3'); gr.addColorStop(1, '#d4dde6'); g.fillStyle = gr; rrect(g, X, cy, bw, bh, 12); g.fill(); g.fillStyle = '#7a8796'; g.font = F(12); g.textBaseline = 'top'; g.fillText('[图片]', X + 10, cy + 10); wrapText(g, x.text || '图片', 130).slice(0, 4).forEach((l, j) => g.fillText(l, X + 10, cy + 30 + j * 17)); }
            } else if (k === 'voice') {
                const vw = Math.min(210, 76 + (x.sec || 5) * 4);
                bw = vw; bh = 36;
                if (real) { const X = bx(vw); g.fillStyle = right ? '#fbe54f' : '#fff'; rrect(g, X, cy, vw, 36, right ? [18, 6, 18, 18] : [6, 18, 18, 18]); g.fill(); g.fillStyle = '#222'; g.font = F(15); g.textBaseline = 'middle'; const t = `${x.sec || 5}''`; if (right) { g.textAlign = 'right'; g.fillText('))) ', X + vw - 10, cy + 18); g.fillText(t, X + vw - 36, cy + 18); g.textAlign = 'left'; } else { g.fillText('((( ', X + 10, cy + 18); g.fillText(t, X + 36, cy + 18); } }
                if (x.text) { g.font = F(13); const ls = wrapText(g, x.text, maxW - 20); const tw = Math.min(maxW, Math.max(...ls.map(l => g.measureText(l).width)) + 20), th = ls.length * 19.5 + 12; if (real) { const X = bx(tw); g.fillStyle = 'rgba(255,255,255,.7)'; rrect(g, X, cy + 41, tw, th, 10); g.fill(); g.fillStyle = '#555'; g.textBaseline = 'middle'; ls.forEach((l, j) => g.fillText(l, X + 10, cy + 41 + 6 + j * 19.5 + 10)); } bh = 41 + th; bw = Math.max(bw, tw); }
            } else if (k === 'hb' || k === 'tf') {
                bw = 218; bh = 82;
                if (real) {
                    const X = bx(bw); g.fillStyle = '#f79e3d'; rrect(g, X, cy, bw, bh, 10); g.fill();
                    if (k === 'hb') { g.fillStyle = '#f15a3b'; rrect(g, X + 12, cy + 12, 30, 36, 4); g.fill(); g.fillStyle = '#fcd26b'; g.beginPath(); g.arc(X + 27, cy + 30, 5.5, 0, 7); g.fill(); }
                    else { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(X + 29, cy + 30, 16, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.font = F(15, 700); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¥', X + 29, cy + 31); g.textAlign = 'left'; }
                    g.fillStyle = '#fff'; g.textBaseline = 'middle';
                    if (k === 'hb') { g.font = F(15, 500); g.fillText(x.text || '恭喜发财，大吉大利', X + 52, cy + 30, 155); }
                    else { g.font = F(15, 500); g.fillText('¥' + (x.amount || '0'), X + 56, cy + (x.text ? 22 : 30), 150); if (x.text) { g.font = F(12); g.fillText(x.text, X + 56, cy + 40, 150); } }
                    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(X, cy + 60, bw, 1); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = F(11); g.fillText(k === 'hb' ? '红包' : '转账', X + 12, cy + 71);
                }
            } else if (k === 'loc') {
                bw = 210; bh = 104;
                if (real) { const X = bx(bw); g.save(); rrect(g, X, cy, bw, bh, 12); g.clip(); g.fillStyle = '#fff'; g.fillRect(X, cy, bw, bh); g.fillStyle = '#eaf0f1'; g.fillRect(X, cy + 34, bw, 70); g.restore(); g.fillStyle = '#222'; g.font = F(14, 600); g.textBaseline = 'middle'; g.fillText(x.text || '位置', X + 12, cy + 18, bw - 24); g.fillStyle = '#e75a4a'; g.beginPath(); g.arc(X + bw / 2, cy + 64, 7, 0, 7); g.fill(); }
            } else if (k === 'gift') {
                g.font = F(15, 600); const t1 = g.measureText(x.text || '').width; g.font = F(11.5); const sub = `${x.me ? '送出' : '收到'}礼物 · ${x.price || 0}金币`; const t2 = g.measureText(sub).width;
                g.font = F(13); const wl = x.words ? wrapText(g, x.words, 150) : [];
                bw = Math.min(maxW, 10 + 46 + 10 + Math.max(t1, t2, ...wl.map(l => g.measureText(l).width)) + 14); bh = Math.max(66, 20 + 20 + 16 + wl.length * 18);
                if (real) { const X = bx(bw); g.fillStyle = '#fff'; rrect(g, X, cy, bw, bh, 14); g.fill(); if (gft) { const n = x.n || 0; const cw = gft.naturalWidth / 8, ch = gft.naturalHeight / 12; g.drawImage(gft, (n % 8) * cw, Math.floor(n / 8) * ch, cw, ch, X + 10, cy + (bh - 46) / 2, 46, 46); } g.textBaseline = 'top'; g.fillStyle = '#222'; g.font = F(15, 600); g.fillText(x.text || '', X + 66, cy + 10); g.fillStyle = '#999'; g.font = F(11.5); g.fillText(sub, X + 66, cy + 31); g.fillStyle = '#444'; g.font = F(13); wl.forEach((l, j) => g.fillText(l, X + 66, cy + 50 + j * 18)); }
            } else drawBubble(k === 'call' ? '📞 ' + callLabel(x) : (x.text || ''), right ? '#fbe54f' : '#fff');
            // 时间
            if (x.tm && real) { g.font = F(10); g.fillStyle = 'rgba(40,50,60,.5)'; g.textBaseline = 'alphabetic'; g.textAlign = right ? 'right' : 'left'; g.fillText(x.tm, right ? bx(bw) - 6 : colX + bw + 6, cy + bh - 1); g.textAlign = 'left'; }
            if (showAv) avatar(p, right ? W - 15 - 38 : 15, y0);
            y = Math.max(cy + bh, showAv ? y0 + 38 : 0) + 13;
        }
        return y + 10;
    };
    const m = document.createElement('canvas').getContext('2d');
    const H = Math.ceil(paint(m, false));
    const sc = Math.max(1, Math.min(2, 30000 / H));
    const cv = document.createElement('canvas'); cv.width = Math.round(W * sc); cv.height = Math.round(H * sc);
    const g = cv.getContext('2d'); g.scale(sc, sc);
    // 背景
    if (bgImg) { const r = Math.max(W / bgImg.naturalWidth, H / bgImg.naturalHeight); g.drawImage(bgImg, (W - bgImg.naturalWidth * r) / 2, 0, bgImg.naturalWidth * r, bgImg.naturalHeight * r); }
    else {
        const cols = bgStr.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) || ['#b2c3d3'];
        if (cols.length > 1 && /gradient/.test(bgStr)) { const gr = g.createLinearGradient(0, 0, 0, Math.min(H, 844)); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); g.fillStyle = gr; } else g.fillStyle = cols[0];
        g.fillRect(0, 0, W, H);
        if (cols.length > 1 && H > 844) { g.fillStyle = cols[cols.length - 1]; g.fillRect(0, 844, W, H - 844); }
    }
    // 顶栏
    g.strokeStyle = '#222'; g.lineWidth = 1.7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(26, 16); g.lineTo(18, 26); g.lineTo(26, 36); g.stroke();
    g.fillStyle = '#222'; g.font = F(17, 600); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, W / 2, 26, W - 140);
    g.fillStyle = 'rgba(40,50,60,.45)'; g.font = F(11); 
    paint(g, true);
    let blob;
    try { blob = await new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('图片太大')), 'image/png')); }
    catch (e) { throw new Error(/secur|taint/i.test(e.message) ? '头像图片跨域，无法导出' : e.message); }
    const a = document.createElement('a'); const url = URL.createObjectURL(blob);
    a.href = url; a.download = `${String(c.name || '聊天').replace(/[\\/:*?"<>|]/g, '')}-聊天记录.png`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    return blob;
}

/* ===== 33_chatplus.js ===== */
/* ---------------- 1.3.8 聊天增强：撤回重新编辑 / 复制转发 / 查找聊天记录 / 已读 / @ / 拍一拍 / 红包 / 转账 / 位置 / 提示音 / 置顶 / 外观细调 / 日夜手势 ---------------- */
// 事件型消息（不是普通气泡）
const EVK = ['recall', 'pat', 'hbget', 'call'];
function isEvt(x) { return !!x && x.t === 'msg' && EVK.indexOf(x.k) >= 0; }
function msgId(x) { if (!x.id) x.id = uid(); return x.id; }
function nmOf(x, c) { return x.me ? ownerName() : (c.group ? (x.from || '') : (x.from || c.name)); }
function meNames() { const ch = curChar() || {}; return ['我', ownerName(), ch.name].filter(Boolean); }

/* ---------- 拍一拍 ---------- */
function patText(x, c) {
    const to = x.to || '';
    if (x.me) return to === '@self' ? '你拍了拍自己' : `你拍了拍「${dnName(to || c.name)}」`;
    const who = c.group ? dnName(x.from) : dn(c);
    const me = !to || meNames().indexOf(to) >= 0;
    if (me) return `「${who}」拍了拍你${S().patSuffix || ''}`;
    return to === x.from ? `「${who}」拍了拍自己` : `「${who}」拍了拍「${dnName(to)}」`;
}
/* ---------- 已读（1.3.9：群聊也有，私聊 / 群聊各自可关） ---------- */
function readOn(c) { return !!c && csOf(c).read !== false; }
function gReaders(c) { return Math.max(1, (c.members || []).filter(m => !(c.kicked || []).includes(m)).length); }
function rdText(x, c, done) {
    if (!c.group) return done || x.rd ? '已读' : '未读';
    const all = gReaders(c), n = done ? all : Math.min(all, +x.rd || 0);
    return n >= all ? '全部已读' : n > 0 ? `${n}人已读` : '未读';
}
function rdHTML(x, c, done) { const t = rdText(x, c, done); return `<div class="pp-rd${t !== '未读' ? ' pp-rd-y' : ''}">${t}</div>`; }
/* ---------- 红包 ---------- */
function hbAmt(x) { if (x.amount && +x.amount > 0) return (+x.amount).toFixed(2); const h = hash(msgId(x)); return (1 + (h % 6600) / 100).toFixed(2); }
function hbgetText(x, c) {
    const owner = x.owner || '';
    if (x.me) return owner === '@self' ? '你领取了自己发的红包' : `你领取了${dnName(owner)}的红包`;
    const who = c.group ? dnName(x.from) : dn(c);
    return meNames().indexOf(owner) >= 0 || !owner ? `${who}领取了你的红包` : `${who}领取了${dnName(owner)}的红包`;
}
function evtHTML(x, c) {
    if (x.k === 'pat') return `<div class="pp-tsep pp-pat">${esc(patText(x, c))}</div>`;
    if (x.k === 'hbget') { const t = hbgetText(x, c); return `<div class="pp-tsep pp-hbget"><span class="pp-hbget-ic"></span>${esc(t.replace(/红包$/, ''))}<em>红包</em></div>`; }
    return '';
}
/* ---------- @ ---------- */
function atNames(c) { return c && c.group ? ['所有人', '全体成员', ...meNames(), ...(c.members || []), ...(c.members || []).map(dnName)] : []; }
function atHTML(t, c) {
    const s = esc(t);
    if (!c || !c.group || s.indexOf('@') < 0) return s;
    const ns = atNames(c), mine = meNames();
    return s.replace(/@([^\s@，,。！？!?：:；;、]{1,16})/g, (m, n) => {
        let k = ns.filter(v => n.indexOf(v) === 0).sort((a, b) => b.length - a.length)[0];
        if (!k) return m;
        const me = mine.indexOf(k) >= 0 || k === '所有人' || k === '全体成员';
        return `<span class="pp-at${me ? ' pp-at-me' : ''}">@${k}</span>${n.slice(k.length)}`;
    });
}
function atList(t, c) {
    const ns = atNames(c), out = [];
    String(t || '').replace(/@([^\s@，,。！？!?：:；;、]{1,16})/g, (m, n) => { const k = ns.filter(v => n.indexOf(v) === 0).sort((a, b) => b.length - a.length)[0]; if (k) out.push(k); return m; });
    return out;
}
function atsMe(x, c) { if (!c.group || x.me || x.k !== 'text') return false; return atList(x.text, c).some(k => meNames().indexOf(k) >= 0 || k === '所有人' || k === '全体成员'); }

/* ---------- 角色写的标签 → 事件（[拍一拍] [领红包] [收款] [退还]） ---------- */
function applyTags(c, log) {
    const all = c.log || [];
    const out = [];
    const findPending = (k, fromMe, ok) => { const pool = all.concat(out); for (let i = pool.length - 1; i >= 0; i--) { const m = pool[i]; if (m.t === 'msg' && m.k === k && !!m.me === fromMe && ok(m)) return m; } return null; };
    log.forEach(x => {
        if (x.t !== 'msg') { out.push(x); return; }
        if (x.k === 'pat') { const to = String(x.text || '').replace(/^[@「"“]|[」"”]$/g, '').replace(/^(了拍)?/, '').trim(); x.to = to && meNames().indexOf(to) < 0 ? to : ''; x.text = ''; out.push(x); return; }
        if (x.k === 'hbget') {
            const hb = findPending('hb', !x.me, m => !m.open); if (!hb) return;
            hb.open = { by: x.me ? '我' : x.from, amt: hbAmt(hb) }; x.ref = msgId(hb); x.amt = hb.open.amt; x.owner = hb.me ? ownerName() : (hb.from || c.name); x.text = ''; out.push(x); return;
        }
        if (x.k === 'tfok' || x.k === 'tfback') {
            const tf = findPending('tf', !x.me, m => !m.st && !m.tfact); if (!tf) return;
            const act = x.k === 'tfok' ? 'ok' : 'back'; tf.st = act;
            if (act === 'back' && tf.me) walAdd(fen(tf.amount), `${c.group ? dnName(x.from) : dn(c)}退还的转账`, null, 'tfback:' + msgId(tf));   // 1.3.9 退回零钱
            const words = String(x.text || '').trim();
            x.k = 'tf'; x.tfact = act; x.amount = tf.amount; x.ref = msgId(tf); x.text = '';
            out.push(x);
            if (words && !/^[¥￥\d.]+$/.test(words)) out.push({ t: 'msg', me: x.me, from: x.from, k: 'text', text: words });
            return;
        }
        out.push(x);
    });
    return out;
}
// 回复提示词里的事件规则（简短）
function evtRules(c) {
    const log = (c.log || []).slice(-30), ch = curChar() || { name: 'TA' };
    const who = c.group ? '群成员' : `「${c.name}」`, sp = c.group ? '成员名' : c.name;
    const r = [];
    const last = [...log].reverse().find(x => x.t === 'msg');
    if (last && last.me && last.k === 'pat') {
        let n = 0; for (let i = log.length - 1; i >= 0; i--) { const x = log[i]; if (x.t !== 'msg') continue; if (x.me && x.k === 'pat') n++; else break; }
        const who2 = c.group ? '被拍的人' : '对方';
        r.push(`“我”刚刚${last.to === '@self' ? '拍了拍自己' : `拍了拍「${last.to || c.name}」`}${n > 1 ? `（连着拍了${n}下）` : ''}（微信的「拍一拍」）。${who2}完全按自己的性格、和“我”的关系、此刻的心情决定怎么反应，不是每次都要理：可以吐槽或回一句；可以拍回去（单独一行写「${sp}：[拍一拍]」）；也可以不理——不想回应就只输出一行「[无回应]」，别的什么都不写。`);
    }
    const hb = log.filter(x => x.t === 'msg' && x.me && x.k === 'hb' && !x.open).pop();
    if (hb) r.push(`“我”发的红包（${hb.text || '恭喜发财'}）还没人领：${who}想领就单独写一行「${sp}：[领红包]」，可以顺便说句话。`);
    const tf = log.filter(x => x.t === 'msg' && x.me && x.k === 'tf' && !x.st && !x.tfact).pop();
    if (tf) r.push(`“我”给${c.group ? '群里' : '对方'}转了 ¥${tf.amount}${tf.text ? `（备注：${tf.text}）` : ''}，还没确认：${who}按性格决定，收下写「${sp}：[收款]」，不要就写「${sp}：[退还]」，再说句话。`);
    const done = log.slice(-8).filter(x => x.t === 'msg' && x.me && (x.k === 'hbget' || x.tfact));
    if (done.length) r.push('最近“我”' + done.map(x => x.k === 'hbget' ? `领了${x.owner || ''}的红包（¥${x.amt}）` : (x.tfact === 'ok' ? `收下了转账 ¥${x.amount}` : `退还了转账 ¥${x.amount}`)).join('、') + '，可以自然地提一句。');
    if (c.group && last && last.me && last.k === 'text') {
        const at = atList(last.text, c);
        if (at.some(k => k === '所有人' || k === '全体成员')) r.push('“我”刚刚 @所有人：每个能说话的成员都要回应一下。');
        else { const ms = at.filter(k => meNames().indexOf(k) < 0); if (ms.length) r.push(`“我”刚刚 @了${ms.join('、')}：被@的人必须回复。`); }
    }
    if (c.group) r.push(`群成员想点名“我”时可以写 @${ch.name}。`);
    r.push(`偶尔（不要常用）也可以拍一拍“我”：单独一行写「${sp}：[拍一拍]」。`);
    return '【互动】' + r.join('') + '\n';
}

/* ---------- 提示音（WebAudio，默认开） ---------- */
let ppAC = null;
// kind: send 发送音；recv 收到消息（按 toneFor 选音色：人物单独设置 > 特别关心 > 全局，1.4.2）；c 是发来消息的聊天
function ppSnd(kind, c) {
    if (S().sound === false) return;
    if (kind !== 'send') return ppTone(kind === 'care' && !c ? 'star' : toneFor(c));
    try {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        ppAC = ppAC || new AC(); const a = ppAC; if (a.state === 'suspended' && a.resume) a.resume();
        const t0 = a.currentTime + 0.01;
        const o = a.createOscillator(), g = a.createGain(); o.type = 'sine';
        o.frequency.setValueAtTime(700, t0); o.frequency.exponentialRampToValueAtTime(1250, t0 + 0.09);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
        o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + 0.11);
        window.__ppSnd = (window.__ppSnd || 0) + 1;
    } catch (e) { /* ignore */ }
}

/* ---------- 外观细调（全局：字号 / 气泡圆角 / 间距） ---------- */
function lookOf() { const s = S(); const l = s.look && typeof s.look === 'object' ? s.look : (s.look = {}); if (!(+l.fs >= 12)) l.fs = 15; if (!(+l.br >= 0)) l.br = 18; if (!(+l.gap >= 0)) l.gap = 13; return l; }
function applyLook(n) {
    const t = n || root; if (!t) return; const l = lookOf();
    t.style.setProperty('--pp-fs', l.fs + 'px'); t.style.setProperty('--pp-br', l.br + 'px'); t.style.setProperty('--pp-gap', l.gap + 'px');
}
function openLookPage() {
    push(pg => {
        pg.classList.add('pp-gray');
        const l = lookOf();
        const row = (k, n, min, max) => `<div class="pp-set-row pp-set-col"><span>${n}<em class="pp-lk-v" data-v="${k}">${l[k]}px</em></span><input type="range" class="pp-range pp-lk" data-k="${k}" min="${min}" max="${max}" step="1" value="${l[k]}"></div>`;
        pg.innerHTML = `${header('字体与气泡')}<div class="pp-scroll pp-set"><div class="pp-lk-pv pp-chatpage"><div class="pp-chat-body"><div class="pp-chat-inner">${['在干嘛呀', '刚下班，准备回家', '路上注意安全，到家说一声'].map((t, i) => `<div class="pp-msg ${i === 1 ? 'pp-r' : 'pp-l'} pp-noav"><div class="pp-mb"><div class="pp-mrow"><div class="pp-bb">${t}</div></div></div></div>`).join('')}</div></div></div>
<div class="pp-set-h">调整（所有聊天生效，联系人的气泡皮肤仍会叠加）</div><div class="pp-set-card">${row('fs', '字体大小', 12, 22)}${row('br', '气泡圆角', 0, 24)}${row('gap', '消息间距', 4, 28)}</div>
<button type="button" class="pp-lk-reset pp-set-btn">恢复默认</button></div>`;
        bindBack(pg); applyLook(pg);
        const sync = () => { pg.querySelectorAll('.pp-lk').forEach(i => { i.value = l[i.dataset.k]; }); pg.querySelectorAll('.pp-lk-v').forEach(e => { e.textContent = l[e.dataset.v] + 'px'; }); applyLook(pg); applyLook(); saveSettings(); };
        pg.querySelectorAll('.pp-lk').forEach(i => i.addEventListener('input', () => { l[i.dataset.k] = +i.value; sync(); }));
        pg.querySelector('.pp-lk-reset').addEventListener('click', () => { l.fs = 15; l.br = 18; l.gap = 13; sync(); toast('已恢复默认'); });
    });
}

/* ---------- 日/夜快速切换：双指双击屏幕 / 长按顶部标题 ---------- */
function bindDarkGesture() {
    const sc = root.querySelector('.pp-screen'), st = root.querySelector('.pp-status');
    let g = null, lastTap = 0;
    sc.addEventListener('touchstart', e => {
        if (e.touches.length === 2) { const a = e.touches[0], b = e.touches[1]; g = { t: Date.now(), p: [[a.clientX, a.clientY], [b.clientX, b.clientY]], bad: false }; }
        else if (e.touches.length > 2) g = null;
    }, { passive: true, capture: true });
    sc.addEventListener('touchmove', e => {
        if (!g) return; for (let i = 0; i < e.touches.length && i < 2; i++) { const t = e.touches[i], o = g.p[i]; if (Math.abs(t.clientX - o[0]) + Math.abs(t.clientY - o[1]) > 24) g.bad = true; }
    }, { passive: true, capture: true });
    sc.addEventListener('touchend', e => {
        if (!g || e.touches.length) return; const ok = !g.bad && Date.now() - g.t < 350; g = null;
        if (!ok) { lastTap = 0; return; }
        const now = Date.now(); if (now - lastTap < 500) { lastTap = 0; setDark(!S().dark); } else lastTap = now;
    }, { passive: true, capture: true });
    // 长按顶部标题（状态栏在嵌入时是隐藏的，所以用标题栏）
    let lp = 0, xy = null;
    const off = () => { clearTimeout(lp); lp = 0; };
    const HD = '.pp-hd, .pp-tophd, .pp-status';
    sc.addEventListener('touchstart', e => { off(); if (e.touches.length !== 1 || !e.target.closest || !e.target.closest(HD) || e.target.closest('button, input, a')) return; const t = e.touches[0]; xy = [t.clientX, t.clientY]; lp = setTimeout(() => { lp = 0; try { navigator.vibrate && navigator.vibrate(15); } catch (er) { /* ignore */ } setDark(!S().dark); }, 650); }, { passive: true });
    sc.addEventListener('touchmove', e => { const t = e.touches[0]; if (lp && t && xy && Math.abs(t.clientX - xy[0]) + Math.abs(t.clientY - xy[1]) > 10) off(); }, { passive: true });
    sc.addEventListener('touchend', off, { passive: true }); sc.addEventListener('touchcancel', off, { passive: true });
    void st;
}

/* ---------- 查找聊天记录 ---------- */
function searchText(x) { return [x.text, x.tr, x.k === 'tf' ? '¥' + x.amount : ''].filter(Boolean).join(' '); }
function openChatSearch(c, jump) {
    push(pg => {
        pg.classList.add('pp-white', 'pp-srch');
        let tab = 'all';
        const TABS = [['all', '全部'], ['img', '图片'], ['hb', '红包'], ['tf', '转账']];
        pg.innerHTML = `${header('查找聊天记录')}<div class="pp-srch-top"><input type="search" class="pp-srch-in" placeholder="搜索"></div><div class="pp-srch-tabs">${TABS.map(([k, n]) => `<button type="button" data-k="${k}" class="${k === tab ? 'pp-on' : ''}">${n}</button>`).join('')}</div><div class="pp-scroll pp-srch-list"></div>`;
        bindBack(pg);
        const inp = pg.querySelector('.pp-srch-in'), list = pg.querySelector('.pp-srch-list');
        const times = stampTimes(c.log || []);
        const hl = (t, q) => { const s = String(t || ''); if (!q) return esc(clip(s, 60)); const i = s.toLowerCase().indexOf(q.toLowerCase()); if (i < 0) return esc(clip(s, 60)); const a = Math.max(0, i - 12); return (a ? '…' : '') + esc(s.slice(a, i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(clip(s.slice(i + q.length), 40)); };
        const draw = () => {
            const q = inp.value.trim();
            if (tab === 'all' && !q) { list.innerHTML = '<p class="pp-srch-tip">输入关键词搜索，或点上面的「图片 / 红包 / 转账」</p>'; return; }
            const res = [];
            (c.log || []).forEach((x, i) => {
                if (x.t !== 'msg' || isEvt(x)) return;
                if (tab === 'img' && x.k !== 'img') return;
                if (tab === 'hb' && x.k !== 'hb') return;
                if (tab === 'tf' && (x.k !== 'tf' || x.tfact)) return;
                const st = searchText(x);
                if (q && st.toLowerCase().indexOf(q.toLowerCase()) < 0) return;
                res.push([x, i]);
            });
            res.reverse();
            if (!res.length) { list.innerHTML = `<p class="pp-srch-tip">${q ? `没有找到「${esc(q)}」相关的聊天记录` : '没有这类消息'}</p>`; return; }
            const tag = x => ({ img: '[图片] ', hb: '[红包] ', tf: '[转账] ', loc: '[位置] ', sticker: '[表情包] ', gift: '[礼物] ' }[x.k] || '');
            list.innerHTML = res.map(([x, i]) => { const p = x.me ? { owner: true, name: ownerName() } : (c.group ? personForName(x.from) : c); const tm = times[i].tm || ''; return `<button type="button" class="pp-srch-i" data-i="${i}">${avatarHTML(p, 'pp-av38')}<div><div class="pp-srch-h"><b>${esc(x.me ? ownerName() : (c.group ? dnName(x.from) : dn(c)))}</b><time>${esc(tm)}</time></div><p>${esc(tag(x))}${hl(x.k === 'tf' ? '¥' + x.amount + (x.text ? ' ' + x.text : '') : x.text || previewOf(x), q)}</p></div></button>`; }).join('');
        };
        inp.addEventListener('input', draw);
        pg.querySelectorAll('.pp-srch-tabs button').forEach(b => b.addEventListener('click', () => { tab = b.dataset.k; pg.querySelectorAll('.pp-srch-tabs button').forEach(x => x.classList.toggle('pp-on', x === b)); draw(); }));
        list.addEventListener('click', e => { const b = e.target.closest('.pp-srch-i'); if (!b) return; const i = +b.dataset.i; pop(); setTimeout(() => jump(i), 300); });
        draw();
        setTimeout(() => { try { inp.focus(); } catch (e) { /* ignore */ } }, 300);
    });
}

/* ---------- 转发 ---------- */
function fwdCopy(x) { const o = jclone(x); ['id', 'tm', 'quote', 'u', 'rd', 'open', 'st', 'tfact', 'ref', 'fwd', 'orig', 'trHide'].forEach(k => delete o[k]); return o; }
function openForward(x, c, after) {
    push(pg => {
        pg.classList.add('pp-white');
        const all = [...(D.contacts || []), ...(D.groups || []), ...(D.extra || [])].filter(t => t && t.id !== c.id);
        pg.innerHTML = `${header('选择一个聊天')}<div class="pp-scroll"><div class="pp-fw-pv">转发：${esc(clip(x.k === 'text' ? x.text : previewOf(x), 40))}</div><div class="pp-fw-list">${all.map(t => { const has = !!(t.log && t.log.length); return `<button type="button" class="pp-fw-i ${has ? '' : 'pp-dis'}" data-id="${esc(t.id)}">${avatarHTML(t, 'pp-av38')}<span>${esc(t.group ? t.name : dn(t))}${t.group ? `<em>(${(t.members || []).length + 1})</em>` : ''}</span>${has ? '' : '<small>还没有聊天记录</small>'}</button>`; }).join('')}</div></div>`;
        bindBack(pg);
        pg.querySelector('.pp-fw-list').addEventListener('click', async e => {
            const b = e.target.closest('.pp-fw-i'); if (!b) return;
            const t = all.find(v => v.id === b.dataset.id); if (!t) return;
            if (!(t.log && t.log.length)) { toast('先打开和TA的聊天，有了聊天记录再转发'); return; }
            if (t.group && gIsMuted(t, GME)) { toast('你在这个群里被禁言了'); return; }
            const ok = await dialog({ title: '发送给：' + (t.group ? t.name : dn(t)), text: clip(x.k === 'text' ? x.text : previewOf(x), 60), ok: '发送' });
            if (!ok) return;
            const tm = phoneStamp(t);
            const m = Object.assign({ t: 'msg', me: true, from: '我', tm }, fwdCopy(x), { fwd: { from: nmOf(x, c), chat: c.group ? c.name : '' }, u: 1 });
            t.log.push(m); delete t.rr; t.last = previewOf(m); t.time = tm; touchChat(t); saveData();
            pop(); toast('已转发'); ppSnd('send'); if (after) after(); refreshTab();
        });
    });
}

/* ---------- 红包：拆开 ---------- */
function openHongbao(c, x, done) {
    const l = layer(); const mine = !!x.me;
    const sender = mine ? { owner: true, name: ownerName() } : (c.group ? personForName(x.from) : c);
    const sname = mine ? ownerName() : (c.group ? dnName(x.from) : dn(c));
    const detail = () => `<div class="pp-hbo-d"><div class="pp-hbo-dh">${avatarHTML(sender, 'pp-av38')}<b>${esc(sname)}的红包</b></div><p class="pp-hbo-w">${esc(x.text || '恭喜发财，大吉大利')}</p>${x.open ? `<div class="pp-hbo-amt"><span>${esc(x.open.amt)}</span><small>元</small></div><p class="pp-hbo-s">${x.open.by === '我' ? '已存入零钱' : `已被「${esc(dnName(x.open.by))}」领取`}</p>` : `<p class="pp-hbo-s">红包金额 ${esc(hbAmt(x))} 元，等待对方领取</p>`}<button type="button" class="pp-hbo-x">关闭</button></div>`;
    const canOpen = !mine && !x.open;
    const ov = el(`<div class="pp-ov pp-ov-c pp-hbo-ov"><div class="pp-hbo ${canOpen ? '' : 'pp-hbo-done'}">${canOpen ? `<div class="pp-hbo-c"><div class="pp-hbo-top">${avatarHTML(sender, 'pp-av38')}<b>${esc(sname)}发出的红包</b><p>${esc(x.text || '恭喜发财，大吉大利')}</p></div><button type="button" class="pp-hbo-open" aria-label="开">開</button><button type="button" class="pp-hbo-close" aria-label="关闭">✕</button></div>` : detail()}</div></div>`);
    l.innerHTML = ''; l.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('pp-in'));
    let busy = false;
    ov.addEventListener('click', e => {
        if (e.target === ov || e.target.closest('.pp-hbo-close') || e.target.closest('.pp-hbo-x')) { closeLayer(); return; }
        const ob = e.target.closest('.pp-hbo-open'); if (!ob || busy) return;
        busy = true; ob.classList.add('pp-spin');
        setTimeout(() => {
            const amt = hbAmt(x); x.open = { by: '我', amt };
            const tm = phoneStamp(c);
            c.log.push({ t: 'msg', me: true, from: '我', k: 'hbget', ref: msgId(x), amt, owner: x.from || c.name, tm, u: 1 });
            delete c.rr; c.last = '你领取了' + sname + '的红包'; c.time = tm; saveData();
            walAdd(fen(amt), `${sname}的红包`, null, 'hbget:' + msgId(x));   // 1.3.9 存入零钱
            const box = ov.querySelector('.pp-hbo'); box.classList.add('pp-hbo-done'); box.innerHTML = detail();
            if (done) done();
        }, 900);
    });
}

/* ---------- 转账：收款 / 退还 ---------- */
function openTransfer(c, x, done) {
    push(pg => {
        pg.classList.add('pp-white', 'pp-tfp');
        const mine = !!x.me; const other = mine ? (c.group ? '对方' : dn(c)) : (c.group ? dnName(x.from) : dn(c));
        const draw = () => {
            const st = x.st || '';
            const ic = st === 'ok' ? '✓' : st === 'back' ? '↩' : '…';
            const msg = st === 'ok' ? (mine ? `${other}已收款` : '你已收款') : st === 'back' ? (mine ? `${other}已退还` : '你已退还') : (mine ? `待${other}确认收款` : '待你收款');
            pg.innerHTML = `${header('')}<div class="pp-scroll"><div class="pp-tfp-c"><span class="pp-tfp-ic pp-tfp-${st || 'wait'}">${ic}</span><p class="pp-tfp-m">${esc(msg)}</p><div class="pp-tfp-a">¥${esc((+x.amount || 0).toFixed(2))}</div>${x.text ? `<p class="pp-tfp-n">${esc(x.text)}</p>` : ''}
${!mine && !st ? '<button type="button" class="pp-tfp-ok">收款</button><p class="pp-tfp-tip">1天内未确认，将退还给对方。<a role="button" class="pp-tfp-back">退还</a></p>' : ''}
${mine && !st ? '<p class="pp-tfp-tip">对方确认收款前，转账不会到账。</p>' : ''}
${st === 'ok' && !mine ? '<p class="pp-tfp-tip">已存入零钱</p>' : ''}<div class="pp-tfp-t">转账时间：${esc(x.tm || '')}</div></div></div>`;
            bindBack(pg);
            const act = async a => {
                if (a === 'back') { const ok = await dialog({ title: '退还转账', text: `退还 ¥${x.amount} 给 ${other}？`, ok: '退还' }); if (!ok) return; }
                x.st = a; const tm = phoneStamp(c);
                c.log.push({ t: 'msg', me: true, from: '我', k: 'tf', tfact: a, amount: x.amount, ref: msgId(x), tm, u: 1 });
                delete c.rr; c.last = a === 'ok' ? '[已收款]' : '[已退还]'; c.time = tm; saveData();
                if (a === 'ok') walAdd(fen(x.amount), `${other}的转账`, null, 'tfok:' + msgId(x));   // 1.3.9 存入零钱
                toast(a === 'ok' ? '已收款' : '已退还'); draw(); if (done) done();
            };
            const ok = pg.querySelector('.pp-tfp-ok'); if (ok) ok.addEventListener('click', () => act('ok'));
            const bk = pg.querySelector('.pp-tfp-back'); if (bk) bk.addEventListener('click', () => act('back'));
        };
        draw();
    });
}

/* ---------- 位置：模拟地图 ---------- */
function locAddr(x) {
    if (x.addr) return x.addr;
    const h = hash(x.text || 'x');
    return `${['中山', '人民', '建设', '解放', '和平', '长江', '滨江', '文化'][h % 8]}${['路', '大道', '街'][h % 3]}${h % 380 + 1}号`;
}
function openLocMap(x) {
    push(pg => {
        pg.classList.add('pp-white', 'pp-locp');
        const h = hash(x.text || 'x');
        const blocks = Array.from({ length: 9 }, (v, i) => `<i style="left:${(i % 3) * 33 + 4 + (h >> i) % 6}%;top:${Math.floor(i / 3) * 30 + 6 + (h >> (i + 3)) % 8}%;width:${18 + (h >> (i + 5)) % 10}%;height:${12 + (h >> (i + 7)) % 9}%"></i>`).join('');
        pg.innerHTML = `${header('位置')}<div class="pp-loc-map"><div class="pp-loc-grid">${blocks}<b class="pp-loc-road pp-lr1"></b><b class="pp-loc-road pp-lr2"></b><b class="pp-loc-road pp-lr3"></b></div><span class="pp-loc-pin">${I.location}</span></div><div class="pp-loc-card"><div><b>${esc(x.text || '位置')}</b><p>${esc(locAddr(x))}</p><small>距你 ${(1 + h % 120) / 10} 公里</small></div><button type="button" class="pp-loc-go">导航</button></div>`;
        bindBack(pg);
        pg.querySelector('.pp-loc-go').addEventListener('click', () => toast('导航是模拟的，无法真的出发哦'));
    });
}

/* ---------- 置顶条 ---------- */
function pinsOf(c) { const ids = new Set((c.log || []).map(x => x.id).filter(Boolean)); c.pins = (c.pins || []).filter(id => ids.has(id)); return c.pins; }
function pinBarHTML(c, k) {
    const ps = pinsOf(c); if (!ps.length) return '';
    const i = ((k % ps.length) + ps.length) % ps.length;
    const x = (c.log || []).find(m => m.id === ps[i]); if (!x) return '';
    return `<div class="pp-pin-m" role="button"><span class="pp-pin-ic">${I.pin || '📌'}</span><div class="pp-pin-t"><b>${esc(x.me ? ownerName() : (c.group ? dnName(x.from) : dn(c)))}</b>：${esc(clip(x.k === 'text' ? x.text : previewOf(x), 40))}</div>${ps.length > 1 ? `<em class="pp-pin-n">${i + 1}/${ps.length}</em>` : ''}</div><button type="button" class="pp-pin-x" aria-label="取消置顶">✕</button>`;
}

/* ===== 34_wallet.js ===== */
/* ---------------- 1.3.9 零钱：领TA的红包 / 收TA的转账 加钱，发红包 / 转账 扣钱，转账被退还退回；按账号分开保存 ---------------- */
// 金额一律按「分」存整数，避免小数误差
function walOf() {
    const w = D.wallet && typeof D.wallet === 'object' ? D.wallet : (D.wallet = {});
    w.bal = Math.round(+w.bal || 0);
    if (!Array.isArray(w.rec)) w.rec = [];
    return w;
}
function walTime() { const d = new Date(); return `${d.getMonth() + 1}月${d.getDate()}日 ${nowHM()}`; }
function fen(v) { const n = Math.round((+String(v == null ? '' : v).replace(/[^\d.]/g, '') || 0) * 100); return n > 0 ? n : 0; }
function yuan(f) { return ((+f || 0) / 100).toFixed(2); }
// 记一笔（f 正 = 收入，负 = 支出）；ref 相同的只记一次
function walAdd(f, src, tm, ref) {
    const w = walOf(); f = Math.round(+f || 0); if (!f) return w.bal;
    if (ref && w.rec.some(r => r.ref === ref)) return w.bal;
    w.bal += f;
    w.rec.unshift({ amt: f, src: String(src || ''), tm: tm || walTime(), ts: Date.now(), ref: ref || '', bal: w.bal });
    if (w.rec.length > 300) w.rec.length = 300;
    saveData();
    return w.bal;
}
// 付款前检查：不够时提示「零钱不足」并给一个简单的充值框；够了返回 true
async function walEnsure(f) {
    const w = walOf(); if (w.bal >= f) return true;
    toast('零钱不足');
    const lack = f - w.bal;
    const r = await dialog({ title: '零钱不足', text: `当前零钱 ¥${yuan(w.bal)}，还差 ¥${yuan(lack)}。先充值一点？`, fields: [{ k: 'a', ph: '充值金额（元）', val: yuan(lack) }], ok: '充值' });
    if (!r) return false;
    const add = fen(r.a); if (!add) { toast('请输入充值金额'); return false; }
    walAdd(add, '充值');
    if (walOf().bal < f) { toast('零钱不足'); return false; }
    toast('已充值 ¥' + yuan(add), true);
    return true;
}
function openWallet() {
    push(pg => {
        pg.classList.add('pp-gray', 'pp-walpg');
        const draw = () => {
            const w = walOf();
            pg.innerHTML = `${header('零钱')}<div class="pp-scroll pp-wal"><div class="pp-wal-top"><span class="pp-wal-ic">${I.wallet}</span><p>我的零钱</p><div class="pp-wal-b">¥${yuan(w.bal)}</div><button type="button" class="pp-wal-in">充值</button></div>
<div class="pp-set-h">零钱明细</div><div class="pp-wal-list">${w.rec.length ? w.rec.map(r => `<div class="pp-wal-r"><div class="pp-wal-rm"><b>${esc(r.src)}</b><time>${esc(r.tm || '')}</time></div><em class="${r.amt > 0 ? 'pp-wal-p' : ''}">${r.amt > 0 ? '+' : '-'}${yuan(Math.abs(r.amt))}</em></div>`).join('') : '<p class="pp-wal-none">还没有零钱记录</p>'}</div></div>`;
            bindBack(pg);
            pg.querySelector('.pp-wal-in').addEventListener('click', async () => {
                const r = await dialog({ title: '充值', fields: [{ k: 'a', ph: '充值金额（元）' }], ok: '充值' });
                if (!r) return; const f = fen(r.a); if (!f) return toast('请输入充值金额');
                walAdd(f, '充值'); toast('已充值 ¥' + yuan(f), true); draw();
            });
        };
        draw();
    });
}

/* ===== 35_stickers.js ===== */
/* ---------------- 内置表情包 & 礼物 ---------------- */
const STK_N = 45, STK_C = 9, STK_R = 5;
function stkStyle(i) { i = ((i % STK_N) + STK_N) % STK_N; return `background-image:url('${PP_BASE}assets/stickers.webp');background-size:${STK_C * 100}% ${STK_R * 100}%;background-position:${(i % STK_C) / (STK_C - 1) * 100}% ${Math.floor(i / STK_C) / (STK_R - 1) * 100}%`; }
const GIFTS = '扭蛋30 钻戒50 树10 头戴耳机32 我们的歌52 篮球8 巧克力12 小熊20 红包18 篮球12 礼盒20 爱的猪猪25 小心心5 围巾19 海之香水30 胡萝卜1 棉花糖14 足球5 糖10 棒棒糖12 麻将10 火箭60 星星12 哑铃19 鞭炮12 爱の旅行32 花花2 红蝴蝶结16 手表40 烟花15 滑板11 猕猴桃2 爱の拿铁20 冰淇淋10 粉蝴蝶结17 便便4 亲亲2 游戏机10 鸡尾酒9 口红15 鸡腿2 啤酒7 圣诞树10 奖牌15 背包6 干杯17 笔记本60 猫猫12 西瓜3 手链25 灯笼25 iWitch25 拳击手套8 热带伞10 玫瑰花2 纪念日100 蛋糕3 水蜜桃5 钱包16 橘子10 葡萄3 墨镜6 蝴蝶结5 人字拖5 小汽车80 爱の火箭520 皮鞋18 皮鞋23 雪人7 领带18 胶囊6 小铃铛10 照相机42 草帽4 麦克风10 背包16 草莓3 月饼6 曲奇饼干1 棒球帽16 Airpods30 小猪猪3 皇冠28 舞鞋15 小丑3 百合花3 礼帽12 跑车98 电影票10 彩虹32 向日葵6 爱的小熊22 电池2 爆米花12 小铃铛10 桃桃香水32'.split(' ').map(s => { const m = s.match(/^(.*?)(\d+)$/); return { n: m[1], p: +m[2] }; });
function giftStyle(i) { return `background-image:url('${PP_BASE}assets/gifts.webp');background-size:800% 1200%;background-position:${(i % 8) / 7 * 100}% ${Math.floor(i / 8) / 11 * 100}%`; }
function stickerPanelHTML() { return `<div class="pp-stk-grid">${Array.from({ length: STK_N }, (_, i) => `<button type="button" class="pp-stk-i" data-i="${i}" style="${stkStyle(i)}" aria-label="表情"></button>`).join('')}</div>`; }
function giftPanelHTML() { return `<div class="pp-gf-hd"><b>礼物</b><span class="pp-coin-pill pp-gf-coin">${coinSvg()}<b>${D.coins}</b><i class="pp-coin-add">${I.plus}</i></span></div><div class="pp-gf-grid">${GIFTS.map((g, i) => `<button type="button" class="pp-gf-i" data-i="${i}"><span class="pp-gf-ic" style="${giftStyle(i)}"></span><b>${esc(g.n)}</b><small>${g.p}金币</small></button>`).join('')}</div>`; }
function openBuyCoins(after) {
    const packs = [[66, 6], [216, 18], [416, 32], [1588, 88]];
    push(pg => {
        pg.classList.add('pp-white');
        const draw = () => {
            pg.innerHTML = `${header('购买金币', { right: `<span class="pp-coin-pill">${coinSvg()}<b>${D.coins}</b></span>` })}<div class="pp-scroll"><div class="pp-buy">${packs.map(([n, y], i) => `<div class="pp-buy-i"><b>金币x${n}</b><div class="pp-buy-pile pp-pile${i}">${coinSvg().repeat(3 + i)}</div><button type="button" class="pp-buy-b" data-i="${i}">¥${y}购买</button></div>`).join('')}</div><p class="pp-buy-tip">模拟购买，不会真的扣钱</p></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-buy-b').forEach(b => b.addEventListener('click', async () => {
                const [n, y] = packs[+b.dataset.i];
                const ok = await dialog({ title: '确认购买', text: `¥${y} 购买 ${n} 金币（模拟）`, ok: '购买' });
                if (!ok) return; D.coins += n; saveData(); toast(`购买成功，获得${n}金币`, true); draw(); if (after) after(); refreshTab();
            }));
        };
        draw();
    });
}

/* ===== 37_lang.js ===== */
/* ---------------- 角色母语 · 双语翻译（1.3.0，移植自 LUMI 的 v30「角色母语 + 双语翻译」） ----------------
   每个人物（机主 / 联系人）有自己的母语：personEdit(p).native = { k, name?, src: 'auto' | 'ai' | 'user' }。
   母语不是中文时：模型一次输出「原文|||中文」，不多调一次 API；气泡里原文下面一条细线 + 灰色小字翻译，
   人物层面不能关翻译，单条消息点一下可以收起 / 展开（x.trHide）。全局开关在「设置（账号管理）」里：S().bi。
   1.3.1：语言选项扩到 37 种（带国家 / 地区，可搜索）；新增「让角色说中文」开关 personEdit(p).sayZh：开了就直接说中文、不带翻译，优先于强制双语。 */
const NATS = [
    { k: 'ko', c: '韩国', lang: '韩语', who: '韩国人', ex: '뭐해? 보고 싶어|||在干嘛？想你了' },
    { k: 'ja', c: '日本', lang: '日语', who: '日本人', ex: 'まだ起きてるの?|||还没睡吗?' },
    { k: 'en-us', c: '美国', lang: '英语（美式）', who: '美国人', ex: 'you up? kinda miss you|||还醒着吗？有点想你' },
    { k: 'en-gb', c: '英国', lang: '英语（英式）', who: '英国人', ex: 'fancy a cuppa later?|||待会儿要不要喝杯茶？' },
    { k: 'fr', c: '法国', lang: '法语', who: '法国人', ex: 'tu dors déjà ?|||你已经睡了吗？' },
    { k: 'de', c: '德国', lang: '德语', who: '德国人', ex: 'schläfst du schon?|||你已经睡了吗？' },
    { k: 'es', c: '西班牙 / 拉美', lang: '西班牙语', who: '母语是西班牙语的人', ex: '¿todavía no duermes?|||还没睡吗？' },
    { k: 'ru', c: '俄罗斯', lang: '俄语', who: '俄罗斯人', ex: 'ты уже спишь?|||你已经睡了吗？' },
    { k: 'th', c: '泰国', lang: '泰语', who: '泰国人', ex: 'นอนหรือยัง|||睡了吗？' },
    { k: 'vi', c: '越南', lang: '越南语', who: '越南人', ex: 'ngủ chưa?|||睡了吗？' },
    { k: 'yue', c: '中国香港 / 澳门 / 广东', lang: '粤语', who: '香港人', ex: '你喺度做緊乜呀？|||你在干什么呀？' },
    { k: 'zh-tw', c: '中国台湾', lang: '繁体中文（台湾）', who: '台湾人', ex: '你還沒睡喔？|||你还没睡哦？' },
    { k: 'en-au', c: '澳大利亚', lang: '英语（澳洲）', who: '澳大利亚人', ex: 'how ya going, mate?|||最近怎么样，伙计？' },
    { k: 'pt', c: '葡萄牙', lang: '葡萄牙语', who: '葡萄牙人', ex: 'ainda estás acordado?|||你还醒着吗？' },
    { k: 'pt-br', c: '巴西', lang: '葡萄牙语（巴西）', who: '巴西人', ex: 'tá acordado ainda?|||你还醒着吗？' },
    { k: 'it', c: '意大利', lang: '意大利语', who: '意大利人', ex: 'sei ancora sveglio?|||你还醒着吗？' },
    { k: 'nl', c: '荷兰', lang: '荷兰语', who: '荷兰人', ex: 'slaap je al?|||你已经睡了吗？' },
    { k: 'sv', c: '瑞典', lang: '瑞典语', who: '瑞典人', ex: 'sover du redan?|||你已经睡了吗？' },
    { k: 'no', c: '挪威', lang: '挪威语', who: '挪威人', ex: 'sover du allerede?|||你已经睡了吗？' },
    { k: 'da', c: '丹麦', lang: '丹麦语', who: '丹麦人', ex: 'sover du allerede?|||你已经睡了吗？' },
    { k: 'fi', c: '芬兰', lang: '芬兰语', who: '芬兰人', ex: 'nukutko jo?|||你已经睡了吗？' },
    { k: 'pl', c: '波兰', lang: '波兰语', who: '波兰人', ex: 'już śpisz?|||你已经睡了吗？' },
    { k: 'cs', c: '捷克', lang: '捷克语', who: '捷克人', ex: 'už spíš?|||你已经睡了吗？' },
    { k: 'el', c: '希腊', lang: '希腊语', who: '希腊人', ex: 'κοιμάσαι ήδη;|||你已经睡了吗？' },
    { k: 'tr', c: '土耳其', lang: '土耳其语', who: '土耳其人', ex: 'uyudun mu?|||你睡了吗？' },
    { k: 'ar', c: '阿拉伯国家', lang: '阿拉伯语', who: '母语是阿拉伯语的人', ex: 'هل نمت؟|||你睡了吗？' },
    { k: 'he', c: '以色列', lang: '希伯来语', who: '以色列人', ex: 'אתה כבר ישן?|||你已经睡了吗？' },
    { k: 'fa', c: '伊朗', lang: '波斯语', who: '伊朗人', ex: 'خوابیدی؟|||你睡了吗？' },
    { k: 'hi', c: '印度', lang: '印地语', who: '印度人', ex: 'सो गए क्या?|||睡了吗？' },
    { k: 'id', c: '印度尼西亚', lang: '印尼语', who: '印度尼西亚人', ex: 'udah tidur belum?|||睡了没？' },
    { k: 'ms', c: '马来西亚', lang: '马来语', who: '马来西亚人', ex: 'dah tidur ke?|||睡了吗？' },
    { k: 'fil', c: '菲律宾', lang: '菲律宾语', who: '菲律宾人', ex: 'tulog ka na ba?|||你睡了吗？' },
    { k: 'mn', c: '蒙古国', lang: '蒙古语', who: '蒙古人', ex: 'унтсан уу?|||睡了吗？' },
    { k: 'uk', c: '乌克兰', lang: '乌克兰语', who: '乌克兰人', ex: 'ти вже спиш?|||你已经睡了吗？' },
    { k: 'hu', c: '匈牙利', lang: '匈牙利语', who: '匈牙利人', ex: 'alszol már?|||你已经睡了吗？' },
    { k: 'ro', c: '罗马尼亚', lang: '罗马尼亚语', who: '罗马尼亚人', ex: 'dormi deja?|||你已经睡了吗？' },
    { k: 'sw', c: '肯尼亚 / 坦桑尼亚', lang: '斯瓦希里语', who: '母语是斯瓦希里语的人', ex: 'umelala?|||你睡了吗？' },
];
// 设置里的选项：中文（不设置）+ 上面这些 + 自定义
const natShort = n => n.lang.replace('（', ' · ').replace('）', '');
const NAT_OPTS = [['zh', '中文'], ...NATS.map(n => [n.k, natShort(n)]), ['custom', '自定义']];
// 选项上显示的名字：语言 · 国家 / 地区
const natOptText = v => { const n = NATS.find(x => x.k === v); return n ? n.lang.replace(/（.*）/, '') + ' · ' + n.c : v === 'zh' ? '中文 · 中国' : '自定义'; };
const natOptHay = v => { const n = NATS.find(x => x.k === v); return n ? n.lang + n.c + n.who + v : v === 'zh' ? '中文中国普通话zh' : '自定义custom'; };
function sayZh(p) { return !!(p && !p.group && personEdit(p).sayZh); }
// TA的设定 一行的摘要：「韩语 · 双语」/「说中文」/「中文」
function natSum(p) { return sayZh(p) ? '说中文' : natLabel(p) + (natOf(p) ? ' · 双语' : ''); }
function biOn() { return S().bi !== false; }
function natRaw(p) { if (!p || p.group) return null; const n = personEdit(p).native; return n && n.k ? n : null; }
// 这个人是不是用户本人（用户的消息永远不动）
function natIsUser(p) { if (!p) return false; if (isOwnerP(p)) return !!(curChar() || {}).isMe; return !!p.isUser && !isUserAcct(); }
function natOf(p) {
    if (!biOn() || !p || p.group) return null;
    if (natIsUser(p) && !(natRaw(p) && natRaw(p).src === 'user')) return null;   // 1.5.3 用户在选语言页亲自选的照样生效
    natDetect(p);
    if (sayZh(p)) return null;
    const n = natRaw(p); if (!n || n.k === 'zh') return null;
    if (n.k === 'custom') { const nm = String(n.name || '').trim(); if (!nm || /^(中文|汉语|普通话|简体中文)$/.test(nm)) return null; return { k: 'custom', lang: nm, who: '母语是' + nm + '的人', ex: '' }; }
    return NATS.find(x => x.k === n.k) || null;
}
function natLabel(p) { const n = natRaw(p); if (!n || n.k === 'zh') return '中文'; if (n.k === 'custom') return String(n.name || '').trim() || '中文'; const o = NAT_OPTS.find(x => x[0] === n.k); return o ? o[1] : '中文'; }

/* ---------- 识别：角色卡 / 世界书 / 人物介绍里写了外国国籍或语言 ---------- */
const NAT_RE = {
    ko: [/(韩国|韓國|南韩)(人|籍|裔|出身|出生|长大|偶像|练习生|男团|女团)|韩裔|国籍[:：\s]*(韩国|韓國|南韩)|母语[是为:：\s]*(韩语|韩文|朝鲜语)|\b(is|a|an)\s+(south\s+)?korean\b|\bkorean[- ](man|woman|boy|girl|idol|national|citizen|born|american)\b|nationality[:：\s]*(south\s+)?korean?\b/i],
    ja: [/日本(人|籍|裔|出身|出生|长大)|日裔|国籍[:：\s]*日本|母语[是为:：\s]*(日语|日文)|\b(is|a|an)\s+japanese\b|\bjapanese[- ](man|woman|boy|girl|national|citizen|born)\b|nationality[:：\s]*japan(ese)?\b/i],
    'en-us': [/美国(人|籍|出身|出生|长大)|美籍|国籍[:：\s]*美国|\b(is|a|an)\s+american\b|\bamerican[- ](man|woman|boy|girl|citizen|born)\b|nationality[:：\s]*(american|usa?|united states)\b/i],
    'en-gb': [/英国(人|籍|出身|出生|长大)|英籍|国籍[:：\s]*英国|母语[是为:：\s]*英语|\b(is|a|an)\s+british\b|\bbritish[- ](man|woman|boy|girl|citizen|born)\b|\benglish(man|woman)\b|nationality[:：\s]*(british|uk|united kingdom)\b/i],
    fr: [/法国(人|籍|裔|出身|出生|长大)|法籍|国籍[:：\s]*法国|母语[是为:：\s]*法语|\b(is|a|an)\s+french\b|\bfrench(man|woman)\b|nationality[:：\s]*french?\b/i],
    de: [/德国(人|籍|裔|出身|出生|长大)|德籍|国籍[:：\s]*德国|母语[是为:：\s]*德语|\b(is|a|an)\s+german\b|nationality[:：\s]*german(y)?\b/i],
    es: [/(西班牙|墨西哥|阿根廷|智利|哥伦比亚)(人|籍|裔)|国籍[:：\s]*(西班牙|墨西哥|阿根廷)|母语[是为:：\s]*西班牙语|\b(is|a|an)\s+(spanish|mexican|argentinian|colombian)\b|nationality[:：\s]*(spanish|mexican)\b/i],
    ru: [/(俄罗斯|俄国)(人|籍|裔)|俄籍|国籍[:：\s]*俄罗斯|母语[是为:：\s]*俄语|\b(is|a|an)\s+russian\b|nationality[:：\s]*russian?\b/i],
    th: [/泰国(人|籍|裔|出身|出生|长大)|泰籍|国籍[:：\s]*泰国|母语[是为:：\s]*泰语|\b(is|a|an)\s+thai\b|nationality[:：\s]*thai(land)?\b/i],
    vi: [/越南(人|籍|裔|出身|出生|长大)|越籍|国籍[:：\s]*越南|母语[是为:：\s]*越南语|\b(is|a|an)\s+vietnamese\b|nationality[:：\s]*vietnam(ese)?\b/i],
};
const NAT_ZH = /母语[是为:：\s]*(中文|汉语|普通话)|国籍[:：\s]*中国|华裔|华人|中国人|中.{0,2}混血/;
const NAT_WEAK = /首尔|釜山|东京|大阪|京都|纽约|洛杉矶|旧金山|伦敦|巴黎|柏林|马德里|莫斯科|曼谷|河内|胡志明|混血|外国人|外籍|留学生|移民|国籍|欧美|\b(korea|japan|usa|america|england|london|paris|seoul|tokyo|moscow|bangkok)\b/i;
// 名字或正文里有大段外文文字：韩文 / 日文假名 / 西里尔 / 泰文
function natScript(t) {
    const n = re => (String(t).match(re) || []).length;
    if (n(/[\uac00-\ud7af]/g) >= 6) return 'ko';
    if (n(/[\u3040-\u30ff]/g) >= 6) return 'ja';
    if (n(/[\u0400-\u04ff]/g) >= 8) return 'ru';
    if (n(/[\u0e00-\u0e7f]/g) >= 6) return 'th';
    return '';
}
// 返回 { k, strong } 或 null
function natGuess(text) {
    const t = String(text || ''); if (!t.trim()) return null;
    const hits = Object.keys(NAT_RE).filter(k => NAT_RE[k].some(re => re.test(t)));
    const sc = natScript(t);
    if (hits.length === 1 || (sc && (!hits.length || hits.includes(sc)))) {
        const k = hits.length === 1 ? hits[0] : sc;
        return { k, strong: !NAT_ZH.test(t) };   // 「韩国华裔」「中韩混血」这类拿不准：交给 AI 判断
    }
    if (hits.length > 1) return { k: hits[0], strong: false };
    if (NAT_WEAK.test(t)) return { k: '', strong: false };
    return null;
}
// 「韩语」「Korean」「法文」……→ NATS 的 k；中文 → 'zh'；认不出 → ''
function natKey(s) {
    s = String(s || '').trim(); if (!s) return '';
    if (/粤|廣東話|广东话|cantonese|^yue/i.test(s)) return 'yue';
    if (/繁体|繁體|台湾|台灣|taiwan|zh-tw/i.test(s)) return 'zh-tw';
    if (/澳洲|澳大利亚|australia|en-au/i.test(s)) return 'en-au';
    if (/巴西|brazil|pt-br/i.test(s)) return 'pt-br';
    if (/葡萄牙|portug|^pt/i.test(s)) return 'pt';
    if (/意大利|italian|^it\b/i.test(s)) return 'it';
    if (/荷兰|dutch|^nl/i.test(s)) return 'nl';
    if (/瑞典|swedish|^sv/i.test(s)) return 'sv';
    if (/挪威|norwegian|^no\b/i.test(s)) return 'no';
    if (/丹麦|danish|^da\b/i.test(s)) return 'da';
    if (/芬兰|finnish|^fi\b/i.test(s)) return 'fi';
    if (/波兰|polish|^pl/i.test(s)) return 'pl';
    if (/捷克|czech|^cs/i.test(s)) return 'cs';
    if (/希腊|greek|^el\b/i.test(s)) return 'el';
    if (/土耳其|turkish|^tr\b/i.test(s)) return 'tr';
    if (/阿拉伯|arabic|^ar\b/i.test(s)) return 'ar';
    if (/希伯来|hebrew|以色列|^he\b/i.test(s)) return 'he';
    if (/波斯|伊朗|persian|farsi|^fa\b/i.test(s)) return 'fa';
    if (/印地|印度语|hindi|^hi\b/i.test(s)) return 'hi';
    if (/印尼|印度尼西亚|indonesian|^id\b/i.test(s)) return 'id';
    if (/马来|malay|^ms\b/i.test(s)) return 'ms';
    if (/菲律宾|他加禄|filipino|tagalog|^fil/i.test(s)) return 'fil';
    if (/蒙古|mongolian|^mn\b/i.test(s)) return 'mn';
    if (/乌克兰|ukrain|^uk\b/i.test(s)) return 'uk';
    if (/匈牙利|hungarian|^hu\b/i.test(s)) return 'hu';
    if (/罗马尼亚|romanian|^ro\b/i.test(s)) return 'ro';
    if (/斯瓦希里|swahili|^sw\b/i.test(s)) return 'sw';
    if (/中文|汉语|普通话|国语|chinese|mandarin|^zh/i.test(s)) return 'zh';
    if (/韩|朝鲜|korean|^ko/i.test(s)) return 'ko';
    if (/日|japanese|^ja/i.test(s)) return 'ja';
    if (/英式|英国|british|en-gb/i.test(s)) return 'en-gb';
    if (/英|english|美|american|en-us|^en/i.test(s)) return 'en-us';
    if (/法|french|^fr/i.test(s)) return 'fr';
    if (/德|german|^de/i.test(s)) return 'de';
    if (/西班牙|spanish|^es/i.test(s)) return 'es';
    if (/俄|russian|^ru/i.test(s)) return 'ru';
    if (/泰|thai|^th/i.test(s)) return 'th';
    if (/越南|vietnam|^vi/i.test(s)) return 'vi';
    return '';
}
function natSrcText(p) {
    if (isOwnerP(p) || (p.isUser && isUserAcct())) {
        const ch = charCard() || {}; const pe = personEdit(p);
        return [ch.name, ch.desc, ch.personality, ch.scenario, ch.world, wiText(ch.name), pe.setting, pe.origin].filter(Boolean).join('\n');
    }
    return [p.name, p.relation, p.intro, (p.tags || []).join(' '), p.setting, p.origin].filter(Boolean).join('\n');
}
// 第一次打开时识别一次（正则，很轻）；拿不准的机主再用当前 API 问一句（只问一次）
function natDetect(p) {
    if (!p || p.group || natIsUser(p)) return;
    const pe = personEdit(p);
    if (pe.native || pe.natChk) return;
    const g = natGuess(natSrcText(p));
    pe.natChk = 1;
    if (g && g.k && g.strong) { pe.native = { k: g.k, src: 'auto' }; saveData(); return; }
    saveData();
    if (g && (isOwnerP(p) || (p.isUser && isUserAcct()))) natAskAI(p);
}
async function natAskAI(p) {
    const pe = personEdit(p); if (pe.natAi) return; pe.natAi = 1; saveData();
    try {
        const ch = charCard() || { name: 'TA' };
        const j = await llmJSON('你是角色设定分析助手，只根据给出的资料判断，不要编造。', `【母语识别】下面是角色「${ch.name}」的资料。判断TA的母语（平时说的语言）是不是中文。只有资料明确写了TA是外国人、外国国籍或母语是外语时才算外语；只是去过外国、喜欢外国文化、资料用英文写的，都算中文。
${clip(natSrcText(p), 3000)}
JSON：{"native":"中文 / 韩语 / 日语 / 英语（美式）/ 英语（英式）/ 法语 / 德语 / 西班牙语 / 俄语 / 泰语 / 越南语 / 其他语言名","sure":true或false}`, 200);
        const k = natKey(j && j.native);
        if (pe.native) return;   // 用户这期间自己设过了
        if (k && k !== 'zh' && j.sure !== false) { pe.native = { k, src: 'ai' }; saveData(); natRefresh(); }
        else if (!k && j && j.native && j.sure !== false && !/中/.test(j.native)) { pe.native = { k: 'custom', name: clip(String(j.native), 10).replace(/…$/, ''), src: 'ai' }; saveData(); natRefresh(); }
    } catch (e) { console.warn('[捡手机] 母语识别', e); }
}
function natRefresh() { try { stack.forEach(e => { if (e.el._refresh) e.el._refresh(); }); } catch (e) { /* ignore */ } }
// 打开手机时：识别机主（和登自己号时的当前角色）
function natBoot() { try { if (!D || !biOn()) return; natOf(personById('owner')); (D.contacts || []).forEach(c => { if (c.isUser) natOf(c); }); } catch (e) { console.warn('[捡手机] 母语', e); } }
// 生成联系人时模型给的 native 字段
function natFromGen(p, s) { if (!p || p.isUser) return; const k = natKey(s); p.natChk = 1; if (k && k !== 'zh') p.native = { k, src: 'ai' }; else if (!k && s && !/中/.test(s) && String(s).trim().length <= 10) p.native = { k: 'custom', name: String(s).trim(), src: 'ai' }; }

/* ---------- 提示词 ---------- */
// 一段聊天里说话的人：私聊 = 对方 + 机主；群聊 = 群成员 + 机主
function natSpeakers(c) {
    const out = []; const add = (p, nm) => { const n = natOf(p); if (n) out.push({ name: nm, n }); };
    if (!c) return out;
    if (c.group) (c.members || []).forEach(m => { const p = personByName(m); if (p) add(p, m); });
    else add(c, c.name);
    add(personById('owner'), '我');
    return out;
}
function natLine(sp) {
    const { name, n } = sp; const who = name === '我' ? `“我”（${(curChar() || {}).name || '机主'}）` : `「${name}」`;
    const ex = n.ex ? `，例如：${name}：${n.ex}` : '';
    return `· ${who}是${n.who}，母语是${n.lang}，平时只说${n.lang}：TA的每一条文字消息都用${n.lang}写（口语、自然、符合人设和年龄，不要突然改说中文），并在同一行加「|||」再写这条的简体中文翻译，格式：说话人：原文|||中文翻译${ex}。`;
}
function natRule(c, opt) {
    let sps = natSpeakers(c);
    if (opt && opt.noMe) sps = sps.filter(x => x.name !== '我');
    if (!sps.length) return '';
    return `【语言｜最高优先级】\n${sps.map(natLine).join('\n')}\n· 每一条都要有「|||」和中文翻译，翻译要自然、像人话；其他人照常说中文，不加翻译。\n· 图片、表情包、红包、转账、位置这些特殊消息照旧用中文写，不用翻译。`;
}
// 1.4.4 兜底：没识别出母语时也提醒模型——人物说什么语言看角色卡 / 世界书，外国人物别默认说中文
function langFallback() { return '【语言】每个人物说什么语言以角色卡、世界书和人物设定为准：设定里是外国人、母语不是中文的人物，就用TA自己的语言说话 / 写字（聊天、打电话、发帖、回帖都一样），不要默认改说中文；设定没写的照常说中文。'; }
// 朋友圈 / 评论：作者或评论人是外国人的，text 用母语，另给 tr
function natJSONRule(names) {
    const ps = [...new Set(names)].map(nm => { const p = nm === '我' ? personById('owner') : personByName(nm); const n = natOf(p); return n ? `「${nm}」→${n.lang}` : ''; }).filter(Boolean);
    if (!ps.length) return '';
    return `【语言｜最高优先级】这些人母语不是中文：${ps.join('、')}。他们写的 text（正文、评论）用自己的母语写，并多加一个 "tr" 字段写简体中文翻译；其他人照常用中文，不要 tr 字段。`;
}
// 把 {text, tr} 里的翻译理顺（模型也可能把「原文|||中文」塞在 text 里）
function natFixTr(o, who) {
    if (!o || typeof o.text !== 'string') return o;
    const p = who === '我' ? personById('owner') : personByName(who);
    if (!natOf(p)) { delete o.tr; o.text = o.text.replace(/\s*\|{3}.*$/, ''); return o; }
    const sp = splitNat(o.text);
    if (sp) { o.text = stripNarr(sp[0]); o.tr = o.tr || stripNarr(sp[1]); }
    if (o.tr) o.tr = stripNarr(String(o.tr)); if (!o.tr) delete o.tr;
    return o;
}

/* ---------- 解析：各种分隔写法都认 ---------- */
const NAT_SEP = /\s*(?:\|{2,}|｜{2,}|\|｜|｜\|)\s*/g;
function natNorm(t) { return String(t || '').replace(NAT_SEP, '|||'); }
function hanN(s) { return (String(s).match(/[\u4e00-\u9fff]/g) || []).length; }
function isZh(s) {
    s = String(s || ''); const h = hanN(s); if (h < 1) return false;
    if (/[\u3040-\u30ff\uac00-\ud7af\u1100-\u11ff\u0e00-\u0e7f\u0400-\u04ff]/.test(s)) return false;
    return (s.match(/[A-Za-z]/g) || []).length <= Math.max(2, h * 0.6);
}
function splitNat(txt) {
    const t = natNorm(txt).trim();
    const i = t.indexOf('|||');
    if (i >= 0) { const a = t.slice(0, i).trim(), b = t.slice(i + 3).replace(/\|{3}/g, ' ').trim(); if (a && b) return [a, b]; return null; }
    const m = /^(.*\S)\s*[（(]([^（）()]{1,200})[）)]\s*$/.exec(t); if (m && isZh(m[2]) && !isZh(m[1])) return [m[1].trim(), m[2].trim()];
    const m2 = /^(.*\S)\s+[|｜/／]\s+(.+)$/.exec(t); if (m2 && isZh(m2[2]) && !isZh(m2[1])) return [m2[1].trim(), m2[2].trim()];
    return null;
}
// parseLog 用：这一行的说话人要不要按双语拆
function natParseOpt(c) {
    if (!biOn() || !c) return null;
    const owner = natOf(personById('owner'));
    const one = !c.group ? natOf(c) : null;
    const memo = {};
    const f = (who, isMe) => {
        if (isMe) return !!owner;
        if (!c.group) return !!one || !!natOf(personByName(who));
        if (!(who in memo)) memo[who] = !!natOf(personByName(who));
        return memo[who];
    };
    return (owner || one || (c.group && (c.members || []).some(m => f(m, false)))) ? f : null;
}
const TR_WHO = /^(翻译|中文|译文|中文翻译|译|translation|中译)$/i;

/* ---------- 显示 ---------- */
function trBubble(x) {
    return `<div class="pp-bb pp-bi${x.trHide ? ' pp-trh' : ''}">${esc(x.text)}${x.trHide ? '<em class="pp-trf">译</em>' : ''}<div class="pp-tr">${esc(x.tr)}</div></div>`;
}
// 点气泡：收起 / 展开这一条的翻译
function bindTrToggle(pg, c, draw) {
    pg.querySelector('.pp-chat-inner').addEventListener('click', e => {
        if (pg._sel) return;
        const b = e.target.closest('.pp-bi'); if (!b) return;
        const row = b.closest('[data-i]'); if (!row) return;
        const x = (c.log || [])[+row.dataset.i]; if (!x || !x.tr) return;
        x.trHide = !x.trHide; saveData(); draw();
    });
}

/* ---------- 设置：TA的设定 / 编辑人物 ---------- */
// 1.3.5：选母语改成单独一页（和「所在地区」同款：顶部搜索 + 可滚动列表，当前项高亮）
const natTip = () => biOn() ? '母语不是中文时，TA会用母语发消息，每条带中文翻译（点气泡可收起单条翻译）；想让TA直接说中文就打开「让角色说中文」' : '「设置」里的双语翻译总开关已关闭，现在所有人都说中文';
const natValLabel = n => { if (!n || !n.k || n.k === 'zh') return '中文'; if (n.k === 'custom') return String(n.name || '').trim() || '中文'; return natOptText(n.k); };
// 编辑人物页：一行「角色母语 ›」+「让角色说中文」开关；点了才打开选择页，保存时一起存
function natRowHTML(p) {
    const n = natRaw(p) || { k: 'zh' };
    return `<div class="pp-f-row pp-ep-nat"><span>角色母语</span><button type="button" class="pp-nat-open"><b class="pp-nat-cur">${esc(natValLabel(n))}</b><i>${I.chevR}</i></button></div><small class="pp-nat-tip">${natTip()}</small>
<div class="pp-f-row pp-zh-row"><span>让角色说中文</span><label class="pp-switch"><input type="checkbox" class="pp-zh-t" ${sayZh(p) ? 'checked' : ''}><i></i></label></div>`;
}
function bindNatRow(pg, p) {
    let val = natRaw(p) || { k: 'zh' };
    const zt = pg.querySelector('.pp-zh-t');
    pg.querySelector('.pp-nat-open').addEventListener('click', () => openNatPage(p, { cur: val, pick: v => { val = v; pg.querySelector('.pp-nat-cur').textContent = natValLabel(v); } }));
    const f = () => ({ ...val, src: 'user' });
    f.zh = () => !!(zt && zt.checked);
    return f;
}
function setSayZh(p, on) { const pe = personEdit(p); if (!!pe.sayZh === !!on) return; pe.sayZh = !!on; saveData(); }
function setNative(p, val) {
    const pe = personEdit(p); const old = JSON.stringify(natRaw(p) || { k: 'zh' });
    pe.native = val; pe.natChk = 1; pe.langSet = 1; saveData();
    const now = JSON.stringify(natRaw(p));
    return old.replace(/,"src":"\w+"/, '') !== now.replace(/,"src":"\w+"/, '');
}
// TA的设定 里的「角色母语」：直接打开选择页，选了就保存
function openNatPick(p, after) { openNatPage(p, { after }); }
function openNatList(p, after) { openNatPage(p, { after }); }
/* 选择页。opt.pick(val)：编辑人物页用，只把选中的值交回去；没有 pick 就直接保存（并带「让角色说中文」开关） */
function openNatPage(p, opt = {}) {
    push((pg, entry) => {
        if (opt.after) entry.onPop = opt.after;
        const direct = !opt.pick;
        let cur = opt.cur || natRaw(p) || { k: 'zh' };
        pg.classList.add('pp-gray', 'pp-natpg');
        pg.innerHTML = `${header('角色母语')}<div class="pp-natpg-top">${direct ? `<div class="pp-set-card pp-natpg-zh"><div class="pp-set-row"><span>让角色说中文</span><label class="pp-switch"><input type="checkbox" class="pp-zh-t" ${sayZh(p) ? 'checked' : ''}><i></i></label></div></div>` : ''}<input type="search" class="pp-mdd-q pp-nat-q" placeholder="搜索语言 / 国家，比如：巴西、粤语" autocomplete="off"></div><div class="pp-scroll pp-nat-list"></div>`;
        bindBack(pg);
        const list = pg.querySelector('.pp-nat-list'), q = pg.querySelector('.pp-nat-q');
        const exOf = v => { const n = NATS.find(x => x.k === v); return n ? n.ex.split('|||')[0] : v === 'zh' ? '不翻译，直接说中文' : (cur.k === 'custom' && cur.name ? '当前：' + cur.name : '自己填语言名'); };
        const draw = () => {
            const t = q.value.trim().toLowerCase(); const k = cur.k || 'zh';
            const opts = NAT_OPTS.filter(([v]) => !t || natOptHay(v).toLowerCase().indexOf(t) >= 0);
            list.innerHTML = opts.map(([v]) => `<button type="button" class="pp-mdd-i pp-nat-i ${v === k ? 'pp-on' : ''}" data-v="${v}"><span>${esc(natOptText(v))}</span><em>${esc(exOf(v))}</em></button>`).join('') || '<div class="pp-mdd-empty">没有匹配的语言</div>';
        };
        draw();
        requestAnimationFrame(() => { const c0 = list.querySelector('.pp-on'); if (c0) list.scrollTop = c0.offsetTop - list.clientHeight / 2 + c0.offsetHeight / 2; });
        q.addEventListener('input', draw);
        const zt = pg.querySelector('.pp-zh-t');
        if (zt) zt.addEventListener('change', () => { setSayZh(p, zt.checked); toast(zt.checked ? '已开启：TA直接说中文，不带翻译' : '已关闭「让角色说中文」'); });
        list.addEventListener('click', async e => {
            const b = e.target.closest('.pp-nat-i'); if (!b) return;
            const v = b.dataset.v; let val = { k: v, src: 'user' };
            if (v === 'custom') { const r = await dialog({ title: '自定义母语', fields: [{ k: 'v', ph: '语言，比如：粤语 / 意大利语', val: cur.k === 'custom' ? cur.name || '' : '' }], ok: '确定' }); if (!r || !r.v.trim()) return; val = { k: 'custom', name: r.v.trim().slice(0, 10), src: 'user' }; }
            cur = val; draw();
            if (direct) { if (setNative(p, val)) { const n = natOf(p); toast(n ? `已设置：TA之后会说${n.lang}，附中文翻译` : biOn() ? '已改回中文' : '已保存（双语翻译总开关是关的）'); } }
            else opt.pick(val);
            setTimeout(() => { if (pg.isConnected && stack.length && stack[stack.length - 1].el === pg) pop(); }, 180);
        });
    });
}
// 空间里的文字：「原文|||中文」一行一行显示，翻译是原文下面的灰色小字
function spaceTextHTML(t) {
    t = String(t || '');
    if (!t.includes('|||')) return `<div class="pp-pre">${esc(t)}</div>`;
    return `<div class="pp-pre pp-sp-bi">${t.split('\n').map(l => { const [a, b] = l.split('|||'); return `<div>${esc(a)}</div>${b && biOn() ? `<div class="pp-sp-tr">${esc(b.trim())}</div>` : ''}`; }).join('')}</div>`;
}

/* ---------- 1.5.3 进聊天先选语言（没选过、还没生成聊天记录时），选完才生成 ---------- */
const LANG_FIRST = [['zh', '中文'], ['en-us', 'English'], ['ja', '日本語'], ['ko', '한국어'], ['fr', 'Français'], ['de', 'Deutsch'], ['es', 'Español'], ['ru', 'Русский'], ['custom', '其他（自己填）'], ['auto', 'AI按角色卡判断']];
function needLangPick(c) {
    if (!c || c.group || (c.log && c.log.length)) return false;
    const pe = personEdit(c); if (pe.langSet) return false;
    return !(pe.native && pe.native.src === 'user');
}
function langPickHTML(c) {
    return `<div class="pp-lpick"><div class="pp-lpick-t">「${esc(dn(c))}」用什么语言聊天？</div><div class="pp-lpick-s">选好后才会生成聊天记录；非中文会附中文翻译。之后可在「TA的设定 → 角色母语」里改</div><div class="pp-lpick-g">${LANG_FIRST.map(([k, t]) => `<button type="button" class="pp-lpick-b${k === 'auto' ? ' pp-lpick-ai' : ''}" data-k="${k}">${esc(t)}</button>`).join('')}</div></div>`;
}
// AI 按角色卡 / 人物资料判断语言（任何联系人都能用）
async function natAuto(p) {
    const pe = personEdit(p);
    const src = natSrcText(p);
    const g = natGuess(src);
    if (g && g.k && g.strong) { pe.native = { k: g.k, src: 'user' }; pe.natChk = 1; pe.langSet = 1; saveData(); return; }
    try {
        const ch = charCard() || {};
        const j = await llmJSON('你是角色设定分析助手，只根据给出的资料判断，不要编造。', `【语言判断】判断人物「${p.name}」平时聊天用什么语言。资料明确写了是外国人 / 外国国籍 / 母语是外语才算外语，否则算中文。
人物资料：${clip(src, 2000)}
角色卡：${[ch.name, ch.desc, ch.personality, ch.scenario, wiText(ch.name)].filter(Boolean).join('\n')}
JSON：{"native":"中文 / 韩语 / 日语 / 英语（美式）/ 英语（英式）/ 法语 / 德语 / 西班牙语 / 俄语 / 其他语言名"}`, 200);
        const s = j && j.native; const k = natKey(s);
        if (k && k !== 'zh') pe.native = { k, src: 'user' };
        else if (!k && s && !/中/.test(s) && String(s).trim().length <= 10) pe.native = { k: 'custom', name: String(s).trim(), src: 'user' };
        else pe.native = { k: 'zh', src: 'user' };
    } catch (e) { pe.native = pe.native || { k: 'zh', src: 'user' }; }
    pe.natChk = 1; pe.langSet = 1; saveData();
}
// 返回 true = 已选好；用户点了才 resolve
function langPickFirst(c, body, introHTML) {
    return new Promise(res => {
        body.innerHTML = introHTML + langPickHTML(c);
        const box = body.querySelector('.pp-lpick');
        box.addEventListener('click', async e => {
            const b = e.target.closest('.pp-lpick-b'); if (!b || box._busy) return;
            const k = b.dataset.k; const pe = personEdit(c);
            if (k === 'custom') {
                const r = await dialog({ title: '自定义语言', fields: [{ k: 'v', ph: '比如：意大利语 / 粤语', val: '' }], ok: '确定' });
                if (!r || !r.v.trim()) return;
                pe.native = { k: 'custom', name: r.v.trim().slice(0, 10), src: 'user' };
            } else if (k === 'auto') { box._busy = 1; b.textContent = '判断中…'; await natAuto(c); }
            else pe.native = { k, src: 'user' };
            if (k !== 'zh' && pe.sayZh) pe.sayZh = false;
            pe.natChk = 1; pe.langSet = 1; saveData();
            if (k === 'auto') { const n = natOf(c); toast(n ? `AI判断：${n.lang}（附中文翻译）` : 'AI判断：中文'); }
            res(true);
        });
    });
}

/* ---------- 1.5.3 聊天兜底补译：外语行漏了翻译 → 一次批量补译，存进消息（缓存，不重复调） ---------- */
function chatTrWho(c, x) {
    if (!biOn() || !x || x.t !== 'msg' || x.k !== 'text' || x.tr || !x.text) return false;
    if (x.me) return !!natOf(personById('owner'));
    const p = c.group ? personByName(x.from) : c;
    if (p && !p.group && sayZh(p)) return false;
    return true;
}
function chatMissing(c) { const m = []; (c.log || []).forEach((x, i) => { if (chatTrWho(c, x) && fForeign(x.text) && x.trTry !== x.text.length) m.push(i); }); return m; }
async function chatFillTr(c) {
    const idx = chatMissing(c).slice(-40); if (!idx.length) return 0;
    const lg = c.log; const items = idx.map(i => lg[i]);
    items.forEach(x => { x.trTry = x.text.length; });
    let j; try { j = await llmJSON('你是翻译。把每一条外语聊天消息逐条翻成自然、口语的简体中文，条数和顺序不变，不要解释。', `${items.map((x, i) => `${i + 1}. ${String(x.text).replace(/\n+/g, ' / ')}`).join('\n')}\nJSON 数组（${items.length} 个字符串，按编号顺序）：["第1条的中文翻译", ...]`, Math.min(3000, 300 + items.reduce((a, x) => a + x.text.length, 0) * 2)); } catch (e) { items.forEach(x => { delete x.trTry; }); throw e; }
    const arr = Array.isArray(j) ? j : (j && (j.list || j.tr || j.items)) || [];
    let n = 0;
    items.forEach((x, i) => { const t = arr[i] && stripNarr(String(arr[i])).replace(/^\d+[.、]\s*/, ''); if (t && !x.tr) { x.tr = t; n++; } });
    saveData();
    return n;
}

/* ===== 40_people.js ===== */
/* ---------------- 人物 tab ---------------- */
let peopleSub = 'ai';
function tabPeople(page) {
    page.innerHTML = `<div class="pp-tophd pp-tophd-tabs"><div class="pp-ptabs">${[['ai', 'AI人物'], ['kl', '角色扩列'], ['xxf', '香香饭']].map(([k, n]) => `<button type="button" class="pp-ptab ${peopleSub === k ? 'pp-on' : ''}" data-k="${k}">${n}</button>`).join('')}</div><div class="pp-tophd-r"><button type="button" class="pp-ib pp-people-plus" aria-label="添加">${I.plus}</button></div></div><div class="pp-psub"></div>`;
    page.querySelectorAll('.pp-ptab').forEach(b => b.addEventListener('click', () => { peopleSub = b.dataset.k; tabPeople(page); }));
    page.querySelector('.pp-people-plus').addEventListener('click', () => {
        if (peopleSub === 'xxf') return newPost(page);
        openCreateCard();
    });
    const box = page.querySelector('.pp-psub');
    if (peopleSub === 'ai') drawAiPeople(box);
    else if (peopleSub === 'kl') drawKuolie(box);
    else drawXxf(box);
}
function drawAiPeople(box) {
    box.innerHTML = `<button type="button" class="pp-search">${I.search}<span>点击搜索人物</span></button><div class="pp-plist"></div>`;
    const list = box.querySelector('.pp-plist');
    const draw = (q) => {
        const ps = allPeople().filter(p => !q || p.name.includes(q) || dn(p).includes(q) || (p.intro || '').includes(q) || (p.relation || '').includes(q));
        list.innerHTML = ps.map(p => `<button type="button" class="pp-pi" data-id="${p.id}">${avatarHTML(p, 'pp-av88 pp-sq')}<div class="pp-pi-m"><b>${esc(dn(p))}${genderBadge(p.gender)}</b><p>${esc(p.owner ? (curChar() || {}).desc || '' : [p.relation, p.intro].filter(Boolean).join('｜'))}</p></div></button>`).join('') || '<div class="pp-empty">没有找到</div>';
        list.querySelectorAll('.pp-pi').forEach(b => b.addEventListener('click', () => openPerson(b.dataset.id)));
    };
    box.querySelector('.pp-search').addEventListener('click', async () => {
        const r = await dialog({ title: '搜索人物', fields: [{ k: 'q', ph: '名字 / 关系 / 关键词' }], ok: '搜索' });
        if (r) draw(r.q);
    });
    lazy(list, () => !!D.contacts, () => once('contacts:' + DKEY, genContacts), () => draw(''), 'list');
}
function genderBadge(g) {
    if (g === '男') return '<span class="pp-gd pp-gd-m">♂</span>';
    if (g === '女') return '<span class="pp-gd pp-gd-f">♀</span>';
    return '';
}

/* ---------------- 人物详情 ---------------- */
const WORLD_ICON = {
    browse: '<svg viewBox="0 0 48 48"><circle cx="24" cy="16" r="8" fill="#ffc3d6"/><circle cx="15" cy="25" r="8" fill="#ffb0c8"/><circle cx="33" cy="25" r="8" fill="#ffb0c8"/><circle cx="19" cy="34" r="8" fill="#ff9fbc"/><circle cx="29" cy="34" r="8" fill="#ff9fbc"/><circle cx="24" cy="26" r="5.5" fill="#ffe27a"/></svg>',
    spend: '<svg viewBox="0 0 48 48"><rect x="6" y="13" width="36" height="25" rx="7" fill="#ffcf5a"/><rect x="6" y="13" width="36" height="8" rx="4" fill="#f5b83a"/><rect x="28" y="22" width="14" height="10" rx="5" fill="#fff3c4"/><circle cx="34" cy="27" r="2.3" fill="#f5b83a"/></svg>',
    loc: '<svg viewBox="0 0 48 48"><path d="M8 27l30-14c3-1.3 5 1.5 3 3.5L22 35l-2 8-5-7-8-3c-2-.8-1.6-5 1-6z" fill="#8ecbff"/><path d="M22 35l-2 8-5-7z" fill="#5aa9f0"/></svg>',
    note: '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="27" height="34" rx="5" fill="#ffd07a"/><rect x="15" y="12" width="19" height="25" rx="3" fill="#fff6dc"/><path d="M19 19h11M19 24h11M19 29h7" stroke="#f0b24a" stroke-width="2.4" stroke-linecap="round"/></svg>',
    mail: '<svg viewBox="0 0 48 48"><path d="M30 8a14 14 0 1 0 8 24A12 12 0 0 1 30 8z" fill="#ffd66b"/><circle cx="35" cy="13" r="2" fill="#ffe9a8"/><circle cx="40" cy="20" r="1.5" fill="#ffe9a8"/></svg>',
    mood: '<svg viewBox="0 0 48 48"><path d="M24 40S9 31 9 19.5A8 8 0 0 1 24 15a8 8 0 0 1 15 4.5C39 31 24 40 24 40z" fill="#ff8a9c"/><path d="M17 17c1.5-2 3.5-2.5 5-2" stroke="#ffd0d8" stroke-width="2.4" stroke-linecap="round"/></svg>',
    // 1.4.2 新卡片
    diary: '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="5" fill="#c9a8ff"/><rect x="11" y="7" width="7" height="34" rx="3.5" fill="#a987f0"/><path d="M28 28.5s-5.5-3.3-5.5-6.8a2.8 2.8 0 0 1 5.5-1 2.8 2.8 0 0 1 5.5 1c0 3.5-5.5 6.8-5.5 6.8z" fill="#f4ecff"/></svg>',
    search: '<svg viewBox="0 0 48 48"><circle cx="21" cy="21" r="12" fill="#9fd8ff"/><circle cx="21" cy="21" r="7.5" fill="#e3f4ff"/><path d="M30 30l9 9" stroke="#5aa9f0" stroke-width="5.5" stroke-linecap="round"/><path d="M17 18a5 5 0 0 1 4-3" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>',
    cart: '<svg viewBox="0 0 48 48"><path d="M6 10h5l4.5 20h21l4-14H14" fill="none" stroke="#ff9f5a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 16h25l-4 14H17.3z" fill="#ffc28f"/><circle cx="19" cy="37" r="3.4" fill="#ff9f5a"/><circle cx="33" cy="37" r="3.4" fill="#ff9f5a"/></svg>',
    takeout: '<svg viewBox="0 0 48 48"><path d="M10 17h28l-2.6 22a3 3 0 0 1-3 2.6H15.6a3 3 0 0 1-3-2.6z" fill="#ffd36b"/><path d="M17 17v-3a7 7 0 0 1 14 0v3" fill="none" stroke="#f0a93a" stroke-width="3" stroke-linecap="round"/><rect x="8" y="15" width="32" height="5" rx="2.5" fill="#f5b83a"/><circle cx="24" cy="29" r="4.5" fill="#ff8a6b"/></svg>',
    calls: '<svg viewBox="0 0 48 48"><path d="M15.5 8.5l5 1.2 2.6 7.6-3.6 3.2a20 20 0 0 0 8 8l3.2-3.6 7.6 2.6 1.2 5c.4 1.8-.8 3.5-2.6 3.7C24 37.4 10.6 24 11.8 11.1c.2-1.8 1.9-3 3.7-2.6z" fill="#7dd8a0"/><path d="M28 9a11 11 0 0 1 11 11M28 15a5 5 0 0 1 5 5" stroke="#4fbf7c" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>',
    steps: '<svg viewBox="0 0 48 48"><ellipse cx="17" cy="17" rx="6" ry="9" fill="#7fe0d4"/><ellipse cx="17" cy="31.5" rx="4.2" ry="3.4" fill="#7fe0d4"/><ellipse cx="31" cy="22" rx="6" ry="9" fill="#4fcabb"/><ellipse cx="31" cy="36.5" rx="4.2" ry="3.4" fill="#4fcabb"/></svg>',
    express: '<svg viewBox="0 0 48 48"><path d="M24 6l16 8v20l-16 8-16-8V14z" fill="#f5c27a"/><path d="M8 14l16 8 16-8M24 22v20" stroke="#d99a45" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M15 10.5l16 8" stroke="#fff3df" stroke-width="3" stroke-linecap="round"/></svg>',
    alarm: '<svg viewBox="0 0 48 48"><circle cx="24" cy="26" r="14" fill="#ff9e8a"/><circle cx="24" cy="26" r="10" fill="#fff1ec"/><path d="M24 20v6.5l4 2.5" stroke="#ff7a62" stroke-width="2.8" stroke-linecap="round" fill="none"/><path d="M9 13l6-5M39 13l-6-5" stroke="#ff7a62" stroke-width="3.4" stroke-linecap="round"/></svg>',
    draft: '<svg viewBox="0 0 48 48"><path d="M9 11.5A3.5 3.5 0 0 1 12.5 8h23A3.5 3.5 0 0 1 39 11.5v17a3.5 3.5 0 0 1-3.5 3.5H20l-8 7v-7h.5A3.5 3.5 0 0 1 9 28.5z" fill="#9ccfff"/><path d="M16 17h16M16 23h9" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 3"/><path d="M33 36l7-7 3 3-7 7h-3z" fill="#5aa9f0"/></svg>',
    music: '<svg viewBox="0 0 48 48"><path d="M19 33V12l20-4v21" fill="none" stroke="#b18cff" stroke-width="3.6" stroke-linejoin="round"/><path d="M19 12l20-4v6l-20 4z" fill="#b18cff"/><ellipse cx="14.5" cy="34" rx="6" ry="4.8" fill="#d2b8ff"/><ellipse cx="34.5" cy="30" rx="6" ry="4.8" fill="#d2b8ff"/></svg>',
};
function openPerson(id) {
    const p = personById(id);
    if (!p) return toast('找不到这个人物');
    push((pg) => {
        pg.classList.add('pp-white');
        let tab = 'world';
        pg.innerHTML = `${header('', { right: `<button type="button" class="pp-ib pp-pd-share">${I.shareBox}</button><button type="button" class="pp-ib pp-pd-menu">${I.menu}</button>` })}
<div class="pp-pd"><div class="pp-pd-top">${avatarHTML(p, 'pp-av88')}<div class="pp-pd-info"><b class="pp-pd-n">${esc(dn(p))}${genderBadge(p.gender)}</b><span class="pp-pd-id">人物ID:${String(1000000 + hash(p.id + p.name) % 8999999)} <button type="button" class="pp-ib pp-cp-id">${I.copy}</button></span></div><button type="button" class="pp-heart"><div class="pp-heart-i">${I.heartF}<span>${intimOf(p.id)}</span></div><em>亲密度</em></button></div>
<div class="pp-pd-tabs"><button type="button" class="pp-pd-tab pp-on" data-k="world">TA 的世界</button><button type="button" class="pp-pd-tab" data-k="set">TA的设定</button></div><div class="pp-pd-body"></div></div>`;
        bindBack(pg);
        const body = pg.querySelector('.pp-pd-body');
        const draw = () => {
            if (tab === 'world') {
                body.innerHTML = `<div class="pp-wbar"><span>共 ${WORLD_CARDS.length} 项 · 内容按角色生成</span><button type="button" class="pp-ypill pp-wgen-all">一键生成</button></div><div class="pp-wprog pp-hide"><div class="pp-wprog-bar"><i></i></div><span></span></div><div class="pp-wgrid">${WORLD_CARDS.map(w => `<button type="button" class="pp-wc" data-k="${w.k}"><div><b>${w.name}</b><span>${w.sub}</span></div><i class="pp-wc-ic">${WORLD_ICON[w.k]}</i><em class="pp-wc-st"></em></button>`).join('')}</div>`;
                body.querySelectorAll('.pp-wc').forEach(b => b.addEventListener('click', () => openWorldCard(p, b.dataset.k)));
                bindWorldAll(p, body);
                try { fortuneMount(p, body); } catch (e) { console.warn('[捡手机] 今日运势', e); }
            } else {
                drawSettingTab(p, body);
            }
        };
        draw();
        pg.querySelectorAll('.pp-pd-tab').forEach(b => b.addEventListener('click', () => { tab = b.dataset.k; pg.querySelectorAll('.pp-pd-tab').forEach(x => x.classList.toggle('pp-on', x === b)); draw(); }));
        pg.querySelector('.pp-heart').addEventListener('click', () => openIntimacy(p));
        pg._redraw = () => { const n = pg.querySelector('.pp-pd-n'); if (n) n.innerHTML = esc(p.owner ? ownerName() : p.name) + genderBadge(p.owner ? '' : p.gender); const h = pg.querySelector('.pp-heart-i span'); if (h) h.textContent = intimOf(p.id); const av = pg.querySelector('.pp-pd-top .pp-av'); if (av) av.outerHTML = avatarHTML(p.owner ? personById('owner') : p, 'pp-av88'); };
        pg.querySelector('.pp-cp-id').addEventListener('click', () => copyText(pg.querySelector('.pp-pd-id').textContent.replace(/[^\d]/g, '')));
        pg.querySelector('.pp-pd-share').addEventListener('click', () => shareSheet('分享文本', `${p.name}\n${p.owner ? clip((curChar() || {}).desc, 200) : [p.relation, p.intro].filter(Boolean).join('，')}`));
        pg.querySelector('.pp-pd-menu').addEventListener('click', () => actionSheet([
            { label: '👍点赞', fn: () => toast('点赞成功') },
            { label: '🦶踩一下', fn: () => toast('已收到你的反馈') },
            { label: '纠错', fn: () => { if (D.world[p.id]) delete D.world[p.id]; saveData(); toast('已清空TA的世界，点开卡片会重新生成'); } },
            { label: '举报', fn: () => toast('举报成功') },
            { label: '停止拟人化', danger: true, fn: () => toast('已停止拟人化') },
            ...(p.owner ? [{ label: '删除人物', danger: true, fn: () => toast('这是手机主人，不能删除') }] : [{ label: '删除人物', danger: true, fn: async () => { const ok = await dialog({ title: '删除人物', text: `确定删除「${p.name}」和TA的聊天记录吗？`, ok: '删除' }); if (!ok) return; D.contacts = (D.contacts || []).filter(x => x.id !== p.id); D.extra = (D.extra || []).filter(x => x.id !== p.id); saveData(); pop(); refreshTab(); toast('已删除'); } }]),
        ], { noCancel: true }));
    }, 'pp-white');
}
function worldItems(k, arr) {
    arr = arr || [];
    const t = x => `<time>${esc(x.time || '')}</time>`;
    const gt = '<i class="pp-wgo">›</i>';
    // 1.6.2 每一项都能点开详情（data-i）
    if (k === 'browse') return `<div class="pp-card">${arr.map((x, i) => `<div class="pp-wl pp-wtap" data-i="${i}"><span class="pp-wl-ic">${I.search}</span><div class="pp-wl-m"><b>${esc(x.title || '')}</b>${x.site ? `<small>${esc(x.site)}</small>` : ''}</div>${t(x)}${gt}</div>`).join('')}</div>`;
    if (k === 'spend') return `<div class="pp-card">${arr.map((x, i) => { const a = String(x.amount || ''); const plus = /^\+/.test(a); return `<div class="pp-wl pp-wtap" data-i="${i}"><div class="pp-wl-m"><b>${esc(x.item || '')}</b><small>${esc([x.category, x.time].filter(Boolean).join(' · '))}</small></div><span class="pp-amt ${plus ? 'pp-plus' : ''}">${esc(a)}</span>${gt}</div>`; }).join('')}</div>`;
    if (k === 'loc') return `<div class="pp-tl">${arr.map((x, i) => `<div class="pp-tl-i pp-wtap" data-i="${i}"><i></i><div><b>${esc(x.place || '')}</b><small>${esc([x.time, x.note].filter(Boolean).join(' · '))}</small></div></div>`).join('')}</div>`;
    if (k === 'note') return arr.map((x, i) => `<div class="pp-card pp-note pp-wtap" data-i="${i}"><b>${esc(x.title || '')}${x.tag ? `<em class="pp-wtag">${esc(x.tag)}</em>` : ''}</b><p class="pp-w2l">${esc(x.content || '')}</p>${t(x)}</div>`).join('');
    if (k === 'mail') return arr.map((x, i) => `<div class="pp-card pp-mail pp-wtap" data-i="${i}"><div class="pp-mail-h"><b>${esc(x.from || '')}</b>${t(x)}</div><div class="pp-mail-s">${esc(x.subject || '')}</div><p class="pp-w2l">${esc(x.content || '')}</p></div>`).join('');
    const v142 = worldItems142(k, arr); if (v142) return v142;
    if (k === 'mood') return `<div class="pp-card">${arr.map((x, i) => `<div class="pp-wl pp-mood pp-wtap" data-i="${i}"><div class="pp-wl-m"><b>${esc(x.mood || '')}<em>${esc(String(x.score == null ? '' : x.score))}</em></b><div class="pp-bar"><i style="width:${clamp(+x.score || 0, 0, 100)}%"></i></div><p>${esc(x.text || '')}</p></div>${t(x)}</div>`).join('')}</div>`;
    return '';
}

/* ---------------- 角色扩列 ---------------- */
let matches = [];
function drawKuolie(box) {
    const ch = curChar() || { name: 'TA' };
    const orbit = [...(D.extra || []), ...(D.contacts || [])].slice(0, 6);
    const pos = [[12, 30], [84, 22], [90, 64], [8, 70], [50, 4], [50, 96]];
    box.innerHTML = `<div class="pp-orbit"><div class="pp-orb1"></div><div class="pp-orb2"></div>
${orbit.map((p, i) => `<button type="button" class="pp-orb-av" style="left:${pos[i][0]}%;top:${pos[i][1]}%" data-id="${p.id}">${avatarHTML(p, 'pp-av44')}</button>`).join('')}
<i class="pp-orb-dot" style="left:30%;top:9%"></i><i class="pp-orb-dot" style="left:76%;top:86%"></i><i class="pp-orb-dot pp-sm" style="left:20%;top:84%"></i><i class="pp-orb-dot pp-sm" style="left:93%;top:44%"></i>
<div class="pp-orb-c"><div class="pp-orb-tip">当前角色</div><button type="button" class="pp-orb-me">${avatarHTML({ owner: true, name: ch.name }, 'pp-av96')}<span class="pp-orb-plus">${I.plus}</span></button><b>点击添加扩列角色</b></div></div>
<div class="pp-match"></div>
<div class="pp-kl-foot"><button type="button" class="pp-ybtn pp-find">寻找同频角色</button></div>`;
    box.querySelectorAll('.pp-orb-av').forEach(b => b.addEventListener('click', () => openPerson(b.dataset.id)));
    box.querySelector('.pp-orb-me').addEventListener('click', openCreateCard);
    const mb = box.querySelector('.pp-match');
    const drawM = () => {
        mb.innerHTML = matches.map(m => `<div class="pp-mc">${avatarHTML(m, 'pp-av54')}<div class="pp-mc-m"><b>${esc(m.name)}${genderBadge(m.gender)}</b><div class="pp-tags">${m.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div><p>${esc(m.intro)}</p></div><button type="button" class="pp-ypill" data-id="${m.id}">添加</button></div>`).join('');
        mb.querySelectorAll('.pp-ypill').forEach(b => b.addEventListener('click', () => {
            const m = matches.find(x => x.id === b.dataset.id); if (!m) return;
            D.extra = [m, ...(D.extra || [])]; matches = matches.filter(x => x !== m); saveData();
            toast('添加成功', true); drawKuolie(box);
        }));
    };
    drawM();
    box.querySelector('.pp-find').addEventListener('click', async () => {
        mb.innerHTML = skeleton('list', 3);
        try { const r = await once('match', genMatches); if (r) matches = r; } catch (e) { toast(e.message); }
        drawM();
    });
}
const KL_TAGS = ['温柔', '高冷', '毒舌', '话痨', '社恐', '腹黑', '学霸', '运动系', '文艺', '夜猫子', '吃货', '游戏宅', '傲娇', '年下', '年上', '同担', '树洞', '搭子'];
function openCreateCard() {
    push((pg) => {
        pg.classList.add('pp-white');
        const sel = new Set();
        let avatar = '';
        pg.innerHTML = `${header('创建扩列卡片', { right: '<button type="button" class="pp-hd-txt pp-done">+完成</button>' })}<div class="pp-scroll pp-form">
<div class="pp-f-av"><label class="pp-f-avbox"><span class="pp-f-avimg">${TABI.people}</span><input type="file" accept="image/*" hidden></label><span class="pp-f-up">上传照片</span></div>
<div class="pp-f-row"><span>昵称</span><input class="pp-f-in pp-kl-name" placeholder="请输入昵称"><em class="pp-cnt">0字</em></div>
<div class="pp-f-row pp-f-rowc"><span>点击选择剧组</span><span class="pp-chev">${I.chevR}</span></div>
<div class="pp-f-row pp-f-col"><span>扩列标签</span><div class="pp-chips">${KL_TAGS.map(t => `<button type="button" class="pp-chip" data-t="${t}">${t}</button>`).join('')}</div></div>
<div class="pp-f-row pp-f-col"><span>简介</span><textarea class="pp-f-ta pp-kl-intro" placeholder="简单介绍一下TA吧"></textarea></div></div>`;
        bindBack(pg);
        const nm = pg.querySelector('.pp-kl-name');
        nm.addEventListener('input', () => { pg.querySelector('.pp-cnt').textContent = `${nm.value.length}字`; });
        pg.querySelectorAll('.pp-chip').forEach(b => b.addEventListener('click', () => { if (sel.has(b.dataset.t)) sel.delete(b.dataset.t); else if (sel.size < 4) sel.add(b.dataset.t); b.classList.toggle('pp-on', sel.has(b.dataset.t)); }));
        pg.querySelector('.pp-f-rowc').addEventListener('click', () => toast('剧组就是当前这部手机的主人'));
        const fi = pg.querySelector('input[type=file]');
        pg.querySelector('.pp-f-up').addEventListener('click', () => fi.click());
        fi.addEventListener('change', () => readImg(fi.files[0], 240).then(d => { avatar = d; pg.querySelector('.pp-f-avimg').innerHTML = `<img src="${d}" alt="">`; }));
        pg.querySelector('.pp-done').addEventListener('click', () => {
            const name = nm.value.trim(); if (!name) return toast('请输入昵称');
            const p = { id: uid(), name, gender: '', tags: [...sel], intro: pg.querySelector('.pp-kl-intro').value.trim(), relation: '扩列好友', avatar, log: null };
            D.extra = [p, ...(D.extra || [])]; saveData();
            pop(); toast('添加成功', true); refreshTab();
        });
    });
}
function readImg(file, max) {
    return new Promise((res, rej) => {
        if (!file) return rej(new Error('no file'));
        const r = new FileReader();
        r.onload = () => { const img = new Image(); img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.85)); }; img.onerror = rej; img.src = r.result; };
        r.onerror = rej; r.readAsDataURL(file);
    });
}

/* ---------------- 香香饭 ---------------- */
function drawXxf(box) {
    const ps = D.posts || [];
    if (!ps.length) {
        box.innerHTML = `<div class="pp-empty-card">${I.bowl}<span>这里是空的～点击右上角+号做饭吧</span></div>`;
        return;
    }
    box.innerHTML = `<div class="pp-xlist">${ps.map(p => `<button type="button" class="pp-xc" data-id="${p.id}"><div class="pp-xc-prev">${p.pages[0].filter(x => x.t === 'msg').slice(0, 3).map(x => `<div class="pp-xc-b ${x.me ? 'pp-r' : ''}">${esc(previewOf(x))}</div>`).join('')}</div><b>${esc(p.title)}</b><div class="pp-xc-f">${avatarHTML({ name: p.author }, 'pp-av20')}<span>${esc(p.author)}</span><em>${I.heart}${p.likes + (p.liked ? 1 : 0)}</em></div></button>`).join('')}</div>`;
    box.querySelectorAll('.pp-xc').forEach(b => b.addEventListener('click', () => { const p = ps.find(x => x.id === b.dataset.id); if (p) openPost(p); }));
}
async function newPost(page) {
    const r = await dialog({ title: '做一份香香饭', text: '生成一篇只由聊天记录组成的捡手机文学。', fields: [{ k: 'seed', ph: '想看的情节（选填）', type: 'textarea' }], ok: '开始做饭' });
    if (!r) return;
    peopleSub = 'xxf'; tabPeople(page);
    const box = page.querySelector('.pp-psub');
    const tip = el(`<div class="pp-gen-card">${skeleton('text', 4)}<span>正在做饭…</span></div>`);
    box.prepend(tip);
    try { const p = await once('post', () => genPost(r.seed)); if (p) { tabPeople(page); openPost(p); } }
    catch (e) { tip.remove(); box.prepend(errBox(e.message, () => newPost(page))); }
}
function openPost(p) {
    push((pg) => {
        pg.classList.add('pp-chatpage', 'pp-postpage');
        let idx = 0;
        const ttl = (p.cast && p.cast.length ? p.cast : [p.title]).join('、');
        pg.innerHTML = `${header(esc(ttl), { cls: 'pp-hd-chat', right: '<span class="pp-tt-pill">太太榜</span>' })}<div class="pp-post-title">${esc(p.title)}</div><div class="pp-chat-body pp-post-body"><div class="pp-chat-inner"></div></div><div class="pp-swipe-hint">← 左滑翻页 <span class="pp-pg-no"></span></div>
<div class="pp-post-bar">${avatarHTML({ name: p.author }, 'pp-av32')}<span class="pp-pb-n">${esc(p.author)}</span><button type="button" class="pp-follow">关注</button><button type="button" class="pp-pb-i pp-like">${I.heart}<span></span></button><button type="button" class="pp-pb-i pp-fav">${I.star}<span>收藏</span></button><button type="button" class="pp-pb-i pp-cmt">${I.comment}<span>评论</span></button></div>`;
        bindBack(pg);
        const inner = pg.querySelector('.pp-chat-inner');
        const sc = pg.querySelector('.pp-post-body');
        const fake = { name: '', group: true, members: [] };
        const draw = () => {
            inner.innerHTML = p.pages[idx].map(x => bubbleHTML(x, fake, { story: true, myAv: true, noTime: true })).join('');
            sc.scrollTop = 0;
            pg.querySelector('.pp-pg-no').textContent = `${idx + 1}/${p.pages.length}`;
            pg.querySelector('.pp-like span').textContent = p.likes + (p.liked ? 1 : 0);
            pg.querySelector('.pp-like').classList.toggle('pp-on', !!p.liked);
            pg.querySelector('.pp-fav').classList.toggle('pp-on', !!p.fav);
        };
        draw();
        const go = d => { const n = idx + d; if (n < 0) return toast('已经是第一页'); if (n >= p.pages.length) return toast('已经是最后一页'); idx = n; sc.classList.add(d > 0 ? 'pp-fl' : 'pp-fr'); setTimeout(() => sc.classList.remove('pp-fl', 'pp-fr'), 250); draw(); };
        let sx = 0, sy = 0;
        sc.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
        sc.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) go(dx < 0 ? 1 : -1); });
        let mx = null;
        sc.addEventListener('mousedown', e => { mx = e.clientX; });
        sc.addEventListener('mouseup', e => { if (mx != null && Math.abs(e.clientX - mx) > 60) go(e.clientX < mx ? 1 : -1); mx = null; });
        pg.querySelector('.pp-swipe-hint').addEventListener('click', () => go(1));
        pg.querySelector('.pp-like').addEventListener('click', () => { p.liked = !p.liked; saveData(); draw(); });
        pg.querySelector('.pp-fav').addEventListener('click', () => { p.fav = !p.fav; saveData(); draw(); toast(p.fav ? '已收藏' : '已取消收藏'); });
        pg.querySelector('.pp-follow').addEventListener('click', e => { e.currentTarget.classList.toggle('pp-on'); e.currentTarget.textContent = e.currentTarget.classList.contains('pp-on') ? '已关注' : '关注'; });
        pg.querySelector('.pp-cmt').addEventListener('click', () => actionSheet([
            { label: '分享文本', fn: () => shareSheet('分享文本', `《${p.title}》\n` + p.pages.map((pgx, i) => `—— 第${i + 1}页 ——\n` + logToText(pgx, p.right, '').replace(/^我：/gm, p.right + '：')).join('\n')) },
            { label: '删除这份香香饭', danger: true, fn: () => { D.posts = (D.posts || []).filter(x => x !== p); saveData(); pop(); refreshTab(); } },
        ]));
    });
}

/* ---------------- TA的设定 ---------------- */
function drawSettingTab(p, body) {
    D.longMem = D.longMem || {};
    const row = (k, n, hint) => `<button type="button" class="pp-st-r" data-k="${k}"><span>${n}</span><em>${hint}</em><span class="pp-chev">${I.chevR}</span></button>`;
    const sw = (k, n, sub, on) => `<div class="pp-st-r pp-st-sw"><span>${n}<small>${sub}</small></span><em></em><label class="pp-switch"><input type="checkbox" data-fl="${k}" ${on ? 'checked' : ''}><i></i></label></div>`;
    body.innerHTML = `<div class="pp-st">
<h3>基础设定</h3><div class="pp-st-card">${p.group || isOwnerP(p) ? '' : row('remark', '备注', esc(remarkOf(p) || '未设置'))}${row('persona', '人物设定', '基础设定')}${(() => { if (p.group) return ''; const lc = lineChatFor(p); if (!lc || lc.group) return ''; const l = curLine(lc); return row('line', '剧情线', esc(l ? l.name : '主线')); })()}${p.group ? '' : row('bday', '生日', esc(bdayLine(bdayOf(p.id))))}${row('talk', '对话设定', 'TA如何表达')}${p.group || (isOwnerP(p) && natIsUser(p)) ? '' : row('lang', '角色母语', esc(natSum(p)))}${row('tmode', '时间模式', timeMode() === 'real' ? '现实时间' : '跟剧情时间')}${row('tz', '所在地区', esc(tzLabel()))}${row('memsys', '记忆系统', S().mem.on ? `开 · 每 ${S().mem.every} 条` : '关')}</div>
<h3>进阶设定</h3><div class="pp-st-card">${row('mem', '记忆库', 'TA的记忆')}<div class="pp-st-r"><span>长记忆</span><em></em><label class="pp-switch"><input type="checkbox" class="pp-lm" ${D.longMem[p.id] ? 'checked' : ''}><i></i></label></div>${row('event', '事件', '你们的共同经历')}${p.group ? '' : row('tl', '记忆时间线', '重要时刻')}${row('self', '自设', '你是谁')}</div>
<h3>其他设置</h3><div class="pp-st-card">${p.group || isOwnerP(p) ? '' : row('skin', '气泡皮肤', esc(skinName(p))) + `<div class="pp-st-r"><span>主动来电</span><em></em><label class="pp-switch"><input type="checkbox" class="pp-callin" ${callOn(p) ? 'checked' : ''}><i></i></label></div>` + row('tone', '消息提示音', esc(perOf(p, 'tone') ? toneName(perOf(p, 'tone')) : '跟随全局')) + row('hs', '弹窗样式', esc(perOf(p, 'hs') ? hsName(perOf(p, 'hs')) : '跟随全局'))}${row('model', '模型切换', '获得不同体验')}${row('reset', '重启', '人物胡言乱语可重启')}${p.group || isOwnerP(p) ? row('bg', '聊天背景', '') : row('bg', '聊天背景', esc(cbgName(p)) + ' · 亲密度解锁')}</div>${p.group || isOwnerP(p) ? '' : `<h3>关系</h3><div class="pp-st-card">${row('album', '共同相册', albumOf(p.id).length ? albumOf(p.id).length + ' 张' : '')}${sw('care', '特别关心', '收到TA的消息有专属提示音和横幅', isCare(p))}${sw('dnd', '消息免打扰', '不响铃、不弹通知', isMuted(p))}${sw('block', '加入黑名单', '不再收到TA的消息和来电', isBlocked(p))}</div>`}</div>`;
    body.querySelector('.pp-lm').addEventListener('change', e => { D.longMem[p.id] = e.target.checked; saveData(); toast(e.target.checked ? '已开启长记忆，回复会参考更多聊天记录' : '已关闭长记忆'); });
    body.querySelectorAll('input[data-fl]').forEach(i => i.addEventListener('change', async () => {
        const k = i.dataset.fl, on = i.checked;
        if (k === 'block' && on) { const ok = await dialog({ title: '加入黑名单', text: `加入黑名单后，你将不再收到「${dn(p)}」的消息和来电。`, ok: '加入' }); if (!ok) { i.checked = false; return; } }
        setFlag(k, p, on);
        if (k === 'care' && on) tlAdd(p.id, 'care', '设为特别关心', '', 'care');
        toast({ care: on ? '已设为特别关心' : '已取消特别关心', dnd: on ? '已开启消息免打扰' : '已关闭消息免打扰', block: on ? '已加入黑名单' : '已移出黑名单' }[k]);
        refreshTab(); stack.forEach(e => { if (e.el._chatId === p.id && e.el._refresh) try { e.el._refresh(); } catch (er) { /* ignore */ } });
    }));
    const ci = body.querySelector('.pp-callin'); if (ci) ci.addEventListener('change', () => { csOf(p).callIn = ci.checked; saveData(); toast(ci.checked ? '已开启主动来电：TA偶尔会给你打语音电话' : '已关闭主动来电'); });
    body.querySelectorAll('button.pp-st-r').forEach(b => b.addEventListener('click', () => settingItem(p, b.dataset.k, body.closest('.pp-page'))));
}
function settingItem(p, k, pg) {
    const u = curUser();
    const chat = p.group ? null : chatOf(p);
    const redraw = () => { if (pg && pg._redraw) pg._redraw(); const b = pg && pg.querySelector('.pp-pd-body'); if (b && b.querySelector('.pp-st')) drawSettingTab(p, b); };
    const show = (title, txt) => push(pg2 => { pg2.classList.add('pp-gray'); pg2.innerHTML = `${header(title)}<div class="pp-scroll"><div class="pp-card pp-st-text">${esc(txt || '暂无内容')}</div></div>`; bindBack(pg2); });
    if (k === 'remark') return editRemark(p, () => { const n = pg && pg.querySelector('.pp-pd-n'); if (n) n.innerHTML = esc(dn(p)) + genderBadge(p.gender); const b = pg && pg.querySelector('.pp-pd-body'); if (b && b.querySelector('.pp-st')) drawSettingTab(p, b); });
    if (k === 'persona') return openEditPerson(p, redraw);
    if (k === 'line') return openLines(p, lineReopen('person', p.id));   // 1.6.4 剧情线并入基础设定
    if (k === 'talk') return openChatMode(p);
    if (k === 'lang') return openNatPick(p, () => { const b = pg && pg.querySelector('.pp-pd-body'); if (b && b.querySelector('.pp-st')) drawSettingTab(p, b); });
    const reTab = () => { const b = pg && pg.querySelector('.pp-pd-body'); if (b && b.querySelector('.pp-st')) drawSettingTab(p, b); };
    if (k === 'tmode') return actionSheet([['real', '现实时间（按所在地区的真实时间走）'], ['story', '跟剧情时间（按酒馆剧情里写的时间）']].map(([v, n]) => ({ label: (timeMode() === v ? '✓ ' : '') + n, fn: () => { S().timeMode = v; saveSettings(); reTab(); toast('时间模式：' + (v === 'real' ? '现实时间' : '跟剧情时间')); } })));
    if (k === 'tz') return openTzPage(reTab);
    if (k === 'skin') return openSkinPage(p, reTab);
    if (k === 'tone') return openTonePick(p, reTab);
    if (k === 'hs') return openHsPick(p, reTab);
    if (k === 'memsys') return openMemPage(reTab);
    if (k === 'mem') return openMemory(p);
    if (k === 'event') return openEvents(p);
    if (k === 'self') return show('自设', `${u.name}\n\n${u.desc || '（无）'}`);
    if (k === 'model') return openModelSwitch(p);
    if (k === 'bg') return p.group || isOwnerP(p) ? pickBg() : openIntimBg(p, reTab);
    if (k === 'bday') return editBday(p, reTab);
    if (k === 'tl') return openTimeline(p);
    if (k === 'album') return openAlbum(p);
    if (k === 'reset') return (async () => {
        const ok = await dialog({ title: '重启AI', text: '重启后,将遗忘之前的聊天记忆。如果AI对话不符合预期,可尝试重启。', ok: '重启' });
        if (!ok) return;
        if (chat && chat.log && chat.log.length) {
            delete chat.rr;
            chat.log.push({ t: 'time', text: '已重启AI · 之前的聊天记忆已遗忘' });
            chat.memCut = chat.log.length; delete chat.sums; chat.sumUpto = chat.memCut;
            const g = (personEdit(chat).greet || '').trim();
            if (g) { const tm = phoneStamp(chat); chat.log.push({ t: 'msg', me: false, from: chat.name, k: 'text', text: g, tm }); chat.last = g; chat.time = tm; }
        }
        saveData(); toast('已重启', true); refreshTab();
    })();
}
function chatOf(p) { return (D.contacts || []).find(x => x.id === p.id) || (D.extra || []).find(x => x.id === p.id && x.log) || null; }

/* ---------------- 我的人物（聊天页加号旁边的按钮） ---------------- */
function openMyPeople() {
    push(pg => {
        pg.classList.add('pp-white');
        const draw = () => {
            const list = [...(D.contacts || []), ...(D.extra || [])];
            pg.innerHTML = `${header('我的人物', { right: `<button type="button" class="pp-ib pp-mp-add">${I.plus}</button>` })}<div class="pp-scroll"><div class="pp-mplist">${list.map(x => `<button type="button" class="pp-mp" data-id="${x.id}">${avatarHTML(x, 'pp-av54')}<div class="pp-mp-m"><b>${esc(dn(x))}${genderBadge(x.gender)}</b><span>${esc(x.intro || x.relation || '')}</span></div></button>`).join('')}</div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-mp').forEach(b => b.addEventListener('click', () => openPerson(b.dataset.id)));
            pg.querySelector('.pp-mp-add').addEventListener('click', () => switchTab('people'));
        };
        draw();
    });
}

/* ===== 44_world.js ===== */
/* ---------------- 1.4.2 TA的世界：新卡片（日记 / 搜索记录 / 购物车 / 外卖订单 / 通话记录 / 运动步数 / 音乐歌单）+ 一键生成 ---------------- */
function wNum(v) { const m = String(v == null ? '' : v).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? +m[0] : 0; }
function worldItems142(k, arr) {
    const t = x => `<time>${esc(x.time || '')}</time>`;
    const gt = '<i class="pp-wgo">›</i>';
    const num = wNum;
    if (k === 'diary') return arr.map((x, i) => `<div class="pp-card pp-wdiary pp-wtap" data-i="${i}"><div class="pp-wdiary-h"><b>${esc(x.date || x.time || '')}</b>${x.weather ? `<span>${esc(x.weather)}</span>` : ''}</div>${x.title ? `<h4>${esc(x.title)}</h4>` : ''}<p class="pp-w2l">${esc(x.content || x.text || '')}</p><small class="pp-wmore">阅读全文 ›</small></div>`).join('');
    if (k === 'search') return `<div class="pp-card">${arr.map((x, i) => `<div class="pp-wl pp-wtap" data-i="${i}"><span class="pp-wl-ic">${I.search}</span><div class="pp-wl-m"><b>${esc(x.query || x.title || '')}</b>${x.app ? `<small>${esc(x.app)}</small>` : ''}</div>${t(x)}${gt}</div>`).join('')}</div>`;
    if (k === 'cart') {
        const sum = arr.reduce((a, x) => a + Math.abs(num(x.price)), 0);
        return `<div class="pp-card pp-wcart-sum"><span>共 ${arr.length} 件</span><b>合计 ¥${sum.toFixed(2)}</b></div><div class="pp-card">${arr.map((x, i) => `<div class="pp-wl pp-wcart pp-wtap" data-i="${i}"><div class="pp-wl-m"><b>${esc(x.item || x.title || '')}</b><small>${esc([x.shop, x.time].filter(Boolean).join(' · '))}</small>${x.note ? `<p>${esc(x.note)}</p>` : ''}</div><span class="pp-amt">${esc(x.price || '')}</span></div>`).join('')}</div>`;
    }
    if (k === 'takeout') return arr.map((x, i) => { const st = String(x.status || ''); return `<div class="pp-card pp-wto pp-wtap" data-i="${i}"><div class="pp-wto-h"><b>${esc(x.shop || '')}</b><em class="${/取消/.test(st) ? 'pp-off' : /配送|制作/.test(st) ? 'pp-go' : ''}">${esc(st)}</em></div><p>${esc(x.items || x.item || '')}</p>${x.note ? `<small class="pp-wto-n">备注：${esc(x.note)}</small>` : ''}<div class="pp-wto-f">${t(x)}<span class="pp-amt">${esc(x.amount || '')}</span></div></div>`; }).join('');
    if (k === 'calls') return `<div class="pp-card">${arr.map((x, i) => { const ty = String(x.type || ''); const miss = /未接|拒接/.test(ty); const out = /呼出|拨出/.test(ty); return `<div class="pp-wl pp-wcall pp-wtap ${miss ? 'pp-miss' : ''}" data-i="${i}"><span class="pp-wcall-ic">${out ? '↗' : '↙'}</span><div class="pp-wl-m"><b>${esc(x.name || '')}</b><small>${esc([ty, x.duration].filter(Boolean).join(' · '))}</small>${x.note ? `<p>${esc(x.note)}</p>` : ''}</div>${t(x)}</div>`; }).join('')}</div>`;
    if (k === 'steps') {
        const days = arr.slice(0, 7);
        const max = Math.max(1, ...days.map(x => num(x.steps)));
        const avg = Math.round(days.reduce((a, x) => a + num(x.steps), 0) / Math.max(1, days.length));
        return `<div class="pp-card pp-wsteps"><div class="pp-wsteps-h"><span>日均</span><b>${avg.toLocaleString()}</b><span>步</span></div><div class="pp-wsteps-ch">${days.map((x, i) => [x, i]).reverse().map(([x, i]) => `<div class="pp-wsteps-c pp-wtap" data-i="${i}"><i style="height:${Math.max(4, Math.round(num(x.steps) / max * 100))}%"></i><small>${esc(String(x.date || '').replace(/^\d{4}-/, ''))}</small></div>`).join('')}</div></div><div class="pp-card">${days.map((x, i) => `<div class="pp-wl pp-wtap" data-i="${i}"><div class="pp-wl-m"><b>${num(x.steps).toLocaleString()} 步${x.km ? `<em class="pp-wsteps-km">${esc(String(x.km).replace(/\s*(km|公里)$/i, ''))} 公里</em>` : ''}</b>${x.note ? `<p>${esc(x.note)}</p>` : ''}</div><time>${esc(x.date || '')}</time></div>`).join('')}</div>`;
    }
    if (k === 'music') {
        const groups = []; arr.forEach((x, i) => { const n = x.playlist || '我喜欢的音乐'; let g = groups.find(y => y.n === n); if (!g) groups.push(g = { n, list: [] }); g.list.push([x, i]); });
        return groups.map(g => `<div class="pp-wmu-h">${esc(g.n)}<small>${g.list.length} 首</small></div><div class="pp-card">${g.list.map(([x, i], n) => `<div class="pp-wl pp-wmu pp-wtap" data-i="${i}"><span class="pp-wmu-n">${n + 1}</span><div class="pp-wl-m"><b>${esc(x.song || x.title || '')}<small class="pp-wmu-a">${esc(x.artist || '')}</small></b>${x.note ? `<p>${esc(x.note)}</p>` : ''}</div></div>`).join('')}</div>`).join('');
    }
    // 1.6.2 新卡片
    if (k === 'express') return arr.map((x, i) => { const st = String(x.status || ''); const tr = Array.isArray(x.track) ? x.track : []; return `<div class="pp-card pp-wex pp-wtap" data-i="${i}"><div class="pp-wex-h"><b>${esc(x.company || '快递')}</b><em class="${/签收/.test(st) ? 'pp-off' : 'pp-go'}">${esc(st)}</em></div><div class="pp-wex-it">${esc(x.item || '')}${wGift(x) ? '<span class="pp-wtag pp-wgift">🎁 给你的</span>' : ''}</div><small>${esc(tr[0] ? (tr[0].text || '') : (x.note || ''))}</small><div class="pp-wto-f">${t(x)}${gt}</div></div>`; }).join('');
    if (k === 'alarm') {
        const al = arr.map((x, i) => [x, i]).filter(([x]) => !/日程/.test(x.type || '')), sc = arr.map((x, i) => [x, i]).filter(([x]) => /日程/.test(x.type || ''));
        return `${al.length ? `<div class="pp-wmu-h">闹钟<small>${al.length} 个</small></div><div class="pp-card">${al.map(([x, i]) => `<div class="pp-wl pp-wal pp-wtap ${x.on === false ? 'pp-off' : ''}" data-i="${i}"><div class="pp-wl-m"><b class="pp-wal-t">${esc(x.time || '')}</b><small>${esc([x.label, x.repeat].filter(Boolean).join(' · '))}</small></div><span class="pp-wal-sw ${x.on === false ? '' : 'pp-on'}"><i></i></span></div>`).join('')}</div>` : ''}${sc.length ? `<div class="pp-wmu-h">日程<small>${sc.length} 项</small></div><div class="pp-card">${sc.map(([x, i]) => `<div class="pp-wl pp-wsc pp-wtap" data-i="${i}"><i class="pp-wsc-bar"></i><div class="pp-wl-m"><b>${esc(x.label || '')}</b><small>${esc([x.time, x.place].filter(Boolean).join(' · '))}</small></div>${gt}</div>`).join('')}</div>` : ''}`;
    }
    if (k === 'draft') return arr.map((x, i) => { const rc = /撤回/.test(x.kind || ''); return `<div class="pp-card pp-wdr pp-wtap" data-i="${i}"><div class="pp-wdr-h"><em class="pp-wtag ${rc ? 'pp-wrc' : ''}">${rc ? '已撤回' : '草稿'}</em><b>发给 ${esc(x.to || '')}</b>${t(x)}</div><p class="pp-w2l">${esc(x.text || '')}</p></div>`; }).join('');
    return '';
}
function wGift(x) { return x && (x.gift === true || /^(true|是)$/i.test(String(x.gift || ''))); }

/* 1.6.2 TA的世界：每一项的详情页 */
function worldDetail(p, k, x) {
    const e = v => esc(String(v == null ? '' : v));
    const row = (a, b) => b ? `<div class="pp-wd-r"><span>${a}</span><b>${e(b)}</b></div>` : '';
    const para = v => e(v).replace(/\n/g, '<br>');
    switch (k) {
        case 'browse': return { t: x.site || '网页', h: `<article class="pp-wd-page"><div class="pp-wd-url">🔒 ${e(x.site || '')}</div><h2>${e(x.title)}</h2><p class="pp-wd-meta">浏览于 ${e(x.time)}</p><p>${para(x.summary || '页面内容加载中断，只留下了标题……')}</p></article>` };
        case 'spend': { const a = String(x.amount || ''); return { t: '账单详情', h: `<div class="pp-wd-bill"><small>${e(x.item)}</small><b class="${/^\+/.test(a) ? 'pp-plus' : ''}">${e(a)}</b><span>交易成功</span></div><div class="pp-card">${row('商品说明', x.item)}${row('分类', x.category)}${row('支付方式', x.method)}${row('交易时间', x.time)}${row('备注', x.note)}${row('账单号', '20' + String(hash(p.id + (x.item || '') + (x.time || ''))).padStart(10, '0'))}</div>` }; }
        case 'loc': return { t: '足迹详情', h: `<div class="pp-wd-map"><i></i><span>📍</span></div><div class="pp-card"><h3 class="pp-wd-h">${e(x.place)}</h3>${row('到达时间', x.time)}${row('停留', x.stay)}${row('定位备注', x.note)}${x.detail ? `<p class="pp-wd-p">${para(x.detail)}</p>` : ''}</div>` };
        case 'note': return { t: '备忘录', h: `<article class="pp-wd-memo"><time>${e(x.time)}</time><h2>${e(x.title)}</h2>${x.tag ? `<em class="pp-wtag">${e(x.tag)}</em>` : ''}<p>${para(x.content)}</p></article>` };
        case 'mail': return { t: '信件', h: `<article class="pp-wd-page"><h2>${e(x.subject)}</h2><div class="pp-wd-from"><b>${e(x.from)}</b><small>${e(x.time)}</small></div><p>${para(x.content)}</p></article>` };
        case 'mood': return { t: '情绪', h: `<div class="pp-card"><h3 class="pp-wd-h">${e(x.mood)} ${e(x.score)}</h3>${row('时间', x.time)}<p class="pp-wd-p">${para(x.text)}</p></div>` };
        case 'diary': return { t: '日记', h: `<article class="pp-wd-memo pp-wd-diary"><time>${e(x.date || x.time)}${x.weather ? ' · ' + e(x.weather) : ''}</time>${x.title ? `<h2>${e(x.title)}</h2>` : ''}<p>${para(x.content || x.text)}</p></article>` };
        case 'search': { const rs = Array.isArray(x.results) ? x.results : []; return { t: '搜索', h: `<div class="pp-wd-sbar">${I.search}<span>${e(x.query)}</span></div><div class="pp-wd-stabs"><b>综合</b><span>资讯</span><span>视频</span><span>图片</span></div><p class="pp-wd-meta">在 ${e(x.app || '浏览器')} 搜索 · ${e(x.time)}</p>${rs.length ? rs.map(r => `<div class="pp-card pp-wd-res"><small>${e(r.site)}</small><b>${e(r.title)}</b><p>${e(r.snippet)}</p></div>`).join('') : `<div class="pp-card pp-wd-res"><b>${e(x.query)} - 相关问答</b><p>为你找到相关结果约 ${(hash(x.query || '') % 900 + 100)} 万个</p></div>`}<p class="pp-wd-meta">大家还在搜：${e(x.query)} 怎么办 · ${e(x.query)} 技巧</p>` }; }
        case 'cart': return { t: '商品详情', h: `<div class="pp-wd-prod">🛍️</div><div class="pp-card"><b class="pp-wd-price">${e(x.price)}</b><h3 class="pp-wd-h">${e(x.item || x.title)}</h3>${row('店铺', x.shop)}${row('加入时间', x.time)}${x.note ? `<p class="pp-wd-p">💭 ${para(x.note)}</p>` : ''}</div><div class="pp-wd-bar"><span>已加入购物车</span><b>还没下单</b></div>` };
        case 'takeout': { const its = String(x.items || x.item || '').split(/[、,，]/).map(s => s.trim()).filter(Boolean); return { t: '订单详情', h: `<div class="pp-wd-bill"><small>${e(x.shop)}</small><b>${e(x.status)}</b><span>${e(x.time)}</span></div><div class="pp-card">${its.map(s => `<div class="pp-wd-r"><span>${e(s)}</span></div>`).join('')}<div class="pp-wd-r pp-wd-sum"><span>实付</span><b>${e(x.amount)}</b></div></div><div class="pp-card">${row('送达地址', x.addr)}${row('订单备注', x.note)}${row('下单时间', x.time)}${row('订单号', '3' + String(hash(p.id + (x.shop || '') + (x.time || ''))).padStart(12, '0'))}</div>` }; }
        case 'calls': return { t: '通话详情', h: `<div class="pp-wd-bill"><small>${e(x.type)}</small><b>${e(x.name)}</b><span>${e(x.time)}</span></div><div class="pp-card">${row('类型', x.type)}${row('时长', x.duration || '未接通')}${row('时间', x.time)}${x.note ? `<p class="pp-wd-p">${para(x.note)}</p>` : ''}</div>` };
        case 'steps': return { t: '步数详情', h: `<div class="pp-wd-bill"><small>${e(x.date)}</small><b>${wNum(x.steps).toLocaleString()}</b><span>步${x.km ? ' · ' + e(String(x.km).replace(/\s*(km|公里)$/i, '')) + ' 公里' : ''}</span></div><div class="pp-card"><div class="pp-bar"><i style="width:${clamp(wNum(x.steps) / 100, 0, 100)}%"></i></div><p class="pp-wd-meta">目标 10,000 步</p>${x.note ? `<p class="pp-wd-p">${para(x.note)}</p>` : ''}</div>` };
        case 'music': return { t: '正在播放', h: `<div class="pp-wd-disc"><i>♪</i></div><div class="pp-wd-song"><b>${e(x.song || x.title)}</b><span>${e(x.artist)}</span><small>来自歌单「${e(x.playlist || '我喜欢的音乐')}」</small></div><div class="pp-wd-play"><span>⏮</span><b>▶</b><span>⏭</span></div>${x.note ? `<div class="pp-card"><p class="pp-wd-p">💬 ${para(x.note)}</p></div>` : ''}` };
        case 'express': { const tr = Array.isArray(x.track) ? x.track : []; return { t: '物流详情', h: `<div class="pp-wd-bill"><small>${e(x.company)} ${e(x.no)}</small><b>${e(x.status)}</b><span>${e(x.item)}</span></div>${wGift(x) ? `<div class="pp-card pp-wd-gift">🎁 这是 TA 偷偷买给你的${x.note ? '：' + e(x.note) : ''}</div>` : (x.note ? `<div class="pp-card"><p class="pp-wd-p">${para(x.note)}</p></div>` : '')}<div class="pp-card"><div class="pp-tl pp-wd-tl">${(tr.length ? tr : [{ time: x.time, text: x.status }]).map(s => `<div class="pp-tl-i"><i></i><div><b>${e(s.text)}</b><small>${e(s.time)}</small></div></div>`).join('')}</div></div><div class="pp-card">${row('寄件方', x.from)}${row('运单号', x.no)}</div>` }; }
        case 'alarm': return /日程/.test(x.type || '') ? { t: '日程详情', h: `<div class="pp-card"><h3 class="pp-wd-h">${e(x.label)}</h3>${row('时间', x.time)}${row('地点', x.place)}${row('提醒', '提前 15 分钟')}${x.note ? `<p class="pp-wd-p">${para(x.note)}</p>` : ''}</div>` } : { t: '闹钟', h: `<div class="pp-wd-bill"><small>${x.on === false ? '已关闭' : '已开启'}</small><b>${e(x.time)}</b><span>${e(x.repeat || '仅一次')}</span></div><div class="pp-card">${row('标签', x.label)}${row('重复', x.repeat)}${row('铃声', '默认铃声')}${x.note ? `<p class="pp-wd-p">${para(x.note)}</p>` : ''}</div>` };
        case 'draft': { const rc = /撤回/.test(x.kind || ''); return { t: rc ? '已撤回的消息' : '草稿', h: `<p class="pp-wd-meta pp-wd-c">${e(x.time)} · 发给 ${e(x.to)}</p><div class="pp-wd-bub">${para(x.text)}</div><p class="pp-wd-meta pp-wd-c">${rc ? 'TA 撤回了一条消息' : '[草稿] 未发送'}</p>${x.why ? `<div class="pp-card"><p class="pp-wd-p">${para(x.why)}</p></div>` : ''}` }; }
    }
    return { t: '详情', h: `<div class="pp-card">${Object.keys(x).filter(n => typeof x[n] !== 'object').map(n => row(e(n), x[n])).join('')}</div>` };
}
function openWorldDetail(p, k, x) {
    if (!x) return;
    const d = worldDetail(p, k, x);
    push(pg => { pg.classList.add('pp-gray'); pg.innerHTML = `${header(esc(d.t))}<div class="pp-scroll pp-wd pp-wd-${k}">${d.h}</div>`; bindBack(pg); });
}

/* 一键生成：这个人的「TA的世界」全部卡片（旧的 + 新的），两项同时生成，某一项失败不影响其他 */
const WGEN = {};   // personId -> { total, done, fail, st: { 卡片: busy|ok|fail }, run, subs }
function worldHas(p, k) { if (k === 'mood') return !!moodOf(p); const v = D.world[p.id] && D.world[p.id][k]; return Array.isArray(v) && v.length > 0; }
function genAllWorld(p) {
    const g0 = WGEN[p.id]; if (g0 && g0.run) return g0.promise;
    const ks = WORLD_CARDS.map(w => w.k); const key = DKEY;
    const g = WGEN[p.id] = { total: ks.length, done: 0, fail: 0, st: {}, run: true, subs: g0 ? g0.subs : new Set() };
    const notify = () => g.subs.forEach(f => { try { f(g); } catch (e) { /* ignore */ } });
    // 1.6.2 合批：每 3 张卡片一次请求（情绪日历单独一次），批里没生成出来的卡片再单独补一次
    const wk = ks.filter(k => k !== 'mood'); const q = ks.includes('mood') ? [['mood']] : [];
    for (let i = 0; i < wk.length; i += 3) q.push(wk.slice(i, i + 3));
    const fin = (k, okv, e) => { if (okv) g.st[k] = 'ok'; else { console.warn('[捡手机] 一键生成', k, e); g.st[k] = 'fail'; g.fail++; } g.done++; };
    const one = async grp => {
        grp.forEach(k => { g.st[k] = 'busy'; }); notify();
        if (DKEY !== key) { grp.forEach(k => fin(k, false, '已切换账号')); notify(); return; }
        if (grp[0] === 'mood') { try { await once('mood:' + p.id, () => genMood(p)); fin('mood', true); } catch (e) { fin('mood', false, e); } notify(); return; }
        let got = [];
        try { got = await once('wbatch:' + p.id + grp.join(','), () => genWorldBatch(p, grp)); } catch (e) { console.warn('[捡手机] 合批失败，改为逐项', e); }
        for (const k of grp) {
            if (got.includes(k)) { fin(k, true); continue; }
            try { if (DKEY !== key) throw new Error('已切换账号'); await once('world:' + p.id + k, () => genWorld(p, k)); fin(k, true); } catch (e) { fin(k, false, e); }
        }
        notify();
    };
    const worker = async () => { while (q.length) await one(q.shift()); };
    g.promise = Promise.all([worker(), worker()]).then(() => { g.run = false; notify(); return g; });
    notify();
    return g.promise;
}
function bindWorldAll(p, body) {
    const btn = body.querySelector('.pp-wgen-all'), prog = body.querySelector('.pp-wprog');
    const paint = g => {
        if (g && !g.st) g = null;
        if (!body.isConnected || !body.querySelector('.pp-wgrid')) return;
        const on = !!(g && g.run);
        btn.disabled = on; btn.textContent = on ? '生成中…' : '一键生成';
        prog.classList.toggle('pp-hide', !g || (!on && !g.fail));
        if (g) {
            prog.querySelector('i').style.width = Math.round(g.done / g.total * 100) + '%';
            prog.querySelector('span').textContent = on ? `正在生成 ${g.done}/${g.total}…` : g.fail ? `已生成 ${g.total - g.fail} 项，${g.fail} 项失败（点开卡片可单独重新生成）` : '';
            prog.classList.toggle('pp-fail', !on && g.fail > 0);
        }
        body.querySelectorAll('.pp-wc').forEach(c => {
            const s = g && g.st[c.dataset.k]; const em = c.querySelector('.pp-wc-st');
            c.classList.toggle('pp-wc-busy', s === 'busy');
            em.className = 'pp-wc-st' + (s ? ' pp-' + s : '');
            em.textContent = s === 'busy' ? '生成中…' : s === 'ok' ? '✓ 已生成' : s === 'fail' ? '生成失败' : '';
        });
    };
    const g0 = WGEN[p.id];
    const sub = g => { if (!body.isConnected) { g.subs.delete(sub); return; } paint(g); };
    if (g0) { g0.subs.add(sub); paint(g0); }
    btn.addEventListener('click', async () => {
        if (WGEN[p.id] && WGEN[p.id].run) return;
        if (WORLD_CARDS.some(w => worldHas(p, w.k))) {
            const ok = await dialog({ title: '一键生成', text: `会按「${pName(p)}」的人设重新生成「TA的世界」全部 ${WORLD_CARDS.length} 项，已有的内容会被替换。`, ok: '生成' });
            if (!ok) return;
        }
        if (!WGEN[p.id]) WGEN[p.id] = { subs: new Set() };
        WGEN[p.id].subs.add(sub);
        const g = await genAllWorld(p);
        if (!body.isConnected) return;
        toast(g.fail ? `已生成 ${g.total - g.fail} 项，${g.fail} 项失败` : `已生成全部 ${g.total} 项`, !g.fail);
    });
}

/* ===== 45_ta.js ===== */
/* ---------------- TA 的资料：亲密度 / 记忆库 / 人物事件 / 聊天模式 / 切换大模型 / 编辑人物 / TA的空间列表 / 情绪 ---------------- */
const MEM_TAGS = ['兴趣爱好', '职业', '特殊经历', '性格', '身材外貌', '有哪些朋友', '我们的共同经历', '我们的关系', '特殊技能', '口头禅', '喜欢的事', '讨厌的事', '害怕的事', '擅长的事', 'MBTI'];
function isOwnerP(p) { return !!(p && (p.owner || p.id === 'owner')); }
function pName(p) { return isOwnerP(p) ? ((curChar() || {}).name || 'TA') : (p && p.name) || 'TA'; }
// 「我们」指谁
function pairOf(p) {
    const ch = curChar() || { name: 'TA' };
    if (isOwnerP(p)) return [ch.name, userName()];
    if (p.isUser) return [ch.name, userName()];
    return [p.name, ch.name];
}
function fitRule() {
    const ch = curChar() || { name: 'TA' };
    return `【必须贴合角色】一切内容都要从上面「${ch.name}」的人设、性格、情境、世界设定/世界书和最近剧情里长出来：用这个世界里真实存在的人名、地名、组织、物品和事件，身份、年代、口吻都要对得上；不要写换个角色也成立的泛泛内容。如果角色来自古代、仙侠、奇幻等非现代世界，就把内容换成这个世界里合理的对应物，保持人物原汁原味。`;
}

/* 每个人物的聊天设置 */
function csOf(c) {
    D.cset = D.cset || {};
    const id = (c && c.id) || '_';
    const o = D.cset[id] || (D.cset[id] = {});
    if (o.mode !== 'story') o.mode = 'simple';
    if (typeof o.style !== 'string') o.style = '';
    if (typeof o.emoji !== 'boolean') o.emoji = true;
    if (typeof o.timeAware !== 'boolean') o.timeAware = false;
    if (typeof o.typing !== 'boolean') o.typing = true;
    if (typeof o.read !== 'boolean') o.read = true;
    return o;
}
function isStory(c) { return !!(c && !c.group && csOf(c).mode === 'story'); }
function typingOn(c) { return !c || c.group || csOf(c).typing; }
function bjNow() {
    const d = new Date();
    try {
        const parts = {}; new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'long', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).forEach(x => { parts[x.type] = x.value; });
        const h = +parts.hour; const seg = h < 5 ? '凌晨' : h < 8 ? '早上' : h < 11 ? '上午' : h < 13 ? '中午' : h < 18 ? '下午' : h < 23 ? '晚上' : '深夜';
        return `${parts.year}年${parts.month}月${parts.day}日 ${parts.weekday} ${seg} ${String(h).padStart(2, '0')}:${parts.minute}`;
    } catch (e) { return d.toLocaleString(); }
}
function modelOf(c) { const m = c && (D.model || {})[c.id]; return m && m.mode ? m : null; }
function personEdit(p) { if (isOwnerP(p)) return D.ownerEdit || (D.ownerEdit = {}); return p || {}; }
function memOf(p) { D.mem = D.mem || {}; const m = D.mem[p.id] || (D.mem[p.id] = { items: {}, extra: [] }); if (!m.items) m.items = {}; if (!Array.isArray(m.extra)) m.extra = []; return m; }
function litMem(p) { const m = (D.mem || {})[p.id]; if (!m || !m.items) return []; return [...MEM_TAGS, ...(m.extra || [])].filter(k => m.items[k] && String(m.items[k]).trim()).map(k => [k, String(m.items[k]).trim()]); }
function eventsOf(p) { D.events = D.events || {}; return D.events[p.id] || (D.events[p.id] = []); }
// 写进提示词的人物补充：设定、记忆库、事件、语言风格
function personCtx(c) {
    if (!c || c.group) return '';
    const nm = pName(c); const out = [];
    const pe = personEdit(c);
    const rn = remarkNote(c); if (rn) out.push(rn);
    const st = isOwnerP(c) ? pe.setting : settingOf(c); if (st) out.push(`人物设定：${st}`);
    if (pe.origin) out.push(`出处：${pe.origin}`);
    const mem = litMem(c); if (mem.length) out.push('记忆库（已点亮的记忆，必须保持一致）：\n' + mem.map(([k, v]) => `· ${k}：${v}`).join('\n'));
    const ev = (D.events || {})[c.id] || []; if (ev.length) out.push('共同经历过的重要事件：\n' + ev.slice(0, 15).map(e => `· ${e.time ? e.time + ' ' : ''}${e.title}${e.text ? '：' + e.text : ''}`).join('\n'));
    try { const tl = tlPrompt(c); if (tl) out.push(tl); const al = albumPrompt(c); if (al) out.push(al); const bd = bdayPromptNote(c); if (bd) out.push(bd); } catch (e) { /* ignore */ }
    const cs = csOf(c); if (cs.style) out.push(`「${nm}」的语言风格：${cs.style}`);
    if (pe.greet) out.push(`「${nm}」常用的开场白：${pe.greet}`);
    return out.length ? `【关于「${nm}」（必须遵守）】\n${out.join('\n')}` : '';
}
function replyRules(c) {
    if (!c || c.group) return '';
    const cs = csOf(c); const nm = pName(c); const r = [];
    r.push(cs.mode === 'story' ? `聊天模式：剧情模式——「${nm}」的消息里可以带简短的（）动作或表情，如（笑）（揉了揉眉心），一条消息最多一处、十个字以内，写在消息文字里；仍然全部是线上消息，不写旁白和叙述句。` : `聊天模式：简洁模式——只写纯台词，像真人在手机上打字，不要任何（）动作、表情或神态说明。`);
    r.push(cs.emoji ? `「${nm}」偶尔可以回一个表情包：单独一行写「${nm}：[表情包]描述」，不要把[表情包]写在文字中间或末尾。` : `「${nm}」不发表情包。`);
    const stt = storyTime();
    if (cs.timeAware && stt) r.push(`现在是酒馆剧情里的「${stt.text}」，回复要符合这个时间（以剧情时间为准，不看真实时间）。`);
    else if (cs.timeAware) r.push(`现在的真实时间是 ${nowStr()}，回复要符合这个时间（深夜、清晨、饭点、工作日或周末）。`);
    return r.join('\n');
}

/* ---------------- 亲密度 ---------------- */
const DAY_CAP = { chat: 10, mo: 2, gift: 10 };
function dailyOf(id) { const t = today(); if (!D.daily || D.daily.d !== t) D.daily = { d: t, m: {} }; return D.daily.m[id] || (D.daily.m[id] = { chat: 0, mo: 0, gift: 0 }); }
function bumpIntim(id, k, n = 1) {
    if (!id) return false;
    const d = dailyOf(id); D.intim = D.intim || {};
    const b0 = D.intim[id] || 0;
    if (k === 'gift') { d.gift += n; D.intim[id] = b0 + n; tlIntim(id, b0, D.intim[id]); saveData(); return true; }
    if (d[k] >= DAY_CAP[k]) return false;
    d[k] += 1; D.intim[id] = b0 + 1; tlIntim(id, b0, D.intim[id]); saveData(); return true;
}
function intimOf(id) { return (D.intim || {})[id] || 0; }
function markMet(id) { D.met = D.met || {}; if (id && !D.met[id]) { D.met[id] = Date.now(); tlAdd(id, 'met', '第一次在手机上聊天', '从这一天开始，你们的聊天都记在这里', 'met'); saveData(); } }
function metDays(id) { const t = (D.met || {})[id]; return t ? Math.max(1, Math.floor((Date.now() - t) / 864e5) + 1) : 0; }
const SKI = {
    hi: '<svg viewBox="0 0 24 24"><path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H12l-4 3.5V16h-.5A2.5 2.5 0 0 1 5 13.5z" fill="none" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8v5M9 10.5h3M12 8v5M15 9.5v3.5" stroke="#222" stroke-width="1.7" stroke-linecap="round"/><circle cx="15" cy="7.6" r=".9" fill="#222"/></svg>',
    moment: '<svg viewBox="0 0 24 24"><circle cx="11" cy="13" r="7" fill="none" stroke="#222" stroke-width="1.8"/><path d="M18 3.5v5M15.5 6h5" stroke="#222" stroke-width="1.8" stroke-linecap="round"/></svg>',
    space: '<svg viewBox="0 0 24 24"><path d="M4.5 11L12 4.5l7.5 6.5V19a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19z" fill="none" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 14.5c1.4 1.3 3.6 1.3 5 0" stroke="#222" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>',
};
const SKILLS = [['hi', '主动打招呼', 100], ['moment', '人物主动发朋友圈', 200], ['space', '人物入驻空间', 400]];
function openIntimacy(p) {
    if (!p) return;
    push(pg => {
        pg.classList.add('pp-gray');
        // 1.4.3 一边是TA，另一边是你：看机主时另一边是「你」（酒馆里的用户），其余联系人另一边都是机主（登自己的号时机主就是你）
        const me = isOwnerP(p) ? { isUser: true, name: userName() } : { owner: true, name: ownerName() };
        const left = isOwnerP(p) ? { owner: true, name: pName(p) } : p;
        const task = (n, sub, x, max) => `<div class="pp-it-task"><b>${n}</b><small>${sub}</small><div class="pp-it-row"><div class="pp-it-bar"><i style="width:${Math.min(100, x / max * 100)}%"></i></div><em>${Math.min(x, max)} / ${max}</em></div></div>`;
        const draw = () => {
            const v = intimOf(p.id), d = dailyOf(p.id);
            pg.innerHTML = `${header(`你和${esc(pName(p))}的亲密度`)}<div class="pp-scroll pp-it">
<div class="pp-it-avs">${avatarHTML(left, 'pp-it-av')}<span class="pp-it-heart">${I.heartF}</span>${avatarHTML(me, 'pp-it-av')}</div>
<section class="pp-it-card"><div class="pp-it-num"><b>${v}</b><span>亲密度</span></div><p>你们一共聊了${metDays(p.id)}天</p></section>
<section class="pp-it-card"><h3>今日亲密度</h3>${task('聊天', '每对话1次+1', d.chat, DAY_CAP.chat)}${task('朋友圈互动', '每评论\\点赞1次+1', d.mo, DAY_CAP.mo)}${task('送礼物', '加对应礼物的亲密度', d.gift, DAY_CAP.gift)}</section>
${giftWallCard(p)}
<section class="pp-it-card"><h3>解锁AI技能</h3>${skillsFor(p).map(([k, n, need]) => { const un = v >= need; return `<div class="pp-it-sk ${un ? 'pp-un' : ''}"><i class="pp-it-ic">${SKI[k]}</i><div><b>${n}<em class="${un ? 'pp-on' : ''}">${un ? '已解锁' : '待解锁'}</em></b><small>${un ? SKILL_DESC[k] : `亲密度${need}可解锁该技能，还差${need - v}`}</small></div>${un ? `<label class="pp-switch"><input type="checkbox" data-sk="${k}" ${skillOff(p.id, k) ? '' : 'checked'}><i></i></label>` : ''}</div>`; }).join('')}</section></div>`;
            bindBack(pg);
            pg.querySelector('.pp-gw-hd').addEventListener('click', () => openGiftWall(p));
            pg.querySelectorAll('input[data-sk]').forEach(i => i.addEventListener('change', () => {
                const k = i.dataset.sk; setSkillOff(p.id, k, !i.checked);
                toast(`已${i.checked ? '开启' : '关闭'}「${(SKILLS.find(x => x[0] === k) || [])[1]}」`);
            }));
        };
        draw();
    });
}

/* ---------------- TA 的空间：浏览记录 / 消费记录 / 记事本 / 位置 / 信箱 ---------------- */
const WORLD_EMPTY = { browse: ['还没有浏览记录', '看过的东西'], spend: ['还没有消费记录', '的日常开销'], note: ['备忘录是空的', '记下的关于你的小事'], loc: ['还没有位置记录', '去过的地方'], mail: ['还没有信件', '的来信'], mood: ['还没有情绪记录', '的情绪变化'], diary: ['还没有日记', '写下的心事'], search: ['还没有搜索记录', '搜过的东西'], cart: ['购物车是空的', '想买的东西'], takeout: ['还没有外卖订单', '点过的外卖'], calls: ['还没有通话记录', '的通话记录'], steps: ['还没有步数记录', '每天走了多少路'], music: ['歌单还是空的', '最近在听的歌'], express: ['还没有快递', '的包裹'], alarm: ['还没有闹钟和日程', '的作息和安排'], draft: ['草稿箱是空的', '没发出去的话'] };
const EMPTY_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2.6"/><path d="M3.5 10h17M9.5 7.8h5"/></svg>';
function emptyHTML(k, btn) { const [a, b] = WORLD_EMPTY[k] || ['还没有内容', '的生活']; return `<div class="pp-wempty">${EMPTY_IC}<b>${a}</b><span>和 TA 多聊聊天,这里会慢慢出现 TA ${b}</span>${btn ? '<button type="button" class="pp-ypill pp-w-gen">根据角色生成</button>' : ''}</div>`; }
function openWorldCard(p, k) { if (k === 'mood') return openMood(p); return openWorld(p, k); }
function openWorld(p, k) {
    const def = WORLD_CARDS.find(x => x.k === k);
    push((pg) => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header(esc(def.name), { right: `<button type="button" class="pp-ib pp-w-re" aria-label="重新生成">${I.refresh}</button>` })}<div class="pp-scroll"><div class="pp-w-list"></div></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-w-list');
        box.addEventListener('click', ev => { const it = ev.target.closest('[data-i]'); const arr = get(); if (it && arr) openWorldDetail(p, k, arr[+it.dataset.i]); });   // 1.6.2 每项可点开
        const auto = spaceAuto(p);   // 亲密度 400「人物入驻空间」：每天自动更新，不用点生成
        const get = () => { const v = D.world[p.id] && D.world[p.id][k]; return Array.isArray(v) && v.length ? v : null; };
        let upd = false;
        const draw = () => { box.innerHTML = get() ? (upd ? '<div class="pp-w-upd">TA 正在更新…</div>' : '') + worldItems(k, get()) : emptyHTML(k, !auto); const g = box.querySelector('.pp-w-gen'); if (g) g.addEventListener('click', run); };
        const run = () => lazy(box, () => !!get(), () => once('world:' + p.id + k, () => genWorld(p, k)), draw, 'text');
        const refresh = () => { upd = true; draw(); once('world:' + p.id + k, () => genWorld(p, k)).catch(e => { console.warn('[捡手机]', e); }).then(() => { upd = false; if (box.isConnected) draw(); }); };
        if (auto && !get()) run(); else if (auto && worldStale(p, k) && !busy.has('world:' + p.id + k)) refresh(); else draw();
        pg.querySelector('.pp-w-re').addEventListener('click', () => { if (busy.has('world:' + p.id + k)) return; if (D.world[p.id]) delete D.world[p.id][k]; run(); });
    });
}

/* ---------------- 情绪日历 ---------------- */
function moodOf(p) { const w = D.world[p.id] || {}; const m = w.moodcal; const n = new Date(); const ym = n.getFullYear() + '-' + (n.getMonth() + 1); return m && m.ym === ym ? m : null; }
async function genMood(p) {
    const n = new Date(); const y = n.getFullYear(), mo = n.getMonth() + 1, dd = n.getDate();
    const j = await llmJSON(baseSystem(p), `【情绪日历】生成${personBrief(p)}在 ${y}年${mo}月1日 到 ${mo}月${dd}日 每天的情绪记录（「${worldOwn(p)}」自己记在手机情绪App里的）。\n${worldPov(p)}
${fitRule()}
情绪的起伏要符合TA的性格、处境、和身边人的关系以及最近剧情；可以有 1-3 天没记录（直接跳过）。
每天：day 日期数字；emoji 一个表情符号；mood 两个字的情绪词；color 代表这种情绪的浅色十六进制颜色；text TA当天在情绪App里写下的一句话（第一人称，20-50字，具体到当天发生的事，口吻符合TA）。
再写 summary：本月情绪总结，50-90字，第三人称，点出情绪的主线和原因。
JSON：{"days":[{"day":1,"emoji":"😶","mood":"平静","color":"#cfe3ff","text":"……"}],"summary":"……"}`, 3200);
    const days = {};
    (Array.isArray(j && j.days) ? j.days : Array.isArray(j) ? j : []).forEach(x => {
        const d = parseInt(x && x.day, 10); if (!(d >= 1 && d <= dd)) return;
        const c = /^#[0-9a-f]{3,8}$/i.test(String(x.color || '').trim()) ? String(x.color).trim() : '#ffe9a8';
        days[d] = { e: Array.from(String(x.emoji || '🙂').trim())[0] || '🙂', m: clip(stripNarr(x.mood || ''), 6).replace(/…$/, ''), c, t: stripNarr(x.text || '') };
    });
    if (!Object.keys(days).length) throw new Error('没有生成出情绪记录');
    if (!D.world[p.id]) D.world[p.id] = {};
    D.world[p.id].moodcal = { ym: y + '-' + mo, days, sum: stripNarr((j && j.summary) || ''), at: Date.now() };
    saveData();
}
function openMood(p) {
    push(pg => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('情绪', { right: `<button type="button" class="pp-ib pp-w-re" aria-label="重新生成">${I.refresh}</button>` })}<div class="pp-scroll pp-md"></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-md');
        const draw = () => {
            const n = new Date(); const y = n.getFullYear(), mo = n.getMonth(), td = n.getDate();
            const first = (new Date(y, mo, 1).getDay() + 6) % 7; const nd = new Date(y, mo + 1, 0).getDate();
            const m = moodOf(p); const days = (m && m.days) || {};
            const cells = Array.from({ length: first }, () => '<span class="pp-md-d pp-md-blank"></span>').join('') + Array.from({ length: nd }, (_, i) => {
                const d = i + 1, x = days[d];
                return `<button type="button" class="pp-md-d ${d === td ? 'pp-today' : ''}" data-d="${d}"><span class="pp-md-n">${d}</span><i class="pp-md-o ${x ? 'pp-on' : ''}" ${x ? `style="background:${esc(x.c)}"` : ''}>${x ? esc(x.e) : ''}</i></button>`;
            }).join('');
            const keys = Object.keys(days).map(Number).sort((a, b) => b - a);
            const cnt = {}; keys.forEach(d => { const k = days[d].e + ' ' + days[d].m; cnt[k] = (cnt[k] || 0) + 1; });
            const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 4);
            box.innerHTML = `<div class="pp-md-cal"><div class="pp-md-ym">${y}年${mo + 1}月</div><div class="pp-md-wk">${'一二三四五六日'.split('').map(w => `<span>${w}</span>`).join('')}</div><div class="pp-md-grid">${cells}</div></div>
<section class="pp-md-card"><h3>本月情绪</h3>${m ? `${top.length ? `<div class="pp-md-top">${top.map(([k, v]) => `<span>${esc(k)}<em>×${v}</em></span>`).join('')}</div>` : ''}<p>${esc(m.sum || '')}</p>` : '<p class="pp-md-none">本月还没有记录</p>'}</section>
<section class="pp-md-card"><h3>最近记录</h3>${keys.length ? keys.slice(0, 8).map(d => `<div class="pp-md-rec pp-wtap" data-d="${d}"><i class="pp-md-o pp-on" style="background:${esc(days[d].c)}">${esc(days[d].e)}</i><div><b>${esc(days[d].m)}<time>${mo + 1}月${d}日</time></b><p>${esc(days[d].t)}</p></div></div>`).join('') : `<div class="pp-md-empty"><span>还没有情绪记录</span><small>和 TA 多聊聊天,这里会慢慢出现 TA 的情绪变化</small>${spaceAuto(p) ? '' : '<button type="button" class="pp-ypill pp-w-gen">根据角色生成</button>'}</div>`}</section>`;
            box.querySelectorAll('.pp-md-d[data-d], .pp-md-rec[data-d]').forEach(b => b.addEventListener('click', () => { const x = days[+b.dataset.d]; if (x) openMoodDay(p, `${mo + 1}月${b.dataset.d}日`, x); }));
            const g = box.querySelector('.pp-w-gen'); if (g) g.addEventListener('click', run);
        };
        const run = () => {
            if (busy.has('mood:' + p.id)) return;
            const sec = box.querySelectorAll('.pp-md-card')[1]; if (sec) sec.innerHTML = `<h3>最近记录</h3>${skeleton('text', 4)}<div class="pp-md-wait">正在根据角色生成情绪记录…</div>`;
            once('mood:' + p.id, () => genMood(p)).then(() => { if (box.isConnected) draw(); }).catch(e => { if (!box.isConnected) return; draw(); toast(e.message); });
        };
        draw();
        if (spaceAuto(p)) { const m = moodOf(p); if (!m || !m.at || m.at < dayStart()) run(); }
        pg.querySelector('.pp-w-re').addEventListener('click', run);
    });
}

function openMoodDay(p, date, x) {
    push(pg => { pg.classList.add('pp-gray'); pg.innerHTML = `${header('情绪日记')}<div class="pp-scroll pp-wd"><div class="pp-wd-bill pp-wd-mood" style="background:${esc(x.c)}"><small>${esc(date)}</small><b>${esc(x.e)}</b><span>${esc(x.m)}</span></div><div class="pp-card"><p class="pp-wd-p">${esc(x.t).replace(/\n/g, '<br>')}</p></div></div>`; bindBack(pg); });
}

/* ---------------- 记忆库 ---------------- */
async function genMemory(p) {
    const [a, b] = pairOf(p);
    const j = await llmJSON(baseSystem(p), `【记忆库】为${personBrief(p)}整理一份“记忆库”，让这个人物在聊天里更真实。标签里的“我们”指「${a}」和「${b}」。
逐项填写下面每个标签，每项 15-60 字，具体、带细节（人名、地名、物件、事件、习惯），客观陈述：
${MEM_TAGS.map(t => `「${t}」`).join(' ')}
${fitRule()}
人设、世界书和剧情里能找到、或能合理推出来的才写；完全没有依据的项写空字符串 ""，不要编泛泛的内容。MBTI 只写四个字母加一句理由。
JSON：{${MEM_TAGS.map(t => `"${t}":"…"`).join(',')}}`, 2400);
    if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('没有生成出记忆');
    const m = memOf(p); let n = 0;
    MEM_TAGS.forEach(t => { const v = j[t]; if (typeof v === 'string') { m.items[t] = clip(v.trim(), 200).replace(/…$/, ''); if (m.items[t]) n++; } });
    if (!n) throw new Error('没有生成出记忆');
    m.gen = Date.now(); saveData();
}
async function genMemOne(p, k) {
    const [a, b] = pairOf(p);
    const t = await llm(baseSystem(p), `【单项记忆】写出${personBrief(p)}记忆库里「${k}」这一项（“我们”指「${a}」和「${b}」），15-60 字，具体带细节，客观陈述。
${fitRule()}
只输出这一项的内容本身，不要标签名，不要引号。`, 400);
    const v = clip(t.split(/\r?\n/).filter(Boolean).join(' ').replace(/^「?[^」：:]{1,8}」?[：:]\s*/, '').trim(), 200).replace(/…$/, '');
    if (!v) throw new Error('没有生成出内容');
    return v;
}
function openMemory(p) {
    push(pg => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('记忆库', { right: '<button type="button" class="pp-hd-txt pp-mem-add">+添加</button>' })}<div class="pp-scroll pp-mem"><div class="pp-mem-tip">点亮的记忆越多,人物越真实哦!</div><div class="pp-mem-chips"></div><div class="pp-mem-st"></div></div>`;
        bindBack(pg);
        const m = memOf(p);
        const chips = pg.querySelector('.pp-mem-chips'), st = pg.querySelector('.pp-mem-st');
        const draw = () => {
            chips.innerHTML = [...MEM_TAGS, ...m.extra].map(k => `<button type="button" class="pp-mem-c ${m.items[k] && String(m.items[k]).trim() ? 'pp-on' : ''}" data-k="${esc(k)}">${esc(k)}</button>`).join('');
            if (busy.has('mem:' + p.id)) return;
            const lit = litMem(p).length;
            st.innerHTML = `<span>已点亮 ${lit} 条记忆</span><button type="button" class="pp-mem-re">${I.refresh}<span>${m.gen ? '根据角色卡重新生成' : '根据角色卡点亮记忆'}</span></button>`;
            st.querySelector('.pp-mem-re').addEventListener('click', async () => {
                if (m.gen) { const ok = await dialog({ title: '重新生成记忆', text: '会按角色卡重新填写所有固定标签，你改过的内容会被覆盖。', ok: '重新生成' }); if (!ok) return; }
                run();
            });
        };
        const run = () => {
            const t0 = Date.now();
            st.innerHTML = '<span class="pp-mem-wait">正在根据角色卡点亮记忆…</span>';
            const tk = setInterval(() => { const w = st.querySelector('.pp-mem-wait'); if (!w || !w.isConnected) return clearInterval(tk); w.textContent = `正在根据角色卡点亮记忆… ${Math.floor((Date.now() - t0) / 1000)} 秒`; }, 1000);
            once('mem:' + p.id, () => genMemory(p)).then(() => { clearInterval(tk); if (pg.isConnected) { draw(); toast(`已点亮 ${litMem(p).length} 条记忆`, true); } }).catch(e => { clearInterval(tk); if (pg.isConnected) { draw(); toast(e.message); } });
        };
        const edit = async (k, val) => {
            const custom = m.extra.includes(k);
            const r = await dialog({ title: k, fields: [{ k: 'v', type: 'textarea', val: val != null ? val : (m.items[k] || ''), ph: `还没有点亮。写下TA的「${k}」，或者让AI根据角色卡生成` }], ok: '保存', alt: 'AI生成' });
            if (!r) return;
            if (r.__alt) {
                toast('正在根据角色卡生成…');
                try { const v = await once('mem1:' + p.id + k, () => genMemOne(p, k)); if (pg.isConnected) edit(k, v); } catch (e) { toast(e.message); }
                return;
            }
            if (!r.v && custom) { m.extra = m.extra.filter(x => x !== k); delete m.items[k]; }
            else m.items[k] = r.v;
            saveData(); draw(); toast(r.v ? '已点亮' : '已清空');
        };
        chips.addEventListener('click', e => { const b = e.target.closest('.pp-mem-c'); if (b) edit(b.dataset.k); });
        pg.querySelector('.pp-mem-add').addEventListener('click', async () => {
            const r = await dialog({ title: '添加记忆', fields: [{ k: 'n', label: '标签', ph: '如：小时候的事、最近在忙的事' }, { k: 'v', label: '内容', type: 'textarea', ph: '写下这条记忆' }], ok: '添加' });
            if (!r) return;
            const n = clip(r.n, 10).replace(/…$/, '');
            if (!n) return toast('请填写标签');
            if (!MEM_TAGS.includes(n) && !m.extra.includes(n)) m.extra.push(n);
            if (r.v) m.items[n] = r.v;
            saveData(); draw(); toast('添加成功');
        });
        draw();
        if (!m.gen && !litMem(p).length) run();
        else if (busy.has('mem:' + p.id)) run();
    });
}

/* ---------------- 人物事件 ---------------- */
async function genEvents(p) {
    const ch = curChar() || { name: 'TA' };
    const [a, b] = pairOf(p);
    const chat = chatOf(p);
    const phone = chat && chat.log && chat.log.length ? logToText(chat.log.filter(x => x.t === 'time' || x.t === 'msg').slice(-60), ch.name, chat.name).replace(/^我：/gm, ch.name + '：') : '';
    const st = recentHistory(60);
    const have = eventsOf(p).map(e => e.title).join('、');
    const j = await llmJSON(baseSystem(p), `【人物事件】根据下面的聊天记录，整理出「${a}」和「${b}」之间共同经历过的重要事件，3-6 件，按时间先后。
每件：title 标题 4-12 字；time 时间（用剧情里的说法，如“初遇那天”“上周五夜里”）；text 经过 30-80 字，客观陈述，带具体细节。
只写记录里真实发生过、或人设里明确写到的过往；不要编造；${have ? '已经记下的不要重复：' + have + '；' : ''}
${fitRule()}
${st ? '【酒馆聊天记录】\n' + st + '\n' : ''}${phone ? '【手机里「' + a + '」和「' + b + '」的聊天】\n' + phone + '\n' : ''}
JSON 数组：[{"title":"","time":"","text":""}]`, 2000);
    const arr = (Array.isArray(j) ? j : (j && (j.events || j.items)) || []).filter(x => x && x.title).map(x => ({ id: uid(), title: clip(stripNarr(x.title), 20).replace(/…$/, ''), time: clip(stripNarr(x.time || ''), 16).replace(/…$/, ''), text: stripNarr(x.text || ''), ai: true }));
    const list = eventsOf(p); const seen = new Set(list.map(e => e.title));
    const add = arr.filter(e => e.title && !seen.has(e.title));
    if (!add.length) throw new Error(arr.length ? '没有新的事件' : '没有整理出事件');
    list.push(...add); saveData();
    return add.length;
}
function openEvents(p) {
    push(pg => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('人物事件', { right: '<button type="button" class="pp-hd-txt pp-ev-add">+添加</button>' })}<div class="pp-scroll pp-ev"><div class="pp-ev-tip">记录你们共同经历的重要事件</div><div class="pp-ev-list"></div></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-ev-list');
        const draw = () => {
            const list = eventsOf(p);
            box.innerHTML = list.map((e, i) => `<button type="button" class="pp-ev-i" data-i="${i}"><div class="pp-ev-h"><b>${esc(e.title)}</b>${e.time ? `<time>${esc(e.time)}</time>` : ''}</div>${e.text ? `<p>${esc(e.text)}</p>` : ''}</button>`).join('');
        };
        const manual = async (e) => {
            const r = await dialog({ title: e ? '编辑事件' : '添加事件', fields: [{ k: 'title', label: '事件', ph: '如：第一次一起看雪', val: e ? e.title : '' }, { k: 'time', label: '时间', ph: '如：去年冬天', val: e ? e.time : '' }, { k: 'text', label: '经过', type: 'textarea', ph: '发生了什么', val: e ? e.text : '' }], ok: '保存' });
            if (!r) return; if (!r.title) return toast('请填写事件');
            if (e) Object.assign(e, { title: r.title, time: r.time, text: r.text }); else eventsOf(p).push({ id: uid(), title: r.title, time: r.time, text: r.text });
            saveData(); draw(); toast('已保存');
        };
        const gen = async () => {
            const tip = el(`<div class="pp-gen-card">${skeleton('text', 3)}<span>正在从聊天记录里整理事件…</span></div>`);
            box.appendChild(tip);
            try { const n = await once('ev:' + p.id, () => genEvents(p)); toast(`整理出 ${n} 件事`, true); } catch (er) { toast(er.message); }
            if (pg.isConnected) draw();
        };
        box.addEventListener('click', ev => {
            const b = ev.target.closest('.pp-ev-i'); if (!b) return;
            const list = eventsOf(p); const e = list[+b.dataset.i]; if (!e) return;
            actionSheet([{ label: '编辑', fn: () => manual(e) }, { label: '删除', danger: true, fn: () => { D.events[p.id] = list.filter(x => x !== e); saveData(); draw(); } }]);
        });
        pg.querySelector('.pp-ev-add').addEventListener('click', () => actionSheet([{ label: '手动添加', fn: () => manual(null) }, { label: '根据聊天记录生成', fn: gen }]));
        draw();
    });
}

/* ---------------- 聊天模式 ---------------- */
const STYLE_TAGS = ['冷酷', '傲娇', '强势', '奶狗', 'AI生成'];
async function genStyle(p, tag) {
    const nm = pName(p);
    const t = await llm(baseSystem(p), `【语言风格】写出「${nm}」在手机上打字聊天时的语言风格说明，120-180 字。${tag && tag !== 'AI生成' ? `以「${tag}」为基调，但必须和${nm}本来的人设、身份、性格对得上，是${nm}式的${tag}，不是模板化的${tag}。` : `完全根据${nm}的人设、性格和最近剧情来总结。`}
从口头禅、常用词、句子长短、标点和语气词习惯、对不同人的态度、会不会用表情这些角度写，最好举一两句${nm}会发的原话。
${fitRule()}
只输出说明正文，不要标题。`, 600);
    const v = t.split(/\r?\n/).map(x => x.trim()).filter(Boolean).join('\n');
    if (!v) throw new Error('没有生成出内容');
    return v;
}
function openChatMode(p, after) {
    const entry = push(pg => {
        pg.classList.add('pp-white');
        const cs = csOf(p);
        const sw = (k, n, sub, on) => `<div class="pp-cm-r"><div><b>${n}</b><small>${sub}</small></div><label class="pp-switch"><input type="checkbox" data-s="${k}" ${on ? 'checked' : ''}><i></i></label></div>`;
        pg.innerHTML = `${header('聊天模式')}<div class="pp-scroll pp-cm">
<h3><span>模式选择</span></h3>${sw('story', '剧情模式', '消息里会带简短的（）动作、表情,适合剧情推进', cs.mode === 'story')}${sw('simple', '简洁模式', '活人感MAX,没有()动作、表情说明', cs.mode !== 'story')}
<h3><span>语言风格</span></h3><div class="pp-cm-tags">${STYLE_TAGS.map(t => `<button type="button" class="pp-cm-tag" data-t="${t}">${t}</button>`).join('')}</div>
<div class="pp-cm-ta"><textarea placeholder="1.输入或点击人设标签自动生成语言风格&#10;2.可从口头禅、人物性格,如高傲、谦逊等角度入手">${esc(cs.style)}</textarea><em class="pp-cnt">${cs.style.length}字</em></div>
<h3><span>聊天功能</span></h3>${sw('emoji', '表情回复', '开启后人物有一定几率回复表情包', cs.emoji)}${sw('timeAware', '时间感知', '开启后人物能感知当前的真实时间(按设置里的所在地区)', cs.timeAware)}${sw('typing', '输入状态', '开启后会展示人物的正在输入...的状态', cs.typing)}${sw('read', '已读回执', '开启后你发出的消息下面显示「未读 / 已读」', cs.read)}</div>`;
        bindBack(pg);
        const ta = pg.querySelector('textarea'), cnt = pg.querySelector('.pp-cm-ta .pp-cnt');
        let st = 0;
        ta.addEventListener('input', () => { cnt.textContent = `${ta.value.length}字`; clearTimeout(st); st = setTimeout(() => { cs.style = ta.value.trim(); saveData(); }, 300); });
        ta.addEventListener('change', () => { cs.style = ta.value.trim(); saveData(); });
        pg.querySelectorAll('input[data-s]').forEach(i => i.addEventListener('change', () => {
            const k = i.dataset.s;
            if (k === 'story' || k === 'simple') {
                cs.mode = (k === 'story') === i.checked ? 'story' : 'simple';
                pg.querySelector('[data-s=story]').checked = cs.mode === 'story';
                pg.querySelector('[data-s=simple]').checked = cs.mode !== 'story';
                toast(cs.mode === 'story' ? '已切换为剧情模式' : '已切换为简洁模式');
            } else { cs[k] = i.checked; toast(`已${i.checked ? '开启' : '关闭'}${i.closest('.pp-cm-r').querySelector('b').textContent}`); }
            saveData();
        }));
        pg.querySelectorAll('.pp-cm-tag').forEach(b => b.addEventListener('click', async () => {
            if (busy.has('style:' + p.id)) return;
            pg.querySelectorAll('.pp-cm-tag').forEach(x => x.classList.toggle('pp-on', x === b));
            const old = ta.value; ta.value = ''; ta.placeholder = '正在根据人设生成语言风格…'; ta.disabled = true;
            try { const v = await once('style:' + p.id, () => genStyle(p, b.dataset.t)); ta.value = v; cs.style = v; saveData(); }
            catch (e) { ta.value = old; toast(e.message); }
            ta.disabled = false; ta.placeholder = '1.输入或点击人设标签自动生成语言风格\n2.可从口头禅、人物性格,如高傲、谦逊等角度入手'; cnt.textContent = `${ta.value.length}字`;
        }));
    });
    entry.onPop = () => { const t = entry.el.querySelector('textarea'); if (t && !t.disabled) { csOf(p).style = t.value.trim(); saveData(); } if (after) after(); stack.forEach(e => { if (e.el._refresh && e !== entry) try { e.el._refresh(); } catch (er) { /* ignore */ } }); };
    return entry;
}

/* ---------------- 切换大模型 ---------------- */
function openModelSwitch(p) {
    push(pg => {
        pg.classList.add('pp-white');
        const draw = () => {
            const s = S(); D.model = D.model || {};
            const cur = D.model[p.id] || null;
            const opts = [{ mode: '', model: '', name: '跟随全局设置', sub: '使用「我的 → 更多」里选的 API' }, { mode: 'st', model: '', name: '酒馆当前 API', sub: '酒馆里正在连接的 API 和模型' }];
            const models = [...new Set([s.api.model, ...(s.api.models || [])].filter(Boolean))];
            if (s.api.url && models.length) models.forEach(m => opts.push({ mode: 'custom', model: m, name: m, sub: '自定义 API' + (m === s.api.model ? ' · 全局默认模型' : '') }));
            else opts.push({ mode: 'custom', model: '', name: '自定义 API', sub: '还没填好地址和模型,点这里去设置', off: true });
            const isOn = o => cur ? (o.mode === cur.mode && (o.mode !== 'custom' || o.model === cur.model)) : o.mode === '';
            pg.innerHTML = `${header('切换大模型')}<div class="pp-scroll pp-ms"><div class="pp-ms-tip">若对当前人物的回复不满意,可切换该人物所使用的AI大模型</div>${opts.map((o, i) => `<div class="pp-ms-r" data-i="${i}"><div><b>${esc(o.name)}</b><small>${esc(o.sub)}</small></div><label class="pp-switch"><input type="checkbox" ${isOn(o) ? 'checked' : ''} ${o.off ? 'disabled' : ''}><i></i></label></div>`).join('')}<button type="button" class="pp-ms-set">管理 API / 拉取模型<span class="pp-chev">${I.chevR}</span></button></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-ms-r').forEach(r => {
                const o = opts[+r.dataset.i];
                if (o.off) { r.addEventListener('click', () => openSettings()); return; }
                r.querySelector('input').addEventListener('change', e => {
                    if (!e.target.checked && isOn(o)) { delete D.model[p.id]; }
                    else if (o.mode) D.model[p.id] = { mode: o.mode, model: o.model }; else delete D.model[p.id];
                    saveData(); draw(); toast(`「${pName(p)}」将使用：${D.model[p.id] ? (D.model[p.id].mode === 'st' ? '酒馆当前 API' : D.model[p.id].model) : '全局设置'}`);
                });
            });
            pg.querySelector('.pp-ms-set').addEventListener('click', () => { const e = openSettings(); if (e) e.onPop = draw; });
        };
        draw();
    });
}

/* ---------------- 编辑人物 ---------------- */
// v1.3.3 人物设定直接取酒馆里的原文：主人=角色卡，联系人=世界书条目；1.3.5 不再限制字数（不截断）
// 1.6.4 角色卡完整人设：描述全文 + 性格 + 场景（有就带，带标签），不截断、不按关键词筛
function cardPersonaFull() {
    const ch = rawChar(); if (!ch) return '';
    const d = ch.data || {}; const nm = ch.name || 'TA';
    const da = String(ch.description || ''), db = String(d.description || ''); const desc = String(sub(db.length > da.length ? db : da, nm) || '').trim(), per = String(sub(ch.personality || d.personality, nm) || '').trim(), sc = String(sub(ch.scenario || d.scenario, nm) || '').trim();
    void per; void sc;   // 1.6.6 只要角色描述（人设），不带性格/场景/开场白
    return desc;
}
// 这个联系人就是酒馆角色卡本人（「我自己的号」里的角色，或和角色卡同名的联系人）
function isCardCharP(p) {
    if (!p || p.group || isOwnerP(p)) return false;
    const ch = rawChar(); if (!ch) return false;
    if (p.stChar && p.stChar === (ch.avatar || ch.name)) return true;
    if (isUserAcct() && p.isUser) return true;
    return !!ch.name && String(p.name || '').trim() === String(ch.name).trim();
}
function ownerDefaultSetting() {
    if (isUserAcct()) { const u = realUser(); return u.descFull || (curChar() || {}).desc || ''; }
    return cardPersonaFull();
}
function stBooks() {
    const c = ctx(); const ch = rawChar() || {}; const ex = (ch.data && ch.data.extensions) || {}; const out = [...(S().wi.books || [])];
    try { out.push((c.chatMetadata || c.chat_metadata || {}).world_info); } catch (e) { /* ignore */ }
    out.push(ex.world);
    try { const cl = (wiMod && wiMod.world_info && wiMod.world_info.charLore) || []; const f = cl.find(x => x && x.name && ch.avatar && x.name.replace(/\.[^.]+$/, '') === ch.avatar.replace(/\.[^.]+$/, '')); if (f) out.push(...(f.extraBooks || [])); } catch (e) { /* ignore */ }
    try { out.push(...((wiMod && wiMod.selected_world_info) || [])); } catch (e) { /* ignore */ }
    return [...new Set(out.filter(x => typeof x === 'string' && x))];
}
// 1.6.7 酒馆开了「懒加载角色」时，角色列表里只是简版卡（没有完整描述），按酒馆卡格式（V2/V3）向酒馆要整张卡再读 description
async function stFullChar() {
    const ch = rawChar(); if (!ch || !ch.avatar) return;
    const c = ctx();
    try { if (ch.shallow && typeof c.unshallowCharacter === 'function') { const i = (c.characters || []).indexOf(ch); if (i >= 0) await c.unshallowCharacter(i); } } catch (e) { /* ignore */ }
    const cur = rawChar() || ch;
    try {
        const hd = typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
        const r = await fetch('/api/characters/get', { method: 'POST', headers: hd, body: JSON.stringify({ avatar_url: cur.avatar }) });
        if (!r.ok) return;
        const full = await r.json(); if (!full || typeof full !== 'object') return;
        const fd = full.data || {}; const fdesc = String(fd.description || full.description || '');
        if (fdesc.length >= String(cur.description || (cur.data || {}).description || '').length) { cur.description = fdesc; cur.data = Object.assign({}, cur.data || {}, fd, { description: fdesc }); delete cur.shallow; }
    } catch (e) { /* ignore */ }
}
async function stWarm() { await stFullChar(); for (const b of stBooks()) await wiEntries(b); }
function nameHit(nm, comment, keys) { return !!nm && (String(comment || '').includes(nm) || (keys || []).some(k => { k = String(k || '').trim(); return k && (k.includes(nm) || (k.length >= 2 && nm.includes(k))); })); }
function stNpcSetting(p) {
    const nm = String(p.name || '').trim(); if (!nm) return '';
    const ch = rawChar() || {}; const cn = ch.name || 'TA'; const out = [];
    if (isCardCharP(p)) { const full = cardPersonaFull(); if (full) return full; }   // 1.6.4 角色本人：整张卡，不再只挑含名字的句子
    if (p.isUser && !isUserAcct()) { const u = realUser().descFull; if (u) out.push(u); }   // 联系人里的用户本人：酒馆人设（完整）
    const cb = ch.data && ch.data.character_book && Array.isArray(ch.data.character_book.entries) ? ch.data.character_book.entries : [];
    cb.forEach(e => { if (e && e.enabled !== false && e.content && nameHit(nm, e.comment || e.name, e.keys || e.key)) out.push(sub(e.content, cn)); });
    stBooks().forEach(b => (wiCache[b] || []).forEach(e => { if (!e.disable && nameHit(nm, e.comment, e.keys)) out.push(sub(e.content, cn)); }));
    if (!out.length) { const desc = sub(ch.description || (ch.data || {}).description, cn); desc.split(/\r?\n/).filter(l => l.includes(nm)).forEach(l => out.push(l.trim())); }
    return [...new Set(out)].join('\n').trim();
}
function stSetting(p) { try { return isOwnerP(p) ? ownerDefaultSetting() : (p.group ? '' : stNpcSetting(p)); } catch (e) { return ''; } }
function oldSummary(p) { const ch = curChar() || { name: 'TA' }; return clip([p.relation && ('和' + ch.name + '的关系：' + p.relation), p.intro, p.tags && p.tags.length && ('标签：' + p.tags.join(' / '))].filter(Boolean).join('\n'), 500).replace(/…$/, ''); }
function settingOf(p) { const pe = personEdit(p); return pe.setting || stSetting(p); }
async function genPersonSetting(p) {
    const ch = curChar() || { name: 'TA' }; const nm = pName(p); const [a, b] = pairOf(p);
    const t = await llm(baseSystem(p), `【人物设定】为${personBrief(p)}写一段人物设定，200-400 字：身份来历、性格、说话方式、和「${a === nm ? b : a}」的关系、最近的处境，写成第三人称的设定说明。${isOwnerP(p) ? '' : `TA是「${ch.name}」手机里的联系人，要和${ch.name}的人设、世界和剧情严丝合缝。`}
${fitRule()}
只输出设定正文，不要标题，不要分点编号。`, 1200);
    const v = t.split(/\r?\n/).map(x => x.trim()).filter(Boolean).join('\n');
    if (!v) throw new Error('没有生成出内容');
    return v;
}
async function genGreeting(p, story) {
    const nm = pName(p); const [a, b] = pairOf(p);
    const to = a === nm ? b : a;
    const t = await llm(baseSystem(p), `【开场白】写「${nm}」在聊天App里主动发给「${to}」的一句开场白，不超过 40 字，完全是${nm}会说的话，符合TA的性格、两人的关系和最近剧情。
${story ? '可以在开头带一个简短的（）动作或表情，十字以内。' : '只写台词本身，不要任何（）动作、表情或说明。'}
${fitRule()}
只输出这一句话，不要说话人，不要引号。`, 300);
    let v = t.split(/\r?\n/).map(x => x.trim()).filter(Boolean)[0] || '';
    v = v.replace(/^[^：:（(]{1,12}[：:]\s*/, '').replace(/^["“「](.*)["”」]$/, '$1');
    if (!story) v = stripNarr(v);

    if (!v) throw new Error('没有生成出内容');
    return v;
}
function openEditPerson(p, after) {
    const entry = push(pg => {
        pg.classList.add('pp-white');
        const own = isOwnerP(p); const ch = curChar() || { name: 'TA' };
        const pe = personEdit(p);
        let defSet = stSetting(p) || (own ? '' : oldSummary(p));
        let av = own ? (D.profile.avatar || '') : (p.avatar || '');
        let gender = (own ? D.profile.gender : p.gender) || '无';
        let kind = pe.kind === 'manual' ? 'manual' : 'ai';
        let pub = !!pe.pub;
        const name0 = own ? ownerName() : p.name;
        const chips = (k, list, cur) => `<div class="pp-chips-in pp-ep-ch" data-c="${k}">${list.map(([v, n, sub]) => `<button type="button" class="pp-chip ${v === cur ? 'pp-on pp-dark' : ''} ${sub ? 'pp-chip2' : ''}" data-v="${v}">${n}${sub ? `<small>${sub}</small>` : ''}</button>`).join('')}</div>`;
        pg.innerHTML = `${header('编辑人物', { right: '<button type="button" class="pp-hd-txt pp-done">完成</button>' })}<div class="pp-scroll pp-form pp-ep">
<div class="pp-f-av"><label class="pp-ep-av">${avatarHTML(own ? { owner: true, name: name0 } : p, 'pp-av96 pp-round')}<input type="file" accept="image/*" hidden></label><span class="pp-f-up">上传照片</span></div>
<div class="pp-f-row"><span>昵称</span><input class="pp-f-in pp-ep-n" value="${esc(name0)}"><em class="pp-cnt">${Array.from(name0).length}字</em></div>
<div class="pp-f-row"><span>性别</span>${chips('g', [['男', '男'], ['女', '女'], ['无', '无']], gender)}</div>
<div class="pp-f-row"><span>类型</span>${chips('k', [['ai', 'AI互动', '智能回复'], ['manual', '做饭', '自定义回复']], kind)}</div>
<div class="pp-f-row"><span>出处</span><input class="pp-f-in pp-ep-o" placeholder="输入人物出处,没有则不用输入" value="${esc(pe.origin || '')}"><em class="pp-cnt">${(pe.origin || '').length}字</em></div>
<div class="pp-f-row pp-f-col"><div class="pp-ep-lh"><span>人物设定</span><button type="button" class="pp-ep-ai" data-g="set">${I.wand}AI生成</button><button type="button" class="pp-ep-ai pp-ep-sync">从酒馆同步</button></div><textarea class="pp-f-ta pp-ep-s" placeholder="介绍一下TA的身份、性格、说话方式">${esc(pe.setting || defSet)}</textarea><em class="pp-cnt pp-cnt-b">0字</em></div>
<div class="pp-f-row pp-f-col"><div class="pp-ep-lh"><span>开场白</span><button type="button" class="pp-ep-ai" data-g="greet">${I.wand}AI生成</button></div><textarea class="pp-f-ta pp-ep-g" placeholder="TA开口说的第一句话">${esc(pe.greet || '')}</textarea><em class="pp-cnt pp-cnt-b">0字</em></div>
${natIsUser(p) ? '' : natRowHTML(p)}
<div class="pp-f-row"><span>人物状态</span>${chips('pub', [['0', '私密'], ['1', '公开']], pub ? '1' : '0')}</div></div>`;
        bindBack(pg);
        const natVal = pg.querySelector('.pp-nat-open') ? bindNatRow(pg, p) : null;
        const n = pg.querySelector('.pp-ep-n'), o = pg.querySelector('.pp-ep-o'), s = pg.querySelector('.pp-ep-s'), g = pg.querySelector('.pp-ep-g');
        const cnt = (inp, max) => { const c = inp.closest('.pp-f-row').querySelector('.pp-cnt'); const up = () => { const l = Array.from(inp.value).length; c.textContent = max ? `${l}/${max}` : `${l}字`; }; inp.addEventListener('input', up); up(); };
        cnt(n, 0); cnt(o, 0); cnt(s, 0); cnt(g, 0);
        const fit = () => { s.style.height = 'auto'; s.style.height = Math.min(Math.max(s.scrollHeight, 110), 380) + 'px'; }; s.addEventListener('input', fit); requestAnimationFrame(fit);
        let touched = false; s.addEventListener('input', e => { if (e.isTrusted) touched = true; });
        const pull = async () => { try { await stWarm(); } catch (e) { /* ignore */ } return stSetting(p); };
        if (!pe.setting) pull().then(v => { if (v && !touched && v !== s.value) { defSet = v; s.value = v; s.dispatchEvent(new Event('input')); } });
        pg.querySelector('.pp-ep-sync').addEventListener('click', async () => { const v = await pull(); if (!v) return toast('酒馆里没找到TA的设定（角色卡 / 世界书）'); defSet = v; s.value = v; touched = false; s.dispatchEvent(new Event('input')); toast('已从酒馆同步', true); });
        pg.querySelectorAll('.pp-ep-ch').forEach(box => box.addEventListener('click', e => {
            const b = e.target.closest('.pp-chip'); if (!b) return;
            box.querySelectorAll('.pp-chip').forEach(x => { x.classList.toggle('pp-on', x === b); x.classList.toggle('pp-dark', x === b); });
            const v = b.dataset.v, k = box.dataset.c;
            if (k === 'g') gender = v; else if (k === 'k') { kind = v; if (v === 'manual') toast('做饭：聊天时你自己写双方的消息，TA不会自动回复'); } else pub = v === '1';
        }));
        const fi = pg.querySelector('input[type=file]');
        pg.querySelector('.pp-f-up').addEventListener('click', () => fi.click());
        fi.addEventListener('change', () => readImg(fi.files[0], 320).then(d => { av = d; pg.querySelector('.pp-ep-av .pp-av').outerHTML = `<span class="pp-av pp-av96 pp-round"><img src="${d}" alt=""></span>`; }).catch(() => toast('图片读取失败')));
        pg.querySelectorAll('.pp-ep-ai').forEach(b => b.addEventListener('click', async () => {
            const k = b.dataset.g; const ta = k === 'set' ? s : g;
            if (b.disabled) return; b.disabled = true; const old = b.innerHTML; b.innerHTML = '生成中…';
            try { const v = await once(k + ':' + p.id, () => k === 'set' ? genPersonSetting(p) : genGreeting(p, isStory(p))); ta.value = v; ta.dispatchEvent(new Event('input')); }
            catch (e) { toast(e.message); }
            b.disabled = false; b.innerHTML = old;
        }));
        pg.querySelector('.pp-done').addEventListener('click', () => {
            const nm = n.value.trim(); if (!nm) return toast('请输入昵称');
            const set = s.value.trim();
            const vals = { origin: o.value.trim(), setting: set && set !== defSet ? set : '', greet: g.value.trim(), kind, pub };
            if (own) { D.profile.nick = nm !== ch.name ? nm : ''; D.profile.gender = gender; D.profile.avatar = av; Object.assign(D.ownerEdit || (D.ownerEdit = {}), vals); }
            else { p.name = nm; p.gender = gender === '无' ? '' : gender; p.avatar = av; Object.assign(p, vals); }
            if (natVal) { setNative(p, natVal()); setSayZh(p, natVal.zh()); }
            saveData(); pop(); refreshTab(); stack.forEach(e => { if (e.el._refresh) try { e.el._refresh(); } catch (er) { /* ignore */ } }); toast('保存成功');
        });
    });
    if (after) entry.onPop = after;
    return entry;
}

/* ===== 46_group.js ===== */
/* ---------------- 备注（1.3.6）：只改显示名，提示词里仍用真名 ---------------- */
// 存在当前手机（账号）的数据里，所以登角色的号 / 自己的号各存各的
function remarkOf(p) { if (!p || p.group || isOwnerP(p) || !D) return ''; return String((D.remark || {})[p.id] || '').trim(); }
function setRemark(p, v) { D.remark = D.remark || {}; v = clip(String(v || '').trim(), 16); if (v && v !== p.name) D.remark[p.id] = v; else delete D.remark[p.id]; saveData(); }
function dn(p) { return remarkOf(p) || (p && p.name) || ''; }
function dnName(n) { const p = n ? personByName(n) : null; return p ? dn(p) : (n || ''); }
function remarkNote(p) { const r = remarkOf(p); return r ? `用户给TA的备注：${r}（只是手机上的显示名，TA的真名仍是「${p.name}」，说话人写真名）` : ''; }
// 群聊列表最后一条的「某人：」前缀也换成备注
function lastDisp(c) { const t = String(c.last || ''); if (!c.group) return t; const m = t.match(/^([^：:]{1,12})[：:]/); return m ? dnName(m[1]) + '：' + t.slice(m[0].length) : t; }
async function editRemark(p, after) {
    const r = await dialog({ title: '设置备注', text: `留空则显示原名「${p.name}」`, fields: [{ k: 'v', ph: p.name, val: remarkOf(p) }], ok: '保存' });
    if (!r) return;
    setRemark(p, r.v); toast(remarkOf(p) ? '备注已保存' : '已恢复原名'); refreshTab(); if (after) after();
    try { document.querySelectorAll('#pp-root .pp-chatpage').forEach(pg => { if (pg._chatId !== p.id) return; const t = pg.querySelector('.pp-hd-t'); if (t) t.textContent = dn(p); if (pg._refresh) pg._refresh(); }); } catch (e) { /* ignore */ }
}

/* ---------------- 群聊管理（1.3.6 → 1.4.1）：群主 / 管理员 / 拉人 / 踢人 / 禁言 / 群黑名单 / 头衔 ---------------- */
const GME = '@me';   // 手机主人（“我”）在群里的 key；其他成员用名字
const MUTE_FOREVER = 9e15;
// 1.4.1：你永远是群主。以前由别人当群主的群，原群主改成管理员
function gInit(g) {
    if (!Array.isArray(g.admins)) g.admins = [];
    // 1.5.9：角色建的群（g.cown）群主可以是某个角色；其他群仍默认你是群主
    if (g.cown && g.owner && g.owner !== GME && !(g.members || []).includes(g.owner)) g.cown = false;
    if (g.owner !== GME && !g.cown) { const o = g.owner; g.owner = GME; if (o && (g.members || []).includes(o) && !g.admins.includes(o)) g.admins.push(o); }
    g.admins = g.admins.filter(a => a !== g.owner);
    if (!g.mute || typeof g.mute !== 'object') g.mute = {};
    if (!g.titles || typeof g.titles !== 'object') g.titles = {};
    if (!Array.isArray(g.ban)) g.ban = [];
    return g;
}
function gKeyOf(n, ch) { n = String(n || '').trim(); return !n || n === '我' || n === (ch || curChar() || {}).name ? GME : n; }
function gName(k) { return k === GME ? ownerName() : dnName(k); }
function gRole(g, k) { gInit(g); return g.owner === k ? 'owner' : g.admins.includes(k) ? 'admin' : 'member'; }
function gMutedUntil(g, k) { const t = ((g && g.mute) || {})[k]; return t && t > Date.now() ? t : 0; }
function gIsMuted(g, k) { gInit(g); if (gMutedUntil(g, k)) return true; return !!g.muteAll && gRole(g, k) === 'member'; }
function gIsBanned(g, k) { return !!(g && Array.isArray(g.ban) && g.ban.includes(k)); }
function gCan(g, actor, target, act) {
    const ra = gRole(g, actor);
    if (act === 'muteAll') return ra !== 'member';
    if (act === 'title') return ra === 'owner';          // 头衔：只有群主能设（也能给自己设）
    if (act === 'invite' || act === 'ban') return ra === 'owner';
    if (actor === target) return false;
    const rt = gRole(g, target);
    if (act === 'admin') return ra === 'owner';
    return ra === 'owner' || (ra === 'admin' && rt === 'member');   // kick / mute
}
function gSys(g, text) { (g.log = g.log || []).push({ t: 'sys', text }); g.last = text; saveData(); }
function gTitle(g, k) { return String(((g && g.titles) || {})[k] || '').trim(); }
// 名字旁边的小标签：群主 / 管理员 + QQ 式头衔（群主设置的自定义头衔）
function gBadge(g, k) {
    const r = gRole(g, k), t = gTitle(g, k);
    return (r === 'owner' ? '<em class="pp-gbadge pp-gb-o">群主</em>' : r === 'admin' ? '<em class="pp-gbadge pp-gb-a">管理员</em>' : '')
        + (t ? `<em class="pp-gbadge pp-gb-t">${esc(t)}</em>` : '');
}
function muteLeft(t) { if (t >= MUTE_FOREVER - 1) return '永久'; const m = Math.max(1, Math.ceil((t - Date.now()) / 60000)); return m < 60 ? m + '分钟' : m < 1440 ? Math.ceil(m / 60) + '小时' : Math.ceil(m / 1440) + '天'; }
const MUTE_OPTS = [['10分钟', 10], ['1小时', 60], ['1天', 1440]];
const MUTE_MAX = 30 * 1440;   // 自定义最长 30 天
function muteLabel(min) { const o = MUTE_OPTS.find(x => x[1] === min); if (o) return o[0]; return min % 1440 === 0 ? min / 1440 + '天' : min % 60 === 0 ? min / 60 + '小时' : min + '分钟'; }
// 「30」「30分钟」「2小时」「1.5h」「3天」→ 分钟
function parseMute(s) {
    const m = String(s || '').trim().match(/^(\d+(?:\.\d+)?)\s*(分钟|分|m|min|小时|时|h|天|日|d)?$/i); if (!m) return 0;
    const u = (m[2] || '分钟').toLowerCase(); const n = parseFloat(m[1]);
    const min = Math.round(/^(小时|时|h)$/.test(u) ? n * 60 : /^(天|日|d)$/.test(u) ? n * 1440 : n);
    return min > 0 ? Math.min(min, MUTE_MAX) : 0;
}
function gMute(g, k, min) { gInit(g); g.mute[k] = min ? Date.now() + min * 60000 : MUTE_FOREVER; gSys(g, `${gName(k)}被禁言${min ? muteLabel(min) : '（永久）'}`); }
function gUnmute(g, k) { gInit(g); delete g.mute[k]; gSys(g, `${gName(k)}被解除禁言`); }
function gSetAdmin(g, k, on, by) { gInit(g); if (k === g.owner) return; g.admins = g.admins.filter(x => x !== k); if (on) g.admins.push(k); gSys(g, by ? `${gName(by)} 将 ${gName(k)} ${on ? '设为管理员' : '取消管理员'}` : on ? `${gName(k)}被设为管理员` : `${gName(k)}被取消管理员`); }
function gKick(g, k) { gInit(g); const nm = gName(k); g.members = (g.members || []).filter(x => x !== k); g.admins = g.admins.filter(x => x !== k); delete g.mute[k]; delete g.titles[k]; g.kicked = [...new Set([...(g.kicked || []), k])]; gSys(g, `${nm}被移出群聊`); }
function gMuteAll(g, on) { gInit(g); g.muteAll = !!on; gSys(g, on ? '群主或管理员开启了全员禁言' : '全员禁言已关闭'); }
// 拉人：黑名单里的人拉不进来
function gInvite(g, keys) {
    gInit(g);
    const add = (keys || []).filter(k => k && k !== GME && !gIsBanned(g, k) && !(g.members || []).includes(k));
    if (!add.length) return [];
    g.members = [...(g.members || []), ...add];
    g.kicked = (g.kicked || []).filter(x => !add.includes(x));
    gSys(g, `你邀请了${add.map(gName).join('、')}加入群聊`);
    return add;
}
// 群黑名单：在群里的人会先被移出群聊；拉黑后不能再被邀请、不会在群里说话
function gBan(g, k) { gInit(g); if (!k || k === GME || gIsBanned(g, k)) return; if ((g.members || []).includes(k)) gKick(g, k); g.ban.push(k); saveData(); }
function gUnban(g, k) { gInit(g); g.ban = g.ban.filter(x => x !== k); saveData(); }
function gSetTitle(g, k, t) {
    gInit(g); t = clip(String(t || '').replace(/\s+/g, ''), 6);
    if (t === gTitle(g, k)) return false;
    if (t) { g.titles[k] = t; gSys(g, `${gName(k)}获得群主授予的「${t}」头衔`); } else { delete g.titles[k]; gSys(g, `${gName(k)}的头衔被取消`); }
    return true;
}
// 写进提示词：群主、管理员、头衔、谁被禁言 / 踢出 / 拉黑
function gPromptNote(g) {
    gInit(g); const ch = curChar() || { name: 'TA' };
    const nm = k => k === GME ? `${ch.name}（我）` : k;
    const out = [`群主：${nm(g.owner)}`];
    if (g.owner !== GME) out.push(`群主「${g.owner}」如果想设置 / 取消管理员，可以单独写一行「${g.owner}：[设为管理员:成员名]」或「${g.owner}：[取消管理员:成员名]」（只有群主能这样做，偶尔用，不要乱用）`);
    if (g.admins.length) out.push(`管理员：${g.admins.map(nm).join('、')}`);
    const tt = [GME, ...(g.members || [])].filter(k => gTitle(g, k)).map(k => `${nm(k)}「${gTitle(g, k)}」`);
    if (tt.length) out.push(`群头衔（群主给成员设的称号，显示在名字旁边，聊天时可以拿来调侃或称呼）：${tt.join('、')}`);
    const muted = (g.members || []).filter(m => gIsMuted(g, m));
    if (g.muteAll) out.push('现在开启了全员禁言，只有群主和管理员能发言');
    if (muted.length) out.push(`以下成员正在被禁言，不能发任何消息，绝对不要写他们说话：${muted.join('、')}`);
    try { const nt = gNoticeNote(g); if (nt) out.push(nt); } catch (e) { /* ignore */ }
    const gone = [...new Set([...(g.kicked || []), ...g.ban])].filter(x => x !== GME && !(g.members || []).includes(x));
    if (gone.length) out.push(`已被移出群聊或拉黑、不在群里的人（不要写他们说话）：${gone.join('、')}`);
    return out.join('；') + '。';
}
function gSpeakers(g) { gInit(g); return (g.members || []).filter(m => !gIsMuted(g, m) && !gIsBanned(g, m)); }
// 生成结果里去掉被禁言 / 被踢 / 被拉黑的人的消息
function gFilter(g, log) { if (!g || !g.group) return log; gInit(g); return log.filter(x => !(x.t === 'msg' && !x.me && (gIsMuted(g, x.from) || gIsBanned(g, x.from) || ((g.kicked || []).includes(x.from) && !(g.members || []).includes(x.from))))); }
function gMemberLine(g) { return (g.members || []).map(m => { const p = personByName(m); const r = p ? remarkOf(p) : ''; return r ? `${m}（用户给TA的备注：${r}）` : m; }).join('、'); }
function gKeysSorted(g) {
    const order = { owner: 0, admin: 1, member: 2 };
    return [GME, ...(g.members || [])].sort((a, b) => order[gRole(g, a)] - order[gRole(g, b)]);
}
function gMemberRowHTML(g, k) {
    const p = k === GME ? { owner: true, name: ownerName() } : personForName(k);
    const mu = gMutedUntil(g, k); const muteTxt = mu ? `禁言中 · ${muteLeft(mu)}` : (gIsMuted(g, k) ? '全员禁言中' : '');
    return `<button type="button" class="pp-gs-m" data-k="${esc(k)}">${avatarHTML(p, 'pp-av38')}<span class="pp-gs-n"><b>${esc(gName(k))}${k === GME ? '（我）' : ''}</b>${gBadge(g, k)}</span>${muteTxt ? `<small class="pp-gs-mu">${esc(muteTxt)}</small>` : ''}</button>`;
}
// 点 / 长按一个成员：查看资料、头衔、管理员、禁言、踢人、拉黑
function gMemberSheet(g, k, after) {
    const items = [];
    const p = k === GME ? null : personByName(k);
    if (p) items.push({ label: '查看资料', fn: () => openPerson(p.id) });
    if (gCan(g, GME, k, 'title')) items.push({ label: gTitle(g, k) ? '修改头衔' : '设置头衔', fn: () => gEditTitle(g, k, after) });
    if (gCan(g, GME, k, 'admin')) items.push(gRole(g, k) === 'admin' ? { label: '取消管理员', fn: () => { gSetAdmin(g, k, false); after(); } } : { label: '设为管理员', fn: () => { gSetAdmin(g, k, true); after(); } });
    if (gCan(g, GME, k, 'mute')) items.push({ label: gMutedUntil(g, k) ? `禁言（剩余${muteLeft(gMutedUntil(g, k))}）` : '禁言', fn: () => gMuteSheet(g, k, after) });
    if (gCan(g, GME, k, 'kick')) items.push({ label: '踢出群聊', danger: true, fn: () => gKickAsk(g, k, after) });
    if (gCan(g, GME, k, 'ban') && k !== GME) items.push({ label: '加入群黑名单', danger: true, fn: async () => { const ok = await dialog({ title: '加入群黑名单', text: `「${gName(k)}」会被移出群聊，之后不能再被邀请进群。`, ok: '拉黑' }); if (ok) { gBan(g, k); toast('已加入群黑名单'); after(); } } });
    if (!items.length) return toast(k === GME ? '这是你自己' : '你没有管理这个成员的权限');
    actionSheet(items);
}
function gMuteSheet(g, k, after) {
    const its = MUTE_OPTS.map(([n, m]) => ({ label: '禁言 ' + n, fn: () => { gMute(g, k, m); after(); } }));
    its.push({ label: '自定义时长', fn: async () => {
        const r = await dialog({ title: '自定义禁言时长', text: '例如 30分钟、2小时、3天（最长 30 天，只写数字按分钟算）', fields: [{ k: 'v', ph: '30分钟' }], ok: '禁言' });
        if (!r) return; const min = parseMute(r.v); if (!min) return toast('没看懂这个时长');
        gMute(g, k, min); after();
    } });
    if (gMutedUntil(g, k)) its.push({ label: '解除禁言', fn: () => { gUnmute(g, k); after(); } });
    actionSheet(its);
}
async function gKickAsk(g, k, after) {
    const r = await dialog({ title: '踢出群聊', text: `确定把「${gName(k)}」移出群聊？`, ok: '踢出', alt: gCan(g, GME, k, 'ban') ? '踢出并拉黑' : '' });
    if (!r) return;
    if (r.__alt) { gBan(g, k); toast('已移出并加入群黑名单'); } else gKick(g, k);
    after();
}
async function gEditTitle(g, k, after) {
    const r = await dialog({ title: '专属头衔', text: `给「${gName(k)}」设置头衔，显示在群聊名字旁边（最多 6 个字，留空 = 取消头衔）`, fields: [{ k: 'v', ph: '如：干饭王', val: gTitle(g, k) }], ok: '保存' });
    if (!r) return;
    if (gSetTitle(g, k, r.v)) { toast(gTitle(g, k) ? '头衔已设置' : '头衔已取消'); after(); }
}
// 长按 + 点按都打开成员菜单
function bindMemberPress(box, fn) {
    let tm = 0, fired = false, sx = 0, sy = 0;
    box.addEventListener('touchstart', e => { const b = e.target.closest('.pp-gs-m'); if (!b) return; fired = false; const t = e.touches[0]; sx = t.clientX; sy = t.clientY; clearTimeout(tm); tm = setTimeout(() => { fired = true; b.classList.add('pp-press'); setTimeout(() => b.classList.remove('pp-press'), 260); try { navigator.vibrate && navigator.vibrate(15); } catch (er) { /* ignore */ } fn(b.dataset.k); }, 480); }, { passive: true });
    box.addEventListener('touchmove', e => { const t = e.touches[0]; if (Math.abs(t.clientX - sx) > 8 || Math.abs(t.clientY - sy) > 8) clearTimeout(tm); }, { passive: true });
    box.addEventListener('touchend', () => clearTimeout(tm));
    box.addEventListener('touchcancel', () => clearTimeout(tm));
    box.addEventListener('contextmenu', e => { const b = e.target.closest('.pp-gs-m'); if (!b) return; e.preventDefault(); if (!fired) fn(b.dataset.k); });
    box.addEventListener('click', e => { const b = e.target.closest('.pp-gs-m'); if (!b) return; if (fired) { fired = false; return; } fn(b.dataset.k); });
}
// 勾选人的通用页（拉人 / 拉黑）
function gPickPage(title, cands, okTxt, done, empty) {
    const sel = [];
    push(pg => {
        pg.classList.add('pp-gray', 'pp-vispg', 'pp-gpick');
        pg.innerHTML = `${header(title, { right: `<button type="button" class="pp-hd-txt pp-gp-ok">${esc(okTxt)}</button>` })}<div class="pp-scroll pp-vis"><div class="pp-vis-g"><div class="pp-vis-list pp-gp-list">${cands.length ? cands.map(c => `<label class="pp-vis-p ${c.dis ? 'pp-gp-dis' : ''}"><input type="checkbox" data-k="${esc(c.k)}" ${c.dis ? 'disabled' : ''}><i></i>${avatarHTML(personForName(c.k), 'pp-av28')}<span>${esc(gName(c.k))}</span>${c.sub ? `<small class="pp-gp-sub">${esc(c.sub)}</small>` : ''}</label>`).join('') : `<p class="pp-wi-empty">${esc(empty || '没有可以选择的人')}</p>`}</div></div></div>`;
        bindBack(pg);
        const okb = pg.querySelector('.pp-gp-ok');
        const upd = () => { okb.textContent = sel.length ? `${okTxt}(${sel.length})` : okTxt; };
        pg.querySelectorAll('.pp-vis-p input').forEach(i => i.addEventListener('change', () => { const k = i.dataset.k; const j = sel.indexOf(k); if (j >= 0) sel.splice(j, 1); if (i.checked) sel.push(k); upd(); }));
        okb.addEventListener('click', () => { if (!sel.length) return toast('请先选择'); pop(); done(sel.slice()); });
    });
}
// 拉人：联系人 + 以前在群里的人；已拉黑的显示但不能选
function gInviteCands(g) {
    gInit(g);
    const ms = g.members || [];
    const names = [...new Set([...(D.contacts || []).map(c => c.name), ...(g.kicked || []), ...g.ban])].filter(n => n && n !== GME && !ms.includes(n));
    return names.map(n => ({ k: n, dis: gIsBanned(g, n), sub: gIsBanned(g, n) ? '群黑名单' : (g.kicked || []).includes(n) ? '曾在群里' : '' }));
}
function gOpenInvite(g, after) {
    if (!gCan(g, GME, null, 'invite')) return toast('只有群主可以邀请成员');
    gPickPage('邀请成员', gInviteCands(g), '邀请', ks => { const a = gInvite(g, ks); if (a.length) toast('已邀请' + a.length + '人'); after(); }, '联系人都已经在群里了');
}
function openGroupBan(g, after) {
    gInit(g);
    push(pg => {
        pg.classList.add('pp-gray', 'pp-gban');
        const draw = () => {
            pg.innerHTML = `${header(`群黑名单(${g.ban.length})`, { right: '<button type="button" class="pp-hd-txt pp-gb-add">添加</button>' })}<div class="pp-scroll pp-gs">
<div class="pp-set-card pp-gs-list">${g.ban.length ? g.ban.map(k => `<div class="pp-gs-m pp-gb-row" data-k="${esc(k)}">${avatarHTML(personForName(k), 'pp-av38')}<span class="pp-gs-n"><b>${esc(gName(k))}</b></span><button type="button" class="pp-pill pp-gb-rm" data-k="${esc(k)}">移出</button></div>`).join('') : '<p class="pp-wi-empty">群黑名单是空的</p>'}</div>
<small class="pp-acct-tip pp-gs-role">在群黑名单里的人会被移出群聊，不能再被邀请进群，也不会在群里说话。</small></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-gb-rm').forEach(b => b.addEventListener('click', () => { gUnban(g, b.dataset.k); toast('已移出群黑名单'); draw(); after(); }));
            pg.querySelector('.pp-gb-add').addEventListener('click', () => {
                const ms = (g.members || []).filter(m => gRole(g, m) !== 'owner');
                const others = [...new Set([...(D.contacts || []).map(c => c.name), ...(g.kicked || [])])].filter(n => n && !ms.includes(n) && !gIsBanned(g, n));
                const cands = [...ms.map(k => ({ k, sub: '群成员' })), ...others.map(k => ({ k, sub: '' }))].filter(c => !gIsBanned(g, c.k));
                gPickPage('加入群黑名单', cands, '拉黑', ks => { ks.forEach(k => gBan(g, k)); toast('已加入群黑名单'); draw(); after(); });
            });
        };
        draw();
    });
}
// 群成员页：全部成员（可搜索），点 / 长按成员管理；顶部「邀请」
function openGroupMembers(g, onChange) {
    gInit(g);
    push(pg => {
        pg.classList.add('pp-gray', 'pp-gmem');
        let q = '';
        const draw = () => {
            const keys = gKeysSorted(g).filter(k => !q || gName(k).indexOf(q) >= 0 || k.indexOf(q) >= 0 || gTitle(g, k).indexOf(q) >= 0);
            const st = pg.querySelector('.pp-scroll'); const top = st ? st.scrollTop : 0;
            pg.innerHTML = `${header(`群成员(${(g.members || []).length + 1})`, { right: gCan(g, GME, null, 'invite') ? '<button type="button" class="pp-hd-txt pp-gm-inv">邀请</button>' : '' })}<div class="pp-srch-top"><input type="search" class="pp-srch-in pp-gm-q" placeholder="搜索群成员 / 头衔" value="${esc(q)}"></div><div class="pp-scroll pp-gs">
<div class="pp-set-card pp-gs-list pp-gm-list">${keys.map(k => gMemberRowHTML(g, k)).join('') || '<p class="pp-wi-empty">没有找到</p>'}</div>
<small class="pp-acct-tip pp-gs-role">点一下或长按成员：设置头衔、设为管理员、禁言、踢出群聊、加入群黑名单</small></div>`;
            bindBack(pg);
            const sc = pg.querySelector('.pp-scroll'); if (sc) sc.scrollTop = top;
            const qi = pg.querySelector('.pp-gm-q');
            qi.addEventListener('input', () => { q = qi.value.trim(); const pos = qi.selectionStart; draw(); const n = pg.querySelector('.pp-gm-q'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) { /* ignore */ } });
            const inv = pg.querySelector('.pp-gm-inv'); if (inv) inv.addEventListener('click', () => gOpenInvite(g, after));
            bindMemberPress(pg.querySelector('.pp-gm-list'), k => gMemberSheet(g, k, after));
        };
        const after = () => { if (pg.isConnected) draw(); refreshTab(); if (onChange) onChange(); };
        draw();
    });
}

function openGroupSettings(g, onChange) {
    gInit(g);
    push(pg => {
        pg.classList.add('pp-gray');
        const draw = () => {
            const mine = gRole(g, GME);
            const keys = gKeysSorted(g);
            const roleTxt = { owner: '你是群主：可以邀请成员、设置管理员和头衔、禁言、踢人、管理群黑名单', admin: '你是管理员：可以禁言、踢出普通成员', member: '你是普通成员' }[mine] + (g.owner !== GME ? `（群主是「${gName(g.owner)}」，只有群主能设置管理员）` : '');
            const SHOW = 5;
            pg.innerHTML = `${header(`群聊信息(${keys.length})`)}<div class="pp-scroll pp-gs">
<div class="pp-set-card pp-gs-list"><button type="button" class="pp-set-link pp-gs-all-m">群成员<span class="pp-set-v">共${keys.length}人 · 查看全部</span><span class="pp-chev">${I.chevR}</span></button><div class="pp-gs-ms">${keys.slice(0, SHOW).map(k => gMemberRowHTML(g, k)).join('')}</div>${mine === 'owner' ? `<button type="button" class="pp-gs-m pp-gs-inv"><i class="pp-gs-plus">${I.plus}</i><span class="pp-gs-n"><b>邀请成员</b></span></button>` : ''}</div>
<div class="pp-set-card"><div class="pp-set-row"><span>群聊名称</span><em>${esc(g.name)}</em></div><button type="button" class="pp-set-link pp-gs-notice">群公告<span class="pp-set-v">${esc(gNotice(g) ? clip(gNotice(g).text, 14) : '未设置')}</span><span class="pp-chev">${I.chevR}</span></button>${mine === 'owner' ? `<button type="button" class="pp-set-link pp-gs-adm">群管理 · 设置管理员<span class="pp-set-v">${g.admins.length ? g.admins.length + '人' : '无'}</span><span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-gs-ban">群黑名单<span class="pp-set-v">${g.ban.length ? g.ban.length + '人' : '无'}</span><span class="pp-chev">${I.chevR}</span></button>` : ''}<div class="pp-set-row"><span>全员禁言</span><label class="pp-switch ${mine === 'member' ? 'pp-dis' : ''}"><input type="checkbox" class="pp-gs-all" ${g.muteAll ? 'checked' : ''} ${mine === 'member' ? 'disabled' : ''}><i></i></label></div><small class="pp-acct-tip pp-gs-role">${roleTxt}</small></div>
<div class="pp-set-card"><div class="pp-set-row"><span>已读回执<small class="pp-set-sub">你发的消息下面显示「N人已读」</small></span><label class="pp-switch"><input type="checkbox" class="pp-gs-read" ${readOn(g) ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>消息免打扰<small class="pp-set-sub">收到消息不响铃、不弹通知</small></span><label class="pp-switch"><input type="checkbox" class="pp-gs-dnd" ${isMuted(g) ? 'checked' : ''}><i></i></label></div></div>
</div>`;
            bindBack(pg);
            pg.querySelector('.pp-gs-all').addEventListener('change', e => { if (!gCan(g, GME, null, 'muteAll')) { e.target.checked = !!g.muteAll; return toast('只有群主和管理员可以全员禁言'); } gMuteAll(g, e.target.checked); after(); });
            pg.querySelector('.pp-gs-read').addEventListener('change', e => { csOf(g).read = e.target.checked; saveData(); toast(e.target.checked ? '已开启已读回执' : '已关闭已读回执'); if (onChange) onChange(); });
            bindMemberPress(pg.querySelector('.pp-gs-ms'), k => gMemberSheet(g, k, after));
            pg.querySelector('.pp-gs-all-m').addEventListener('click', () => openGroupMembers(g, after));
            const inv = pg.querySelector('.pp-gs-inv'); if (inv) inv.addEventListener('click', () => gOpenInvite(g, after));
            const adm = pg.querySelector('.pp-gs-adm'); if (adm) adm.addEventListener('click', () => gPickPage('设置管理员（勾选的人切换 设为 / 取消）', keys.filter(k => k !== g.owner).map(k => ({ k, sub: gRole(g, k) === 'admin' ? '管理员 · 勾选取消' : '' })), '确定', ks => { ks.forEach(k => gSetAdmin(g, k, gRole(g, k) !== 'admin')); after(); }));
            const ban = pg.querySelector('.pp-gs-ban'); if (ban) ban.addEventListener('click', () => openGroupBan(g, after));
            pg.querySelector('.pp-gs-dnd').addEventListener('change', e => { setFlag('dnd', g, e.target.checked); toast(e.target.checked ? '已开启消息免打扰' : '已关闭消息免打扰'); refreshTab(); });
            pg.querySelector('.pp-gs-notice').addEventListener('click', () => editNotice(g, after));
        };
        const after = () => { if (pg.isConnected) draw(); refreshTab(); if (onChange) onChange(); };
        draw();
    });
}

/* ---------------- 1.5.9 建群：你或角色都能建群、当群主 ---------------- */
function gCreate(name, members, owner) {
    members = [...new Set((members || []).map(m => clip(String(m || '').trim(), 10)).filter(m => m && m !== GME))].slice(0, 20);
    owner = owner && owner !== GME && members.includes(owner) ? owner : GME;
    const g = { id: uid(), group: true, name: clip(String(name || '').trim(), 16) || members.slice(0, 3).join('、') + '的群', members, last: '', time: '', log: [], owner, cown: owner !== GME, admins: [], mute: {}, titles: {}, ban: [] };
    gSys(g, owner === GME ? `你创建了群聊「${g.name}」` : `${gName(owner)} 创建了群聊「${g.name}」`);
    try { g.time = phoneStamp(g); } catch (e) { /* ignore */ }
    D.groups = [g, ...(D.groups || [])]; saveData(); try { touchChat(g); } catch (e) { /* ignore */ }
    return g;
}
async function gNewGroupUI() {
    if (!D.contacts) return toast('联系人还在生成中');
    const r = await dialog({ title: '发起群聊', fields: [{ k: 'name', label: '群名', ph: '留空自动取名' }], ok: '选择成员' });
    if (!r) return;
    const cands = (D.contacts || []).map(c => ({ k: c.name, sub: c.isUser ? '你' : (c.relation || '') }));
    gPickPage('选择群成员', cands, '下一步', ks => {
        actionSheet([{ label: '我创建（我是群主）', fn: () => gNewDone(r.name, ks, GME) }, ...ks.filter(k => { const p = personByName(k); return !(p && p.isUser); }).map(k => ({ label: `由「${dnName(k)}」创建（TA是群主）`, fn: () => gNewDone(r.name, ks, k) }))], { title: '谁创建这个群？' });
    }, '还没有联系人');
}
function gNewDone(name, ks, owner) { const g = gCreate(name, ks, owner); toast('群聊已创建'); refreshTab(); openChat(g); }
// 模型回复里的群操作：建群 / 角色群主设置管理员。返回去掉操作行的文本
function gActStrip(t, c) {
    const acts = [];
    const out = String(t || '').split(/\r?\n/).map(line => {
        const m = line.match(/^\s*([^：:\[\]]{1,16})\s*[：:]\s*(.*)$/); if (!m) return line;
        const who = m[1].trim(); let rest = m[2];
        rest = rest.replace(/\[\s*(设为管理员|取消管理员)\s*[:：]\s*([^\]]+?)\s*\]/g, (_, a, n) => { acts.push({ k: a === '设为管理员' ? 'admin' : 'unadmin', who, n: n.trim() }); return ''; });
        rest = rest.replace(/\[\s*建群\s*[:：]\s*([^\]|｜]+?)\s*[|｜]\s*([^\]]+?)\s*\]/g, (_, gn, ms) => { acts.push({ k: 'create', who, gname: gn.trim(), ms: ms.split(/[、,，\s]+/).map(x => x.trim()).filter(Boolean) }); return ''; });
        if (rest === m[2]) return line;
        return rest.trim() ? `${m[1]}：${rest.trim()}` : null;
    }).filter(l => l !== null).join('\n');
    return { text: out, acts };
}
function gActApply(c, acts) {
    const ch = curChar() || {};
    (acts || []).forEach(a => {
        try {
            if ((a.k === 'admin' || a.k === 'unadmin') && c && c.group) {
                gInit(c); const by = gKeyOf(a.who); const k = gKeyOf(a.n);
                if (by === GME || by !== c.owner || k === c.owner) return;
                if (k !== GME && !(c.members || []).includes(k)) return;
                if ((a.k === 'admin') === c.admins.includes(k)) return;
                gSetAdmin(c, k, a.k === 'admin', by);
            } else if (a.k === 'create') {
                const who = c && !c.group ? c.name : a.who;
                if (!who || gKeyOf(who) === GME || (D.groups || []).some(g => g.name === a.gname)) return;
                const known = new Set((D.contacts || []).map(x => x.name));
                const ms = [who, ...a.ms.filter(n => n !== '我' && n !== ch.name && known.has(n))];
                gCreate(a.gname, ms, who); toast(`${dnName(who)} 创建了群聊「${clip(a.gname, 16)}」`);
            }
        } catch (e) { console.warn('[捡手机] 群操作', e); }
    });
}

/* ===== 47_skills.js ===== */
/* ---------------- 亲密度解锁的 AI 技能：主动打招呼 / 主动发朋友圈 / 入驻空间 ---------------- */
const HI_GAP = 3 * 3600e3;      // 多久没聊算「好久没聊」（真实时间）
const MO_GAP = 24 * 3600e3;     // 同一个人两条自动朋友圈至少隔多久（1.4.3：12 小时 → 24 小时）
const MO_ANY_GAP = 6 * 3600e3;  // 所有人加起来，两条自动朋友圈至少隔多久（1.4.3：2 小时 → 6 小时，省额度）
// 1.4.3 省额度：TA 主动做的事（主动打招呼、主动发朋友圈）合起来每天最多 BG_DAY 次，两次之间至少隔 BG_GAP；手机没打开时不会自己生成
const BG_DAY = 6;
const BG_GAP = 20 * 60e3;
function bgUse() { const d = D.bgUse; if (d && d.day === dayStart()) return d; return (D.bgUse = { day: dayStart(), n: 0, at: (d && d.at) || 0 }); }
function bgAllow() { if (!root || root.classList.contains('pp-hidden')) return false; const u = bgUse(); return u.n < BG_DAY && Date.now() - u.at >= BG_GAP; }
function bgUsed() { const u = bgUse(); u.n++; u.at = Date.now(); saveData(); }
const RETRY_GAP = 30 * 60e3;    // 生成失败后多久再试
const SKILL_DESC = { hi: '好久没聊时，TA会主动发消息给你', moment: 'TA会不定时发新的朋友圈', space: 'TA的空间每天自动更新，不用点生成' };
function skillNeed(k) { const s = SKILLS.find(x => x[0] === k); return s ? s[2] : Infinity; }
function skillUnlocked(id, k) { return intimOf(id) >= skillNeed(k); }
function skillOff(id, k) { return !!(((D && D.skillOff) || {})[id] || {})[k]; }
function setSkillOff(id, k, off) { D.skillOff = D.skillOff || {}; const o = D.skillOff[id] || (D.skillOff[id] = {}); if (off) o[k] = true; else delete o[k]; saveData(); }
function skillOn(id, k) { return !!(id && D) && skillUnlocked(id, k) && !skillOff(id, k); }
// 这个人能不能「自己说话」：AI 人物（不是群、不是你本人、不是做饭模式、不是机主）
function aiSpeaker(c) { return !!(c && c.id && !c.group && !c.isUser && !isOwnerP(c) && personEdit(c).kind !== 'manual'); }
// 哪些技能对这个人有意义（你本人 / 机主只有「入驻空间」）
function skillsFor(p) { return SKILLS.filter(([k]) => k === 'space' || aiSpeaker(p)); }
function touchChat(c) { if (c && !c.group) c.lastAt = Date.now(); }
function lastAtOf(c) { if (!c.lastAt) { c.lastAt = Date.now(); saveData(); } return c.lastAt; }
function dayStart() { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }

/* 主动打招呼 */
function hiDue(c, now) {
    if (!aiSpeaker(c) || !skillOn(c.id, 'hi') || !(c.log && c.log.length) || isBlocked(c)) return false;
    if (busy.has('chat:' + c.id) || busy.has('reply:' + c.id)) return false;
    const last = lastAtOf(c);
    if (now - last < HI_GAP) return false;
    if (c.hiAt && c.hiAt >= last) return false;            // 这次空档已经打过招呼了
    if (c.hiFail && now - c.hiFail < RETRY_GAP) return false;
    return true;
}
async function genGreet(c) {
    const ch = curChar() || { name: 'TA' };
    const h = Math.max(1, Math.floor((Date.now() - (c.lastAt || Date.now())) / 3600e3));
    const gap = h >= 48 ? `${Math.floor(h / 24)} 天` : `${h} 个小时`;
    const pc = personCtx(c), rr = replyRules(c), nr = natRule(c, { noMe: true }) || langFallback();
    const t = await llm(baseSystem(c), `【主动打招呼】${chatTarget(c)}
${pc ? pc + '\n' : ''}下面是你们最近的聊天记录：
${logToText(memLog(c).slice(-30), ch.name, c.name)}
距离上一次聊天已经过去了大约 ${gap}，${(() => { const t = storyTime(); return t ? `现在是酒馆剧情里的「${t.text}」` : `现在是 ${nowStr()}`; })()}。「${c.name}」主动给「${ch.name}」发来消息。
写出「${c.name}」主动发来的 1-3 条消息：要像TA本人在这个时间点、隔了这么久之后真的会发的——可以接着上次没聊完的话、说说TA自己正在做的事、关心对方，或者找对方有事；内容从TA的人设、你们的关系、记忆库、共同经历和最近剧情里来，不要泛泛的“在吗”“好久不见”。
${fitRule()}
只写「${c.name}」的消息，不要写“我”的消息；不要发语音。
${rr ? rr + '\n' : ''}${(() => { const n = storyNote(); return n ? n + '\n' : ''; })()}${nr ? nr + '\n' : ''}${LOG_FORMAT}`, 900, modelOf(c));
    let log = parseLog(t, [ch.name], { soft: isStory(c), nat: natParseOpt(c) }).filter(x => x.t === 'msg' && !x.me && x.k !== 'voice' && x.k !== 'recall' && TAGK.indexOf(x.k) < 0);
    if (!csOf(c).emoji) log = log.filter(x => x.k !== 'sticker');
    log = log.slice(0, 3);
    if (!log.length) throw new Error('没有生成出消息');
    c.log = c.log || [];
    const tm = phoneStamp(c, { chip: true });   // 隔了很久：插一个剧情时间的时间条
    log.forEach(x => { x.from = c.name; x.tm = tm; x.hi = true; });
    c.log.push(...log);
    log.forEach(x => { if (x.qRaw) resolveQuote(x, c); });
    delete c.rr; delete c.hiFail;
    c.last = previewOf(log[log.length - 1]); c.time = tm;
    c.hiAt = Date.now(); c.unread = (c.unread || 0) + log.length;
    if (Array.isArray(D.contacts) && D.contacts.includes(c)) D.contacts = [c, ...D.contacts.filter(x => x !== c)];   // 新消息排到最前
    saveData();
    return log;
}
let hiRunning = false;
async function runGreetings(after) {
    if (hiRunning || !D || !Array.isArray(D.contacts)) return 0;
    const now = Date.now();
    const due = D.contacts.filter(c => hiDue(c, now)).sort((a, b) => lastAtOf(a) - lastAtOf(b)).slice(0, 1);   // 1.4.3 一次只一个人（以前一次最多 3 个）
    if (!due.length || !bgAllow()) return 0;
    bgUsed();
    hiRunning = true; const key = DKEY; let n = 0;
    try {
        for (const c of due) {
            if (DKEY !== key) break;
            try { const lg = await once('hi:' + c.id, () => genGreet(c)); n++; try { notifyMsgs(c, lg || []); } catch (er) { /* ignore */ } if (after) after(c); }
            catch (e) { console.warn('[捡手机] 主动打招呼', e); c.hiFail = Date.now(); saveData(); }
        }
    } finally { hiRunning = false; }
    return n;
}

/* 人物主动发朋友圈 */
function lastPostAt(p) {
    let t = (D.moLast || {})[p.id] || 0;
    (D.moments || []).forEach(m => { if (m.author === p.name && m.at) t = Math.max(t, m.at); });
    return t;
}
function moDue(p, now) {
    if (!aiSpeaker(p) || !skillOn(p.id, 'moment')) return false;
    if (now - lastPostAt(p) < MO_GAP) return false;
    return now - ((D.moFail || {})[p.id] || 0) >= RETRY_GAP;
}
function momentTime(d) { const p = d ? { mo: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), m: d.getMinutes() } : zParts(); return `${z2(p.mo)}-${z2(p.d)} ${z2(p.h)}:${z2(p.m)}`; }
async function genAutoMoment(p) {
    const ch = curChar() || { name: 'TA' };
    const others = (D.contacts || []).filter(x => x !== p && !x.isUser).map(x => x.name);
    const pc = personCtx(p);
    const j = await llmJSON(baseSystem(p), `【人物发朋友圈】${personBrief(p)}刚刚发了一条朋友圈，${(() => { const t = storyTime(); return t ? `现在是酒馆剧情里的「${t.text}」` : `现在是 ${nowStr()}`; })()}。
${pc ? pc + '\n' : ''}${fitRule()}
写出这条朋友圈：是TA此刻真的会发的——TA自己的生活、正在忙的事、心情或见闻，口吻完全是TA的；可以隐约和「${ch.name}」或最近剧情有关，但别直白；正文 10-80 字；可以有一张配图（写配图里是什么），没有就写空字符串。
再写看到这条动态的人的点赞和 0-4 条评论${others.length ? `（点赞、评论的人只能从这些人里选：${others.join('、')}）` : '（没有其他人就都留空）'}；评论是线上文字，可以互相回复，「${p.name}」也可以回复评论。不要替「${ch.name}」点赞或评论。
${MO_REAL}
- 每个点赞和评论写上它在发布后第几分钟出现（min：0-180，大多数在 30 分钟内；回复要比被回复的那条晚）。
${(() => { const r = natJSONRule([p.name, ...others]); return r ? r + '\n' : ''; })()}JSON：{"text":"正文","image":"","likes":[{"name":"名字","min":3}],"comments":[{"from":"评论人","to":"被回复的人，没有就空字符串","text":"评论","min":6}]}`, 1200, modelOf(p));
    const o = Array.isArray(j) ? j[0] : j;
    const fx = natFixTr({ text: natNorm((o && o.text) || ''), tr: o && o.tr }, p.name);
    const text = stripNarr(fx.text);
    if (!text) throw new Error('没有生成出朋友圈');
    const ok = new Set([...others, p.name]);
    const post = {
        id: uid(), author: p.name, text, ...(fx.tr ? { tr: fx.tr } : {}), image: stripNarr((o && o.image) || ''), time: momentTime(timeMode() === 'story' ? storyDate() : null), at: Date.now(), auto: true,
        likes: [], comments: [],
    };
    // 1.4.3 互动按时间陆续出现
    const mf = moFx(post, o, n => ok.has(n), { t0: post.at });
    post.likes = mf.likes.filter(x => x !== p.name); post.likeAt = mf.likeAt; post.comments = mf.comments;
    D.moments = [post, ...(D.moments || [])];
    D.moLast = D.moLast || {}; D.moLast[p.id] = post.at;
    if (D.moFail) delete D.moFail[p.id];
    D.moNew = true; D.moAutoAt = post.at;
    saveData(); moSchedule();
    return post;
}
// 每次最多一个人发一条：挑最久没发的那位
async function runAutoMoments(after) {
    if (!D || !Array.isArray(D.contacts) || !Array.isArray(D.moments) || busy.has('automo') || busy.has('moments')) return null;
    const now = Date.now();
    if (now - (D.moAutoAt || 0) < MO_ANY_GAP) return null;
    const p = D.contacts.filter(x => moDue(x, now)).sort((a, b) => lastPostAt(a) - lastPostAt(b))[0];
    if (!p || !bgAllow()) return null;
    bgUsed();
    const key = DKEY;
    try { const post = await once('automo', () => genAutoMoment(p)); if (after && DKEY === key) after(post); return post; }
    catch (e) { console.warn('[捡手机] 自动朋友圈', e); D.moFail = D.moFail || {}; D.moFail[p.id] = Date.now(); saveData(); return null; }
}

/* 人物入驻空间：TA的空间每天自动更新 */
function spaceAuto(p) { return !!p && skillOn(p.id, 'space'); }
function worldAt(p, k) { return ((((D.world || {})[p.id] || {})._at) || {})[k] || 0; }
function stampWorld(p, k) { D.world = D.world || {}; const w = D.world[p.id] || (D.world[p.id] = {}); (w._at || (w._at = {}))[k] = Date.now(); }
function worldStale(p, k) { return worldAt(p, k) < dayStart(); }

/* ---------------- 礼物墙 ---------------- */
// 送给某个人的礼物：{ 礼物序号: 次数 }；第一次读取时从聊天记录里补上以前送过的
function giftsOf(id) {
    D.gifts = D.gifts || {};
    if (!D.gifts[id]) {
        const o = {}; const c = findChat(id);
        ((c && c.log) || []).forEach(x => { if (x && x.t === 'msg' && x.me && x.k === 'gift' && GIFTS[x.n]) o[x.n] = (o[x.n] || 0) + 1; });
        D.gifts[id] = o;
        if (Object.keys(o).length) saveData();
    }
    return D.gifts[id];
}
function recordGift(id, n) { if (!id || !GIFTS[n]) return; const o = giftsOf(id); o[n] = (o[n] || 0) + 1; if (o[n] === 1) tlAdd(id, 'gift', `第一次送TA「${GIFTS[n].n}」`, '', 'gift:' + n); saveData(); }
function giftList(id) { return Object.entries(giftsOf(id)).map(([n, cnt]) => ({ n: +n, cnt: +cnt || 0, g: GIFTS[+n] })).filter(x => x.g && x.cnt > 0).sort((a, b) => b.cnt - a.cnt || b.g.p - a.g.p || a.n - b.n); }
function giftItemHTML(x) { return `<div class="pp-gw-i"><span class="pp-gf-ic" style="${giftStyle(x.n)}"></span><b>${esc(x.g.n)}</b><small>×${x.cnt}</small></div>`; }
function giftWallCard(p) {
    const list = giftList(p.id); const total = list.reduce((s, x) => s + x.cnt, 0);
    return `<section class="pp-it-card pp-gw"><button type="button" class="pp-gw-hd"><h3>礼物墙</h3><span>${total ? `共${total}件` : ''}<i class="pp-chev">${I.chevR}</i></span></button>${list.length ? `<div class="pp-gw-grid">${list.slice(0, 4).map(giftItemHTML).join('')}</div>` : `<div class="pp-gw-empty"><b>还没有送过礼物</b><small>在聊天里点输入框旁的礼物，送TA第一份礼物吧</small></div>`}</section>`;
}
function openGiftWall(p) {
    push(pg => {
        pg.classList.add('pp-gray');
        const list = giftList(p.id); const total = list.reduce((s, x) => s + x.cnt, 0);
        pg.innerHTML = `${header('礼物墙')}<div class="pp-scroll pp-it">${list.length ? `<section class="pp-it-card pp-gw-sum"><b>${total}</b><span>件礼物 · ${list.length}种</span><p>你送给${esc(pName(p))}的礼物都在这里</p></section><section class="pp-it-card"><div class="pp-gw-grid pp-gw-all">${list.map(giftItemHTML).join('')}</div></section>` : `<div class="pp-gw-none">${EMPTY_IC}<b>还没有送过礼物</b><span>在聊天里点输入框旁的礼物，送TA第一份礼物吧</span></div>`}</div>`;
        bindBack(pg);
    });
}

/* ===== 48_call.js ===== */
/* ---------------- 语音通话（1.3.7） ----------------
 * 加号面板第二页「语音通话」= 你打给TA；TA也会主动来电（亲密度越高几率越大，或模型写 [语音通话]）。
 * 通话中：计时 + 字幕：TA说的话一句句以文字出现，你打字回话（不朗读、不做语音识别）。
 * 挂断后在聊天里留一条通话记录（点开看通话内容），并简要进入后续提示词。
 * 来电铃声（WebAudio）/ 震动都带判断，不支持的环境照样能用。
 */
I.call = sv('<path d="M6.6 3.6h2.6l1.5 4-2 1.4a11 11 0 0 0 6.3 6.3l1.4-2 4 1.5V17.4a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 4.6 5.8a2 2 0 0 1 2-2.2z"/>');
const CALL_I = {
    hang: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 9c-3.3 0-6.3 1-8.6 2.8-.6.5-.7 1.3-.3 2l1.3 2c.4.6 1.2.8 1.9.5l2.4-1.1c.5-.2.8-.7.8-1.3v-1.6c1.6-.5 3.4-.5 5 0v1.6c0 .6.3 1.1.8 1.3l2.4 1.1c.7.3 1.5.1 1.9-.5l1.3-2c.4-.7.3-1.5-.3-2C18.3 10 15.3 9 12 9z"/></svg>',
    pick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 3.6h2.6l1.5 4-2 1.4a11 11 0 0 0 6.3 6.3l1.4-2 4 1.5V17.4a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 4.6 5.8a2 2 0 0 1 2-2.2z"/></svg>',
    mic: sv('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>'),
    micOff: sv('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5M4 4l16 16"/>'),
    spk: sv('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    bell: sv('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4"/>'),
    bellOff: sv('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4M4 4l16 16"/>'),
};
let callCur = null;
function callOn(c) { return !!c && !c.group && csOf(c).callIn !== false; }
function mmss(s) { s = Math.max(0, Math.round(s || 0)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
// 记录上显示的字：me = 这通电话是“我”打出去的
function callLabel(x) {
    if (x.st === 'done') return '通话时长 ' + mmss(x.dur);
    if (x.st === 'cancel') return x.me ? '已取消' : '对方已取消';
    if (x.st === 'reject') return x.me ? '对方已拒绝' : '已拒绝';
    if (x.st === 'miss') return x.me ? '对方无应答' : '未接听';
    return '语音通话';
}
function callBubbleHTML(x) { return `<div class="pp-bb pp-mcall" role="button">${I.call}<span>${esc(callLabel(x))}</span></div>`; }
// 给提示词用：通话记录 + 简短通话内容
function callLogText(x, otherName) {
    const ls = (x.lines || []).map(l => (l.me ? '我' : otherName) + '：' + l.text).join('／');
    return `[语音通话·${callLabel(x)}]${ls ? `（通话内容：${clip(ls, 160)}）` : ''}`;
}
const CALL_TAG = /[\[【［]\s*(?:语音通话|打电话|语音电话|视频通话)[^\]】］]{0,24}[\]】］]/g;
const CALL_GO = /[\[【［]\s*(?:语音通话|打电话|语音电话|视频通话)\s*[\]】］]/;
// genReply 用：去掉回复里的 [语音通话] 标记，返回TA是否想打电话
function callTagStrip(log) {
    let want = false;
    const out = log.filter(x => {
        if (x.k !== 'text' || !x.text || String(x.text).indexOf('通话') < 0 && String(x.text).indexOf('电话') < 0) return true;
        if (CALL_GO.test(x.text)) want = true;
        CALL_TAG.lastIndex = 0;
        x.text = String(x.text).replace(CALL_TAG, '').trim();
        if (x.tr) x.tr = String(x.tr).replace(CALL_TAG, '').trim();
        return !!x.text;
    });
    return { log: out, want };
}
function callPromptRule(c) { return callOn(c) ? `如果「${c.name}」很想直接听到“我”的声音、或有事想在电话里说，可以单独写一行「${c.name}：[语音通话]」发起语音通话（很少用，大多数时候不用）。\n` : ''; }

/* ---------- 来电铃声 / 震动 ---------- */
// 字幕节奏：按字数停一下，像对方在说
function lineDelay(t) { return Math.min(1600, 350 + String(t || '').length * 45); }
function ringStart(st) {
    const vib = () => { try { if (navigator.vibrate) navigator.vibrate([500, 300, 500]); } catch (e) { /* ignore */ } };
    let beep = () => {};
    if (S().ring !== false) {
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) {
                const ac = new AC(); st.ac = ac;
                beep = () => {
                    try {
                        if (ac.state === 'suspended' && ac.resume) ac.resume().catch(() => {});
                        const t = ac.currentTime;
                        [0, 0.45].forEach(o => {
                            const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t + o);
                            g.gain.exponentialRampToValueAtTime(0.16, t + o + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + o + 0.38);
                            g.connect(ac.destination);
                            [660, 880].forEach(f => { const os = ac.createOscillator(); os.type = 'sine'; os.frequency.value = f; os.connect(g); os.start(t + o); os.stop(t + o + 0.4); });
                        });
                    } catch (e) { /* ignore */ }
                };
            }
        } catch (e) { /* ignore */ }
    }
    const tick = () => { if (S().ring !== false) beep(); vib(); };
    tick(); st.ringT = setInterval(tick, 2400);
}
function ringStop(st) {
    clearInterval(st.ringT); st.ringT = 0;
    try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) { /* ignore */ }
    try { if (st.ac && st.ac.close) st.ac.close(); } catch (e) { /* ignore */ }
    st.ac = null;
}

/* ---------- 1.4.6 外国角色通话：原文在上、中文翻译在下（模型写反了就调回来） ---------- */
function hanRate(t) { t = String(t || '').replace(/[\s\d\p{P}\p{S}]/gu, ''); if (!t) return 0; return (t.match(/\p{Script=Han}/gu) || []).length / t.length; }
function callBiFix(l, c) {
    if (!l || l.me || !l.text) return l;
    let n = null; try { n = natOf(c); } catch (e) { n = null; }
    if (!l.tr) { const sp = typeof splitNat === 'function' ? splitNat(l.text) : null; if (sp) { l.text = stripNarr(sp[0]); l.tr = stripNarr(sp[1]); } }
    if (l.tr && (!n || !/中|日|Japanese|Chinese/i.test(n.lang || '')) && hanRate(l.text) > 0.5 && hanRate(l.tr) < 0.2) { const t = l.text; l.text = l.tr; l.tr = t; }
    return l;
}

/* ---------- 生成：通话模式 ---------- */
async function genCallLines(c, st) {
    const ch = curChar() || { name: 'TA' };
    const sumT = sumText(c), pc = personCtx(c);
    const recent = logToText(memLog(c).slice(-16), ch.name, c.name, true);
    const conv = st.lines.map(l => (l.me ? '我' : c.name) + '：' + l.text).join('\n');
    const n = natOf(c);
    const lang = n ? `【语言｜最高优先级】「${c.name}」是${n.who}，在电话里只说${n.lang}，绝不改说中文：每句写成「${c.name}：${n.lang}原文|||中文翻译」，${n.lang}原文在前、中文翻译在后，顺序不能反，每句都要带翻译。\n` : langFallback() + '\n';
    const t = await llm(baseSystem(c), `【语音通话】${chatTarget(c)}
此刻两个人正在打语音电话（${st.dir === 'in' ? `是「${c.name}」主动打过来的` : '是“我”打过去的'}），不是打字聊天。
${pc ? pc + '\n' : ''}${sumT ? `【之前的聊天总结】\n${sumT}\n` : ''}【打电话之前最近的文字聊天】
${recent || '（无）'}
【这通电话到现在说过的话】
${conv || `（刚接通，还没人说话，「${c.name}」先开口）`}
请写出「${c.name}」在电话里接下来说的话，1-3 句：口语、短句，像真人讲电话（可以有“喂”“嗯”“啊”之类的语气词）；只写说出口的话，不要动作、表情、旁白、括号、markdown，也不要图片、表情包、红包等特殊消息。
${lang}输出格式：每行一句，写成「${c.name}：说的话」，不要任何别的文字。`, 500, modelOf(c));
    let out = parseLog(t, [ch.name], { nat: natParseOpt(c) }).filter(x => x.t === 'msg' && !x.me && x.k === 'text' && x.text);
    if (!out.length) out = String(t || '').split(/\r?\n/).map(s => ({ text: stripNarr(s.replace(/^[^：:]{1,16}[：:]/, '')) })).filter(x => x.text);
    return out.slice(0, 3).map(x => callBiFix({ me: false, text: String(x.text).replace(CALL_TAG, '').trim(), tr: x.tr || '' }, c)).filter(x => x.text);
}

/* ---------- 通话界面 ---------- */
// dir: 'out' 我打给TA；'in' TA打给我
function openCall(c, dir) {
    if (callCur || !c || c.group || !root) return null;
    const scr = root.querySelector('.pp-screen'); if (!scr) return null;
    const st = { c, dir, phase: 'ring', t0: 0, lines: [], muted: false, spk: false, busy: false, pend: false, ended: false, timers: [] };
    callCur = st;
    const ov = el(`<div class="pp-call pp-call-ring">
<div class="pp-call-bg">${avatarHTML(c, 'pp-call-bgav')}</div>
<div class="pp-call-top"><span class="pp-call-tm"></span><button type="button" class="pp-call-x pp-call-bell" aria-label="铃声"></button></div>
<div class="pp-call-who">${avatarHTML(c, 'pp-call-av')}<b>${esc(dn(c))}</b><span class="pp-call-st">${dir === 'out' ? '正在呼叫…' : '邀请你语音通话…'}</span></div>
<div class="pp-call-tr"></div>
<div class="pp-call-in"><div class="pp-call-bar"><input type="text" class="pp-call-txt" placeholder="打字说话…"><button type="button" class="pp-call-send">发送</button></div></div>
<div class="pp-call-btns"></div></div>`);
    scr.appendChild(ov); st.el = ov;
    requestAnimationFrame(() => ov.classList.add('pp-in'));
    const $ = s => ov.querySelector(s);
    const tr = $('.pp-call-tr'), inp = $('.pp-call-txt');
    const later = (fn, ms) => { const t = setTimeout(fn, ms); st.timers.push(t); return t; };
    const upTop = () => {
        $('.pp-call-bell').innerHTML = S().ring === false ? CALL_I.bellOff : CALL_I.bell;
        $('.pp-call-bell').style.display = st.phase === 'ring' && dir === 'in' ? '' : 'none';
    };
    const btn = (k, ic, n, on) => `<button type="button" class="pp-call-b pp-cb-${k}${on ? ' pp-on' : ''}" data-k="${k}"><i>${ic}</i><span>${n}</span></button>`;
    const drawBtns = () => {
        let h = '';
        if (st.phase === 'ring') h = dir === 'in' ? btn('hang', CALL_I.hang, '挂断') + btn('pick', CALL_I.pick, '接听') : btn('hang', CALL_I.hang, '挂断');
        else h = btn('mute', st.muted ? CALL_I.micOff : CALL_I.mic, st.muted ? '已静音' : '静音', st.muted) + btn('hang', CALL_I.hang, '挂断') + btn('spk', CALL_I.spk, st.spk ? '免提已开' : '免提', st.spk);
        $('.pp-call-btns').innerHTML = h; upTop();
    };
    const addLine = l => {
        st.lines.push(l);
        callBiFix(l, c); const d = el(`<div class="pp-call-l ${l.me ? 'pp-me' : ''}"><b>${esc(l.me ? '我' : dn(c))}</b><span>${esc(l.text)}</span>${l.tr && biOn() ? `<small>${esc(l.tr)}</small>` : ''}</div>`);
        tr.appendChild(d); tr.scrollTop = tr.scrollHeight;
    };
    // TA说话：一句一句以文字出现（字幕）；TA说话期间你打的字会排队，说完再回
    const talk = async () => {
        if (st.busy || st.ended) { st.pend = true; return; }
        st.busy = true; st.pend = false; ov.classList.add('pp-call-think');
        try {
            const ls = await genCallLines(c, st);
            ov.classList.remove('pp-call-think');
            for (const l of ls) { if (st.ended) break; await new Promise(r => later(r, lineDelay(l.text))); if (st.ended) break; addLine(l); }
        } catch (e) { if (!st.ended) toast(e.message || '对方没听清'); }
        ov.classList.remove('pp-call-think');
        st.busy = false;
        if (st.pend && !st.ended) talk();
    };
    const say = t => { t = String(t || '').trim(); if (!t || st.ended || st.phase !== 'live') return; addLine({ me: true, text: t }); talk(); };
    const connect = () => {
        if (st.ended || st.phase === 'live') return;
        ringStop(st); st.phase = 'live'; st.t0 = Date.now();
        ov.classList.remove('pp-call-ring'); ov.classList.add('pp-call-live');
        const tm = $('.pp-call-tm'), stx = $('.pp-call-st');
        const tick = () => { const s = (Date.now() - st.t0) / 1000; tm.textContent = mmss(s); stx.textContent = mmss(s); };
        tick(); st.tickT = setInterval(tick, 1000);
        drawBtns();
        talk();
    };
    const end = (how) => {
        if (st.ended) return; st.ended = true;
        ringStop(st); clearInterval(st.tickT); st.timers.forEach(clearTimeout);
        const dur = st.phase === 'live' ? Math.round((Date.now() - st.t0) / 1000) : 0;
        const stt = st.phase === 'live' ? 'done' : how;
        callRecord(c, { st: stt, dur, me: dir === 'out', lines: st.lines });
        ov.classList.remove('pp-in'); ov.classList.add('pp-out');
        setTimeout(() => ov.remove(), 260);
        callCur = null;
        toast(stt === 'done' ? '通话结束 ' + mmss(dur) : callLabel({ st: stt, me: dir === 'out' }));
    };
    st.end = end;
    const doSend = () => { const v = inp.value.trim(); if (!v) return; inp.value = ''; say(v); };
    $('.pp-call-send').addEventListener('click', doSend);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); doSend(); } });
    $('.pp-call-btns').addEventListener('click', e => {
        const b = e.target.closest('.pp-call-b'); if (!b) return;
        const k = b.dataset.k;
        if (k === 'hang') end(dir === 'out' ? 'cancel' : 'reject');
        else if (k === 'pick') connect();
        else if (k === 'mute') { st.muted = !st.muted; drawBtns(); toast(st.muted ? '已静音' : '已取消静音'); }
        else if (k === 'spk') { st.spk = !st.spk; drawBtns(); toast(st.spk ? '免提已开' : '免提已关'); }
    });
    $('.pp-call-bell').addEventListener('click', () => { const s = S(); s.ring = s.ring === false; saveSettings(); if (s.ring === false) { ringStop(st); } else if (st.phase === 'ring') ringStart(st); upTop(); toast(s.ring === false ? '来电铃声已关闭' : '来电铃声已打开'); });
    drawBtns();
    if (dir === 'out') later(connect, 1000 + Math.floor(Math.random() * 2000));
    else { ringStart(st); later(() => end('miss'), 30000); }
    return st;
}
// 挂断后写进聊天记录
function callRecord(c, r) {
    if (!c.log) c.log = [];
    delete c.rr;
    const tm = phoneStamp(c);
    const x = { t: 'msg', me: !!r.me, from: r.me ? '我' : c.name, k: 'call', st: r.st, dur: r.dur || 0, lines: (r.lines || []).map(l => ({ me: !!l.me, text: l.text, tr: l.tr || '' })), tm, id: uid() };
    c.log.push(x);
    c.last = '[语音通话]'; c.time = tm; touchChat(c);
    if (r.st === 'done' && r.dur > 0) { bumpIntim(c.id, 'chat'); tlAdd(c.id, 'call', `语音通话 ${mmss(r.dur)}`, r.me ? '你打给TA' : 'TA打给你'); }
    if (!r.me && r.st === 'miss') { try { ppNotify({ cid: c.id, kind: 'call', title: dn(c), text: '[未接来电] 语音通话', care: isCare(c), mute: isMuted(c) }); } catch (e) { /* ignore */ } }
    saveData();
    let shown = false;
    stack.forEach(e => { if (e.el._chatId === c.id && e.el._refresh) { shown = true; try { e.el._refresh(); } catch (er) { /* ignore */ } } });
    if (!shown && !stack.length) refreshTab();
    if (x.lines.length) maybeSummarize(c);
}
// 对方回复之后：小几率主动来电（亲密度越高越容易）；模型写了 [语音通话] 就一定来电
function maybeIncomingCall(c, want) {
    if (!callOn(c) || callCur || isBlocked(c)) return false;
    const p = Math.min(0.08, 0.015 + intimOf(c.id) / 4000);
    if (!want && Math.random() >= p) return false;
    setTimeout(() => { if (!callCur && root && !root.classList.contains('pp-hidden')) openCall(c, 'in'); }, 1400);
    return true;
}
// 点通话记录：看这通电话说了什么
function openCallDetail(c, x) {
    push(pg => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('通话记录')}<div class="pp-scroll"><div class="pp-card pp-cd"><div class="pp-cd-hd">${avatarHTML(c, 'pp-av54')}<div><b>${esc(dn(c))}</b><span>${x.me ? '我打给TA' : 'TA打给我'} · ${esc(callLabel(x))}${x.tm ? ' · ' + esc(x.tm) : ''}</span></div></div>
${(x.lines || []).length ? `<div class="pp-cd-ls">${x.lines.map(l => callBiFix(l, c) && `<div class="pp-call-l ${l.me ? 'pp-me' : ''}"><b>${esc(l.me ? '我' : dn(c))}</b><span>${esc(l.text)}</span>${l.tr && biOn() ? `<small>${esc(l.tr)}</small>` : ''}</div>`).join('')}</div>` : '<p class="pp-cd-empty">这通电话没有说话内容</p>'}</div></div>`;
        bindBack(pg);
    });
}
// 聊天页：点通话记录打开详情
function bindCallRecords(pg, c, body) {
    body.addEventListener('click', e => {
        if (pg._sel) return;
        const b = e.target.closest('.pp-mcall'); if (!b) return;
        const row = b.closest('[data-i]'); const x = row && (c.log || [])[+row.dataset.i];
        if (x && x.k === 'call') openCallDetail(c, x);
    });
}

/* ===== 49_skin.js ===== */
/* ---------------- 气泡皮肤（1.3.7）：每个联系人单独设置，部分皮肤要亲密度解锁 ---------------- */
// [键, 名字, 需要的亲密度]
const SKINS = [
    ['def', '默认', 0], ['pink', '粉色', 0], ['blue', '蓝色', 0], ['green', '绿色', 10], ['purple', '紫色', 30], ['night', '黑夜', 60],
    ['round', '圆角大', 0], ['square', '方角', 20], ['line', '描边', 50], ['grad', '渐变', 100], ['note', '便签', 200],
];
function skinOf(p) { const k = p && (D.skin || {})[p.id]; return SKINS.some(s => s[0] === k) ? k : 'def'; }
function skinName(p) { const k = skinOf(p); return (SKINS.find(s => s[0] === k) || SKINS[0])[1]; }
// 聊天页挂上皮肤 class（只影响这个联系人的聊天页）
function applySkin(pg, c) {
    if (!pg) return;
    SKINS.forEach(s => pg.classList.remove('pp-skin-' + s[0]));
    if (c && !c.group) { const k = skinOf(c); if (k !== 'def') pg.classList.add('pp-skin-' + k); }
}
function skinPreview(k) {
    const b = (side, t) => `<div class="pp-msg ${side} pp-noav"><div class="pp-mb"><div class="pp-mrow"><div class="pp-bb">${t}</div></div></div></div>`;
    return `<div class="pp-skin-pv pp-skin-${k}">${b('pp-l', '在干嘛呀')}${b('pp-r', '想你了')}</div>`;
}
function openSkinPage(p, after) {
    push((pg, entry) => {
        entry.onPop = () => { stack.forEach(e => { if (e.el._chatId === p.id) applySkin(e.el, p); }); if (after) after(); };
        pg.classList.add('pp-gray', 'pp-skinpg');
        const draw = () => {
            const v = intimOf(p.id), cur = skinOf(p);
            pg.innerHTML = `${header('气泡皮肤')}<div class="pp-scroll pp-skin-sc"><p class="pp-skin-tip">只对和「${esc(dn(p))}」的聊天生效 · 当前亲密度 <b>${v}</b></p><div class="pp-skin-grid">${SKINS.map(([k, n, need]) => {
                const lock = v < need;
                return `<button type="button" class="pp-skin-i ${k === cur ? 'pp-on' : ''} ${lock ? 'pp-skin-lk' : ''}" data-k="${k}">${skinPreview(k)}<span class="pp-skin-n">${lock ? '🔒 ' : ''}${n}${k === cur ? '<em>使用中</em>' : ''}</span>${lock ? `<small>亲密度达到${need}解锁</small>` : ''}</button>`;
            }).join('')}</div></div>`;
            bindBack(pg);
        };
        draw();
        pg.addEventListener('click', e => {
            const b = e.target.closest('.pp-skin-i'); if (!b) return;
            const s = SKINS.find(x => x[0] === b.dataset.k); if (!s) return;
            if (intimOf(p.id) < s[2]) { toast(`亲密度达到${s[2]}解锁「${s[1]}」`); return; }
            D.skin = D.skin || {};
            if (s[0] === 'def') delete D.skin[p.id]; else D.skin[p.id] = s[0];
            saveData(); draw();
            stack.forEach(x => { if (x.el._chatId === p.id) applySkin(x.el, p); });
            toast('已换成「' + s[1] + '」气泡');
        });
    });
}

/* ===== 50_discover.js ===== */
/* ---------------- 发现 tab ---------------- */
const DISC_IC = {
    moments: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#86cf5f"/><circle cx="15" cy="15" r="7.5" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="15" cy="15" r="2.6" fill="#fff"/></svg>',
    forum: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#69aff2"/><path d="M8.5 11.5a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h-4l-3.5 2.6V19.5a3 3 0 0 1-2.5-3z" fill="#fff"/></svg>',
    space: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#f4a77c"/><path d="M15 7.5l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="#fff"/></svg>',
    company: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#f6a24f"/><path d="M15 22s-7-4.2-7-9.2A3.9 3.9 0 0 1 15 10.6a3.9 3.9 0 0 1 7 2.2c0 5-7 9.2-7 9.2z" fill="#fff"/></svg>',
    welfare: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#f6d35c"/><path d="M8 13h14v9H8zM7 10.5h16v3H7zM15 10.5V22M15 10.5c-1-2.4-4.5-3-4.5-1s3.5 1 4.5 1zm0 0c1-2.4 4.5-3 4.5-1s-3.5 1-4.5 1z" fill="#fff"/></svg>',
    archive: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#6c9df0"/><path d="M8 10.5a2 2 0 0 1 2-2h3.5l1.8 2H20a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z" fill="#fff"/></svg>',
};
function tabDiscover(page) {
    const g = (rows) => `<div class="pp-dgroup">${rows.map(([k, n]) => `<button type="button" class="pp-drow" data-k="${k}"><i class="pp-dic">${DISC_IC[k]}</i><span>${n}</span>${(k === 'welfare' && !checkedToday()) || (k === 'moments' && D.moNew) ? '<em class="pp-dot"></em>' : ''}</button>`).join('')}</div>`;
    page.innerHTML = `<div class="pp-tophd"><h1>发现</h1></div><div class="pp-disc">${g([['moments', '朋友圈'], ['forum', '论坛体'], ['space', '空间']])}${g([['company', '陪伴模式'], ['welfare', '福利屋']])}${g([['archive', '存档']])}</div>`;
    page.querySelectorAll('.pp-drow').forEach(b => b.addEventListener('click', () => ({ moments: openMoments, forum: openForum, space: openSpace, company: openCompany, welfare: openWelfare, archive: openArchive })[b.dataset.k]()));
    // 亲密度 200「人物主动发朋友圈」：打开发现时，久没发圈的人可能会发一条新的
    runAutoMoments(() => { if (page.isConnected && curTab === 'discover') { const r = page.querySelector('.pp-drow[data-k=moments]'); if (r && !r.querySelector('.pp-dot')) r.insertAdjacentHTML('beforeend', '<em class="pp-dot"></em>'); } stack.forEach(e => { if (e.el._moDraw) try { e.el._moDraw(); } catch (er) { /* ignore */ } }); });
}

/* 朋友圈 */
function openMoments() {
    push((pg) => {
        pg.classList.add('pp-white');
        pg.innerHTML = `${header('朋友圈', { right: `<button type="button" class="pp-ib pp-m-re" aria-label="重新生成">${I.refresh}</button><button type="button" class="pp-ib pp-m-add" aria-label="发圈">${I.plus}</button>` })}<div class="pp-scroll pp-mlist"></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-mlist');
        const draw = () => {
            box.innerHTML = (D.moments || []).map(m => {
                const p = m.author === (curChar() || {}).name || m.author === '我' ? { owner: true, name: ownerName() } : personForName(m.author);
                return `<div class="pp-mo" data-id="${m.id}">${avatarHTML(p, 'pp-av44')}<div class="pp-mo-m"><b class="pp-mo-n">${esc(p.owner ? ownerName() : m.author)}</b>${m.text ? `<p>${esc(m.text)}</p>${m.tr && biOn() ? `<p class="pp-mo-tr">${esc(m.tr)}</p>` : ''}` : ''}${m.image ? `<div class="pp-mo-img">${I.photo}<span>${esc(m.image)}</span></div>` : ''}<div class="pp-mo-meta"><span>${esc(m.time || '')} 回复由AI生成${visTag(m)}</span><button type="button" class="pp-mo-dots">··</button></div>${(() => { const lk = moLikes(m), cs = moComments(m); return lk.length || cs.length ? `<div class="pp-mo-fb">${lk.length ? `<div class="pp-mo-likes">${I.heart}<span>${lk.map(esc).join('，')}</span></div>` : ''}${cs.map(c => `<div class="pp-mo-c" role="button" data-ci="${(m.comments || []).indexOf(c)}"><b>${esc(c.from)}</b>${c.to ? `回复<b>${esc(c.to)}</b>` : ''}：${esc(c.text)}${c.tr && biOn() ? `<span class="pp-mo-ctr">${esc(c.tr)}</span>` : ''}</div>`).join('')}</div>` : ''; })()}</div></div>`;
            }).join('') || '<div class="pp-empty">还没有动态</div>';
        };
        pg._moDraw = quiet => { if (!quiet) { D.moNew = false; saveData(); } draw(); };
        try { moTick(); } catch (e) { /* ignore */ } moSchedule();
        const auto = () => runAutoMoments(() => { if (box.isConnected) pg._moDraw(); });
        const run = () => lazy(box, () => !!D.moments, () => once('moments', genMoments), () => { draw(); auto(); }, 'list');
        if (D.moNew) { D.moNew = false; saveData(); }
        run();
        // ·· 点赞 / 评论：算作和发布者的朋友圈互动
        box.addEventListener('click', e => {
            const b = e.target.closest('.pp-mo-dots'); if (!b) return;
            const m = (D.moments || []).find(x => x.id === b.closest('.pp-mo').dataset.id); if (!m) return;
            const me = ownerName(); const ch = curChar() || {};
            const au = m.author === ch.name || m.author === '我' ? personById('owner') : personByName(m.author);
            const bump = () => { if (au && au.id) bumpIntim(au.id, 'mo'); };
            m.likes = m.likes || []; m.comments = m.comments || [];
            const liked = m.likes.includes(me);
            const mine = m.author === ch.name || m.author === '我';
            actionSheet([
                ...(mine ? [{ label: '修改可见范围（' + visText(m.vis) + '）', fn: () => openVisPick(m.vis, v => { m.vis = v; saveData(); draw(); toast('可见范围：' + visText(v)); }) }] : []),
                { label: liked ? '取消赞' : '赞', fn: () => { if (liked) m.likes = m.likes.filter(x => x !== me); else { m.likes.push(me); bump(); } saveData(); draw(); } },
                { label: '评论', fn: async () => { const r = await dialog({ title: '评论', fields: [{ k: 'v', ph: '说点什么' }], ok: '发送' }); if (!r || !r.v) return; const mc = { from: me, to: '', text: r.v, at: Date.now() }; m.comments.push(mc); bump(); saveData(); draw(); moReplyBack(m, mc); } },
            ]);
        });
        // 1.4.3 点别人的评论：回复TA，TA过一会儿会回你
        const moReplyBack = (m, mc) => {
            const p = moReplyTarget(m, mc); if (!p) return;
            once('moreply:' + m.id, () => genMoReply(m, mc, p)).then(() => { if (box.isConnected) draw(); }).catch(e => console.warn('[捡手机] 朋友圈回复', e));
        };
        box.addEventListener('click', async e => {
            const cEl = e.target.closest('.pp-mo-c'); if (!cEl) return;
            const m = (D.moments || []).find(x => x.id === cEl.closest('.pp-mo').dataset.id); if (!m) return;
            const c = (m.comments || [])[+cEl.dataset.ci]; const me = ownerName(); if (!c || c.from === me) return;
            const r = await dialog({ title: '回复' + dnName(c.from), fields: [{ k: 'v', ph: '回复' + dnName(c.from) }], ok: '发送' }); if (!r || !r.v) return;
            const mc = { from: me, to: c.from, text: r.v, at: Date.now() }; m.comments.push(mc);
            const au = m.author === (curChar() || {}).name || m.author === '我' ? personById('owner') : personByName(m.author); if (au && au.id) bumpIntim(au.id, 'mo');
            saveData(); draw(); moReplyBack(m, mc);
        });
        pg.querySelector('.pp-m-re').addEventListener('click', () => { D.moKeep = (D.moments || []).filter(m => m && (m.mine || m.vis || m.auto)); D.moments = null; run(); });
        pg.querySelector('.pp-m-add').addEventListener('click', () => openPostMoment(draw));
    });
}
function openPostMoment(after) {
    push((pg) => {
        pg.classList.add('pp-white');
        let type = 'ai';
        pg.innerHTML = `${header('发圈', { right: '<button type="button" class="pp-hd-txt pp-pub">发布</button>' })}<div class="pp-scroll pp-form"><textarea class="pp-f-ta pp-big-ta" placeholder="说些什么..."></textarea><button type="button" class="pp-addimg">${I.plus}</button><div class="pp-addimg-desc"></div>
<div class="pp-f-row"><span>类型</span><div class="pp-chips pp-chips-in"><button type="button" class="pp-chip pp-on pp-dark" data-t="ai">AI回复</button><button type="button" class="pp-chip" data-t="custom">自定义</button></div></div>
<div class="pp-f-row pp-f-vis" role="button"><span class="pp-f-ic">${LOCK_IC}</span><span>谁可以看</span><span class="pp-who-v pp-vis-v">公开</span><span class="pp-chev">${I.chevR}</span></div>
<div class="pp-f-row pp-f-rowc"><span class="pp-f-ic">${I.edit}</span><span>指定互动人物</span><span class="pp-who-v"></span></div>
<div class="pp-f-row"><span class="pp-f-ic">${I.photo}</span><span>图像识别(10金币)</span><label class="pp-switch"><input type="checkbox" disabled><i></i></label></div></div>`;
        bindBack(pg);
        let img = '', vis = { m: 'all', names: [] };
        pg.querySelector('.pp-f-vis').addEventListener('click', () => openVisPick(vis, v => { vis = v; pg.querySelector('.pp-vis-v').textContent = visText(v); }));
        pg.querySelector('.pp-addimg').addEventListener('click', async () => { const r = await dialog({ title: '添加配图', fields: [{ k: 'v', ph: '配图里是什么', val: img }], ok: '好' }); if (r) { img = r.v; pg.querySelector('.pp-addimg-desc').textContent = img ? '配图：' + img : ''; } });
        pg.querySelectorAll('.pp-chips-in .pp-chip').forEach(b => b.addEventListener('click', () => { type = b.dataset.t; pg.querySelectorAll('.pp-chips-in .pp-chip').forEach(x => x.classList.toggle('pp-on', x === b)); pg.querySelectorAll('.pp-chips-in .pp-chip').forEach(x => x.classList.toggle('pp-dark', x === b)); }));
        pg.querySelector('.pp-f-rowc').addEventListener('click', () => toast('评论会来自这部手机里的联系人'));
        pg.querySelector('.pp-pub').addEventListener('click', async () => {
            const text = pg.querySelector('.pp-big-ta').value.trim();
            if (!text && !img) return toast('说些什么吧');
            const post = { id: uid(), author: (curChar() || {}).name || '我', text, image: img, time: msgHM(), likes: [], comments: [], vis, mine: 1, at: Date.now() };
            D.moments = [post, ...(D.moments || [])]; saveData();
            pop(); after && after(); toast('发布成功', true);
            if (type === 'ai' && !visNames(post).length) { toast(vis.m === 'self' ? '仅自己可见，不会有人看到和互动' : '没有能看到这条动态的人'); return; }
            if (type === 'ai') { try { await once('mreply', () => genMomentReplies(post)); after && after(); } catch (e) { toast(e.message); } }
        });
    });
}

/* 论坛体 */
// 1.4.2：一次生成多种类型、多篇；NPC 也会发帖和回帖；1.4.4 新增 7 种类型、可选发帖人
let FGEN = null;   // { run, done, total, made, fail, subs }
let forumKind = '';
// 1.4.4 选谁来发帖：AI 挑 / 角色 / 联系人 / NPC / 用户本人；cb({ name, isUser, label }) ，AI 挑时 name 为空
function forumPosterSheet(cb) {
    const ch = curChar() || {}; const u = curUser() || {};
    const seen = new Set(); const items = [{ label: 'AI挑选（角色 / 联系人 / NPC）', fn: () => cb({ name: '', label: 'AI挑选' }) }];
    // 1.4.6 先列所有角色（角色卡 + 手机里的所有联系人），再列「我」和自定义 NPC
    forumMains().forEach(n => { if (seen.has(n)) return; seen.add(n); items.push({ label: n + '（角色）', fn: () => cb({ name: n, isUser: false, label: n }) }); });
    let meItem = null;
    allPeople().filter(p => p && p.name).forEach(p => {
        if (seen.has(p.name)) return;
        const me = p.owner && ch.isMe;
        if (me) { seen.add(p.name); meItem = { label: p.name + '（我）', fn: () => cb({ name: p.name, isUser: true, label: p.name }) }; return; }
        if (p.isUser) return;
        seen.add(p.name);
        items.push({ label: p.name + (p.owner ? '（角色）' : ''), fn: () => cb({ name: p.name, isUser: false, label: p.name }) });
    });
    if (meItem) items.push(meItem);
    else if (!ch.isMe && u.name && !seen.has(u.name)) items.push({ label: `我（${u.name}）`, fn: () => cb({ name: u.name, isUser: true, label: u.name }) });
    items.push({ label: '其他NPC（自己填名字）', fn: async () => { const r = await dialog({ title: '谁来发帖', fields: [{ k: 'v', ph: 'NPC 名字，如：楼下咖啡店老板' }], ok: '确定' }); if (r && r.v && r.v.trim()) cb({ name: clip(r.v.trim(), 16).replace(/…$/, ''), label: r.v.trim() }); } });
    actionSheet(items);
}
function forumGenMany(kinds, n, poster) {
    if (FGEN && FGEN.run) return FGEN.promise;
    const g = FGEN = { run: true, done: 0, total: n, made: 0, fail: 0, subs: FGEN ? FGEN.subs : new Set() };
    const ping = () => g.subs.forEach(f => { try { f(g); } catch (e) { /* ignore */ } });
    g.promise = genForumMany(kinds, n, (d, t, m) => { g.done = d; g.made = m; ping(); }, poster || '').then(r => { g.fail = r.fail; g.made = r.made; g.run = false; ping(); return r; }, e => { g.run = false; g.fail = n; ping(); throw e; });
    ping();
    return g.promise;
}
function openForum() {
    forumKind = '';
    push((pg) => {
        pg.classList.add('pp-white');
        pg.innerHTML = `${header('论坛体', { right: `<button type="button" class="pp-ib pp-f-add" aria-label="发布">${I.plus}</button>` })}<div class="pp-fk-bar"></div><div class="pp-scroll pp-flist"></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-flist'), bar = pg.querySelector('.pp-fk-bar');
        const draw = () => {
            if (!box.isConnected) return;
            const all = D.forum || [];
            const kinds = FORUM_KINDS.map(k => k[0]).filter(k => all.some(f => (f.kind || '帖子') === k));
            if (forumKind && !kinds.includes(forumKind)) forumKind = '';
            bar.innerHTML = kinds.length > 1 ? `<div class="pp-fk-tabs">${['', ...kinds].map(k => `<button type="button" class="pp-fk-t ${k === forumKind ? 'pp-on' : ''}" data-k="${k}">${k || '全部'}</button>`).join('')}</div>` : '';
            const fs = forumKind ? all.filter(f => (f.kind || '帖子') === forumKind) : all;
            const g = FGEN;
            const prog = g && g.run ? `<div class="pp-gen-card pp-fgen-p">${skeleton('text', 2)}<span>正在生成论坛内容 ${g.done}/${g.total}…</span></div>` : '';
            box.innerHTML = prog + (fs.length ? fs.map(f => `<button type="button" class="pp-fc" data-id="${f.id}"><div class="pp-fc-h"><em class="pp-fk pp-fk-${FORUM_KINDS.findIndex(k => k[0] === (f.kind || '帖子'))}">${esc(f.kind || '帖子')}</em><b>${esc(f.title)}</b></div>${f.heat ? `<small class="pp-fc-heat">热度 ${esc(f.heat)}</small>` : ''}<p>${esc(clip(f.content, 80))}</p><div class="pp-fc-f"><span>${esc(f.author)}</span><span>${I.comment}${f.replies.length}</span></div></button>`).join('') : (prog ? '' : `<div class="pp-empty-card">${I.pencil}<span>这里是空的～点击右上角+号做饭吧</span></div>`));
            box.querySelectorAll('.pp-fc').forEach(b => b.addEventListener('click', () => { const f = all.find(x => x.id === b.dataset.id); if (f) openForumPost(f, draw); }));
        };
        bar.addEventListener('click', e => { const b = e.target.closest('.pp-fk-t'); if (!b) return; forumKind = b.dataset.k; draw(); });
        const sub = g => { if (!box.isConnected) { g.subs.delete(sub); return; } draw(); };
        if (FGEN) FGEN.subs.add(sub); else FGEN = { run: false, subs: new Set([sub]) };
        draw();
        pg.querySelector('.pp-f-add').addEventListener('click', () => actionSheet([
            { label: '批量生成（选类型和篇数）', fn: () => openForumGen(sub) },
            { label: '让AI生成一篇（选发帖人）', fn: () => forumPosterSheet(async who => { box.prepend(el(`<div class="pp-gen-card">${skeleton('text', 3)}<span>正在生成${who.name ? '「' + esc(who.name) + '」的' : ''}帖子…</span></div>`)); try { await once('forum', () => genForum(who.name ? { author: who.name, isUser: !!who.isUser } : null)); } catch (e) { toast(e.message); } draw(); }) },
            { label: '自己发布', fn: () => openForumWrite(draw) },
        ]));
    });
}
// 选类型和篇数，一次生成
function openForumGen(sub) {
    push(pg => {
        pg.classList.add('pp-white');
        const S0 = S(); const last = S0.forumGen || {};
        const sel = new Set((Array.isArray(last.kinds) && last.kinds.length ? last.kinds : ['帖子', '八卦', '树洞', '吐槽']).filter(k => FORUM_KINDS.some(x => x[0] === k)));
        let n = [3, 5, 8, 10].includes(+last.n) ? +last.n : 5;
        pg.innerHTML = `${header('批量生成论坛')}<div class="pp-scroll pp-form pp-fgen">
<div class="pp-f-row pp-f-col"><span>内容类型（可多选）</span><div class="pp-chips pp-fgen-k">${FORUM_KINDS.map(([k, d]) => `<button type="button" class="pp-chip ${sel.has(k) ? 'pp-on' : ''}" data-k="${k}" title="${esc(d)}">${k}</button>`).join('')}</div><small class="pp-fgen-tip">选中的类型轮流分配篇数；发帖、回帖的除了主角和联系人，还有这个世界里的 NPC 和路人网友</small></div>
<div class="pp-f-row pp-f-rowc pp-fgen-who"><span>发帖人</span><span class="pp-who-v">AI挑选</span></div>
<div class="pp-f-row"><span>篇数</span><div class="pp-seg pp-fgen-n">${[3, 5, 8, 10].map(x => `<button type="button" data-v="${x}" class="${x === n ? 'pp-on' : ''}">${x}</button>`).join('')}</div></div>
<button type="button" class="pp-ybtn pp-fgen-go">开始生成</button></div>`;
        bindBack(pg);
        pg.querySelectorAll('.pp-fgen-k .pp-chip').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; if (sel.has(k)) sel.delete(k); else sel.add(k); b.classList.toggle('pp-on', sel.has(k)); }));
        let poster = '';
        pg.querySelector('.pp-fgen-who').addEventListener('click', () => forumPosterSheet(w => { poster = w.name; pg.querySelector('.pp-fgen-who .pp-who-v').textContent = w.label; }));
        pg.querySelectorAll('.pp-fgen-n button').forEach(b => b.addEventListener('click', () => { n = +b.dataset.v; pg.querySelectorAll('.pp-fgen-n button').forEach(x => x.classList.toggle('pp-on', x === b)); }));
        pg.querySelector('.pp-fgen-go').addEventListener('click', () => {
            if (FGEN && FGEN.run) return toast('上一批还在生成中');
            if (!sel.size) return toast('至少选一种类型');
            const kinds = FORUM_KINDS.map(k => k[0]).filter(k => sel.has(k));
            S0.forumGen = { kinds, n }; saveSettings();
            forumKind = '';
            if (FGEN && sub) FGEN.subs.add(sub);
            pop();
            forumGenMany(kinds, n, poster).then(r => { toast(r.fail ? `生成了 ${r.made} 篇，${r.fail} 篇失败` : `生成了 ${r.made} 篇`, !r.fail); }, e => toast(e.message));
        });
    });
}
function openForumWrite(after) {
    push((pg) => {
        pg.classList.add('pp-white');
        let who = (curChar() || {}).name || 'TA';
        pg.innerHTML = `${header('论坛体', { right: '<button type="button" class="pp-hd-txt pp-pub">发布</button>' })}<div class="pp-scroll pp-form"><input class="pp-f-title" placeholder="输入标题"><textarea class="pp-f-ta pp-big-ta" placeholder="说些什么..."></textarea><button type="button" class="pp-addimg">${I.plus}</button>
<div class="pp-f-row pp-f-rowc"><span class="pp-f-ic">${I.edit}</span><span>指定发布人物</span><span class="pp-who-v">${esc(who)}</span></div></div>`;
        bindBack(pg);
        pg.querySelector('.pp-addimg').addEventListener('click', () => toast('论坛体暂时只支持文字'));
        pg.querySelector('.pp-f-rowc').addEventListener('click', () => {
            actionSheet(allPeople().slice(0, 8).map(p => ({ label: p.name, fn: () => { who = p.name; pg.querySelector('.pp-who-v').textContent = who; } })));
        });
        pg.querySelector('.pp-pub').addEventListener('click', async () => {
            const title = pg.querySelector('.pp-f-title').value.trim(), content = pg.querySelector('.pp-big-ta').value.trim();
            if (!title && !content) return toast('请输入标题或内容');
            const btn = pg.querySelector('.pp-pub'); btn.textContent = '发布中…'; btn.disabled = true;
            try { const f = await once('forum', () => genForum({ title, content, author: who })); pop(); after && after(); if (f) openForumPost(f, after); }
            catch (e) { toast(e.message); btn.textContent = '发布'; btn.disabled = false; }
        });
    });
}
function openForumPost(f, after) {
    push((pg) => {
        pg.classList.add('pp-white');
        const draw = () => {
            const kind = f.kind || '帖子';
            pg.innerHTML = `${header(esc(kind), { right: `<button type="button" class="pp-ib pp-fp-del" aria-label="删除">${I.trash}</button>` })}<div class="pp-scroll pp-fp"><h2>${esc(f.title)}</h2>${f.ttr && biOn() ? `<div class="pp-tr pp-fp-ttr">${esc(f.ttr)}</div>` : ''}${f.heat ? `<div class="pp-fc-heat">热度 ${esc(f.heat)}</div>` : ''}<div class="pp-fp-a">${avatarHTML(personForName(f.author), 'pp-av32')}<span>${esc(f.author)}</span><time>${esc(f.time || '')}</time></div><div class="pp-fp-c">${esc(f.content)}${f.ctr && biOn() ? `<div class="pp-tr">${esc(f.ctr)}</div>` : ''}</div><div class="pp-fp-rh">全部回复 ${f.replies.length}</div>${f.replies.map((r, i) => `<div class="pp-fp-r">${avatarHTML(personForName(r.who || r.nick), 'pp-av32')}<div><b><span class="pp-fp-nk">${esc(r.nick)}${r.nick === f.author ? '<i class="pp-fp-lz">楼主</i>' : ''}${r.who && r.who !== r.nick ? `<i class="pp-fp-who">${esc(r.who)}</i>` : ''}</span><em>${i + 2}楼</em></b><p>${r.to ? `<span class="pp-fp-to">回复 ${esc(r.to)}：</span>` : ''}${esc(r.text)}</p>${r.tr && biOn() ? `<div class="pp-tr pp-fp-tr">${esc(r.tr)}</div>` : ''}</div></div>`).join('')}<button type="button" class="pp-fp-more">${busy.has('fmore:' + f.id) ? '正在加楼…' : '再来几楼（NPC / 网友回复）'}</button></div>`;
            bindBack(pg);
            pg.querySelector('.pp-fp-del').addEventListener('click', () => { D.forum = (D.forum || []).filter(x => x !== f); saveData(); pop(); after && after(); });
            pg.querySelector('.pp-fp-more').addEventListener('click', async e => {
                if (busy.has('fmore:' + f.id)) return;
                e.currentTarget.textContent = '正在加楼…';
                try { const n2 = await once('fmore:' + f.id, () => genForumReplies(f)); toast(`新增 ${n2} 条回复`); try { await forumFillTr(f); } catch (e3) { /* ignore */ } } catch (er) { toast(er.message); }
                if (pg.isConnected) { const sc = pg.querySelector('.pp-scroll'); const y = sc ? sc.scrollTop : 0; draw(); const sc2 = pg.querySelector('.pp-scroll'); if (sc2) sc2.scrollTop = y; }
                if (after) after();
            });
        };
        draw();
        // 1.4.8 漏了翻译的外语行：一次批量补译后重画
        if (biOn() && forumMissing(f).length && !busy.has('ftr:' + f.id)) once('ftr:' + f.id, () => forumFillTr(f)).then(n => { if (n && pg.isConnected) { const sc = pg.querySelector('.pp-scroll'); const y = sc ? sc.scrollTop : 0; draw(); const sc2 = pg.querySelector('.pp-scroll'); if (sc2) sc2.scrollTop = y; } }, () => {});
    });
}

/* 空间 */
const SPACE_IC = {
    letter: ['#ffe2c4', '#ffcfa0', '<rect x="13" y="17" width="22" height="15" rx="3" fill="#ffb87a"/><path d="M13.5 18.5l10.5 7.5 10.5-7.5" stroke="#fff3e6" stroke-width="2" fill="none"/>'],
    impress: ['#ffd9e6', '#ffc0d4', '<path d="M24 34s-10-6-10-13a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13z" fill="#ff8fa6"/>'],
    diary: ['#d8e9ff', '#bcd8ff', '<rect x="16" y="13" width="17" height="22" rx="3" fill="#7fb4f5"/><path d="M24.5 27s-4-2.4-4-5a2 2 0 0 1 4-1 2 2 0 0 1 4 1c0 2.6-4 5-4 5z" fill="#e6f0ff"/><rect x="14" y="17" width="3" height="3" rx="1" fill="#5d9be8"/><rect x="14" y="25" width="3" height="3" rx="1" fill="#5d9be8"/>'],
    whisper: ['#e6dcff', '#d3c3ff', '<path d="M14 21a6 6 0 0 1 6-6h8a6 6 0 0 1 6 6v3a6 6 0 0 1-6 6h-6l-5 3.5V29a6 6 0 0 1-3-5z" fill="#a98bf5"/><path d="M24 26s-3.5-2-3.5-4.2a1.8 1.8 0 0 1 3.5-.6 1.8 1.8 0 0 1 3.5.6c0 2.2-3.5 4.2-3.5 4.2z" fill="#efe8ff"/>'],
    praise: ['#d9f7d2', '#bff0b3', '<path d="M17 23h4v11h-4zM21 23l4-8c2 0 3 1.5 2.5 3.5L27 22h5a2 2 0 0 1 2 2.4l-1.6 7.5A2.6 2.6 0 0 1 29.9 34H21z" fill="#6fd064"/>'],
    mood: ['#fff2c2', '#ffe69a', '<circle cx="24" cy="24" r="10" fill="#ffd54d"/><circle cx="20.5" cy="22" r="1.4" fill="#b58a1c"/><circle cx="27.5" cy="22" r="1.4" fill="#b58a1c"/><path d="M20 26.5c2.2 2.2 5.8 2.2 8 0" stroke="#b58a1c" stroke-width="1.8" fill="none" stroke-linecap="round"/>'],
    memory: ['#ffdff5', '#ffc8ee', '<path d="M17 25a5 5 0 0 1 4-7 6 6 0 0 1 10 1 4.5 4.5 0 0 1 1 8.5H19a3.5 3.5 0 0 1-2-2.5z" fill="#f58fd0"/><circle cx="19" cy="32" r="2" fill="#f58fd0"/><circle cx="16" cy="35.5" r="1.2" fill="#f58fd0"/>'],
};
function spaceIcon(k) { const [a, b, body] = SPACE_IC[k]; return `<svg viewBox="0 0 48 48"><defs><radialGradient id="ppS${k}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><circle cx="24" cy="24" r="24" fill="url(#ppS${k})"/>${body}</svg>`; }
function openSpace() {
    push((pg) => {
        const ch = curChar() || { name: 'TA' };
        pg.classList.add('pp-yellow');
        pg.innerHTML = `<div class="pp-scroll pp-space"><div class="pp-yhd"><div class="pp-wm">SPACE<br>MY HERE</div>${MASCOT}<button type="button" class="pp-ib pp-back pp-yback">${I.back}</button><h2>空间</h2></div>
<div class="pp-sp-card"><p>邀请TA入驻空间,即可在TA的空间里,偷看TA写的日记、查看给你写的信、以及TA想说的悄悄话等等,收获爆表的甜蜜指数!</p><div class="pp-sp-who">${avatarHTML({ owner: true, name: ch.name }, 'pp-av54')}<div><b>${esc(ch.name)} 已入驻</b><span>这是TA自己的手机，空间里的一切都看得见</span></div></div><button type="button" class="pp-bbtn pp-sp-inv">邀请</button></div>
<div class="pp-sp-h"><i></i><b>TA的空间</b><i></i></div>
<div class="pp-sp-grid">${WORLD_CARDS.map(w => `<button type="button" class="pp-sp-g" data-w="${w.k}"><i>${WORLD_ICON[w.k]}</i><span>${w.name}</span></button>`).join('')}</div>
<div class="pp-sp-h"><i></i><b>来空间看TA</b><i></i></div>
${SPACE_ROWS.map(r => `<button type="button" class="pp-sp-row" data-k="${r.k}"><i class="pp-sp-ic">${spaceIcon(r.k)}</i><div><b>${r.name}</b><span>${r.sub}</span></div></button>`).join('')}</div>`;
        bindBack(pg);
        pg.querySelector('.pp-sp-inv').addEventListener('click', () => toast(`${ch.name} 已经在空间里啦`, true));
        pg.querySelectorAll('.pp-sp-row').forEach(b => b.addEventListener('click', () => openSpaceItem(b.dataset.k)));
        pg.querySelectorAll('.pp-sp-g').forEach(b => b.addEventListener('click', () => openWorldCard(personById('owner'), b.dataset.w)));
    });
}
function openSpaceItem(k) {
    const row = SPACE_ROWS.find(x => x.k === k);
    push((pg) => {
        pg.classList.add('pp-yellow');
        pg.innerHTML = `${header(row.name, { cls: 'pp-hd-y', right: `<button type="button" class="pp-ib pp-s-re" aria-label="重新生成">${I.refresh}</button>` })}<div class="pp-scroll"><div class="pp-sp-paper"><div class="pp-sp-ph"><i class="pp-sp-ic">${spaceIcon(k)}</i><b>${row.sub}</b></div><div class="pp-sp-text"></div></div></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-sp-text');
        const draw = () => {
            const t = (D.space[k] && D.space[k].text) || '';
            if (k === 'impress') { const lines = t.split('\n'); const tagLine = lines.find(l => /#/.test(l)) || ''; const [tagO, tagT] = tagLine.split('|||'); const tags = tagO.match(/#[^#\s]+/g) || []; box.innerHTML = `<div class="pp-tags pp-tags-big">${tags.map(x => `<span>${esc(x.slice(1))}</span>`).join('')}</div>${tagT && biOn() ? `<div class="pp-sp-tr">${esc(tagT.trim())}</div>` : ''}${spaceTextHTML(lines.filter(l => l !== tagLine).join('\n').trim())}`; }
            else box.innerHTML = spaceTextHTML(t);
        };
        const run = () => lazy(box, () => !!(D.space[k] && D.space[k].text), () => once('space:' + k, () => genSpace(k)), draw, 'text');
        run();
        pg.querySelector('.pp-s-re').addEventListener('click', () => { delete D.space[k]; run(); });
    });
}

/* 陪伴模式 */
function openCompany() {
    push((pg, entry) => {
        pg.classList.add('pp-yellow');
        let who = null, act = '';
        pg.innerHTML = `<div class="pp-scroll pp-comp"><div class="pp-yhd pp-yhd-c"><div class="pp-wm">COMPANY<br>BE WITH ME</div>${MASCOT}<button type="button" class="pp-ib pp-back pp-yback">${I.back}</button><h2 class="pp-h-big">陪伴模式</h2></div>
<div class="pp-comp-rule">1.陪伴模式下,AI人物会陪你一起学习、运动等,还会不时给你鼓励<br>2.每陪伴10分钟将增加1点亲密度,每日上限为10点</div>
<div class="pp-comp-pick"><button type="button" class="pp-comp-sel"><span class="pp-comp-plus">${I.plus}</span><b>点击选择陪伴你的AI</b></button></div>
<div class="pp-comp-acts">${[['学习', I.book], ['工作', I.mouse], ['运动', I.shoe], ['专注', I.bulb]].map(([n, ic]) => `<button type="button" class="pp-comp-a" data-a="${n}">${ic}<span>${n}</span></button>`).join('')}</div></div>
<div class="pp-comp-foot"><button type="button" class="pp-bbtn pp-comp-go">开始</button></div>`;
        bindBack(pg);
        const sel = pg.querySelector('.pp-comp-sel');
        sel.addEventListener('click', () => actionSheet(allPeople().slice(0, 8).map(p => ({ label: p.name, fn: () => { who = p; sel.innerHTML = `${avatarHTML(p, 'pp-av96')}<b>${esc(p.name)}</b><span class="pp-sub">点击更换</span>`; } }))));
        pg.querySelectorAll('.pp-comp-a').forEach(b => b.addEventListener('click', () => { act = b.dataset.a; pg.querySelectorAll('.pp-comp-a').forEach(x => x.classList.toggle('pp-on', x === b)); }));
        pg.querySelector('.pp-comp-go').addEventListener('click', () => {
            if (!who) return toast('请先选择陪伴你的AI');
            if (!act) return toast('请选择陪伴的事项');
            openCompanyRun(who, act);
        });
    });
}
function openCompanyRun(p, act) {
    push((pg, entry) => {
        pg.classList.add('pp-chatpage');
        const t0 = Date.now();
        pg.innerHTML = `${header(esc(p.name) + ' · ' + act, { cls: 'pp-hd-chat' })}<div class="pp-comp-timer"><b>00:00</b><span>${esc(p.name)} 正在陪你${act}</span></div><div class="pp-chat-body"><div class="pp-chat-inner"></div></div><div class="pp-comp-foot"><button type="button" class="pp-bbtn pp-comp-more">让TA说句话</button></div>`;
        bindBack(pg);
        const tm = pg.querySelector('.pp-comp-timer b');
        const iv = setInterval(() => { if (!pg.isConnected) return clearInterval(iv); const s = Math.floor((Date.now() - t0) / 1000); tm.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 1000);
        entry.onPop = () => clearInterval(iv);
        const inner = pg.querySelector('.pp-chat-inner');
        const c = { name: p.name };
        const say = async () => {
            const tip = el(`<div class="pp-typing">对方正在输入…</div>`); inner.appendChild(tip);
            try { const r = await once('comp', () => genCompany(p, act)); if (r) inner.insertAdjacentHTML('beforeend', r.map(x => bubbleHTML({ ...x, tm: msgHM() }, c)).join('')); }
            catch (e) { toast(e.message); }
            tip.remove(); const b = pg.querySelector('.pp-chat-body'); b.scrollTop = b.scrollHeight;
        };
        say();
        pg.querySelector('.pp-comp-more').addEventListener('click', say);
    });
}

/* 福利屋 */
const PRIZES = [['AI增强包', '7天', 'b'], ['聊天卡', '50条', 'p'], ['金币', 'x2', 'y'], ['聊天卡', '200条', 'p'], ['会员卡', '1天', 'g'], ['聊天卡', '100条', 'p'], ['AI增强包', '1天', 'b'], ['金币', 'x10', 'y']];
const CHECK = [3, 3, 4, 4, 5, 6, 12];
function today() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function checkedToday() { return D && D.checkin && D.checkin.last === today(); }
function openWelfare() {
    push((pg) => {
        pg.classList.add('pp-welfare');
        const draw = () => {
            const ck = D.checkin || { days: 0, last: '' };
            pg.innerHTML = `${header('福利屋', { right: `<span class="pp-coin-pill">${coinSvg()}<b>${D.coins}</b><i class="pp-coin-add">${I.plus}</i></span>` })}<div class="pp-scroll pp-wf">
<section class="pp-wf-card"><div class="pp-wf-h"><div><b>转转乐</b><span>10金币转一次,可随机获得以下奖品</span></div><button type="button" class="pp-ypill pp-spin">转一次</button></div><div class="pp-prize">${PRIZES.map(([a, b, c], i) => `<div class="pp-pz pp-pz-${c}" data-i="${i}"><b>${a}</b><span>${b}</span></div>`).join('')}</div></section>
<section class="pp-wf-card"><div class="pp-wf-h"><div><b>七日打卡</b><span>${checkedToday() ? `已连续打卡${ck.days}天` : '今日还没有打卡哦～'}</span></div><button type="button" class="pp-ypill pp-check">${checkedToday() ? '已打卡' : '打卡'}</button></div><div class="pp-check-row">${CHECK.map((n, i) => `<div class="pp-ck ${i < ck.days % 7 || (checkedToday() && ck.days % 7 === 0 && ck.days > 0) ? 'pp-on' : ''}"><b>${n}</b><span>金币</span></div>`).join('')}</div></section>
<section class="pp-wf-card"><div class="pp-wf-h"><div><b>赚金币</b><span>做任务赚金币</span></div></div><div class="pp-task"><i class="pp-ad">AD</i><div><b>看广告赚金币</b><span>每次观看可获得6金币</span></div><button type="button" class="pp-ypill pp-ad-go">去完成</button></div></section></div>`;
            bindBack(pg);
            pg.querySelector('.pp-spin').addEventListener('click', spin);
            pg.querySelector('.pp-check').addEventListener('click', () => {
                if (checkedToday()) return toast('今天已经打过卡啦');
                const n = CHECK[(D.checkin.days || 0) % 7]; D.checkin.days = (D.checkin.days || 0) + 1; D.checkin.last = today(); D.coins += n; saveData(); toast(`打卡成功，获得${n}金币`, true); draw();
            });
            pg.querySelector('.pp-ad-go').addEventListener('click', async () => { toast('广告播放中…'); await sleep(1500); D.coins += 6; saveData(); toast('获得6金币', true); draw(); });
            pg.querySelector('.pp-coin-add').addEventListener('click', () => toast('去做任务赚金币吧'));
        };
        let spinning = false;
        const spin = async () => {
            if (spinning) return;
            if (D.coins < 10) return toast('金币不足');
            spinning = true; D.coins -= 10; saveData();
            const cells = [...pg.querySelectorAll('.pp-pz')];
            const order = [0, 1, 2, 3, 7, 6, 5, 4];
            const target = Math.floor(Math.random() * 8);
            const steps = 16 + order.indexOf(target);
            for (let s = 0; s <= steps; s++) { cells.forEach(c => c.classList.remove('pp-hit')); cells[order[s % 8]].classList.add('pp-hit'); await sleep(60 + s * 9); }
            const [a, b] = PRIZES[target];
            if (a === '金币') D.coins += b === 'x2' ? 2 : 10;
            saveData(); spinning = false;
            toast(`恭喜获得 ${a} ${b}`, true);
            setTimeout(draw, 900);
        };
        draw();
    });
}
function coinSvg() { return '<svg class="pp-coin" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#f7c14a"/><circle cx="10" cy="10" r="6.3" fill="#f9d77a" stroke="#e9a930" stroke-width="1"/><path d="M7 10.5h6M10 7.5v5" stroke="#e9a930" stroke-width="1.4" stroke-linecap="round"/></svg>'; }

/* 存档 */
function openArchive() {
    push((pg) => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('存档')}<div class="pp-scroll"><div class="pp-dgroup pp-dgroup-w">
<button type="button" class="pp-drow" data-k="exp"><i class="pp-dic pp-dic-s">${I.download}</i><span>导出这部手机</span></button>
<button type="button" class="pp-drow" data-k="imp"><i class="pp-dic pp-dic-s">${I.upload}</i><span>导入存档</span></button>
<button type="button" class="pp-drow pp-red" data-k="clr"><i class="pp-dic pp-dic-s">${I.trash}</i><span>清空这部手机的内容</span></button></div><p class="pp-note">存档保存在本机浏览器里，每个角色一部手机，互不影响。</p><input type="file" accept="application/json,.json" hidden></div>`;
        bindBack(pg);
        const fi = pg.querySelector('input[type=file]');
        pg.querySelector('[data-k=exp]').addEventListener('click', () => {
            const blob = new Blob([JSON.stringify({ app: 'st-pickphone', v: VERSION, key: DKEY, data: D }, null, 1)], { type: 'application/json' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `捡手机-${(curChar() || {}).name || 'TA'}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        });
        pg.querySelector('[data-k=imp]').addEventListener('click', () => fi.click());
        fi.addEventListener('change', async () => {
            try { const j = JSON.parse(await fi.files[0].text()); if (!j || !j.data) throw new Error(); D = Object.assign(blankData(curChar()), j.data); saveData(); toast('导入成功', true); refreshTab(); }
            catch (e) { toast('不是有效的存档文件'); }
            fi.value = '';
        });
        pg.querySelector('[data-k=clr]').addEventListener('click', async () => {
            const ok = await dialog({ title: '清空手机', text: '会删除这部手机里生成的所有内容，确定吗？', ok: '清空' }); if (!ok) return;
            D = blankData(curChar()); saveData(); pop(); toast('已清空'); refreshTab();
        });
    });
}

/* ===== 52_notify.js ===== */
/* ---------------- 1.4.0 通知栏下拉 / 黑名单 / 消息免打扰 / 特别关心 ---------------- */
// 都存在当前手机（账号）的数据里：D.block / D.dnd / D.care = { 联系人id: 设置的时间 }
function flagMap(k) { if (!D[k] || typeof D[k] !== 'object') D[k] = {}; return D[k]; }
function isBlocked(c) { return !!(c && D && !c.group && (D.block || {})[c.id]); }
function isMuted(c) { return !!(c && D && (D.dnd || {})[c.id]); }
function isCare(c) { return !!(c && D && !c.group && (D.care || {})[c.id]); }
function setFlag(k, c, on) { if (!c || !c.id) return; const o = flagMap(k); if (on) o[c.id] = Date.now(); else delete o[c.id]; saveData(); }
// 聊天列表名字后面的小标记
function chatMarks(c) {
    let h = '';
    if (isCare(c)) h += '<i class="pp-mk pp-mk-care" title="特别关心">★</i>';
    if (typeof bdayToday === 'function' && !c.group && bdayToday(c.id)) h += '<i class="pp-mk pp-mk-bd" title="今天生日">🎂</i>';
    if (isBlocked(c)) h += '<i class="pp-mk pp-mk-blk" title="已加入黑名单">已屏蔽</i>';
    if (isMuted(c)) h += `<i class="pp-mk pp-mk-dnd" title="消息免打扰">${BELL_OFF}</i>`;
    return h;
}
const BELL_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16.5h12l-1.6-2.2V10a4.4 4.4 0 0 0-8.8 0v4.3z"/><path d="M10.3 19a1.9 1.9 0 0 0 3.4 0"/><path d="M4 4l16 16"/></svg>';
const BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16.5h12l-1.6-2.2V10a4.4 4.4 0 0 0-8.8 0v4.3z"/><path d="M10.3 19a1.9 1.9 0 0 0 3.4 0"/></svg>';

/* 通知记录（下拉通知栏里显示） */
function notifsOf() { if (!Array.isArray(D.notifs)) D.notifs = []; return D.notifs; }
// 现在是不是正看着这个聊天（看着就不弹横幅）
function viewingChat(id) {
    if (!root || root.classList.contains('pp-hidden') || !stack.length) return false;
    const top = stack[stack.length - 1]; return !!(top && top.el._chatId === id) && !root.querySelector('.pp-shade.pp-in');
}
// o: { cid, kind: 'msg' | 'call' | 'bday', title, text, care, mute, avp }
function ppNotify(o) {
    if (!D) return null;
    let n = { id: uid(), cid: o.cid || '', kind: o.kind || 'msg', title: String(o.title || ''), text: clip(String(o.text || ''), 80), n: o.n || 1, at: Date.now(), tm: nowHM(), care: !!o.care, mute: !!o.mute };
    const L = notifsOf();
    // 1.4.4 设置里开了「合并显示」：同一个人连着发的并到最上面那条里
    const top = L[0];
    if (o.merge && top && top.kind === 'msg' && n.kind === 'msg' && top.cid && top.cid === n.cid) { top.n = (top.n || 1) + n.n; top.text = n.text; top.tm = n.tm; top.at = n.at; top.mute = n.mute; top.care = n.care; n = top; }
    else { L.unshift(n); if (L.length > 60) L.length = 60; }
    if (!n.mute) D.notifNew = true;
    saveData(); shadeDot();
    if (!n.mute && !(n.cid && viewingChat(n.cid)) && o.banner !== false) headsUp(n, o.sound !== false);
    return n;
}
// 收到一批消息：拉黑的不记、免打扰的只记不响、特别关心单独提示
function notifyMsgs(c, log) {
    if (!c || !log || !log.length || isBlocked(c)) return;
    const tx = l => (c.group ? dnName(l.from) + '：' : '') + previewOf(l);
    const base = { cid: c.id, kind: 'msg', title: dn(c), care: isCare(c), mute: isMuted(c) };
    if (S().notifGroup) { const l = log[log.length - 1]; ppNotify({ ...base, text: tx(l), n: log.length, merge: true, sound: !viewingChat(c.id) }); return; }
    // 默认：每条消息单独一条通知，横幅一条一条弹
    const ms = log.filter(l => l && l.t !== 'time' && l.t !== 'sys');
    (ms.length ? ms : [log[log.length - 1]]).forEach((l, i) => {
        const go = () => { if (D) ppNotify({ ...base, text: tx(l), n: 1, sound: i === 0 && !viewingChat(c.id) }); };
        if (i === 0) go(); else setTimeout(go, i * 1300);
    });
}
function notifAv(n) {
    if (n.kind === 'bday') return '<span class="pp-av pp-av38 pp-av-txt pp-sh-ic">🎂</span>';
    const c = n.cid ? findChat(n.cid) || personById(n.cid) : null;
    return avatarHTML(c || { name: n.title }, 'pp-av38');
}
function notifTag(n) { return (n.care ? '<em class="pp-sh-care">★ 特别关心</em>' : '') + (n.mute ? `<em class="pp-sh-dnd">${BELL_OFF}</em>` : ''); }
// 顶部横幅（像手机系统的消息通知）；1.4.2 按 hsFor 选样式（人物单独设置 > 全局），hsKey 指定时用它（设置页预览）
function notifChat(n) { return n && n.cid ? findChat(n.cid) || personById(n.cid) : null; }
function headsUp(n, sound, hsKey) {
    if (!root || root.classList.contains('pp-hidden')) return;
    const scr = root.querySelector('.pp-screen'); if (!scr) return;
    const old = scr.querySelector('.pp-hu'); if (old) old.remove();
    const c = notifChat(n);
    const k = hsKey || hsFor(c);
    const b = el(huHTML(n, k, true));
    scr.appendChild(b);
    requestAnimationFrame(() => b.classList.add('pp-in'));
    const gone = () => { b.classList.remove('pp-in'); setTimeout(() => b.remove(), 260); };
    const t = setTimeout(gone, n.care ? 5200 : 3600);
    b.addEventListener('click', () => { clearTimeout(t); gone(); if (!n.demo) openNotif(n); });
    if (sound) { ppSnd('recv', c); if (n.care) { try { navigator.vibrate && navigator.vibrate([60, 60, 60]); } catch (e) { /* ignore */ } } }
}
function openNotif(n) {
    if (n.kind === 'bday') return openBirthdays();
    if (n.kind === 'mo') { D.moNew = false; saveData(); return openMoments(); }
    const c = n.cid && findChat(n.cid); if (!c) return;
    if (viewingChat(c.id)) return;
    if (D.contacts && !c.group && !(c.log && c.log.length)) return openPerson(c.id);
    openChat(c);
}

/* 下拉通知栏 */
// 1.4.3 像真手机一样：手指从屏幕顶部往下拉，面板跟着手指走；松手时拉过一定距离（或往下甩）就展开，不够就弹回去；
// 展开后在面板上往上滑，面板跟着手指收回，松手时决定收起还是弹回。触屏用 touch 事件（安卓 WebView 都支持），鼠标用 pointer 事件。
function shadeDot() { if (!root) return; const p = root.querySelector('.pp-shade-pull'); if (p) p.classList.toggle('pp-on', !!(D && D.notifNew)); }
const SH_TOP = 24;           // 1.4.4：只有从屏幕最上沿 24px（状态栏）内按下才算下拉
const SH_TH = 18;            // 竖直往下拉超过这么多像素、且明显是竖直方向，才开始拉出通知栏
let shDrag = null;           // 正在拖动：{ sh, p, h, y0, last, t, v, mode: 'open' | 'close', moved }
// 1.5.1 设置 → 聊天 →「通知栏」隐藏时：完全不能打开（无下拉、无点击、无顶部小横条）
// 1.5.5 手机上酒馆设置是延迟保存的，关掉网页可能没存上 → 再打开通知栏又能拉：同时立刻写一份到 localStorage，两处任一为关就算关
const SHADE_LS = 'pp:shadeOff';
function shadeOff() { let a = false, b = false; try { a = S().shadeOff === true; } catch (e) { /* ignore */ } try { b = localStorage.getItem(SHADE_LS) === '1'; } catch (e) { /* ignore */ } if (b && !a) { try { S().shadeOff = true; } catch (e) { /* ignore */ } } return a || b; }
function setShadeOff(off) {
    try { S().shadeOff = !!off; saveSettings(); } catch (e) { /* ignore */ }
    try { if (off) localStorage.setItem(SHADE_LS, '1'); else localStorage.removeItem(SHADE_LS); } catch (e) { /* ignore */ }
    shadeApply();
}
function shadeApply() {
    if (!root) return; const off = shadeOff();
    root.classList.toggle('pp-noshade', off);
    const pull = root.querySelector('.pp-shade-pull'); if (pull) pull.style.display = off ? 'none' : '';
    if (off) { root.querySelectorAll('.pp-shade').forEach(sh => sh.remove()); shDrag = null; }
}
function shadeEl() { return root && root.querySelector('.pp-shade'); }
function shadeH(p) { return Math.max(120, p.getBoundingClientRect().height || p.offsetHeight || 300); }
// 按 0-1 的进度摆放面板和背后的暗层（拖动时不要动画）
function shadeSet(sh, p, h, prog) {
    prog = clamp(prog, 0, 1);
    p.style.transition = 'none'; sh.style.transition = 'none';
    p.style.transform = `translateY(${Math.round((prog - 1) * h - (prog < 1 ? 8 * (1 - prog) : 0))}px)`;
    sh.style.background = `rgba(0, 0, 0, ${(0.35 * prog).toFixed(3)})`;
    sh.dataset.prog = prog.toFixed(2);
}
// 松手：带动画走到展开 / 收起
function shadeSettle(sh, p, open) {
    p.style.transition = ''; sh.style.transition = '';
    void p.offsetHeight;   // 先让动画属性生效，再改位置，才会有过渡
    p.style.transform = ''; sh.style.background = '';
    delete sh.dataset.prog;
    if (open) { sh.classList.add('pp-in'); return; }
    sh.classList.remove('pp-in');
    setTimeout(() => { if (!sh.classList.contains('pp-in')) sh.remove(); }, 300);
}
function shadeBegin(y, mode) {
    let sh = shadeEl();
    if (mode === 'open' && shadeOff()) return false;
    if (mode === 'open') { if (sh) return false; sh = openShade({ drag: true }); if (!sh) return false; }
    else if (!sh || !sh.classList.contains('pp-in')) return false;
    const p = sh.querySelector('.pp-sh-p');
    shDrag = { sh, p, h: shadeH(p), y0: y, last: y, t: Date.now(), v: 0, mode, moved: false, pts: [[y, Date.now()]] };
    if (mode === 'open') shadeSet(sh, p, shDrag.h, 0);
    return true;
}
function shadeMove(y) {
    const d = shDrag; if (!d) return;
    const now = Date.now();
    d.pts.push([y, now]); while (d.pts.length > 2 && now - d.pts[0][1] > 100) d.pts.shift();   // 最近 0.1 秒的手指轨迹，用来算松手时的速度
    d.last = y; d.t = now;
    const dy = y - d.y0;
    if (Math.abs(dy) > 4) d.moved = true;
    d.cur = y;
    if (d.mode === 'open') shadeSet(d.sh, d.p, d.h, dy / d.h);
    else shadeSet(d.sh, d.p, d.h, 1 + Math.min(0, dy) / d.h);
}
function shadeEnd() {
    const d = shDrag; shDrag = null; if (!d) return false;
    const a = d.pts[0], b = d.pts[d.pts.length - 1];
    d.v = a && b && b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0;   // 像素/毫秒，往下为正
    if (Date.now() - d.t > 120) d.v = 0;   // 停住一会儿再松手：不算甩
    const dy = (d.cur == null ? d.last : d.cur) - d.y0;
    if (d.mode === 'open') {
        const open = d.v > 0.45 || (d.v > -0.3 && dy > Math.min(90, d.h * 0.3));
        shadeSettle(d.sh, d.p, open);
        if (open) shadeOpened();
    } else {
        if (!d.moved) { shadeSettle(d.sh, d.p, true); return false; }
        const close = d.v < -0.45 || (d.v < 0.3 && -dy > Math.min(80, d.h * 0.25));
        shadeSettle(d.sh, d.p, !close);
    }
    return d.moved;
}
function mountShade() {
    if (!root || root.querySelector('.pp-shade-pull')) return;
    const scr = root.querySelector('.pp-screen');
    const pull = el('<div class="pp-shade-pull" role="button" aria-label="下拉查看通知"><i></i></div>');
    scr.appendChild(pull);
    const mini = () => root.classList.contains('pp-mini');
    let lastTouch = 0, swallow = false;
    // 触摸：从顶部（或下拉把手）按下，手指往下走面板就跟着出来
    let ty = null, tx = 0, armed = false;
    scr.addEventListener('touchstart', e => {
        lastTouch = Date.now(); armed = false; ty = null;
        if (e.touches.length !== 1 || mini() || shadeEl() || shadeOff()) return;
        const t = e.touches[0]; const r = scr.getBoundingClientRect();
        if (e.target.closest && e.target.closest('input, textarea, .pp-hu')) return;
        if (t.clientY - r.top < SH_TOP || (pull.contains(e.target) && t.clientY - r.top < SH_TOP + 16)) { ty = t.clientY; tx = t.clientX; }
    }, { passive: true });
    scr.addEventListener('touchmove', e => {
        lastTouch = Date.now();
        const t = e.touches[0]; if (!t) return;
        if (shDrag && shDrag.mode === 'open') { if (e.cancelable) e.preventDefault(); shadeMove(t.clientY); return; }
        if (ty == null || armed) return;
        const dy = t.clientY - ty, dx = Math.abs(t.clientX - tx);
        if (dx > 12 && dx > dy) { ty = null; return; }   // 横着划：不是下拉
        if (dy > SH_TH && dy > dx * 2) { armed = true; if (shadeBegin(ty, 'open')) { if (e.cancelable) e.preventDefault(); shadeMove(t.clientY); } }
        else if (dy < -8) ty = null;   // 往上划：不是下拉
    }, { passive: false });
    const tEnd = () => { lastTouch = Date.now(); ty = null; if (shDrag && shDrag.mode === 'open') { swallow = shadeEnd(); setTimeout(() => { swallow = false; }, 400); } };
    scr.addEventListener('touchend', tEnd, { passive: true });
    scr.addEventListener('touchcancel', tEnd, { passive: true });
    // 鼠标（电脑上）：按住下拉把手往下拖
    let my = null;
    pull.addEventListener('pointerdown', e => { if (shadeOff() || e.pointerType === 'touch' || Date.now() - lastTouch < 800 || mini() || shadeEl()) return; my = e.clientY; try { pull.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } });
    pull.addEventListener('pointermove', e => { if (my == null || shadeOff()) return; if (!shDrag) { if (e.clientY - my > 4) shadeBegin(my, 'open'); else return; } shadeMove(e.clientY); });
    const pEnd = () => { if (my == null) return; my = null; if (shDrag && shDrag.mode === 'open') { swallow = shadeEnd(); setTimeout(() => { swallow = false; }, 400); } };
    pull.addEventListener('pointerup', pEnd); pull.addEventListener('pointercancel', pEnd);
    // 轻点把手：直接展开
    pull.addEventListener('click', () => { if (shadeOff()) return; if (swallow || shadeEl()) { swallow = false; return; } openShade(); });
    shadeDot(); shadeApply();
}
// 展开以后：小红点清掉
function shadeOpened() { if (!D) return; D.notifNew = false; saveData(); shadeDot(); }
function openShade(opt) {
    opt = opt || {};
    if (!root || !D || shadeOff()) return null;
    const scr = root.querySelector('.pp-screen'); if (scr.querySelector('.pp-shade')) return null;
    const d = zParts();
    const sh = el(`<div class="pp-shade"><div class="pp-sh-p"><div class="pp-sh-top"><b class="pp-sh-clock">${nowHM()}</b><span>${d.mo}月${d.d}日 星期${'日一二三四五六'[d.wd] || ''}</span></div><div class="pp-sh-hd"><span>通知</span><button type="button" class="pp-sh-clr">清除</button></div><div class="pp-sh-list"></div><button type="button" class="pp-sh-grip" aria-label="收起"><i></i></button></div></div>`);
    scr.appendChild(sh);
    const list = sh.querySelector('.pp-sh-list');
    const draw = () => {
        const L = notifsOf();
        list.innerHTML = L.length ? L.map((n, i) => `<button type="button" class="pp-sh-i ${n.care ? 'pp-sh-ci' : ''} ${n.mute ? 'pp-sh-mi' : ''}" data-i="${i}">${notifAv(n)}<div class="pp-sh-m"><div class="pp-sh-t"><b>${esc(n.title)}</b>${notifTag(n)}<time>${esc(n.tm || '')}</time></div><p>${esc(n.n > 1 ? `[${n.n}条] ` + n.text : n.text)}</p></div></button>`).join('') : `<div class="pp-sh-empty">${BELL}<span>没有新通知</span></div>`;
    };
    draw();
    const p = sh.querySelector('.pp-sh-p');
    const shut = () => { if (shDrag) return; shadeSettle(sh, p, false); };
    let swallow = false;
    sh.addEventListener('click', e => {
        if (swallow) { swallow = false; return; }
        if (e.target === sh || e.target.closest('.pp-sh-grip')) return shut();
        if (e.target.closest('.pp-sh-clr')) { D.notifs = []; saveData(); draw(); toast('通知已清除'); return; }
        const b = e.target.closest('.pp-sh-i'); if (!b) return;
        const n = notifsOf()[+b.dataset.i]; shut(); if (n) setTimeout(() => openNotif(n), 200);
    });
    // 面板上往上滑：面板跟着手指收回去（列表能往下滚时先滚列表，滚到底再收）
    let sy = null, armed = false, lastTouch = 0;
    const canClose = tg => { if (!list.contains(tg)) return true; return list.scrollHeight - list.clientHeight - list.scrollTop <= 1; };
    sh.addEventListener('touchstart', e => { lastTouch = Date.now(); armed = false; sy = e.touches.length === 1 && sh.classList.contains('pp-in') && canClose(e.target) ? e.touches[0].clientY : null; }, { passive: true });
    sh.addEventListener('touchmove', e => {
        lastTouch = Date.now(); const t = e.touches[0]; if (!t) return;
        if (shDrag && shDrag.mode === 'close') { if (e.cancelable) e.preventDefault(); shadeMove(t.clientY); return; }
        if (sy == null || armed) return;
        if (sy - t.clientY > 6) { armed = true; if (shadeBegin(sy, 'close')) { if (e.cancelable) e.preventDefault(); shadeMove(t.clientY); } }
        else if (t.clientY - sy > 10) sy = null;
    }, { passive: false });
    const tEnd = () => { lastTouch = Date.now(); sy = null; if (shDrag && shDrag.mode === 'close') { swallow = shadeEnd(); setTimeout(() => { swallow = false; }, 400); } };
    sh.addEventListener('touchend', tEnd, { passive: true });
    sh.addEventListener('touchcancel', tEnd, { passive: true });
    // 鼠标：按住面板往上拖
    let my = null;
    p.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || Date.now() - lastTouch < 800 || !canClose(e.target) || !sh.classList.contains('pp-in')) return; my = e.clientY; });
    p.addEventListener('pointermove', e => { if (my == null) return; if (!shDrag) { if (my - e.clientY > 6) { shadeBegin(my, 'close'); try { p.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } } else return; } shadeMove(e.clientY); });
    const pEnd = () => { if (my == null) return; my = null; if (shDrag && shDrag.mode === 'close') { swallow = shadeEnd(); setTimeout(() => { swallow = false; }, 400); } };
    p.addEventListener('pointerup', pEnd); p.addEventListener('pointercancel', pEnd);
    if (!opt.drag) { requestAnimationFrame(() => sh.classList.add('pp-in')); shadeOpened(); }
    return sh;
}

/* ===== 53_social.js ===== */
/* ---------------- 1.4.0 朋友圈可见范围 / 群公告 ---------------- */
const VIS = [['all', '公开', '所有朋友可见'], ['self', '仅自己可见', '只有你自己能看到'], ['some', '部分可见', '选中的朋友可见'], ['hide', '不给谁看', '选中的朋友不可见']];
const LOCK_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';
function visNorm(v) { v = v && typeof v === 'object' ? v : {}; return { m: VIS.some(x => x[0] === v.m) ? v.m : 'all', names: Array.isArray(v.names) ? v.names.filter(Boolean) : [] }; }
function visText(v) { v = visNorm(v); const n = (VIS.find(x => x[0] === v.m) || VIS[0])[1]; return (v.m === 'some' || v.m === 'hide') && v.names.length ? `${n}（${v.names.map(dnName).join('、')}）` : n; }
// 能看到这条动态的联系人（真名）
function visNames(post) {
    const all = (D.contacts || []).map(c => c.name);
    const v = visNorm(post && post.vis);
    if (v.m === 'self') return [];
    if (v.m === 'some') return all.filter(n => v.names.includes(n));
    if (v.m === 'hide') return all.filter(n => !v.names.includes(n));
    return all;
}
function visTag(m) { const v = visNorm(m.vis); if (v.m === 'all') return ''; return `<span class="pp-mo-vis" title="${esc(visText(v))}">${LOCK_IC}${esc((VIS.find(x => x[0] === v.m) || VIS[0])[1])}</span>`; }
// 选可见范围：公开 / 仅自己可见 / 部分可见 / 不给谁看（后两项可以勾选联系人）
function openVisPick(cur, done) {
    let v = visNorm(cur); v = { m: v.m, names: v.names.slice() };
    push((pg, entry) => {
        pg.classList.add('pp-gray', 'pp-vispg');
        const people = (D.contacts || []);
        const draw = () => {
            pg.innerHTML = `${header('谁可以看', { right: '<button type="button" class="pp-hd-txt pp-vis-ok">完成</button>' })}<div class="pp-scroll pp-vis">${VIS.map(([k, n, sub]) => `<div class="pp-vis-g"><button type="button" class="pp-vis-r ${v.m === k ? 'pp-on' : ''}" data-m="${k}"><i class="pp-vis-dot"></i><span><b>${n}</b><small>${sub}</small></span></button>${(k === 'some' || k === 'hide') && v.m === k ? `<div class="pp-vis-list">${people.length ? people.map(p => `<label class="pp-vis-p"><input type="checkbox" data-n="${esc(p.name)}" ${v.names.includes(p.name) ? 'checked' : ''}><i></i>${avatarHTML(p, 'pp-av28')}<span>${esc(dn(p))}</span></label>`).join('') : '<p class="pp-wi-empty">还没有联系人</p>'}</div>` : ''}</div>`).join('')}</div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-vis-r').forEach(b => b.addEventListener('click', () => { if (v.m !== b.dataset.m) { v.m = b.dataset.m; v.names = []; } draw(); }));
            pg.querySelectorAll('.pp-vis-p input').forEach(i => i.addEventListener('change', () => { const n = i.dataset.n; v.names = v.names.filter(x => x !== n); if (i.checked) v.names.push(n); }));
            pg.querySelector('.pp-vis-ok').addEventListener('click', () => {
                if ((v.m === 'some' || v.m === 'hide') && !v.names.length) return toast(v.m === 'some' ? '请选择可以看的朋友' : '请选择不给谁看');
                pop(); done({ m: v.m, names: v.m === 'some' || v.m === 'hide' ? v.names.slice() : [] });
            });
        };
        draw();
        void entry;
    });
}

/* ---------------- 群公告 ---------------- */
const MEGA_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4h3l6 4V6L7 10z"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5M19 7a7 7 0 0 1 0 10"/></svg>';
function gNotice(g) { const n = g && g.notice; return n && n.text ? n : null; }
function gNoticeNote(g) { const n = gNotice(g); return n ? `群公告（大家都看得到，聊天要符合公告）：${clip(n.text, 300)}` : ''; }
function noticeCardHTML(x) { return `<div class="pp-gnc"><div class="pp-gnc-h"><i class="pp-gnc-ic">${MEGA_IC}</i><b>群公告</b><small>${esc(x.by || '')}</small></div><p>${esc(x.text || '')}</p></div>`; }
async function editNotice(g, after) {
    gInit(g);
    const cur = gNotice(g);
    const can = gRole(g, GME) !== 'member';
    if (!can) {
        if (!cur) return toast('还没有群公告，只有群主和管理员可以发布');
        return showNotice(g);
    }
    const r = await dialog({ title: '群公告', text: '发布后群成员进群时都会看到', fields: [{ k: 'v', type: 'textarea', ph: '填写群公告（留空 = 删除公告）', val: cur ? cur.text : '' }], ok: '发布' });
    if (!r) return;
    const v = String(r.v || '').trim();
    if (!v) { if (cur) { delete g.notice; delete g.noticeSeen; (g.log = g.log || []).push({ t: 'sys', text: '你删除了群公告' }); saveData(); toast('已删除群公告'); } if (after) after(); return; }
    if (cur && cur.text === v) { if (after) after(); return; }
    g.notice = { text: v, by: ownerName(), at: Date.now() };
    (g.log = g.log || []).push({ t: 'sys', k: 'notice', text: v, by: ownerName(), tm: phoneStamp(g) });
    delete g.rr; g.last = '[群公告] ' + clip(v, 30); g.time = nowHM();
    saveData(); toast('群公告已发布'); refreshTab(); if (after) after();
}
// 进群时弹出（每条公告只弹一次）；也可以从菜单随时看
function showNotice(g, auto) {
    const n = gNotice(g); if (!n) { if (!auto) toast('还没有群公告'); return false; }
    if (auto && g.noticeSeen === n.at) return false;
    g.noticeSeen = n.at; saveData();
    const d = new Date(n.at);
    dialog({ title: '群公告', html: true, text: `<div class="pp-gn-dlg"><div class="pp-gn-by">${esc(n.by || '')} · ${d.getMonth() + 1}月${d.getDate()}日 ${z2(d.getHours())}:${z2(d.getMinutes())}</div><div class="pp-gn-tx">${esc(n.text)}</div></div>`, ok: '我知道了', cancel: false });
    return true;
}

/* ===== 54_bond.js ===== */
/* ---------------- 1.4.0 动态壁纸 / 亲密度解锁背景 / 记忆时间线 / 共同相册 / 生日提醒 ---------------- */
// 动态壁纸：值写成 'dyn:键'，聊天页挂 pp-dyn-键（纯 CSS 动画，系统开了“减少动态效果”时停住）
const DYN = [['aurora', '流光'], ['stars', '星空'], ['snow', '飘雪'], ['sakura', '樱花'], ['bubble', '泡泡']];
function dynKey(v) { const m = String(v || '').match(/^dyn:([a-z]+)$/); return m && DYN.some(x => x[0] === m[1]) ? m[1] : ''; }
function dynName(v) { const k = dynKey(v); return k ? (DYN.find(x => x[0] === k) || [])[1] : ''; }
// 和某个人的专属背景（亲密度解锁）：[键, 名字, 背景, 需要的亲密度]
const IBG = [
    ['mist', '雾蓝', 'linear-gradient(#dfe8f1,#c9d7e6)', 0],
    ['cream', '奶油', 'linear-gradient(#fff8e6,#fbecc8)', 0],
    ['peach', '蜜桃', 'linear-gradient(160deg,#ffe3e0,#ffc9cf 60%,#ffd9c9)', 10],
    ['mint', '薄荷', 'linear-gradient(160deg,#e3f7ee,#c6ecd9)', 30],
    ['lilac', '丁香', 'linear-gradient(160deg,#efe6fb,#d9cbf3)', 50],
    ['dusk', '黄昏', 'linear-gradient(#ffd7b0,#f6b5a6 55%,#b9a3d6)', 80],
    ['dyn:aurora', '流光', '', 100],
    ['dyn:bubble', '泡泡', '', 150],
    ['dyn:stars', '星空', '', 200],
    ['dyn:sakura', '樱花', '', 300],
    ['dyn:snow', '飘雪', '', 400],
];
function ibgVal(it) { return it[0].indexOf('dyn:') === 0 ? it[0] : it[2]; }
function bgOf(c) { const own = c && !c.group && (D.cbg || {})[c.id]; return own || D.chatBg || ''; }
// 给聊天页挂背景（专属背景 > 全局背景）
function applyChatBg(pg, c) {
    if (!pg) return;
    DYN.forEach(x => pg.classList.remove('pp-dyn-' + x[0])); pg.classList.remove('pp-dyn');
    const v = bgOf(c); const k = dynKey(v);
    if (k) { pg.style.removeProperty('--pp-chatbg'); pg.classList.add('pp-dyn', 'pp-dyn-' + k); }
    else if (v) pg.style.setProperty('--pp-chatbg', v);
    else pg.style.removeProperty('--pp-chatbg');
    // 1.4.3 设了背景：日间、夜间都显示（夜间只加一层暗色）；没设背景：夜间用纯深色底
    pg.classList.toggle('pp-hasbg', !!v);
}
function reBg(id) { stack.forEach(e => { if (e.el._chatId && (!id || e.el._chatId === id)) { const c = findChat(e.el._chatId); if (c) applyChatBg(e.el, c); } }); }
function bgThumb(v, extra) { const k = dynKey(v); return k ? `class="pp-bg-i pp-dyn pp-dyn-${k} ${extra || ''}"` : `class="pp-bg-i ${extra || ''}" style="background:${v}"`; }
function cbgName(p) { const v = (D.cbg || {})[p.id]; if (!v) return '跟随默认'; const it = IBG.find(x => ibgVal(x) === v); return it ? it[1] : '自定义'; }
function openIntimBg(p, after) {
    push((pg, entry) => {
        entry.onPop = () => { reBg(p.id); if (after) after(); };
        pg.classList.add('pp-white', 'pp-ibgpg');
        const draw = () => {
            const v = intimOf(p.id), cur = (D.cbg || {})[p.id] || '';
            pg.innerHTML = `${header('专属聊天背景')}<div class="pp-scroll"><p class="pp-skin-tip">只对和「${esc(dn(p))}」的聊天生效 · 当前亲密度 <b>${v}</b></p><div class="pp-bggrid pp-ibg-grid"><button type="button" class="pp-bg-i pp-ibg-def ${cur ? '' : 'pp-on'}" data-k=""><span>跟随默认</span></button>${IBG.map(it => {
                const lock = v < it[3], val = ibgVal(it);
                return `<button type="button" ${bgThumb(val, (cur === val ? 'pp-on ' : '') + (lock ? 'pp-ibg-lk' : ''))} data-k="${esc(it[0])}"><span class="pp-ibg-n">${lock ? '🔒 ' : ''}${esc(it[1])}${dynKey(val) ? '<em>动态</em>' : ''}</span>${lock ? `<small>亲密度${it[3]}解锁</small>` : ''}</button>`;
            }).join('')}</div></div>`;
            bindBack(pg);
        };
        draw();
        pg.addEventListener('click', e => {
            const b = e.target.closest('.pp-bg-i[data-k]'); if (!b) return;
            D.cbg = D.cbg || {};
            if (!b.dataset.k) { delete D.cbg[p.id]; saveData(); draw(); reBg(p.id); return toast('已恢复默认背景'); }
            const it = IBG.find(x => x[0] === b.dataset.k); if (!it) return;
            if (intimOf(p.id) < it[3]) return toast(`亲密度达到${it[3]}解锁「${it[1]}」`);
            D.cbg[p.id] = ibgVal(it); saveData(); draw(); reBg(p.id);
            toast(`已换成「${it[1]}」背景`);
        });
    });
}

/* ---------------- 记忆时间线 ---------------- */
const TL_IC = { met: '👋', intim: '💗', gift: '🎁', call: '📞', album: '📷', bday: '🎂', care: '★', event: '📌', note: '✏️', hb: '🧧', st: '🍺' };
const INTIM_MARKS = [10, 50, 100, 200, 300, 520, 1000];
function tlOf(id) { D.tl = D.tl || {}; if (!Array.isArray(D.tl[id])) D.tl[id] = []; return D.tl[id]; }
function tlDate(at) { const p = zParts(at ? new Date(at) : null); return `${p.y}-${z2(p.mo)}-${z2(p.d)} ${z2(p.h)}:${z2(p.m)}`; }
function tlAdd(id, kind, title, text, key) {
    if (!id || !D) return null;
    const a = tlOf(id); if (key && a.some(x => x.key === key)) return null;
    const it = { id: uid(), kind, title: clip(title, 40), text: clip(text || '', 200), at: Date.now(), date: tlDate() };
    if (key) it.key = key;
    a.push(it); if (a.length > 300) a.splice(0, a.length - 300);
    saveData(); return it;
}
function tlIntim(id, before, after) { INTIM_MARKS.forEach(m => { if (before < m && after >= m) tlAdd(id, 'intim', `亲密度达到 ${m}`, '你们的关系又近了一步', 'intim:' + m); }); }
// 时间线 = 自动记下的 + 手动添加的 + 「事件」里生成的共同经历
function tlAll(p) {
    const a = tlOf(p.id).slice();
    ((D.events || {})[p.id] || []).forEach((e, i) => a.push({ id: 'ev' + i, kind: 'event', title: e.title || '共同经历', text: e.text || '', date: e.time || '', at: 0, ev: true }));
    return a.sort((x, y) => (y.at || 0) - (x.at || 0));
}
function tlPrompt(p) { const a = tlOf(p.id).filter(x => x.kind !== 'intim').slice(-8); return a.length ? '记忆时间线里的关键时刻：\n' + a.map(x => `· ${x.date} ${x.title}${x.text ? '：' + x.text : ''}`).join('\n') : ''; }
function openTimeline(p) {
    push(pg => {
        pg.classList.add('pp-gray', 'pp-tlpg');
        const draw = () => {
            const a = tlAll(p);
            pg.innerHTML = `${header('记忆时间线', { right: `<button type="button" class="pp-ib pp-tl-add" aria-label="添加">${I.plus}</button>` })}<div class="pp-scroll"><p class="pp-skin-tip">你和「${esc(dn(p))}」之间的重要时刻，自动记录，也可以手动添加</p>${a.length ? `<div class="pp-mtl">${a.map(x => `<div class="pp-mtl-i" data-id="${esc(x.id)}" role="button"><i class="pp-mtl-dot">${TL_IC[x.kind] || '•'}</i><div class="pp-mtl-c"><small>${esc(x.date || '')}${x.ev ? ' · 共同经历' : ''}</small><b>${esc(x.title)}</b>${x.text ? `<p>${esc(x.text)}</p>` : ''}</div></div>`).join('')}</div>` : `<div class="pp-wempty">${EMPTY_IC}<b>还没有记忆</b><span>和 TA 多聊聊天、送礼物、打电话，这里会慢慢记下你们的重要时刻</span></div>`}</div>`;
            bindBack(pg);
            pg.querySelector('.pp-tl-add').addEventListener('click', async () => {
                const r = await dialog({ title: '添加一个时刻', fields: [{ k: 't', ph: '标题，如：第一次一起看海' }, { k: 'x', type: 'textarea', ph: '发生了什么（选填）' }], ok: '添加' });
                if (!r || !r.t) return; tlAdd(p.id, 'note', r.t, r.x); draw(); toast('已添加到时间线');
            });
            pg.querySelectorAll('.pp-mtl-i').forEach(b => b.addEventListener('click', () => {
                const it = tlOf(p.id).find(x => x.id === b.dataset.id); if (!it) return;
                actionSheet([{ label: '删除这条记忆', danger: true, fn: () => { const a = tlOf(p.id); const i = a.indexOf(it); if (i >= 0) a.splice(i, 1); saveData(); draw(); toast('已删除'); } }]);
            }));
        };
        draw();
    });
}

/* ---------------- 共同相册 ---------------- */
function albumOf(id) { D.album = D.album || {}; if (!Array.isArray(D.album[id])) D.album[id] = []; return D.album[id]; }
// 聊天里你们互发的照片自动收进相册
function albumSync(p) {
    const a = albumOf(p.id); const c = chatOf(p); let n = 0;
    ((c && c.log) || []).forEach(x => {
        if (!x || x.t !== 'msg' || x.k !== 'img') return;
        if (!x.id) x.id = uid();
        if (a.some(y => y.mid === x.id) || (D.albumDel || {})[x.id]) return;
        a.push({ id: uid(), mid: x.id, src: '', cap: x.text || '照片', by: x.me ? 'me' : 'ta', at: Date.now(), date: x.tm || '', from: 'chat' }); n++;
    });
    if (n) saveData();
    return a;
}
function albumPrompt(p) { const a = ((D.album || {})[p.id] || []).filter(x => x.cap).slice(-6); return a.length ? `你们的共同相册里有这些照片：${a.map(x => x.cap).join('、')}` : ''; }
function photoHTML(x, cls) { return x.src ? `<span class="${cls} pp-ph-img"><img src="${esc(x.src)}" alt=""></span>` : `<span class="${cls} pp-ph-txt">${I.photo}<em>${esc(clip(x.cap || '照片', 18))}</em></span>`; }
function openAlbum(p) {
    push(pg => {
        pg.classList.add('pp-white', 'pp-albpg');
        const who = x => x.by === 'me' ? ownerName() : dn(p);
        const draw = () => {
            const a = albumSync(p).slice().reverse();
            pg.innerHTML = `${header('共同相册', { right: `<button type="button" class="pp-ib pp-alb-add" aria-label="添加照片">${I.plus}</button>` })}<div class="pp-scroll"><div class="pp-alb-hd">${avatarHTML({ owner: true, name: ownerName() }, 'pp-av38')}<i>${I.heartF}</i>${avatarHTML(isOwnerP(p) ? { isUser: true, name: userName() } : p, 'pp-av38')}<span>和「${esc(dn(p))}」的共同相册 · ${a.length} 张</span></div>${a.length ? `<div class="pp-alb-grid">${a.map(x => `<button type="button" class="pp-alb-i" data-id="${esc(x.id)}">${photoHTML(x, 'pp-alb-ph')}</button>`).join('')}</div>` : `<div class="pp-wempty">${EMPTY_IC}<b>相册还是空的</b><span>聊天里互发的照片会自动收进来，也可以点右上角 + 上传</span></div>`}<input type="file" accept="image/*" class="pp-alb-file" hidden></div>`;
            bindBack(pg);
            const fi = pg.querySelector('.pp-alb-file');
            const add = (src, cap) => { albumOf(p.id).push({ id: uid(), src: src || '', cap: cap || '照片', by: 'me', at: Date.now(), date: tlDate(), from: 'up' }); tlAdd(p.id, 'album', '在共同相册里放了一张照片', cap || ''); saveData(); draw(); toast('已放进共同相册'); };
            fi.addEventListener('change', () => { const f = fi.files && fi.files[0]; if (!f) return; readImg(f, 900).then(async d => { const r = await dialog({ title: '照片说明', fields: [{ k: 'v', ph: '写点什么（选填）' }], ok: '保存' }); add(d, (r && r.v) || ''); }).catch(() => toast('图片读取失败')); });
            pg.querySelector('.pp-alb-add').addEventListener('click', () => actionSheet([
                { label: '从手机相册上传', fn: () => fi.click() },
                { label: '描述一张照片', fn: async () => { const r = await dialog({ title: '描述一张照片', fields: [{ k: 'v', ph: '照片里拍的是什么' }], ok: '放进相册' }); if (r && r.v) add('', r.v); } },
            ]));
            pg.querySelectorAll('.pp-alb-i').forEach(b => b.addEventListener('click', () => {
                const x = albumOf(p.id).find(y => y.id === b.dataset.id); if (!x) return;
                const l = layer();
                const ov = el(`<div class="pp-ov pp-ov-c pp-alb-view"><div class="pp-alb-v">${photoHTML(x, 'pp-alb-big')}<p>${esc(x.cap || '')}</p><small>${esc(who(x))}${x.from === 'chat' ? ' · 来自聊天' : ''}${x.date ? ' · ' + esc(x.date) : ''}</small><div class="pp-dlg-b"><button type="button" class="pp-dlg-no pp-alb-del">删除</button><button type="button" class="pp-dlg-ok">关闭</button></div></div></div>`);
                l.innerHTML = ''; l.appendChild(ov);
                ov.addEventListener('click', e => {
                    if (e.target.closest('.pp-alb-del')) { const a = albumOf(p.id); const i = a.indexOf(x); if (i >= 0) { if (x.mid) { (D.albumDel = D.albumDel || {})[x.mid] = 1; } a.splice(i, 1); saveData(); } closeLayer(); draw(); toast('已从相册删除'); return; }
                    if (e.target === ov || e.target.closest('.pp-dlg-ok')) closeLayer();
                });
                requestAnimationFrame(() => ov.classList.add('pp-in'));
            }));
        };
        draw();
    });
}

/* ---------------- 生日提醒 ---------------- */
function bdayOf(id) { const v = ((D && D.bday) || {})[id]; return /^\d{2}-\d{2}$/.test(v || '') ? v : ''; }
function bdayParse(s) {
    const m = String(s || '').trim().match(/^(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?$/); if (!m) return '';
    const mo = +m[1], d = +m[2]; if (mo < 1 || mo > 12 || d < 1 || d > [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1]) return '';
    return z2(mo) + '-' + z2(d);
}
// 距离下一次生日还有几天（0 = 今天）；按「所在地区」的现实日期
function bdayLeft(md) {
    if (!md) return -1; const p = zParts(); const [mo, d] = md.split('-').map(Number);
    const t0 = Date.UTC(p.y, p.mo - 1, p.d);
    let t = Date.UTC(p.y, mo - 1, d); if (mo === 2 && d === 29 && new Date(t).getUTCMonth() !== 1) t = Date.UTC(p.y, 2, 1);
    if (t < t0) { t = Date.UTC(p.y + 1, mo - 1, d); }
    return Math.round((t - t0) / 864e5);
}
function bdayToday(id) { return bdayLeft(bdayOf(id)) === 0; }
function bdayPeople() { if (!D) return []; return [personById('owner'), ...(D.contacts || []), ...(D.extra || [])].filter(Boolean); }
function bdayWho(p) { return isOwnerP(p) ? `${ownerName()}（机主）` : p.isUser ? `${dn(p)}（你）` : dn(p); }
function bdayLine(md) { if (!md) return '未设置'; const [mo, d] = md.split('-').map(Number); return `${mo}月${d}日`; }
function bdayPromptNote(c) {
    const out = []; const ch = curChar() || { name: 'TA' };
    if (c && !c.group && bdayToday(c.id)) out.push(`今天是「${pName(c)}」的生日。`);
    if (bdayToday('owner')) out.push(`今天是「${ch.name}」的生日，对方知道的话可能会祝福。`);
    return out.join('');
}
async function editBday(p, after) {
    const r = await dialog({ title: `${bdayWho(p)}的生日`, text: '格式：月-日，如 03-15（留空 = 清除）', fields: [{ k: 'v', ph: '03-15', val: bdayOf(p.id) }], ok: '保存' });
    if (!r) return;
    D.bday = D.bday || {};
    if (!r.v) { delete D.bday[p.id]; saveData(); toast('已清除生日'); if (after) after(); return; }
    const v = bdayParse(r.v); if (!v) return toast('日期格式不对，例：03-15');
    D.bday[p.id] = v; saveData(); toast('生日已保存');
    bdayCheck(true); refreshTab(); if (after) after();
}
// 打开手机时检查：今天生日 / 3 天内生日，提醒一次（进通知栏）
function bdayCheck(quiet) {
    if (!D) return 0; D.bdayNoted = D.bdayNoted || {}; const y = zParts().y; let n = 0;
    bdayPeople().forEach(p => {
        const md = bdayOf(p.id); if (!md) return; const left = bdayLeft(md); if (left < 0 || left > 3) return;
        const key = y + ':' + md + ':' + left; if (D.bdayNoted[p.id] === key) return;
        D.bdayNoted[p.id] = key; n++;
        const who = isOwnerP(p) ? '你' : bdayWho(p).replace(/（你）$/, '');
        ppNotify({ kind: 'bday', cid: p.id, title: left === 0 ? `今天是${who}的生日` : `${who}的生日还有 ${left} 天`, text: left === 0 ? (isOwnerP(p) ? '生日快乐！' : '去聊天里跟TA说声生日快乐吧') : `${bdayLine(md)}，记得准备一下`, care: !isOwnerP(p) && isCare(p), sound: !quiet });
        if (left === 0 && !isOwnerP(p)) tlAdd(p.id, 'bday', `${y}年的生日`, `${bdayLine(md)}，${dn(p)}的生日`, 'bday:' + y);
    });
    return n;
}
function openBirthdays() {
    push(pg => {
        pg.classList.add('pp-gray', 'pp-bdpg');
        const draw = () => {
            const ps = bdayPeople().map(p => ({ p, md: bdayOf(p.id) })).map(x => ({ ...x, left: bdayLeft(x.md) }));
            ps.sort((a, b) => (a.md ? a.left : 9999) - (b.md ? b.left : 9999));
            pg.innerHTML = `${header('生日提醒')}<div class="pp-scroll"><p class="pp-skin-tip">生日当天和前 3 天会在通知栏提醒你，生日当天TA也会知道</p><div class="pp-set-card pp-bd-list">${ps.map(({ p, md, left }) => `<button type="button" class="pp-bd-r ${left === 0 ? 'pp-bd-today' : ''}" data-id="${esc(p.id)}">${avatarHTML(isOwnerP(p) ? { owner: true, name: ownerName() } : p, 'pp-av38')}<span class="pp-bd-n"><b>${esc(bdayWho(p))}</b><small>${esc(bdayLine(md))}</small></span><em>${!md ? '设置' : left === 0 ? '今天生日 🎂' : `还有 ${left} 天`}</em><span class="pp-chev">${I.chevR}</span></button>`).join('')}</div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-bd-r').forEach(b => b.addEventListener('click', () => { const p = personById(b.dataset.id); if (p) editBday(p, draw); }));
        };
        draw();
    });
}

/* ===== 55_alert.js ===== */
/* ---------------- 1.4.2 消息提示音（多种音色）/ 消息弹窗样式 ---------------- */
// 全局：S().tone / S().hs；单个人物：TA的设定 → 其他设置（csOf(c).tone / csOf(c).hs，空 = 跟随全局）
const TONES = [['def', '叮咚'], ['crisp', '清脆'], ['drop', '水滴'], ['xylo', '木琴'], ['bell', '风铃'], ['pop', '气泡'], ['chord', '和弦'], ['digi', '电子'], ['star', '星光']];
const HSTYLES = [['ios', 'iOS横幅'], ['android', '安卓通知'], ['wx', '微信式'], ['qq', 'QQ式'], ['island', '灵动岛'], ['bubble', '卡片气泡'], ['mini', '极简'], ['glass', '毛玻璃']];
function toneName(k) { if (k === 'none') return '无'; const t = TONES.find(x => x[0] === k); return t ? t[1] : ''; }
function hsName(k) { const t = HSTYLES.find(x => x[0] === k); return t ? t[1] : ''; }
function gTone() { const t = S().tone; return t === 'none' || TONES.some(x => x[0] === t) ? t : 'def'; }
function gHs() { const h = S().hs; return HSTYLES.some(x => x[0] === h) ? h : 'ios'; }
function perOf(c, k) { if (!c || c.group || !D || !D.cset || !D.cset[c.id]) return ''; return D.cset[c.id][k] || ''; }
// 收到某人消息时用哪种提示音：人物单独设置 > 特别关心的专属音（星光）> 全局
function toneFor(c) { const per = perOf(c, 'tone'); if (per) return per; const g = gTone(); if (g === 'none') return 'none'; return c && isCare(c) ? 'star' : g; }
function hsFor(c) { const per = perOf(c, 'hs'); return HSTYLES.some(x => x[0] === per) ? per : gHs(); }
function ppTone(k) {
    if (!k || k === 'none') return;
    try {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        ppAC = ppAC || new AC(); const a = ppAC; if (a.state === 'suspended' && a.resume) a.resume();
        const t0 = a.currentTime + 0.01;
        const tone = (f1, f2, at, d, v, type) => {
            const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine';
            o.frequency.setValueAtTime(f1, t0 + at); o.frequency.exponentialRampToValueAtTime(f2, t0 + at + d);
            g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(v, t0 + at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + d);
            o.connect(g); g.connect(a.destination); o.start(t0 + at); o.stop(t0 + at + d + 0.02);
        };
        if (k === 'crisp') { tone(1760, 1760, 0, 0.08, 0.11, 'triangle'); tone(2349, 2349, 0.07, 0.14, 0.1, 'triangle'); }
        else if (k === 'drop') { tone(480, 1500, 0, 0.07, 0.15); tone(900, 1900, 0.1, 0.06, 0.06); }
        else if (k === 'xylo') { tone(1047, 1047, 0, 0.14, 0.14, 'triangle'); tone(1319, 1319, 0.09, 0.14, 0.13, 'triangle'); tone(1568, 1568, 0.18, 0.22, 0.12, 'triangle'); }
        else if (k === 'bell') { tone(2093, 2093, 0, 0.7, 0.07); tone(2637, 2637, 0.06, 0.6, 0.05); tone(3136, 3136, 0.12, 0.5, 0.04); tone(1568, 1568, 0.18, 0.6, 0.04); }
        else if (k === 'pop') { tone(280, 900, 0, 0.06, 0.18); tone(600, 1200, 0.09, 0.05, 0.08); }
        else if (k === 'chord') { [523, 659, 784].forEach(f => tone(f, f, 0, 0.32, 0.07)); [1047, 1319].forEach(f => tone(f, f, 0.16, 0.3, 0.05)); }
        else if (k === 'digi') { tone(1200, 1200, 0, 0.05, 0.05, 'square'); tone(1600, 1600, 0.08, 0.05, 0.05, 'square'); tone(1200, 1200, 0.16, 0.05, 0.04, 'square'); }
        else if (k === 'star') { tone(988, 988, 0, 0.12, 0.14); tone(1319, 1319, 0.12, 0.12, 0.13); tone(1760, 1760, 0.24, 0.22, 0.11); }
        else { tone(880, 880, 0, 0.12, 0.13); tone(1320, 1320, 0.1, 0.18, 0.1); }
        window.__ppSnd = (window.__ppSnd || 0) + 1; window.__ppTone = k;
    } catch (e) { /* ignore */ }
}

/* 弹窗（横幅）的样子：live = 真正弹出的横幅，否则是设置页里的静态预览 */
const HU_APP = '<svg viewBox="0 0 24 24"><path d="M4 7.5A3.5 3.5 0 0 1 7.5 4h9A3.5 3.5 0 0 1 20 7.5v6a3.5 3.5 0 0 1-3.5 3.5H11l-4 3v-3h0A3 3 0 0 1 4 14z" fill="currentColor"/></svg>';
function huHTML(n, k, live) {
    const cls = `${live ? 'pp-hu' : 'pp-hud'} pp-hs-${k} ${n.care ? 'pp-hu-care' : ''}`;
    const body = esc(n.n > 1 ? `[${n.n}条] ` + n.text : n.text);
    const when = esc(n.kind === 'bday' ? '生日提醒' : '现在');
    const av = notifAv(n), tag = notifTag(n), title = esc(n.title);
    if (k === 'android') return `<div class="${cls}" role="button"><div class="pp-hu-app"><i class="pp-hu-ai">${HU_APP}</i><span>捡手机</span><span class="pp-hu-dot">·</span><time>${when}</time>${tag}</div><div class="pp-hu-row">${av}<div class="pp-hu-m"><div class="pp-hu-t"><b>${title}</b></div><p>${body}</p></div></div></div>`;
    if (k === 'wx') return `<div class="${cls}" role="button"><div class="pp-hu-app"><i class="pp-hu-ai">${HU_APP}</i><span>消息</span><time>${when}</time></div><div class="pp-hu-row">${av}<div class="pp-hu-m"><div class="pp-hu-t"><b>${title}</b>${tag}</div><p>${body}</p></div></div></div>`;
    if (k === 'island') return `<div class="${cls}" role="button">${av}<div class="pp-hu-m"><div class="pp-hu-t"><b>${title}</b>${tag}</div><p>${body}</p></div><i class="pp-hu-wave"><b></b><b></b><b></b></i></div>`;
    if (k === 'mini') return `<div class="${cls}" role="button"><div class="pp-hu-t"><b>${title}</b>${tag}</div><p>${body}</p></div>`;
    return `<div class="${cls}" role="button">${av}<div class="pp-hu-m"><div class="pp-hu-t"><b>${title}</b>${tag}<time>${when}</time></div><p>${body}</p></div></div>`;
}
function demoNotif(p) { return { id: 'demo', cid: p ? p.id : '', kind: 'msg', title: p ? dn(p) : '小夏', text: '在吗？今晚一起吃饭吧', n: 1, care: !!(p && isCare(p)), mute: false }; }

/* 选提示音：p 为空 = 全局（设置页），否则是这个人物 */
function openTonePick(p, after) {
    const entry = push(pg => {
        pg.classList.add('pp-gray');
        const draw = () => {
            const cur = p ? perOf(p, 'tone') : gTone();
            const opts = [...(p ? [['', `跟随全局（${toneName(gTone())}）`]] : []), ...TONES, ['none', '无']];
            pg.innerHTML = `${header('消息提示音')}<div class="pp-scroll pp-pick"><p class="pp-skin-tip">${p ? `只对「${esc(dn(p))}」的消息生效 · 点一下试听` : '收到消息时的提示音 · 点一下试听'}${!p && S().sound === false ? '<br>「消息提示音」开关现在是关的，打开后才会响' : ''}</p><div class="pp-pick-card">${opts.map(([k, n]) => `<button type="button" class="pp-pick-r pp-tn-r ${k === cur ? 'pp-on' : ''}" data-k="${k}"><span>${esc(n)}${k === 'star' ? '<small>特别关心默认用这个</small>' : ''}</span><i class="pp-pick-ck">${k === cur ? '✓' : ''}</i></button>`).join('')}</div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-tn-r').forEach(b => b.addEventListener('click', () => {
                const k = b.dataset.k;
                if (p) { csOf(p).tone = k; saveData(); } else { S().tone = k; saveSettings(); }
                ppTone(k || toneFor(p)); draw();
                if (k === 'none') toast('已设为无提示音');
            }));
        };
        draw();
    });
    if (after) entry.onPop = after;
    return entry;
}
/* 选弹窗样式：每种样式都有预览，点一下在屏幕顶部真的弹一次 */
function openHsPick(p, after) {
    const entry = push(pg => {
        pg.classList.add('pp-gray');
        const dn0 = demoNotif(p);
        const draw = () => {
            const cur = p ? perOf(p, 'hs') : gHs();
            const opts = [...(p ? [['', `跟随全局（${hsName(gHs())}）`]] : []), ...HSTYLES];
            pg.innerHTML = `${header('消息弹窗样式')}<div class="pp-scroll pp-pick"><p class="pp-skin-tip">${p ? `只对「${esc(dn(p))}」的消息生效` : '不在聊天页时收到消息，顶部弹出的通知'} · 点一下预览 · 免打扰不弹，特别关心带 ★</p><div class="pp-hs-grid">${opts.map(([k, n]) => `<button type="button" class="pp-hs-i ${k === cur ? 'pp-on' : ''}" data-k="${k}"><div class="pp-hs-pv">${huHTML(dn0, k || gHs(), false)}</div><span>${esc(n)}${k === cur ? '<i class="pp-pick-ck">✓</i>' : ''}</span></button>`).join('')}</div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-hs-i').forEach(b => b.addEventListener('click', () => {
                const k = b.dataset.k;
                if (p) { csOf(p).hs = k; saveData(); } else { S().hs = k; saveSettings(); }
                draw(); headsUp(Object.assign({}, dn0, { demo: true }), false, k || gHs());
            }));
        };
        draw();
    });
    if (after) entry.onPop = after;
    return entry;
}

/* ===== 56_acct.js ===== */
/* ---------------- 1.4.0 多账号切换 / 酒馆一键带进手机 ---------------- */
function stCharNow() { const c = ctx(); try { if (c.characterId !== undefined && c.characterId !== null && c.characters) return c.characters[c.characterId] || null; } catch (e) { /* ignore */ } return null; }
function stCharByAv(av) { try { return (ctx().characters || []).find(x => x && x.avatar === av) || null; } catch (e) { return null; } }
function stAvUrl(ch) { return ch && ch.avatar && ch.avatar !== 'none' ? `${stUrl('thumbnail')}?type=avatar&file=${encodeURIComponent(ch.avatar)}` : ''; }
function acctKey(a) { return a.mode === 'other' ? 'other:' + (a.avatar || '') : a.mode; }
function acctInfo(a) {
    if (a.mode === 'user') { const u = realUser(); return { name: u.name || '我', avatar: u.avatar, sub: '我自己的号' }; }
    const ch = a.mode === 'other' ? stCharByAv(a.avatar) : stCharNow();
    return { name: (ch && ch.name) || (a.mode === 'other' ? '已删除的角色' : '当前角色'), avatar: stAvUrl(ch), sub: a.mode === 'other' ? '其他角色的号' : '当前聊天角色的号', gone: a.mode === 'other' && !ch };
}
function acctList() {
    const s = S(); if (!Array.isArray(s.accts)) s.accts = [];
    s.accts = s.accts.filter(a => a && ['char', 'user', 'other'].includes(a.mode));
    return s.accts;
}
// 每次打开手机：把当前登录的号记进账号列表
function acctRemember() {
    const s = S(); const cur = { mode: s.account.mode, avatar: s.account.mode === 'other' ? s.account.avatar : '' };
    if (cur.mode === 'other' && !cur.avatar) return;
    const L = acctList(); const k = acctKey(cur);
    const i = L.findIndex(a => acctKey(a) === k);
    if (i >= 0) L[i].at = Date.now(); else L.push({ mode: cur.mode, avatar: cur.avatar, at: Date.now() });
    if (L.length > 12) L.splice(0, L.length - 12);
    saveSettings();
}
function acctSwitch(a) {
    const s = S();
    if (acctKey(a) === acctKey({ mode: s.account.mode, avatar: s.account.avatar })) return toast('已经是这个账号');
    try { flushData(); } catch (e) { /* ignore */ }
    s.account.mode = a.mode; if (a.mode === 'other') s.account.avatar = a.avatar; saveSettings();
    relogin();
}
function openAccounts() {
    push(pg => {
        pg.classList.add('pp-gray', 'pp-acctpg');
        const s = S();
        const draw = () => {
            acctRemember();
            const curK = acctKey({ mode: s.account.mode, avatar: s.account.avatar });
            const L = acctList().slice().sort((a, b) => (acctKey(a) === curK ? -1 : acctKey(b) === curK ? 1 : (b.at || 0) - (a.at || 0)));
            pg.innerHTML = `${header('切换账号')}<div class="pp-scroll"><p class="pp-skin-tip">每个账号的聊天记录、零钱、朋友圈都分开保存，随时切回来</p><div class="pp-set-card pp-ac-list">${L.map((a, i) => { const f = acctInfo(a); const on = acctKey(a) === curK; return `<div class="pp-ac-r ${on ? 'pp-on' : ''}" role="button" data-i="${i}">${avatarHTML({ name: f.name, avatar: f.avatar }, 'pp-av44')}<span class="pp-ac-n"><b>${esc(f.name)}</b><small>${esc(f.sub)}</small></span>${on ? '<em class="pp-ac-cur">当前使用</em>' : `<button type="button" class="pp-ac-x" data-x="${i}" aria-label="移除">${I.close}</button>`}</div>`; }).join('')}<button type="button" class="pp-ac-add"><span class="pp-ac-plus">${I.plus}</span><b>添加账号</b></button></div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-ac-r').forEach(r => r.addEventListener('click', e => {
                const a = L[+r.dataset.i]; if (!a) return;
                if (e.target.closest('.pp-ac-x')) { const all = acctList(); const j = all.indexOf(a); if (j >= 0) all.splice(j, 1); saveSettings(); draw(); toast('已移除账号（数据还在，重新添加即可找回）'); return; }
                if (acctInfo(a).gone) return toast('这个角色已经不在酒馆里了');
                acctSwitch(a);
            }));
            pg.querySelector('.pp-ac-add').addEventListener('click', () => actionSheet([
                { label: '当前角色的号', fn: () => acctSwitch({ mode: 'char' }) },
                { label: '我自己的号', fn: () => acctSwitch({ mode: 'user' }) },
                { label: '其他角色的号…', fn: pickOther },
            ]));
        };
        const pickOther = () => {
            const cs = (ctx().characters || []).filter(x => x && x.name && x.avatar);
            if (!cs.length) return toast('酒馆里没有其他角色');
            actionSheet(cs.slice(0, 40).map(x => ({ label: x.name, fn: () => acctSwitch({ mode: 'other', avatar: x.avatar }) })));
        };
        draw();
    });
}

/* ---------------- 酒馆一键带进手机 ---------------- */
// 把酒馆当前聊天里最近的对话，变成手机里「你」和「TA」的私聊消息（只带纯台词，去掉动作描写）
function stChatKey() { const c = ctx(); try { if (typeof c.getCurrentChatId === 'function') { const k = c.getCurrentChatId(); if (k) return String(k); } } catch (e) { /* ignore */ } if (c.chatId) return String(c.chatId); const m = stMsgs()[0]; return 'h' + hash((m && m.mes) || '') + ':' + ((rawChar() || {}).avatar || ''); }
function stImportTarget() {
    const mode = S().account.mode;
    if (mode === 'other') return { err: '现在登录的是「其他角色」的号，酒馆这段聊天不是TA的。切到「角色的号」或「我自己的号」再带入' };
    if (!Array.isArray(D.contacts)) return { err: '联系人还在生成中，稍等一下再试' };
    if (mode === 'user') {
        const ch = charCard(); if (!ch) return { err: '酒馆里没有打开角色' };
        let c = D.contacts.find(x => x.stChar === ch.key) || D.contacts.find(x => x.isUser) || D.contacts.find(x => x.name === ch.name);
        if (!c) { c = { id: uid(), name: ch.name, avatar: ch.avatar, gender: '', relation: '酒馆角色', intro: clip(ch.desc, 40), stChar: ch.key, log: [] }; D.contacts.unshift(c); }
        return { c, meIsUser: true };
    }
    let c = D.contacts.find(x => x.isUser);
    if (!c) { c = { id: uid(), name: realUserName(), isUser: true, gender: '', relation: '你', intro: '', log: [] }; D.contacts.unshift(c); }
    return { c, meIsUser: false };
}
function stLines(raw) {
    let t = stClean(raw);
    t = t.replace(/「([^」]*)」|“([^”]*)”/g, (m, a, b) => '\n' + (a || b || '') + '\n');
    const out = String(t).split(/\n+/).map(l => stripNarr(l)).map(l => l.replace(/^["'「“]+|["'」”]+$/g, '').trim()).filter(l => l && l.length > 0 && !/^[\s.。…,，!！?？~～-]+$/.test(l));
    return out.slice(0, 4).map(l => clip(l, 200));
}
async function importST(opt) {
    opt = opt || {};
    await loadData();
    const all = stMsgs();
    if (!all.length) { toast('酒馆当前聊天是空的'); return 0; }
    if (S().account.mode !== 'other' && !Array.isArray(D.contacts)) { toast('正在生成联系人…'); try { await once('contacts:' + DKEY, genContacts); } catch (e) { toast(e.message); return 0; } }
    const tg = stImportTarget(); if (tg.err) { toast(tg.err); return 0; }
    const c = tg.c; const ck = stChatKey();
    D.stImp = D.stImp && typeof D.stImp === 'object' ? D.stImp : {};
    const done = +(D.stImp[ck] || 0);
    let from = done > all.length ? 0 : done;   // 酒馆那边删过消息：从头算
    if (!from) from = Math.max(0, all.length - 20);   // 第一次最多带最近 20 条
    const pick = all.slice(from);
    if (!pick.length) { toast('酒馆里没有新的对话可以带入'); return 0; }
    const tm = nowHM(); const items = [];
    pick.forEach(m => {
        const fromUser = !!m.is_user; const me = tg.meIsUser ? fromUser : !fromUser;
        stLines(m.mes).forEach(l => items.push({ t: 'msg', me, from: me ? '我' : c.name, k: 'text', text: l, tm, st: 1 }));
    });
    D.stImp[ck] = all.length;
    if (!items.length) { saveData(); toast('这几条都是动作描写，没有可以带入的台词'); return 0; }
    c.log = c.log || [];
    const p = zParts();
    c.log.push({ t: 'time', text: `${p.mo}月${p.d}日 ${tm} · 从酒馆带入` }, ...items);
    delete c.rr;
    const last = items[items.length - 1]; c.last = previewOf(last); c.time = tm; touchChat(c);
    D.contacts = [c, ...D.contacts.filter(x => x !== c)];
    markMet(c.id);
    tlAdd(c.id, 'st', '从酒馆带进了手机', `带入了 ${items.length} 条对话`);
    saveData();
    toast(`已带入 ${items.length} 条对话`);
    if (opt.open !== false && root && !root.classList.contains('pp-hidden')) { dropStack(); switchTab('chat'); openChat(c); }
    return items.length;
}
// 酒馆扩展设置里的按钮：打开手机后再带入
async function importSTOpen() {
    try { await safeOpen(); await sleep(400); while (root && root.querySelector('.pp-lock, .pp-splash')) await sleep(300); await importST(); }
    catch (e) { ppErr('带进手机', e); }
}

/* ===== 57_sync.js ===== */
/* ---------------- 1.4.3 酒馆剧情自动同步进手机 ---------------- */
// 酒馆每收到 / 发出一条消息（以及重新生成、切换回复、编辑、删除），手机自动把新剧情记下来（不调用 API），
// 之后手机里生成任何内容时，这些剧情会作为上下文带给模型，所以手机里的人物知道剧情走到哪了。
// 重新生成 / 左右切换回复：只替换那一条剧情记录，手机里的聊天记录一条都不动。
const SYNC_MAX = 60;          // 最多记最近多少条酒馆消息
const SYNC_CLIP = 800;        // 每条最多存多少字
let syncT = 0, syncGen = 0, syncToastAt = 0;
function storyStore() { if (!D.story || typeof D.story !== 'object') D.story = {}; const st = D.story; if (!Array.isArray(st.list)) st.list = []; return st; }
function stEntries() {
    const c = ctx(); const chat = Array.isArray(c.chat) ? c.chat : [];
    const out = []; chat.forEach((m, i) => { if (m && !m.is_system && m.mes && String(m.mes).trim()) out.push({ i, m }); });
    return out;
}
// 现在的手机数据就是酒馆当前角色 / 账号的（没打开过手机就不读数据，打开时会补上）
function syncReady() { if (!D || !DKEY) return false; const ch = curChar(); return DKEY === 'phone:' + (ch ? ch.key : '_none'); }
// 把酒馆当前聊天和手机里记下的剧情对一遍：新消息加进来，内容变了（重新生成 / 切换 / 编辑）就替换，删掉的去掉
function syncStory() {
    if (!syncReady()) return null;
    const st = storyStore(); const ck = stChatKey();
    if (st.ck !== ck) { st.ck = ck; st.list = []; st.gone = {}; }
    const ents = stEntries().slice(-SYNC_MAX);
    const ch = rawChar(); const cn = ch ? ch.name : 'TA';
    const old = new Map(st.list.map(x => [x.i, x]));
    const gone = st.gone && typeof st.gone === 'object' ? st.gone : {};
    const now = Date.now();
    let add = 0, rep = 0, del = 0;
    const live = new Set(ents.map(e => e.i));
    st.list.forEach(x => { if (!live.has(x.i)) { del++; gone[x.i] = now; } });
    const next = ents.map(({ i, m }) => {
        const t = stClean(m.mes); const h = hash(t);
        const o = old.get(i);
        if (o && o.h === h) return o;
        if (o || (gone[i] && now - gone[i] < 10 * 60e3)) rep++; else add++;
        delete gone[i];
        return { i, u: m.is_user ? 1 : 0, n: String(m.name || (m.is_user ? realUserName() : cn)), t: clip(t, SYNC_CLIP), h, at: now };
    });
    Object.keys(gone).forEach(k => { if (now - gone[k] > 10 * 60e3) delete gone[k]; });
    st.gone = gone;
    if (!add && !rep && !del) return { add, rep, del };
    st.list = next; st.at = now; st.n = (st.n || 0) + add;
    saveData();
    return { add, rep, del };
}
// 记下来的剧情里，比「当前主线剧情」窗口更早的部分（带给模型当前情提要，不用每条消息都生成一次）
function syncedOlder(firstLiveI, n) {
    if (!syncReady() || !D.story || D.story.ck !== stChatKey()) return [];
    return (D.story.list || []).filter(x => x.i < firstLiveI).slice(-n);
}
// 酒馆事件来了：等这一轮生成结束、消息稳定后再同步（流式输出时不会一直重复同步）
function syncSoon(why) {
    clearTimeout(syncT);
    syncT = setTimeout(() => {
        if (why !== 'open' && syncGen && Date.now() - syncGen < 180e3) return;   // 酒馆还在生成，结束时会再来（1.6.8：打开手机时总要检查一次）
        syncGen = 0;
        let r = null; try { r = syncStory(); } catch (e) { console.warn('[捡手机] 同步剧情', e); }
        try { offPushSoon(); } catch (e) { console.warn('[捡手机] 线上线下剧情同步', e); }   // 1.5.7
        if (why === 'open' || !r || !(r.add || r.rep) || !root || root.classList.contains('pp-hidden')) return;
        if (r.rep) { toast('酒馆重新生成了，手机里的剧情已跟着更新（聊天记录不受影响）'); syncToastAt = Date.now(); return; }
        if (!offSyncOn() && Date.now() - syncToastAt > 20e3) { toast('已同步酒馆最新剧情'); syncToastAt = Date.now(); }
    }, why === 'open' ? 0 : 700);
}
function hookSync(eventSource, E) {
    const on = (k, f) => { if (E[k]) eventSource.on(E[k], (...a) => { try { f(...a); } catch (e) { console.warn('[捡手机] 酒馆事件', k, e); } }); };
    ['MESSAGE_RECEIVED', 'MESSAGE_SENT', 'MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_UPDATED', 'MESSAGE_DELETED', 'CHAT_CHANGED'].forEach(k => on(k, () => syncSoon(k)));
    on('GENERATION_STARTED', (type, o, dry) => { if (dry || (o && o.quiet_prompt) || type === 'quiet') return; syncGen = Date.now(); });
    ['GENERATION_ENDED', 'GENERATION_STOPPED'].forEach(k => on(k, () => { syncGen = 0; syncSoon(k); }));
}

/* ---------------- 1.5.7 线上线下剧情同步：线下（酒馆）有新剧情 → 打开手机时自动推送成手机里的新消息 ---------------- */
// 设置 → 聊天 →「线上线下剧情同步」（默认开启）。每个酒馆聊天记住已推送到哪一条；只有新剧情时才调用一次 API（一次批量生成）。
function offSyncOn() { try { return S().offSync !== false; } catch (e) { return true; } }
let offRun = false, offAgain = false;
function offState() { const st = storyStore(); if (!st.off || typeof st.off !== 'object') st.off = {}; return st.off; }
function offHint(on) {
    if (!root) return; const scr = root.querySelector('.pp-screen'); if (!scr) return;
    let h = scr.querySelector('.pp-sync-hint');
    if (!on) { if (h) h.remove(); return; }
    if (!h) { h = el('<div class="pp-sync-hint">线下剧情同步中…</div>'); scr.appendChild(h); }
}
function offTargets(txt, hasUser) {
    const cs = (D.contacts || []).filter(c => c && !c.group && !isBlocked(c));
    const hit = cs.filter(c => aiSpeaker(c) && [c.name, dn(c)].some(n => n && n.length >= 1 && txt.includes(n)));
    hit.sort((a, b) => txt.lastIndexOf(b.name) - txt.lastIndexOf(a.name));
    const out = hit.slice(0, 2);
    const u = cs.find(c => c.isUser);
    if (out.length < 2 && u && (hasUser || txt.includes(u.name))) out.push(u);
    return out;
}
// 只在手机开着时运行；关着时等下次打开（open 时会走 syncSoon('open')）
function offPushSoon() {
    if (!offSyncOn() || !syncReady()) return;
    if (offRun) { offAgain = true; return; }
    const st = storyStore(); const ck = st.ck; if (!ck || st.ck !== stChatKey()) return;
    const off = offState(); const list = st.list || []; if (!list.length) return;
    const maxI = list[list.length - 1].i;
    if (typeof off[ck] !== 'number') { off[ck] = maxI; saveData(); return; }   // 第一次见到这个酒馆聊天：从现在开始算新剧情（旧剧情已作为背景带给模型）
    if (off[ck] > maxI) { off[ck] = maxI; saveData(); return; }   // 酒馆里删了消息
    const fresh = list.filter(x => x.i > off[ck]);
    if (!fresh.length) return;
    if (!root || root.classList.contains('pp-hidden') || !Array.isArray(D.contacts)) return;   // 手机没开 / 联系人还没生成：先不推，下次打开再推
    let txt = fresh.map(x => `${x.n}：${x.t}`).join('\n'); if (txt.length > 4000) txt = '……' + txt.slice(-4000);
    let tg = offTargets(txt, fresh.some(x => x.u));
    if (!tg.length) {   // 1.6.8 剧情里没点到联系人的名字：以前整批跳过、以后也不推了；现在推给「你」，没有就推给最近聊过的人
        const cs = (D.contacts || []).filter(c => c && !c.group && !isBlocked(c));
        const u = cs.find(c => c.isUser);
        const recent = cs.filter(c => c.log && c.log.length).sort((a, b) => b.log.length - a.log.length)[0];
        const f = u || recent || cs[0]; if (f) tg = [f];
    }
    const prev = off[ck];
    off[ck] = maxI; saveData();   // 这一批只推一次
    if (!tg.length) return;
    const fk = '_f:' + ck;
    offRun = true; offHint(true); const key = DKEY;
    genOffPush(tg, txt).then(r => {
        if (DKEY !== key || !r.length) return;
        r.forEach(({ c, log }) => { if (aiSpeaker(c)) { try { notifyMsgs(c, log); } catch (e) { /* ignore */ } } });
        offRefreshUI(r.map(x => x.c));
        delete off[fk]; saveData();
        toast('已同步线下剧情');
    }).catch(e => {
        console.warn('[捡手机] 线上线下剧情同步', e);
        // 1.6.8 失败了：退回去，下次打开手机再试（同一批最多重试 2 次，不会一直调用）
        try { if (DKEY === key && (off[fk] || 0) < 2) { off[fk] = (off[fk] || 0) + 1; off[ck] = prev; saveData(); toast('线下剧情同步没成功，下次打开手机会再试'); } } catch (x) { /* ignore */ }
    }).finally(() => {
        offRun = false; offHint(false);
        if (offAgain) { offAgain = false; setTimeout(() => { try { offPushSoon(); } catch (e) { /* ignore */ } }, 300); }
    });
}
async function genOffPush(tg, txt) {
    const ch = curChar() || { name: 'TA' };
    const parts = tg.map(c => {
        const ai = aiSpeaker(c);
        const pc = personCtx(c), rr = replyRules(c), nr = natRule(c, ai ? { noMe: true } : undefined) || langFallback();
        const recent = logToText(memLog(c).slice(-12), ch.name, c.name);
        return `=== ${c.name} ===
${chatTarget(c)}
${pc ? pc + '\n' : ''}${recent ? '最近的线上聊天：\n' + recent + '\n' : ''}${ai ? `写「${c.name}」因为刚发生的线下剧情，接着发给「${ch.name}」的 1-3 条消息；只写「${c.name}」的消息，不要写“我”的消息。` : `写「${ch.name}」（“我”）因为刚发生的线下剧情，接着发给「${c.name}」的 1-3 条消息；只写“我”的消息，不要替「${c.name}」说话。`}
${rr ? rr + '\n' : ''}${nr || ''}`;
    }).join('\n\n');
    const t = await llm(baseSystem(tg[0]), `【线上线下剧情同步】线下（酒馆）刚发生了下面的新剧情，手机里的线上聊天要和它一致、自然接上（线下当前关系 / 状态以此为准）：
${txt}
${(() => { const t = storyTime(); return t ? `现在是酒馆剧情里的「${t.text}」。` : `现在是 ${nowStr()}。`; })()}
请为下面每个聊天各写 1-3 条新消息，每个聊天先单独一行写「=== 聊天名 ===」，再按格式写消息。消息要像真的在手机上发的，不要复述剧情、不要写动作描写；不要发语音；表情包只按格式写，不要在文字里写「[表情包]」，不要发单独的数字。
${fitRule()}

${parts}

${LOG_FORMAT}`, 1400, modelOf(tg[0]));
    const segs = {}; let cur = null;
    String(t || '').split('\n').forEach(l => { const m = l.match(/^\s*={2,}\s*(.+?)\s*={2,}\s*$/); if (m) { cur = m[1]; segs[cur] = []; } else if (cur) segs[cur].push(l); });
    if (!Object.keys(segs).length && tg.length === 1) segs[tg[0].name] = String(t || '').split('\n');
    const out = [];
    tg.forEach(c => {
        const k = Object.keys(segs).find(n => n === c.name || n.includes(c.name) || c.name.includes(n)); if (!k) return;
        const ai = aiSpeaker(c);
        let log = parseLog(segs[k].join('\n'), [ch.name], { soft: isStory(c), nat: natParseOpt(c) }).filter(x => x.t === 'msg' && (ai ? !x.me : x.me) && x.k !== 'voice' && x.k !== 'recall' && TAGK.indexOf(x.k) < 0);
        if (!csOf(c).emoji) log = log.filter(x => x.k !== 'sticker');
        log = log.slice(0, 3); if (!log.length) return;
        c.log = c.log || [];
        const tm = phoneStamp(c, { chip: true });
        log.forEach(x => { x.from = x.me ? ch.name : c.name; x.tm = tm; x.offs = true; });
        c.log.push(...log);
        log.forEach(x => { if (x.qRaw) resolveQuote(x, c); });
        c.last = previewOf(log[log.length - 1]); c.time = tm; touchChat(c);
        if (ai && !viewingChat(c.id)) c.unread = (c.unread || 0) + log.length;
        D.contacts = [c, ...D.contacts.filter(x => x !== c)];
        out.push({ c, log });
    });
    if (out.length) saveData();
    return out;
}
// 只刷新受影响的聊天页 / 聊天列表，不整页重绘
function offRefreshUI(cs) {
    const ids = new Set(cs.map(c => c.id));
    try { stack.forEach(e => { if (ids.has(e.el._chatId) && e.el._refresh) { const c = findChat(e.el._chatId); if (c && viewingChat(c.id)) c.unread = 0; try { e.el._refresh(); } catch (er) { /* ignore */ } } }); } catch (e) { /* ignore */ }
    try { if (!stack.length) { const box = root.querySelector('.pp-chatlist-wrap'); if (box && box.isConnected && D.contacts) drawChatList(box); } } catch (e) { /* ignore */ }
    saveData();
}

/* ===== 58_moments.js ===== */
/* ---------------- 1.4.3 朋友圈互动更真实 ---------------- */
// 点赞 / 评论不再一发出来就全部出现：每个人在发布后不同的时间陆续来（一次生成，按时间慢慢显示，不额外调用 API）；
// 你可以点别人的评论回复TA，TA会回你（只在你回复时才生成一次）；别人给你的动态点赞、评论、回复你时，通知栏会提醒。
const MO_REAL = `【让互动像真的一样】
- 不是每个人都会互动：大约一半的人点赞，其中只有一部分会评论；关系越近越可能评论、回得越快。
- 每条评论都要符合这个人的身份、性格和关系：长辈爱叮嘱操心，好友会损两句、开玩笑、接梗，同事客气或八卦，暧昧的人说得含蓄……
- 评论长短不一（2-30 字），可以只发一个表情、可以有错别字和网络用语、可以提问、可以说点只有他们俩懂的事；
- 不要千篇一律的夸奖（“好好看”“羡慕”“太棒了”“好美”），几条评论不能是一个意思，不要每条都带感叹号；
- 评论区要有来有回：可以有人回复别人的评论（to 写被回复的人）。`;
// 一条互动在发布后第几分钟出现：模型给的分钟数为准（最多 3 小时）；没给就按先后顺序排开
function moDelay(min, i, kind) {
    const m = Number(min);
    const base = Number.isFinite(m) && m >= 0 ? Math.min(m, 180) : (kind === 'like' ? [0.2, 1, 3, 6, 12, 25, 40][i] || 50 + i * 10 : [0.3, 3, 9, 20, 45, 80][i] || 90 + i * 15);
    return Math.round((Math.max(4e3, base * 60e3) + Math.random() * 15e3) / (window.__ppMoSpeed || 1));   // 最快也要几秒钟（有人正好在刷朋友圈）
}
// 模型输出 → { likes, likeAt, comments }（likes 兼容旧格式：名字数组）
function moFx(post, j, okN, opt) {
    opt = opt || {};
    const t0 = opt.t0 || Date.now();
    const likes = [], likeAt = Object.assign({}, post.likeAt || {});
    ((j && j.likes) || []).forEach((x, i) => {
        const n = stripNarr(typeof x === 'string' ? x : (x && (x.name || x.from)) || '');
        if (!n || !okN(n) || likes.includes(n) || (post.likes || []).includes(n)) return;
        likes.push(n); likeAt[n] = t0 + moDelay(x && x.min, i, 'like');
    });
    const seen = new Set((post.comments || []).map(c => c.from + '|' + c.text));
    let cs = ((j && j.comments) || []).map((c, i) => {
        const from = stripNarr(c && c.from), to = stripNarr((c && c.to) || '');
        const o = natFixTr({ from, to, text: natNorm(c && c.text), tr: c && c.tr }, from === (curChar() || {}).name ? '我' : from);
        return { ...o, text: stripNarr(o.text), _min: c && c.min, _i: i };
    }).filter(c => c.from && c.text && okN(c.from) && !seen.has(c.from + '|' + c.text) && !(seen.add(c.from + '|' + c.text) && false));
    // 回复一定比被回复的那条晚
    let last = {};
    cs = cs.map((c, i) => { let at = t0 + moDelay(c._min, i, 'cmt'); if (c.to && last[c.to]) at = Math.max(at, last[c.to] + 30e3 + Math.random() * 90e3); last[c.from] = Math.max(last[c.from] || 0, at); const o = { ...c, at }; delete o._min; delete o._i; return o; });
    cs.sort((a, b) => a.at - b.at);
    if (opt.past) { cs.forEach(c => { delete c.at; }); return { likes, likeAt: post.likeAt, comments: cs }; }
    return { likes, likeAt, comments: cs };
}
function moNow() { return Date.now(); }
function moLikes(m) { const at = m.likeAt || {}; const now = moNow(); return (m.likes || []).filter(n => !at[n] || at[n] <= now).sort((a, b) => (at[a] || 0) - (at[b] || 0)); }
function moComments(m) { const now = moNow(); return (m.comments || []).filter(c => !c.at || c.at <= now); }
// 还有没出现的互动：最近的那个什么时候出现
function moNext(list) {
    const now = moNow(); let t = Infinity;
    (list || D.moments || []).forEach(m => { Object.values(m.likeAt || {}).forEach(v => { if (v > now) t = Math.min(t, v); }); (m.comments || []).forEach(c => { if (c.at && c.at > now) t = Math.min(t, c.at); }); });
    return t;
}
// 别人在你的动态下点赞 / 评论、或回复你：到时间了就进通知栏（不调用 API）
function moTick() {
    if (!D || !Array.isArray(D.moments)) return 0;
    const me = ownerName(); const ch = curChar() || {}; const now = moNow();
    const fresh = [];
    D.moments.forEach(m => {
        const mine = m.mine || m.author === ch.name || m.author === '我';
        const seen = m.seenAt || m.at || 0;
        if (mine) Object.entries(m.likeAt || {}).forEach(([n, t]) => { if (t > seen && t <= now && n !== me && (m.likes || []).includes(n)) fresh.push({ who: n, t, txt: '赞了你的朋友圈' }); });
        (m.comments || []).forEach(c => { if (!c.at || c.at <= seen || c.at > now || c.from === me) return; if (mine || c.to === me) fresh.push({ who: c.from, t: c.at, txt: (c.to === me ? '回复了你：' : '评论了你：') + c.text }); });
        if (fresh.length || mine || (m.comments || []).some(c => c.to === me)) m.seenAt = Math.max(seen, now);
    });
    if (!fresh.length) return 0;
    const top = stack.length && stack[stack.length - 1].el;
    if (top && top._moDraw && root && !root.classList.contains('pp-hidden')) { saveData(); return 0; }   // 正看着朋友圈：不用再弹通知
    fresh.sort((a, b) => a.t - b.t);
    const l = fresh[fresh.length - 1]; const p = personByName(l.who);
    D.moNew = true; saveData();
    try { ppNotify({ cid: p && p.id ? p.id : '', kind: 'mo', title: '朋友圈', text: `${dnName(l.who)} ${l.txt}`, n: fresh.length, mute: !!(p && isMuted(p)) }); } catch (e) { /* ignore */ }
    try { const r = root && root.querySelector('.pp-drow[data-k=moments]'); if (r && !r.querySelector('.pp-dot')) r.insertAdjacentHTML('beforeend', '<em class="pp-dot"></em>'); } catch (e) { /* ignore */ }
    return fresh.length;
}
let moTickT = 0;
function moSchedule() {
    clearTimeout(moTickT);
    const t = moNext(); if (!Number.isFinite(t)) return;
    moTickT = setTimeout(() => { try { moTick(); stack.forEach(e => { if (e.el._moDraw) try { e.el._moDraw(true); } catch (er) { /* ignore */ } }); } catch (e) { /* ignore */ } moSchedule(); }, Math.min(Math.max(1000, t - moNow() + 200), 2147483000));
}
// 你回复了某人的评论 / 评论了别人的动态：对方回你一句（只在你回复时生成一次）
function moReplyTarget(m, c) {
    const me = ownerName(); const ch = curChar() || {};
    const authorIsMe = m.mine || m.author === ch.name || m.author === '我';
    const who = c.to || (authorIsMe ? '' : m.author);
    if (!who || who === me || who === ch.name) return null;
    const p = personByName(who);
    if (!p || p.owner || !aiSpeaker(p) || isBlocked(p)) return null;
    return p;
}
async function genMoReply(m, mine, p) {
    const ch = curChar() || { name: 'TA' }; const me = ownerName();
    const thread = moComments(m).slice(-8).map(c => `${c.from}${c.to ? '回复' + c.to : ''}：${c.text}`).join('\n');
    const j = await llmJSON(baseSystem(p), `【朋友圈回复】${m.author === ch.name || m.mine ? `「${ch.name}」` : `「${m.author}」`}的朋友圈：“${m.text}”${m.image ? '（配图：' + m.image + '）' : ''}
评论区：
${thread || '（暂无）'}
「${me}」刚刚${mine.to ? '回复' + mine.to : '评论'}说：“${mine.text}”。
写出「${p.name}」看到后在评论区回「${me}」的一句话：像TA本人在朋友圈评论区随手回的，口语、简短（2-30 字），符合TA的性格和你们的关系，接得上「${me}」说的话，不要客套话，不要动作描写。
${(() => { const r = natJSONRule([p.name]); return r ? r + '\n' : ''; })()}JSON：{"text":"回复内容"}`, 300, modelOf(p));
    const o = natFixTr({ from: p.name, to: me, text: natNorm((j && j.text) || ''), tr: j && j.tr }, p.name);
    const text = stripNarr(o.text);
    if (!text) throw new Error('对方没有回复');
    const r = { from: p.name, to: me, text, ...(o.tr ? { tr: o.tr } : {}), at: Date.now() + Math.round((15e3 + Math.random() * 75e3) / (window.__ppMoSpeed || 1)) };
    m.comments = m.comments || []; m.comments.push(r); saveData(); moSchedule();
    return r;
}

/* ===== 60_me.js ===== */
/* ---------------- 我的 tab（机主就是这部手机的主人） ---------------- */
function tabMe(page) {
    const ch = curChar() || { name: 'TA' };
    const heat = (D.posts || []).reduce((a, p) => a + p.likes, 0);
    page.innerHTML = `<div class="pp-tophd"><h1>我的</h1><div class="pp-tophd-r"><span class="pp-coin-pill pp-coin-g">${coinSvg()}<b>${D.coins}</b></span><button type="button" class="pp-ib pp-moon" aria-label="夜间">${I.moon}</button></div></div>
<div class="pp-me"><div class="pp-me-top">${avatarHTML({ owner: true, name: ch.name }, 'pp-av74')}<div class="pp-me-info"><b>${esc(ownerName())}</b><span>ID:${ownerId()} <button type="button" class="pp-ib pp-me-cp">${I.copy}</button></span></div><button type="button" class="pp-opill pp-me-gift">${giftColor()}</button><button type="button" class="pp-opill pp-me-edit">编辑资料</button></div>
<div class="pp-stats"><div class="pp-st-go" data-t="0"><b>${(D.posts || []).length}</b><span>香香饭</span></div><div><b>${heat}</b><span>热度</span></div><div class="pp-st-go" data-t="2"><b>${(D.contacts || []).length}</b><span>粉丝</span></div><div class="pp-st-go" data-t="1"><b>${(D.extra || []).length}</b><span>关注</span></div></div>
<button type="button" class="pp-vip"><span class="pp-crown"><svg viewBox="0 0 40 30"><path d="M3 8l9 7 8-12 8 12 9-7-3 19H6z" fill="#3a2424"/></svg></span><b>年度会员限时优惠</b><span class="pp-chev">${I.chevR}</span></button>
<div class="pp-grid">${[['persona', '我的人设', I.idcard], ['bg', '聊天背景', I.bg], ['wallet', '零钱', I.wallet], ['fb', '反馈建议', I.feedback], ['vf', '实名认证', I.verify], ['teen', '青少年模式', I.teen], ['sos', '紧急联系人', I.sos], ['acct', '切换账号', I.addUser], ['bday', '生日提醒', I.calendar], ['fav', '收藏夹', I.star], ['mh', '美化', I.bg], ['theme', '主题商店', I.bg], ['ach', '成就', I.heart], ['book', 'TA的通讯录', I.book], ['more', '更多', I.more]].map(([k, n, ic]) => `<button type="button" class="pp-gi" data-k="${k}">${ic}<span>${n}</span></button>`).join('')}</div><div class="pp-me-line"></div></div>`;
    page.querySelector('.pp-me-cp').addEventListener('click', e => { e.stopPropagation(); copyText(ownerId()); });
    page.querySelector('.pp-me-top .pp-av').addEventListener('click', openMyHome);
    page.querySelector('.pp-me-info b').addEventListener('click', openMyHome);
    page.querySelectorAll('.pp-st-go').forEach(b => b.addEventListener('click', () => b.dataset.t === '0' ? openMyHome() : openFollow(+b.dataset.t)));
    page.querySelector('.pp-me-edit').addEventListener('click', openEditProfile);
    page.querySelector('.pp-me-gift').addEventListener('click', openWelfare);
    page.querySelector('.pp-moon').addEventListener('click', () => setDark(!S().dark));
    page.querySelector('.pp-vip').addEventListener('click', () => toast('这不是你的手机，就别帮TA充会员啦'));
    page.querySelectorAll('.pp-gi').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.k;
        ({ persona: openPersonas, bg: pickBg, wallet: openWallet, acct: openAccounts, bday: openBirthdays, more: openMore, fav: openFavorites, theme: openThemeShop, mh: () => openMhPage(), ach: openAchievements, book: openTaBook, sos: openSos, fb: openFeedback, vf: openVerify, teen: openTeen })[k]();
    }));
}
function giftColor() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="9" width="17" height="4" rx="1" fill="#f0584a"/><rect x="5" y="13" width="14" height="7.5" rx="1" fill="#f0584a"/><rect x="11" y="9" width="2" height="11.5" fill="#ffc94a"/><path d="M12 9c-1-3-5-4-5-1.5S11 9 12 9zm0 0c1-3 5-4 5-1.5S13 9 12 9z" fill="#ffc94a"/></svg>'; }
const BGS = [
    ['', '#aebfd1'], ['', '#c9c9c9'], ['限免', 'linear-gradient(#cfe6f7,#eaf4fb 60%,#fff)'],
    ['限免', 'linear-gradient(#fff6c4,#fbe89a 70%,#f7df84)'], ['限免', 'linear-gradient(#dbeaf3 0 45%,#cfe6c4 45%,#a8cf8e)'], ['vip', 'linear-gradient(#fbe1e4,#f4c9cf)'],
    ['vip', 'linear-gradient(135deg,#f6e3a1,#bfe0ef 60%,#e9f3f6)'], ['vip', 'linear-gradient(#a6c98a,#7aa75f)'], ['vip', 'linear-gradient(#e7ebe6,#dfe5dd)'],
    ['vip', 'linear-gradient(#cdd8ee 0 60%,#e9eef6)'],
];
function pickBg() {
    push(pg => {
        pg.classList.add('pp-white');
        const draw = () => {
            pg.innerHTML = `${header('修改背景')}<div class="pp-scroll"><div class="pp-bggrid">${BGS.map(([t, v], i) => `<button type="button" class="pp-bg-i ${D.chatBg === v ? 'pp-on' : ''}" data-i="${i}" style="background:${v}">${t === 'vip' ? '<i class="pp-bg-vip">♛</i>' : t ? `<i>${t}</i>` : ''}</button>`).join('')}${D.chatBg && D.chatBg.startsWith('url') ? `<button type="button" class="pp-bg-i pp-on" style="background:${D.chatBg} center/cover"></button>` : ''}<label class="pp-bg-i pp-bg-add">${I.plus}<input type="file" accept="image/*" hidden></label></div><div class="pp-bg-h">动态壁纸</div><div class="pp-bggrid pp-dyn-grid">${DYN.map(([k, n]) => `<button type="button" ${bgThumb('dyn:' + k, D.chatBg === 'dyn:' + k ? 'pp-on' : '')} data-dyn="${k}"><span class="pp-ibg-n">${n}<em>动态</em></span></button>`).join('')}</div><p class="pp-skin-tip">所有聊天默认用这里的背景；和某个人的专属背景在「TA的设定 → 聊天背景」（亲密度解锁）</p></div>`;
            bindBack(pg);
            pg.querySelectorAll('button.pp-bg-i[data-i]').forEach(b => b.addEventListener('click', () => { D.chatBg = BGS[+b.dataset.i][1]; saveData(); reBg(); toast('聊天背景已更换'); draw(); }));
            pg.querySelectorAll('button.pp-bg-i[data-dyn]').forEach(b => b.addEventListener('click', () => { D.chatBg = 'dyn:' + b.dataset.dyn; saveData(); reBg(); toast('已换成动态壁纸「' + dynName(D.chatBg) + '」'); draw(); }));
            const fi = pg.querySelector('input[type=file]');
            fi.addEventListener('change', () => readImg(fi.files[0], 900).then(d => { D.chatBg = `url(${d})`; saveData(); toast('聊天背景已更换'); draw(); }).catch(() => toast('图片读取失败')));
        };
        draw();
    });
}
function simplePage(title, html, bind, cls = 'pp-white') { push(pg => { pg.classList.add(cls); pg.innerHTML = `${header(title)}<div class="pp-scroll">${html}</div>`; bindBack(pg); if (bind) bind(pg); }); }
function openVerify() {
    simplePage('', `<div class="pp-form2"><h2>实名认证</h2><p>应政策要求，18周岁以上用户需进行实名认证</p><input class="pp-in2" placeholder="请输入姓名" maxlength="20"><input class="pp-in2" placeholder="请输入身份证号" maxlength="18"><button type="button" class="pp-btn2 pp-black">立即认证</button></div>`,
        pg => pg.querySelector('.pp-btn2').addEventListener('click', () => toast('这不是你的手机，就别帮TA认证啦')));
}
function openSos() {
    simplePage('', `<div class="pp-form2"><h2>填写紧急联系人</h2><p>依据相关法规要求，填写紧急联系人用于安全应急干预。仅在识别到生命安全、重大财产等高风险情形时才会联系，日常不推送消息，号码加密保存</p><div class="pp-in2 pp-in2-ph"><span>+86</span><input placeholder="请输入手机号码" inputmode="tel" maxlength="11" value="${esc(D.sos || '')}"></div><button type="button" class="pp-btn2 pp-grayb">保存</button></div>`,
        pg => { const i = pg.querySelector('input'), b = pg.querySelector('.pp-btn2'); const up = () => b.classList.toggle('pp-black', /^1\d{10}$/.test(i.value)); i.addEventListener('input', up); up(); b.addEventListener('click', () => { if (!/^1\d{10}$/.test(i.value)) return toast('请输入正确的手机号'); D.sos = i.value; saveData(); toast('保存成功', true); pop(); }); });
}
function openTeen() {
    simplePage('青少年模式', `<div class="pp-teen"><svg viewBox="0 0 80 90" class="pp-shield"><path d="M40 6l30 11v24c0 21-13 36-30 43C23 77 10 62 10 41V17z" fill="none" stroke="#fbe14b" stroke-width="7" stroke-linejoin="round"/><path d="M27 45l10 10 17-19" fill="none" stroke="#fbe14b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg><ul><li>每日累计使用时间不超过40分钟</li><li>每日晚10:00至次日早6:00限制使用</li><li>创建人物、发朋友圈功能不可用，并关闭充值功能</li></ul></div><div class="pp-teen-b"><button type="button" class="pp-btn2 pp-yellow">${D.teen ? '关闭青少年模式' : '开启青少年模式'}</button><small>未成年人隐私政策</small></div>`,
        pg => pg.querySelector('.pp-btn2').addEventListener('click', () => { D.teen = !D.teen; saveData(); toast(D.teen ? '已开启青少年模式' : '已关闭青少年模式', true); pop(); }), 'pp-gray');
}
function openFeedback() {
    simplePage('问题反馈', `<div class="pp-fb"><button type="button" class="pp-fb-faq"><span>常见问题</span><em>点击查看</em><span class="pp-chev">${I.chevR}</span></button><textarea class="pp-fb-ta" placeholder="写下你想说的话"></textarea><input class="pp-fb-in" placeholder="联系方式（可选）"><button type="button" class="pp-btn2 pp-fb-sub">提交</button></div>`,
        pg => {
            const ta = pg.querySelector('.pp-fb-ta'), b = pg.querySelector('.pp-fb-sub');
            ta.addEventListener('input', () => b.classList.toggle('pp-black', !!ta.value.trim()));
            pg.querySelector('.pp-fb-faq').addEventListener('click', openFaq);
            b.addEventListener('click', () => { if (!ta.value.trim()) return toast('请先写点什么'); toast('感谢你的反馈', true); pop(); });
        });
}
function openFaq() {
    simplePage('常见问题', `<div class="pp-card pp-st-text">捡到的手机内容从哪来？\n根据当前酒馆角色卡和聊天记录生成。\n\n生成很慢或失败？\n在「更多 → 账号管理」里换用自定义 API，或检查酒馆的连接。\n\n怎么换成我自己的手机？\n「更多 → 账号管理 → 登录账号」选「我自己的号」。</div>`, null, 'pp-gray');
}
function openMore() {
    const L = [['share', '分享给朋友', I.shareBox], ['star', '五星好评', I.star || I.heart], ['faq', '常见问题', I.feedback], ['tos', '用户协议', I.idcard], ['pri', '隐私政策', I.verify], ['acct', '账号管理', I.sos], ['log', '更新记录', I.feedback], ['about', '关于我们', I.more]];
    simplePage('更多', `<div class="pp-morelist">${L.map(([k, n, ic]) => `<button type="button" class="pp-ml-i" data-k="${k}">${ic}<span>${n}</span></button>`).join('')}</div>`, pg => pg.querySelectorAll('.pp-ml-i').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.k;
        if (k === 'acct') openSettings();
        else if (k === 'faq') openFaq();
        else if (k === 'share') copyText('https://github.com/chaiyawen978-dev/st-pickphone');
        else if (k === 'log') openChangelog();
        else if (k === 'about') toast(`捡手机 v${VERSION}`);
        else if (k === 'star') toast('谢谢你的好评', true);
        else simplePage(b.querySelector('span').textContent, `<div class="pp-card pp-st-text">${k === 'tos' ? '本插件仅供娱乐，手机里的一切内容均由AI根据角色卡生成，与现实无关。' : '本插件不收集任何个人信息，所有数据只保存在你的浏览器本地。'}</div>`, null, 'pp-gray');
    })));
}
function openFollow(t) {
    push(pg => {
        pg.classList.add('pp-white');
        const lists = [[], D.extra || [], D.contacts || []];
        const draw = () => {
            const l = lists[t];
            pg.innerHTML = `<header class="pp-hd"><button type="button" class="pp-ib pp-back" aria-label="返回">${I.back}</button><div class="pp-fl-tabs">${['互关', '关注', '粉丝'].map((n, i) => `<button type="button" data-t="${i}" class="${i === t ? 'pp-on' : ''}">${n}</button>`).join('')}</div><div class="pp-hd-r"></div></header><div class="pp-scroll">${l.length ? `<div class="pp-mplist">${l.map(x => `<button type="button" class="pp-mp" data-id="${x.id}">${avatarHTML(x, 'pp-av54')}<div class="pp-mp-m"><b>${esc(x.name)}${genderBadge(x.gender)}</b><span>${esc(x.intro || x.relation || '')}</span></div></button>`).join('')}</div>` : '<div class="pp-empty2">暂无用户</div>'}</div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-fl-tabs button').forEach(b => b.addEventListener('click', () => { t = +b.dataset.t; draw(); }));
            pg.querySelectorAll('.pp-mp').forEach(b => b.addEventListener('click', () => openPerson(b.dataset.id)));
        };
        draw();
    });
}
function openMyHome() {
    push(pg => {
        pg.classList.add('pp-white');
        let tab = 1;
        const draw = () => {
            const pf = D.profile || {}; const heat = (D.posts || []).reduce((a, p) => a + p.likes, 0);
            const av = avatarHTML({ owner: true, name: ownerName() }, 'pp-av96 pp-round');
            const posts = D.posts || [];
            pg.innerHTML = `<div class="pp-scroll pp-mh"><div class="pp-mh-cover">${av}<button type="button" class="pp-ib pp-back pp-mh-b" aria-label="返回">${I.back}</button><button type="button" class="pp-ib pp-mh-m" aria-label="菜单">${I.menu}</button></div>
<div class="pp-mh-top"><div class="pp-mh-av">${av}</div><div class="pp-mh-row"><div><b>${esc(ownerName())}</b><span>ID: ${ownerId()}</span></div><div class="pp-mh-st"><div><b>${heat}</b><span>热度</span></div><div data-t="2"><b>${(D.contacts || []).length}</b><span>粉丝</span></div><div data-t="1"><b>${(D.extra || []).length}</b><span>关注</span></div></div></div><p class="pp-mh-intro">${esc(pf.intro || '点击这里，填写简介')}</p></div>
<div class="pp-mh-tabs">${['扩列角色', '香香饭', '收藏'].map((n, i) => `<button type="button" data-i="${i}" class="${i === tab ? 'pp-on' : ''}">${n}</button>`).join('')}</div>
<div class="pp-mh-body">${tab === 1 && posts.length ? posts.map((p, i) => `<button type="button" class="pp-mh-post" data-p="${i}"><b>${esc(p.title || '')}</b><span>${esc(clip(p.text || p.body || '', 60))}</span></button>`).join('') : '<div class="pp-empty2">暂无内容</div>'}</div></div>`;
            bindBack(pg);
            pg.querySelector('.pp-mh-intro').addEventListener('click', openEditProfile);
            pg.querySelector('.pp-mh-m').addEventListener('click', () => actionSheet([{ label: '编辑资料', fn: openEditProfile }, { label: '分享主页', fn: () => copyText(ownerId()) }]));
            pg.querySelectorAll('.pp-mh-st [data-t]').forEach(b => b.addEventListener('click', () => openFollow(+b.dataset.t)));
            pg.querySelectorAll('.pp-mh-tabs button').forEach(b => b.addEventListener('click', () => { tab = +b.dataset.i; draw(); }));
            pg.querySelectorAll('.pp-mh-post').forEach(b => b.addEventListener('click', () => openPost(posts[+b.dataset.p])));
        };
        draw();
    });
}
function openPersonas() {
    push(pg => {
        pg.classList.add('pp-white');
        const s = S();
        const pav = f => f ? `${stUrl('thumbnail')}?type=persona&file=${encodeURIComponent(f)}` : '';
        const draw = () => {
            const list = stPersonas(); const cur = personaSel();
            const stName = ctx().name1 || '用户';
            const items = [{ key: '', name: '跟随酒馆当前面具', desc: '酒馆里现在用的是「' + stName + '」', avatar: pav(personaMod && personaMod.user_avatar), av: stName }, ...list.map(p => ({ ...p, avatar: pav(p.key), av: p.name }))];
            pg.innerHTML = `${header('切换人设')}<div class="pp-scroll"><div class="pp-ps-tip">为「${esc((rawChar() || {}).name || '当前角色')}」选择酒馆里的用户人设，每个角色单独记住</div><div class="pp-ps-grid">${items.map((p, i) => `<button type="button" class="pp-ps-c ${(cur === p.key || (!cur && !p.key)) ? 'pp-on' : ''}${p.key ? '' : ' pp-ps-follow'}" data-i="${i}">${avatarHTML({ name: p.av, avatar: p.avatar }, 'pp-ps-av')}<b>${esc(p.name)}</b><small>${esc(clip(p.desc || '', 40)) || '（没有描述）'}</small><i class="pp-ps-ck">${I.verify}</i></button>`).join('')}</div>${list.length ? '' : '<div class="pp-ps-tip">酒馆里还没有用户人设，请先在酒馆的「用户设定」里创建</div>'}</div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-ps-c').forEach(el => el.addEventListener('click', () => {
                const p = items[+el.dataset.i];
                if (!p.key) delete s.personaByChar[personaKey()]; else s.personaByChar[personaKey()] = p.key;
                saveSettings(); toast(`已切换为「${p.key ? p.name : stName}」`); draw(); refreshTab();
            }));
        };
        draw();
    });
}
function openEditProfile() {
    push((pg) => {
        pg.classList.add('pp-white');
        const pf = D.profile;
        let av = pf.avatar || '', gender = pf.gender || '无';
        pg.innerHTML = `${header('编辑资料', { right: '<button type="button" class="pp-hd-txt pp-done">完成</button>' })}<div class="pp-scroll pp-form">
<div class="pp-f-av pp-f-av2"><label class="pp-ep-av">${avatarHTML({ owner: true, name: ownerName() }, 'pp-av96 pp-round')}<input type="file" accept="image/*" hidden></label><span class="pp-f-up">上传照片</span></div>
<div class="pp-f-row"><span>昵称</span><input class="pp-f-in pp-ep-n" value="${esc(ownerName())}"><em class="pp-cnt">${ownerName().length}字</em></div>
<div class="pp-f-row"><span>性别</span><div class="pp-chips pp-chips-in">${['男', '女', '无'].map(g => `<button type="button" class="pp-chip ${g === gender ? 'pp-on pp-dark' : ''}" data-g="${g}">${g}</button>`).join('')}</div></div>
<div class="pp-f-row pp-f-col"><span>简介</span><textarea class="pp-f-ta pp-ep-i" placeholder="简单介绍一下自己吧">${esc(pf.intro || '')}</textarea><em class="pp-cnt pp-cnt-b">${(pf.intro || '').length}字</em></div></div>`;
        bindBack(pg);
        const n = pg.querySelector('.pp-ep-n'), it = pg.querySelector('.pp-ep-i');
        n.addEventListener('input', () => { pg.querySelector('.pp-cnt').textContent = `${n.value.length}字`; });
        it.addEventListener('input', () => { pg.querySelector('.pp-cnt-b').textContent = `${it.value.length}字`; });
        pg.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => { gender = b.dataset.g; pg.querySelectorAll('[data-g]').forEach(x => { x.classList.toggle('pp-on', x === b); x.classList.toggle('pp-dark', x === b); }); }));
        const fi = pg.querySelector('input[type=file]');
        pg.querySelector('.pp-f-up').addEventListener('click', () => fi.click());
        fi.addEventListener('change', () => readImg(fi.files[0], 320).then(d => { av = d; pg.querySelector('.pp-ep-av .pp-av').outerHTML = `<span class="pp-av pp-av96 pp-round"><img src="${d}" alt=""></span>`; }).catch(() => toast('图片读取失败')));
        pg.querySelector('.pp-done').addEventListener('click', () => {
            const ch = curChar() || { name: 'TA' };
            pf.nick = n.value.trim() && n.value.trim() !== ch.name ? n.value.trim() : '';
            pf.gender = gender; pf.intro = it.value.trim(); pf.avatar = av; saveData();
            pop(); refreshTab(); toast('保存成功');
        });
    });
}

/* ---------------- 设置（我的 → 更多） ---------------- */
function openSettings() {
    return push((pg) => {
        pg.classList.add('pp-gray');
        const s = S();
        const seg = (k, opts) => `<div class="pp-seg" data-k="${k}">${opts.map(([v, n]) => `<button type="button" data-v="${v}" class="${String(s[k]) === String(v) ? 'pp-on' : ''}">${n}</button>`).join('')}</div>`;
        pg.innerHTML = `${header('设置')}<div class="pp-scroll pp-set">
<div class="pp-set-h">登录账号</div>
<div class="pp-set-card"><div class="pp-seg pp-acct-seg">${[['char', '角色的号'], ['user', '我自己的号'], ['other', '其他角色']].map(([v, n]) => `<button type="button" data-v="${v}" class="${s.account.mode === v ? 'pp-on' : ''}">${n}</button>`).join('')}</div><small class="pp-acct-tip">${s.account.mode === 'user' ? '现在是你自己的手机，联系人里有当前角色' : s.account.mode === 'other' ? '登任意一个角色的号' : '捡到当前聊天角色的手机'}</small><div class="pp-acct-list ${s.account.mode === 'other' ? '' : 'pp-hide'}"></div></div>
<div class="pp-set-h">生成用的 API</div>
<div class="pp-set-card"><div class="pp-seg pp-api-mode"><button type="button" data-v="st" class="${s.api.mode === 'st' ? 'pp-on' : ''}">酒馆当前 API</button><button type="button" data-v="custom" class="${s.api.mode === 'custom' ? 'pp-on' : ''}">自定义 API</button></div><div class="pp-set-row"><span>使用酒馆预设</span><div class="pp-seg pp-preset-seg"><button type="button" data-v="0" class="${s.api.preset ? '' : 'pp-on'}">关</button><button type="button" data-v="1" class="${s.api.preset ? 'pp-on' : ''}">开</button></div></div><button type="button" class="pp-set-row pp-preset-go ${s.api.preset ? '' : 'pp-hide'}"><span>当前预设</span><span class="pp-set-v pp-preset-v"></span><span class="pp-chev">${I.chevR}</span></button><small class="pp-acct-tip">打开后只带上预设里开着的条目（点上面可开关条目）；思维链、状态栏不会显示</small>
<div class="pp-custom ${s.api.mode === 'custom' ? '' : 'pp-hide'}"><label>API 地址<input class="pp-set-in" data-a="url" placeholder="https://api.example.com/v1" value="${esc(s.api.url)}"></label><label>API Key<input class="pp-set-in" data-a="key" type="password" placeholder="sk-..." value="${esc(s.api.key)}"></label><div class="pp-mfield"><span class="pp-mlab">模型</span><div class="pp-model-row"><div class="pp-mbox"><input class="pp-set-in pp-model-in" data-a="model" placeholder="模型名" autocomplete="off" value="${esc(s.api.model)}"><button type="button" class="pp-mdd-t" aria-label="选择模型">${I.chevR}</button></div><button type="button" class="pp-pill pp-fetch">拉取模型</button></div><div class="pp-mdd pp-hide"><input type="search" class="pp-mdd-q pp-hide" placeholder="搜索模型" autocomplete="off"><div class="pp-mdd-list"></div></div></div><label>温度 <em class="pp-temp-v">${s.api.temp}</em><input type="range" class="pp-range" min="0" max="1.5" step="0.05" value="${s.api.temp}"></label><div class="pp-set-row"><span>输出方式</span><div class="pp-seg pp-stream-seg"><button type="button" data-v="0" class="${s.api.stream ? '' : 'pp-on'}">非流式</button><button type="button" data-v="1" class="${s.api.stream ? 'pp-on' : ''}">流式</button></div></div></div></div>
<div class="pp-set-h">世界书</div>
<div class="pp-set-card"><div class="pp-set-row"><span>使用世界书</span><label class="pp-switch"><input type="checkbox" class="pp-wi-t" ${s.wi.on ? 'checked' : ''}><i></i></label></div><div class="pp-wi-wrap ${s.wi.on ? '' : 'pp-hide'}"><input type="search" class="pp-wi-search pp-wi-bq" placeholder="搜索世界书"><div class="pp-wi-list"></div></div></div>
<div class="pp-set-h">条数</div>
<div class="pp-set-card"><div class="pp-set-row"><span>联系人数量</span>${seg('nContacts', [[4, '4'], [6, '6'], [8, '8'], [10, '10']])}</div><div class="pp-set-row"><span>群聊数量</span>${seg('nGroups', [[0, '0'], [1, '1'], [2, '2'], [3, '3']])}</div><div class="pp-set-row"><span>每段聊天消息数</span>${seg('nMsgs', [[20, '20'], [30, '30'], [45, '45'], [60, '60']])}</div><div class="pp-set-row"><span>参考酒馆聊天记录</span>${seg('nHistory', [[0, '不用'], [10, '10'], [20, '20'], [40, '40']])}</div><div class="pp-set-row"><span>线下剧情作背景（不搬运台词）</span><label class="pp-switch"><input type="checkbox" class="pp-follow-t" ${followOn() ? 'checked' : ''}><i></i></label></div></div>
<div class="pp-set-h">文风</div>
<div class="pp-set-card"><div class="pp-set-row pp-set-col"><span>纯线上程度</span>${seg('strict', [['strict', '严格'], ['normal', '标准'], ['loose', '宽松']])}<small>严格：提示词里加重禁令，并删掉疑似叙述的消息；宽松：只去掉括号和星号里的描写。</small></div></div>
<div class="pp-set-h">双语翻译</div>
<div class="pp-set-card"><div class="pp-set-row"><span>外国角色双语翻译</span><em></em><label class="pp-switch"><input type="checkbox" class="pp-bi-t" ${s.bi ? 'checked' : ''}><i></i></label></div><small class="pp-acct-tip">开：母语不是中文的人物（打开时自动识别，也可以在「TA的设定 → 角色母语」里改）用母语发消息，气泡里原文下面带中文翻译，点气泡可收起单条翻译。关：所有人都说中文</small></div>
<div class="pp-set-h">时间</div>
${tzCardHTML()}
<div class="pp-set-h">记忆系统</div>
${memCardHTML()}
<div class="pp-set-h">聊天</div>
<div class="pp-set-card"><div class="pp-set-row"><span>消息提示音</span><label class="pp-switch"><input type="checkbox" class="pp-snd-t" ${s.sound !== false ? 'checked' : ''}><i></i></label></div><button type="button" class="pp-set-link pp-tone-go">提示音音色<span class="pp-set-v">${esc(toneName(gTone()))}</span><span class="pp-chev">${I.chevR}</span></button><div class="pp-set-row"><span>线上线下剧情同步</span><label class="pp-switch"><input type="checkbox" class="pp-offs-t" ${s.offSync !== false ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>快速生成（精简发给模型的内容）</span><label class="pp-switch"><input type="checkbox" class="pp-fast-t" ${s.fast !== false ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>通知栏</span><label class="pp-switch"><input type="checkbox" class="pp-shade-t" ${shadeOff() ? '' : 'checked'}><i></i></label></div><div class="pp-set-row"><span>通知栏同一人的消息合并显示</span><label class="pp-switch"><input type="checkbox" class="pp-ngrp-t" ${s.notifGroup ? 'checked' : ''}><i></i></label></div><button type="button" class="pp-set-link pp-hs-go">消息弹窗样式<span class="pp-set-v">${esc(hsName(gHs()))}</span><span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-pat-sfx">拍一拍后缀<span class="pp-set-v">${esc(s.patSuffix || '未设置')}</span><span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-look-go">字体与气泡（大小 / 圆角 / 间距）<span class="pp-chev">${I.chevR}</span></button></div>
<div class="pp-set-h">其他</div>
<div class="pp-set-card"><button type="button" class="pp-set-link pp-mh-go">美化<span class="pp-set-v">${esc(mhName())}</span></button></div>
<div class="pp-set-card"><div class="pp-set-row"><span>夜间模式<small class="pp-set-sub">双指双击屏幕 / 长按顶部标题也能切换</small></span><label class="pp-switch"><input type="checkbox" class="pp-dark-t" ${s.dark ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>小窗模式（边玩酒馆边看）</span><label class="pp-switch"><input type="checkbox" class="pp-mini-t" ${s.mini ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>锁屏</span><label class="pp-switch"><input type="checkbox" class="pp-lock-t" ${s.lock ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>开屏动画</span><label class="pp-switch"><input type="checkbox" class="pp-splash-t" ${s.splash ? 'checked' : ''}><i></i></label></div><button type="button" class="pp-set-link pp-p6-th">主题商店<span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-p6-fav">收藏夹<span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-p6-ach">成就<span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-cl-show">更新记录<span class="pp-chev">${I.chevR}</span></button><button type="button" class="pp-set-link pp-red pp-close-phone">放下手机</button></div>
<p class="pp-note">捡手机 v${VERSION}</p></div>`;
        bindBack(pg);
        const ap = s.api;
        pg.querySelectorAll('.pp-api-mode button').forEach(b => b.addEventListener('click', () => { ap.mode = b.dataset.v; saveSettings(); pg.querySelectorAll('.pp-api-mode button').forEach(x => x.classList.toggle('pp-on', x === b)); pg.querySelector('.pp-custom').classList.toggle('pp-hide', ap.mode !== 'custom'); }));
        pg.querySelectorAll('.pp-set-in').forEach(i => i.addEventListener('change', () => { ap[i.dataset.a] = i.value.trim(); saveSettings(); }));
        const rg = pg.querySelector('.pp-range');
        rg.addEventListener('input', () => { ap.temp = +rg.value; pg.querySelector('.pp-temp-v').textContent = rg.value; saveSettings(); });
        // 模型下拉：页面里的列表（不用系统原生下拉，安卓上原生下拉会错位、只显示一个）
        const mdd = pg.querySelector('.pp-mdd'), mList = mdd.querySelector('.pp-mdd-list'), mQ = mdd.querySelector('.pp-mdd-q'), mIn = pg.querySelector('.pp-model-in'), mT = pg.querySelector('.pp-mdd-t');
        const drawM = () => {
            const all = ap.models || []; const q = mQ.value.trim().toLowerCase();
            mQ.classList.toggle('pp-hide', all.length <= 10); mQ.placeholder = `搜索模型（共 ${all.length} 个）`;
            const list = q ? all.filter(m => m.toLowerCase().includes(q)) : all;
            mList.innerHTML = all.length ? (list.map(m => `<button type="button" class="pp-mdd-i ${m === ap.model ? 'pp-on' : ''}" data-m="${esc(m)}">${esc(m)}</button>`).join('') || '<div class="pp-mdd-empty">没有匹配的模型</div>') : '<div class="pp-mdd-empty">还没有模型列表，点「拉取模型」</div>';
        };
        const openM = on => {
            mdd.classList.toggle('pp-hide', !on); mT.classList.toggle('pp-on', on);
            if (on) { drawM(); const cur = mList.querySelector('.pp-on'); if (cur) mList.scrollTop = cur.offsetTop - mList.clientHeight / 2 + cur.offsetHeight / 2; }
        };
        mT.addEventListener('click', () => openM(mdd.classList.contains('pp-hide')));
        mQ.addEventListener('input', drawM);
        mList.addEventListener('click', e => {
            const b = e.target.closest('.pp-mdd-i'); if (!b) return;
            ap.model = b.dataset.m; mIn.value = ap.model; saveSettings(); openM(false); mQ.value = ''; toast('已选择 ' + ap.model);
        });
        pg.querySelector('.pp-fetch').addEventListener('click', async e => {
            const b = e.currentTarget; if (b.disabled) return; b.disabled = true; b.textContent = '拉取中…';
            try {
                if (!ap.url) throw new Error('请先填写 API 地址');
                const ms = await fetchModels(ap.url, ap.key);
                if (!ms.length) throw new Error('接口没有返回任何模型');
                ap.models = ms; saveSettings();
                if (!ap.model && ms[0]) { ap.model = ms[0]; mIn.value = ap.model; saveSettings(); }
                toast(`拉取到 ${ms.length} 个模型`); mQ.value = ''; openM(true);
            } catch (er) { toast('拉取失败：' + (er && er.message || er)); }
            b.disabled = false; b.textContent = '拉取模型';
        });
        pg.querySelectorAll('.pp-seg[data-k]').forEach(sg => sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
            const k = sg.dataset.k; s[k] = k === 'strict' ? b.dataset.v : +b.dataset.v; saveSettings();
            sg.querySelectorAll('button').forEach(x => x.classList.toggle('pp-on', x === b));
        })));
        const pgo = pg.querySelector('.pp-preset-go');
        const drawPV = () => { const its = presetItems(); pg.querySelector('.pp-preset-v').textContent = presetName() + (its.length ? ` · 开 ${its.filter(x => x.on).length}/${its.length}` : ' · 无条目'); };
        drawPV(); pgo.addEventListener('click', () => openPresetEntries(drawPV));
        pg.querySelectorAll('.pp-preset-seg button').forEach(b => b.addEventListener('click', () => { ap.preset = b.dataset.v === '1'; saveSettings(); pg.querySelectorAll('.pp-preset-seg button').forEach(x => x.classList.toggle('pp-on', x === b)); pgo.classList.toggle('pp-hide', !ap.preset); drawPV(); }));
        pg.querySelectorAll('.pp-stream-seg button').forEach(b => b.addEventListener('click', () => { ap.stream = b.dataset.v === '1'; saveSettings(); pg.querySelectorAll('.pp-stream-seg button').forEach(x => x.classList.toggle('pp-on', x === b)); }));
        const al = pg.querySelector('.pp-acct-list');
        const drawAcct = () => {
            const cs = (ctx().characters || []).filter(x => x && x.name);
            if (!cs.length) { al.innerHTML = '<p class="pp-wi-empty">酒馆里没有角色</p>'; return; }
            al.innerHTML = cs.map(x => { const av = x.avatar && x.avatar !== 'none' ? `${stUrl('thumbnail')}?type=avatar&file=${encodeURIComponent(x.avatar)}` : ''; return `<button type="button" class="pp-acct-i ${s.account.avatar === x.avatar ? 'pp-on' : ''}" data-a="${esc(x.avatar)}">${avatarHTML({ name: x.name, avatar: av }, 'pp-av38')}<span>${esc(x.name)}</span><i></i></button>`; }).join('');
            al.querySelectorAll('.pp-acct-i').forEach(b => b.addEventListener('click', () => { s.account.avatar = b.dataset.a; saveSettings(); relogin(); }));
        };
        drawAcct();
        pg.querySelectorAll('.pp-acct-seg button').forEach(b => b.addEventListener('click', () => {
            const v = b.dataset.v; if (v === s.account.mode && v !== 'other') return;
            s.account.mode = v; saveSettings();
            pg.querySelectorAll('.pp-acct-seg button').forEach(x => x.classList.toggle('pp-on', x === b));
            al.classList.toggle('pp-hide', v !== 'other');
            if (v === 'other' && !s.account.avatar) { pg.querySelector('.pp-acct-tip').textContent = '选一个角色登录'; return; }
            relogin();
        }));
        const wl = pg.querySelector('.pp-wi-list');
        const bq = pg.querySelector('.pp-wi-bq');
        let wiAll = false;
        const bindMore = () => { const m = wl.querySelector('.pp-wi-more'); if (m) m.addEventListener('click', () => { wiAll = !wiAll; drawWI(); }); };
        const drawWI = () => {
            const q = (bq.value || '').trim().toLowerCase();
            const all = wiNames(); const use = stBooks().filter(n => all.includes(n) || s.wi.books.includes(n));
            // 1.4.5 默认只列出正在用的世界书（已勾选 + 酒馆里当前角色/聊天/全局绑定的），其它的搜索或点「显示全部」才出来
            const names = q ? all.filter(n => n.toLowerCase().includes(q)) : (wiAll ? all : use);
            const more = !q && all.length > names.length ? `<button type="button" class="pp-wi-more">${wiAll ? '只看正在用的' : '显示全部世界书（' + all.length + '）'}</button>` : (!q && wiAll && all.length > use.length ? '<button type="button" class="pp-wi-more">只看正在用的</button>' : '');
            const onN = b => (wiCache[b] || []).filter(e => wiOn(b, e)).length;
            const tip = '<p class="pp-wi-empty">手动开关：只发送勾选的世界书里开着的条目（用哪个开哪个）</p>';
            if (all.length && !names.length) { wl.innerHTML = (q ? '<p class="pp-wi-empty">没有匹配的世界书</p>' : '<p class="pp-wi-empty">当前没有正在用的世界书</p>') + more; bindMore(); return; }
            if (!names.length) { wl.innerHTML = '<p class="pp-wi-empty">没有找到世界书（请先在酒馆里创建或导入）</p>'; return; }
            wl.innerHTML = tip + names.map(n => { const on = s.wi.books.includes(n); const tot = (wiCache[n] || []).length; const hn = onN(n); return `<div class="pp-wi-row" data-b="${esc(n)}"><label class="pp-wi-ck"><input type="checkbox" ${on ? 'checked' : ''}><i></i><span>${esc(n)}</span></label>${on ? `<button type="button" class="pp-wi-ent">${tot ? '已开 ' + hn + '/' + tot + ' 条' : '条目'}<span class="pp-chev">${I.chevR}</span></button>` : ''}</div>`; }).join('') + more;
            bindMore();
            wl.querySelectorAll('.pp-wi-row').forEach(r => {
                const b = r.dataset.b;
                r.querySelector('input').addEventListener('change', async e => { if (e.target.checked) { if (!s.wi.books.includes(b)) s.wi.books.push(b); await wiEntries(b); } else s.wi.books = s.wi.books.filter(x => x !== b); saveSettings(); drawWI(); });
                const eb = r.querySelector('.pp-wi-ent'); if (eb) eb.addEventListener('click', () => openWIEntries(b, drawWI));
            });
        };
        drawWI(); bq.addEventListener('input', drawWI); wiPreload().then(drawWI).catch(() => { /* ignore */ });
        pg.querySelector('.pp-wi-t').addEventListener('change', async e => { s.wi.on = e.target.checked; saveSettings(); pg.querySelector('.pp-wi-wrap').classList.toggle('pp-hide', !s.wi.on); if (s.wi.on) await wiPreload(); });
        pg.querySelector('.pp-dark-t').addEventListener('change', e => setDark(e.target.checked));
        pg.querySelector('.pp-snd-t').addEventListener('change', e => { s.sound = e.target.checked; saveSettings(); if (s.sound) ppSnd('recv'); });
        pg.querySelector('.pp-look-go').addEventListener('click', openLookPage);
        { const g = pg.querySelector('.pp-mh-go'); if (g) g.addEventListener('click', () => openMhPage(() => { const v = pg.querySelector('.pp-mh-go .pp-set-v'); if (v) v.textContent = mhName(); const t = pg.querySelector('.pp-dark-t'); if (t) t.checked = !!S().dark; })); }
        pg.querySelector('.pp-tone-go').addEventListener('click', () => openTonePick(null, () => { pg.querySelector('.pp-tone-go .pp-set-v').textContent = toneName(gTone()); }));
        pg.querySelector('.pp-hs-go').addEventListener('click', () => openHsPick(null, () => { pg.querySelector('.pp-hs-go .pp-set-v').textContent = hsName(gHs()); }));
        pg.querySelector('.pp-pat-sfx').addEventListener('click', async () => {
            const r = await dialog({ title: '拍一拍后缀', text: '别人拍你时显示：「某某」拍了拍你 + 后缀', fields: [{ k: 'v', ph: '如：的小脑袋', val: s.patSuffix || '' }], ok: '保存' });
            if (!r) return; s.patSuffix = clip(r.v || '', 12).replace(/…$/, ''); saveSettings(); pg.querySelector('.pp-pat-sfx .pp-set-v').textContent = s.patSuffix || '未设置'; toast('已保存');
        });
        pg.querySelector('.pp-bi-t').addEventListener('change', e => { s.bi = e.target.checked; saveSettings(); if (s.bi) natBoot(); toast(s.bi ? '已开启双语翻译：外国角色会用母语聊天，附中文翻译' : '已关闭双语翻译：所有人都说中文'); });
        pg.querySelector('.pp-fast-t').addEventListener('change', e => { s.fast = e.target.checked; saveSettings(); toast(s.fast ? '已开启快速生成：只带最近的剧情，世界书和预设精简' : '已关闭快速生成：和以前一样全部带上'); });
        pg.querySelector('.pp-offs-t').addEventListener('change', e => { s.offSync = e.target.checked; saveSettings(); toast(s.offSync ? '已开启：线下有新剧情时，打开手机自动推送新消息' : '已关闭线上线下剧情同步'); if (s.offSync) { try { syncSoon('open'); } catch (er) { /* ignore */ } } });
        pg.querySelector('.pp-shade-t').addEventListener('change', e => { setShadeOff(!e.target.checked); toast(shadeOff() ? '通知栏已隐藏，无法下拉打开' : '通知栏已开启'); });
        pg.querySelector('.pp-ngrp-t').addEventListener('change', e => { s.notifGroup = e.target.checked; saveSettings(); toast(s.notifGroup ? '同一个人连发的消息会合并成一条通知' : '每条消息单独一条通知'); });
        pg.querySelector('.pp-mini-t').addEventListener('change', e => setMini(e.target.checked));
        pg.querySelector('.pp-lock-t').addEventListener('change', e => { s.lock = e.target.checked; saveSettings(); });
        pg.querySelector('.pp-splash-t').addEventListener('change', e => { s.splash = e.target.checked; saveSettings(); });
        bindTzCard(pg); bindMemCard(pg);
        pg.querySelector('.pp-follow-t').addEventListener('change', e => { s.follow = e.target.checked; saveSettings(); });
        pg.querySelector('.pp-cl-show').addEventListener('click', openChangelog);
        pg.querySelector('.pp-p6-th').addEventListener('click', openThemeShop); pg.querySelector('.pp-p6-fav').addEventListener('click', openFavorites); pg.querySelector('.pp-p6-ach').addEventListener('click', openAchievements);
        pg.querySelector('.pp-close-phone').addEventListener('click', close);
    });
}

/* 时间 / 记忆系统 卡片（设置页、TA的设定 共用，1.3.2） */
function tzCardHTML() { return `<div class="pp-set-card"><div class="pp-set-row"><span>时间模式</span><div class="pp-seg pp-tm-seg"><button type="button" data-v="real" class="${timeMode() === 'real' ? 'pp-on' : ''}">现实时间</button><button type="button" data-v="story" class="${timeMode() === 'story' ? 'pp-on' : ''}">跟剧情时间</button></div></div><small class="pp-acct-tip pp-tm-tip"></small><div class="pp-mfield pp-tz-f"><span class="pp-mlab">所在地区</span><button type="button" class="pp-tz-box"><span class="pp-tz-cur"></span><em class="pp-tz-now"></em><i class="pp-mdd-t">${I.chevR}</i></button><div class="pp-mdd pp-tz-dd pp-hide"><input type="search" class="pp-mdd-q pp-tz-q" placeholder="搜索国家 / 城市" autocomplete="off"><div class="pp-mdd-list pp-tz-list"></div></div></div></div>`; }
function memCardHTML() { const s = S(); return `<div class="pp-set-card"><div class="pp-set-row"><span>自动总结</span><em></em><label class="pp-switch"><input type="checkbox" class="pp-mem-t" ${s.mem.on ? 'checked' : ''}><i></i></label></div><div class="pp-set-row"><span>每多少条总结</span><div class="pp-seg pp-mem-seg"><button type="button" data-v="30">30</button><button type="button" data-v="50">50</button><button type="button" data-v="c">自定义</button></div></div><label class="pp-mem-cw pp-hide">自定义条数（10-500）<input class="pp-set-in pp-mem-c" type="number" min="10" max="500" inputmode="numeric" value="${esc(s.mem.every)}"></label><small class="pp-acct-tip">手机聊天每到这么多条，用生成的 API 总结一次，之后的回复会带上「之前的聊天总结」，人物不会忘了以前的事</small><button type="button" class="pp-set-link pp-sum-open">查看 / 编辑聊天总结<span class="pp-chev">${I.chevR}</span></button></div>`; }
function bindTzCard(pg) {
    const s = S();
    // 时间模式
    const tmTip = pg.querySelector('.pp-tm-tip');
    const upTm = () => { tmTip.textContent = timeMode() === 'real' ? '按所在地区的真实时间走，不会跳到剧情里的时间' : '按酒馆剧情里写的时间走（状态栏 / 钟点），剧情往前走时插时间条'; };
    upTm();
    pg.querySelectorAll('.pp-tm-seg button').forEach(b => b.addEventListener('click', () => { s.timeMode = b.dataset.v; saveSettings(); pg.querySelectorAll('.pp-tm-seg button').forEach(x => x.classList.toggle('pp-on', x === b)); upTm(); }));
    // 所在地区：页面里的下拉（搜索 + 高亮），每项显示那里现在的时间
    const tzDd = pg.querySelector('.pp-tz-dd'), tzL = pg.querySelector('.pp-tz-list'), tzQ = pg.querySelector('.pp-tz-q'), tzBox = pg.querySelector('.pp-tz-box');
    const tzAll = [['跟随手机', ''], ...TZ_LIST.filter(x => tzOk(x[1]))];
    const upTzBox = () => { pg.querySelector('.pp-tz-cur').textContent = tzLabel(); pg.querySelector('.pp-tz-now').textContent = `${zHM()} · ${tzOffset()}`; };
    const drawTz = () => {
        const q = tzQ.value.trim().toLowerCase(); const cur = tzZone();
        const list = q ? tzAll.filter(([n, z]) => (n + ' ' + z + ' ' + tzOffset(z)).toLowerCase().includes(q)) : tzAll;
        tzL.innerHTML = list.map(([n, z]) => `<button type="button" class="pp-mdd-i pp-tz-i ${z === cur ? 'pp-on' : ''}" data-z="${esc(z)}"><span>${esc(n)}</span><em>${zHM(z)} · ${tzOffset(z)}</em></button>`).join('') || '<div class="pp-mdd-empty">没有匹配的地区</div>';
    };
    const openTz = on => {
        tzDd.classList.toggle('pp-hide', !on); tzBox.classList.toggle('pp-on', on);
        if (on) { drawTz(); const c0 = tzL.querySelector('.pp-on'); if (c0) tzL.scrollTop = c0.offsetTop - tzL.clientHeight / 2 + c0.offsetHeight / 2; }
    };
    upTzBox();
    tzBox.addEventListener('click', () => openTz(tzDd.classList.contains('pp-hide')));
    tzQ.addEventListener('input', drawTz);
    tzL.addEventListener('click', e => {
        const b = e.target.closest('.pp-tz-i'); if (!b) return;
        s.tz = b.dataset.z; saveSettings(); openTz(false); tzQ.value = ''; upTzBox();
        const ck = root && root.querySelector('.pp-clock'); if (ck) ck.textContent = nowHM();
        toast(`已切换到 ${tzLabel()}，现在 ${nowHM()}`);
    });
    const tzTick = setInterval(() => { if (!pg.isConnected) return clearInterval(tzTick); upTzBox(); }, 20000);
}
function bindMemCard(pg) {
    const s = S();
    // 记忆系统
    const memSeg = pg.querySelectorAll('.pp-mem-seg button'), memCw = pg.querySelector('.pp-mem-cw'), memC = pg.querySelector('.pp-mem-c');
    let memCustom = ![30, 50].includes(+s.mem.every);
    const upMem = () => { memSeg.forEach(x => x.classList.toggle('pp-on', x.dataset.v === 'c' ? memCustom : !memCustom && +x.dataset.v === +s.mem.every)); memCw.classList.toggle('pp-hide', !memCustom); };
    upMem();
    memSeg.forEach(b => b.addEventListener('click', () => { memCustom = b.dataset.v === 'c'; if (!memCustom) { s.mem.every = +b.dataset.v; saveSettings(); } upMem(); if (memCustom) memC.focus(); }));
    memC.addEventListener('change', () => { const v = Math.round(+memC.value); if (!(v >= 10 && v <= 500)) { toast('请输入 10-500 之间的数字'); memC.value = s.mem.every; return; } s.mem.every = v; saveSettings(); toast(`每 ${v} 条总结一次`); });
    pg.querySelector('.pp-mem-t').addEventListener('change', e => { s.mem.on = e.target.checked; saveSettings(); });
    pg.querySelector('.pp-sum-open').addEventListener('click', openSummaries);
}
/* TA的设定 里的「所在地区」「记忆系统」：单独一页，和设置里同一套 */
function openTzPage(onDone) { push((pg, entry) => { entry.onPop = onDone; pg.classList.add('pp-gray'); pg.innerHTML = `${header('时间 · 所在地区')}<div class="pp-scroll pp-set"><div class="pp-set-h">时间</div>${tzCardHTML()}</div>`; bindBack(pg); bindTzCard(pg); pg.querySelector('.pp-tz-box').click(); }); }
function openMemPage(onDone) { push((pg, entry) => { entry.onPop = onDone; pg.classList.add('pp-gray'); pg.innerHTML = `${header('记忆系统')}<div class="pp-scroll pp-set"><div class="pp-set-h">记忆系统</div>${memCardHTML()}</div>`; bindBack(pg); bindMemCard(pg); }); }

/* 聊天总结：查看 / 编辑 / 删除 / 立即总结（当前这部手机的所有聊天） */
function openSummaries() {
    push(async (pg) => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('聊天总结')}<div class="pp-scroll pp-set pp-sum"></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-sum');
        await loadData();
        const draw = () => {
            const chats = [...(D.contacts || []), ...(D.groups || [])].filter(c => c && ((c.log || []).length || (c.sums || []).length));
            if (!chats.length) { box.innerHTML = '<div class="pp-set-card"><p class="pp-wi-empty">还没有聊天记录</p></div>'; return; }
            box.innerHTML = (S().mem.on ? '' : '<small class="pp-acct-tip">记忆系统已关闭：不会自动总结，总结也不会带进回复</small>') + chats.map(c => {
                const sm = c.sums || []; const pn = sumPending(c).n;
                return `<div class="pp-set-h">${esc(chatLabel(c))}</div><div class="pp-set-card" data-c="${esc(c.id)}"><div class="pp-sum-top"><span>${sm.length ? `已总结 ${sm.length} 段` : '还没有总结'} · 待总结 ${pn} 条</span><button type="button" class="pp-pill pp-sum-now" ${SUM_BUSY.has(c.id) ? 'disabled' : ''}>${SUM_BUSY.has(c.id) ? '总结中…' : '立即总结'}</button></div>${sm.map((x, i) => `<div class="pp-sum-i" data-i="${i}"><small>第 ${i + 1} 段 · ${x.n || 0} 条消息</small><textarea class="pp-set-in pp-sum-tx" rows="5">${esc(x.text)}</textarea><div class="pp-sum-act"><button type="button" class="pp-pill pp-sum-save">保存</button><button type="button" class="pp-pill pp-sum-del">删除</button></div></div>`).join('')}</div>`;
            }).join('');
        };
        draw();
        box.addEventListener('click', async e => {
            const card = e.target.closest('[data-c]'); if (!card) return;
            const c = [...(D.contacts || []), ...(D.groups || [])].find(x => x && x.id === card.dataset.c); if (!c) return;
            const it = e.target.closest('.pp-sum-i'); const i = it ? +it.dataset.i : -1;
            if (e.target.closest('.pp-sum-save')) { const v = it.querySelector('textarea').value.trim(); if (!v) return toast('总结不能为空，可以点删除'); c.sums[i].text = v; saveData(); toast('已保存'); }
            else if (e.target.closest('.pp-sum-del')) { if (!(await dialog({ title: '删除总结', text: '删除这段总结？对应的聊天之后不会再被总结。', ok: '删除' }))) return; c.sums.splice(i, 1); saveData(); draw(); toast('已删除'); }
            else if (e.target.closest('.pp-sum-now')) {
                const p = summarize(c, true); draw();
                try { await p; toast('总结好了'); } catch (er) { toast('总结失败：' + (er && er.message || er)); }
                if (pg.isConnected) draw();
            }
        });
    });
}

/* 1.4.5 预设条目开关 */
function openPresetEntries(onDone) {
    push(async (pg, entry) => {
        pg.classList.add('pp-gray');
        entry.onPop = onDone;
        const s = S(); const pn = presetName();
        pg.innerHTML = `${header('预设：' + pn)}<div class="pp-scroll pp-set"><div class="pp-set-card"></div><small class="pp-acct-tip">只发送开着的条目；酒馆里开着的条目默认开，想关哪条自己关</small></div>`;
        bindBack(pg);
        const card = pg.querySelector('.pp-set-card');
        const draw = () => {
            const its = presetItems();
            if (!its.length) { card.innerHTML = '<p class="pp-wi-empty">当前预设没有可用条目（需要酒馆的 Chat Completion 预设）</p>'; return; }
            card.innerHTML = `<div class="pp-wi-tools"><button type="button" class="pp-pill" data-a="def">恢复默认</button><span>已开 ${its.filter(x => x.on).length}/${its.length} · 约 ${its.filter(x => x.on).reduce((n, x) => n + x.content.length, 0)} 字</span></div>` + its.map(e => `<label class="pp-wi-ck pp-wi-e"><input type="checkbox" data-u="${esc(e.id)}" ${e.on ? 'checked' : ''}><i></i><span><b>${esc(e.name)}${e.stOn ? '' : '（酒馆里关着）'}${e.skip ? '（思维链/状态栏类）' : ''}</b><small>${esc(clip(e.content.replace(/\s+/g, ' '), 50))}</small></span></label>`).join('');
            card.querySelectorAll('input[data-u]').forEach(i => i.addEventListener('change', () => { const o = s.api.pOv[pn] = s.api.pOv[pn] || {}; o[i.dataset.u] = i.checked; saveSettings(); draw(); }));
            card.querySelector('[data-a=def]').addEventListener('click', () => { delete s.api.pOv[pn]; saveSettings(); draw(); });
        };
        draw();
    });
}

/* 世界书条目选择 */
function openWIEntries(book, onDone) {
    push(async (pg, entry) => {
        pg.classList.add('pp-gray');
        entry.onPop = onDone;
        const s = S();
        pg.innerHTML = `${header(book)}<div class="pp-scroll pp-set"><input type="search" class="pp-wi-search pp-wi-eq" placeholder="搜索条目（名字或内容）"><div class="pp-set-card"><p class="pp-wi-empty">读取中…</p></div></div>`;
        bindBack(pg);
        const list = await wiEntries(book, true);
        const card = pg.querySelector('.pp-set-card');
        const eq = pg.querySelector('.pp-wi-eq');
        let onlyOn = false;
        const draw = () => {
            if (!list.length) { card.innerHTML = '<p class="pp-wi-empty">这本世界书没有条目</p>'; return; }
            const q = (eq.value || '').trim().toLowerCase();
            const shown = q ? list.filter(e => (e.name + ' ' + e.content).toLowerCase().includes(q)) : list.filter(e => !onlyOn || wiOn(book, e));
            const n = list.filter(e => wiOn(book, e)).length;
            card.innerHTML = `<div class="pp-wi-tools"><button type="button" class="pp-pill" data-a="all">全开</button><button type="button" class="pp-pill" data-a="none">全关</button><button type="button" class="pp-pill" data-a="st">跟酒馆一致</button><button type="button" class="pp-pill" data-a="on">${onlyOn ? '显示全部' : '只看开着的'}</button><span>已开 ${n}/${list.length}</span></div>` + (shown.length ? '' : '<p class="pp-wi-empty">' + (q ? '没有匹配的条目' : '没有开着的条目') + '</p>') + shown.map(e => `<label class="pp-wi-ck pp-wi-e"><input type="checkbox" data-u="${esc(e.uid)}" ${wiOn(book, e) ? 'checked' : ''}><i></i><span><b>${esc(e.name)}${e.constant ? '（常驻）' : ''}${e.disable ? '（酒馆里已禁用）' : ''}</b><small>${esc(clip(e.content.replace(/\s+/g, ' '), 50))}</small></span></label>`).join('');
            card.querySelectorAll('input[data-u]').forEach(i => i.addEventListener('change', () => { wiSet(book, i.dataset.u, i.checked); saveSettings(); draw(); }));
            card.querySelectorAll('.pp-wi-tools button').forEach(b => b.addEventListener('click', () => { const a = b.dataset.a; if (a === 'on') { onlyOn = !onlyOn; draw(); return; } if (a === 'st') s.wi.ov[book] = {}; else list.forEach(e => wiSet(book, e.uid, a === 'all')); saveSettings(); draw(); }));
        };
        draw(); eq.addEventListener('input', draw);
    });
}

/* ===== 62_plus.js ===== */
/* ---------------- 1.6.0：收藏夹 / 长按翻译朗读收藏 / 主题商店 / 成就 / 今日运势 / 在线状态 / 推荐群聊 / TA的通讯录 / 骚扰拦截 / 节日限定 ----------------
 * 所有 AI 生成都是「打开页面或点按钮时」才做，结果缓存在 D 里；不在后台自己生成。
 */
const P6_DAY = () => today();

/* ========== 成就 ========== */
const ACH = [
    ['msg1', '初次搭话', '第一次在手机上发出消息'],
    ['call1', '听见你的声音', '第一次语音通话'],
    ['hb1', '手气不错', '第一次拆红包'],
    ['gift1', '心意送达', '第一次送礼物'],
    ['group1', '拉个小群', '第一次发起群聊'],
    ['fav1', '收藏家', '第一次收藏消息'],
    ['tr1', '翻译官', '第一次用长按「翻译」'],
    ['tts1', '念给你听', '第一次用长按「朗读」'],
    ['theme1', '焕然一新', '第一次换手机主题'],
    ['fortune1', '今日宜心动', '第一次看角色的今日运势'],
    ['book1', '偷看通讯录', '第一次翻看TA的通讯录'],
    ['fest1', '节日快乐', '第一次收到节日 / 生日祝福'],
    ['intim100', '渐入佳境', '和某个人的亲密度达到 100'],
    ['intim520', '520', '和某个人的亲密度达到 520'],
    ['intimmax', '亲密度满分', '和某个人的亲密度达到 1000（满分）'],
];
const ACH_COIN = 5;
const INTIM_FULL = 1000;
function achOf() { if (!D.ach || typeof D.ach !== 'object') D.ach = {}; return D.ach; }
function achHas(k) { return !!(D && achOf()[k]); }
function achUnlock(k) {
    if (!D || achHas(k)) return false;
    const a = ACH.find(x => x[0] === k); if (!a) return false;
    achOf()[k] = Date.now(); D.coins = (+D.coins || 0) + ACH_COIN; saveData();
    try { if (root) { const t = el(`<div class="pp-toast pp-ach-toast"><span>🏆 解锁成就「${esc(a[1])}」 +${ACH_COIN}金币</span></div>`); root.querySelector('.pp-screen').appendChild(t); requestAnimationFrame(() => t.classList.add('pp-in')); setTimeout(() => t.classList.remove('pp-in'), 2600); setTimeout(() => t.remove(), 2900); } } catch (e) { /* ignore */ }
    return true;
}
function achIntim(id) { const v = intimOf(id); if (v >= 100) achUnlock('intim100'); if (v >= 520) achUnlock('intim520'); if (v >= INTIM_FULL) achUnlock('intimmax'); }
function achScan() { try { Object.keys(D.intim || {}).forEach(achIntim); if (Object.values(D.gifts || {}).some(o => o && Object.keys(o).length)) achUnlock('gift1'); } catch (e) { /* ignore */ } }
function openAchievements() {
    push(pg => {
        pg.classList.add('pp-gray');
        const n = ACH.filter(a => achHas(a[0])).length;
        pg.innerHTML = `${header('成就')}<div class="pp-scroll"><div class="pp-ach-top"><b>${n}</b><span>/ ${ACH.length} 已解锁 · 每个成就奖励 ${ACH_COIN} 金币</span></div><div class="pp-ach-list">${ACH.map(([k, nm, ds]) => { const t = achOf()[k]; return `<div class="pp-ach-i ${t ? 'pp-on' : ''}"><i>${t ? '🏆' : '🔒'}</i><div><b>${esc(nm)}</b><span>${esc(ds)}</span>${t ? `<small>${esc(tlDate(t))}</small>` : ''}</div></div>`; }).join('')}</div></div>`;
        bindBack(pg);
    });
}

/* ========== 收藏夹 ========== */
function favOf() { if (!Array.isArray(D.fav)) D.fav = []; return D.fav; }
function favHas(x) { return !!(x && x.id && favOf().some(f => f.mid === x.id)); }
function favToggle(x, c) {
    const id = msgId(x);
    if (favHas(x)) { D.fav = favOf().filter(f => f.mid !== id); saveData(); toast('已取消收藏'); return; }
    favOf().unshift({ id: uid(), mid: id, cid: c.id, chat: c.group ? c.name : dn(c), from: nmOf(x, c), k: x.k || 'text', text: x.text || previewOf(x), tr: x.tr || '', src: x.src || '', tm: x.tm || '', at: Date.now() });
    saveData(); toast('已收藏'); achUnlock('fav1');
}
function openFavorites() {
    push(pg => {
        pg.classList.add('pp-gray');
        let f = 'all';
        const draw = () => {
            const all = favOf(); const ls = all.filter(x => f === 'all' || (f === 'img' ? x.k === 'img' : x.k !== 'img'));
            pg.innerHTML = `${header('收藏夹')}<div class="pp-fav-tabs">${[['all', '全部'], ['text', '消息'], ['img', '图片']].map(([k, n]) => `<button type="button" class="pp-fav-t ${f === k ? 'pp-on' : ''}" data-k="${k}">${n}</button>`).join('')}</div><div class="pp-scroll"><div class="pp-fav-list">${ls.map(x => `<div class="pp-fav-i" data-id="${x.id}" role="button"><div class="pp-fav-h"><b>${esc(x.from || '')}</b><small>${esc(x.chat || '')} · ${esc(tlDate(x.at))}</small><button type="button" class="pp-ib pp-fav-x" aria-label="移除">✕</button></div>${x.k === 'img' ? (x.src ? `<div class="pp-fav-img"><img src="${esc(x.src)}" alt=""></div>` : `<div class="pp-fav-img pp-fav-ph">📷 ${esc(x.text || '图片')}</div>`) : `<p>${esc(x.k === 'text' || !x.k ? x.text : previewOf(x) + (x.text && previewOf(x) !== x.text ? ' ' + x.text : ''))}</p>`}${x.tr ? `<p class="pp-fav-tr">${esc(x.tr)}</p>` : ''}</div>`).join('') || '<div class="pp-empty2">还没有收藏<br>聊天里长按气泡 →「收藏」</div>'}</div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-fav-t').forEach(b => b.addEventListener('click', () => { f = b.dataset.k; draw(); }));
            pg.querySelectorAll('.pp-fav-i').forEach(b => b.addEventListener('click', e => {
                const it = favOf().find(x => x.id === b.dataset.id); if (!it) return;
                if (e.target.closest('.pp-fav-x')) { D.fav = favOf().filter(x => x !== it); saveData(); toast('已移除'); draw(); return; }
                const c = findChat(it.cid); if (!c) return toast('这个聊天已经不在了');
                openChat(c);
                setTimeout(() => { const top = stack[stack.length - 1]; const i = (c.log || []).findIndex(m => m.id === it.mid); if (top && top.el._jump && i >= 0) top.el._jump(i); else if (i < 0) toast('原消息已经不在了'); }, 450);
            }));
        };
        draw();
    });
}

/* ========== 长按：翻译 / 朗读 / 收藏 ========== */
function msgSpeaker(x, c) { if (x.me) return personById('owner'); if (c.group) return personByName(x.from) || null; return c; }
const TTS_LANG = { 'ko': 'ko-KR', 'ja': 'ja-JP', 'en-us': 'en-US', 'en-gb': 'en-GB', 'en-au': 'en-AU', 'fr': 'fr-FR', 'de': 'de-DE', 'es': 'es-ES', 'ru': 'ru-RU', 'th': 'th-TH', 'vi': 'vi-VN', 'it': 'it-IT', 'pt': 'pt-PT', 'pt-br': 'pt-BR', 'yue': 'zh-HK', 'zh-tw': 'zh-TW' };
function ttsLang(x, c) {
    const n = natOf(msgSpeaker(x, c));
    if (n && n.k && n.k !== 'custom') return TTS_LANG[n.k] || n.k;
    const t = String(x.text || '');
    if (/[\uac00-\ud7af]/.test(t)) return 'ko-KR'; if (/[\u3040-\u30ff]/.test(t)) return 'ja-JP'; if (/[\u0400-\u04ff]/.test(t)) return 'ru-RU';
    if (!isZh(t) && /[A-Za-z]/.test(t)) return 'en-US';
    return 'zh-CN';
}
function msgSpeak(x, c) {
    const ss = window.speechSynthesis; if (!ss || typeof SpeechSynthesisUtterance === 'undefined') return toast('这个浏览器不支持朗读');
    const t = String(x.text || '').trim(); if (!t) return toast('这条没有可以朗读的文字');
    try {
        ss.cancel();
        const u = new SpeechSynthesisUtterance(t); u.lang = ttsLang(x, c); u.rate = 1;
        const v = (ss.getVoices() || []).find(v => v.lang && v.lang.toLowerCase().indexOf(u.lang.toLowerCase().slice(0, 2)) === 0); if (v) u.voice = v;
        ss.speak(u); toast('正在朗读…'); achUnlock('tts1');
    } catch (e) { toast('朗读失败'); }
}
async function msgTranslate(x, c, redraw) {
    if (x.tr) { if (x.trHide) { delete x.trHide; saveData(); } if (biOn()) redraw(); else dialog({ title: '翻译', text: x.tr, cancel: false, ok: '好的' }); achUnlock('tr1'); return; }
    const t = String(x.text || '').trim(); if (!t) return toast('这条没有可以翻译的文字');
    const n = natOf(msgSpeaker(x, c)) || (c.group ? null : natOf(c));
    const to = isZh(t) ? (n ? n.lang : '') : '简体中文';
    if (!to) return toast('这条已经是中文了');
    toast('翻译中…');
    try {
        const r = await once('tr:' + msgId(x), () => llm('你是专业翻译。只输出译文本身，不要解释、不要引号、不要任何其他文字。', `把下面这条聊天消息翻译成${to}，保持口语和原来的语气：\n${t}`, 400));
        const tr = String(r || '').replace(/^["“「]|["”」]$/g, '').trim(); if (!tr) throw new Error('没有翻译出来');
        x.tr = tr; delete x.trHide; saveData(); achUnlock('tr1');
        if (biOn()) redraw(); else dialog({ title: '翻译', text: tr, cancel: false, ok: '好的' });
    } catch (e) { toast('翻译失败：' + (e.message || e)); }
}
function ppMsgExtra(x, c, redraw) {
    const it = [];
    const txt = !!x.text && ['text', 'img', 'voice', undefined, ''].indexOf(x.k) >= 0;
    if (txt) it.push({ label: x.tr ? '翻译（显示译文）' : '翻译', fn: () => msgTranslate(x, c, redraw) });
    if (txt) it.push({ label: '朗读', fn: () => msgSpeak(x, c) });
    it.push({ label: favHas(x) ? '取消收藏' : '收藏', fn: () => favToggle(x, c) });
    return it;
}

/* ========== 主题商店 ========== */
// [键, 名字, 金币价, 亲密度（任一人物达到即可免费兑换）, 日间{bg 页面底, bar 标签栏, acc 主色, on 选中字色, chat 聊天底}, 夜间{...}]
const THEMES = [
    ['def', '柠檬黄（默认）', 0, 0, null, null],
    ['sakura', '樱花粉', 30, 0, { bg: '#fff3f6', bar: '#ffe8ee', acc: '#ffc2d1', on: '#d9587e', chat: '#f6d9e1' }, { bg: '#2a1f24', bar: '#30232a', acc: '#f4b3c4', on: '#ff9fbb', chat: '#3a2a31' }],
    ['ocean', '海盐蓝', 30, 0, { bg: '#f1f7fc', bar: '#e3eef8', acc: '#b9dcf5', on: '#2f7fc1', chat: '#c9dcec' }, { bg: '#1b232c', bar: '#1f2a35', acc: '#9fcbea', on: '#7cc0f2', chat: '#22303d' }],
    ['mint', '薄荷绿', 40, 0, { bg: '#f0faf5', bar: '#e0f3ea', acc: '#bfe8d3', on: '#2e9a6a', chat: '#cfe6da' }, { bg: '#1a2621', bar: '#1e2c26', acc: '#a6dcc1', on: '#6fd3a4', chat: '#21332b' }],
    ['caramel', '焦糖奶茶', 50, 0, { bg: '#faf4ec', bar: '#f2e7d8', acc: '#ecd2ae', on: '#a8743c', chat: '#e3d3bf' }, { bg: '#28211b', bar: '#2f261e', acc: '#dcbf95', on: '#e2b07a', chat: '#352b22' }],
    ['lav', '薰衣草', 60, 100, { bg: '#f6f3fc', bar: '#ece6f8', acc: '#d6c8f2', on: '#7a5cc4', chat: '#dcd3ee' }, { bg: '#221f2b', bar: '#282433', acc: '#c4b3ea', on: '#b39cf0', chat: '#2c2838' }],
    ['ink', '墨夜', 80, 200, { bg: '#eef0f4', bar: '#e2e5ec', acc: '#b9c6de', on: '#3c4f78', chat: '#c3cad8' }, { bg: '#121418', bar: '#16191e', acc: '#93a6cc', on: '#a9bdf0', chat: '#181c23' }],
];
function themeOf() { if (!D.theme || typeof D.theme !== 'object') D.theme = { own: ['def'], cur: 'def' }; if (!Array.isArray(D.theme.own)) D.theme.own = ['def']; return D.theme; }
function themeCSS() {
    const acc = ['.pp-ypill', '.pp-ybtn', '.pp-dlg-ok', '.pp-buy-b', '.pp-btn2.pp-yellow', '.pp-selbar .pp-sb-go', '.pp-follow', '.pp-ci-reply', '.pp-switch input:checked + i', '.pp-th-buy'];
    return THEMES.filter(t => t[4]).map(([k, , , , L, N]) => {
        const r = (dark, sel) => sel.split(',').map(s => `#pp-root${dark ? '.pp-dark' : ''}.pp-th-${k} ${s.trim()}`).join(', ');
        const one = (dk, v) => `${r(dk, '.pp-tabpage, .pp-page.pp-gray')} { background-color: ${v.bg} !important; }
${r(dk, '.pp-tabbar')} { background-color: ${v.bar} !important; }
${r(dk, '.pp-tab.pp-on, .pp-tab.pp-on span')} { color: ${v.on} !important; }
${r(dk, '.pp-chatpage:not(.pp-hasbg):not(.pp-dyn)')} { background: ${v.chat} !important; }
${r(dk, '.pp-chatpage:not([class*="pp-skin-"]) .pp-msg.pp-r .pp-bb')} { background: ${v.acc} !important; }
${r(dk, acc.join(','))} { background-color: ${v.acc} !important; border-color: ${v.acc} !important; }`;
        return one(false, L) + '\n' + one(true, N);
    }).join('\n');
}
function themeApply() {
    if (!root || !D) return;
    if (!document.getElementById('pp-theme-css')) { const s = document.createElement('style'); s.id = 'pp-theme-css'; s.textContent = themeCSS(); document.head.appendChild(s); }
    THEMES.forEach(t => root.classList.remove('pp-th-' + t[0]));
    if (S().mh) return;   // 1.7.0 用了「美化」时，主题商店的配色不叠到聊天页上
    const k = themeOf().cur; if (k && k !== 'def' && THEMES.some(t => t[0] === k)) root.classList.add('pp-th-' + k);
}
function maxIntim() { return Math.max(0, ...Object.values(D.intim || {}).map(v => +v || 0)); }
function openThemeShop() {
    push(pg => {
        pg.classList.add('pp-gray');
        const draw = () => {
            const th = themeOf(), mi = maxIntim();
            const sw = t => { const L = t[4] || { bg: '#f6f6f6', bar: '#f7f7f7', acc: '#fde55b', chat: '#b2c3d3' }, N = t[5] || { bg: '#1c1c1e', acc: '#fde55b', chat: '#2a2a2c' }; return `<div class="pp-th-sw"><span style="background:${L.bg}"><i style="background:${L.chat}"></i><em style="background:${L.acc}"></em></span><span style="background:${N.bg}"><i style="background:${N.chat}"></i><em style="background:${N.acc}"></em></span></div>`; };
            pg.innerHTML = `${header('主题商店', { right: `<span class="pp-coin-pill">${coinSvg()}<b>${D.coins}</b></span>` })}<div class="pp-scroll"><p class="pp-th-tip">整套手机配色（页面、标签栏、聊天底色、自己的气泡、按钮）。每款都有日间 / 夜间两套。用金币买，或任一人物亲密度达到要求免费兑换。联系人单独设的气泡皮肤和聊天背景优先。</p><div class="pp-th-list">${THEMES.map(t => {
                const [k, nm, price, need] = t; const own = th.own.includes(k) || k === 'def'; const cur = th.cur === k || (!th.cur && k === 'def');
                const btn = cur ? '<button type="button" class="pp-th-b pp-th-cur" disabled>使用中</button>' : own ? `<button type="button" class="pp-th-b pp-th-use" data-k="${k}">使用</button>` : `<button type="button" class="pp-th-b pp-th-buy" data-k="${k}">${price}金币</button>${need ? `<button type="button" class="pp-th-b pp-th-int ${mi >= need ? '' : 'pp-dis'}" data-k="${k}">亲密度${need}兑换</button>` : ''}`;
                return `<div class="pp-th-i ${cur ? 'pp-on' : ''}">${sw(t)}<div class="pp-th-m"><b>${esc(nm)}</b><span>${own ? '已拥有' : need ? `${price} 金币 · 或亲密度 ${need}` : `${price} 金币`}</span></div><div class="pp-th-bs">${btn}</div></div>`;
            }).join('')}</div></div>`;
            bindBack(pg);
            pg.querySelectorAll('.pp-th-use').forEach(b => b.addEventListener('click', () => { themeOf().cur = b.dataset.k; saveData(); themeApply(); achUnlock('theme1'); toast('已换上主题'); draw(); }));
            pg.querySelectorAll('.pp-th-buy').forEach(b => b.addEventListener('click', async () => {
                const t = THEMES.find(x => x[0] === b.dataset.k); if (!t) return;
                if ((+D.coins || 0) < t[2]) { toast('金币不足，去福利屋打卡或充值'); return openBuyCoins(draw); }
                const ok = await dialog({ title: '购买主题', text: `花 ${t[2]} 金币购买「${t[1]}」并立即使用？`, ok: '购买' }); if (!ok) return;
                D.coins -= t[2]; const th = themeOf(); if (!th.own.includes(t[0])) th.own.push(t[0]); th.cur = t[0]; saveData(); themeApply(); achUnlock('theme1'); toast('购买成功，已换上'); draw(); refreshTab();
            }));
            pg.querySelectorAll('.pp-th-int').forEach(b => b.addEventListener('click', () => {
                const t = THEMES.find(x => x[0] === b.dataset.k); if (!t) return;
                if (maxIntim() < t[3]) return toast(`需要和某个人物的亲密度达到 ${t[3]}（现在最高 ${maxIntim()}）`);
                const th = themeOf(); if (!th.own.includes(t[0])) th.own.push(t[0]); th.cur = t[0]; saveData(); themeApply(); achUnlock('theme1'); toast('兑换成功，已换上'); draw();
            }));
        };
        draw();
    });
}

/* ========== 今日运势（每人每天最多 AI 生成一次；没生成前显示模板） ========== */
const FT_SAY = ['今天适合主动一点，憋着的话说出来会有好结果', '小心说错话，回消息前多看一眼', '会有一个意外的小惊喜，留意手机', '状态在线，做什么都顺', '有点累，记得早点休息', '适合和重要的人好好聊聊', '财运小涨，可以奖励自己一杯奶茶', '容易想太多，别把小事放心上', '今天的好运藏在一句晚安里', '适合整理心情，也适合整理房间'];
const FT_DO = ['发消息', '早睡', '散步', '喝热水', '听歌', '吃甜食', '打电话', '拍照', '收拾房间', '看电影'];
const FT_DONT = ['熬夜', '冲动消费', '已读不回', '吵架', '喝冰的', '翻旧账', '赖床', '乱发脾气'];
const FT_COLOR = ['樱花粉', '天空蓝', '薄荷绿', '奶油白', '雾霾紫', '柠檬黄', '焦糖棕', '酒红'];
function ftTemplate(p) {
    const h = hash(p.id + '|' + P6_DAY()), g = i => 1 + (Math.floor(h / Math.pow(5, i)) % 5);
    return { d: P6_DAY(), ai: 0, all: Math.max(2, g(0)), love: g(1), work: g(2), money: g(3), color: FT_COLOR[h % FT_COLOR.length], num: String(1 + h % 9), item: '', say: FT_SAY[h % FT_SAY.length], do: FT_DO[(h >> 3) % FT_DO.length], dont: FT_DONT[(h >> 5) % FT_DONT.length] };
}
function ftOf(p) { const f = (D.fortune || {})[p.id]; return f && f.d === P6_DAY() ? f : ftTemplate(p); }
async function genFortune(p) {
    const j = await llmJSON(baseSystem(p), `为${personBrief(p)}写今天（${P6_DAY()}）的「今日运势」小卡片：要完全贴合TA的人设、身份、性格和最近的处境（比如TA最近在忙的事、和身边人的关系），解读可以带一点TA自己会有的口吻。这张卡片在「${worldOwn(p)}」自己的手机上，是${worldOwn(p)}今天的运势（不是别人的），提到「${worldTgt(p)}」时用第三人称。
JSON：{"all":1到5的整数(综合),"love":1到5,"work":1到5,"money":1到5,"color":"幸运色","num":"幸运数字","item":"幸运物(贴合人设)","say":"运势解读，40字以内","do":"宜（几个字）","dont":"忌（几个字）"}`, 600, modelOf(p));
    const n = v => clamp(Math.round(+v || 3), 1, 5);
    const f = { d: P6_DAY(), ai: 1, all: n(j.all), love: n(j.love), work: n(j.work), money: n(j.money), color: clip(j.color || '', 8), num: clip(String(j.num || ''), 4), item: clip(j.item || '', 12), say: clip(stripNarr(j.say || ''), 60), do: clip(j.do || '', 10), dont: clip(j.dont || '', 10) };
    D.fortune = D.fortune || {}; D.fortune[p.id] = f; saveData();
    return f;
}
function ftStars(n) { return '★★★★★'.slice(0, n) + '<i>' + '★★★★★'.slice(n) + '</i>'; }
function fortuneHTML(p) {
    const f = ftOf(p);
    return `<div class="pp-ft"><div class="pp-ft-h"><b>今日运势</b><small>${esc(P6_DAY())}${f.ai ? ' · 专属解读' : ''}</small>${f.ai ? '' : '<button type="button" class="pp-ft-go">✨ 专属解读</button>'}</div><div class="pp-ft-r"><span>综合 <em>${ftStars(f.all)}</em></span><span>爱情 <em>${ftStars(f.love)}</em></span><span>事业 <em>${ftStars(f.work)}</em></span><span>财运 <em>${ftStars(f.money)}</em></span></div><p class="pp-ft-say">${esc(f.say)}</p><div class="pp-ft-t"><span>幸运色 ${esc(f.color)}</span><span>幸运数字 ${esc(f.num)}</span>${f.item ? `<span>幸运物 ${esc(f.item)}</span>` : ''}<span>宜 ${esc(f.do)}</span><span>忌 ${esc(f.dont)}</span></div></div>`;
}
function fortuneMount(p, body) {
    if (!p || p.group) return;
    const box = el(`<div class="pp-ft-wrap">${fortuneHTML(p)}</div>`);
    const anchor = body.querySelector('.pp-wbar'); if (anchor) anchor.parentNode.insertBefore(box, anchor); else body.prepend(box);
    achUnlock('fortune1');
    const bind = () => { const b = box.querySelector('.pp-ft-go'); if (!b) return; b.addEventListener('click', async () => {
        b.disabled = true; b.textContent = '生成中…';
        try { await once('ft:' + p.id, () => genFortune(p)); } catch (e) { toast('生成失败：' + (e.message || e)); }
        if (box.isConnected) { box.innerHTML = fortuneHTML(p); bind(); }
    }); };
    bind();
}

/* ========== 在线状态（不调用 API：按时间 / 最近聊天 / 线下剧情自动变化） ========== */
const ST_K = { on: '在线', busy: '忙碌', away: '离开', inv: '隐身' };
function ppStatus(c) {
    if (!c || c.group || c.isUser || isOwnerP(c) || !D) return null;
    if (isBlocked(c)) return { k: 'inv', why: '你把TA拉黑了，看不到TA的状态' };
    const now = Date.now(), p = zParts(), h = p.h;
    const lastThem = [...(c.log || [])].reverse().find(x => x.t === 'msg');
    if (c.lastAt && now - c.lastAt < 10 * 60e3 && lastThem && !lastThem.me) return { k: 'on', why: '刚刚还在和你聊天' };
    try { if (followOn() && String(c.name || '').length >= 2) { const tx = stMsgs().slice(-3).map(m => m.mes).join('\n'); if (tx.indexOf(c.name) >= 0) return { k: 'on', why: '线下剧情里刚出现过' }; } } catch (e) { /* ignore */ }
    const r = hash(c.id + '|' + P6_DAY() + '|' + Math.floor(h / 3)) % 100;
    const wd = new Date().getDay(), work = wd >= 1 && wd <= 5 && ((h >= 9 && h < 12) || (h >= 14 && h < 18));
    if (h < 7) return r < 55 ? { k: 'away', why: '夜深了，TA可能已经睡了' } : r < 80 ? { k: 'inv', why: '深夜隐身中' } : { k: 'on', why: '还在熬夜' };
    if (work) return r < 45 ? { k: 'busy', why: '工作 / 上课时间' } : r < 80 ? { k: 'on', why: '摸鱼看手机中' } : r < 92 ? { k: 'away', why: '暂时离开了' } : { k: 'inv', why: '隐身中' };
    return r < 62 ? { k: 'on', why: '正在刷手机' } : r < 80 ? { k: 'away', why: '暂时离开了' } : r < 90 ? { k: 'busy', why: '在忙自己的事' } : { k: 'inv', why: '隐身中' };
}
const ST_DELAY = { on: 0, busy: 1500, away: 2500, inv: 800 };
function stTagHTML(s) { return s ? `<span class="pp-sttag pp-sd-${s.k}" role="button"><i></i>${ST_K[s.k]}</span>` : ''; }
function stShow(c) { const s = ppStatus(c); if (!s) return; dialog({ title: `${dn(c)} · ${ST_K[s.k]}`, text: `${s.why}。\n状态会按时间、最近的聊天和线下剧情自动变化；忙碌 / 离开时TA回复会稍慢一点。`, cancel: false, ok: '知道了' }); }

/* ========== 推荐群聊（点开才生成，一键创建） ========== */
async function genGroupRec() {
    const cs = (D.contacts || []).filter(c => !c.group);
    if (cs.length < 2) throw new Error('联系人太少，没法推荐群聊');
    const ch = curChar() || { name: 'TA' };
    const j = await llmJSON(baseSystem(null), `${ch.name}的联系人：\n${cs.map(c => `- ${c.name}（${c.isUser ? '就是' + userName() + '本人' : (c.relation || '联系人')}${c.intro ? '，' + clip(c.intro, 30) : ''}）`).join('\n')}
已有的群：${(D.groups || []).map(g => g.name).join('、') || '无'}
根据这些人的人设和彼此的关系，推荐 3-4 个「${ch.name}」手机里很可能会有、但还没有的群聊（不要和已有的群重复），每个群 2-6 个成员（只能从上面的联系人里选，写名字）。owner 是群主：写“我”表示${ch.name}自己建，或写某个成员的名字。
JSON 数组：[{"name":"群名","members":["成员名"],"owner":"我或成员名","why":"为什么会有这个群，20字以内"}]`, 900);
    const names = new Set(cs.map(c => c.name));
    const list = (Array.isArray(j) ? j : (j.list || j.items || [])).map(x => ({ name: clip(String(x.name || '').trim(), 16), members: [...new Set((x.members || []).map(m => String(m).trim()).filter(m => names.has(m)))], owner: String(x.owner || '我').trim(), why: clip(String(x.why || ''), 30) })).filter(x => x.name && x.members.length >= 2);
    if (!list.length) throw new Error('没有推荐出合适的群聊');
    D.gRec = { at: Date.now(), list }; saveData();
    return list;
}
function openGroupRec() {
    if (!D.contacts) return toast('联系人还在生成中');
    push(pg => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('推荐群聊', { right: '<button type="button" class="pp-ib pp-grec-re" aria-label="换一批">' + I.refresh + '</button>' })}<div class="pp-scroll"><div class="pp-grec"></div></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-grec');
        const draw = () => {
            const ls = (D.gRec && D.gRec.list) || [];
            box.innerHTML = `<p class="pp-th-tip">按联系人的人设和关系推荐，点「一键创建」直接建群（右上角换一批会重新生成）。</p>` + ls.map((x, i) => { const made = (D.groups || []).some(g => g.name === x.name); const own = x.owner && x.owner !== '我' && x.members.includes(x.owner) ? x.owner : ''; return `<div class="pp-grec-i"><div class="pp-grec-h"><b>${esc(x.name)}</b><small>${own ? `群主：${esc(dnName(own))}` : '群主：我'}</small></div><p>${esc(x.why)}</p><div class="pp-grec-m">${x.members.map(m => `<span>${avatarHTML(personForName(m), 'pp-av20')}${esc(dnName(m))}</span>`).join('')}</div><button type="button" class="pp-ypill pp-grec-go" data-i="${i}" ${made ? 'disabled' : ''}>${made ? '已创建' : '一键创建'}</button></div>`; }).join('');
            box.querySelectorAll('.pp-grec-go').forEach(b => b.addEventListener('click', () => {
                const x = ls[+b.dataset.i]; if (!x) return;
                const own = x.owner && x.owner !== '我' && x.members.includes(x.owner) && !(personByName(x.owner) || {}).isUser ? x.owner : GME;
                pop(); setTimeout(() => { gNewDone(x.name, x.members, own); }, 280);
            }));
        };
        pg.querySelector('.pp-grec-re').addEventListener('click', () => { D.gRec = null; lazy(box, () => !!(D.gRec && D.gRec.list && D.gRec.list.length), () => once('grec', genGroupRec), draw, 'text'); });
        lazy(box, () => !!(D.gRec && D.gRec.list && D.gRec.list.length), () => once('grec', genGroupRec), draw, 'text');
    });
}

/* ========== TA的通讯录：TA给每个人的备注 + 分组；骚扰拦截 ========== */
const BOOK_G = ['特殊', '家人', '同事', '同学', '朋友'];
function bookOf() { if (!D.taBook || typeof D.taBook !== 'object') D.taBook = { rm: {}, grp: {} }; const b = D.taBook; b.rm = b.rm || {}; b.grp = b.grp || {}; return b; }
function bookGuess(c) {
    if (c.isUser) return '特殊';
    const r = (c.relation || '') + ' ' + (c.intro || '');
    if (/妈|爸|母亲|父亲|哥|姐|弟|妹|家人|叔|姨|舅|姑|奶奶|爷爷|外婆|外公|表|堂/.test(r)) return '家人';
    if (/同事|老板|上司|领导|经理|下属|助理|客户|队长|队友|搭档|总监|主管/.test(r)) return '同事';
    if (/同学|室友|学长|学姐|学弟|学妹|老师|班|校友|导师/.test(r)) return '同学';
    return '朋友';
}
function bookRemark(c) { const b = bookOf(); return b.rm[c.name] || (c.isUser ? c.name : c.name); }
function bookGroup(c) { const g = bookOf().grp[c.name]; return BOOK_G.includes(g) ? g : bookGuess(c); }
async function genBook() {
    const cs = (D.contacts || []).filter(c => !c.group); if (!cs.length) throw new Error('还没有联系人');
    const ch = curChar() || { name: 'TA' };
    const j = await llmJSON(baseSystem(null), `下面是「${ch.name}」手机通讯录里的人：\n${cs.map(c => `- ${c.name}（${c.isUser ? `就是${userName()}本人，${ch.name}给TA的备注已经定好是「${c.name}」` : (c.relation || '联系人')}${c.intro ? '，' + clip(c.intro, 30) : ''}）`).join('\n')}
写出「${ch.name}」在自己手机通讯录里给每个人存的备注名（要像真人存的：可以是昵称、外号、带emoji、带职务、阴阳怪气或很亲昵，完全符合${ch.name}的性格和与对方的关系），并把每个人分到一个分组：特殊（特别在意的人）/ 家人 / 同事 / 同学 / 朋友。
JSON 数组：[{"name":"原名","remark":"备注名(12字以内)","group":"分组"}]`, 1200);
    const b = bookOf(); const names = new Set(cs.map(c => c.name));
    (Array.isArray(j) ? j : (j.list || j.items || [])).forEach(x => { const n = String((x && x.name) || '').trim(); if (!names.has(n)) return; const p = cs.find(c => c.name === n); if (x.remark && !(p && p.isUser) && !(b.rmEdit || {})[n]) b.rm[n] = clip(String(x.remark).trim(), 12); if (BOOK_G.includes(x.group) && !(b.grpEdit || {})[n]) b.grp[n] = x.group; });
    b.at = Date.now(); saveData();
}
function openTaBook() {
    if (!D.contacts) return toast('联系人还在生成中');
    achUnlock('book1');
    push(pg => {
        pg.classList.add('pp-gray');
        const ch = curChar() || { name: 'TA' };
        pg.innerHTML = `${header(`${esc(ch.name)}的通讯录`, { right: `<button type="button" class="pp-ib pp-bk-menu" aria-label="菜单">${I.menu}</button>` })}<div class="pp-scroll"><div class="pp-bk"></div></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-bk');
        const draw = () => {
            const cs = (D.contacts || []).filter(c => !c.group);
            const spam = D.taSpam ? (D.taSpam.calls || []).length + (D.taSpam.sms || []).length : 0;
            box.innerHTML = `<p class="pp-th-tip">这是${esc(ch.name)}手机里存的备注和分组${bookOf().at ? '' : '（还没生成专属备注，先按关系自动分组）'}。点一个人可以改备注、换分组。</p><button type="button" class="pp-bk-spam">🛡️ 骚扰拦截<span>${spam ? spam + ' 条' : '查看'}</span></button>` + BOOK_G.map(g => { const ls = cs.filter(c => bookGroup(c) === g); return ls.length ? `<div class="pp-bk-g"><h4>${g}<small>${ls.length}</small></h4>${ls.map(c => `<button type="button" class="pp-bk-i" data-n="${esc(c.name)}">${avatarHTML(c, 'pp-av38')}<div><b>${esc(bookRemark(c))}</b><span>${c.isUser ? '就是你' : esc(c.name + (c.relation ? ' · ' + c.relation : ''))}</span></div>${(() => { const s = ppStatus(c); return s ? `<i class="pp-sdot pp-sd-${s.k}"></i>` : ''; })()}</button>`).join('')}</div>` : ''; }).join('');
            box.querySelector('.pp-bk-spam').addEventListener('click', openTaSpam);
            box.querySelectorAll('.pp-bk-i').forEach(b => b.addEventListener('click', () => {
                const c = cs.find(x => x.name === b.dataset.n); if (!c) return;
                const bk = bookOf();
                actionSheet([
                    { label: '修改备注', fn: async () => { const r = await dialog({ title: `${ch.name}给「${c.name}」的备注`, fields: [{ k: 'v', val: bookRemark(c), ph: '留空恢复原名' }], ok: '保存' }); if (!r) return; if (c.isUser) { toast('给你的备注就是聊天里的名字，在聊天里改'); return; } if (r.v) bk.rm[c.name] = clip(r.v, 12); else delete bk.rm[c.name]; (bk.rmEdit = bk.rmEdit || {})[c.name] = 1; saveData(); draw(); } },
                    ...BOOK_G.filter(g => g !== bookGroup(c)).map(g => ({ label: `移到「${g}」`, fn: () => { bk.grp[c.name] = g; (bk.grpEdit = bk.grpEdit || {})[c.name] = 1; saveData(); draw(); } })),
                    { label: '打开聊天', fn: () => openChat(c) },
                ]);
            }));
        };
        pg.querySelector('.pp-bk-menu').addEventListener('click', () => actionSheet([
            { label: bookOf().at ? '重新生成备注和分组' : '生成专属备注和分组', fn: async () => { toast('正在生成…'); try { await once('book', genBook); toast('已生成'); } catch (e) { toast('生成失败：' + (e.message || e)); } if (pg.isConnected) draw(); } },
            { label: '骚扰拦截', fn: openTaSpam },
        ]));
        draw();
        // 第一次打开时生成一次（之后一直用缓存）
        if (!bookOf().at && !bookOf().fail) once('book', genBook).then(() => { if (pg.isConnected) draw(); }, e => { bookOf().fail = Date.now(); saveData(); console.warn('[捡手机] 通讯录', e); });
    });
}
function spamTemplate() {
    const h = hash((curChar() || {}).key || 'x'), num = i => `1${[3, 5, 7, 8, 9][(h + i) % 5]}${String((h * (i + 7)) % 1e9).padStart(9, '0')}`;
    return { calls: [['房产中介', 6], ['贷款推销', 3], ['疑似诈骗', 1], ['快递外卖', 2], ['广告推销', 4]].map(([tag, n], i) => ({ num: num(i), tag, n, time: i === 0 ? '今天' : `${i + 1}天前` })), sms: [{ num: '1069' + String(h % 1e8).padStart(8, '0'), text: '【某某贷】尊敬的用户，您有一笔5万元额度待领取，回T退订', time: '昨天' }, { num: num(9), text: '您的快递因地址不详无法派送，请点击链接补充信息', time: '3天前' }], tpl: 1 };
}
async function genSpam() {
    const ch = curChar() || { name: 'TA', desc: '' };
    const j = await llmJSON(`你在为「${ch.name}」的手机生成被手机管家拦截的骚扰电话和垃圾短信，要真实、生活化、符合TA的身份、所在城市和最近处境。\n【${ch.name}】${ch.desc || ''}`, `生成拦截记录。JSON：{"calls":[{"num":"号码","tag":"标记(如 房产中介/疑似诈骗/广告推销/骚扰电话/快递外卖，也可以是和TA身份有关的)","n":被拦截次数,"time":"如 今天 10:24 / 昨天 / 3天前"}](5-7条),"sms":[{"num":"号码","text":"短信内容","time":"时间"}](3-5条)}`, 900);
    const calls = (j.calls || []).slice(0, 8).map(x => ({ num: clip(String(x.num || ''), 16), tag: clip(String(x.tag || '骚扰电话'), 8), n: Math.max(1, +x.n || 1), time: clip(String(x.time || ''), 12) })).filter(x => x.num);
    const sms = (j.sms || []).slice(0, 6).map(x => ({ num: clip(String(x.num || ''), 16), text: clip(String(x.text || ''), 120), time: clip(String(x.time || ''), 12) })).filter(x => x.text);
    if (!calls.length && !sms.length) throw new Error('没有生成出内容');
    D.taSpam = { calls, sms, at: Date.now() }; saveData();
}
function openTaSpam() {
    push(pg => {
        pg.classList.add('pp-gray');
        pg.innerHTML = `${header('骚扰拦截', { right: '<button type="button" class="pp-ib pp-sp-re" aria-label="重新生成">' + I.refresh + '</button>' })}<div class="pp-scroll"><div class="pp-sp"></div></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-sp');
        const draw = () => { const s = D.taSpam || { calls: [], sms: [] }; box.innerHTML = `<div class="pp-sp-sum">已为你拦截 <b>${(s.calls || []).reduce((a, x) => a + (+x.n || 1), 0)}</b> 个骚扰电话、<b>${(s.sms || []).length}</b> 条垃圾短信${s.tpl ? '<small>（未连上 API，先显示示例）</small>' : ''}</div><h4 class="pp-sp-h">拦截电话</h4><div class="pp-sp-list">${(s.calls || []).map(x => `<div class="pp-sp-i"><i>📵</i><div><b>${esc(x.num)}</b><span class="pp-sp-tag">${esc(x.tag)}</span><small>被拦截 ${x.n} 次 · ${esc(x.time)}</small></div></div>`).join('')}</div><h4 class="pp-sp-h">拦截短信</h4><div class="pp-sp-list">${(s.sms || []).map(x => `<div class="pp-sp-i pp-sp-sms"><i>✉️</i><div><b>${esc(x.num)}<small>${esc(x.time)}</small></b><p>${esc(x.text)}</p></div></div>`).join('')}</div>`; };
        const run = () => lazy(box, () => !!D.taSpam, () => once('spam', genSpam).catch(e => { D.taSpam = spamTemplate(); saveData(); toast('生成失败，先显示示例：' + (e.message || e)); }), draw, 'text');
        pg.querySelector('.pp-sp-re').addEventListener('click', () => { D.taSpam = null; run(); });
        if (D.taSpam) draw(); else run();
    });
}

/* ========== 季节 / 节日 / 生日 ========== */
const FEST_SOLAR = { '1-1': '元旦', '2-14': '情人节', '3-8': '妇女节', '4-1': '愚人节', '5-1': '劳动节', '5-20': '520', '6-1': '儿童节', '10-1': '国庆节', '10-31': '万圣节前夜', '12-24': '平安夜', '12-25': '圣诞节', '12-31': '跨年夜' };
const FEST_LUNAR = { '1-1': '春节', '1-15': '元宵节', '5-5': '端午节', '7-7': '七夕', '8-15': '中秋节', '9-9': '重阳节' };
function lunarMD(y, mo, d) {
    try { const ps = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { timeZone: 'UTC', month: 'numeric', day: 'numeric' }).formatToParts(new Date(Date.UTC(y, mo - 1, d, 12))); const m = ps.find(x => x.type === 'month'), dd = ps.find(x => x.type === 'day'); if (!m || !dd || /闰|bis/i.test(m.value)) return ''; return parseInt(m.value, 10) + '-' + parseInt(dd.value, 10); } catch (e) { return ''; }
}
function festToday() {
    const p = zParts(), out = [];
    const s = FEST_SOLAR[p.mo + '-' + p.d]; if (s) out.push(s);
    const l = lunarMD(p.y, p.mo, p.d); if (l && FEST_LUNAR[l]) out.push(FEST_LUNAR[l]);
    const t = new Date(Date.UTC(p.y, p.mo - 1, p.d + 1, 12)); if (lunarMD(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()) === '1-1') out.push('除夕');
    return out;
}
function seasonNow() { const m = zParts().mo; return m >= 3 && m <= 5 ? '春天' : m >= 6 && m <= 8 ? '夏天' : m >= 9 && m <= 11 ? '秋天' : '冬天'; }
function bdayNames(c) {
    if (!D) return [];
    const r = [];
    try {
        if (bdayToday('owner')) r.push(`今天是「${(curChar() || {}).name || '机主'}」（这部手机的主人）的生日`);
        const u = (D.contacts || []).find(x => x.isUser); if (u && bdayToday(u.id)) r.push(`今天是${userName()}的生日`);
        if (c && !c.group && !c.isUser && !isOwnerP(c) && bdayToday(c.id)) r.push(`今天是「${c.name}」自己的生日`);
    } catch (e) { /* ignore */ }
    return r;
}
function festHint(c) {
    const f = festToday(), b = bdayNames(c);
    const parts = [`现在是${seasonNow()}`];
    if (f.length) parts.push(`今天是${f.join('、')}`);
    return `【季节·节日】${parts.concat(b).join('；')}。${f.length || b.length ? '聊天里可以自然地提到、送上祝福或聊相关的事（符合人设），不用每条都提。' : ''}`;
}
let festRunning = false;
async function festRun() {
    if (festRunning || !D || !Array.isArray(D.contacts) || !root || root.classList.contains('pp-hidden')) return;
    const fest = festToday(), day = P6_DAY();
    const st = D.festG && D.festG.d === day ? D.festG : (D.festG = { d: day, ids: [], fail: 0 });
    if (st.fail && Date.now() - st.fail < 30 * 60e3) return;
    const ownerB = bdayNames(null).length > 0;
    const pool = D.contacts.filter(c => aiSpeaker(c) && !isBlocked(c) && !st.ids.includes(c.id) && (c.log || []).length);
    const tg = pool.filter(c => fest.length || ownerB || bdayToday(c.id)).sort((a, b) => (bdayToday(b.id) - bdayToday(a.id)) || (intimOf(b.id) - intimOf(a.id))).slice(0, 3);
    if (!tg.length) return;
    festRunning = true; const key = DKEY;
    try {
        const ch = curChar() || { name: 'TA' };
        const pseudo = { group: true, name: '', members: tg.map(c => c.name) };
        const nr = natRule(pseudo, { noMe: true }) || langFallback();
        const t = await llm(baseSystem(null), `【节日 / 生日限定】${festHint(null)}
下面这些人今天会主动给「${ch.name}」发来一句特别的问候（各自私聊，互相看不到）：
${tg.map(c => `- 「${c.name}」（${c.relation || '联系人'}${c.intro ? '，' + clip(c.intro, 30) : ''}）${bdayToday(c.id) ? '，今天是TA自己的生日' : ''}；你们最近聊到：${clip(logToText(memLog(c).slice(-4), ch.name, c.name).replace(/\n/g, ' / '), 120)}`).join('\n')}
每人写 1-2 条消息，符合各自的人设、和${ch.name}的关系和最近剧情；说话人写各自的名字，不要写“我”的消息，不要发语音。
${(() => { const n = storyNote(); return n ? n + '\n' : ''; })()}${nr ? nr + '\n' : ''}${LOG_FORMAT}`, 900);
        if (DKEY !== key) return;
        const log = parseLog(t, [ch.name], { nat: natParseOpt(pseudo) }).filter(x => x.t === 'msg' && !x.me && x.k !== 'voice' && x.k !== 'recall' && TAGK.indexOf(x.k) < 0);
        let got = 0;
        for (const c of tg) {
            const mine = log.filter(x => x.from === c.name).slice(0, 2);
            st.ids.push(c.id);
            if (!mine.length) continue;
            const tm = phoneStamp(c);
            mine.forEach(x => { x.from = c.name; x.tm = tm; x.fest = 1; });
            c.log = c.log || []; c.log.push(...mine); delete c.rr;
            c.last = previewOf(mine[mine.length - 1]); c.time = tm; c.unread = (c.unread || 0) + mine.length;
            try { notifyMsgs(c, mine); } catch (e) { /* ignore */ }
            stack.forEach(e => { if (e.el._chatId === c.id && e.el._refresh) { c.unread = 0; try { e.el._refresh(); } catch (er) { /* ignore */ } } });
            got++;
        }
        saveData();
        if (got) { achUnlock('fest1'); if (!stack.length) refreshTab(); }
    } catch (e) { st.fail = Date.now(); saveData(); console.warn('[捡手机] 节日问候', e); }
    finally { festRunning = false; }
}

/* ========== 挂到已有功能上（包一层，不改原逻辑） ========== */
(() => {
    const _bump = bumpIntim;
    bumpIntim = function (id, k, n) { const r = _bump.apply(this, arguments); try { if (r && k === 'chat') achUnlock('msg1'); if (r) achIntim(id); } catch (e) { /* ignore */ } return r; };
    const _call = callRecord;
    callRecord = function (c, r) { const v = _call.apply(this, arguments); try { if (r && r.st === 'done') achUnlock('call1'); } catch (e) { /* ignore */ } return v; };
    const _wal = walAdd;
    walAdd = function (f, src, tm, ref) { const v = _wal.apply(this, arguments); try { if (String(ref || '').indexOf('hbget:') === 0) achUnlock('hb1'); } catch (e) { /* ignore */ } return v; };
    const _gift = recordGift;
    recordGift = function () { const v = _gift.apply(this, arguments); try { achUnlock('gift1'); } catch (e) { /* ignore */ } return v; };
    const _gc = gCreate;
    gCreate = function () { const g = _gc.apply(this, arguments); try { achUnlock('group1'); } catch (e) { /* ignore */ } return g; };
    const _base = baseSystem;
    baseSystem = function (c) { const s = _base.apply(this, arguments); try { return s + '\n\n' + festHint(c); } catch (e) { return s; } };
    const _reply = genReply;
    genReply = async function (c) { try { const s = !c.group && ppStatus(c); const ms = s ? ST_DELAY[s.k] || 0 : 0; if (ms) await sleep(ms); } catch (e) { /* ignore */ } return _reply.apply(this, arguments); };
    const _open = open;
    open = async function () { const r = await _open.apply(this, arguments); try { themeApply(); achScan(); setTimeout(() => { festRun().catch(() => {}); }, 3500); } catch (e) { /* ignore */ } return r; };
    const _oc = openChat;
    openChat = function (c) {
        const r = _oc.apply(this, arguments);
        try { const s = ppStatus(c); const top = stack[stack.length - 1]; const t = top && top.el.querySelector('.pp-hd-t'); if (s && t && !t.querySelector('.pp-sttag')) { t.insertAdjacentHTML('beforeend', stTagHTML(s)); t.querySelector('.pp-sttag').addEventListener('click', () => stShow(c)); } } catch (e) { /* ignore */ }
        return r;
    };
    const _dcl = drawChatList;
    drawChatList = function (box) {
        const r = _dcl.apply(this, arguments);
        try { box.querySelectorAll('.pp-ci[data-id]').forEach(b => { if (b.dataset.g) return; const c = (D.contacts || []).find(x => x.id === b.dataset.id); const s = ppStatus(c); const av = b.querySelector('.pp-ci-av'); if (s && av && !av.querySelector('.pp-sdot')) av.insertAdjacentHTML('beforeend', `<i class="pp-sdot pp-sd-${s.k}" title="${ST_K[s.k]}"></i>`); }); } catch (e) { /* ignore */ }
        return r;
    };
})();

/* ===== 63_lines.js ===== */
/* ---------------- 1.6.1 剧情线：同一个人可以有多条完全分开的剧情线（如 养父线 / 恋爱线） ----------------
 * c.lines = [{ id, name, rel, snap }]，c.line = 当前线 id。
 * 当前线的数据就放在原来的位置（c.log、D.intim[c.id]、D.world[c.id] …），所以其它功能都不用改；
 * 切换时把当前线的数据收进它的 snap，再把目标线的 snap 放回原位。没建过剧情线的人 = 只有「主线」，数据原样不动。
 * 共享（不分线）：头像 / 名字 / 母语 / 气泡皮肤 / 聊天背景 / 表情包等聊天设置（D.cset / D.skin / D.cbg）/ 大模型 / 免打扰 / 黑名单 / 生日。
 */
const LINE_CK = ['log', 'last', 'time', 'unread', 'rr', 'pins', 'tsrc', 'lastAt', 'sums', 'sumUpto', 'sumFail', 'memCut', 'stSig', 'stMin', 'stDate', 'hiFail', 'hiAt', 'gb'];
const LINE_DK = ['intim', 'mem', 'longMem', 'events', 'tl', 'album', 'albumDel', 'gifts', 'world', 'fortune', 'remark', 'met'];
// 和「你」有关的机主内容（只在你本人那条联系人的剧情线里分开）：TA的世界 / 运势 / 空间 / 朋友圈
const LINE_OK = ['world', 'fortune', 'intim', 'mem', 'events', 'tl', 'album'];
function linesOf(c) { return c && !c.group && Array.isArray(c.lines) && c.lines.length ? c.lines : null; }
function curLine(c) { const ls = linesOf(c); if (!ls) return null; return ls.find(l => l.id === c.line) || ls[0]; }
function lineTag(c) { const ls = linesOf(c); if (!ls || ls.length < 2) return ''; const l = curLine(c); return l ? l.name : ''; }
function lineTagHTML(c) { const t = lineTag(c); return t ? `<em class="pp-line-tag"> · ${esc(t)}</em>` : ''; }
function userContact() { return (D && D.contacts || []).find(c => c && c.isUser) || null; }
function lineChatFor(p) { if (!p) return null; if (isOwnerP(p)) return userContact(); return findChat(p.id) || p; }
function lineInit(c) { if (!linesOf(c)) { c.lines = [{ id: 'main', name: '主线', rel: '', snap: null }]; c.line = 'main'; } return c.lines; }
function lineSnap(c) {
    const s = { c: {}, d: {}, o: {}, g: {} };
    LINE_CK.forEach(k => { if (c[k] !== undefined) { s.c[k] = c[k]; delete c[k]; } });
    LINE_DK.forEach(k => { const m = D[k]; if (m && typeof m === 'object' && m[c.id] !== undefined) { s.d[k] = m[c.id]; delete m[c.id]; } });
    if (c.isUser) {
        LINE_OK.forEach(k => { const m = D[k]; if (m && typeof m === 'object' && m.owner !== undefined) { s.o[k] = m.owner; delete m.owner; } });
        s.g.space = D.space || {}; s.g.moments = D.moments; s.g.moKeep = D.moKeep;
        D.space = {}; D.moments = null; delete D.moKeep;
    }
    return s;
}
function lineRestore(c, s) {
    s = s || { c: {}, d: {}, o: {}, g: {} };
    Object.keys(s.c || {}).forEach(k => { c[k] = s.c[k]; });
    Object.keys(s.d || {}).forEach(k => { if (!D[k] || typeof D[k] !== 'object') D[k] = {}; D[k][c.id] = s.d[k]; });
    if (c.isUser) {
        Object.keys(s.o || {}).forEach(k => { if (!D[k] || typeof D[k] !== 'object') D[k] = {}; D[k].owner = s.o[k]; });
        const g = s.g || {}; D.space = g.space || {}; D.moments = g.moments === undefined ? null : g.moments; if (g.moKeep !== undefined) D.moKeep = g.moKeep;
    }
}
function lineBusy(c) { return [...busy.keys()].some(k => String(k).includes(c.id) || (c.isUser && /^(moments|automo|space:|world|(wbatch|mood|ft|ev|mem):owner)/.test(String(k)))); }
function lineSwitch(c, id) {
    const ls = lineInit(c); const to = ls.find(l => l.id === id); const cur = curLine(c);
    if (!to || (cur && cur.id === id)) return false;
    if (lineBusy(c)) { toast('正在生成内容，等生成完再切换'); return false; }
    try { flushData(); } catch (e) { /* ignore */ }
    if (cur) cur.snap = lineSnap(c);
    lineRestore(c, to.snap); to.snap = null; c.line = to.id;
    saveData();
    return true;
}
// 写进提示词：当前剧情线的关系 / 身份
function lineNote(c) {
    const l = curLine(c); if (!l) return '';
    const ls = linesOf(c); const rel = String(l.rel || '').trim();
    if (!rel && ls.length < 2) return '';
    const ch = curChar() || { name: 'TA' };
    const other = c.isUser ? userName() : c.name;
    return `【当前剧情线：${l.name}${ls.length > 1 ? '（这个人物有多条互不相干的剧情线，现在是这一条）' : ''}】${rel ? `这条线里「${ch.name}」和「${other}」的关系 / 身份是：${rel}。` : ''}只按这条线的关系和这条线里的聊天记录来写，不要提到或混入其它剧情线的内容。`;
}
function lineNoteSys(c) {
    try {
        let t = c && !c.group && !isOwnerP(c) ? c : null;
        if (t && !(D.contacts || []).includes(t) && !(D.extra || []).includes(t)) t = findChat(t.id) || t;
        if (!t) t = userContact();
        return t ? lineNote(t) : '';
    } catch (e) { return ''; }
}
// 1.6.4 新建的线是完全空白的（没有聊天记录、记忆、事件、时间线、备注、亲密度、TA的世界、运势），打开聊天时不自动生成
function lineBlankNow(c) { const l = curLine(c); return !!(l && l.blank && !(c.log || []).some(x => x && x.t === 'msg')); }
function lineAutoName(ls) { let n = ls.filter(x => x.id !== 'main').length + 1; while (ls.some(x => x.name === '支线' + n)) n++; return '支线' + n; }
// 切换 / 新建后直接进这条线的聊天
function lineGoChat(c) { setTimeout(() => { try { dropStack(); switchTab('chat'); openChat(c); } catch (e) { console.warn('[捡手机] 剧情线', e); } }, 260); }
function openLines(p, after) {
    const c = lineChatFor(p);
    if (!c || c.group) return toast('这里没有可以分剧情线的聊天');
    push(pg => {
        pg.classList.add('pp-white');
        pg.innerHTML = `${header('剧情线')}<div class="pp-scroll pp-lines"><p class="pp-lines-tip">每条线的聊天记录、记忆、亲密度、备注和TA的世界各自独立；新建的线从空白开始。点一条即可切换并进入聊天。</p><div class="pp-lines-card"></div><button type="button" class="pp-ybtn pp-lines-new">＋ 新建剧情线</button></div>`;
        bindBack(pg);
        const box = pg.querySelector('.pp-lines-card');
        const draw = () => {
            const ls = linesOf(c) || [{ id: 'main', name: '主线', rel: '' }]; const cur = curLine(c) || ls[0];
            box.innerHTML = ls.map(l => `<div class="pp-line-i ${l.id === cur.id ? 'pp-on' : ''}" data-id="${l.id}" role="button"><div class="pp-line-m"><div class="pp-line-n"><b>${esc(l.name)}</b>${l.id === cur.id ? '<em class="pp-line-badge">当前</em>' : ''}</div><small>${esc(l.rel ? l.rel : '未填写')}</small></div><button type="button" class="pp-ib pp-line-ed" aria-label="编辑">${I.edit}</button>${l.id !== 'main' ? `<button type="button" class="pp-ib pp-line-del" aria-label="删除">${I.trash}</button>` : ''}</div>`).join('');
        };
        draw();
        box.addEventListener('click', async e => {
            const row = e.target.closest('.pp-line-i'); if (!row) return;
            const id = row.dataset.id; const ls = lineInit(c); const l = ls.find(x => x.id === id); if (!l) return;
            if (e.target.closest('.pp-line-ed')) {
                const r = await dialog({ title: '编辑剧情线', fields: [{ k: 'name', label: '名字', val: l.name, ph: '如：养父线' }, { k: 'rel', label: '描述 / 关系设定（可不填）', val: l.rel || '', ph: '如：养父', type: 'textarea' }], ok: '保存' });
                if (!r) return; l.name = clip(r.name, 12) || l.name; l.rel = clip(r.rel || '', 300); saveData(); draw(); try { refreshTab(); } catch (er) { /* ignore */ } return;
            }
            if (e.target.closest('.pp-line-del')) {
                if (id === 'main') return toast('主线不能删除');
                const ok = await dialog({ title: '删除剧情线', text: `确定删除「${l.name}」吗？这条线的聊天记录和相关内容会一起删除，无法恢复。`, ok: '删除' });
                if (!ok) return;
                const wasCur = curLine(c).id === id;
                if (wasCur && !lineSwitch(c, 'main')) return;
                c.lines = c.lines.filter(x => x.id !== id); saveData(); toast('已删除'); draw(); try { refreshTab(); } catch (er) { /* ignore */ } return;
            }
            const cur = curLine(c);
            if (cur && cur.id === id) return lineGoChat(c);
            if (lineSwitch(c, id)) { toast('已切换到「' + l.name + '」'); try { refreshTab(); } catch (er) { /* ignore */ } lineGoChat(c); }
        });
        pg.querySelector('.pp-lines-new').addEventListener('click', async () => {
            const r = await dialog({ title: '新建剧情线', text: '新的线是完全空白的，从头开始。名字和描述都可以不填。', fields: [{ k: 'name', label: '名字', ph: '不填自动命名，如：支线1' }, { k: 'rel', label: '描述 / 关系设定', ph: '如：恋人', type: 'textarea' }], ok: '创建并进入' });
            if (!r) return;
            const ls = lineInit(c);
            let name = clip(r.name || '', 12).replace(/…$/, ''); if (!name) name = lineAutoName(ls);
            if (ls.some(x => x.name === name)) return toast('已经有同名的剧情线');
            if (lineBusy(c)) return toast('正在生成内容，等生成完再新建');
            try { flushData(); } catch (e) { /* ignore */ }
            const l = { id: uid(), name, rel: clip(r.rel || '', 300), snap: null, blank: true }; ls.push(l);
            const cur = curLine(c); cur.snap = lineSnap(c); c.line = l.id;   // 主线数据原样收进它的 snap，一点不动
            c.log = []; c.last = ''; c.time = '';                               // 新线：完全空白
            saveData(); toast('已创建「' + name + '」'); try { refreshTab(); } catch (e) { /* ignore */ }
            lineGoChat(c);
        });
    }, 'pp-white');
}
// 切换后刷新：关掉剧情线页，重开下面的聊天页 / 人物页
function lineReopen(kind, id) {
    return () => setTimeout(() => {
        pop();
        setTimeout(() => { pop(); setTimeout(() => { const c = findChat(id); if (kind === 'chat' && c) openChat(c); else if (kind === 'person') openPerson(id); }, 280); }, 120);
    }, 350);
}

/* ===== 64_mh.js ===== */
/* ---------------- 1.7.4 美化：只换聊天页，1:1 仿 bubble 聊天室；十四种配色，夜间模式一律纯黑，设置 / 我的 里随时切换 ---------------- */
// [键, 名字, 预览{bg 页面, room 聊天底, them 对方气泡, me 我的气泡, acc 主色}]
const MHS = [
    ['', '默认', { bg: '#f6f6f6', room: '#b2c3d3', them: '#fff', me: '#fbe54f', acc: '#fde55b' }],
    ['xb', '星泡蓝', { bg: '#fff', room: '#eeeeee', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#6b8cf7,#5bc2f5)' }],
    ['xp', '星泡紫', { bg: '#fff', room: '#eeeeee', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#8a5cf6,#b784f2)' }],
    ['white', '白色', { bg: '#fff', room: '#f2f2f2', them: '#fff', me: '#fff', acc: '#222' }],
    ['black', '黑色', { bg: '#111113', room: '#000', them: '#1c1c1e', me: '#1c1c1e', acc: '#ededed' }],
    ['pink', '淡粉', { bg: '#fff', room: '#fdf0f3', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#f28cab,#f7b6ca)' }],
    ['green', '淡绿', { bg: '#fff', room: '#eef6f1', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#5db47e,#93d3aa)' }],
    ['haze', '雾蓝', { bg: '#fff', room: '#eef1f5', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#8aa2bd,#b4c6d8)' }],
    ['ouhe', '藕荷', { bg: '#fff', room: '#f3eef5', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#a98bbd,#cbb6d8)' }],
    ['oat', '燕麦', { bg: '#fff', room: '#f4f1ec', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#b9a183,#d8c8b0)' }],
    ['sage', '鼠尾草', { bg: '#fff', room: '#eef2ee', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#8ea98d,#b9cdb8)' }],
    ['apricot', '奶杏', { bg: '#fff', room: '#f8f0ea', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#e5a27c,#f1c6a8)' }],
    ['glacier', '冰川', { bg: '#fff', room: '#ecf5f6', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#74b6bf,#a8d6dc)' }],
    ['bean', '豆沙', { bg: '#fff', room: '#f5eeee', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#bf8c8c,#d9b3b3)' }],
    ['smoke', '烟灰', { bg: '#fff', room: '#f0f0f0', them: '#fff', me: '#fff', acc: 'linear-gradient(90deg,#8e8e93,#b8b8bd)' }],
];
function mhOf() { const k = S().mh || ''; return MHS.some(m => m[0] === k) ? k : ''; }
function mhName() { return (MHS.find(m => m[0] === mhOf()) || MHS[0])[1]; }
function mhApply() {
    if (!root) return;
    MHS.forEach(m => { if (m[0]) root.classList.remove('pp-mh-' + m[0]); });
    const k = mhOf(); if (k) root.classList.add('pp-mh-' + k);
    root.classList.toggle('pp-notime', !!S().noTime);
    try { themeApply(); } catch (e) { /* ignore */ }
}
function mhSet(k) { const s = S(); s.mh = k || ''; saveSettings(); mhApply(); }
function mhPreview(v) {
    return `<span class="pp-mh-pv" style="background:${v.bg}"><i class="pp-mh-hd" style="background:${v.bg === '#111113' ? '#1b1b1e' : '#fff'}"></i><span class="pp-mh-room" style="background:${v.room}"><em class="pp-mh-l" style="background:${v.them}"></em><em class="pp-mh-r" style="background:${v.me}"></em></span><i class="pp-mh-bar" style="background:${v.acc}"></i></span>`;
}
function openMhPage(after) {
    push((pg, entry) => {
        entry.onPop = () => { if (after) after(); };
        pg.classList.add('pp-gray');
        const draw = () => {
            const cur = mhOf();
            pg.innerHTML = `${header('美化')}<div class="pp-scroll"><p class="pp-mh-tip">只换聊天页：照星泡（bubble）的聊天室做，顶栏、头像框、ARTIST 标、两边气泡、底栏都一样。点一下就换，随时换回默认。开夜间模式时，任何颜色都会变成纯黑。＋、礼物、括号在聊天右上角 ⋮ 里。</p><div class="pp-set-card pp-mh-tcard"><div class="pp-set-row"><span>聊天里显示时间</span><label class="pp-switch"><input type="checkbox" class="pp-mh-time" ${S().noTime ? '' : 'checked'}><i></i></label></div></div><div class="pp-mh-grid">${MHS.map(([k, n, v]) => `<button type="button" class="pp-mh-i ${k === cur ? 'pp-on' : ''}" data-k="${k}">${mhPreview(v)}<span class="pp-mh-n">${n}${k === cur ? '<em>使用中</em>' : ''}</span></button>`).join('')}</div></div>`;
            bindBack(pg);
        };
        draw();
        pg.addEventListener('change', e => { if (!e.target.classList.contains('pp-mh-time')) return; const s = S(); s.noTime = !e.target.checked; saveSettings(); mhApply(); toast(s.noTime ? '聊天里不显示时间' : '聊天里显示时间'); });
        pg.addEventListener('click', e => {
            const b = e.target.closest('.pp-mh-i'); if (!b) return;
            const k = b.dataset.k || ''; if (k === mhOf()) return;
            mhSet(k); draw(); toast('已换成「' + mhName() + '」');
        });
    });
}

/* ===== 90_init.js ===== */
/* ---------------- 入口 ---------------- */
function addWandItem() {
    if (document.getElementById('pp-wand')) return;
    const menu = document.getElementById('extensionsMenu'); if (!menu) return;
    const it = el('<div id="pp-wand" class="list-group-item flex-container flexGap5 interactable" tabindex="0" title="捡手机"><div class="fa-solid fa-mobile-screen-button extensionsMenuExtensionButton"></div><span>捡手机</span></div>');
    it.addEventListener('click', () => { try { document.getElementById('extensionsMenu').style.display = 'none'; } catch (e) { /* ignore */ } safeOpen({ lock: true }); });
    menu.appendChild(it);
}
function addSettingsPanel() {
    if (document.getElementById('pp-settings')) return;
    const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings'); if (!host) return;
    const box = el(`<div id="pp-settings" class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>捡手机</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div><div class="inline-drawer-content"><p style="margin:6px 0">捡到当前角色的手机，翻看 TA 的线上聊天记录。API、条数、文风在手机里「我的 → 更多」设置。</p><div class="menu_button pp-st-open" style="display:inline-flex">打开手机</div></div></div>`);
    box.querySelector('.pp-st-open').addEventListener('click', () => safeOpen({ lock: true }));
    const imp = box.querySelector('.pp-st-imp'); if (imp) imp.addEventListener('click', importSTOpen);
    host.appendChild(box);
}
// 切换聊天时不再关闭手机；只有换了角色才换手机
function onCharChanged() {
    const ch = curChar(); const key = 'phone:' + (ch ? ch.key : '_none');
    if (key === DKEY) return;
    D = null; DKEY = '';
    if (root && !root.classList.contains('pp-hidden')) safeOpen();
}
// 打开手机出错时弹提示，不会一直白屏
function safeOpen(opt) { try { const r = open(opt); if (r && r.catch) r.catch(e => ppErr('打开', e)); return r; } catch (e) { ppErr('打开', e); return null; } }
let ppInited = false, ppHooked = false;
function hookST() {
    if (ppHooked) return;
    try {
        const { eventSource, eventTypes: E } = ctx();
        if (eventSource && E) {
            ppHooked = true;
            if (E.APP_READY) eventSource.on(E.APP_READY, ppUI);
            if (E.CHAT_CHANGED) eventSource.on(E.CHAT_CHANGED, () => { try { onCharChanged(); } catch (e) { ppErr('切换角色', e); } });
            // 1.4.3 酒馆剧情往前走（收到 / 发出 / 重新生成 / 切换 / 编辑 / 删除）：自动同步进手机，不调用 API
            try { hookSync(eventSource, E); } catch (e) { console.warn('[捡手机] 剧情同步', e); }
        }
    } catch (e) { /* 酒馆还没就绪，稍后再试 */ }
}
// 入口按钮各自 try，一个出错不影响另一个
function ppUI() {
    try { addWandItem(); } catch (e) { ppErr('魔棒入口', e); }
    try { addSettingsPanel(); } catch (e) { console.warn('[捡手机] 设置面板', e); }
    hookST();
}
// 没有魔棒菜单时的浮动入口（可拖到别处，长按隐藏）
function addFab() {
    if (document.getElementById('pp-fab') || document.getElementById('pp-wand')) return;
    const b = el('<button type="button" id="pp-fab" title="捡手机" aria-label="捡手机">📱</button>');
    b.addEventListener('click', () => safeOpen({ lock: true }));
    let ht = 0; b.addEventListener('touchstart', () => { ht = setTimeout(() => { b.remove(); }, 1200); }, { passive: true });
    ['touchend', 'touchmove', 'touchcancel'].forEach(k => b.addEventListener(k, () => clearTimeout(ht), { passive: true }));
    document.body.appendChild(b);
}
// 拿不到酒馆事件（部分改版酒馆）时：每 3 秒看一下是不是换了角色
let pollT = 0;
function pollChar() { if (pollT) return; pollT = setInterval(() => { try { if (ppHooked) { clearInterval(pollT); pollT = 0; return; } hookST(); onCharChanged(); syncSoon('poll'); } catch (e) { /* ignore */ } }, 3000); }   // 1.4.3 没有酒馆事件时也定时对一下剧情（只比对文字，不调用 API）
function init() {
    if (ppInited) return; ppInited = true;
    window.PickPhone = { _theme: k => mhSet(k), open: safeOpen, close, version: VERSION, base: PP_BASE, importST: importSTOpen, _parse: parseLog, _strip: stripNarr, _wi: (cn, x) => ({ t: wiText(cn, x), hits: wiLast.hits }), _preset: () => ({ name: presetName(), items: presetItems(), text: presetText() }), _story: () => storyBlock(), _wiLoad: b => wiEntries(b, true), _D: () => D };
    try { S(); } catch (e) { ppErr('读取设置', e); }
    ppUI();
    let tries = 0;
    const t = setInterval(() => {
        ppUI(); tries++;
        // 1.4.0 TT酒馆 / 精简版酒馆：没有扩展菜单（魔棒）时，8 秒后放一个小浮动按钮当入口
        if (tries === 8 && !document.getElementById('pp-wand')) { try { addFab(); } catch (e) { /* ignore */ } }
        if ((document.getElementById('pp-wand') && document.getElementById('pp-settings') && ppHooked) || tries > 60) { clearInterval(t); if (!ppHooked) pollChar(); }
    }, 1000);
    try { if (window.jQuery) window.jQuery(ppUI); } catch (e) { /* ignore */ }
}
try { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init(); } catch (e) { ppErr('初始化', e); }

} catch (e) { ppRescue(e); }
})();
