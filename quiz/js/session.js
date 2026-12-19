// Oyun oturumu: lobi kurma ve katılma (kurucu / oyuncu), oturumun sayfa yenilenince sürmesi, sekmeler arası lobi
// devri, quiz istekleri, kuruculuk devri ve açık lobi duyurusu.
import { listen, player, playsUsed, stopClip } from "./audio.js?v=1f095b2b";
import { maskName } from "./badwords.js?v=6a18ca32";
import { playerMap } from "./cards.js?v=037fddff";
import { CHAT_MAX, chat, chatAdd, chatClean, chatReset, emoShow, hostChat, hostEmo } from "./chat.js?v=11df0908";
import { kindName } from "./detail.js?v=909b2ddf";
import { Game, MAX_PLAYERS } from "./engine.js?v=d7d1c734";
import { allLists, cover } from "./home.js?v=53836e84";
import { autoPlayedFor } from "./live.js?v=e74aa25a";
import { fetchCommunity } from "./community.js?v=965e5ab5";
import { announceLobby } from "./lobbies.js?v=e49f40da";
import { cdn, realPic } from "./music.js?v=9d038163";
import { guestRoom, hostRoom, newCode, validCode } from "./net.js?v=89a4c749";
import { sfx } from "./sfx.js?v=6879311b";
import { openSheet } from "./sheets.js?v=50341f76";
import { lobbyElsewhere, tabsUpdate } from "./tabs.js?v=cf76c530";
import { hostAlone, leaveRoom, trackPlays } from "./tracking.js?v=dafbb038";
import { EMOJIS } from "./trivia.js?v=407248e6";
import { cleanView, esc, fail, ic, store, toast, ui } from "./ui.js?v=a9e710cc";
import { askPw, avatar, hostNow, mode, pid, profile, render, screen, setLastSig, setMode, setPid, setPwAsk, setScreen, setView, view } from "./main.js?v=fd8b4b5b";

