// Olaylar: tıklama, klavye, form ve sayfa olayları; düğmelerin eylemleri (doAction). Yalnızca dinleyici kaydeder;
// main.js diğer modüllerden sonra içe aktarır (dinleyicilerin sırası eskisi gibi kalsın).
import { account, push as pushAccount, signOut } from "./account.js?v=f148791d";
import { audio, gainOf, listen, rgain } from "./audio.js?v=ca8797c4";
import { isMine, peekBoard } from "./board.js?v=2eec0163";
import { resultsHtml, spinner } from "./cards.js?v=61d0fdb4";
import { chatBuild, chatMinimize, chatSend, emoOpen } from "./chat.js?v=5d78ad62";
import { hiddenList, myPubkey, unhideQuiz } from "./community.js?v=6a3b6e91";
import { dailyResult } from "./daily.js?v=f077d9fe";
import { clipSeg, drawPick, drawTracks, loadAnime, pick, pickCreate, pickerSheet, setupPayload } from "./detail.js?v=25427d47";
import { toggleFav } from "./favs.js?v=b3c9dccd";
import { setLobSel, showSetup } from "./game.js?v=2d75fc1e";
import { allLists, bgRender, daily, dailyShareText, drawLobbies, favPaint, forgetHome, refreshLobbies, renderHome } from "./home.js?v=d292c1c4";
import { applyLang } from "./i18n.js?v=9add520b";
import { inGame } from "./live.js?v=0c233cfb";
import { PRESETS, fold, saveCustom, searchArtists } from "./music.js?v=9d038163";
import { randomName } from "./names.js?v=cd76f969";
import { validCode } from "./net.js?v=89a4c749";
import { nq, numPick, startNumber } from "./numquiz.js?v=1689e411";
import { personaAct, startPersona } from "./persona.js?v=33621873";
import { edName, googleSignIn, onPf, openPlayer, openProfilePage, profEd, profRedraw, renderProfile, resizePhoto } from "./profile.js?v=0fa0b8a7";
import { profileDirty } from "./pubprofile.js?v=ddd08e47";
import { adoptLobby, lobbyAnnounce, persist, startGuest, startHost } from "./session.js?v=3e7f40b6";
import { setSfx, setSfxVolume, sfx, sfxEnabled } from "./sfx.js?v=6879311b";
import { autoProfile, closeSheet, editQuiz, guardLeave, inParty, loadCommunity, openSheet, rmConfirm, setSheetCtx, setVis, sheetCtx } from "./sheets.js?v=02130566";
import { rankRedraw, rk, rkFilled, rkPicks, rkPlace, rkRemove, yt, ytPause, ytPlay, ytState, ytVolume } from "./stages.js?v=d85f71c5";
import { lobbyElsewhere, takeLobby } from "./tabs.js?v=cf76c530";
import { act, hostAlone, inviteLink, leaveRoom } from "./tracking.js?v=e8e9c950";
import { TRIVIA } from "./trivia.js?v=407248e6";
import { $, $$, fail, num, sheet, sheetBody, store, toast, ui } from "./ui.js?v=16ba48e1";
import { askPw, backHome, copy, hostNow, mode, openList, pid, profile, pwAsk, quizUrl, render, screen, setBarHtml, setLastCore, setLastSig, setProfile, setPwAsk, setScreen, setTheme, topbar, view } from "./main.js?v=59dba357";

