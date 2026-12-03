// TR / EN metinler. Site kuralı: metinlerde uzun tire yok.
export const DICT = {
  tr: {
    title: "JinjaMiniGames | Arkadaşınla 12 mini oyun",
    skip: "İçeriğe geç", langSwitch: "Dili değiştir (TR / EN)", themeSwitch: "Açık / koyu tema", close: "Kapat",
    eyebrow: "Web · iki kişilik · kurulum yok",
    h1: "Arkadaşınla karşılıklı 12 mini oyun.",
    lead: "Bir oyun seç, odayı kur, kodu arkadaşına gönder. Hamleler iki tarayıcı arasında doğrudan gider; hesap yok, sunucu yok. İstersen aynı cihazda sırayla da oynayabilirsiniz.",
    chip1: "Çevrimiçi lobiler ya da aynı cihaz", chip2: "Hesap yok, reklam yok", chip3: "Telefonda da rahat",
    joinTitle: "Bir oda koduna mı sahipsin?", joinPh: "ör. K7QM2", joinGo: "Katıl",
    gamesTitle: "Oyunlar", players2: "2 kişi",
    setupLocal: "Aynı cihazda oyna", setupLocalD: "Tek ekranda sırayla. Yan yana oturuyorsanız.",
    setupOnline: "Arkadaşını davet et", setupOnlineD: "Oda kur, kodu ya da bağlantıyı gönder.",
    nameLabel: "Adın", name2Label: "2. oyuncunun adı (aynı cihazda)", rulesTitle: "Kurallar", back: "Geri",
    waitTitle: "Oda hazır. Bu kodu arkadaşına gönder", waitHint: "Arkadaşın jinjagames.com/minigames adresinde kodu yazar ya da doğrudan bağlantıyı açar. Aynı ağda olmanız gerekmez.",
    copyCode: "Kodu kopyala", copyLink: "Bağlantıyı kopyala", share: "Paylaş", copied: "Kopyalandı ✓",
    waiting: "Arkadaşın bekleniyor…", cancel: "Vazgeç",
    joinRoom: "Odaya katıl", joinRoomHint: "Arkadaşın seni bir oyuna çağırdı. Adını yaz ve katıl.", connecting: "Odaya bağlanılıyor…",
    slowConn: "Hâlâ bağlanılıyor. Arkadaşının sayfası açık mı, kod doğru mu? Bazı okul ya da iş ağları doğrudan bağlantıyı engelleyebilir; mobil veriyle dene.",
    full: "Bu oda dolu: içeride zaten iki oyuncu var.", badCode: "Kod 5 karakter olmalı (harf ve rakam).",
    you: "sen", yourTurn: "Sıra sende", theirTurn: "Rakibin sırası", turnOf: "Sıra: {n}",
    win: "Kazandın!", lose: "Kaybettin", draw: "Berabere", wins: "{n} kazandı!",
    sfxSwitch: "Ses efektlerini aç/kapat", rematch: "Rövanş", switchGame: "Oyun değiştir", leave: "Odadan çık", leaveLocal: "Oyundan çık", rules: "Kurallar",
    pickGame: "Oyun seç", pickHint: "Seçtiğin oyun iki taraf için de hemen başlar. Devam eden oyun bırakılır.",
    connOk: "Bağlı", connWait: "Rakip bekleniyor", connLost: "Rakibin bağlantısı koptu, geri dönmesi bekleniyor…", hostLost: "Oda kurucusunun bağlantısı koptu, bekleniyor…",
    bye: "Arkadaşın odayı kapattı.", notConn: "Rakip bağlı değil.", illegal: "Bu hamle olmaz.",
    sending: "Gönderiliyor…", curtain: "Sıra: {n}", curtainHint: "Bu oyunda gizli bilgi var. Cihazı {n} adlı oyuncuya ver; hazır olunca dokun.", curtainGo: "Hazırım, göster",
    leaveConfirm: "Oyundan çıkılsın mı?", score: "Skor", round: "{n}. tur",
    infoHow: "Nasıl çalışır", how1: "Bir oyun seç ve \"Arkadaşını davet et\"e bas. 5 karakterlik bir oda kodu çıkar.", how2: "Arkadaşın kodu yazar ya da bağlantıyı açar; iki tarayıcı doğrudan bağlanır.",
    how3: "Oyun bitince rövanş yapabilir ya da aynı odada başka bir oyuna geçebilirsiniz. Skor oda kapanana kadar tutulur.",
    infoNet: "Gizlilik", netText: "Sunucumuz yok. Tarayıcılar birbirini herkese açık Nostr röleleri üzerinden bulur, sonra hamleler doğrudan ve şifreli (WebRTC) gider. Bağlantı yolunu bulmak için tarayıcı herkese açık STUN sunucularına (Google, Cloudflare) sorar; bu, görüntülü aramalarda olduğu gibi IP adresini onlara gösterir. Hiçbir şey kaydedilmez.",
    footHome: "jinjagames.com", footApps: "Tüm web uygulamaları", footPrivacy: "Gizlilik", footNote: "JinjaMiniGames · çerez yok, izleme yok.",
    defName: "Oyuncu", guestName: "Misafir", p1: "Oyuncu 1", p2: "Oyuncu 2",
  },
  en: {
    title: "JinjaMiniGames | 12 mini games to play with a friend",
    skip: "Skip to content", langSwitch: "Switch language (TR / EN)", themeSwitch: "Light / dark theme", close: "Close",
    eyebrow: "Web · two players · nothing to install",
    h1: "12 head to head mini games for you and a friend.",
    lead: "Pick a game, open a room and send the code to a friend. Moves travel directly between the two browsers; no account, no server. You can also take turns on one device.",
    chip1: "Online or on one device", chip2: "No account, no ads", chip3: "Comfortable on phones",
    joinTitle: "Got a room code?", joinPh: "e.g. K7QM2", joinGo: "Join",
    gamesTitle: "Games", players2: "2 players",
    setupLocal: "Play on this device", setupLocalD: "Take turns on one screen, sitting side by side.",
    setupOnline: "Invite a friend", setupOnlineD: "Open a room and send the code or link.",
    nameLabel: "Your name", name2Label: "Player 2 name (same device)", rulesTitle: "Rules", back: "Back",
    waitTitle: "Your room is ready. Send this code to your friend", waitHint: "Your friend types the code at jinjagames.com/minigames or simply opens the link. You do not need to be on the same network.",
    copyCode: "Copy code", copyLink: "Copy link", share: "Share", copied: "Copied ✓",
    waiting: "Waiting for your friend…", cancel: "Cancel",
    joinRoom: "Join the room", joinRoomHint: "A friend invited you to a game. Type your name and join.", connecting: "Connecting to the room…",
    slowConn: "Still connecting. Is your friend's page open and the code right? Some school or office networks block direct connections; try mobile data.",
    full: "This room is full: two players are already in.", badCode: "The code is 5 characters (letters and digits).",
    you: "you", yourTurn: "Your turn", theirTurn: "Opponent's turn", turnOf: "Turn: {n}",
    win: "You won!", lose: "You lost", draw: "Draw", wins: "{n} wins!",
    sfxSwitch: "Sound effects on/off", rematch: "Rematch", switchGame: "Change game", leave: "Leave room", leaveLocal: "Quit game", rules: "Rules",
    pickGame: "Pick a game", pickHint: "The game you pick starts right away for both of you. A game in progress is abandoned.",
    connOk: "Connected", connWait: "Waiting for opponent", connLost: "Your opponent's connection dropped, waiting for them to come back…", hostLost: "The room host's connection dropped, waiting…",
    bye: "Your friend closed the room.", notConn: "Your opponent is not connected.", illegal: "That move is not allowed.",
    sending: "Sending…", curtain: "Turn: {n}", curtainHint: "This game has hidden information. Hand the device to {n}; tap when ready.", curtainGo: "Ready, show me",
    leaveConfirm: "Quit this game?", score: "Score", round: "Round {n}",
    infoHow: "How it works", how1: "Pick a game and press \"Invite a friend\". You get a 5 character room code.", how2: "Your friend types the code or opens the link; the two browsers connect directly.",
    how3: "When a game ends, play a rematch or switch to another game in the same room. The score lasts until the room closes.",
    infoNet: "Privacy", netText: "We run no server. Browsers find each other through public Nostr relays, then moves travel directly and encrypted (WebRTC). To find a route the browser asks public STUN servers (Google, Cloudflare), which reveals your IP address to them, like any video call. Nothing is stored.",
    footHome: "jinjagames.com", footApps: "All web apps", footPrivacy: "Privacy", footNote: "JinjaMiniGames · no cookies, no tracking.",
    defName: "Player", guestName: "Guest", p1: "Player 1", p2: "Player 2",
  },
};

