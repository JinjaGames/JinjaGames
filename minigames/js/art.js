// Oyun kapak çizimleri: her oyunun küçük tahtası; ince, yarı saydam koyu çizgiyle (kalın siyah mürekkep yok).
// Kapak her zaman oyunun kendi renginde durduğu için çizim renkleri temadan bağımsızdır.
const K = "rgba(20,12,14,.45)"; // ince koyu çizgi
const W = "#FFFFFF";
const R = "#F04A2E", B = "#3F7DF0", Y = "#E9A21C", G = "#22A863";
const sw = 'stroke="' + K + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const disc = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${sw}/>`;

const ART = {
  fleet: () => {
    let g = "";
    for (let x = 16; x <= 104; x += 16) g += `<path d="M${x} 6v72" stroke="${W}" stroke-opacity=".28" stroke-width="2"/>`;
    for (let y = 14; y <= 78; y += 16) g += `<path d="M4 ${y}h112" stroke="${W}" stroke-opacity=".28" stroke-width="2"/>`;
    return g +
      `<path d="M14 54h56l-8 14H22z" fill="${W}" ${sw}/><rect x="30" y="42" width="20" height="12" rx="2" fill="${Y}" ${sw}/><path d="M40 42v-10" ${sw}/>` +
      `<circle cx="90" cy="30" r="13" fill="none" stroke="${W}" stroke-width="1.8"/><path d="M90 11v9M90 40v9M71 30h9M100 30h9" stroke="${W}" stroke-width="1.8" stroke-linecap="round"/>` +
      disc(90, 30, 5, R) + `<circle cx="96" cy="62" r="3.5" fill="${W}"/><circle cx="80" cy="70" r="3.5" fill="${W}"/>`;
  },
  drop: () => {
    let s = `<rect x="16" y="20" width="88" height="58" rx="8" fill="${K}"/>`;
    const fill = { "0,3": R, "1,3": B, "2,3": R, "1,2": R, "2,2": B, "3,3": B, "2,1": B };
    for (let c = 0; c < 5; c++) for (let r = 0; r < 4; r++) {
      const f = fill[c + "," + r];
      s += `<circle cx="${30 + c * 15}" cy="${30 + r * 13}" r="5.5" fill="${f || "#F6EFE1"}"/>`;
    }
    return s + disc(75, 9, 6, R) + `<path d="M64 4v6M86 4v6" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>`;
  },
  triad: () => {
    const X = (x, y, o = 1) => `<path d="M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16" stroke="${K}" stroke-width="2.5" stroke-linecap="round" opacity="${o}"/>`;
    const O = (x, y) => `<circle cx="${x}" cy="${y}" r="8.5" fill="none" stroke="${W}" stroke-width="2.5"/>`;
    return `<path d="M48 10v66M72 10v66M26 32h68M26 54h68" stroke="${W}" stroke-width="2" stroke-linecap="round"/>` +
      X(36, 21) + O(60, 21) + X(60, 43) + O(84, 43) + X(84, 65) + O(36, 65, 1) + X(36, 43, .3);
  },
  dama: () => {
    let s = "";
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) s += `<rect x="${22 + c * 16}" y="${10 + r * 16}" width="16" height="16" fill="${(r + c) % 2 ? K : "#F6E3C3"}"/>`;
    s += `<rect x="22" y="10" width="80" height="64" fill="none" ${sw}/>`;
    s += disc(46, 26, 6, R) + disc(78, 42, 6, B) + disc(62, 58, 6, R) + disc(94, 26, 6, B);
    return s + `<path d="M42 26l2-3 2 2 2-2 2 3z" fill="${W}"/>`;
  },
  boxes: () => {
    let s = `<rect x="28" y="16" width="24" height="24" fill="${Y}"/><rect x="52" y="40" width="24" height="24" fill="${W}" fill-opacity=".85"/>`;
    s += `<path d="M28 16h24v24H28zM52 40h24v24M76 16v24M28 64h24" fill="none" stroke="${K}" stroke-width="2" stroke-linecap="round"/>`;
    s += `<path d="M52 16h24M76 40h20M52 64v-24" stroke="${W}" stroke-width="2" stroke-linecap="round"/>`;
    for (let x = 28; x <= 100; x += 24) for (let y = 16; y <= 64; y += 24) s += `<circle cx="${x}" cy="${y}" r="4.5" fill="${K}"/>`;
    return s;
  },
  flip: () => {
    let s = `<rect x="18" y="8" width="84" height="70" rx="6" fill="#23914F" ${sw}/>`;
    const f = [[0, 1, 1, 0], [1, 0, 0, 1], [0, 0, 1, 1]];
    f.forEach((row, r) => row.forEach((v, c) => { if (!(r === 1 && c === 2)) s += disc(33 + c * 18, 23 + r * 20, 7, v ? B : R); }));
    return s + `<ellipse cx="69" cy="43" rx="3" ry="7.5" fill="${R}" ${sw}/>`;
  },
  pits: () => {
    let s = `<rect x="8" y="16" width="104" height="54" rx="27" fill="#F3D9A6" ${sw}/>`;
    s += `<rect x="16" y="26" width="12" height="34" rx="6" fill="#8B5E34" ${sw}/><rect x="92" y="26" width="12" height="34" rx="6" fill="#8B5E34" ${sw}/>`;
    for (let i = 0; i < 4; i++) for (let r = 0; r < 2; r++) s += `<circle cx="${41 + i * 13}" cy="${32 + r * 22}" r="6.5" fill="#8B5E34" ${sw}/>`;
    const st = [[41, 32, R], [54, 54, Y], [67, 32, B], [80, 54, G], [96, 40, R], [99, 48, Y], [21, 44, B]];
    return s + st.map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/>`).join("");
  },
  five: () => {
    let s = `<rect x="18" y="6" width="84" height="74" rx="4" fill="${W}" ${sw}/>`;
    for (let x = 30; x < 102; x += 12) s += `<path d="M${x} 8v70" stroke="${K}" stroke-opacity=".22" stroke-width="1.5"/>`;
    for (let y = 18; y < 80; y += 12) s += `<path d="M20 ${y}h80" stroke="${K}" stroke-opacity=".22" stroke-width="1.5"/>`;
    for (let i = 0; i < 5; i++) s += disc(30 + i * 12, 66 - i * 12, 5, R);
    return s + disc(42, 30, 5, B) + disc(78, 54, 5, B) + disc(66, 66, 5, B);
  },
  isle: () => {
    let s = "";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const gone = (r === 1 && c === 1) || (r === 0 && c === 2);
      s += gone ? `<rect x="${20 + c * 21}" y="${10 + r * 22}" width="17" height="18" rx="4" fill="none" stroke="${K}" stroke-width="2" stroke-dasharray="3 3" opacity=".55"/>`
        : `<rect x="${20 + c * 21}" y="${10 + r * 22}" width="17" height="18" rx="4" fill="${W}" ${sw}/>`;
    }
    return s + disc(28.5, 63, 6, R) + disc(91.5, 19, 6, B) + `<path d="M36 56l12-10" stroke="${K}" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6"/>`;
  },
  morris: () => {
    let s = `<rect x="20" y="4" width="80" height="78" rx="6" fill="#F3D9A6" ${sw}/>`;
    s += `<g fill="none" stroke="${K}" stroke-width="2"><rect x="28" y="12" width="64" height="62"/><rect x="40" y="23" width="40" height="40"/><rect x="51" y="33" width="18" height="20"/><path d="M60 12v21M60 53v21M28 43h23M69 43h23"/></g>`;
    s += `<path d="M28 12h64" stroke="${Y}" stroke-width="3" stroke-linecap="round" opacity=".9"/>` + disc(28, 12, 5.5, R) + disc(60, 12, 5.5, R) + disc(92, 12, 5.5, R);
    return s + disc(80, 63, 5.5, B) + disc(40, 43, 5.5, B) + disc(69, 53, 5.5, B);
  },
  pig: () => {
    const pip = (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="${K}"/>`;
    let s = `<g transform="rotate(-14 44 46)"><rect x="22" y="24" width="44" height="44" rx="10" fill="${W}" ${sw}/>${pip(33, 35)}${pip(55, 35)}${pip(44, 46)}${pip(33, 57)}${pip(55, 57)}</g>`;
    s += `<g transform="rotate(10 84 34)"><rect x="66" y="16" width="36" height="36" rx="8" fill="${Y}" ${sw}/>${pip(84, 34)}</g>`;
    return s + `<path d="M74 62h30M74 70h22" stroke="${W}" stroke-width="3" stroke-linecap="round" opacity=".85"/>` + disc(106, 62, 4, R);
  },
  nim: () => {
    let s = "";
    [[1, 18], [3, 40], [5, 62]].forEach(([n, y]) => { for (let i = 0; i < n; i++) s += disc(60 + (i - (n - 1) / 2) * 17, y, 6.5, W); });
    return s + disc(77, 56, 6.5, Y) + disc(94, 56, 6.5, Y);
  },
};

/** Oyunun kapak çizimi (SVG metni; yalnızca bu dosyadaki sabit çizimlerden üretilir) */
export const art = (id) => `<svg viewBox="0 0 120 84" aria-hidden="true" focusable="false">${(ART[id] || (() => ""))()}</svg>`;
