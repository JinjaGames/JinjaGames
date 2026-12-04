// Biten quizlerin kaydı: oynanma sayısı, istatistikler, son oynananlar, günün quizi sonucu ve sıralamaya gönderim.
import { stopClip } from "./audio.js?v=18d795a9";
import { chatReset } from "./chat.js?v=e45f9667";
import { bgRender, finishDaily, trackDaily } from "./home.js?v=a2618d59";
import { announceLobby } from "./lobbies.js?v=fb05e312";
import { countPlay, onPlays, plays, playsLoaded } from "./plays.js?v=1cb9ce5a";
import { profileDirty } from "./pubprofile.js?v=ddd08e47";
import { sheetCtx } from "./sheets.js?v=3743112c";
import { bump as statBump } from "./stats.js?v=07f89cd5";
import { $, fail, ic, num, sheet, store } from "./ui.js?v=e99683d4";
import { BASE, mode, pid, render, screen, setMode, setScreen, setView } from "./main.js?v=d7d4f847";
import { lobby, tabsSync } from "./session.js?v=c2096abd";

// ---------- oynanma sayısı: biten her quiz, oynayan herkesin kendi sayısına eklenir ----------
const playSeen = { code: "", ids: new Set() };
// istatistik: her soru sonucu bir kez sayılır (sayfa yenilense de)
function trackAnswer(v) {
  const q = v?.question;
  if (v?.phase !== "reveal" || !q?.reveal || !q.id) return;
  if (store.get("jqStatQ", "", sessionStorage) === q.id) return;
  store.set("jqStatQ", q.id, sessionStorage);
  const r = q.reveal.results?.[v.me];
  if (r) statBump({ answered: 1, correct: r.correct ? 1 : 0, points: num(r.points) });
}
// son oynanan quizler (profilde görünür; hesapla eşitlenir)
export function addRecent(id, name) {
  id = String(id || "");
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(id) || /^(my|dz)/.test(id)) { profileDirty(); return; }
  const list = store.get("jqRecent", []).filter((r) => r?.id && r.id !== id);
  store.set("jqRecent", [{ id, n: String(name || "").slice(0, 60), at: Date.now() }, ...list].slice(0, 20));
  profileDirty();
}
export function trackPlays(v) {
  trackAnswer(v);
  if (!v || !Array.isArray(v.history)) return;
  if (playSeen.code !== v.code) {
    // lobiye yeni girildi (ya da sayfa yenilendi): önceden bitmiş quizler sayılmaz
    playSeen.code = v.code;
    playSeen.ids = new Set(v.history.map((h) => h.id));
    trackDaily(v);
    return;
  }
  trackDaily(v);
  for (const h of v.history) {
    if (playSeen.ids.has(h.id)) continue;
    playSeen.ids.add(h.id);
    if (h.qid && h.top?.some((t) => t.pid === v.me)) countPlay(h.qid);
    // istatistik: biten quiz (lobide mi, birinci mi)
    if (h.top?.some((t) => t.pid === v.me)) {
      const first = h.top.length > 1 && h.top[0].pid === v.me && num(h.top[0].pts) > 0 && num(h.top[0].pts) > num(h.top[1]?.pts);
      statBump({ played: 1, lobby: v.solo ? 0 : 1, wins: first ? 1 : 0 });
      addRecent(h.qid, h.name);
    }
    if (h.qid?.startsWith("daily-") && h.top?.some((t) => t.pid === v.me)) finishDaily(h, v);
  }
}
export const playNum = (n) => (n >= 1e6 ? `${(n / 1e6).toLocaleString("tr", { maximumFractionDigits: 1 })} Mn` : n >= 1e4 ? `${Math.round(n / 1e3).toLocaleString("tr")} B` : n >= 1e3 ? `${(n / 1e3).toLocaleString("tr", { maximumFractionDigits: 1 })} B` : String(n));
export const playsTag = (l, cls = "plays") => { if (!playsLoaded() || String(l.id).startsWith("my") || String(l.id).startsWith("dz")) return ""; const n = plays(l.id); return `<span class="${cls}${n ? "" : " zero"}" title="${n ? `${num(n).toLocaleString("tr")} kez oynandı` : "Henüz oynanmadı"}">${ic("play")}${playNum(n)}</span>`; };
onPlays(() => { if (screen === "home" && !mode && !sheet.open) bgRender(); else if (screen === "detail") { const s = $("#dtPlays"); if (s && sheetCtx?.list) s.outerHTML = dtPlaysHtml(sheetCtx.list); } });
export const dtPlaysHtml = (l) => { const n = plays(l.id); return `<span id="dtPlays"${playsLoaded() ? "" : " hidden"}>${ic("play")}${n ? `${num(n).toLocaleString("tr")} kez oynandı` : "Henüz oynanmadı"}</span>`; };

// Kurucu lobide tek başına mı? (Bağlı başka oyuncu yok.)
export function hostAlone() {
  return mode?.role === "host" && !mode.game.players.some((p) => p.online && p.pid !== pid);
}
export function leaveRoom(silent = false, keepChat = false) {
  stopClip();
  mode?.game && clearTimeout(mode.game.timer);
  if (mode?.role === "host" && lobby.said) { lobby.said = false; announceLobby(mode.code, { open: false }); }
  clearTimeout(lobby.t);
  mode?.net?.close();
  if (!keepChat && mode) chatReset(); // sayfa açılırken (henüz lobi yokken) kayıtlı sohbet silinmesin
  setMode(null);
  setView(null);
  store.del("jqSession", sessionStorage);
  tabsSync();
  history.replaceState(null, "", location.pathname);
  if (!silent || screen === "room") {
    setScreen("home");
    render();
  }
}
export async function act(a) {
  try {
    if (!mode) return false;
    if (mode.role === "guest") await mode.net.act(a);
    else mode.game.handle(pid, a);
    return true;
  } catch (e) {
    fail(e);
    return false;
  }
}
export function inviteLink() {
  const u = new URL(BASE, location.href);
  u.search = "";
  u.hash = "";
  u.searchParams.set("room", mode.code);
  if (mode.vis === "locked" && mode.pw) u.searchParams.set("s", mode.pw);
  return u.href;
}
