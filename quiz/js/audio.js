// Ses: şarkı kesitlerini çalma (normal ve tersten), ses düzeyi, iOS ses kilidi ve dinleme hakkı.
import { cdn } from "./music.js?v=9d038163";
import { ytPaint } from "./stages.js?v=f8b0d103";
import { fail, num, store } from "./ui.js?v=a9e710cc";
import { hostNow, screen, view } from "./main.js?v=fd8b4b5b";
import { paint } from "./live.js?v=e74aa25a";

// ---------- ses ----------
export const audio = new Audio();
audio.preload = "auto";
export const volume = () => Math.min(1, Math.max(0, num(store.get("jqVolume", 0.8))));
// Kulak sesi doğrusal duymaz: çubuk kareli eğriyle uygulanır. 0 = tamamen sessiz, en sağ = sesin tamamı.
export const gainOf = (v) => (v <= 0.001 ? 0 : v * v);
audio.volume = gainOf(volume());
// Bir olayı bekler; hata ya da zaman aşımında reddeder.
function waitAudio(ev, ms) {
  return new Promise((res, rej) => {
    const done = (fn) => () => {
      clearTimeout(t);
      audio.removeEventListener(ev, ok);
      audio.removeEventListener("error", bad);
      fn();
    };
    const ok = done(res);
    const bad = done(() => rej(Error("load")));
    const t = setTimeout(done(() => rej(Error("timeout"))), ms);
    audio.addEventListener(ev, ok, { once: true });
    audio.addEventListener("error", bad, { once: true });
  });
}
// iOS Safari: <audio> ancak kullanıcı dokunuşuyla bir kez çalındıktan sonra, sonradan (otomatik) başlatılabilir.
// Bu yüzden ilk dokunuşta aynı eleman sessiz bir kayıtla "kilidi açılır"; sonraki tüm şarkılar bu elemanla çalınır.
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const SILENT = (() => {
  const n = 800, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
  const w = (o, t) => [...t].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true);
  v.setUint16(34, 8, true); w(36, "data"); v.setUint32(40, n, true); b.fill(128, 44);
  let bin = ""; for (const x of b) bin += String.fromCharCode(x);
  return "data:audio/wav;base64," + btoa(bin);
})();
let audioUnlocked = false;
function unlockAudio() {
  if (audioUnlocked) return;
  // Zaten bir şarkı yükleniyor/çalıyorsa o kendi dokunuşuyla zaten çalışır; elemanı bozma.
  if (player.playing || player.loading) return;
  try { rctx ??= new (window.AudioContext || window.webkitAudioContext)(); rctx.resume?.().catch(() => {}); } catch {}
  const keep = audio.muted;
  audio.muted = true;
  audio.src = SILENT;
  player.url = null; // gerçek şarkı sonra yeniden yüklensin
  const p = audio.play();
  const done = () => { audio.pause(); audio.muted = keep; };
  if (p?.then) p.then(() => { audioUnlocked = true; done(); }, () => { audio.muted = keep; });
  else { audioUnlocked = true; done(); }
}
for (const ev of ["touchend", "pointerup", "click", "keydown"]) addEventListener(ev, unlockAudio, { capture: true, passive: true });
async function startAt(offset) {
  // iOS, dokunuşsuz <audio> için hiç veri indirmez (loadedmetadata gelmez): sessiz başlatıp yüklemeyi tetikle.
  if (audio.readyState < 1 && IOS) {
    audio.muted = true;
    audio.play().catch(() => {});
  }
  if (audio.readyState < 1) await waitAudio("loadedmetadata", 9000);
  if (Math.abs(audio.currentTime - offset) > 0.05) {
    const seeked = waitAudio("seeked", 5000);
    audio.currentTime = offset;
    await seeked;
  }
  if (audio.readyState < 3) await waitAudio("canplay", 5000).catch(() => {});
  audio.volume = gainOf(volume());
  audio.muted = audio.volume === 0;
  await audio.play();
}
export const player = { url: null, qid: null, playing: false, stopT: null, startedAt: 0, clip: 0 };
// Kesit dosyası çalmadan önce bütünüyle indirilir: yavaş bağlantıda ileri sarma ve takılma beklenmez.
const blobs = new Map(); // adres -> blob: adresi
const warming = new Map(); // adres -> süren indirme
export function warm(url) {
  url = cdn(url);
  if (!url || blobs.has(url)) return Promise.resolve();
  if (!warming.has(url)) {
    warming.set(url, fetch(url)
      .then((r) => (r.ok ? r.blob() : Promise.reject(Error("load"))))
      .then((b) => {
        blobs.set(url, URL.createObjectURL(b));
        // yalnızca son birkaç kesit bellekte kalır
        for (const [k, v] of blobs) { if (blobs.size <= 4) break; URL.revokeObjectURL(v); blobs.delete(k); }
      })
      .finally(() => warming.delete(url)));
  }
  return warming.get(url);
}
const srcOf = (url) => blobs.get(url) || url;
export function prime(url) {
  url = cdn(url);
  if (url && url !== player.url) {
    player.url = url;
    audio.src = srcOf(url);
    audio.load();
  }
}
export function stopClip() {
  clearTimeout(player.stopT);
  player.endAt = 0;
  try { rsrc?.stop(); } catch {}
  rsrc = null;
  if (player.playing) audio.pause();
  player.playing = false;
  document.body.classList.remove("playing");
}
const playsKey = (qid) => "jqPlays:" + qid;
export const playsUsed = (qid) => store.get(playsKey(qid), 0, sessionStorage);
// Tersten çalma: önizleme indirilir, kesit ters çevrilip Web Audio ile çalınır.
export let rctx = null, rsrc = null, rgain = null;
const rcache = new Map();
export async function reversedClip(url, offset, clip) {
  rctx ??= new (window.AudioContext || window.webkitAudioContext)();
  const key = `${url}|${offset}|${clip}`;
  if (!rcache.has(key)) {
    rcache.set(key, (async () => {
      const buf = await (await fetch(url)).arrayBuffer();
      // Eski iOS sürümleri yalnızca callback'li decodeAudioData'yı destekler.
      const full = await new Promise((res, rej) => { const r = rctx.decodeAudioData(buf, res, rej); r?.then?.(res, rej); });
      const sr = full.sampleRate, a = Math.floor(offset * sr), len = Math.min(full.length - a, Math.floor(clip * sr));
      const out = rctx.createBuffer(full.numberOfChannels, len, sr);
      for (let ch = 0; ch < full.numberOfChannels; ch++) {
        const src = full.getChannelData(ch).subarray(a, a + len), dst = out.getChannelData(ch);
        for (let i = 0; i < len; i++) dst[i] = src[len - 1 - i];
      }
      return out;
    })());
    rcache.get(key).catch(() => rcache.delete(key));
  }
  return rcache.get(key);
}
async function listenReversed(q, auto) {
  player.loading = true;
  player.needTap = false;
  paint();
  try {
    rctx ??= new (window.AudioContext || window.webkitAudioContext)();
    // iOS'ta dokunuşsuz resume() hiç bitmeyen bir söz verir; bu yüzden beklemeden, zaman aşımıyla çağır.
    // (Dokunuşla çağrılmışsa senkron kısımda başlatıldığı için izin alınır.)
    const resumed = rctx.state === "running" ? null : Promise.race([rctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 600))]);
    const bufP = reversedClip(cdn(q.url), q.offset, q.clip);
    const buf = await Promise.race([bufP, new Promise((_, rej) => setTimeout(() => rej(Error("timeout")), 15000))]);
    if (resumed) await resumed;
    if (view?.question?.id !== q.id) { player.loading = false; return; }
    if (rctx.state !== "running") throw Object.assign(Error("tap"), { name: "NotAllowedError" });
    const g = (rgain = rctx.createGain());
    g.gain.value = gainOf(volume());
    rsrc = rctx.createBufferSource();
    rsrc.buffer = buf;
    rsrc.connect(g).connect(rctx.destination);
    rsrc.start();
  } catch (e) {
    player.loading = false;
    if (e.name === "NotAllowedError") player.needTap = true;
    if (!auto) fail(e.name === "NotAllowedError" ? Error("Dinlemek için butona dokun.") : Error("Kesit yüklenemedi. Tekrar dinle'ye bas."));
    paint();
    return;
  }
  player.loading = false;
  store.set(playsKey(q.id), playsUsed(q.id) + 1, sessionStorage);
  player.playing = true;
  player.qid = q.id;
  player.startedAt = performance.now();
  player.clip = q.clip * 1000;
  document.body.classList.add("playing");
  player.stopT = setTimeout(() => { stopClip(); paint(); }, q.clip * 1000);
  paint();
}
export async function listen(auto = false) {
  const q = view?.question;
  if (!q || view.phase !== "question" || !q.url || player.playing || q.mine) return;
  const now = hostNow();
  if (now < q.start || now >= q.end || playsUsed(q.id) >= 3) return;
  if (player.loading) return;
  if (q.reverse) return listenReversed(q, auto);
  prime(q.url);
  player.loading = true;
  player.needTap = false;
  paint();
  // Ses gerçekten ilerliyor mu? Bazen play() başarılı döner ama ağ takıldığı için ses gelmez.
  const flowing = async () => {
    const t0 = audio.currentTime;
    for (let i = 0; i < 16; i++) {
      await new Promise((r) => setTimeout(r, 100));
      if (audio.currentTime - t0 > 0.12) return true;
    }
    return false;
  };
  const reload = () => {
    audio.src = srcOf(player.url);
    audio.load();
  };
  try {
    let ok = false;
    for (let attempt = 0; attempt < 3 && !ok; attempt++) {
      if (attempt) reload(); // takılan ya da yarım kalan yükleme: kaynağı baştan yükle
      try {
        await startAt(q.offset);
        ok = await flowing();
        if (!ok) audio.pause();
      } catch (e) {
        if (e.name === "NotAllowedError") throw e;
      }
      if (view?.question?.id !== q.id) break;
    }
    if (!ok) throw Error("stall");
  } catch (e) {
    player.loading = false;
    // Tarayıcı otomatik çalmaya izin vermediyse diski parlat; dokununca çalar.
    if (e.name === "NotAllowedError") player.needTap = true;
    if (!auto) fail(e.name === "NotAllowedError" ? Error("Dinlemek için butona dokun.") : Error("Kesit yüklenemedi. Tekrar dinle'ye bas."));
    paint();
    return;
  }
  player.loading = false;
  // Soru bu arada değiştiyse çalma.
  if (view?.question?.id !== q.id) return stopClip();
  store.set(playsKey(q.id), playsUsed(q.id) + 1, sessionStorage);
  player.playing = true;
  player.qid = q.id;
  // Ses akışı kontrol edilirken çalan kısım da klipten sayılır (1 sn'lik kesit uzamasın).
  const played = Math.max(0, Math.min(0.5, audio.currentTime - q.offset)) * 1000;
  player.startedAt = performance.now() - played;
  player.clip = q.clip * 1000;
  player.endAt = num(q.offset) + num(q.clip); // sekme arka plandayken zamanlayıcılar gecikir; ses konumundan da durdurulur
  document.body.classList.add("playing");
  player.stopT = setTimeout(() => {
    stopClip();
    paint();
  }, q.clip * 1000 - played);
  paint();
}
audio.addEventListener("timeupdate", () => {
  if (player.playing && player.endAt && audio.currentTime >= player.endAt) { stopClip(); paint(); }
});
// Sekme arka plandayken (başka sekme, küçültülmüş pencere) ekran çizimi durur; ama soru açılınca kesit yine
// kendiliğinden çalmalı, süre ve geçişler işlemeli. Bu yüzden gizliyken de düzenli aralıkla işlenir.
setInterval(() => {
  if (!document.hidden || screen !== "room") return;
  paint();
  ytPaint();
}, 250);

