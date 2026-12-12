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