// ---------- oturum ----------
// Kurucunun oyun durumu (cevaplar dahil) oturum deposunda düz metin durmasın: basit karıştırma.
// Tam gizlilik değildir; geliştirici araçlarına bakıp cevabı okumayı zorlaştırır.
function seal(obj) {
  let k = sessionStorage.getItem("jqK");
  if (!k) sessionStorage.setItem("jqK", (k = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("")));
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  for (let i = 0; i < bytes.length; i++) bytes[i] ^= parseInt(k.substr((i % 16) * 2, 2), 16) ^ (i * 31) & 255;
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
export function unseal(str) {
  const k = sessionStorage.getItem("jqK");
  if (!k || typeof str !== "string") return null;
  const bytes = Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
  for (let i = 0; i < bytes.length; i++) bytes[i] ^= parseInt(k.substr((i % 16) * 2, 2), 16) ^ (i * 31) & 255;
  return JSON.parse(new TextDecoder().decode(bytes));
}
let tabSig = "";
export function tabsSync() {
  const s = mode && mode.role !== "solo" ? mode.role + mode.code : "";
  if (s !== tabSig) { tabSig = s; tabsUpdate(); }
}
export function persist() {
  tabsSync();
  if (!mode || mode.role === "solo") return;
  try {
    store.set("jqSession", { role: mode.role, code: mode.code, game: mode.role === "host" ? seal(mode.game) : null, vis: mode.vis || "private", pw: mode.pw || "", ad: !!mode.adopted }, sessionStorage);
  } catch {}
}
function onGame(game) {
  if (!mode || mode.game !== game) return; // lobiden çıkıldıktan sonra gelen olaylar
  // Kuruculuğu devralınan lobide oyun durumu başkasının tarayıcısından geldi: ekrana oyuncularınki gibi süzülerek çizilir.
  setView(mode.adopted ? cleanView(game.view(pid)) : game.view(pid));
  mode.net?.sendState((p) => game.view(p));
  persist();
  // daha önce sorulan sorular bu tarayıcıda hatırlanır (aynı quiz yeniden açılınca aynı sorular gelmesin)
  if (game.usedDirty) { game.usedDirty = false; store.set("jqSeen", game.used); }
  trackPlays(view);
  lobbyAnnounce();
  render();
}
// ---------- sekmeler arası lobi devri ----------
// Lobi öbür sekmeye verilirken bu sekme sessizce çıkar (oyunculara "lobi kapandı" denmez); yeni sekme aynı
// kimlikle (pid) bağlanır: kurucuysa oyun kaldığı yerden sürer, oyuncuysa puanı ve sırası korunur.
export function giveLobby() {
  if (!mode || mode.role === "solo") return null;
  const d = mode.role === "host"
    ? { role: "host", pid, game: JSON.parse(JSON.stringify(mode.game)), vis: mode.vis || "private", pw: mode.pw || "", ad: !!mode.adopted, chat: chat.list.slice(-CHAT_MAX) }
    : { role: "guest", pid, code: mode.code, pw: mode.pw || "", chat: chat.list.slice(-CHAT_MAX) };
  stopClip();
  if (mode.game) clearTimeout(mode.game.timer);
  if (mode.role === "host") { clearTimeout(lobby.t); lobby.said = false; mode.net?.close({ quiet: true }); }
  else mode.net?.close();
  setMode(null);
  setView(null);
  chatReset();
  store.del("jqSession", sessionStorage);
  tabsSync();
  setScreen("home");
  render();
  toast("Lobi öbür sekmeye taşındı.");
  return d;
}
export function adoptLobby(d) {
  if (!d || !/^[a-z0-9]{4,16}$/i.test(String(d.pid || ""))) return;
  if (mode) leaveRoom(true);
  setPid(String(d.pid));
  store.set("jqPid", pid, sessionStorage);
  const code = d.role === "host" ? d.game?.code : d.code;
  if (!validCode(String(code || ""))) return;
  store.set("jqChat", { code, list: Array.isArray(d.chat) ? d.chat.slice(-CHAT_MAX) : [] }, sessionStorage);
  if (d.role === "host") {
    try { startHost({ restore: d.game, vis: d.vis, pw: d.pw, adopted: d.ad }); } catch (e) { return fail(e); }
  } else startGuest(code, { pw: d.pw || "", own: true });
  toast("Lobi bu sekmeye taşındı.");
}
export function startHost({ solo = false, restore = null, vis = "private", pw = "", adopted = false } = {}) {
  if (!profile) return openSheet("profile", { then: () => startHost({ solo }) });
  // aynı tarayıcının başka bir sekmesinde lobi açıksa ikinci lobi kurulmaz
  if (!solo && !restore && lobbyElsewhere()) return openSheet("elsewhere");
  const code = restore?.code || newCode();
  const game = restore
    ? Game.restore(restore, onGame)
    : new Game({ code, solo, host: { pid, profile }, onChange: onGame });
  if (!restore) game.used = store.get("jqSeen", {});
  if (chat.code !== code) chatReset(solo ? "" : code);
  setMode({ role: solo ? "solo" : "host", game, code, vis: solo ? "private" : ["public", "locked"].includes(vis) ? vis : "private", pw: String(pw || "").slice(0, 20), adopted: !!adopted });
  if (!solo) attachHost();
  setScreen("room");
  onGame(game);
  return game;
}
// Kurucunun ağ bağlantısı. Telefon arka plana düşünce (ör. kodu WhatsApp'tan paylaşırken) tarayıcı
// röle ve eş bağlantılarını kapatabilir; sayfa öne gelince bu fonksiyonla yeniden kurulur.
function attachHost() {
  const { game, code } = mode;
  mode.net = hostRoom(code, {
      // Aynı cihazdan yeniden gelen oyuncu (sekme kapanıp link yeniden açıldı, telefon uygulamayı kapattı)
      // eski kaydını devralır: lobide ikinci bir kopyası oluşmaz, puanı korunur.
      claim(p, key, pw) {
        if (p === game.hostId) return { err: "Bu kimlikle katılamazsın." };
        const ex = game.players.find((x) => x.pid === p);
        if (ex) return ex.key && ex.key !== key ? { err: "Bu oyuncu lobide zaten bağlı. Birkaç saniye sonra tekrar dene." } : {};
        const same = game.byKey(key);
        if (same) return { old: same.pid };
        // şifreli lobi: lobide olmayan herkes şifreyi bilmeli (aynı cihazdan geri dönen hariç)
        if (mode.vis === "locked" && mode.pw && pw !== mode.pw) return { err: "Bu lobi şifreli.", pw: true };
        return {};
      },
      onHello(p, prof, key, old) {
        try {
          if (old) game.rebind(old, p);
          const known = game.players.some((x) => x.pid === p);
          game.join(p, prof, key);
          game.emit();
          if (!known && game.phase === "lobby") toast(`${prof?.name || "Bir oyuncu"} lobiye katıldı.`);
          // sohbet lobi kapanana kadar sürer: katılan / geri dönen oyuncuya son mesajlar da gider
          const hist = chat.list.slice(-CHAT_MAX);
          if (hist.length) setTimeout(() => mode?.net?.chatTo?.(p, hist), 400);
          return null;
        } catch (e) {
          return e.message;
        }
      },
      onBack(p, prof) {
        // Arka planda sessiz kalıp düşen oyuncu yeniden ses verdi
        try {
          if (game.players.some((x) => x.pid === p)) game.setOnline(p, true);
          else game.join(p, prof);
          game.emit();
        } catch {}
      },
      onAction: (p, a) => (a?.type === "suggest" ? hostSuggest(p, a) : game.handle(p, a)),
      onChat: (p, text) => hostChat(p, text),
      onEmo: (p, e) => hostEmo(p, e),
      onLeave(p) {
        game.setOnline(p, false);
        game.emit();
        // Kurucu ana sayfadayken son oyuncu da çıktıysa lobiyi kapat; dönülecek kimse kalmadı.
        if (screen !== "room" && hostAlone()) leaveRoom();
      },
    });
}
// Sekmeye geri dönüldü. Eskiden kurucu her dönüşte bağlantıyı kapatıp yeniden kuruyordu; bu da lobideki herkesi
// bir anlığına düşürüyor, bazen lobiyi dağıtıyordu. Artık bağlantılar yaşıyorsa dokunulmaz (röle bağlantılarını
// kütüphane kendisi yeniler); yalnızca hiçbir oyuncuyla bağlantı kalmadıysa (telefon uzun süre arka plandaysa) yeniden kurulur.
let hiddenAt = 0;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  // arka plandayken çalamayan kesit: öne gelince hemen çal
  const q = view?.question;
  if (screen === "room" && view?.phase === "question" && q && autoPlayedFor === q.id && !q.mine && !player.playing && !player.loading && playsUsed(q.id) === 0 && hostNow() < q.end) listen(true);
  if (!mode || mode.role === "solo" || !hiddenAt) return;
  const away = Date.now() - hiddenAt;
  hiddenAt = 0;
  if (away < 2500) return;
  try {
    if (mode.role === "host") {
      const others = mode.game.players.some((p) => p.pid !== pid && p.online);
      if (others && mode.net && mode.net.live() === 0 && away > 8000) {
        mode.net.close({ quiet: true });
        attachHost();
      } else mode.net?.sendState((p) => mode.game.view(p));
    } else if (mode.role === "guest" && !mode.connecting && !mode.net?.alive()) {
      startGuest(mode.code, { pw: mode.pw });
    }
  } catch {}
});
export function startGuest(code, { fromList = false, pw = "", keepChat = false, moving = false, own = false } = {}) {
  if (!profile) return openSheet("profile", { then: () => startGuest(code, { fromList, pw }) });
  if (!own && !(mode?.role === "guest" && mode.code === code) && lobbyElsewhere()) return openSheet("elsewhere", { code, pw });
  setPwAsk(null);
  const same = mode?.role === "guest" && mode.code === code;
  leaveRoom(true, same || keepChat);
  if (chat.code !== code) chatReset(code);
  setMode({ role: "guest", code, connecting: true, since: Date.now(), fromList, moving, pw: String(pw || "").slice(0, 20) });
  setView(null);
  setScreen("room");
  mode.net = guestRoom(code, pid, profile, mode.pw, {
    onState(s) {
      if (mode?.role !== "guest") return;
      if (!s || typeof s !== "object") return;
      const first = mode.connecting;
      mode.connecting = false;
      mode.lost = false;
      mode.moving = false;
      const was = view?.phase;
      setView(cleanView(s));
      // Açık lobi listesinden katıldı ama oyun o arada başlamış
      if (first && mode.fromList && view.phase !== "lobby") toast("Bu lobide oyun başladı. Sıradaki sorudan itibaren sen de oynarsın.");
      trackPlays(view);
      if (was === "done" && view.phase === "lobby") {
        setScreen("room");
        toast("Kurucu herkesi lobiye döndürdü.");
      }
      persist();
      render();
    },
    onDenied(reason, needPw) {
      if (mode?.role !== "guest") return;
      const hadPw = mode.pw;
      leaveRoom(true);
      if (needPw) return askPw(code, hadPw ? "Şifre yanlış, tekrar dene." : "");
      toast(reason, "bad");
    },
    onHostLost() {
      if (mode?.role !== "guest") return;
      mode.lost = true;
      render();
    },
    onHostBack() {
      if (mode?.role !== "guest") return;
      mode.lost = false;
      if (mode.moving) { mode.moving = false; return toast("Yeni kurucuya bağlandın."); }
      toast("Kurucu geri döndü.");
    },
    onChat(m) {
      if (mode?.role === "guest" && chat.code === code) chatAdd(m);
    },
    onEmo(m) {
      if (mode?.role === "guest" && mode.code === code) emoShow(m);
    },
    onMoving() {
      if (mode?.role !== "guest" || mode.code !== code) return;
      mode.moving = true;
      setLastSig("");
      render();
    },
    onTakeover(m) {
      if (mode?.role !== "guest" || mode.code !== code) return;
      takeOver(m, code);
    },
  });
  persist();
  render();
}
// ---------- istekler: oyuncular quiz önerir, kurucu ve herkes görür, oy verir ----------
// Oyuncu yalnızca quizin kimliğini yollar; ad ve görsel kurucunun kendi listesinden alınır (sahte istek olmaz).
function hostSuggest(from, a, fetched = false) {
  const g = mode?.game;
  if (mode?.role !== "host" || !g) return;
  const id = String(a?.id ?? "").slice(0, 80);
  let s = g.sugg?.find((x) => x.id === id);
  if (!s && /^dz\d{1,12}$/.test(id)) {
    const ar = a.artist || {};
    const name = chatClean(ar.name).slice(0, 60);
    if (!name || String(ar.id) !== id.slice(2)) throw Error("Geçersiz istek.");
    const pic = realPic(cdn(ar.picture)) ? cdn(ar.picture) : "";
    s = { id, name, picture: pic, emoji: "", kind: "song", cat: "", dz: { id: Number(id.slice(2)), name, picture: pic } };
  } else if (!s) {
    const l = allLists().find((x) => String(x.id) === id);
    // az önce yayınlanan topluluk quizi kurucuda henüz yok: rölelerden getirip isteği yeniden işle
    if (!l && !fetched && /^nq-[0-9a-f]{16}-[a-z0-9]{6,24}$/.test(id)) return void fetchForSuggest(from, a, g);
    if (!l || l.genre === "Senin" || String(l.id).startsWith("my")) throw Error("Bu quiz kurucuda bulunamadı. Başka bir quiz seç.");
    s = { id: String(l.id), name: String(l.name || "Quiz").slice(0, 80), picture: realPic(l.picture) ? l.picture : "", emoji: EMOJIS.includes(l.emoji) ? l.emoji : "", kind: l.kind || "song", cat: String(l.cat || l.rcat || l.genre || "").slice(0, 30) };
  }
  const before = s.by?.length || 0;
  const { by, ...info } = s;
  g.handle(from, { type: "suggest", s: info });
  const after = g.sugg?.find((x) => x.id === id)?.by.length || 0;
  if (after > before && from !== pid) {
    const p = g.players.find((x) => x.pid === from);
    sfx("pick");
    toast(`${maskName(p?.name || "Bir oyuncu")} istiyor: ${info.name}`);
  }
}
async function fetchForSuggest(from, a, g) {
  try {
    const found = (await fetchCommunity({ ms: 5000 })).find((x) => x.id === String(a.id));
    if (!found || mode?.game !== g) return;
    ui.community = [found, ...(ui.community || []).filter((x) => x.id !== found.id)];
    hostSuggest(from, a, true);
  } catch {}
}
export function suggHtml(v, host) {
  const list = [...(v.sugg || [])].sort((a, b) => b.by.length - a.by.length);
  if (!list.length) return "";
  const pm = playerMap();
  return `<div class="block suggBlock">
    <div class="blockHead"><h2>İstekler <small class="count">${list.length}</small></h2></div>
    ${host ? `<p class="muted small suggNote">Oyuncuların görmek istediği quizler. “Ekle” ile ayarlarını seçip sıraya koyabilirsin.</p>` : ""}
    <ol class="sugg">${list.map((s) => {
      const mine = s.by.includes(v.me);
      const who = s.by.map((id) => pm.get(id)).filter(Boolean);
      return `<li>${cover(s, "qImg")}<span class="qInfo"><b>${esc(s.name)}</b><small>${kindName(s.kind)}${s.cat && s.cat !== "Topluluk" ? ` · ${esc(s.cat)}` : ""}</small><span class="suggWho" data-noi18n>${who.slice(0, 5).map((p) => avatar(p, "xs")).join("")}</span></span>
        <span class="qBtns">${host
          ? `<span class="voteN" title="${who.length} oy">${ic("thumbs-up")}${who.length}</span><button class="btn primary sm" data-suggadd="${esc(s.id)}">${ic("list-plus")}Ekle</button><button class="icon" data-suggdel="${esc(s.id)}" aria-label="İsteği kaldır" title="İsteği kaldır">${ic("x")}</button>`
          : `<button class="voteBtn" data-vote="${esc(s.id)}" aria-pressed="${mine}" title="${mine ? "Oyunu geri al" : "Ben de istiyorum"}">${ic("thumbs-up")}<b>${who.length}</b></button>`}</span></li>`;
    }).join("")}</ol>
  </div>`;
}

