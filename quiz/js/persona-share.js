// Kişilik testi sonucu için paylaşılabilir görsel kart (1080x1350, Instagram/WhatsApp hikâye ve gönderisine uygun).
// Kart tarayıcıda <canvas> ile çizilir; hiçbir yere yüklenmez. Telefonda "Paylaş" sistemin paylaşım menüsünü açar
// (WhatsApp, Instagram, Telegram…); desteklemeyen tarayıcıda görsel indirilir.
// Bağımlılıklar persona.js'ten verilir (bu modül hiçbir şey içe aktarmaz; modül yükleme sırası değişmesin).
let AXES = [], LANG = "tr", esc = (x) => x, ic = () => "", sheet = null, sheetBody = null, toast = () => {};
export function setShareDeps(d) { ({ AXES, esc, ic, sheet, sheetBody, toast } = d); }
export function setShareLang(l) { LANG = l; }

const W = 1080, H = 1350;
const L = (pair) => (LANG === "en" ? pair[1] || pair[0] : pair[0]);
const tr = () => LANG !== "en";
const pct = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace(".", tr() ? "," : "."));
const pctTxt = (v) => (tr() ? `%${pct(v)}` : `${pct(v)}%`);
const code = (e) => [...e].map((c) => c.codePointAt(0).toString(16)).filter((h) => h !== "fe0f").join("_");
const SITE = "jinjagames.com/quiz";

function loadEmoji(e) {
  return new Promise((res) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = `https://fonts.gstatic.com/s/e/notoemoji/latest/${code(e)}/512.png`;
    setTimeout(() => res(null), 4000);
  });
}
function wrap(ctx, text, maxW, maxLines) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const keep = lines.slice(0, maxLines);
    let last = keep[maxLines - 1];
    while (ctx.measureText(last + "…").width > maxW && last.includes(" ")) last = last.slice(0, last.lastIndexOf(" "));
    keep[maxLines - 1] = last + "…";
    return keep;
  }
  return lines;
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function fit(ctx, text, font, size, maxW) {
  let s = size;
  do { ctx.font = font.replace("{s}", s); s -= 4; } while (ctx.measureText(text).width > maxW && s > 40);
}

export async function drawCard(t, res) {
  try { await document.fonts.ready; } catch {}
  const top = res.ranked[0];
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const hue = t.hue || 12;
  const DISP = '"Barlow Condensed", "Arial Narrow", sans-serif';
  const BODY = '"DM Sans", system-ui, sans-serif';

  // zemin
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, `hsl(${hue} 55% 16%)`);
  bg.addColorStop(1, "#0d0c11");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 430, 40, W / 2, 430, 520);
  glow.addColorStop(0, `hsla(${hue} 95% 60% / .55)`);
  glow.addColorStop(1, `hsla(${hue} 95% 60% / 0)`);
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  // ince desen: köşelerde halkalar
  ctx.strokeStyle = "rgba(255,255,255,.06)"; ctx.lineWidth = 2;
  for (let r = 120; r < 900; r += 90) { ctx.beginPath(); ctx.arc(W + 40, -40, r, 0, Math.PI * 2); ctx.stroke(); }

  // üst satır
  ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  ctx.fillStyle = "#fff"; ctx.font = `800 40px ${DISP}`;
  ctx.fillText("JINJA", 72, 104);
  const jw = ctx.measureText("JINJA").width;
  ctx.fillStyle = "#ff5b3a"; ctx.fillText("QUIZ", 72 + jw + 6, 104);
  ctx.textAlign = "right"; ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.font = `700 28px ${BODY}`;
  ctx.fillText(tr() ? "KİŞİLİK TESTİ" : "PERSONALITY TEST", W - 72, 102);

  // test adı
  ctx.textAlign = "center"; ctx.fillStyle = "rgba(255,255,255,.85)";
  fit(ctx, L(t.name), `700 {s}px ${BODY}`, 44, W - 160);
  ctx.fillText(L(t.name), W / 2, 196);

  // emoji
  const img = await loadEmoji(top.r.e);
  ctx.save();
  ctx.shadowColor = `hsla(${hue} 90% 50% / .6)`; ctx.shadowBlur = 60;
  if (img) ctx.drawImage(img, W / 2 - 170, 250, 340, 340);
  else { ctx.font = `300px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`; ctx.textBaseline = "middle"; ctx.fillText(top.r.e, W / 2, 420); ctx.textBaseline = "alphabetic"; }
  ctx.restore();

  // sonuç
  ctx.fillStyle = `hsl(${hue} 95% 70%)`; ctx.font = `800 30px ${BODY}`;
  ctx.fillText(tr() ? "SONUCUM" : "MY RESULT", W / 2, 662);
  ctx.fillStyle = "#fff";
  const name = L(top.r.n).toLocaleUpperCase(tr() ? "tr-TR" : "en-US");
  fit(ctx, name, `800 {s}px ${DISP}`, 132, W - 140);
  ctx.fillText(name, W / 2, 780);

  // eşleşme hapı
  const mt = `${pctTxt(top.match)} ${tr() ? "eşleşme" : "match"}`;
  ctx.font = `800 34px ${BODY}`;
  const mw = ctx.measureText(mt).width + 56;
  rr(ctx, W / 2 - mw / 2, 812, mw, 62, 31);
  ctx.fillStyle = "#ff5b3a"; ctx.fill();
  ctx.fillStyle = "#fff"; ctx.fillText(mt, W / 2, 855);

  // açıklama
  ctx.font = `500 34px ${BODY}`; ctx.fillStyle = "rgba(255,255,255,.82)";
  wrap(ctx, L(top.r.d), W - 200, 3).forEach((ln, i) => ctx.fillText(ln, W / 2, 940 + i * 46));

  // eksenler
  const y0 = 1100, bw = 390;
  AXES.forEach((a, k) => {
    const col = k % 2, row = Math.floor(k / 2);
    const x = 110 + col * (bw + 80), y = y0 + row * 92;
    const v = res.axes[k];
    ctx.textAlign = "left"; ctx.font = `700 24px ${BODY}`;
    ctx.fillStyle = v < 50 ? "#fff" : "rgba(255,255,255,.5)"; ctx.fillText(L(a.lo), x, y);
    ctx.textAlign = "right"; ctx.fillStyle = v >= 50 ? "#fff" : "rgba(255,255,255,.5)"; ctx.fillText(L(a.hi), x + bw, y);
    rr(ctx, x, y + 16, bw, 12, 6); ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.fill();
    ctx.beginPath(); ctx.arc(x + (bw * v) / 100, y + 22, 14, 0, Math.PI * 2);
    ctx.fillStyle = `hsl(${hue} 95% 62%)`; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = "#fff"; ctx.stroke();
  });

  // alt bilgi
  ctx.textAlign = "center"; ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.font = `600 28px ${BODY}`;
  ctx.fillText(tr() ? `Sen hangisisin? ${SITE}` : `Which one are you? ${SITE}`, W / 2, H - 50);

  return new Promise((r) => c.toBlob((b) => r(b), "image/png"));
}