let lang = document.documentElement.getAttribute("data-lang") === "tr" ? "tr" : "en";
export const getLang = () => lang;
export const setLangCode = (l) => { lang = l === "tr" ? "tr" : "en"; };
export function t(key, vars) {
  let s = DICT[lang][key] ?? DICT.en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll("{" + k + "}", v);
  return s;
}
/** { tr, en } nesnesinden geçerli dildeki metin */
export const L = (o) => (o == null ? "" : typeof o === "string" ? o : o[lang] ?? o.en ?? "");
export function applyI18n(rootEl = document) {
  rootEl.querySelectorAll("[data-i18n]").forEach((e) => { e.textContent = t(e.dataset.i18n); });
  rootEl.querySelectorAll("[data-i18n-attr]").forEach((e) => {
    for (const pair of e.dataset.i18nAttr.split(",")) {
      const [attr, key] = pair.split(":");
      e.setAttribute(attr.trim(), t(key.trim()));
    }
  });
  document.title = t("title");
}

// Lobi, hesap ve çok oyunculu ekran metinleri
Object.assign(DICT.tr, {
  title: "JinjaMiniGames | Arkadaşlarınla 12 mini oyun",
  eyebrow: "Web · 2-4 kişi · kurulum yok",
  h1: "Arkadaşlarınla karşılıklı 12 mini oyun.",
  lead: "Bir oyun seç, 2 ile 4 kişilik bir lobi kur, kodu gönder ya da herkese açık bir lobiye katıl. Hamleler tarayıcılar arasında doğrudan gider. İstersen aynı cihazda sırayla da oynayabilirsiniz.",
  chip2: "Hesap isteğe bağlı, reklam yok",
  account: "Hesap", signIn: "Giriş", signOut: "Çıkış yap",
  acctWhy: "İsteğe bağlı. Google ile giriş yaparsan adın ve istatistiklerin her cihazında seninle olur. Giriş yapmadan da oynayabilirsin.",
  acctSynced: "Google ile giriş yapıldı. İstatistiklerin cihazlar arasında eşitlenir.",
  acctPrivacy: "Hesabında yalnızca adın ve kazanma, kaybetme, beraberlik sayıların tutulur. Google girişin hiçbir zaman başka oyunculara gönderilmez.",
  statsTitle: "İstatistiklerin", statsNone: "Henüz çevrimiçi oyun yok.", stW: "G", stL: "M", stD: "B", stWl: "Galibiyet", stLl: "Mağlubiyet", stDl: "Beraberlik",
  googleFail: "Google girişi açılamadı. Tarayıcın açılır pencereleri ya da üçüncü taraf çerezleri engelliyor olabilir.",
  openLobbies: "Açık lobiler", refresh: "Yenile", lbLoading: "Açık lobiler aranıyor…", lbEmpty: "Şu an açık lobi yok. Bir oyun seçip ilk lobiyi sen kur.",
  lbFull: "Dolu", lbInGame: "Oyunda", lbJoin: "Katıl", lbLock: "Şifreli", lbHost: "Kurucu: {n}",
  capLabel: "Kişi sayısı", capHint2: "Bu oyun 2 kişilik; fazlası sırayla izler ve kaybedenin yerine geçer.", capHintN: "Bu oyun {a} ile {b} kişi arasında oynanır.",
  pubLabel: "Herkese açık lobi", pubHint: "Bu sayfadaki listede görünür, herkes katılabilir.",
  pwLabel: "Şifre (isteğe bağlı)", pwPh: "Boş bırakabilirsin", pwNeeded: "Bu lobi şifreli",
  setupOnline: "Lobi kur", setupOnlineD: "Arkadaşlarını kod ya da bağlantıyla çağır.",
  setupLocal: "Aynı cihazda oyna", setupLocalD: "Tek ekranda sırayla.",
  changeGame: "Oyunu değiştir", roomCode: "Lobi kodu", players: "Oyuncular", start: "Başlat", leave: "Lobiden çık", leaveHost: "Lobiyi kapat",
  tagPublic: "Herkese açık", tagPrivate: "Özel", tagLock: "Şifreli",
  slotEmpty: "Boş yer", host: "kurucu", offline: "bağlantı yok", kick: "Çıkar", kickConfirm: "{n} lobiden çıkarılsın mı?",
  waitHost: "Kurucunun oyunu başlatması bekleniyor…", needMore: "Başlamak için en az {n} kişi gerekiyor.", willWatch: "Bu turda izleyecek: {n}",
  readyStart: "Hazır. Başlatabilirsin.", watching: "İzleyenler: {n}", spectating: "İzliyorsun",
  rematchAsk: "Rövanş iste", rematchWant: "{n} rövanş teklif ediyor", rematchSent: "Rövanş teklifi gönderildi.", rematchOffer: "Rövanş teklif et", rematchAccept: "Rövanşı kabul et", rematchWaiting: "Rövanş teklif edildi, bekleniyor…",
  toLobby: "Lobiye dön", toLobbyConfirm: "Oyun yarıda kalsın ve lobiye dönülsün mü?",
  den_full: "Lobi dolu.", den_pw: "Bu lobi şifreli. Şifreyi yaz.", den_badpw: "Şifre yanlış.", den_kicked: "Kurucu seni bu lobiden çıkardı.",
  den_moved: "Bu lobiye başka bir sekmeden bağlandın.", den_wait: "Çok fazla yanlış şifre. Bir dakika sonra tekrar dene.", den_taken: "Bu oyuncu kimliği başka bir cihazda kullanılıyor.",
  joined: "{n} lobiye katıldı", left: "{n} lobiden ayrıldı", abandoned: "{n} ayrıldı; oyun yarıda kaldı.", closeConfirm: "Lobi kapatılsın mı? Herkes çıkarılır.",
  turnOf: "Sıra: {n}", theirTurn: "Sıra: {n}",
  infoHow: "Nasıl çalışır",
  how1: "Bir oyun seç, kişi sayısını (2-4) belirle ve lobiyi kur. Herkese açık yaparsan lobi bu sayfada listelenir; şifre de koyabilirsin.",
  how2: "Arkadaşların kodu yazar ya da bağlantıyı açar. Lobi dolunca yeni gelenlere \"Lobi dolu\" denir.",
  how3: "2 kişilik oyunlarda fazlası sırayla izler; kazanan kalır, sıradaki girer. Skor lobi kapanana kadar tutulur.",
});
Object.assign(DICT.en, {
  title: "JinjaMiniGames | 12 mini games to play with friends",
  eyebrow: "Web · 2-4 players · nothing to install",
  h1: "12 head to head mini games for you and your friends.",
  lead: "Pick a game, open a lobby for 2 to 4 players and send the code, or join a public lobby. Moves travel directly between the browsers. You can also take turns on one device.",
  chip2: "Account optional, no ads",
  account: "Account", signIn: "Sign in", signOut: "Sign out",
  acctWhy: "Optional. Sign in with Google to keep your name and stats on every device. You can play without signing in.",
  acctSynced: "Signed in with Google. Your stats sync across devices.",
  acctPrivacy: "Only your name and your win, loss and draw counts are stored in your account. Your Google sign in is never sent to other players.",
  statsTitle: "Your stats", statsNone: "No online games yet.", stW: "W", stL: "L", stD: "D", stWl: "Wins", stLl: "Losses", stDl: "Draws",
  googleFail: "Google sign in could not open. Your browser may be blocking pop ups or third party cookies.",
  openLobbies: "Open lobbies", refresh: "Refresh", lbLoading: "Looking for open lobbies…", lbEmpty: "No open lobbies right now. Pick a game and open the first one.",
  lbFull: "Full", lbInGame: "In game", lbJoin: "Join", lbLock: "Password", lbHost: "Host: {n}",
  capLabel: "Number of players", capHint2: "This game is for 2; extra players watch and take the loser's place.", capHintN: "This game is for {a} to {b} players.",
  pubLabel: "Public lobby", pubHint: "Listed on this page so anyone can join.",
  pwLabel: "Password (optional)", pwPh: "You can leave it empty", pwNeeded: "This lobby has a password",
  setupOnline: "Open a lobby", setupOnlineD: "Invite friends with the code or link.",
  setupLocal: "Play on this device", setupLocalD: "Take turns on one screen.",
  changeGame: "Change game", roomCode: "Lobby code", players: "Players", start: "Start", leave: "Leave lobby", leaveHost: "Close lobby",
  tagPublic: "Public", tagPrivate: "Private", tagLock: "Password",
  slotEmpty: "Open seat", host: "host", offline: "offline", kick: "Remove", kickConfirm: "Remove {n} from the lobby?",
  waitHost: "Waiting for the host to start…", needMore: "At least {n} players are needed to start.", willWatch: "Watching this round: {n}",
  readyStart: "Ready. You can start.", watching: "Watching: {n}", spectating: "You are watching",
  rematchAsk: "Ask for a rematch", rematchWant: "{n} offers a rematch", rematchSent: "Rematch offer sent.", rematchOffer: "Offer a rematch", rematchAccept: "Accept rematch", rematchWaiting: "Rematch offered, waiting…",
  toLobby: "Back to lobby", toLobbyConfirm: "Abandon this game and go back to the lobby?",
  den_full: "The lobby is full.", den_pw: "This lobby has a password. Type it.", den_badpw: "Wrong password.", den_kicked: "The host removed you from this lobby.",
  den_moved: "You joined this lobby from another tab.", den_wait: "Too many wrong passwords. Try again in a minute.", den_taken: "This player id is in use on another device.",
  joined: "{n} joined", left: "{n} left the lobby", abandoned: "{n} left; the game was abandoned.", closeConfirm: "Close the lobby? Everyone will be removed.",
  turnOf: "Turn: {n}", theirTurn: "Turn: {n}",
  how1: "Pick a game, choose the number of players (2-4) and open the lobby. Make it public to list it on this page, and add a password if you like.",
  how2: "Your friends type the code or open the link. When the lobby is full, newcomers are told it is full.",
  how3: "In 2 player games extra players watch in turn; the winner stays and the next one comes in. The score lasts until the lobby closes.",
});

