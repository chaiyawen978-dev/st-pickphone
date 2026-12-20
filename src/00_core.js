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
const VERSION = '1.6.8';
const MODULE = 'st_pickphone';
const CHANGELOG = [ // 每个版本一条，最新的在最前；改版本号时在最前面加一条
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