const shareText = (t, top, url) => (tr()
  ? `${L(t.name)} testinde sonucum: ${top.r.e} ${L(top.r.n)} (${pctTxt(top.match)} eşleşme). Sen hangisisin? ${url}`
  : `My result in "${L(t.name)}": ${top.r.e} ${L(top.r.n)} (${pctTxt(top.match)} match). Which one are you? ${url}`);

export async function openShare(t, res, url = `https://${SITE}`) {
  const top = res.ranked[0];
  const T = tr()
    ? { title: "Sonucunu paylaş", wait: "Kart hazırlanıyor…", share: "Paylaş", save: "Görseli kaydet", wa: "WhatsApp", copy: "Metni kopyala", hint: "Telefonda “Paylaş” ile Instagram hikâyesine, WhatsApp'a ya da istediğin uygulamaya gönderebilirsin.", copied: "Metin kopyalandı.", saved: "Görsel kaydedildi." }
    : { title: "Share your result", wait: "Preparing your card…", share: "Share", save: "Save image", wa: "WhatsApp", copy: "Copy text", hint: "On your phone, “Share” sends it to an Instagram story, WhatsApp or any app you like.", copied: "Text copied.", saved: "Image saved." };
  sheetBody.innerHTML = `<div class="sheetHead"><h2 data-noi18n>${esc(T.title)}</h2><button class="icon" data-close aria-label="Kapat">${ic("x")}</button></div>
    <div class="pzShareImg" style="--h:${t.hue}"><span class="pzShareWait" data-noi18n>${esc(T.wait)}</span></div>
    <div class="pzShareBtns">
      <button class="btn primary" data-sh="share" disabled>${ic("send")}<span data-noi18n>${esc(T.share)}</span></button>
      <button class="btn soft" data-sh="save" disabled>${ic("image")}<span data-noi18n>${esc(T.save)}</span></button>
      <a class="btn soft wa" data-sh="wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(shareText(t, top, url))}">${ic("message-circle")}<span data-noi18n>${esc(T.wa)}</span></a>
      <button class="btn ghost" data-sh="copy">${ic("copy")}<span data-noi18n>${esc(T.copy)}</span></button>
    </div>
    <p class="muted pzShareHint" data-noi18n>${esc(T.hint)}</p>`;
  if (!sheet.open) sheet.showModal();
  const box = sheetBody.querySelector(".pzShareImg");
  const blob = await drawCard(t, res).catch(() => null);
  if (!sheet.open || !box.isConnected) return;
  const file = blob ? new File([blob], `jinjaquiz-${t.id}.png`, { type: "image/png" }) : null;
  if (blob) {
    const src = URL.createObjectURL(blob);
    box.innerHTML = `<img src="${src}" alt="${esc(L(top.r.n))}" width="1080" height="1350">`;
    sheet.addEventListener("close", () => setTimeout(() => URL.revokeObjectURL(src), 1000), { once: true });
  } else box.innerHTML = `<span class="pzShareWait">:(</span>`;
  const canFiles = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
  const btn = (k) => sheetBody.querySelector(`[data-sh="${k}"]`);
  btn("share").disabled = !file && !navigator.share;
  btn("save").disabled = !blob;
  btn("share").onclick = async () => {
    try {
      if (canFiles) await navigator.share({ files: [file], text: shareText(t, top, url) });
      else if (navigator.share) await navigator.share({ text: shareText(t, top, url) });
      else btn("save").click();
    } catch (e) { if (e && e.name !== "AbortError") btn("save").click(); }
  };
  btn("save").onclick = () => {
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast(T.saved);
  };
  btn("copy").onclick = () => navigator.clipboard?.writeText(shareText(t, top, url)).then(() => toast(T.copied), () => toast(shareText(t, top, url)));
}
