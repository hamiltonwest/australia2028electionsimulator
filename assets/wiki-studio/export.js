/* Hidden Wikipedia Studio — PNG export (no third-party library).
   Clones the element, inlines computed styles and images as data: URLs, wraps it in an SVG
   foreignObject and draws it to a canvas at 2x for a crisp PNG. */
(function(){
'use strict';
const WS = window.WS;
const SKIP = new Set(['transition', 'transition-delay', 'transition-duration', 'transition-property', 'animation', 'cursor', 'will-change']);

async function toDataURL(src) {
  if (!src || src.startsWith('data:')) return src;
  try {
    const r = await fetch(src, {mode:'cors', credentials:'omit'});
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

WS.exportPNG = async function(el, filename, scale = 2) {
  const rect = el.getBoundingClientRect();
  const w = Math.ceil(el.scrollWidth || rect.width), h = Math.ceil(el.scrollHeight || rect.height);
  const clone = el.cloneNode(true);
  inlineStyles(el, clone);
  clone.style.margin = '0'; clone.style.float = 'none'; clone.style.width = w + 'px';
  // drop anything editor-ish that slipped through
  clone.querySelectorAll('.ws-handle,.ws-menu,.ws-add,.ws-mini,script').forEach(n => n.remove());
  clone.querySelectorAll('[contenteditable]').forEach(n => n.removeAttribute('contenteditable'));
  clone.querySelectorAll('*').forEach(n => { if (n.style && n.style.display === 'none') n.remove(); });
  // images -> data URLs
  const imgs = [...clone.querySelectorAll('img')];
  await Promise.all(imgs.map(async im => { const d = await toDataURL(im.currentSrc || im.src); if (d) im.setAttribute('src', d); else im.removeAttribute('src'); im.removeAttribute('srcset'); }));
  clone.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
  const xml = new XMLSerializer().serializeToString(clone);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><foreignObject x="0" y="0" width="100%" height="100%">${xml}</foreignObject></svg>`;
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not render the image.')); i.src = url; });
  const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale);
  const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); x.scale(scale, scale); x.drawImage(img, 0, 0, w, h);
  const blob = await new Promise(res => c.toBlob(res, 'image/png'));
  if (!blob) throw new Error('PNG export failed (an image may block canvas export).');
  if (filename) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  return blob;
};
})();