// ---------- olaylar ----------
async function doAction(a, el) {
  switch (a) {
    case "create":
      if (mode?.role === "host") { setScreen("room"); setLastSig(""); return render(); }
      return guardLeave(() => { if (mode) leaveRoom(true); startHost(); });
    case "switchGo": {
      const then = sheetCtx.then;
      closeSheet();
      return then?.();
    }
    case "resetGo":
      closeSheet();
      return act({ type: "reset" });
    case "visGo":
      closeSheet();
      return setVis("public");
    case "rkgo": {
      const q = view?.question;
      if (!q || q.mine || rkFilled(q) < (num(q.slots) || 5)) return;
      sfx("lock");
      return act({ type: "answer", q: q.id, answer: [...rkPicks(q)] });
    }
    case "rkclear":
      if (view?.question) { rkPicks(view.question).fill(null); rk.last = -1; }
      sfx("unpick");
      return rankRedraw();
    case "ytplay":
      yt.want = false;
      $(".opTap")?.classList.remove("pulse");
      return ytPlay();
    case "yttoggle":
      if (yt.state === 1 && !yt.paused) ytPause();
      else ytPlay();
      return ytState(yt.state === 1 && yt.paused ? 2 : yt.state);
    case "detailGo":
      if (sheetCtx.list?.kind === "num" && sheetCtx.play !== "party") return startNumber(sheetCtx.list.numcat);
      if (sheetCtx.list?.kind === "trivia") sheetCtx.survival = sheetCtx.gmode === "survival";
      return doAction(sheetCtx.play === "party" ? "hostGo" : "soloGo");
    case "randomQuiz": {
      const pool = [...PRESETS, ...TRIVIA];
      return openList(pool[Math.floor(Math.random() * pool.length)].id);
    }
    case "rmPhoto":
      edName().rmAsk = true;
      return profRedraw();
    case "rmPhotoNo":
      edName().rmAsk = false;
      return profRedraw();
    case "rmPhotoYes":
      Object.assign(edName(), { photo: "", rmAsk: false });
      return profRedraw();
    case "profilePage":
      return openProfilePage();
    case "pubOn":
    case "pubOff": {
      if (!profile) return;
      const on = a === "pubOn";
      setProfile({ ...profile });
      if (on) delete profile.pub; else profile.pub = false;
      store.set("jqProfile", profile);
      profileDirty(1500);
      if (account()) pushAccount().catch(() => {});
      toast(on ? "Profilin herkese açık: sıralamada adına tıklayan görebilir." : "Profilin gizli: başkaları yalnızca adını ve simgeni görür.");
      return renderProfile();
    }
    case "editProfile":
      return $("#pfEdit")?.scrollIntoView({ behavior: "smooth", block: "start" });
    case "viewPublic":
      return openPlayer(myPubkey(), null, false, false, true);
    case "googleSignIn":
      return googleSignIn(el);
    case "signOut":
      await signOut().catch(() => {});
      toast("Çıkış yapıldı. Verilerin bu cihazda duruyor.");
      if (onPf()) renderProfile();
      return;
    case "takeAsk":
      return openSheet("elsewhere");
    case "takeTab": {
      const o = lobbyElsewhere();
      closeSheet();
      if (!o) return;
      const d = await takeLobby(o.tab);
      if (!d) return toast("Öbür sekme cevap vermedi. O sekmeyi kapatıp yeniden dene.", "bad");
      return adoptLobby(d);
    }
    case "personaHome":
      ui.genre = "Kişilik";
      ui.cat = "";
      return backHome(() => document.getElementById("catalog")?.scrollIntoView({ block: "start" }));
    case "numHome":
      ui.genre = "Sayı";
      ui.cat = "";
      return backHome(() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    case "numAgain":
      return startNumber(nq.cat.id);
    case "numBoard":
      return openList("num-" + nq.cat.id);
    case "numExit":
      if (inGame()) return openSheet("numLeave");
      // fall through
    case "numLeave":
      closeSheet();
      ui.genre = "Sayı";
      return backHome(() => document.getElementById("catalog")?.scrollIntoView({ block: "start" }));
    case "toCatalog":
      return document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
    case "toTrivia":
      ui.genre = "Trivia";
      ui.cat = "";
      renderHome();
      return document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
    case "leave":
      closeSheet();
      return leaveRoom();
    case "leaveask":
      return openSheet("leave");
    case "link":
      return copy(inviteLink(), "Davet bağlantısı kopyalandı. Arkadaşlarına gönder!");
    case "code":
      return copy(mode.code, "Kod kopyalandı.");
    case "start":
      return act({ type: "start" });
    case "next":
      return act({ type: "next" });
    case "ready":
      sfx("pick");
      return act({ type: "ready", on: !(view?.ready || []).includes(view?.me) });
    case "skip":
      return act({ type: "skip" });
    case "sfx":
      setSfx(!sfxEnabled());
      setLastSig("");
      return render();
    case "again":
      return act({ type: "again" });
    case "tolobby":
      return act({ type: "lobby" });
    case "pickCreate":
      return pickCreate();
    case "lobSelClose":
      setLobSel(false);
      setLastSig("");
      return render();
    case "pwCancel":
      setPwAsk(null);
      setScreen("home");
      return render();
    case "dailyGo": {
      // tek dokunuşla başla: bugünkü ilk oyun puanlı (sıralamaya girer), sonrakiler serbest
      const l = daily();
      setSheetCtx({ list: l, count: l.items.length, mode: "choice", clip: 3, rev: 0, play: "solo", gmode: dailyResult(l.daily) ? "normal" : "ranked" });
      return doAction("soloGo");
    }
    case "dailyAnswers":
      return openSheet("dailyAns");
    case "dailyBoard":
      return openList(daily().id);
    case "dailyShare": {
      const text = dailyShareText();
      if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e?.name === "AbortError") return; } }
      return copy(text, "Sonucun kopyalandı; istediğin yere yapıştır.");
    }
    case "lobAll":
      ui.lobAll = !ui.lobAll;
      drawLobbies();
      if (!ui.lobAll) $("#lobbies")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    case "focusJoin": {
      scrollTo({ top: 0, behavior: "smooth" });
      return setTimeout(() => $("#joinCode")?.focus(), 350);
    }
    case "rmConfirm":
      return rmConfirm();
    case "lobRefresh":
      return refreshLobbies(true);
    case "shareQuiz": {
      const l = sheetCtx.list;
      const url = quizUrl(l);
      if (!url) return;
      if (navigator.share && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ title: `${l.name} · JinjaQuiz`, url }); return; } catch (e) { if (e?.name === "AbortError") return; } }
      return copy(url, "Quizin bağlantısı kopyalandı.");
    }
    case "editQuiz":
      return editQuiz(sheetCtx.list?.id);
    case "reset":
      return openSheet("resetAsk");

    case "listen":
      if (el.dataset.pressed) return;
      return listen();
    case "rollName": {
      const inp = $("#pName");
      inp.value = randomName();
      profEd().name = inp.value;
      return;
    }
    case "skipProfile":
      return autoProfile();
    case "saveProfile": {
      const ed = edName();
      ed.name = ed.name.trim() || ed.suggest || randomName();
      setProfile({ name: ed.name, avatar: ed.avatar, color: ed.color, photo: ed.photo, ...(profile?.pub === false ? { pub: false } : {}) });
      profileDirty(3000);
      store.set("jqProfile", profile);
      if (account()) pushAccount().catch(() => {});
      if (onPf()) {
        topbar();
        renderProfile();
        return toast(mode ? "Profil kaydedildi. Yeni lobilerde görünecek." : "Profil kaydedildi.");
      }
      const then = sheetCtx.then;
      closeSheet();
      topbar();
      if (mode) toast("Profil kaydedildi. Yeni lobilerde görünecek.");
      then?.();
      return;
    }
    case "enqueue":
    case "soloGo":
    case "hostGo": {
      const payload = setupPayload();
      if (payload.kind !== "trivia" && payload.kind !== "num") store.set("jqSetup", { count: payload.count, mode: payload.mode, clip: payload.clip });
      closeSheet();
      if (a === "enqueue") {
        setLobSel(false);
        setLastSig("");
        toast(`“${sheetCtx.list?.name || "Quiz"}” sıraya eklendi.`);
        return act(payload);
      }
      if (inParty() && !sheetCtx.leaveOk) {
        const ctx = sheetCtx;
        return guardLeave(() => { setSheetCtx({ ...ctx, leaveOk: true }); doAction(a); });
      }
      if (mode) leaveRoom(true);
      const game = startHost({ solo: a === "soloGo" });
      if (!game) return; // önce profil
      game.handle(pid, payload);
      if (a === "soloGo") game.handle(pid, { type: "start" });
      return;
    }
  }
}