// ---------- kuruculuk devri (lobide, oyun başlamadan) ----------
// Oyun kurucunun tarayıcısında döner; devredilince bütün durum (sıra, puanlar, istekler) yeni kurucuya gönderilir,
// o kendi tarayıcısında lobiyi aynı kodla açar. Eski kurucu oyuncu olarak geri katılır; sohbet sürer.
export function transferHost(to) {
  if (mode?.role !== "host" || !mode.game) return;
  const g = mode.game;
  const p = g.players.find((x) => x.pid === to);
  const old = g.hostId;
  try { g.setHost(to); } catch (e) { return fail(e); }
  const data = JSON.parse(JSON.stringify(g));
  g.hostId = old;
  const { code, net, vis, pw } = mode;
  net.handoff(to, { g: data, vis, pw: pw || "" });
  clearTimeout(g.timer);
  lobby.said = false; // yeni kurucu lobiyi kendisi duyurur; "kapandı" denmesin
  clearTimeout(lobby.t);
  mode.net = null;
  mode.game = null;
  toast(`Kuruculuk ${maskName(p?.name || "oyuncuya")} devredildi. Lobide oyuncu olarak devam ediyorsun.`);
  setTimeout(() => {
    net.close({ quiet: true });
    startGuest(code, { keepChat: true, moving: true, pw: pw || "", own: true });
  }, 700);
}
// Gelen oyun durumu düz veriye çevrilir (tür ve boyut sınırı; nesne prototipine dokunan anahtarlar atılır).
function cleanGame(x, d = 0) {
  if (d > 14) return null;
  if (Array.isArray(x)) return x.slice(0, 5000).map((y) => cleanGame(y, d + 1));
  if (x && typeof x === "object") {
    const o = {};
    for (const [k, v] of Object.entries(x).slice(0, 500)) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
      o[k.slice(0, 60)] = cleanGame(v, d + 1);
    }
    return o;
  }
  if (typeof x === "string") return x.slice(0, 5000);
  if (typeof x === "number") return Number.isFinite(x) ? x : 0;
  return typeof x === "boolean" || x === null ? x : null;
}
function takeOver(m, code) {
  const data = cleanGame(m?.g);
  if (!data || data.code !== code || data.hostId !== pid || data.phase !== "lobby" || !Array.isArray(data.players) || !Array.isArray(data.queue) || !data.players.some((p) => p?.pid === pid)) return;
  data.players = data.players.filter((p) => p && /^[a-z0-9]{4,16}$/.test(String(p.pid)));
  const vis = ["public", "locked"].includes(m.vis) ? m.vis : "private";
  const pw = typeof m.pw === "string" ? m.pw.slice(0, 20) : "";
  mode.net?.close();
  setMode(null);
  setView(null);
  try {
    startHost({ restore: data, vis, pw, adopted: true });
  } catch (e) {
    fail(e);
    return leaveRoom();
  }
  sfx("go");
  toast("Artık lobinin kurucususun: quiz ekleyip oyunu başlatabilirsin.");
}

