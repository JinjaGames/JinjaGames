// Lobi sohbeti ve emoji tepkileri: geçicidir, hiçbir yere yazılmaz; kurucu üzerinden herkese dağıtılır.
import { AVATARS } from "./avatars.js?v=7a799e4a";
import { isBadName, maskName } from "./badwords.js?v=6a18ca32";
import { sfx } from "./sfx.js?v=6879311b";
import { $, COLORS, esc, fail, ic, store, toast, uid } from "./ui.js?v=246b23b9";
import { avatar, mode, pid, screen, topbar, view } from "./main.js?v=42bb0a09";

// ---------- lobi sohbeti: geçici, hiçbir yere yazılmaz ----------
// Mesajlar yalnızca o an lobide olanlara gider (kurucunun tarayıcısı üzerinden); en fazla son 10 mesaj bellekte
// durur. Sonradan katılan eskileri görmez; lobiden çıkınca ya da lobi kapanınca hepsi silinir. Quizler ve oyunlar
// arasında sürer. Ad, kurucudaki oyuncu kaydından yazılır (başkası adına mesaj atılamaz).
export const CHAT_MAX = 10;
export const chat = { code: "", list: [], exp: false, min: store.get("jqChatMin", false), unread: 0, rate: new Map() };
export const chatClean = (t) => String(t ?? "").replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩]/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
const chatMask = (t) => t.replace(/\S+/g, (w) => (isBadName(w) ? "*".repeat(Math.min(8, Math.max(3, [...w].length))) : w));
// Sohbet bu sekmede (oturum deposunda) da tutulur: sayfa yenilenince ya da bağlantı yeniden kurulunca kaybolmaz.
// Lobiden çıkınca silinir.
export function chatReset(code = "") {
  const keep = code ? store.get("jqChat", null, sessionStorage) : null;
  Object.assign(chat, { code, list: [] });
  if (!code) { chat.exp = false; store.del("jqChat", sessionStorage); }
  chat.rate.clear();
  if (keep?.code === code && Array.isArray(keep.list)) for (const m of keep.list.slice(-CHAT_MAX)) chatAdd(m, true);
  chatDraw();
}
export function chatAdd(m, quiet = false) {
  if (!m || typeof m !== "object") return;
  const text = chatMask(chatClean(m.text));
  if (!text) return;
  const msg = {
    id: String(m.id || "").replace(/[^a-z0-9]/g, "").slice(0, 12) || uid(),
    pid: String(m.pid || "").replace(/[^a-z0-9]/g, "").slice(0, 16),
    name: chatClean(m.name).slice(0, 20) || "Oyuncu",
    avatar: AVATARS.includes(m.avatar) ? m.avatar : "headphones",
    color: COLORS.includes(m.color) ? m.color : "coral",
    text,
  };
  if (chat.list.some((x) => x.id === msg.id)) return;
  chat.list = [...chat.list, msg].slice(-CHAT_MAX);
  if (chat.code) store.set("jqChat", { code: chat.code, list: chat.list }, sessionStorage);
  if (quiet) return;
  if (msg.pid !== pid) {
    sfx("pick");
    if (chat.min) { chat.unread = Math.min(99, chat.unread + 1); topbar(); }
  }
  chatDraw();
}
// Kurucu: mesajı doğrular, hızını sınırlar (10 sn'de en çok 5), herkese yollar.
export function hostChat(from, text) {
  if (mode?.role !== "host") return false;
  const p = mode.game.players.find((x) => x.pid === from);
  const t = chatClean(text);
  if (!p || !t) return false;
  const now = Date.now();
  const r = (chat.rate.get(from) || []).filter((x) => now - x < 10000);
  if (r.length >= 5) return false;
  r.push(now);
  chat.rate.set(from, r);
  const msg = { id: uid(), pid: from, name: p.name, avatar: p.avatar, color: p.color, text: chatMask(t) };
  chatAdd(msg);
  mode.net?.chat(msg);
  return true;
}
export function chatSend(text) {
  const t = chatClean(text);
  if (!t || !mode || mode.role === "solo") return false;
  if (mode.role === "host") {
    if (!hostChat(pid, t)) { toast("Biraz yavaş: birkaç saniye sonra tekrar yaz.", "bad"); return false; }
    return true;
  }
  try { mode.net.chat(t); return true; } catch (e) { fail(e); return false; }
}
// Sohbet kutusu sayfaya sabittir (gartic.io gibi): bilgisayarda sağda, telefonda en altta.
// Telefonda kapalıyken son iki mesaj ve yazma kutusu görünür; mesajlara dokununca son 10 mesaja açılır.
const chatEl = document.createElement("section");
chatEl.id = "chatBox";
chatEl.className = "chatBox";
chatEl.hidden = true;
export function chatBuild() {
  chatEl.setAttribute("aria-label", "Lobi sohbeti");
  chatEl.innerHTML = `<header class="chatHead"><span class="chatTitle"><b>Sohbet</b></span><small>Geçici · son 10 mesaj</small><button type="button" class="icon sm chatExp" aria-label="Sohbeti genişlet ya da daralt">${ic("chevron-down")}</button><button type="button" class="icon sm chatMin" aria-label="Sohbeti kapat" title="Sohbeti kapat">${ic("x")}</button></header>
  <ol class="chatList" id="chatList" aria-live="polite"></ol>
  <form class="chatForm" id="chatForm" autocomplete="off"><button type="button" class="icon sm chatMin chatMinM" aria-label="Sohbeti kapat" title="Sohbeti kapat">${ic("x")}</button><button type="button" class="icon sm emoBtn" aria-label="Emoji gönder" title="Emoji gönder">${ic("smile-plus")}</button><input id="chatIn" maxlength="200" placeholder="Mesaj yaz…" enterkeyhint="send" aria-label="Mesaj yaz"><button class="btn primary" type="submit" aria-label="Gönder">${ic("send")}</button></form>`;
  if (!chatEl.hidden) chatDraw();
}
chatBuild();
document.body.append(chatEl);
const chatMobile = () => matchMedia("(max-width: 1099px)").matches;
// Sohbet kapatılınca üst çubukta bir düğmeye dönüşür (yeni mesaj sayısıyla); tercih hatırlanır.
export function chatMinimize(min) {
  chat.min = !!min;
  store.set("jqChatMin", chat.min);
  if (!chat.min) chat.unread = 0;
  chatVis(true);
  topbar();
  if (!chat.min && !chatMobile()) $("#chatIn")?.focus();
}
chatEl.addEventListener("click", (e) => {
  const eb = e.target.closest(".emoBtn");
  if (eb) return emoOpen(eb);
  if (e.target.closest(".chatMin")) return chatMinimize(true);
  if (e.target.closest(".chatExp")) { chat.exp = !chat.exp; return chatDraw(); }
  if (e.target.closest(".chatList") && chatMobile() && !chat.exp) { chat.exp = true; chatDraw(); }
});
// telefonda sohbet çubuğunun yüksekliği kadar alttan boşluk (alt düğmeler çubuğun üstünde kalsın)
new ResizeObserver(() => document.documentElement.style.setProperty("--chatH", `${chatEl.hidden ? 0 : chatEl.offsetHeight}px`)).observe(chatEl);
// Sohbet yalnızca bir lobideyken (kurucu ya da oyuncu) lobi ve oyun ekranında görünür; tek başına oyunda yok.
export function chatVis(force = false) {
  const on = !!mode && mode.role !== "solo" && screen === "room" && !chat.min;
  document.body.classList.toggle("hasChat", on);
  if (chatEl.hidden === !on && !force) return;
  chatEl.hidden = !on;
  if (!on) document.documentElement.style.setProperty("--chatH", "0px");
  chatDraw();
}
function chatDraw() {
  chatEl.classList.toggle("exp", !!chat.exp);
  const list = $("#chatList");
  list.innerHTML = chat.list.length
    ? chat.list.map((m) => `<li class="${m.pid === pid ? "me" : ""}" data-noi18n>${avatar(view?.players?.find((p) => p.pid === m.pid) || m, "xs")}<span class="chatMsg"><b>${esc(maskName(m.name))}</b> <span>${esc(m.text)}</span></span></li>`).join("")
    : `<li class="chatEmpty">Henüz mesaj yok. Selam ver! 👋</li>`;
  list.scrollTop = list.scrollHeight;
}