async function runSearch(q, target) {
  q = q.trim();
  if (q.length < 2) return;
  ui.searching = true;
  const paintRes = () => {
    if (target === "home") $("#results") && ($("#results").innerHTML = resultsHtml());
    else $("#pickResults") && ($("#pickResults").innerHTML = resultsHtml());
  };
  paintRes();
  try {
    ui.results = await searchArtists(q);
  } catch (e) {
    ui.results = null;
    fail(e);
  }
  ui.searching = false;
  paintRes();
}
function pickHit(i) {
  const a = ui.results?.[i];
  if (!a) return;
  // lobideki oyuncu: sanatçıyı kurucuya istek olarak öner
  if (mode?.role === "guest" && screen === "room") {
    ui.results = null;
    if ($("#pickResults")) $("#pickResults").innerHTML = "";
    return act({ type: "suggest", id: "dz" + a.id, artist: { id: a.id, name: a.name, picture: a.picture } }).then((ok) => ok && toast(`“${a.name}” kurucuya istek olarak gitti.`));
  }
  const list = { id: "dz" + a.id, name: a.name, picture: a.picture, artists: [a.id], genre: "Senin" };
  saveCustom(list);
  ui.results = null;
  if (screen === "home" && !sheet.open) renderHome();
  const last = store.get("jqSetup", {});
  showSetup({ list, count: last.count || 10, mode: "choice", clip: last.clip || 3, gmode: "normal" });
}