// ---------- açık lobiler: kurucu, lobisi herkese açıksa ve oyun başlamadıysa ana sayfada duyurur ----------
export const lobby = { said: false, body: "", at: 0, t: 0 };
function lobbyInfo() {
  const g = mode?.game;
  if (mode?.role !== "host" || !g) return null;
  const open = (mode.vis === "public" || mode.vis === "locked") && g.phase === "lobby";
  return {
    open, lock: mode.vis === "locked", phase: g.phase === "lobby" ? "lobby" : "game",
    host: profile || {}, players: g.players.filter((p) => p.online).length, max: MAX_PLAYERS,
    quizzes: g.queue.slice(0, 3).map((s) => s.name), more: Math.max(0, g.queue.length - 3),
  };
}
// Değişiklikler toplanıp en çok 15 sn'de bir, değişmese de dakikada bir yayınlanır; kapanınca bir kez "kapandı" der.
export function lobbyAnnounce(force = false) {
  const info = lobbyInfo();
  if (!info || (!info.open && !lobby.said)) return;
  const body = JSON.stringify(info);
  const now = Date.now();
  if (!force && body === lobby.body && now - lobby.at < 60000) return;
  clearTimeout(lobby.t);
  const wait = info.open ? Math.max(0, 15000 - (now - lobby.at)) : 0;
  lobby.t = setTimeout(() => {
    const cur = lobbyInfo();
    if (!cur || (!cur.open && !lobby.said)) return;
    lobby.body = JSON.stringify(cur);
    lobby.at = Date.now();
    lobby.said = cur.open;
    announceLobby(mode.code, cur);
  }, wait);
}
setInterval(() => lobbyAnnounce(true), 60000);