// Oyun kutusu arayüzü
Object.assign(DICT.tr, { turnBadge: "Sıra", peekBoard: "Tahtaya bak", h1: "Arkadaşlarınla oyun gecesi, tarayıcıda.", lead: "12 mini oyun, 2 ile 4 kişilik lobiler. Bir oyun seç, lobiyi kur, kodu gönder ya da açık bir lobiye katıl. Hamleler tarayıcılar arasında doğrudan gider; istersen aynı cihazda sırayla da oynarsınız." });
Object.assign(DICT.en, { turnBadge: "Turn", peekBoard: "See the board", h1: "Game night with friends, in the browser.", lead: "12 mini games, lobbies for 2 to 4 players. Pick a game, open a lobby, send the code or join an open one. Moves travel directly between the browsers; you can also take turns on one device." });

// Profil, nasıl oynanır, çıkış onayı
Object.assign(DICT.tr, {
  profile: "Profil", photoUp: "Fotoğraf yükle", photoRm: "Fotoğrafı kaldır", photoFail: "Bu fotoğraf kullanılamadı. Başka bir görsel dene.",
  colorLabel: "Renk", tabIcons: "Simgeler", tabLetters: "Harfler",
  profShared: "Profilin JinjaQuiz ile ortak: adın, simgen, rengin ve fotoğrafın iki yerde de aynı. JinjaQuiz'de giriş yaptıysan burada da girişlisin.",
  acctLink: "Hesabını bağla", acctWhy: "İsteğe bağlı. Google ile giriş yaparsan profilin ve istatistiklerin bütün cihazlarında aynı kalır (JinjaQuiz ile ortak).",
  acctSynced: "Google ile giriş yapıldı. Profilin ve istatistiklerin JinjaQuiz ile birlikte eşitlenir.",
  acctPrivacy: "Hesabında yalnızca profilin (ad, simge, renk, fotoğraf) ve kazanma, kaybetme, beraberlik sayıların tutulur. Google girişin hiçbir zaman başka oyunculara gitmez.",
  kpiPlayed: "Oynanan oyun", kpiOnline: "çevrimiçi lobilerde", kpiWins: "Galibiyet", kpiDraws: "{n} berabere", kpiRate: "Kazanma oranı", kpiBest: "en çok {g}",
  howTo: "Nasıl oynanır?", stepOf: "Adım {n} / {m}", prev: "Önceki", next: "Sonraki", stay: "Kal", backJG: "JinjaGames ana sayfasına dön", backApp: "JinjaMiniGames ana sayfasına dön",
  kickTitle: "Oyuncuyu çıkar", leaveGameConfirm: "Oyun sürüyor. Çıkarsan bu oyunu bırakmış olursun.", leaveLobbyConfirm: "Lobiden çıkmak istediğine emin misin?",
  leaveConfirm: "Oyun sürüyor. Çıkarsan bu oyun kaybolur.",
  lead: "12 klasik oyun: Amiral Battı, Dört Bir Arada, Kaybolan XOX, Dama, Çevirmece, Mangala, Dokuz Taş, Açgözlü Zar ve dahası. 2 ile 4 kişilik lobi kur, kodu gönder ya da açık bir lobiye katıl; istersen aynı cihazda sırayla oynayın.",
});
Object.assign(DICT.en, {
  profile: "Profile", photoUp: "Upload a photo", photoRm: "Remove photo", photoFail: "That photo could not be used. Try another image.",
  colorLabel: "Colour", tabIcons: "Icons", tabLetters: "Letters",
  profShared: "Your profile is shared with JinjaQuiz: the same name, icon, colour and photo in both. If you signed in on JinjaQuiz, you are signed in here too.",
  acctLink: "Link your account", acctWhy: "Optional. Sign in with Google to keep your profile and stats on every device (shared with JinjaQuiz).",
  acctSynced: "Signed in with Google. Your profile and stats sync together with JinjaQuiz.",
  acctPrivacy: "Only your profile (name, icon, colour, photo) and your win, loss and draw counts are stored in your account. Your Google sign in is never sent to other players.",
  kpiPlayed: "Games played", kpiOnline: "in online lobbies", kpiWins: "Wins", kpiDraws: "{n} draws", kpiRate: "Win rate", kpiBest: "most in {g}",
  howTo: "How to play", stepOf: "Step {n} of {m}", prev: "Previous", next: "Next", stay: "Stay", backJG: "Back to JinjaGames", backApp: "Back to JinjaMiniGames home",
  kickTitle: "Remove player", leaveGameConfirm: "A game is in progress. Leaving abandons it.", leaveLobbyConfirm: "Are you sure you want to leave the lobby?",
  leaveConfirm: "A game is in progress. Leaving loses it.",
  lead: "12 classic games: Sea Battle, Four in a Row, Vanishing Tic-Tac-Toe, Turkish Draughts, Reversi, Mancala, Nine Men's Morris, Greedy Dice and more. Open a lobby for 2 to 4 players, send the code or join an open one; or take turns on one device.",
});
