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

/* the person's mask for an image or canvas, worked at the source size (longest side capped at 1024):
   the model's rough mask is snapped to the photo's real edges with a guided filter, and the colours of the
   half-transparent edge pixels are rebuilt from the person's own colours so no old background (white halo) shows */
async function mask(src) {
  const s = await load();
  const W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height, k = Math.min(1, 1024 / Math.max(W0, H0));
  const c = document.createElement('canvas'); c.width = Math.round(W0 * k); c.height = Math.round(H0 * k);
  const cx = c.getContext('2d', {willReadFrequently:true}); cx.drawImage(src, 0, 0, c.width, c.height);
  const r = s.segment(c), m = r.confidenceMasks[0], raw = Float32Array.from(m.getAsFloat32Array()), w = m.width, h = m.height;
  r.confidenceMasks.forEach(x => x.close && x.close());
  const px = cx.getImageData(0, 0, w, h).data;
  const a = guided(px, raw, w, h, Math.max(3, Math.round(Math.min(w, h) / 90)), 1.5e-3);
  return {w, h, a, px, fg:foreground(px, a, w, h, Math.max(4, Math.round(Math.min(w, h) / 60)))};
}

/* running box mean of radius r over a w×h Float32Array (two 1-D passes) */
function box(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { const o = y * w; let acc = 0; for (let x = -r; x <= r; x++) acc += src[o + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) { tmp[o + x] = acc / (2 * r + 1); acc += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let acc = 0; for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) { out[y * w + x] = acc / (2 * r + 1); acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; } }
  return out;
}
/* guided filter (He et al.): the mask follows edges in the photo's brightness */
function guided(px, p, w, h, r, eps) {
  const n = w * h, I = new Float32Array(n), Ip = new Float32Array(n), II = new Float32Array(n);
  for (let i = 0; i < n; i++) { const v = (px[i * 4] * .299 + px[i * 4 + 1] * .587 + px[i * 4 + 2] * .114) / 255; I[i] = v; Ip[i] = v * p[i]; II[i] = v * v; }
  const mI = box(I, w, h, r), mp = box(p, w, h, r), mIp = box(Ip, w, h, r), mII = box(II, w, h, r), A = new Float32Array(n), B = new Float32Array(n);
  for (let i = 0; i < n; i++) { const cov = mIp[i] - mI[i] * mp[i], vr = mII[i] - mI[i] * mI[i]; A[i] = cov / (vr + eps); B[i] = mp[i] - A[i] * mI[i]; }
  const mA = box(A, w, h, r), mB = box(B, w, h, r), q = new Float32Array(n);
  for (let i = 0; i < n; i++) { const v = mA[i] * I[i] + mB[i]; q[i] = v < 0 ? 0 : v > 1 ? 1 : v; }
  return q;
}
/* the person's colour near every pixel: an average of nearby solidly-person pixels (weight alpha⁴) */
function foreground(px, a, w, h, r) {
  const n = w * h, wt = new Float32Array(n), R = new Float32Array(n), G = new Float32Array(n), Bc = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = a[i] > .85 ? a[i] ** 4 : 0; wt[i] = t; R[i] = px[i * 4] * t; G[i] = px[i * 4 + 1] * t; Bc[i] = px[i * 4 + 2] * t; }
  let mw = box(wt, w, h, r), mR = box(R, w, h, r), mG = box(G, w, h, r), mB = box(Bc, w, h, r);
  // a second, wider pass fills pixels the first could not reach
  const mw2 = box(wt, w, h, r * 3), mR2 = box(R, w, h, r * 3), mG2 = box(G, w, h, r * 3), mB2 = box(Bc, w, h, r * 3);
  const out = new Uint8ClampedArray(n * 3);
  for (let i = 0; i < n; i++) { const use1 = mw[i] > 1e-3, d = use1 ? mw[i] : mw2[i];
    if (d > 1e-5) { out[i * 3] = (use1 ? mR[i] : mR2[i]) / d; out[i * 3 + 1] = (use1 ? mG[i] : mG2[i]) / d; out[i * 3 + 2] = (use1 ? mB[i] : mB2[i]) / d; }
    else { out[i * 3] = px[i * 4]; out[i * 3 + 1] = px[i * 4 + 1]; out[i * 3 + 2] = px[i * 4 + 2]; } }
  return out;
}

/* edges: -1 loose … +1 tight. Returns a canvas the size of the source with the person on the chosen background */
function compose(src, M, o) {
  const W = src.naturalWidth || src.width, H = src.naturalHeight || src.height, e = +o.edge || 0;
  const lo = Math.min(.9, Math.max(.05, .42 + .3 * e)), hi = Math.min(.99, lo + .32 - .14 * Math.max(0, e));
  const mc = document.createElement('canvas'); mc.width = M.w; mc.height = M.h;
  const mx = mc.getContext('2d'), id = mx.createImageData(M.w, M.h), d = id.data, P = M.px, F = M.fg;
  for (let i = 0, n = M.a.length; i < n; i++) { let t = (M.a[i] - lo) / (hi - lo); t = t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
    // edge pixels take the person's colour instead of the photo's, which still holds some of the old background
    const f = t >= .995 ? 0 : Math.min(1, (1 - t) * 1.6);
    d[i * 4] = P[i * 4] + (F[i * 3] - P[i * 4]) * f; d[i * 4 + 1] = P[i * 4 + 1] + (F[i * 3 + 1] - P[i * 4 + 1]) * f; d[i * 4 + 2] = P[i * 4 + 2] + (F[i * 3 + 2] - P[i * 4 + 2]) * f;
    d[i * 4 + 3] = Math.round(t * 255); }
  mx.putImageData(id, 0, 0);
  const out = document.createElement('canvas'); out.width = W; out.height = H; const x = out.getContext('2d');
  paintBg(x, W, H, o, src); x.imageSmoothingQuality = 'high'; x.drawImage(mc, 0, 0, W, H); return out;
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