// ---------- emoji tepkileri: lobide ve oyunda herkes görür; hiçbir yere yazılmaz ----------
const EMOS = ["😂", "🔥", "👏", "😮", "😭", "🤔", "❤️", "👍"];
const emoLayer = document.createElement("div");
emoLayer.className = "emoLayer";
emoLayer.setAttribute("aria-hidden", "true");
const emoTray = document.createElement("div");
emoTray.className = "emoTray";
emoTray.hidden = true;
emoTray.setAttribute("role", "group");
emoTray.setAttribute("aria-label", "Emoji gönder");
emoTray.innerHTML = EMOS.map((e, i) => `<button type="button" data-emo="${i}" aria-label="${e}">${e}</button>`).join("");
document.body.append(emoLayer, emoTray);
export function emoOpen(btn) {
  if (!emoTray.hidden) return emoClose();
  emoTray.hidden = false;
  const r = btn.getBoundingClientRect();
  const w = emoTray.offsetWidth, h = emoTray.offsetHeight;
  emoTray.style.left = `${Math.round(Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2)))}px`;
  emoTray.style.top = `${Math.round(r.top > h + 16 ? r.top - h - 8 : r.bottom + 8)}px`;
}
function emoClose() { emoTray.hidden = true; }
emoTray.addEventListener("click", (e) => {
  const b = e.target.closest("[data-emo]");
  if (b) emoSend(Number(b.dataset.emo));
});
document.addEventListener("pointerdown", (e) => { if (!emoTray.hidden && !e.target.closest(".emoTray, .emoBtn")) emoClose(); }, true);
addEventListener("keydown", (e) => { if (e.key === "Escape") emoClose(); });
const emoRate = new Map();
// Kurucu: tepkiyi doğrular, hızını sınırlar (4 sn'de en çok 8), herkese yollar.
// Oyuncu kendi tarafında 4 sn'de 6 ile sınırlanır ve uyarılır: kurucuya ulaşan her tepki herkese gider (sessizce düşmez).
export function hostEmo(from, e) {
  if (mode?.role !== "host") return;
  const i = Number(e);
  if (!Number.isInteger(i) || i < 0 || i >= EMOS.length || !mode.game.players.some((p) => p.pid === from)) return;
  const now = Date.now();
  const r = (emoRate.get(from) || []).filter((t) => now - t < 4000);
  if (r.length >= (from === pid ? 6 : 8)) return false;
  r.push(now);
  emoRate.set(from, r);
  const m = { pid: from, e: i };
  emoShow(m);
  mode.net?.emo(m);
  return true;
}
function emoSend(i) {
  if (!mode || mode.role === "solo") return;
  if (mode.role === "host") { if (hostEmo(pid, i) === false) toast("Biraz yavaş!", "bad"); return; }
  const now = Date.now();
  const r = (emoRate.get(pid) || []).filter((t) => now - t < 4000);
  if (r.length >= 6) return toast("Biraz yavaş!", "bad");
  try { mode.net.emo(i); r.push(now); emoRate.set(pid, r); } catch (e) { fail(e); }
}
export function emoShow(m) {
  const i = Number(m?.e);
  if (!Number.isInteger(i) || !EMOS[i] || document.hidden) return;
  const p = view?.players?.find((x) => x.pid === String(m.pid || ""));
  const el = document.createElement("div");
  el.className = "emoFly";
  el.style.setProperty("--x", `${Math.round(Math.random() * 110)}px`);
  el.style.setProperty("--r", `${Math.round(Math.random() * 24 - 12)}deg`);
  el.innerHTML = `<span class="emoBig">${EMOS[i]}</span>${p ? `<span class="emoWho" data-noi18n>${avatar(p, "xs")}<b>${esc(maskName(p.name))}</b></span>` : ""}`;
  emoLayer.append(el);
  while (emoLayer.children.length > 14) emoLayer.firstChild.remove();
  setTimeout(() => el.remove(), 2800);
}

