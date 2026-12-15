// 夜间模式对比度检查：可见文字（含输入框）和它实际背景的对比度
module.exports = (sel) => {
  const P = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const a = m[1].split(',').map(x => parseFloat(x)); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; };
  const L = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const mix = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const bgOf = e => {
    const st = []; let img = false;
    for (let x = e; x && x.nodeType === 1; x = x.parentElement) {
      const cs = getComputedStyle(x); const c = P(cs.backgroundColor);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') img = true;
      if (c && c.a > 0) { st.push(c); if (c.a >= 1) break; }
    }
    let b = { r: 255, g: 255, b: 255, a: 1 }; for (let i = st.length - 1; i >= 0; i--) b = mix(st[i], b); return { b, img };
  };
  const out = [];
  const roots = sel.split('|').map(x => document.querySelector(x)).filter(Boolean);
  roots.forEach(root => root.querySelectorAll('*').forEach(e => {
    const isIn = e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && /text|search|number|^$/.test(e.type));
    const txt = isIn ? (e.value || e.placeholder) : [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
    if (!txt) return;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < .2) return;
    let op = 1; for (let x = e; x && x.nodeType === 1; x = x.parentElement) op *= +getComputedStyle(x).opacity;
    if (op < .2) return;
    const { b, img } = bgOf(e); let f = P(cs.color); if (!f) return;
    if (isIn && !e.value) f = P(getComputedStyle(e, '::placeholder').color) || f;
    f = mix({ ...f, a: f.a * op }, b);
    const l1 = L(f), l2 = L(b); const cr = (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05);
    const sat = Math.max(b.r, b.g, b.b) - Math.min(b.r, b.g, b.b);
    if (cr < 3 && !img && sat < 40 && !e.closest('.pp-av')) out.push({ cls: (e.className && e.className.baseVal === undefined ? e.className : '') || e.tagName, t: txt.slice(0, 16), cr: +cr.toFixed(2), fg: cs.color, bg: `rgb(${b.r | 0},${b.g | 0},${b.b | 0})` });
  }));
  return out;
};