// Şıklar ve plak normal "click" ile işlenir: basıp parmağını / fareyi şıkkın dışına kaydırıp
// bırakırsan seçilmiş sayılmaz (telefonda kaydırırken yanlışlıkla cevap vermeyi önler).
// sıralamada bir oyuncuya tıklayınca profili açılır
function playerFromRow(li) {
  const pk = li.dataset.player;
  if (sheet.open) closeSheet();
  if (pk === "me" || isMine({ pk })) return openProfilePage();
  if (!/^[0-9a-f]{64}$/.test(pk)) return;
  const key = li.closest(".lb")?.dataset.lb;
  const r = key && peekBoard(key)?.find((x) => x.pk === pk);
  openPlayer(pk, r ? { n: r.n, a: r.a, k: r.k, p: r.p } : null);
}
document.addEventListener("click", (e) => {
  const li = e.target.closest("li[data-player]");
  if (li && !e.target.closest("button")) playerFromRow(li);
});
document.addEventListener("keydown", (e) => {
  const li = e.target.closest?.("li[data-player]");
  if (li && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); playerFromRow(li); }
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button, [data-close]");
  if (!b || b.disabled) return;
  const d = b.dataset;
  try {
    if ("close" in d) return closeSheet();
    if (d.fav) {
      const on = toggleFav(d.fav);
      sfx(on ? "pick" : "unpick");
      profileDirty();
      favPaint(d.fav);
      if (!on && screen === "home" && ui.genre === "Favoriler") renderHome();
      else if (screen === "home" && ui.genre === "Keşfet") bgRender(); // "Favorilerin" rafı
      return;
    }
    if (d.go) {
      // Ana sayfaya dönmek oyunu ya da lobiyi bitirecekse önce onay paneli
      if (d.go === "home" && screen === "number" && inGame()) return openSheet("numLeave");
      // tek başına oyun bittiyse (sonuç kaydedildi) sormadan çık
      if (d.go === "home" && screen === "room" && mode?.role === "solo" && view?.phase === "done") { closeSheet(); return leaveRoom(); }
      if (d.go === "home" && screen === "room" && mode && (inGame() || mode.role === "solo" || hostAlone())) return openSheet("leave");
      if (d.go === "home" && !mode && screen !== "home") return backHome();
      setScreen(d.go === "room" && mode ? "room" : "home");
      setLastSig("");
      return render();
    }
    if (d.sheet) return openSheet(d.sheet);
    if (d.persona) return startPersona(d.persona);
    if (d.pz) return personaAct(d.pz, d.v);
    if (d.do) return await doAction(d.do, b);
    if (d.joinlobby) {
      if (!validCode(d.joinlobby)) return;
      // şifreli lobide önce şifre sorulur
      if (mode?.code === d.joinlobby) { setScreen("room"); setLastSig(""); return render(); }
      const code = d.joinlobby;
      return guardLeave(() => {
        if (ui.lobbies?.find((x) => x.code === code)?.lock) { if (mode) leaveRoom(true); return askPw(code); }
        startGuest(code, { fromList: true });
      });
    }
    if (d.vis && mode?.role === "host") {
      if (d.vis === mode.vis) return;
      // herkese açmak geri alınabilir ama lobiyi yabancılara açar: önce sor
      if (d.vis === "public") return openSheet("visAsk");
      return setVis(d.vis);
    }
    if (d.themeTo) {
      setTheme(d.themeTo);
      setBarHtml("");
      return topbar();
    }
    if ("emobtn" in d) return emoOpen(b);
    if (d.promote) return openSheet("rmConfirm", { act: "promote", id: d.promote });
    if (d.sugg || d.vote) {
      const id = d.sugg || d.vote;
      if (mode?.role !== "guest") return;
      const had = view?.sugg?.find((x) => x.id === id)?.by.includes(view.me);
      if ((await act({ type: "suggest", id })) && d.sugg && !had) toast("İsteğin kurucuya ve herkese gitti.");
      return;
    }
    if (d.suggdel) return act({ type: "suggDel", id: d.suggdel });
    if (d.suggadd) {
      const s = mode?.game?.sugg?.find((x) => x.id === d.suggadd);
      if (!s) return;
      if (s.dz) {
        const list = { id: s.id, name: s.dz.name, picture: s.dz.picture, artists: [s.dz.id], genre: "Senin" };
        saveCustom(list);
        const last = store.get("jqSetup", {});
        return showSetup({ list, count: last.count || 10, mode: "choice", clip: last.clip || 3, gmode: "normal" });
      }
      if (!allLists().some((x) => String(x.id) === s.id)) return toast("Bu quiz artık bulunamıyor.", "bad");
      return openList(s.id);
    }
    if (d.lang) {
      // kısa bir geçiş perdesi: eski dildeki metin bir an görünmesin, İngilizce içerik sözlüğü de bu sırada yüklensin
      const veil = document.createElement("div");
      veil.className = "langVeil";
      veil.innerHTML = spinner();
      document.body.append(veil);
      closeSheet();
      await Promise.race([applyLang(d.lang), new Promise((r) => setTimeout(r, 2500))]);
      setBarHtml("");
      setLastSig("");
      setLastCore("");
      forgetHome();
      chatBuild();
      render();
      await new Promise((r) => setTimeout(r, 220));
      veil.classList.add("out");
      setTimeout(() => veil.remove(), 250);
      return;
    }
    if (d.nav) {
      const go = () => document.getElementById(d.nav)?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (screen !== "home") return backHome(go);
      return go();
    }
    if ("chatopen" in d) return chatMinimize(false);
    if (d.sort !== undefined) {
      ui.sort = d.sort;
      store.set("jqSort", ui.sort);
      return renderHome();
    }
    if (d.list) return openList(d.list, false, d.rev === "1");
    if (d.numcat) return openList("num-" + d.numcat);
    if (d.npick !== undefined) return numPick(Number(d.npick));
    if (d.ptab) {
      // arama kutusundaki yazı sekme değişince de geçerli kalır (yeni sekmede de o aranır)
      Object.assign(pick, { tab: d.ptab, cat: "" });
      if (d.ptab !== "Müzik" && d.ptab !== "Hepsi") ui.results = null;
      if (b.closest("#pickBody")) $("#lobPick")?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (d.ptab === "Topluluk" && (ui.communityErr || ui.community?.length === 0)) (ui.community = null), loadCommunity();
      if ($("#lobPick")) { setLastSig(""); return render(); }
      pickerSheet();
      return sheetBody.scrollTo({ top: 0 });
    }
    if (d.psub !== undefined) {
      pick.cat = d.psub;
      $$("[data-psub]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      return drawPick();
    }
    if (d.tab && d.scroll) {
      ui.genre = d.tab;
      ui.cat = "";
      renderHome();
      return document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (d.sub !== undefined) {
      ui.cat = d.sub;
      return renderHome();
    }
    if (d.tab) {
      const from = ui.genre;
      ui.genre = d.tab;
      ui.cat = d.cat || "";
      ui.results = null;
      if (d.tab === "Topluluk" && (ui.communityErr || ui.community?.length === 0)) (ui.community = null), loadCommunity();
      renderHome();
      // Keşfet'ten bir rafa geçerken katalogun başına kaydır
      if (from === "Keşfet" && d.tab !== "Keşfet") document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (d.genre) {
      ui.genre = d.genre;
      ui.cat = "";
      if (d.genre === "Topluluk" && (ui.communityErr || ui.community?.length === 0)) (ui.community = null), loadCommunity();
      return renderHome();
    }
    if (d.requeue) return act({ type: "requeue", id: d.requeue });
    if (d.edit) return editQuiz(d.edit);
    // gizle / listeden kaldır / yayından kaldır: yanlış tıklamaya karşı önce onay paneli
    if (d.unpublish) return openSheet("rmConfirm", { act: "unpublish", id: d.unpublish });
    if (d.hidequiz) return openSheet("rmConfirm", { act: "hide", id: d.hidequiz });
    if (d.unhide) {
      unhideQuiz(d.unhide);
      ui.community = null;
      loadCommunity();
      topbar();
      if (hiddenList().length) openSheet("hidden");
      else closeSheet();
      return toast("Quiz yeniden gösteriliyor.");
    }
    if (d.unsave) return openSheet("rmConfirm", { act: "unsave", id: d.unsave });
    if (d.hit) return pickHit(Number(d.hit));
    if (d.pressed) return; // basıldığı anda işlendi
    if (d.rk !== undefined) {
      const q = view?.question;
      if (!q || q.mine || view.phase !== "question" || hostNow() < q.start) return;
      const o = q.options[Number(d.rk)];
      const at = rkPicks(q).indexOf(o);
      if (at >= 0) { rkRemove(q, at); sfx("unpick"); }
      else if (rkPlace(q, o)) sfx("pick");
      return rankRedraw();
    }
    if (d.rs !== undefined) {
      const q = view?.question;
      if (!q || q.mine) return;
      rkRemove(q, Number(d.rs));
      sfx("unpick");
      return rankRedraw();
    }
    if (d.ans !== undefined) {
      sfx("lock");
      const q = view.question;
      return act({ type: "answer", q: q.id, answer: q.options[Number(d.ans)] });
    }
    if (d.secs) return act({ type: "settings", seconds: Number(d.secs) });
    if (d.remove) return act({ type: "remove", id: d.remove });
    if (d.move) return act({ type: "move", id: d.move, dir: Number(d.dir) });
    if (d.kick) return openSheet("rmConfirm", { act: "kick", id: d.kick });
    if (d.ptabp) {
      edName().tab = d.ptabp;
      return profRedraw();
    }
    if (d.pav) {
      Object.assign(edName(), { avatar: d.pav, photo: "", rmAsk: false });
      return profRedraw();
    }
    if (d.pcol) {
      edName().color = d.pcol;
      return profRedraw();
    }
    if (d.v && b.parentElement.dataset.opt) {
      const k = b.parentElement.dataset.opt;
      sheetCtx[k] = Number.isNaN(Number(d.v)) ? d.v : Number(d.v);
      $$("button", b.parentElement).forEach((x) => x.setAttribute("aria-pressed", x === b));
      const dt = $(".dt");
      if (k === "gmode") { if (dt) dt.dataset.g = d.v; sheetBody.dataset.g = d.v; const ls = $("#lobSel"); if (ls) ls.dataset.g = d.v; }
      if (dt && k === "play") dt.dataset.play = d.v;
      if (k === "rev") { const cs = $("#clipSeg"); if (cs) cs.outerHTML = clipSeg(); }
      if (k === "video") sheetCtx.video = d.v === "1";
      if (k === "era" && sheetCtx.list?.anime) { const o = $(".opts"); if (o) o.innerHTML = `<p class="muted">${spinner()} Sorular hazırlanıyor…</p>`; loadAnime(sheetCtx.list, d.v); }
      return;
    }
    if (d.tracks) {
      const vis = $$(".trackRows label").filter((l) => !l.hidden);
      for (const l of vis) {
        const id = Number(l.querySelector("input").dataset.tid);
        if (d.tracks === "all") sheetCtx.ids.add(id);
        else sheetCtx.ids.delete(id);
      }
      const q = $("#trackQ").value;
      drawTracks();
      $("#trackQ").value = q;
      filterTracks(q);
      return;
    }
  } catch (err) {
    fail(err);
  }
});
function filterTracks(q) {
  const f = fold(q);
  $$(".trackRows label").forEach((l) => (l.hidden = f && !l.dataset.t.includes(f)));
}
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "search") {
    ui.query = t.value;
    const pos = t.selectionStart;
    if (!t.value) ui.results = null;
    renderHome();
    const s = $("#search");
    s.focus();
    s.setSelectionRange(pos, pos);
  }
  if (t.id === "trackQ") filterTracks(t.value);
  if (t.id === "pickQ") {
    pick.q = t.value;
    if (!t.value) ui.results = null, $("#pickResults") && ($("#pickResults").innerHTML = "");
    drawPick();
  }
  if (t.id === "vol") {
    const v = Number(t.value) / 100;
    const g = gainOf(v);
    audio.volume = g;
    audio.muted = g === 0;
    store.set("jqVolume", v);
    // çalmakta olan sese de hemen uygula: tersten kesit, YouTube opening ve ses efektleri
    if (rgain) rgain.gain.value = g;
    if (yt.frame) ytVolume();
    setSfxVolume(g);
  }

  if (t.id === "joinCode") t.value = t.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
});
document.addEventListener("change", async (e) => {
  const t = e.target;
  try {
    if (t.dataset.tid) {
      const id = Number(t.dataset.tid);
      t.checked ? sheetCtx.ids.add(id) : sheetCtx.ids.delete(id);
      $("#selCount").textContent = `${sheetCtx.ids.size}/${sheetCtx.tracks.length}`;
    }
    if ("auto" in t.dataset) act({ type: "settings", autoNext: t.checked });
    if (t.id === "pPhoto" && t.files[0]) {
      const ed = edName();
      ed.photo = await resizePhoto(t.files[0]);
      ed.rmAsk = false;
      profRedraw();
    }
  } catch (err) {
    fail(err);
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id === "joinForm") {
    const code = $("#joinCode").value.trim().toUpperCase();
    if (!validCode(code)) return toast("Kod 5 karakter olmalı (ör. K7QXM).", "bad");
    if (mode?.code === code) { setScreen("room"); setLastSig(""); return render(); }
    return guardLeave(() => startGuest(code));
  }
  if (f.id === "searchForm") return runSearch($("#search").value, "home");
  if (f.id === "pickSearch") return runSearch($("#pickQ").value, "picker");

  if (f.id === "pwForm") {
    const v = $("#pwIn").value.trim();
    if (!v) return $("#pwIn").focus();
    return startGuest(pwAsk.code, { pw: v });
  }
  if (f.id === "pwSet" && mode?.role === "host") {
    const v = $("#lobPw").value.trim().slice(0, 20);
    if (!v) return toast("Şifre boş olamaz.", "bad");
    mode.pw = v;
    persist();
    setLastSig("");
    toast("Şifre kaydedildi. Yeni katılanlar bu şifreyi girmeli.");
    lobbyAnnounce(true);
    return render();
  }
  if (f.id === "chatForm") {
    const inp = $("#chatIn");
    if (chatSend(inp.value)) inp.value = "";
    return;
  }
  if (f.id === "guessForm") {
    const v = $("#guess").value.trim();
    if (!v) return;
    act({ type: "answer", q: view.question.id, answer: v });
  }
});
document.addEventListener("keydown", (e) => {
  if (screen !== "room" || sheet.open || !view?.question || view.phase !== "question") return;
  if (e.target.matches("input, textarea")) return;
  const n = Number(e.key) || "abcd".indexOf(String(e.key).toLowerCase()) + 1;
  if (n >= 1 && n <= 4 && view.question.options) {
    e.preventDefault();
    $(`[data-ans="${n - 1}"]`)?.click();
  } else if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    listen();
  }
});
// Sayfa yenilenirken lobi kapanmasın (kurucu geri dönebilir); "Ayrıl" ise lobiyi herkes için kapatır.
window.addEventListener("beforeunload", (e) => {
  // oyun sürerken sekmeyi kapatma / yenileme / siteden çıkma: tarayıcı "emin misin?" diye sorar
  if (inGame()) { e.preventDefault(); e.returnValue = ""; return; }
  mode?.net?.close({ quiet: true });
});
window.addEventListener("pagehide", () => mode?.net?.close({ quiet: true }));

