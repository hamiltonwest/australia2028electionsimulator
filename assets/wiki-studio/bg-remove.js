/* Hidden Wikipedia Studio — background remover for portraits.
   Runs Google's MediaPipe selfie segmenter in the browser (Apache 2.0). The code (~11 MB of WebAssembly) comes from
   jsDelivr and the 250 KB model from this site, both only the first time "Remove background" is tapped. */
(function () {
'use strict';
const WS = window.WS = window.WS || {};
const VER = '0.10.35', CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}`;
const here = (() => { const s = document.currentScript; return s ? s.src.replace(/[^/]*$/, '') : 'assets/wiki-studio/'; })();
let seg = null;

async function load() {
  if (seg) return seg;
  seg = (async () => {
    const V = await import(/* webpackIgnore: true */ `${CDN}/vision_bundle.mjs`);
    const files = await V.FilesetResolver.forVisionTasks(`${CDN}/wasm`);
    const make = delegate => V.ImageSegmenter.createFromOptions(files, {baseOptions:{modelAssetPath:here + 'models/selfie_segmenter.tflite', delegate}, runningMode:'IMAGE', outputCategoryMask:false, outputConfidenceMasks:true});
    try { return await make('GPU'); } catch (e) { return make('CPU'); }
  })();
  try { return await seg; } catch (e) { seg = null; throw e; }
}

/* the person's mask for an image or canvas: a Float32Array of 0–1, at the source size (longest side capped at 1024) */
async function mask(src) {
  const s = await load();
  const W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height, k = Math.min(1, 1024 / Math.max(W0, H0));
  const c = document.createElement('canvas'); c.width = Math.round(W0 * k); c.height = Math.round(H0 * k);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const r = s.segment(c), m = r.confidenceMasks[0], out = {w:m.width, h:m.height, a:Float32Array.from(m.getAsFloat32Array())};
  r.confidenceMasks.forEach(x => x.close && x.close());
  return out;
}

/* edges: -1 loose … +1 tight. Returns a canvas the size of the source with the person on the chosen background */
function compose(src, M, o) {
  const W = src.naturalWidth || src.width, H = src.naturalHeight || src.height;
  const lo = Math.min(.95, Math.max(.02, .38 + .32 * (o.edge || 0))), hi = Math.min(.99, lo + .3 - .18 * Math.max(0, o.edge || 0));
  const mc = document.createElement('canvas'); mc.width = M.w; mc.height = M.h;
  const mx = mc.getContext('2d'), id = mx.createImageData(M.w, M.h), d = id.data;
  for (let i = 0, n = M.a.length; i < n; i++) { let t = (M.a[i] - lo) / (hi - lo); t = t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t); d[i * 4 + 3] = Math.round(t * 255); }
  mx.putImageData(id, 0, 0);
  // the person: the photo cut out by the mask (scaled up smoothly to full size)
  const pc = document.createElement('canvas'); pc.width = W; pc.height = H; const px = pc.getContext('2d');
  px.imageSmoothingQuality = 'high'; px.drawImage(mc, 0, 0, W, H); px.globalCompositeOperation = 'source-in'; px.drawImage(src, 0, 0, W, H);
  const out = document.createElement('canvas'); out.width = W; out.height = H; const x = out.getContext('2d');
  paintBg(x, W, H, o, src); x.drawImage(pc, 0, 0); return out;
}

function paintBg(x, W, H, o, src) {
  const b = o.bg || {kind:'none'};
  if (b.kind === 'blur') b.img = src;   // the photo's own background, blurred (portrait mode)
  if (b.kind === 'colour') { x.fillStyle = b.colour || '#ffffff'; x.fillRect(0, 0, W, H); }
  else if (b.kind === 'grey') { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#eaecf0'); g.addColorStop(1, '#a2a9b1'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  else if (b.kind === 'party') { const g = x.createRadialGradient(W / 2, H * .35, 0, W / 2, H * .35, Math.max(W, H) * .8); g.addColorStop(0, tint(b.colour, .35)); g.addColorStop(1, b.colour); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  else if ((b.kind === 'image' || b.kind === 'blur') && b.img) {
    const I = b.img, r = Math.max(W / I.width, H / I.height), w = I.width * r, h = I.height * r, blur = +b.blur || 0;
    if (blur > 0) {   // blur by shrinking and enlarging: works in every browser, including older Safari
      const f = Math.max(2, blur), sc = document.createElement('canvas'); sc.width = Math.max(1, Math.round(W / f)); sc.height = Math.max(1, Math.round(H / f));
      const sx = sc.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(I, (W - w) / 2 / f, (H - h) / 2 / f, w / f, h / f);
      x.imageSmoothingQuality = 'high'; x.drawImage(sc, 0, 0, W, H);
    } else x.drawImage(I, (W - w) / 2, (H - h) / 2, w, h);
    // party (or chosen) colour laid over the picture
    if (b.tint > 0 && b.colour) { x.save(); x.globalAlpha = Math.min(1, b.tint / 100); const g = x.createRadialGradient(W / 2, H * .35, 0, W / 2, H * .35, Math.max(W, H) * .8); g.addColorStop(0, tint(b.colour, .3)); g.addColorStop(1, b.colour); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); }
  }
}
const tint = (hex, t) => { const h = String(hex || '#36c').replace('#', ''), f = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '0'); return '#' + [0, 2, 4].map(i => Math.round(parseInt(f.slice(i, i + 2), 16) + (255 - parseInt(f.slice(i, i + 2), 16)) * t).toString(16).padStart(2, '0')).join(''); };

WS.bgRemove = {load, mask, compose, ready:() => !!seg};
})();
