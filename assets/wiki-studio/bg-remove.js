/* Hidden Wikipedia Studio — background remover for portraits.
   Runs Google's MediaPipe selfie segmenter in the browser (Apache 2.0). The code (~11 MB of WebAssembly) comes from
   jsDelivr and the 250 KB model from this site, both only the first time "Remove background" is tapped. */
(function () {
'use strict';
const WS = window.WS = window.WS || {};
const VER = '0.10.35', CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}`;
const here = (() => { const s = document.currentScript; return s ? s.src.replace(/[^/]*$/, '') : 'assets/wiki-studio/'; })();
let seg = null, faceDet = null, visionP = null;
const vision = () => visionP || (visionP = (async () => {
  if (typeof WebAssembly !== 'object') throw Object.assign(new Error('This browser cannot run WebAssembly'), {code:'nowasm'});
  const V = await import(/* webpackIgnore: true */ `${CDN}/vision_bundle.mjs`);
  return {V, files:await V.FilesetResolver.forVisionTasks(`${CDN}/wasm`)};
})().catch(e => { visionP = null; throw e; }));

async function load() {
  if (seg) return seg;
  seg = (async () => {
    const {V, files} = await vision();
    const make = delegate => V.ImageSegmenter.createFromOptions(files, {baseOptions:{modelAssetPath:here + 'models/selfie_segmenter.tflite', delegate}, runningMode:'IMAGE', outputCategoryMask:false, outputConfidenceMasks:true});
    try { return await make('GPU'); } catch (e) { return make('CPU'); }
  })();
  try { return await seg; } catch (e) { seg = null; throw e; }
}
async function loadFace() {
  if (faceDet) return faceDet;
  faceDet = (async () => {
    const {V, files} = await vision();
    const make = delegate => V.FaceDetector.createFromOptions(files, {baseOptions:{modelAssetPath:here + 'models/face_detector.tflite', delegate}, runningMode:'IMAGE', minDetectionConfidence:.4});
    try { return await make('GPU'); } catch (e) { return make('CPU'); }
  })();
  try { return await faceDet; } catch (e) { faceDet = null; throw e; }
}
/* the largest face in an image or canvas: {x, y, w, h, eyeY, cx} in source pixels, or null */
async function face(src) {
  const d = await loadFace(), W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height, k = Math.min(1, 1024 / Math.max(W0, H0));
  const c = document.createElement('canvas'); c.width = Math.round(W0 * k); c.height = Math.round(H0 * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const r = d.detect(c), best = (r.detections || []).sort((a, b) => b.boundingBox.width * b.boundingBox.height - a.boundingBox.width * a.boundingBox.height)[0];
  if (!best) return null; const bb = best.boundingBox, kp = best.keypoints || [];
  const eyes = kp.slice(0, 2), eyeY = eyes.length === 2 ? (eyes[0].y + eyes[1].y) / 2 * c.height : bb.originY + bb.height * .38, cx = eyes.length === 2 ? (eyes[0].x + eyes[1].x) / 2 * c.width : bb.originX + bb.width / 2;
  return {x:bb.originX / k, y:bb.originY / k, w:bb.width / k, h:bb.height / k, eyeY:eyeY / k, cx:cx / k};
}
/* where to crop so every portrait matches: face width 44% of the frame, eyes 40% down, face centred */
function frameFor(F, ratio) { const sw = F.w / .44, sh = sw / ratio; return {sx:F.cx - sw / 2, sy:F.eyeY - sh * .40, sw, sh}; }

/* the person's mask for an image or canvas, worked at the source size (longest side capped at 1024):
   the model's rough mask is snapped to the photo's real edges with a guided filter, and the colours of the
   half-transparent edge pixels are rebuilt from the person's own colours so no old background (white halo) shows */
/* ---- high quality: BRIA RMBG-1.4 (source-available, non-commercial licence) run with ONNX Runtime Web.
   Its edges and hair are much crisper; the fast model's person mask is used to clear stray bits of background it keeps. */
const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.27.0/dist/', RMBG = 'https://huggingface.co/briaai/RMBG-1.4/resolve/main/onnx/model_quantized.onnx';
let hqP = null;
async function fetchModel(url, progress) {
  let cache = null; try { cache = await caches.open('ws-models-v1'); const hit = await cache.match(url); if (hit) return await hit.arrayBuffer(); } catch (e) {}
  const r = await fetch(url, {mode:'cors'}); if (!r.ok) throw new Error('model ' + r.status);
  const total = +r.headers.get('content-length') || 44403226; let buf;
  if (r.body && r.body.getReader) { const rd = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const {done, value} = await rd.read(); if (done) break; parts.push(value); got += value.length; if (progress) progress(Math.min(1, got / total)); }
    buf = new Uint8Array(got); let o = 0; parts.forEach(p => { buf.set(p, o); o += p.length; }); buf = buf.buffer; }
  else buf = await r.arrayBuffer();
  try { if (cache) await cache.put(url, new Response(buf.slice(0), {headers:{'content-type':'application/octet-stream'}})); } catch (e) {}
  return buf;
}
function loadHQ(progress) {
  return hqP || (hqP = (async () => {
    if (typeof WebAssembly !== 'object') throw Object.assign(new Error('This browser cannot run WebAssembly'), {code:'nowasm'});
    const ort = await import(/* webpackIgnore: true */ ORT + 'ort.wasm.min.mjs'); ort.env.wasm.wasmPaths = ORT; ort.env.wasm.numThreads = 1;
    const buf = await fetchModel(RMBG, progress);
    return {ort, s:await ort.InferenceSession.create(buf, {executionProviders:['wasm'], graphOptimizationLevel:'all'})};
  })().catch(e => { hqP = null; throw e; }));
}
async function hqAlpha(c, w, h, rough) {
  const {ort, s} = await loadHQ(), N = 1024, t = document.createElement('canvas'); t.width = t.height = N;
  const tx = t.getContext('2d', {willReadFrequently:true}); tx.imageSmoothingQuality = 'high'; tx.drawImage(c, 0, 0, N, N);
  const d = tx.getImageData(0, 0, N, N).data, inp = new Float32Array(3 * N * N);
  for (let i = 0; i < N * N; i++) { inp[i] = d[i * 4] / 255 - .5; inp[N * N + i] = d[i * 4 + 1] / 255 - .5; inp[2 * N * N + i] = d[i * 4 + 2] / 255 - .5; }
  const out = await s.run({[s.inputNames[0]]:new ort.Tensor('float32', inp, [1, 3, N, N])}), y = out[s.outputNames[0]].data;
  let lo = Infinity, hi = -Infinity; for (let i = 0; i < y.length; i++) { if (y[i] < lo) lo = y[i]; if (y[i] > hi) hi = y[i]; }
  const id = tx.createImageData(N, N); for (let i = 0; i < N * N; i++) { const v = (y[i] - lo) / (hi - lo || 1) * 255; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
  tx.putImageData(id, 0, 0);
  const b = document.createElement('canvas'); b.width = w; b.height = h; const bx = b.getContext('2d', {willReadFrequently:true}); bx.imageSmoothingQuality = 'high'; bx.drawImage(t, 0, 0, w, h);
  const bd = bx.getImageData(0, 0, w, h).data, n = w * h, a = new Float32Array(n);
  // keep only what is near the person the fast model found (removes stray flags, chairs and specks)
  const hard = new Float32Array(n); for (let i = 0; i < n; i++) hard[i] = rough[i] > .3 ? 1 : 0;
  const rr = Math.max(3, Math.round(Math.min(w, h) * .015)), grow = box(hard, w, h, rr), near = new Float32Array(n); for (let i = 0; i < n; i++) near[i] = grow[i] > .01 ? 1 : 0;
  const prior = box(near, w, h, Math.max(2, rr >> 1));
  for (let i = 0; i < n; i++) a[i] = bd[i * 4] / 255 * Math.min(1, prior[i] * 1.5);
  // bits outside the fast model's person that don't touch it are background specks: clear them (strands of hair touch it)
  { const out = new Int32Array(n), stk = new Int32Array(n); let M = 0;
    for (let i = 0; i < n; i++) { if (out[i] || a[i] <= .06 || hard[i]) continue; M++; let sp = 0, touch = false; const list = []; stk[sp++] = i; out[i] = M;
      while (sp) { const j = stk[--sp], x = j % w; list.push(j); const nb = [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, j - w, j + w];
        for (const q of nb) { if (q < 0 || q >= n) continue; if (hard[q]) touch = true; else if (!out[q] && a[q] > .06) { out[q] = M; stk[sp++] = q; } } }
      if (!touch) for (const j of list) a[j] = 0; } }
  // drop islands much smaller than the person
  const lab = new Int32Array(n), sizes = [0], st = new Int32Array(n); let L = 0;
  for (let i = 0; i < n; i++) { if (lab[i] || a[i] <= .1) continue; L++; let sp = 0, cnt = 0; st[sp++] = i; lab[i] = L;
    while (sp) { const j = st[--sp], x = j % w; cnt++; const nb = [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, j - w, j + w];
      for (const q of nb) if (q >= 0 && q < n && !lab[q] && a[q] > .1) { lab[q] = L; st[sp++] = q; } }
    sizes.push(cnt); }
  const big = Math.max(0, ...sizes); if (L > 1) { const keep = new Float32Array(n); for (let i = 0; i < n; i++) keep[i] = lab[i] && sizes[lab[i]] >= big * .02 ? 1 : (a[i] <= .1 ? 1 : 0);
    const ks = box(keep, w, h, 1); for (let i = 0; i < n; i++) a[i] *= ks[i]; }
  return a;
}

/* tidy the high-quality matte: a light guided filter evens out ragged, noisy edges where hair and background are
   alike, and anywhere well inside the person is kept solid (the big model leaves pin-holes in faces now and then) */
function hqClean(px, a, rough, w, h) {
  const n = w * h, g = guided(px, a, w, h, Math.max(2, Math.round(Math.min(w, h) / 250)), 4e-3), hard = new Float32Array(n);
  for (let i = 0; i < n; i++) hard[i] = rough[i] > .5 ? 1 : 0;
  const inner = box(hard, w, h, Math.max(3, Math.round(Math.min(w, h) * .02))), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const v = a[i] * .4 + g[i] * .6, k = inner[i] > .995 ? 1 : 0; out[i] = Math.max(v, k); }
  return out;
}

async function mask(src, opt) {
  opt = opt || {};
  const s = await load();
  const W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height, k = Math.min(1, 1024 / Math.max(W0, H0));
  const c = document.createElement('canvas'); c.width = Math.round(W0 * k); c.height = Math.round(H0 * k);
  const cx = c.getContext('2d', {willReadFrequently:true}); cx.drawImage(src, 0, 0, c.width, c.height);
  const r = s.segment(c), m = r.confidenceMasks[0], raw = Float32Array.from(m.getAsFloat32Array()), w = m.width, h = m.height;
  r.confidenceMasks.forEach(x => x.close && x.close());
  const px = cx.getImageData(0, 0, w, h).data;
  const a = opt.hq ? hqClean(px, await hqAlpha(c, w, h, raw), raw, w, h) : guided(px, raw, w, h, Math.max(3, Math.round(Math.min(w, h) / 90)), 1.5e-3);
  const R = Math.max(4, Math.round(Math.min(w, h) / 60));
  let pm = [0, 0, 0], pn = 0; for (let i = 0; i < w * h; i += 3) if (a[i] > .9) { pm[0] += px[i * 4]; pm[1] += px[i * 4 + 1]; pm[2] += px[i * 4 + 2]; pn++; }
  return {w, h, a, px, R, hq:!!opt.hq, fg:foreground(px, a, w, h, R), touch:new Float32Array(w * h), pmean:pn ? pm.map(v => v / pn) : [128, 128, 128]};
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
function foreground(px, a, w, h, r, back) {
  const n = w * h, wt = new Float32Array(n), R = new Float32Array(n), G = new Float32Array(n), Bc = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = back ? (a[i] < .15 ? (1 - a[i]) ** 4 : 0) : a[i] > .85 ? a[i] ** 4 : 0; wt[i] = t; R[i] = px[i * 4] * t; G[i] = px[i * 4 + 1] * t; Bc[i] = px[i * 4 + 2] * t; }
  let mw = box(wt, w, h, r), mR = box(R, w, h, r), mG = box(G, w, h, r), mB = box(Bc, w, h, r);
  // a second, wider pass fills pixels the first could not reach
  const mw2 = box(wt, w, h, r * 3), mR2 = box(R, w, h, r * 3), mG2 = box(G, w, h, r * 3), mB2 = box(Bc, w, h, r * 3);
  const out = new Uint8ClampedArray(n * 3);
  for (let i = 0; i < n; i++) { const use1 = mw[i] > 1e-3, d = use1 ? mw[i] : mw2[i];
    if (d > 1e-5) { out[i * 3] = (use1 ? mR[i] : mR2[i]) / d; out[i * 3 + 1] = (use1 ? mG[i] : mG2[i]) / d; out[i * 3 + 2] = (use1 ? mB[i] : mB2[i]) / d; }
    else { out[i * 3] = px[i * 4]; out[i * 3 + 1] = px[i * 4 + 1]; out[i * 3 + 2] = px[i * 4 + 2]; } }
  return out;
}

/* fine hair: inside the uncertain band round the edge, alpha comes from where each pixel's colour sits between the
   person's colour and the background's (I = αF + (1−α)B), so thin strands stay half-transparent instead of cut off */
function hairAlpha(M) {
  if (M.hair) return M.hair;
  const {w, h, a, px, R} = M, n = w * h, Bk = M.bg || (M.bg = foreground(px, a, w, h, R, true)), F = M.fg, out = new Float32Array(a);
  const hard = new Float32Array(n); for (let i = 0; i < n; i++) hard[i] = a[i] > .5 ? 1 : 0;
  const near = box(hard, w, h, Math.max(3, Math.round(R * 1.2)));
  for (let i = 0; i < n; i++) { if (near[i] <= .01 || near[i] >= .99) continue;
    const fr = F[i * 3], fg = F[i * 3 + 1], fb = F[i * 3 + 2], br = Bk[i * 3], bgc = Bk[i * 3 + 1], bb = Bk[i * 3 + 2];
    const dr = fr - br, dg = fg - bgc, db = fb - bb, dd = dr * dr + dg * dg + db * db; if (dd < 400) continue;
    let al = ((px[i * 4] - br) * dr + (px[i * 4 + 1] - bgc) * dg + (px[i * 4 + 2] - bb) * db) / dd; al = al < 0 ? 0 : al > 1 ? 1 : al;
    const conf = Math.min(1, (Math.sqrt(dd) - 20) / 50) * (1 - Math.abs(near[i] - .5) * 1.2);
    out[i] = a[i] + (al - a[i]) * Math.max(0, conf); }
  return (M.hair = out);
}
/* the background with the person filled in from the surroundings (push–pull), so a blurred background has no ghost */
function plate(M) {
  if (M.plate) return M.plate;
  const {w, h, a, px} = M, near = box(a, w, h, Math.max(3, M.R)), lv = [];
  let W = w, H = h, c = new Float32Array(w * h * 3), wt = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { const k = near[i] < .04 ? 1 : 0; wt[i] = k; c[i * 3] = px[i * 4] * k; c[i * 3 + 1] = px[i * 4 + 1] * k; c[i * 3 + 2] = px[i * 4 + 2] * k; }
  lv.push({W, H, c, wt});
  while (W > 2 || H > 2) { const nW = Math.max(1, W >> 1), nH = Math.max(1, H >> 1), nc = new Float32Array(nW * nH * 3), nw = new Float32Array(nW * nH);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = Math.min(nH - 1, y >> 1) * nW + Math.min(nW - 1, x >> 1), i = y * W + x; nw[j] += wt[i]; nc[j * 3] += c[i * 3]; nc[j * 3 + 1] += c[i * 3 + 1]; nc[j * 3 + 2] += c[i * 3 + 2]; }
    W = nW; H = nH; c = nc; wt = nw; lv.push({W, H, c, wt}); }
  // pull: from the coarsest level up, fill pixels with little known background from the level above
  const col = L => { const o = new Float32Array(L.W * L.H * 3); for (let i = 0; i < L.W * L.H; i++) { const d = L.wt[i] || 1; o[i * 3] = L.c[i * 3] / d; o[i * 3 + 1] = L.c[i * 3 + 1] / d; o[i * 3 + 2] = L.c[i * 3 + 2] / d; } return o; };
  let up = col(lv[lv.length - 1]);
  for (let l = lv.length - 2; l >= 0; l--) { const L = lv[l], P = lv[l + 1], own = col(L), out = new Float32Array(L.W * L.H * 3);
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) { const i = y * L.W + x, j = Math.min(P.H - 1, y >> 1) * P.W + Math.min(P.W - 1, x >> 1), k = Math.min(1, L.wt[i]);
      for (let ch = 0; ch < 3; ch++) out[i * 3 + ch] = own[i * 3 + ch] * k + up[j * 3 + ch] * (1 - k); }
    up = out; }
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), id = x.createImageData(w, h);
  for (let i = 0; i < w * h; i++) { id.data[i * 4] = up[i * 3]; id.data[i * 4 + 1] = up[i * 3 + 1]; id.data[i * 4 + 2] = up[i * 3 + 2]; id.data[i * 4 + 3] = 255; }
  x.putImageData(id, 0, 0);
  // smooth the filled area a little so it reads as background
  const sm = document.createElement('canvas'); sm.width = Math.max(1, w >> 3); sm.height = Math.max(1, h >> 3); sm.getContext('2d').drawImage(cv, 0, 0, sm.width, sm.height);
  const fin = document.createElement('canvas'); fin.width = w; fin.height = h; const fx = fin.getContext('2d'); fx.drawImage(cv, 0, 0);
  const msk = document.createElement('canvas'); msk.width = w; msk.height = h; const mx = msk.getContext('2d'), md = mx.createImageData(w, h); for (let i = 0; i < w * h; i++) md.data[i * 4 + 3] = Math.min(255, near[i] * 400); mx.putImageData(md, 0, 0);
  const soft = document.createElement('canvas'); soft.width = w; soft.height = h; const sx = soft.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(sm, 0, 0, w, h); sx.globalCompositeOperation = 'destination-in'; sx.drawImage(msk, 0, 0);
  fx.drawImage(soft, 0, 0);
  return (M.plate = fin);
}
/* touch-up brush: x, y in mask pixels; sign +1 restores the person, −1 erases */
function paint(M, x, y, r, sign) {
  const T = M.touch, w = M.w, h = M.h, r2 = r * r;
  for (let j = Math.max(0, Math.floor(y - r)); j <= Math.min(h - 1, Math.ceil(y + r)); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(w - 1, Math.ceil(x + r)); i++) {
    const d2 = (i - x) ** 2 + (j - y) ** 2; if (d2 > r2) continue; const f = 1 - d2 / r2, k = j * w + i; T[k] = Math.max(-1, Math.min(1, T[k] + sign * f * .7)); }
}
/* a smooth blur: shrink in halves (no aliasing), soften with three box passes (≈ Gaussian, with alpha), and return the
   small canvas — enlarging an already-blurred picture stays smooth, unlike enlarging a tiny unblurred one (blocky) */
function blurCanvas(src, W, H, f) {
  const k = Math.max(1, Math.min(8, f / 3)), w = Math.max(2, Math.round(W / k)), h = Math.max(2, Math.round(H / k));
  let cur = src, cw = W, ch = H;
  while (cw / 2 > w) { const t = document.createElement('canvas'); t.width = Math.round(cw / 2); t.height = Math.round(ch / 2); const tx = t.getContext('2d'); tx.imageSmoothingQuality = 'high'; tx.drawImage(cur, 0, 0, t.width, t.height); cur = t; cw = t.width; ch = t.height; }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', {willReadFrequently:true}); x.imageSmoothingQuality = 'high'; x.drawImage(cur, 0, 0, w, h);
  const r = Math.max(1, Math.round(f / k * .9)), id = x.getImageData(0, 0, w, h), d = id.data, n = w * h, ch4 = [0, 1, 2, 3].map(() => new Float32Array(n));
  for (let i = 0; i < n; i++) { const a = d[i * 4 + 3] / 255; ch4[3][i] = a; ch4[0][i] = d[i * 4] * a; ch4[1][i] = d[i * 4 + 1] * a; ch4[2][i] = d[i * 4 + 2] * a; }   // premultiplied, so edges don't darken
  const out = ch4.map(p => box(box(box(p, w, h, r), w, h, r), w, h, r));
  for (let i = 0; i < n; i++) { const a = out[3][i]; d[i * 4 + 3] = a * 255; const q = a > 1e-4 ? 1 / a : 0; d[i * 4] = out[0][i] * q; d[i * 4 + 1] = out[1][i] * q; d[i * 4 + 2] = out[2][i] * q; }
  x.putImageData(id, 0, 0); return c;
}

/* edges: -1 loose … +1 tight. Returns a canvas the size of the source with the person on the chosen background.
   o: {edge, hair, light (0–100), fx:{kind:'shadow'|'glow', amt}, bg:{kind, colour, blur, tint, img}} */
function compose(src, M, o) {
  const W = src.naturalWidth || src.width, H = src.naturalHeight || src.height, e = +o.edge || 0;
  const out = document.createElement('canvas'); out.width = W; out.height = H; const x = out.getContext('2d');
  paintBg(x, W, H, o, src, M);
  // lighting: nudge the person's colour towards the background's average
  let g = [1, 1, 1];
  if (+o.light > 0 && o.bg && o.bg.kind !== 'none') { const s8 = document.createElement('canvas'); s8.width = s8.height = 8; const sx = s8.getContext('2d', {willReadFrequently:true}); sx.drawImage(out, 0, 0, 8, 8); const d8 = sx.getImageData(0, 0, 8, 8).data;
    const bm = [0, 0, 0]; for (let i = 0; i < 64; i++) { bm[0] += d8[i * 4]; bm[1] += d8[i * 4 + 1]; bm[2] += d8[i * 4 + 2]; }
    const lum = v => v[0] * .299 + v[1] * .587 + v[2] * .114, bl = lum(bm.map(v => v / 64)), pl = lum(M.pmean) || 1, s = Math.min(1, o.light / 100);
    g = [0, 1, 2].map(ch => { const chroma = Math.pow(((bm[ch] / 64 + 30) / (bl + 30)) / ((M.pmean[ch] + 30) / (pl + 30)), .5), bright = Math.pow((bl + 40) / (pl + 40), .25); return Math.max(.75, Math.min(1.3, 1 + (chroma * bright - 1) * s)); }); }
  const lo = M.hq ? Math.min(.9, Math.max(.02, .14 + .3 * e)) : Math.min(.9, Math.max(.05, .42 + .3 * e)), hi = M.hq ? Math.min(.99, lo + .62 - .3 * Math.max(0, e)) : Math.min(.99, lo + .32 - .14 * Math.max(0, e)), A = o.hair ? hairAlpha(M) : M.a, T = M.touch;
  const mc = document.createElement('canvas'); mc.width = M.w; mc.height = M.h;
  const mx = mc.getContext('2d'), id = mx.createImageData(M.w, M.h), d = id.data, P = M.px, F = M.fg;
  for (let i = 0, n = A.length; i < n; i++) { let t = (A[i] - lo) / (hi - lo); t = t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
    if (T[i]) { t += T[i]; t = t < 0 ? 0 : t > 1 ? 1 : t; }
    // edge pixels take the person's colour instead of the photo's, which still holds some of the old background
    const f = t >= .995 || T[i] > .3 ? 0 : Math.min(1, (1 - t) * 1.6);
    d[i * 4] = (P[i * 4] + (F[i * 3] - P[i * 4]) * f) * g[0]; d[i * 4 + 1] = (P[i * 4 + 1] + (F[i * 3 + 1] - P[i * 4 + 1]) * f) * g[1]; d[i * 4 + 2] = (P[i * 4 + 2] + (F[i * 3 + 2] - P[i * 4 + 2]) * f) * g[2];
    d[i * 4 + 3] = Math.round(t * 255); }
  mx.putImageData(id, 0, 0);
  x.imageSmoothingQuality = 'high';
  // a soft shadow below or glow around the person
  const fx = o.fx || {}; if ((fx.kind === 'shadow' || fx.kind === 'glow') && +fx.amt > 0) {
    const sil = document.createElement('canvas'); sil.width = M.w; sil.height = M.h; const sx = sil.getContext('2d'); sx.drawImage(mc, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = fx.kind === 'glow' ? (fx.colour || '#ffffff') : '#000000'; sx.fillRect(0, 0, M.w, M.h);
    const bl = blurCanvas(sil, M.w, M.h, fx.kind === 'glow' ? 14 : 10); x.save(); x.globalAlpha = Math.min(1, fx.amt / 100) * (fx.kind === 'glow' ? .9 : .65);
    const dx = fx.kind === 'shadow' ? W * .015 : 0, dy = fx.kind === 'shadow' ? H * .012 : 0; x.drawImage(bl, dx, dy, W, H); if (fx.kind === 'glow') x.drawImage(bl, 0, 0, W, H); x.restore(); }
  x.drawImage(mc, 0, 0, W, H);
  if (o.bw) bw(x, W, H);
  return out;
}
/* black and white, with a touch of contrast like a press photo */
function bw(x, W, H) { const id = x.getImageData(0, 0, W, H), d = id.data;
  for (let i = 0; i < d.length; i += 4) { let v = d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114; v = (v - 128) * 1.08 + 128; d[i] = d[i + 1] = d[i + 2] = v; }
  x.putImageData(id, 0, 0); }

function paintBg(x, W, H, o, src, M) {
  const b = o.bg || {kind:'none'};
  if (b.kind === 'blur') b.img = M ? plate(M) : src;   // the photo's own background with the person filled in, blurred (portrait mode)
  if (b.kind === 'colour') { x.fillStyle = b.colour || '#ffffff'; x.fillRect(0, 0, W, H); }
  else if (b.kind === 'grey') { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#eaecf0'); g.addColorStop(1, '#a2a9b1'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  else if (b.kind === 'party') { const g = x.createRadialGradient(W / 2, H * .35, 0, W / 2, H * .35, Math.max(W, H) * .8); g.addColorStop(0, tint(b.colour, .35)); g.addColorStop(1, b.colour); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  else if (b.kind === 'studio') { x.fillStyle = '#3b3f45'; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W * .5, H * .3, 0, W * .5, H * .3, Math.max(W, H) * .75); g.addColorStop(0, '#d5d8dc'); g.addColorStop(.45, '#8d939b'); g.addColorStop(1, '#3b3f45'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  else if (b.kind === 'stage') { const g = x.createRadialGradient(W * .5, H * .22, 0, W * .5, H * .35, Math.max(W, H) * .8); g.addColorStop(0, '#3d5a8a'); g.addColorStop(.5, '#16233d'); g.addColorStop(1, '#070b14'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  else if (b.kind === 'flag') {   // a soft, out-of-focus striped drape (drawn here, not a photo)
    const c = document.createElement('canvas'), cw = 120, ch = 150; c.width = cw; c.height = ch; const y = c.getContext('2d');
    y.fillStyle = '#f4f1ea'; y.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 13; i += 2) { y.fillStyle = '#b22234'; y.beginPath(); for (let k = 0; k <= cw; k += 4) { const yy = i * ch / 13 + Math.sin(k / 14 + i) * 4; k ? y.lineTo(k, yy) : y.moveTo(k, yy); } for (let k = cw; k >= 0; k -= 4) y.lineTo(k, (i + 1) * ch / 13 + Math.sin(k / 14 + i + 1) * 4); y.fill(); }
    y.fillStyle = '#3c3b6e'; y.fillRect(0, 0, cw * .42, ch * 7 / 13);
    const fold = y.createLinearGradient(0, 0, cw, 0); for (let k = 0; k <= 6; k++) fold.addColorStop(k / 6, k % 2 ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.06)'); y.fillStyle = fold; y.fillRect(0, 0, cw, ch);
    const sm = blurCanvas(c, cw, ch, 4); x.imageSmoothingQuality = 'high'; x.drawImage(sm, -W * .05, -H * .05, W * 1.1, H * 1.1);
    const v = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = v; x.fillRect(0, 0, W, H); }
  else if ((b.kind === 'image' || b.kind === 'blur') && b.img) {
    const I = b.img, r = Math.max(W / I.width, H / I.height), w = I.width * r, h = I.height * r, blur = +b.blur || 0;
    if (b.flip) { x.save(); x.translate(W, 0); x.scale(-1, 1); }
    if (blur > 0) {   // draw the picture at size, then blur it smoothly
      const full = document.createElement('canvas'); full.width = W; full.height = H; const fx = full.getContext('2d'); fx.imageSmoothingQuality = 'high'; fx.drawImage(I, (W - w) / 2, (H - h) / 2, w, h);
      x.imageSmoothingQuality = 'high'; x.drawImage(blurCanvas(full, W, H, Math.max(2, blur * Math.max(1, Math.max(W, H) / 500))), 0, 0, W, H);
    } else x.drawImage(I, (W - w) / 2, (H - h) / 2, w, h);
    if (b.flip) x.restore();
    // party (or chosen) colour laid over the picture
    if (b.tint > 0 && b.colour) { x.save(); x.globalAlpha = Math.min(1, b.tint / 100); const g = x.createRadialGradient(W / 2, H * .35, 0, W / 2, H * .35, Math.max(W, H) * .8); g.addColorStop(0, tint(b.colour, .3)); g.addColorStop(1, b.colour); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); }
  }
}
const tint = (hex, t) => { const h = String(hex || '#36c').replace('#', ''), f = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '0'); return '#' + [0, 2, 4].map(i => Math.round(parseInt(f.slice(i, i + 2), 16) + (255 - parseInt(f.slice(i, i + 2), 16)) * t).toString(16).padStart(2, '0')).join(''); };

/* the touch-up layer packed to and from an 8-bit greyscale PNG (so it can be saved with the image) */
function touchToBlob(M) { if (!M.touch.some(v => v)) return Promise.resolve(null); const c = document.createElement('canvas'); c.width = M.w; c.height = M.h; const x = c.getContext('2d'), id = x.createImageData(M.w, M.h);
  for (let i = 0; i < M.touch.length; i++) { const v = Math.round((M.touch[i] + 1) * 127.5); id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; } x.putImageData(id, 0, 0); return new Promise(r => c.toBlob(r, 'image/png')); }
function touchFrom(M, img) { const c = document.createElement('canvas'); c.width = M.w; c.height = M.h; const x = c.getContext('2d', {willReadFrequently:true}); x.drawImage(img, 0, 0, M.w, M.h); const d = x.getImageData(0, 0, M.w, M.h).data;
  for (let i = 0; i < M.touch.length; i++) { const v = d[i * 4] / 127.5 - 1; M.touch[i] = Math.abs(v) < .02 ? 0 : v; } }

WS.bgRemove = {load, loadHQ, hqReady:() => !!hqP, mask, compose, paintBg, bw, face, frameFor, paint, touchToBlob, touchFrom, ready:() => !!seg};
})();
