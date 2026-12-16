/* Hidden Wikipedia Studio — PNG export (no third-party library).
   Clones the element, inlines computed styles and images as data: URLs, wraps it in an SVG
   foreignObject and draws it to a canvas at 2x for a crisp PNG. */
(function(){
'use strict';
const WS = window.WS;
const SKIP = new Set(['transition', 'transition-delay', 'transition-duration', 'transition-property', 'animation', 'cursor', 'will-change']);

async function toDataURL(src) {
  if (!src || src.startsWith('data:')) return src;
  for (const wait of [0, 700, 1800]) { if (wait) await new Promise(r => setTimeout(r, wait)); const d = await toDataURL1(src); if (d) return d; }
  return '';
}
async function toDataURL1(src) {
  try {
    const r = await fetch(src, {mode:'cors', credentials:'omit', cache:'reload'});
    if (!r.ok) throw new Error(r.status);
    return await WS.util.blobToDataURL(await r.blob());
  } catch (e) {
    // fall back to drawing through a CORS-enabled <img>
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0);
      return c.toDataURL('image/png');
    } catch (e2) { return ''; }
  }
}

function inlineStyles(src, dst) {
  const cs = getComputedStyle(src);
  let s = '';
  for (let i = 0; i < cs.length; i++) { const p = cs[i]; if (SKIP.has(p) || p.startsWith('--')) continue; s += `${p}:${cs.getPropertyValue(p)};`; }
  dst.setAttribute('style', s);
  const a = src.children, b = dst.children;
  for (let i = 0; i < a.length; i++) if (b[i]) inlineStyles(a[i], b[i]);
}

/* Renders an element exactly as it looks right now (call it in Read mode) into an SVG image. */
async function rasterise(el) {
  const rect = el.getBoundingClientRect();
  const w = Math.ceil(Math.max(el.scrollWidth, rect.width)), h0 = Math.ceil(Math.max(el.scrollHeight, rect.height)), h = h0 + Math.max(80, Math.round(h0 * .08));
  const origImgs = [...el.querySelectorAll('img')]; origImgs.forEach((im, i) => im.setAttribute('data-xi', i));
  const clone = el.cloneNode(true); origImgs.forEach(im => im.removeAttribute('data-xi'));
  inlineStyles(el, clone);
  clone.style.margin = '0'; clone.style.float = 'none'; clone.style.width = w + 'px'; clone.style.height = 'auto'; clone.style.minHeight = '0'; clone.style.maxHeight = 'none'; clone.style.overflow = 'visible';
  // anything editor-ish is stripped so the picture is identical to Read mode
  clone.querySelectorAll('.ws-handle,.ws-menu,.ws-add,.ws-mini,.ws-swap,.ws-edit-only,.ws-noexport,.pm-edge,.pm-guide,script').forEach(n => n.remove());
  clone.querySelectorAll('.pm-sel').forEach(n => n.classList.remove('pm-sel'));
  clone.querySelectorAll('[contenteditable]').forEach(n => { n.removeAttribute('contenteditable'); n.removeAttribute('spellcheck'); n.removeAttribute('data-e'); n.style.outline = 'none'; });
  clone.querySelectorAll('*').forEach(n => { if (n.style && n.style.display === 'none') n.remove(); });
  const imgs = [...clone.querySelectorAll('img')];
  // fetch a few at a time (dozens of simultaneous requests get throttled), retrying once
  const queue = imgs.slice(); const worker = async () => { for (let im; (im = queue.shift());) { const u = im.currentSrc || im.src; let d = await toDataURL(u); if (!d) d = await toDataURL(u + (/\?/.test(u) ? '&' : '?') + '_x=1'); if (d) im.setAttribute('src', d); else im.removeAttribute('src'); im.removeAttribute('srcset'); im.removeAttribute('loading'); } };
  await Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]);
  // the Electoral College map's font, embedded so exported images keep Wikipedia's lettering
  if (clone.querySelector('svg.usmap')) { try { if (!WS.mapFontData) WS.mapFontData = await toDataURL(new URL('assets/fonts/opensans-bold-map.woff', location.href).href); if (WS.mapFontData) { const st = document.createElement('style'); st.textContent = `@font-face{font-family:'WS Map Sans';src:url(${WS.mapFontData}) format('woff');font-weight:700}`; clone.insertBefore(st, clone.firstChild); } } catch (e) {} }
  // pictures are drawn straight onto the canvas afterwards (Safari often leaves them out of a foreignObject image)
  const overlays = [], origin = el.getBoundingClientRect();
  clone.querySelectorAll('img').forEach(im => {
    const o = origImgs[+im.getAttribute('data-xi')]; im.removeAttribute('data-xi'); const src = im.getAttribute('src');
    if (!o || !src || !src.startsWith('data:')) return; const r = o.getBoundingClientRect(); if (!r.width || !r.height) return;
    const cs = getComputedStyle(o); let cl = {l:r.left, t:r.top, r:r.right, b:r.bottom};
    for (let a = o.parentElement; a; a = a.parentElement) { const ac = getComputedStyle(a); if (/hidden|clip/.test(ac.overflow + ac.overflowX + ac.overflowY)) { const ar = a.getBoundingClientRect(); cl = {l:Math.max(cl.l, ar.left), t:Math.max(cl.t, ar.top), r:Math.min(cl.r, ar.right), b:Math.min(cl.b, ar.bottom)}; } if (a === el) break; }
    if (cl.r <= cl.l || cl.b <= cl.t) return;
    const pad = k => parseFloat(cs[k]) || 0, bw = k => parseFloat(cs[k]) || 0;
    const bx = r.left + bw('borderLeftWidth') + pad('paddingLeft'), by = r.top + bw('borderTopWidth') + pad('paddingTop');
    const bwid = r.width - bw('borderLeftWidth') - bw('borderRightWidth') - pad('paddingLeft') - pad('paddingRight'), bhei = r.height - bw('borderTopWidth') - bw('borderBottomWidth') - pad('paddingTop') - pad('paddingBottom');
    overlays.push({src, x:bx - origin.left, y:by - origin.top, w:bwid, h:bhei, fit:cs.objectFit || 'fill', pos:cs.objectPosition || '50% 50%', op:parseFloat(cs.opacity) || 1, clip:{x:cl.l - origin.left, y:cl.t - origin.top, w:cl.r - cl.l, h:cl.b - cl.t}});
    im.style.visibility = 'hidden';
  });
  clone.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
  const xml = new XMLSerializer().serializeToString(clone);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><foreignObject x="0" y="0" width="100%" height="100%">${xml}</foreignObject></svg>`;
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not render the image.')); i.src = url; });
  // Safari paints images inside a foreignObject only on the second draw: warm it up first
  try { await img.decode(); const wc = document.createElement('canvas'); wc.width = wc.height = 1; wc.getContext('2d').drawImage(img, 0, 0); await new Promise(r => setTimeout(r, 250)); wc.getContext('2d').drawImage(img, 0, 0); } catch (e) {}
  return {img, w, h, h0, overlays};
}
const MAX_SIDE = 16000, MAX_AREA = 120e6;
const save = (blob, filename) => { if (!filename) return; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
const canvasFor = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); x.scale(s, s); return [c, x]; };

function drawFit(x, im, o) {
  const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; if (!iw || !ih) return;
  let sc = 1; const cw = o.w / iw, ch = o.h / ih;
  if (o.fit === 'cover') sc = Math.max(cw, ch); else if (o.fit === 'contain') sc = Math.min(cw, ch); else if (o.fit === 'scale-down') sc = Math.min(1, cw, ch); else if (o.fit === 'none') sc = 1;
  let dw = iw * sc, dh = ih * sc; if (o.fit === 'fill' || !o.fit) { dw = o.w; dh = o.h; }
  const P = String(o.pos).split(/\s+/), off = (v, room) => /%$/.test(v) ? room * parseFloat(v) / 100 : /px$/.test(v) ? parseFloat(v) : v === 'left' || v === 'top' ? 0 : v === 'right' || v === 'bottom' ? room : room / 2;
  const dx = o.x + off(P[0] || '50%', o.w - dw), dy = o.y + off(P[1] || P[0] || '50%', o.h - dh);
  x.save(); x.beginPath(); x.rect(o.clip.x, o.clip.y, o.clip.w, o.clip.h); x.clip(); x.globalAlpha = o.op; x.drawImage(im, dx, dy, dw, dh); x.restore();
}
async function compose(el, scale) {
  const {img, w, h, h0, overlays} = await rasterise(el);
  const s = Math.max(.5, Math.min(scale, MAX_SIDE / Math.max(w, h), Math.sqrt(MAX_AREA / (w * h))));
  const [c, x] = canvasFor(w, h, s); x.drawImage(img, 0, 0, w, h);
  for (const o of overlays) { try { const im = new Image(); im.src = o.src; await im.decode(); drawFit(x, im, o); } catch (e) {} }
  // trim the blank space left below the content
  const y0 = Math.max(0, Math.floor((h0 - 30) * s)), strip = x.getImageData(0, y0, c.width, c.height - y0).data, W = c.width; let last = 0;
  for (let row = c.height - y0 - 1; row >= 0 && !last; row--) for (let col = 0; col < W; col += 2) { const i = (row * W + col) * 4; if (strip[i] < 248 || strip[i + 1] < 248 || strip[i + 2] < 248) { last = row; break; } }
  const keep = Math.min(c.height, y0 + last + Math.ceil(2 * s) + 1);
  if (keep < c.height) { const t = document.createElement('canvas'); t.width = c.width; t.height = keep; t.getContext('2d').drawImage(c, 0, 0); return {c:t, w, h:keep / s, s}; }
  return {c, w, h, s};
}
// Use one read-mode capture for preview and download. Keep square canvases
// inside the 16 megapixel limit on older iOS Safari versions.
WS.prepareSquare = async (target, scale) => {
  const rect = target.getBoundingClientRect();
  const frame = await compose(target, Math.min(scale, 4096 / Math.max(rect.width, rect.height)));
  const side = Math.max(frame.c.width,frame.c.height);
  return {...frame, side:Math.min(4096,side), s:frame.s * Math.min(1,4096/side)};
};
WS.prepareGroup = async (boxes, scale) => {
  const gap = 16, width = boxes.reduce((a,b)=>a+b.offsetWidth+gap,-gap);
  const height = Math.max(...boxes.map(b=>b.offsetHeight));
  const s = Math.min(scale,4096/Math.max(width,height));
  const c = document.createElement('canvas');
  c.width = Math.ceil(s*width); c.height = Math.ceil(s*height);
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0,0,c.width,c.height);
  let left = 0;
  for (const box of boxes) {
    const frame = await compose(box,s);
    x.drawImage(frame.c,Math.round(left*s),0,Math.round(box.offsetWidth*s),Math.round(frame.h*s));
    left += box.offsetWidth + gap;
    frame.c.width = 0;
  }
  return {c,s,side:Math.max(c.width,c.height)};
};
WS.exportSize = (frame,options) => {
  const {width:w,height:h} = frame.c;
  const clamp = v => Math.min(4096,Math.max(1,Math.round(+v)||1));
  if (options.aspect === 'custom') return [clamp(options.width),clamp(options.height)];
  const ratio = options.aspect === 'fit' ? w/h : (+options.aspect || 1);
  const width = Math.max(w,h*ratio), height = width/ratio;
  const scale = Math.min(1,4096/Math.max(width,height));
  return [clamp(width*scale),clamp(height*scale)];
};
WS.drawSquare = (canvas, frame, options) => {
  const W = canvas.width, H = canvas.height || W, size = Math.max(W,H), x = canvas.getContext('2d'), source = frame.c;
  const {kind, colour, blur, tint, image, zoom, horizontal, vertical, glow, glowColour} = options;
  x.fillStyle = '#fff'; x.fillRect(0,0,W,H);
  x.imageSmoothingQuality = 'high';
  const photo = kind === 'mirror' ? source : kind === 'image' ? image : null;
  if (photo) {
    const k = blur ? Math.min(1,768/size) : 1, n = Math.max(1,Math.round(W*k)), m = Math.max(1,Math.round(H*k));
    const layer = document.createElement('canvas');
    layer.width = n; layer.height = m;
    const ctx = layer.getContext('2d');
    const crop = Math.min(photo.width/n,photo.height/m) / zoom, cw = n*crop, ch = m*crop;
    ctx.drawImage(photo,(photo.width-cw)*horizontal/100,(photo.height-ch)*vertical/100,cw,ch,0,0,n,m);
    if (blur || tint) {
      const softened = document.createElement('canvas');
      softened.width = n; softened.height = m;
      WS.bgRemove.paintBg(softened.getContext('2d'), n,m,{bg:{kind:'image', img:layer, blur, tint, colour}});
      x.drawImage(softened,0,0,W,H);
      softened.width = 0;
    } else x.drawImage(layer,0,0,W,H);
    layer.width = 0;
  } else WS.bgRemove.paintBg(x,W,H,{bg:{kind,colour}});
  const ratio = Math.min(W/source.width,H/source.height);
  const width = Math.round(source.width*ratio), height = Math.round(source.height*ratio);
  x.save();
  if (glow) { x.shadowBlur = size * glow / 1000; x.shadowColor = glowColour; }
  x.drawImage(source,Math.floor((W-width)/2),Math.floor((H-height)/2),width,height);
  x.restore();
};
WS.saveSquare = async (frame,options,name,pdf) => {
  const canvas = document.createElement('canvas');
  [canvas.width,canvas.height] = WS.exportSize(frame,options);
  try {
    WS.drawSquare(canvas,frame,options);
    if (pdf) return await savePDF({c:canvas,w:canvas.width/frame.s,h:canvas.height/frame.s,s:frame.s},name,true);
    const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/png'));
    if (!blob) throw new Error('Could not create this image. Try a lower resolution.');
    save(blob,name);
  } finally { canvas.width = 0; }
};
WS.exportPNG = async function(el, filename, scale = 2) {
  const {c, s} = await compose(el, scale); WS.lastExportScale = s;
  const blob = await new Promise(res => c.toBlob(res, 'image/png'));
  if (!blob) throw new Error('PNG export failed (an image may block canvas export).');
  save(blob, filename); return blob;
};
WS.exportPNG_old = async function(el, filename, scale = 2) {
  const {img, w, h} = await rasterise(el);
  // browsers cap canvas size, so very tall lists are rendered at the largest scale that fits
  const s = Math.max(.5, Math.min(scale, MAX_SIDE / Math.max(w, h), Math.sqrt(MAX_AREA / (w * h))));
  WS.lastExportScale = s;
  const [c, x] = canvasFor(w, h, s); x.drawImage(img, 0, 0, w, h);
  const blob = await new Promise(res => c.toBlob(res, 'image/png'));
  if (!blob) throw new Error('PNG export failed (an image may block canvas export).');
  save(blob, filename); return blob;
};

/* PDF without a library: the picture is cut into pages and each page is stored as a JPEG. */
WS.exportPDF = async function(el, filename, scale = 2) {
  return savePDF(await compose(el, Math.max(.5, Math.min(scale, 3))),filename);
};
async function savePDF({c:full,w,h,s},filename,square = false) {
  const PAGE = square ? h : Math.max(400, Math.min(h, Math.round(w * 1.414)));
  const pages = [];
  for (let y = 0; y < h; y += PAGE) {
    const ph = Math.min(PAGE, h - y);
    let c = full;
    if (!square) {
      const [page, x] = canvasFor(w, ph, s);
      c = page;
      x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(full, 0, Math.round(y * s), full.width, Math.round(ph * s), 0, 0, c.width, c.height);
    }
    const jpg = atob(c.toDataURL('image/jpeg', .92).split(',')[1]); const bytes = new Uint8Array(jpg.length); for (let i = 0; i < jpg.length; i++) bytes[i] = jpg.charCodeAt(i);
    pages.push({bytes, pw: c.width, ph: c.height, w, h: ph});
  }
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const push = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
  const obj = (n, head, stream) => { offs[n] = len; push(`${n} 0 obj\n${head}\n`); if (stream) { push('stream\n'); push(stream); push('\nendstream\n'); } push('endobj\n'); };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, `<< /Type /Pages /Count ${pages.length} /Kids [${kids}] >>`);
  pages.forEach((p, i) => {
    const n = 3 + i * 3, W = (p.w * .75).toFixed(2), H = (p.h * .75).toFixed(2), content = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
    obj(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R >>`);
    obj(n + 1, `<< /Length ${content.length} >>`, content);
    obj(n + 2, `<< /Type /XObject /Subtype /Image /Width ${p.pw} /Height ${p.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>`, p.bytes);
  });
  const xref = len, total = 3 + pages.length * 3;
  push(`xref\n0 ${total}\n0000000000 65535 f \n` + offs.slice(1, total).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const blob = new Blob(parts, {type:'application/pdf'});
  save(blob, filename); return blob;
};
})();
