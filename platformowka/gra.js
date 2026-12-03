// =====================================================================
// MISJA: SARMACJA – WERSJA PLATFORMOWA
// Silnik platformówki 2D (czysty JavaScript + canvas, bez bibliotek).
// Wszystkie fakty historyczne pochodzą z ../js/tresc/bramy.js
// (window.GRA, window.BRAMY) – tego samego pliku, którego używa gra główna.
// Tutaj jest tylko zamiana treści bram na poziomy gry.
// =====================================================================
(() => {
'use strict';

const T = 40, ROWS = 14, VW = 960, VH = 540;      // kafel 40 px, plansza 960x540
const GRAW = 0.55, SKOK = -12.5, MAXSPAD = 13, SZYBKOSC = 4.4;
const cv = document.getElementById('ekran');
const ctx = cv.getContext('2d');
const $ = id => document.getElementById(id);
const GRA = window.GRA || { haslo: 'ornamentyka', wstep: '', zakonczenie: '' };
const BRAMY = Array.isArray(window.BRAMY) ? window.BRAMY : [];
const NAUCZ = /nauczyciel/i.test(location.search + location.hash);
const RZYM = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const FONT = 'Georgia, "Times New Roman", serif';

// ---------- Narzędzia ----------
function losowy(seed) {             // mulberry32: powtarzalna plansza dla danego poziomu
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function tasuj(tab, r = Math.random) { const a = tab.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nachodzi = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const ogranicz = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Zapis postępu (sessionStorage, jak w grze głównej) ----------
const KLUCZ = 'misja-sarmacja-platformowka';
let postep = { ukonczone: [], sylaby: {}, bledy: 0, dukaty: 0, pominiete: 0 };
try { const s = sessionStorage.getItem(KLUCZ); if (s) postep = Object.assign(postep, JSON.parse(s)); } catch (e) { /* bez zapisu */ }
function zapisz() { try { sessionStorage.setItem(KLUCZ, JSON.stringify(postep)); } catch (e) { /* trudno */ } }

// ---------- Wygląd poziomów ----------
const MOTYWY = [
  { nazwa: 'chocim',  niebo: ['#f7d9a6', '#9cc3dc'], dal: '#9bb0b8', blisko: '#6f8f5a', trawa: '#6ea043', ziemia: '#7a5232', ziarno: '#5e3d22' },
  { nazwa: 'dwor',    niebo: ['#cfe8f5', '#7fb3dc'], dal: '#a7bfa0', blisko: '#5f8a48', trawa: '#7cb04a', ziemia: '#80573a', ziarno: '#61402a' },
  { nazwa: 'miasto',  niebo: ['#e9e1cf', '#a9b9c9'], dal: '#b4aea4', blisko: '#8c7f6c', trawa: '#8f8a7e', ziemia: '#6b625a', ziarno: '#4e4740', bruk: true },
  { nazwa: 'wilanow', niebo: ['#fbe4c4', '#9dc0e0'], dal: '#b3c6a2', blisko: '#4f7f3f', trawa: '#5f9a3e', ziemia: '#7a5232', ziarno: '#5e3d22' },
  { nazwa: 'uliczka', niebo: ['#f4b98a', '#6f6f9e'], dal: '#9b8aa0', blisko: '#7d6a6a', trawa: '#8a8378', ziemia: '#5f5750', ziarno: '#45403b', bruk: true },
  { nazwa: 'wieden',  niebo: ['#f3a65f', '#4c4a7a'], dal: '#6d6a8c', blisko: '#4b5e3c', trawa: '#5a7f36', ziemia: '#5e3f26', ziarno: '#45301c' }
];

const POLECENIA = {
  dialog: 'Porozmawiaj ze starym towarzyszem i dojdź do bramy. Przy bramie sprawdzi, czy słuchałeś uważnie.',
  kompletowanie: 'Po drodze leżą różne rzeczy. Weź klawiszem E (albo przyciskiem pod planszą) tylko to, co należy do rynsztunku husarza. Za każdą zmyłkę tracisz serce.',
  pary: 'Idziesz drogą przez lata 1629–1686. Zatrzymaj się przy każdej tablicy i przeczytaj ją: opisują układy pokojowe. Brama otworzy się, gdy przeczytasz wszystkie, a pisarz zapyta o daty i strony układów.',
  cechy: 'Weź klawiszem E (albo przyciskiem pod planszą) tylko cechy baroku. Za cechę innego stylu tracisz serce. Przy bramie architekt zapyta o budowlę barokową.',
  szukanie: 'Idziesz uliczką z obrazu malarza. Przyjrzyj się każdej rzeczy po drodze. Jeśli w 1680 roku jeszcze jej nie było, zgłoś ją klawiszem E (albo przyciskiem pod planszą). Za fałszywe zgłoszenie tracisz serce.',
  final: 'Otwórz bramę hasłem ułożonym z pięciu sylab, a potem dojdź do namiotu króla.'
};
const LICZNIKI = { kompletowanie: 'Rynsztunek', cechy: 'Cechy baroku', szukanie: 'Anachronizmy', pary: 'Tablice' };
// Co pokazuje pasek, gdy gracz stoi przy rzeczy: pytanie do siebie i napis na przycisku (klawisz E)
const DECYZJE = {
  kompletowanie: ['Czy to należy do rynsztunku husarza?', 'Weź (E)'],
  cechy: ['Czy to cecha baroku?', 'Weź (E)'],
  szukanie: ['Czy w 1680 roku już to istniało?', 'Zgłoś anachronizm (E)']
};

// =====================================================================
// TREŚĆ -> POZIOM: z każdej bramy robimy przedmioty, tablice i pytania.
// =====================================================================
function trescPoziomu(nr) {
  const b = BRAMY[nr - 1];
  const L = { nr, b, tablice: [], quiz: [], rozmowa: null, krol: null, haslo: false };
  const finał = b.sylaba == null;
  L.polecenie = finał ? POLECENIA.final : POLECENIA[b.typ];
  L.licznik = LICZNIKI[b.typ] || null;
  L.decyzja = DECYZJE[b.typ] || null;

  if (b.typ === 'dialog' && !finał) {
    L.rozmowa = b.dane.kwestie;
    L.quiz = b.dane.pytania;
  } else if (b.typ === 'kompletowanie') {
    const el = b.dane.elementy;
    L.obiekty = el.map(e => ({ nazwa: e.nazwa, dobry: e.status !== 'zmylka', wymagany: e.status === 'poprawny',
      komentarz: e.status === 'zmylka' ? 'To nie pasuje do husarza. ' + e.opis : e.nazwa + ': ' + e.opis }));
    const s = b.sciagawka, dobra = el.find(e => e.nazwa === s.odpowiedz);
    // błędne odpowiedzi: inna broń husarza (koncerz, szabla), żeby pytanie wymagało wiedzy; w razie braku zmyłki
    const bron = el.filter(e => e.status === 'poprawny' && e.nazwa !== s.odpowiedz && /broń|szabl/i.test(e.nazwa + ' ' + e.opis));
    const zmylki = [...tasuj(bron), ...tasuj(el.filter(e => e.status === 'zmylka'))].slice(0, 2).map(e => e.nazwa);
    L.quiz = [{ pytanie: s.pytanie, odpowiedzi: [s.odpowiedz, ...zmylki], poprawna: 0, komentarz: dobra ? dobra.opis : '' }];
  } else if (b.typ === 'pary') {
    // z podpowiedzi bramy bierzemy listę władców, bez zdania o najeżdżaniu myszą (to dotyczy gry głównej)
    const wladcy = b.podpowiedz.split(' Najedź')[0].trim();
    const wszystkie = [];
    b.dane.rundy.forEach(r => r.pary.forEach(p => wszystkie.push({ ...p, runda: r.nazwa })));
    wszystkie.sort((a, c) => a.rok - c.rok);
    L.tablice = wszystkie.map(p => ({ napis: String(p.rok), tytul: p.rok + ' · ' + p.nazwa + ' – ' + p.runda, tekst: p.opis }));
    // 4 pytania o rok (po jednym z każdej rundy) i 2 pytania „z kim” – razem 6
    const pytane = new Set();
    L.quiz = b.dane.rundy.map(r => {
      const p = r.pary[Math.floor(Math.random() * r.pary.length)]; pytane.add(p.nazwa);
      const lata = [...new Set(wszystkie.map(q => q.rok))];
      const inne = tasuj(lata.filter(rk => rk !== p.rok && Math.abs(rk - p.rok) <= 20)).slice(0, 2).map(String);
      return { pytanie: 'Który rok pasuje do układu „' + p.nazwa + '”?', odpowiedzi: [String(p.rok), ...inne], poprawna: 0,
        komentarz: 'Tak, ' + p.rok + '. ' + p.opis, podpowiedz: 'Co w nim ustalono: ' + p.opis + ' ' + wladcy };
    });
    const STRONY = { 'Szwecja': 'Ze Szwecją', 'Rosja': 'Z Rosją', 'Kozacy': 'Z Kozakami' };
    const rundyZKim = tasuj(b.dane.rundy.filter(r => STRONY[r.nazwa])).slice(0, 2);
    rundyZKim.forEach(r => {
      const p = tasuj(r.pary.filter(q => !pytane.has(q.nazwa)))[0] || r.pary[0];
      const odp = [STRONY[r.nazwa], ...Object.keys(STRONY).filter(k => k !== r.nazwa).map(k => STRONY[k])];
      L.quiz.push({ pytanie: 'Z kim Rzeczpospolita zawarła układ „' + p.nazwa + '” (' + p.rok + ')?', odpowiedzi: odp, poprawna: 0,
        komentarz: 'Tak. ' + p.opis, podpowiedz: 'Co w nim ustalono: ' + p.opis });
    });
  } else if (b.typ === 'cechy') {
    L.obiekty = b.dane.cechy.map(c => ({ nazwa: c.tekst, dobry: c.barokowa, wymagany: c.barokowa,
      komentarz: (c.barokowa ? 'Cecha baroku! ' : 'To nie barok. ') + c.komentarz }));
    const bud = b.dane.budowle, ok = bud.findIndex(x => x.barokowa);
    const inne = bud.filter(x => !x.barokowa).map(x => x.nazwa + ' (' + x.styl + ')').join(' i ');
    L.quiz = [{ pytanie: 'Architekt pyta: która z tych budowli jest barokowa?', odpowiedzi: bud.map(x => x.nazwa), poprawna: ok,
      komentarz: 'Tak! ' + bud[ok].nazwa + ' to budowla barokowa. Pozostałe to ' + inne + '.' }];
  } else if (b.typ === 'szukanie') {
    const c = b.dane.cele;
    L.obiekty = c.map(x => ({ id: x.id, nazwa: x.nazwa, dobry: x.anachronizm, wymagany: x.anachronizm, komentarz: x.komentarz, scena: true }));
    const istnialy = c.filter(x => !x.anachronizm), anach = c.filter(x => x.anachronizm);
    const ok = istnialy[Math.floor(Math.random() * istnialy.length)];
    L.quiz = [{ pytanie: 'Malarz pyta: która z tych rzeczy istniała już w 1680 roku?',
      odpowiedzi: [ok.nazwa, ...tasuj(anach).slice(0, 2).map(x => x.nazwa)], poprawna: 0, komentarz: ok.komentarz }];
  } else if (finał) {
    L.haslo = true;
    L.krol = { rozmowca: b.dane.rozmowca, kwestie: b.dane.kwestie, pytania: b.dane.pytania, zakonczenie: b.dane.zakonczenie || [] };
  }
  return L;
}

// =====================================================================
// GENERATOR PLANSZY z gotowych, sprawdzonych odcinków (zawsze do przejścia):
// dziury do 3 kafli, stopnie do 2 kafli, pomosty 3 kafle nad ziemią.
// =====================================================================
function generuj(nr, ileSlotow, ileMiejsc, wagaGesi) {
  const r = losowy(1683 + nr * 97);
  const gh = [], pomosty = new Set(), sloty = [], miejsca = [], gesi = [], monety = [];
  let k = 0, g = 11, ostatni = '';
  const ziemia = (w, top) => { for (let i = 0; i < w; i++) gh[k + i] = top; k += w; };
  const dziura = w => { for (let i = 0; i < w; i++) gh[k + i] = -1; k += w; };
  const lukMonet = (k0, w, gg) => { for (let i = 0; i < 3; i++) monety.push({ x: (k0 + w / 2 + (i - 1) * 0.9) * T, y: (gg - 3.2) * T - (i === 1 ? 14 : 0) }); };

  ziemia(nr === 6 ? 16 : 12, g);                     // początek: spokojny teren
  const minKol = 70 + ileSlotow * 4;
  // liczymy tylko sloty na ziemi (na nich stoją rzeczy do oceny)
  while (sloty.filter(x => !x.pomost).length < ileSlotow || miejsca.length < ileMiejsc || k < minKol) {
    let typ;
    do { typ = ['plaski', 'dziura', 'stopien', 'pomost', 'filary', 'ges'][Math.floor(r() * 6)]; }
    while (typ === ostatni || (typ === 'ges' && r() > wagaGesi));
    ostatni = typ;
    const k0 = k;
    if (typ === 'plaski') {
      ziemia(7, g); miejsca.push({ k: k0 + 1, g }); sloty.push({ k: k0 + 4.5, g });
    } else if (typ === 'dziura') {
      const w = r() < 0.5 ? 2 : 3; dziura(w); lukMonet(k0, w, g);
      g = ogranicz(g + Math.floor(r() * 3) - 1, 9, 11);
      ziemia(6, g); miejsca.push({ k: k0 + w + 1, g }); sloty.push({ k: k0 + w + 4.5, g });
    } else if (typ === 'stopien') {
      const up = g >= 10 && r() < 0.5 ? 2 : 1;
      ziemia(2, g); ziemia(7, g - up); sloty.push({ k: k - 3.5, g: g - up }); miejsca.push({ k: k - 6, g: g - up }); ziemia(2, g);
    } else if (typ === 'pomost') {
      ziemia(11, g);
      for (let i = 3; i <= 6; i++) pomosty.add((k0 + i) + ',' + (g - 3));
      sloty.push({ k: k0 + 5, g: g - 3, pomost: true }); sloty.push({ k: k0 + 9, g }); miejsca.push({ k: k0 + 1, g });
      for (let i = 0; i < 3; i++) monety.push({ x: (k0 + 4 + i) * T, y: (g - 4.5) * T });
    } else if (typ === 'filary') {
      dziura(2); lukMonet(k0, 2, g); ziemia(3, g); dziura(2); lukMonet(k0 + 5, 2, g); ziemia(6, g);
      sloty.push({ k: k - 2.5, g }); miejsca.push({ k: k - 5, g });
    } else {
      ziemia(11, g); gesi.push({ x0: (k0 + 1) * T, x1: (k0 + 10) * T, g });
    }
  }
  const kKonca = k;
  ziemia(18, 11);
  return { gh, pomosty, sloty, miejsca, gesi, monety, kKonca, kol: k };
}

// =====================================================================
// BUDOWA POZIOMU
// =====================================================================
let P = null;       // bieżący poziom
let gracz = null;

function zbudujPoziom(nr) {
  const L = trescPoziomu(nr);
  const obiekty = L.obiekty || [];
  const wymagane = obiekty.length + 1;      // tyle slotów na ziemi, żeby każda rzecz miała własne miejsce
  const plansza = generuj(nr, wymagane, L.tablice.length + 2, [0.25, 0.35, 0.3, 0.45, 0.3, 0.6][nr - 1]);
  const r = losowy(nr * 31 + 7);
  Object.assign(L, plansza);
  L.motyw = MOTYWY[nr - 1];
  L.szer = L.kol * T;
  L.serca = 3; L.bledyPoz = 0;

  // Flagi (punkty kontrolne): jedna w połowie, na długich poziomach dwie
  const czesci = L.kKonca > 100 ? [1 / 3, 2 / 3] : [1 / 2];
  L.flagi = czesci.map(u => {
    const cel = L.kKonca * u;
    let idx = 0; L.miejsca.forEach((m, i) => { if (Math.abs(m.k - cel) < Math.abs(L.miejsca[idx].k - cel)) idx = i; });
    const mf = L.miejsca.splice(idx, 1)[0] || { k: cel, g: 11 };
    return { x: mf.k * T + 8, g: mf.g, aktywna: false };
  });

  // Tablice informacyjne – rozłożone równo po trasie
  L.tabl = L.tablice.map((t, i) => {
    const m = L.miejsca[Math.floor(i * L.miejsca.length / Math.max(1, L.tablice.length))];
    return { ...t, x: m.k * T + 4, g: m.g };
  });

  // Rzeczy do oceny: gracz staje obok i sam decyduje klawiszem E (nic nie zbiera się przez przypadkowe dotknięcie)
  ctx.font = '700 15px ' + FONT;
  const naZiemi = L.sloty.filter(s => !s.pomost);
  L.obj = tasuj(obiekty, r).map((o, i) => {
    const s = naZiemi[Math.floor(i * naZiemi.length / Math.max(1, obiekty.length))];
    const o2 = { ...o, x: s.k * T, g: s.g, stan: null };          // stan: null | 'trafiony' | 'pomylka'
    if (!o.scena) {                                               // karta z nazwą unosi się nad głową gracza
      o2.linie = zawin(o.nazwa, 120);
      o2.w = Math.max(...o2.linie.map(l => ctx.measureText(l).width)) + 18; o2.h = o2.linie.length * 17 + 12; o2.faza = r() * 6;
    }
    return o2;
  });
  L.wymagane = L.obj.filter(o => o.wymagany).length + (L.licznik === 'Tablice' ? L.tabl.length : 0);
  L.monetyPoz = 0;

  L.mon = L.monety.map(m => ({ x: m.x - 9, y: m.y - 9, w: 18, h: 18, zebrana: false }));
  L.ges = L.gesi.map(g => ({ x: g.x0 + (g.x1 - g.x0) * r(), y: g.g * T - 30, w: 34, h: 30, x0: g.x0, x1: g.x1 - 34,
    vx: r() < 0.5 ? -1.1 : 1.1, ucieka: 0, vy: 0, faza: r() * 6 }));

  // Brama końcowa, rozmówcy
  L.brama = null; L.npc = null; L.bramaHasla = null;
  if (L.haslo) {
    L.bramaHasla = { x: 11 * T, g: 11, otwarta: false, napis: 'VI' };
    L.npc = { x: (L.kKonca + 9) * T, g: 11, rodzaj: 'krol', w: 40, h: 76 };
  } else {
    L.brama = { x: (L.kKonca + 9) * T, g: 11, otwarta: false, napis: RZYM[nr - 1] };
    if (L.rozmowa) L.npc = { x: 7 * T, g: 11, rodzaj: 'towarzysz', w: 30, h: 66 };
  }
  L.start = { x: 2 * T, y: 11 * T - 58 };
  L.zebrane = 0; L.czas = 0;
  terenNaPlotno(L);
  return L;
}

function zawin(tekst, maxW) {
  const slowa = tekst.split(' '), linie = []; let l = '';
  for (const s of slowa) { const t = l ? l + ' ' + s : s; if (ctx.measureText(t).width > maxW && l) { linie.push(l); l = s; } else l = t; }
  if (l) linie.push(l); return linie;
}

function nowyGracz(x, y) {
  return { x, y, w: 26, h: 58, vx: 0, vy: 0, naZiemi: false, kier: 1, faza: 0, nietyk: 0, coyote: 0, bufor: 0 };
}

// ---------- Kolizje z kaflami ----------
function stale(k, w) {
  if (k < 0 || k >= P.kol) return true;            // ściany na brzegach świata
  const top = P.gh[k];
  return top >= 0 && w >= top && w < ROWS + 2;
}
function ruchX(o) {
  o.x += o.vx;
  const w0 = Math.floor(o.y / T), w1 = Math.floor((o.y + o.h - 1) / T);
  if (o.vx > 0) { const k = Math.floor((o.x + o.w) / T); for (let w = w0; w <= w1; w++) if (stale(k, w)) { o.x = k * T - o.w; o.vx = 0; break; } }
  else if (o.vx < 0) { const k = Math.floor(o.x / T); for (let w = w0; w <= w1; w++) if (stale(k, w)) { o.x = (k + 1) * T; o.vx = 0; break; } }
}
function ruchY(o) {
  const stopyPrzed = o.y + o.h;
  o.y += o.vy; o.naZiemi = false;
  const k0 = Math.floor(o.x / T), k1 = Math.floor((o.x + o.w - 1) / T);
  if (o.vy > 0) {
    const w = Math.floor((o.y + o.h) / T);
    for (let k = k0; k <= k1; k++) {
      const pomost = P.pomosty.has(k + ',' + w) && stopyPrzed <= w * T + 1;
      if (stale(k, w) || pomost) { o.y = w * T - o.h; o.vy = 0; o.naZiemi = true; break; }
    }
  } else if (o.vy < 0) {
    const w = Math.floor(o.y / T);
    for (let k = k0; k <= k1; k++) if (stale(k, w)) { o.y = (w + 1) * T; o.vy = 0; break; }
  }
}

// =====================================================================
// STEROWANIE
// =====================================================================
const klaw = { lewo: false, prawo: false, skok: false };
let skokWcisniety = false;
const MAPA = { ArrowLeft: 'lewo', KeyA: 'lewo', ArrowRight: 'prawo', KeyD: 'prawo', ArrowUp: 'skok', KeyW: 'skok', Space: 'skok' };
addEventListener('keydown', e => {
  if (stan !== 'gra') { if (e.code === 'Escape' && menuZGry) { e.preventDefault(); zamknij(); } return; }
  if (e.code === 'Escape') { pokazMenu(true); return; }
  if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); zglos(); return; }
  const a = MAPA[e.code]; if (!a) return;
  e.preventDefault();
  if (a === 'skok' && !klaw.skok) skokWcisniety = true;
  klaw[a] = true;
});
addEventListener('keyup', e => { const a = MAPA[e.code]; if (a) klaw[a] = false; });
addEventListener('blur', () => { klaw.lewo = klaw.prawo = klaw.skok = false; });
document.querySelectorAll('#dotyk button').forEach(b => {
  const a = b.dataset.k;
  const wl = e => { e.preventDefault(); if (a === 'skok' && !klaw.skok) skokWcisniety = true; klaw[a] = true; };
  const wy = e => { e.preventDefault(); klaw[a] = false; };
  b.addEventListener('pointerdown', wl); b.addEventListener('pointerup', wy);
  b.addEventListener('pointercancel', wy); b.addEventListener('pointerleave', wy);
});
$('menuBtn').addEventListener('click', () => { if (menuZGry) zamknij(); else pokazMenu(stan === 'gra'); });

// =====================================================================
// AKTUALIZACJA ŚWIATA (60 razy na sekundę)
// =====================================================================
let stan = 'menu', kamera = 0, licznikKlatek = 0;
const blisko = new Set();          // obiekty, przy których gracz już stoi (żeby nie wyzwalać ich w kółko)

function aktualizuj() {
  const p = gracz; licznikKlatek++; P.czas++;
  const kier = (klaw.prawo ? 1 : 0) - (klaw.lewo ? 1 : 0);
  if (kier) { p.vx += kier * (p.naZiemi ? 0.7 : 0.45); p.kier = kier; } else p.vx *= p.naZiemi ? 0.72 : 0.96;
  p.vx = ogranicz(p.vx, -SZYBKOSC, SZYBKOSC); if (Math.abs(p.vx) < 0.05) p.vx = 0;
  if (skokWcisniety) { p.bufor = 8; skokWcisniety = false; } else if (p.bufor > 0) p.bufor--;
  if (p.naZiemi) p.coyote = 7; else if (p.coyote > 0) p.coyote--;
  if (p.bufor > 0 && p.coyote > 0) { p.vy = SKOK; p.bufor = 0; p.coyote = 0; p.naZiemi = false; }
  if (!klaw.skok && p.vy < -4) p.vy = -4;                      // krótki skok, gdy puścisz klawisz
  p.vy = Math.min(p.vy + GRAW, MAXSPAD);
  ruchX(p); ruchY(p);
  if (p.nietyk > 0) p.nietyk--;
  p.faza = p.naZiemi && p.vx ? p.faza + Math.abs(p.vx) * 0.09 : p.naZiemi ? 0 : p.faza;

  // Zamknięta brama hasła blokuje drogę
  const bh = P.bramaHasla;
  if (bh && !bh.otwarta && p.x + p.w > bh.x + 10) { p.x = bh.x + 10 - p.w; p.vx = 0; }

  // Upadek w przepaść
  if (p.y > ROWS * T + 40) { pokazToast('Ups, przepaść! Wracasz do ostatniej flagi.', false, 1800, true); odrodz(); return; }

  // Przedmioty
  for (const m of P.mon) if (!m.zebrana && nachodzi(p, m)) {
    m.zebrana = true; postep.dukaty++; P.monetyPoz++;
    if (P.monetyPoz >= 15 && !P.serceZDukatow && P.serca < 3) { P.serceZDukatow = true; P.serca++; pokazToast('15 dukatów: odzyskujesz serce (raz na bramę)!', true, 2000); }
  }

  // Gęsi
  for (const g of P.ges) {
    if (g.ucieka) { g.ucieka++; g.vy -= 0.25; g.y += g.vy; g.x += g.vx * 3; continue; }
    g.x += g.vx; g.faza += 0.15;
    if (g.x < g.x0 || g.x > g.x1) { g.vx *= -1; g.x = ogranicz(g.x, g.x0, g.x1); }
    if (nachodzi(p, g)) {
      if (p.vy > 0 && p.y + p.h - p.vy <= g.y + 10) { g.ucieka = 1; g.vy = -2; g.vx = p.kier; p.vy = -8; pokazToast('Gęś spłoszona!', true, 1200, true); }
      else if (!p.nietyk) { p.nietyk = 40; p.vx = (p.x < g.x ? -7 : 7); p.vy = -6; pokazToast('Gęś cię odepchnęła! Wskocz jej na grzbiet.', false, 1800, true); }
    }
  }

  // Flaga
  for (const f of P.flagi) if (!f.aktywna && Math.abs(p.x + p.w / 2 - f.x) < 24) { f.aktywna = true; pokazToast('Punkt kontrolny: tu wrócisz po upadku.', true, 1500, true); }

  // Tablice: tekst pokazuje się, gdy stoisz obok
  let tabl = null;
  for (const t of P.tabl) if (Math.abs(p.x + p.w / 2 - (t.x + 20)) < 46) tabl = t;
  if (tabl !== P.tablicaObok) P.czytanie = 0;
  P.tablicaObok = tabl;
  P.obok = null;
  for (const o of P.obj) if (!o.stan && Math.abs(p.x + p.w / 2 - o.x) < 56) P.obok = o;
  // licznik rośnie tylko wtedy, gdy pasek naprawdę pokazuje tekst tej tablicy (zob. odswiezPasek)
  if (tabl && !tabl.przeczytana && P.licznik === 'Tablice' && !(P.obok && P.decyzja) && ++P.czytanie > 120) { tabl.przeczytana = true; P.zebrane++; }
  odswiezPasek();

  // Rozmówca, brama hasła, brama końcowa
  if (P.npc) dotyk(P.npc, { x: P.npc.x - 10, y: 0, w: P.npc.w + 20, h: 999 }, rozmowaNpc);
  if (bh && !bh.otwarta) dotyk(bh, { x: bh.x - 4, y: 0, w: 30, h: 999 }, () => okienkoHasla());
  if (P.brama) dotyk(P.brama, { x: P.brama.x + 20, y: 0, w: 80, h: 999 }, podejscieDoBramy);

  kamera = ogranicz(p.x - VW * 0.4, 0, P.szer - VW);
}
function dotyk(obj, strefa, akcja) {
  const jest = nachodzi(gracz, strefa);
  if (jest && !blisko.has(obj)) { blisko.add(obj); akcja(); } else if (!jest) blisko.delete(obj);
}


function zglos() {
  const o = P && P.obok; if (!o || stan !== 'gra') return;
  if (o.dobry) { o.stan = 'trafiony'; if (o.wymagany) P.zebrane++; pokazToast(o.komentarz, true, 5000); }
  else { o.stan = 'pomylka'; P.bledyPoz++; postep.bledy++; zapisz(); pokazToast(o.komentarz, false, 5000); rana(); }
}

// Serca tracisz tylko za błędy wiedzy (zmyłki, fałszywe zgłoszenia). Upadki i gęsi tylko cofają.
let timerPrzegranej = 0;
function rana() {
  P.serca--; gracz.nietyk = 60;
  if (P.serca <= 0) { clearTimeout(timerPrzegranej); timerPrzegranej = setTimeout(przegrana, 400); }
}
function odrodz() {
  const f = P.flagi.filter(x => x.aktywna).pop();
  gracz = nowyGracz(f ? f.x - 13 : P.start.x, f ? f.g * T - 58 : P.start.y);
  gracz.nietyk = 60;
}

// =====================================================================
// RYSOWANIE
// =====================================================================
let terenCv = null;
function terenNaPlotno(L) {
  terenCv = document.createElement('canvas'); terenCv.width = L.szer; terenCv.height = VH;
  const c = terenCv.getContext('2d'), m = L.motyw, r = losowy(L.nr * 5);
  for (let k = 0; k < L.kol; k++) {
    const top = L.gh[k];
    if (top < 0) {                                    // przepaść: ciemna szczelina
      const gp = c.createLinearGradient(0, 430, 0, VH); gp.addColorStop(0, 'rgba(30,18,12,.55)'); gp.addColorStop(1, '#1b0f0a');
      c.fillStyle = gp; c.fillRect(k * T, 430, T, VH - 430); continue;
    }
    const x = k * T, y = top * T;
    c.fillStyle = m.ziemia; c.fillRect(x, y, T, VH - y);
    c.fillStyle = m.ziarno;
    for (let i = 0; i < 5; i++) { const yy = y + 14 + r() * (VH - y - 14); c.fillRect(x + r() * 34, yy, 4 + r() * 6, 3 + r() * 3); }
    if (m.bruk) {
      c.fillStyle = m.trawa; c.fillRect(x, y, T, 10);
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1;
      c.strokeRect(x + 0.5, y + 0.5, 19, 9); c.strokeRect(x + 20.5, y + 0.5, 19, 9);
    } else {
      c.fillStyle = m.trawa; c.fillRect(x, y, T, 9);
      c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x, y, T, 3);
      c.fillStyle = m.trawa; for (let i = 0; i < 4; i++) { const xx = x + r() * 36; c.fillRect(xx, y - 4, 3, 5); }
    }
    // krawędzie przy przepaściach
    if (L.gh[k - 1] === -1 || (L.gh[k - 1] !== undefined && L.gh[k - 1] > top)) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, y, 3, VH - y); }
    if (L.gh[k + 1] === -1 || (L.gh[k + 1] !== undefined && L.gh[k + 1] > top)) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + T - 3, y, 3, VH - y); }
  }
  for (const kl of L.pomosty) {
    const [k, w] = kl.split(',').map(Number), x = k * T, y = w * T;
    c.fillStyle = '#8a5a2b'; c.fillRect(x, y, T, 14);
    c.fillStyle = '#a8743c'; c.fillRect(x, y, T, 4);
    c.fillStyle = '#5c3a1a'; c.fillRect(x + T - 2, y, 2, 14); c.fillRect(x + 6, y + 14, 4, 6); c.fillRect(x + 30, y + 14, 4, 6);
  }
}

function rysuj() {
  const m = P.motyw;
  // Niebo
  const gr = ctx.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, m.niebo[1]); gr.addColorStop(1, m.niebo[0]);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  // Słońce
  ctx.fillStyle = m.nazwa === 'wieden' || m.nazwa === 'uliczka' ? 'rgba(255,220,150,.85)' : 'rgba(255,248,220,.9)';
  ctx.beginPath(); ctx.arc(760 - kamera * 0.03, m.nazwa === 'wieden' ? 360 : 110, 46, 0, 7); ctx.fill();
  // Dalekie wzgórza
  wzgorza(0.12, 330, 38, m.dal, 0.004);
  // Charakterystyczna budowla motywu
  for (let i = 0; i < 6; i++) {
    const x = 380 + i * 1500 - kamera * 0.3;
    if (x > -700 && x < VW + 100) zabytek(m.nazwa, x, 400);
  }
  wzgorza(0.45, 410, 22, m.blisko, 0.009);
  drzewa(m);

  ctx.save(); ctx.translate(-Math.round(kamera), 0);
  ctx.drawImage(terenCv, Math.round(kamera), 0, VW, VH, Math.round(kamera), 0, VW, VH);
  const widac = (x, w) => x + w > kamera - 50 && x < kamera + VW + 50;

  for (const f of P.flagi) if (widac(f.x, 50)) flaga(f);
  for (const t of P.tabl) if (widac(t.x, 40)) tablica(t);
  if (P.brama && widac(P.brama.x, 120)) brama(P.brama);
  if (P.bramaHasla && widac(P.bramaHasla.x, 120)) brama(P.bramaHasla);
  if (P.npc && widac(P.npc.x - 120, 300)) postac(P.npc);
  for (const mo of P.mon) if (!mo.zebrana && widac(mo.x, 18)) moneta(mo);
  for (const o of P.obj) if (widac(o.x - 90, 180)) obiektSceny(o);
  for (const g of P.ges) if (g.ucieka < 120 && widac(g.x, 40)) ges(g);
  if (!(gracz.nietyk && Math.floor(gracz.nietyk / 5) % 2)) szlachcic(gracz.x + gracz.w / 2, gracz.y + gracz.h, gracz.kier, gracz.faza, !gracz.naZiemi);
  ctx.restore();
  hud();
}

function wzgorza(par, baza, amp, kolor, czest) {
  ctx.fillStyle = kolor; ctx.beginPath(); ctx.moveTo(0, VH);
  for (let x = 0; x <= VW; x += 16) { const u = x + kamera * par; ctx.lineTo(x, baza + Math.sin(u * czest) * amp + Math.sin(u * czest * 2.7 + 1) * amp * 0.4); }
  ctx.lineTo(VW, VH); ctx.fill();
}
function drzewa(m) {
  const par = 0.6, krok = 230, start = Math.floor(kamera * par / krok) - 1;
  for (let i = start; i < start + 7; i++) {
    const x = i * krok - kamera * par + ((i * 73) % 90), h = 60 + ((i * 37) % 40), y = 440;
    if (m.bruk) {                                         // w mieście: latarnie zamiast drzew
      ctx.fillStyle = 'rgba(40,30,25,.55)'; ctx.fillRect(x, y - 90, 5, 90); ctx.fillRect(x - 7, y - 98, 19, 12);
      continue;
    }
    ctx.fillStyle = 'rgba(60,40,25,.6)'; ctx.fillRect(x - 4, y - h * 0.5, 8, h * 0.5);
    ctx.fillStyle = m.nazwa === 'wieden' ? 'rgba(52,72,40,.85)' : 'rgba(70,110,50,.8)';
    ctx.beginPath(); ctx.ellipse(x, y - h * 0.65, h * 0.32, h * 0.38, 0, 0, 7); ctx.fill();
  }
}

// Sylwetki zabytków w tle (uproszczone, rysowane kodem)
function zabytek(nazwa, x, y) {
  ctx.save(); ctx.translate(x, y);
  const pros = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(a, b, w, h); };
  const dach = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a + w / 2, b - h); ctx.lineTo(a + w, b); ctx.fill(); };
  if (nazwa === 'chocim') {                       // twierdza nad rzeką
    pros('#8d8a84', -40, -80, 320, 80);
    for (let i = 0; i < 16; i++) pros('#8d8a84', -40 + i * 20, -90, 12, 10);
    [[-70, 140], [100, 170], [270, 130]].forEach(([a, h]) => { pros('#7d7a74', a, -h, 50, h); dach('#6b4d3a', a - 6, -h, 62, 50); });
    pros('#6d9cc0', -200, -6, 700, 10);
  } else if (nazwa === 'dwor') {                  // dworek szlachecki z gankiem
    pros('#efe6d2', 0, -70, 240, 70); dach('#7a4b2e', -16, -70, 272, 60);
    pros('#efe6d2', 90, -86, 60, 86); dach('#6a3f25', 84, -86, 72, 34);
    for (let i = 0; i < 4; i++) pros('#fff', 96 + i * 15, -60, 6, 60);
    for (const a of [20, 50, 180, 210]) pros('#5b6b7a', a, -50, 16, 22);
  } else if (nazwa === 'miasto') {                // ratusz i kamienice
    const kol = ['#c9a27a', '#b88f6d', '#d6b98f', '#a98468', '#c4ab88'];
    for (let i = 0; i < 6; i++) { const h = 90 + (i % 3) * 18; pros(kol[i % 5], i * 56 - 60, -h, 54, h); dach('#7a4a35', i * 56 - 60, -h, 54, 26);
      for (let j = 0; j < 2; j++) pros('#4c4a52', i * 56 - 48 + j * 20, -h + 24, 10, 16); }
    pros('#b5a48e', 120, -210, 44, 210); dach('#4d5b4f', 114, -210, 56, 70); pros('#f3e2b0', 132, -180, 20, 20);
  } else if (nazwa === 'wilanow') {               // barokowa rezydencja z wieżami
    pros('#f1dca2', -60, -70, 400, 70); pros('#f6e7bd', 60, -110, 160, 110);
    dach('#8a6a3a', 50, -110, 180, 36);
    for (const a of [20, 220]) { pros('#efd496', a, -150, 40, 150); ctx.fillStyle = '#3f5a4a';
      ctx.beginPath(); ctx.ellipse(a + 20, -150, 22, 16, 0, Math.PI, 0); ctx.fill(); pros('#3f5a4a', a + 18, -186, 4, 22); }
    for (let i = 0; i < 9; i++) pros('#7f6a4a', -40 + i * 42, -52, 14, 26);
    pros('#3e6b34', -120, -14, 640, 14);
  } else if (nazwa === 'uliczka') {               // barokowe kamienice z attykami
    const kol = ['#e0a35c', '#c96d5a', '#e7c46c', '#9db07c', '#d98c74', '#b9a0c9'];
    for (let i = 0; i < 7; i++) { const h = 110 + (i % 2) * 24; pros(kol[i % 6], i * 70 - 80, -h, 68, h);
      ctx.fillStyle = kol[i % 6]; ctx.beginPath(); ctx.moveTo(i * 70 - 80, -h); ctx.quadraticCurveTo(i * 70 - 46, -h - 44, i * 70 - 12, -h); ctx.fill();
      for (let j = 0; j < 3; j++) for (let w = 0; w < 2; w++) pros('#3e3a4f', i * 70 - 70 + j * 21, -h + 20 + w * 34, 10, 18); }
  } else {                                        // Wiedeń: mury, katedra, namioty na wzgórzach
    pros('#5e5872', -100, -60, 420, 60);
    pros('#5e5872', 120, -150, 40, 150); dach('#4f4a63', 112, -150, 56, 140);
    for (let i = 0; i < 5; i++) pros('#5e5872', -80 + i * 70, -100 - (i % 2) * 20, 40, 100);
    const kol = ['#c8a24a', '#b33a3a', '#e8e0d0', '#3f6f8a'];
    for (let i = 0; i < 6; i++) { dach(kol[i % 4], 380 + i * 60, 0, 54, 40 + (i % 2) * 12); }
  }
  ctx.restore();
}

// ---------- Postacie i obiekty (oryginalna grafika rysowana kodem) ----------
function szlachcic(x, y, kier, faza, wPowietrzu, styl) {
  const s = styl || { kontusz: '#9b1c2c', wylot: '#6e1220', zupan: '#e2b04a', czapka: '#5a3d2b', wasy: '#3a2414', buty: '#d9a441', kita: '#f4f1ea' };
  const sc = s.skala || 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(kier * sc, sc);
  const kr = wPowietrzu ? 0.5 : Math.sin(faza) * 0.55;
  // nogi
  for (const [z, kol] of [[1, '#2b1d14'], [-1, s.buty]]) {
    ctx.save(); ctx.translate(0, -18); ctx.rotate(kr * z);
    ctx.fillStyle = '#3b2a22'; ctx.fillRect(-4, 0, 8, 10);
    ctx.fillStyle = z === 1 ? '#b98b33' : s.buty; ctx.fillRect(-4, 8, 9, 10); ctx.fillRect(-4, 15, 12, 4);
    ctx.restore();
  }
  // wylot (rozcięty rękaw kontusza) za plecami
  ctx.fillStyle = s.wylot; ctx.beginPath(); ctx.moveTo(-6, -44); ctx.lineTo(-17, -16 + kr * 3); ctx.lineTo(-9, -18); ctx.fill();
  // kontusz
  ctx.fillStyle = s.kontusz; ctx.beginPath(); ctx.moveTo(-9, -46); ctx.lineTo(9, -46); ctx.lineTo(13, -16); ctx.lineTo(-13, -16); ctx.fill();
  ctx.fillStyle = s.zupan; ctx.fillRect(2, -46, 5, 30);                 // żupan spod kontusza
  ctx.fillStyle = '#c9a24a'; ctx.fillRect(-11, -32, 23, 5);             // pas kontuszowy
  ctx.fillStyle = '#2f6b4f'; ctx.fillRect(-11, -30, 23, 1.5);
  // szabla
  ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-6, -28); ctx.quadraticCurveTo(-16, -14, -12, -6); ctx.stroke();
  // ręka
  ctx.fillStyle = s.kontusz; ctx.save(); ctx.translate(4, -42); ctx.rotate(-kr * 0.8); ctx.fillRect(-3, 0, 7, 17); ctx.fillStyle = '#f0c8a0'; ctx.fillRect(-3, 16, 7, 5); ctx.restore();
  if (s.bulawa) { ctx.fillStyle = '#c9a24a'; ctx.fillRect(9, -38, 3, 20); ctx.beginPath(); ctx.arc(10.5, -40, 5, 0, 7); ctx.fill(); }
  // głowa
  ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(1, -52, 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#2b1d14'; ctx.fillRect(4, -55, 2, 2);
  ctx.strokeStyle = s.wasy; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(1, -48); ctx.quadraticCurveTo(8, -49, 12, -53); ctx.moveTo(3, -48); ctx.quadraticCurveTo(-3, -46, -4, -50); ctx.stroke();
  // kołpak z futrem i czaplim piórem
  ctx.fillStyle = s.kontusz; ctx.fillRect(-7, -68, 14, 8);
  ctx.fillStyle = s.czapka; ctx.fillRect(-9, -61, 18, 6);
  if (s.klejnot) { ctx.fillStyle = s.klejnot; ctx.beginPath(); ctx.arc(5, -60, 3, 0, 7); ctx.fill(); }
  ctx.strokeStyle = s.kita; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(5, -61); ctx.quadraticCurveTo(10, -74, 4, -82); ctx.stroke();
  ctx.restore();
}

// ---------- Brama V: rzeczy w uliczce (rysowane kodem). Nieznane id rysuje się jako karta z nazwą. ----------
function mur(x, y, w, h) {            // kawałek ściany kamienicy jako tło dla rzeczy
  ctx.fillStyle = '#c99a6b'; ctx.fillRect(x, y - h, w, h);
  ctx.strokeStyle = 'rgba(80,50,30,.25)'; ctx.lineWidth = 1;
  for (let yy = y - h + 14; yy < y; yy += 14) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
  ctx.fillStyle = '#7a4a35'; ctx.fillRect(x - 4, y - h - 8, w + 8, 10);
}
function obiektSceny(o) {
  const x = o.x, y = o.g * T;
  ctx.save(); ctx.lineCap = 'round';
  let gora = y - 70;                                  // gdzie postawić znacznik
  switch (o.id) {
    case 'rower':
      mur(x - 60, y, 120, 150);
      ctx.strokeStyle = '#2b2b33'; ctx.lineWidth = 3;
      for (const dx of [-22, 22]) { ctx.beginPath(); ctx.arc(x + dx, y - 16, 15, 0, 7); ctx.stroke(); }
      ctx.strokeStyle = '#2f5d8a'; ctx.lineWidth = 3.5; ctx.beginPath();
      ctx.moveTo(x - 22, y - 16); ctx.lineTo(x - 4, y - 38); ctx.lineTo(x + 14, y - 38); ctx.lineTo(x + 22, y - 16);
      ctx.moveTo(x - 22, y - 16); ctx.lineTo(x + 2, y - 16); ctx.lineTo(x - 4, y - 38); ctx.moveTo(x + 2, y - 16); ctx.lineTo(x + 14, y - 38); ctx.stroke();
      ctx.strokeStyle = '#2b2b33'; ctx.beginPath(); ctx.moveTo(x + 14, y - 38); ctx.lineTo(x + 16, y - 46); ctx.lineTo(x + 24, y - 48); ctx.stroke();
      ctx.fillStyle = '#2b1d14'; ctx.fillRect(x - 10, y - 44, 12, 4);
      gora = y - 160; break;
    case 'zegarek':
      szlachcic(x, y, -1, 0, false, { kontusz: '#2f4f7a', wylot: '#1f3555', zupan: '#e8d9b0', czapka: '#4a3a2a', wasy: '#3a2414', buty: '#2b1d14', kita: '#ddd' });
      ctx.fillStyle = '#2f4f7a'; ctx.save(); ctx.translate(x - 4, y - 44); ctx.rotate(-1.2); ctx.fillRect(-3, 0, 7, 18); ctx.restore();
      ctx.fillStyle = '#f6e27a'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x - 20, y - 52, 4.5, 0, 7); ctx.fill(); ctx.stroke();
      gora = y - 100; break;
    case 'balon':
      ctx.strokeStyle = '#5c3a1a'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x - 18, y - 250); ctx.lineTo(x - 9, y - 214); ctx.moveTo(x + 18, y - 250); ctx.lineTo(x + 9, y - 214); ctx.stroke();
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.ellipse(x, y - 290, 32, 40, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.ellipse(x, y - 290, 12, 40, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x - 10, y - 214, 20, 14);
      gora = y - 345; break;
    case 'butelka':
      mur(x - 55, y, 110, 170);
      ctx.fillStyle = '#3e3a4f'; ctx.fillRect(x - 22, y - 140, 44, 56); ctx.fillStyle = '#e8dcc0'; ctx.fillRect(x - 28, y - 84, 56, 6);
      ctx.fillStyle = '#2e7d4f'; ctx.fillRect(x - 4, y - 106, 10, 22); ctx.fillRect(x - 1, y - 114, 4, 8);
      ctx.fillStyle = '#c0c0c8'; ctx.fillRect(x - 2, y - 117, 6, 3);
      gora = y - 180; break;
    case 'aparat':
      ctx.fillStyle = '#7a5a45'; ctx.fillRect(x - 50, y - 130, 100, 130);
      ctx.fillStyle = '#2a1c16'; ctx.beginPath(); ctx.moveTo(x - 34, y); ctx.lineTo(x - 34, y - 80); ctx.arc(x, y - 80, 34, Math.PI, 0); ctx.lineTo(x + 34, y); ctx.fill();
      ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y - 46); ctx.lineTo(x - 14, y); ctx.moveTo(x, y - 46); ctx.lineTo(x + 14, y); ctx.moveTo(x, y - 46); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x - 12, y - 66, 24, 20); ctx.fillStyle = '#333'; ctx.fillRect(x + 12, y - 61, 10, 10);
      ctx.fillStyle = '#9ad'; ctx.beginPath(); ctx.arc(x + 22, y - 56, 3, 0, 7); ctx.fill();
      gora = y - 145; break;
    case 'kot':
      ctx.fillStyle = '#4a4a52';
      ctx.beginPath(); ctx.ellipse(x, y - 12, 13, 12, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 6, y - 28, 8, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 1, y - 33); ctx.lineTo(x + 2, y - 42); ctx.lineTo(x + 7, y - 35); ctx.moveTo(x + 8, y - 35); ctx.lineTo(x + 12, y - 42); ctx.lineTo(x + 14, y - 31); ctx.fill();
      ctx.strokeStyle = '#4a4a52'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 12, y - 4); ctx.quadraticCurveTo(x - 28, y - 8, x - 22, y - 26); ctx.stroke();
      ctx.fillStyle = '#e8d24a'; ctx.fillRect(x + 7, y - 30, 2, 2); ctx.fillRect(x + 11, y - 30, 2, 2);
      gora = y - 60; break;
    case 'okulary':
      ctx.fillStyle = '#6b4526'; ctx.fillRect(x - 40, y - 40, 80, 6); ctx.fillRect(x - 36, y - 34, 5, 34); ctx.fillRect(x + 31, y - 34, 5, 34);
      ctx.fillStyle = '#b33a3a'; ctx.fillRect(x - 40, y - 46, 80, 6);
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x - 9, y - 56, 8, 0, 7); ctx.moveTo(x + 17, y - 56); ctx.arc(x + 9, y - 56, 8, 0, 7);
      ctx.moveTo(x - 1, y - 57); ctx.lineTo(x + 1, y - 57); ctx.stroke();
      gora = y - 85; break;
    case 'luneta':
      ctx.strokeStyle = '#5c3a1a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y - 40); ctx.lineTo(x - 12, y); ctx.moveTo(x, y - 40); ctx.lineTo(x + 12, y); ctx.stroke();
      ctx.save(); ctx.translate(x, y - 44); ctx.rotate(-0.5); ctx.fillStyle = '#c9a24a'; ctx.fillRect(-18, -4, 40, 8); ctx.fillStyle = '#a07a2a'; ctx.fillRect(18, -5, 10, 10); ctx.restore();
      gora = y - 80; break;
    case 'latarnia':
      ctx.fillStyle = '#2b2b33'; ctx.fillRect(x - 3, y - 120, 6, 120); ctx.fillRect(x - 10, y - 4, 20, 4);
      ctx.fillStyle = '#2b2b33'; ctx.fillRect(x - 11, y - 142, 22, 4); ctx.fillRect(x - 9, y - 122, 18, 4);
      ctx.fillStyle = '#ffd35a'; ctx.fillRect(x - 8, y - 138, 16, 16);
      gora = y - 160; break;
    default: {
      if (o.stan && !o.scena) { ctx.restore(); return; }        // wzięta albo odrzucona karta znika
      const linie = o.linie || [o.nazwa]; ctx.font = '700 15px ' + FONT;
      const w = o.w || ctx.measureText(o.nazwa).width + 18, h = o.h || 29;
      const cy = y - 100 + Math.sin(licznikKlatek * 0.05 + (o.faza || 0)) * 3, top = cy - h / 2;
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x - w / 2 + 3, top + 4, w, h);
      ctx.fillStyle = '#f6ebcd'; ctx.strokeStyle = '#7a5a12'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x - w / 2, top, w, h, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2b1d14'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      linie.forEach((l, i) => ctx.fillText(l, x, top + 14 + i * 17)); ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#7a5a12'; ctx.fillRect(x - 1, top + h, 2, y - top - h - 2);          // „sznurek” do ziemi
      gora = top - 24;
    }
  }
  ctx.restore();
  // znaczniki: „?” nad rzeczą obok gracza, pieczęć „anachronizm” po trafnym zgłoszeniu
  if (o.stan === 'trafiony') {
    ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, gora + 4, 15, 0, 7); ctx.stroke();
    ctx.fillStyle = '#b3261e'; ctx.font = '700 18px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('!', x, gora + 10);
  } else if (!o.stan && P.obok === o) {
    ctx.fillStyle = '#f3e7c9'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, gora + 4 + Math.sin(licznikKlatek * 0.12) * 3, 14, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8b1e1e'; ctx.font = '700 18px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('?', x, gora + 10 + Math.sin(licznikKlatek * 0.12) * 3);
  }
}

function postac(n) {
  const x = n.x + n.w / 2, y = n.g * T;
  if (n.rodzaj === 'krol') {
    // namiot królewski
    ctx.fillStyle = '#8b1e1e'; ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x + 70, y - 170); ctx.lineTo(x + 170, y); ctx.fill();
    ctx.fillStyle = '#c9a24a'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + 70, y - 170); ctx.lineTo(x - 10 + i * 40, y); ctx.lineTo(x + 2 + i * 40, y); ctx.fill(); }
    ctx.fillStyle = '#4a1010'; ctx.beginPath(); ctx.moveTo(x + 45, y); ctx.lineTo(x + 70, y - 70); ctx.lineTo(x + 95, y); ctx.fill();
    ctx.fillStyle = '#c9a24a'; ctx.fillRect(x + 68, y - 205, 4, 40); ctx.fillStyle = '#8b1e1e'; ctx.fillRect(x + 72, y - 205, 26, 16);
    szlachcic(x, y, -1, 0, false, { kontusz: '#7a1a2a', wylot: '#c9a24a', zupan: '#f1d77a', czapka: '#3a2a20', wasy: '#2b1d14', buty: '#d9a441', kita: '#fff', klejnot: '#3d7fc4', bulawa: true, skala: 1.25 });
  } else {
    // stary towarzysz przy ognisku
    ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x + 28, y - 6, 26, 6);
    const pl = 6 + Math.sin(licznikKlatek * 0.3) * 2;
    ctx.fillStyle = '#f08a2a'; ctx.beginPath(); ctx.moveTo(x + 30, y - 6); ctx.lineTo(x + 41, y - 22 - pl); ctx.lineTo(x + 52, y - 6); ctx.fill();
    ctx.fillStyle = '#ffd35a'; ctx.beginPath(); ctx.moveTo(x + 35, y - 6); ctx.lineTo(x + 41, y - 14 - pl / 2); ctx.lineTo(x + 47, y - 6); ctx.fill();
    szlachcic(x, y, -1, 0, false, { kontusz: '#5b5f6b', wylot: '#3f434d', zupan: '#c8b27a', czapka: '#8a8a8a', wasy: '#e8e8e8', buty: '#8a5a2b', kita: '#999' });
  }
  if (!blisko.has(n) && licznikKlatek % 60 < 40) {          // znak, że można porozmawiać
    ctx.fillStyle = '#f3e7c9'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x - 14, y - 118, 28, 24, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8b1e1e'; ctx.font = '700 18px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('…', x, y - 100);
  }
}

function ges(g) {
  ctx.save(); ctx.translate(g.x + 17, g.y + 30); ctx.scale(g.vx < 0 ? -1 : 1, 1);
  if (g.ucieka) ctx.rotate(-0.3);
  const k = Math.sin(g.faza) * 4;
  ctx.strokeStyle = '#e08a1e'; ctx.lineWidth = 3;
  if (!g.ucieka) { ctx.beginPath(); ctx.moveTo(-3, -8); ctx.lineTo(-3 + k, 0); ctx.moveTo(5, -8); ctx.lineTo(5 - k, 0); ctx.stroke(); }
  ctx.fillStyle = '#f7f4ec'; ctx.beginPath(); ctx.ellipse(0, -14, 15, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#d8d2c4'; ctx.beginPath(); ctx.ellipse(-3, -15, 8, 5, g.ucieka ? -0.8 + Math.sin(g.faza * 4) : 0.1, 0, 7); ctx.fill();
  ctx.fillStyle = '#f7f4ec'; ctx.fillRect(9, -32, 5, 18); ctx.beginPath(); ctx.arc(12, -32, 5, 0, 7); ctx.fill();
  ctx.fillStyle = '#e08a1e'; ctx.beginPath(); ctx.moveTo(16, -34); ctx.lineTo(23, -31); ctx.lineTo(16, -29); ctx.fill();
  ctx.fillStyle = '#2b1d14'; ctx.fillRect(13, -34, 2, 2);
  ctx.restore();
}

function moneta(m) {
  const sz = Math.abs(Math.cos(licznikKlatek * 0.06 + m.x)) * 8 + 1;
  ctx.fillStyle = '#d9a441'; ctx.strokeStyle = '#7a5a12'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(m.x + 9, m.y + 9, sz, 9, 0, 0, 7); ctx.fill(); ctx.stroke();
}

function tablica(t) {
  const x = t.x, y = t.g * T;
  ctx.fillStyle = '#5c3a1a'; ctx.fillRect(x + 17, y - 56, 6, 56);
  ctx.fillStyle = t.przeczytana ? '#c9a24a' : '#a8743c'; ctx.strokeStyle = '#3b2414'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x - 6, y - 82, 52, 32, 4); ctx.fill(); ctx.stroke();
  if (P.tablicaObok === t && !t.przeczytana && P.licznik === 'Tablice') {           // pasek czytania
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x - 6, y - 92, 52, 5);
    ctx.fillStyle = '#2f5d2a'; ctx.fillRect(x - 6, y - 92, 52 * Math.min(1, P.czytanie / 120), 5);
  }
  ctx.fillStyle = '#2b1d14'; ctx.font = '700 15px ' + FONT; ctx.textAlign = 'center'; ctx.fillText(t.napis || 'i', x + 20, y - 61);
}

function flaga(f) {
  const x = f.x, y = f.g * T;
  ctx.fillStyle = '#5c3a1a'; ctx.fillRect(x - 2, y - 110, 4, 110);
  ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(x, y - 112, 4, 0, 7); ctx.fill();
  const fal = Math.sin(licznikKlatek * 0.1) * 4;
  ctx.fillStyle = f.aktywna ? '#9b1c2c' : '#cfc5ad';
  ctx.beginPath(); ctx.moveTo(x + 2, y - 106); ctx.quadraticCurveTo(x + 22, y - 100 + fal, x + 44, y - 104); ctx.lineTo(x + 36, y - 88); ctx.lineTo(x + 44, y - 72); ctx.quadraticCurveTo(x + 22, y - 76 + fal, x + 2, y - 74); ctx.fill();
  if (f.aktywna) { ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2; ctx.stroke(); }
}

function brama(b) {
  const x = b.x, y = b.g * T;
  // palisada
  ctx.fillStyle = '#6b4526';
  for (let i = -3; i < 0; i++) { ctx.fillRect(x + i * 16, y - 100, 14, 100); ctx.beginPath(); ctx.moveTo(x + i * 16, y - 100); ctx.lineTo(x + i * 16 + 7, y - 112); ctx.lineTo(x + i * 16 + 14, y - 100); ctx.fill(); }
  // słupy i daszek
  ctx.fillStyle = '#4a2e18'; ctx.fillRect(x, y - 150, 16, 150); ctx.fillRect(x + 104, y - 150, 16, 150);
  ctx.fillStyle = '#7a3b22'; ctx.beginPath(); ctx.moveTo(x - 14, y - 146); ctx.lineTo(x + 60, y - 196); ctx.lineTo(x + 134, y - 146); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 5; i++) ctx.fillRect(x - 6 + i * 26, y - 152 - (i < 3 ? i : 4 - i) * 10, 20, 3);
  // tabliczka z numerem
  ctx.fillStyle = '#f3e7c9'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2; ctx.fillRect(x + 38, y - 172, 44, 24); ctx.strokeRect(x + 38, y - 172, 44, 24);
  ctx.fillStyle = '#8b1e1e'; ctx.font = '700 16px ' + FONT; ctx.textAlign = 'center'; ctx.fillText(b.napis, x + 60, y - 154);
  // wrota
  if (b.otwarta) {
    ctx.fillStyle = '#ffe9b0'; ctx.fillRect(x + 16, y - 140, 88, 140);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x + 16, y - 140, 12, 140); ctx.fillRect(x + 92, y - 140, 12, 140);
  } else {
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x + 16, y - 140, 88, 140);
    ctx.fillStyle = '#5c3a1a'; for (let i = 0; i < 6; i++) ctx.fillRect(x + 16 + i * 15, y - 140, 2, 140);
    ctx.fillRect(x + 16, y - 110, 88, 6); ctx.fillRect(x + 16, y - 40, 88, 6); ctx.fillRect(x + 59, y - 140, 2, 140);
    ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(x + 54, y - 70, 4, 0, 7); ctx.arc(x + 66, y - 70, 4, 0, 7); ctx.fill();
  }
}

function serce(x, y, pelne) {
  ctx.fillStyle = pelne ? '#b3261e' : 'rgba(255,255,255,.35)'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.bezierCurveTo(x, y - 2, x - 12, y - 2, x - 12, y + 6); ctx.bezierCurveTo(x - 12, y + 13, x, y + 18, x, y + 22);
  ctx.bezierCurveTo(x, y + 18, x + 12, y + 13, x + 12, y + 6); ctx.bezierCurveTo(x + 12, y - 2, x, y - 2, x, y + 6); ctx.fill(); ctx.stroke();
}

function hud() {
  ctx.fillStyle = 'rgba(243,231,201,.92)'; ctx.fillRect(0, 0, VW, 50);
  ctx.fillStyle = '#2b1d14'; ctx.fillRect(0, 50, VW, 2);
  for (let i = 0; i < 3; i++) serce(26 + i * 30, 13, i < P.serca);
  ctx.textAlign = 'left'; ctx.fillStyle = '#2b1d14'; ctx.font = '700 16px ' + FONT;
  let tx = 120;
  ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.arc(tx + 8, 25, 8, 0, 7); ctx.fill(); ctx.strokeStyle = '#7a5a12'; ctx.stroke();
  ctx.fillStyle = '#2b1d14'; ctx.fillText(String(postep.dukaty), tx + 22, 31); tx += 70;
  if (P.licznik) { ctx.fillText(P.licznik + ': ' + P.zebrane + '/' + P.wymagane, tx, 31); }
  ctx.textAlign = 'center'; ctx.fillStyle = '#8b1e1e'; ctx.font = '700 16px ' + FONT;
  ctx.fillText(/^Brama/.test(P.b.tytul) ? P.b.tytul : 'Brama ' + RZYM[P.nr - 1] + ': ' + P.b.tytul, 535, 31, 330);
  // sylaby hasła
  ctx.font = '700 14px ' + FONT;
  for (let i = 0; i < 5; i++) {
    const s = postep.sylaby[i + 1], x = VW - 232 + i * 45;
    ctx.fillStyle = s ? '#c9a24a' : 'rgba(0,0,0,.08)'; ctx.fillRect(x, 11, 41, 28); ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 1.5; ctx.strokeRect(x, 11, 41, 28);
    ctx.fillStyle = '#2b1d14'; ctx.fillText(s ? s.toUpperCase() : '?', x + 20.5, 30, 37);
  }
}

// =====================================================================
// NAKŁADKI: menu, rozmowy, pytania, hasło (HTML na planszy)
// =====================================================================
const nakladka = $('nakladka'), karta = $('karta');
function okno(html) {
  stan = 'okno'; klaw.lewo = klaw.prawo = klaw.skok = false;
  karta.innerHTML = html; nakladka.hidden = false; otwarto = performance.now();
  // fokus nigdy na odpowiedzi: trzymana spacja z gry nie może jej „kliknąć”
  const f = karta.querySelector('#wroc') || karta.querySelector('.btn') || karta.querySelector('.lista button:not(:disabled)');
  if (f) f.focus({ preventScroll: true });
  menuZGry = false; $('menuBtn').disabled = true;   // pod oknem (pytanie, rozmowa) menu nie przerywa gry
}
// Przez 400 ms po otwarciu okna ignorujemy „kliknięcia” z klawiatury (autopowtarzanie spacji/Enter z gry)
let otwarto = 0;
karta.addEventListener('click', e => { if (e.detail === 0 && performance.now() - otwarto < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
let menuZGry = false;
function zamknij() { nakladka.hidden = true; stan = 'gra'; menuZGry = false; $('menuBtn').disabled = false; }
const przycisk = (id, tekst, jasny) => `<button type="button" class="btn${jasny ? ' jasny' : ''}" id="${id}">${esc(tekst)}</button>`;
const naKlik = (id, f) => { const e = $(id); if (e) e.addEventListener('click', f); };

// Pasek pod planszą: rzecz obok gracza > nieprzeczytana tablica > komunikat > tablica > polecenie poziomu.
// Nic nie zasłania pola gry.
let komunikat = null, ostatniPasek = '';
function pokazToast(tekst, ok, ms, krotki) { ms = krotki ? ms : Math.max(ms || 0, 3000 + tekst.length * 45); komunikat = { tekst, ok, do: performance.now() + ms }; odswiezPasek(); }
function odswiezPasek() {
  if (!P) return;
  let klasa = 'pasek', html;
  if (komunikat && performance.now() > komunikat.do) komunikat = null;
  if (P.obok && P.decyzja) html = '<b>Przed tobą: ' + esc(P.obok.nazwa) + '.</b> ' + esc(P.decyzja[0]) + ' <button type="button" class="btn male-btn" data-zglos>' + esc(P.decyzja[1]) + '</button>';
  else if (P.tablicaObok && P.licznik === 'Tablice' && !P.tablicaObok.przeczytana) html = '<b>' + esc(P.tablicaObok.tytul) + '</b> <i>(czytasz…)</i><br>' + esc(P.tablicaObok.tekst);
  else if (komunikat) { klasa += komunikat.ok ? ' ok' : ' nie'; html = esc(komunikat.tekst); }
  else if (P.tablicaObok) html = '<b>' + esc(P.tablicaObok.tytul) + '</b><br>' + esc(P.tablicaObok.tekst);
  else { klasa += ' cichy'; html = esc(P.polecenie); }
  const klucz = klasa + html;
  if (klucz === ostatniPasek) return; ostatniPasek = klucz;
  const el = $('pasek'); el.className = klasa; el.innerHTML = html;
}
$('pasek').addEventListener('click', e => { if (e.target.closest('[data-zglos]')) zglos(); });

function odblokowany(nr) {
  if (NAUCZ || nr === 1 || postep.ukonczone.includes(nr)) return true;
  if (nr === 6) return [1, 2, 3, 4, 5].every(n => postep.ukonczone.includes(n));
  return postep.ukonczone.includes(nr - 1);
}

function pokazMenu(zGry) {
  const nast = [1, 2, 3, 4, 5, 6].find(n => !postep.ukonczone.includes(n) && odblokowany(n));
  okno(`<h2>Misja: Sarmacja – wyprawa</h2>
    <p>${esc(GRA.wstep)}</p>
    <p class="male">W tej wersji Mikołaj idzie pieszo: biegnij, skacz, zbieraj właściwe rzeczy i odpowiadaj przy bramach.${NAUCZ ? ' <b>Tryb nauczyciela:</b> wszystkie bramy są otwarte, a w pytaniach jest przycisk „Pomiń”.' : ''}</p>
    <div class="lista">${BRAMY.map((b, i) => { const nr = i + 1, ok = postep.ukonczone.includes(nr);
      return `<button type="button" data-nr="${nr}" class="${ok ? 'gotowa' : ''}" ${odblokowany(nr) ? '' : 'disabled'}><b>Brama ${RZYM[i]}</b> · ${esc(b.tytul.replace(/^Brama finałowa: /, ''))}${ok ? ' – przebyta' + (postep.ocena && postep.ocena[nr] ? ', pieczęcie: ' + postep.ocena[nr] + '/3' : '') : odblokowany(nr) ? '' : ' – zamknięta'}</button>`; }).join('')}</div>
    <div class="akcje">${zGry ? przycisk('wroc', 'Wróć do gry') : ''}${nast ? przycisk('graj', postep.ukonczone.length ? 'Graj dalej: Brama ' + RZYM[nast - 1] : 'Zaczynamy!') : ''}${postep.ukonczone.length ? przycisk('reset', 'Zacznij od nowa', true) : ''}</div>`);
  menuZGry = !!zGry; $('menuBtn').disabled = false;
  karta.querySelectorAll('.lista button').forEach(b => b.addEventListener('click', () => startPoziomu(+b.dataset.nr)));
  naKlik('wroc', zamknij);
  naKlik('graj', () => startPoziomu(nast));
  naKlik('reset', () => { postep = { ukonczone: [], sylaby: {}, bledy: 0, dukaty: 0, pominiete: 0 }; zapisz(); pokazMenu(); });
}

function startPoziomu(nr) {
  clearTimeout(timerPrzegranej);
  P = zbudujPoziom(nr); gracz = nowyGracz(P.start.x, P.start.y); kamera = 0; blisko.clear(); komunikat = null; odswiezPasek();
  okno(`<h2>Brama ${RZYM[nr - 1]}: ${esc(P.b.tytul)}</h2><p>${esc(P.b.wstep)}</p><p><b>Zadanie:</b> ${esc(P.polecenie)}</p>
    <div class="akcje">${przycisk('ruszaj', 'Ruszaj w drogę')}</div>`);
  naKlik('ruszaj', zamknij);
}

function rozmowa(kwestie, poKoncu, ostatniPrzycisk = 'Zakończ rozmowę') {
  if (!kwestie || !kwestie.length) { poKoncu(); return; }
  let i = 0;
  const pokaz = () => {
    const k = kwestie[i];
    okno(`<p class="kto">${esc(k.kto)}</p><p>${esc(k.tekst)}</p><div class="akcje">${przycisk('dalej', i < kwestie.length - 1 ? 'Dalej' : ostatniPrzycisk)}</div>`);
    naKlik('dalej', () => { i++; if (i < kwestie.length) pokaz(); else poKoncu(); });
  };
  pokaz();
}

function rozmowaNpc() {
  if (P.npc.rodzaj === 'krol') {
    const k = P.krol;
    rozmowa(k.kwestie, () => pytania(k.pytania, P.b.podpowiedz, 'Rozmowa z królem', () => rozmowa(k.zakonczenie, koniecGry)), 'Zapytaj króla');
  } else {
    if (P.npc.pogadane) { pokazToast('Stary towarzysz: „Ruszaj, waszmość! Brama czeka.”', true, 2200); return; }
    P.npc.pogadane = true;
    rozmowa(P.rozmowa, zamknij);
  }
}

function podejscieDoBramy() {
  if (P.rozmowa && !P.npc.pogadane) { pokazToast('Najpierw porozmawiaj ze starym towarzyszem na początku drogi.', false); return; }
  const brak = P.wymagane - P.zebrane;
  if (brak > 0) { pokazToast('Brama zamknięta. Brakuje jeszcze ' + brak + ' (' + P.licznik.toLowerCase() + '). Wróć i poszukaj.', false); return; }
  const quiz = () => pytania(P.quiz, P.b.podpowiedz, 'Pytanie przy Bramie ' + RZYM[P.nr - 1], wygranaPoziomu);
  const wziete = P.obj.filter(o => o.stan === 'trafiony');
  if (!wziete.length) { quiz(); return; }
  // Spokojna powtórka przed pytaniem: wszystko, co gracz trafnie wybrał, z opisami
  okno(`<h2>Co zebrałeś po drodze</h2><p class="male">Przeczytaj spokojnie, zanim strażnik bramy zada pytanie.</p>
    <ul class="notatki">${wziete.map(o => `<li>${esc(o.komentarz)}</li>`).join('')}</ul>
    <div class="akcje">${przycisk('doPytania', 'Do pytania')}</div>`);
  naKlik('doPytania', quiz);
}

// Pytania: 1. błąd – podpowiedź, 2. błąd – gra pokazuje odpowiedź, a pytanie wraca na koniec kolejki.
// Każdy błąd obniża ocenę bramy (pieczęcie).
function pytania(lista, podpowiedz, tytul, poKoncu) {
  lista = lista.slice(); const powtorzone = new Set();
  let i = 0;
  const pokaz = () => {
    const q = lista[i];
    const odp = tasuj(q.odpowiedzi.map((t, j) => ({ t, ok: j === q.poprawna })));
    okno(`<h2>${esc(tytul)}</h2>${lista.length > 1 ? `<p class="male">Pytanie ${i + 1} z ${lista.length}</p>` : ''}
      <p><b>${esc(q.pytanie)}</b></p><div class="odp">${odp.map((o, j) => `<button type="button" data-j="${j}">${esc(o.t)}</button>`).join('')}</div>
      <p class="podp" id="podp" hidden></p>
      <p class="fb" id="fb" aria-live="polite"></p><div class="akcje" id="akcje">${przycisk('podpBtn', 'Podpowiedź', true)}${NAUCZ ? przycisk('pomin', 'Pomiń (nauczyciel)', true) : ''}</div>`);
    const podp = q.podpowiedz || podpowiedz;
    const pokazPodp = () => { const e = $('podp'); if (e) { e.textContent = 'Podpowiedź: ' + podp; e.hidden = false; } };
    naKlik('podpBtn', pokazPodp);
    naKlik('pomin', () => { postep.pominiete++; zapisz(); dalej(); });
    karta.querySelectorAll('.odp button').forEach(btn => btn.addEventListener('click', () => {
      const o = odp[+btn.dataset.j], fb = $('fb');
      if (o.ok) {
        btn.classList.add('dobrze'); karta.querySelectorAll('.odp button').forEach(b => { b.disabled = true; });
        fb.className = 'fb ok'; fb.textContent = q.komentarz || 'Dobrze!';
        $('akcje').innerHTML = przycisk('dalej', 'Dalej'); naKlik('dalej', dalej); $('dalej').focus();
      } else {
        btn.classList.add('zle'); btn.disabled = true; P.bledyPoz++; postep.bledy++; zapisz();
        const zle = karta.querySelectorAll('.odp button.zle').length;
        if (zle === 1) { fb.className = 'fb nie'; fb.textContent = 'Nie tym razem. Przeczytaj podpowiedź i spróbuj jeszcze raz.'; pokazPodp(); return; }
        // drugi błąd: pokazujemy dobrą odpowiedź, pytanie wróci na końcu
        karta.querySelectorAll('.odp button').forEach((b, j) => { b.disabled = true; if (odp[j].ok) b.classList.add('dobrze'); });
        fb.className = 'fb nie'; fb.textContent = 'Dobra odpowiedź jest zaznaczona na zielono. ' + (q.komentarz || '') + (powtorzone.has(q) ? '' : ' To pytanie wróci jeszcze na końcu.');
        if (!powtorzone.has(q)) { powtorzone.add(q); lista.push(q); }
        $('akcje').innerHTML = przycisk('dalej', 'Dalej'); naKlik('dalej', dalej); $('dalej').focus();
      }
    }));
  };
  const dalej = () => { i++; if (i < lista.length) pokaz(); else poKoncu(); };
  pokaz();
}

function wygranaPoziomu() {
  const nr = P.nr; P.brama.otwarta = true;
  if (!postep.ukonczone.includes(nr)) postep.ukonczone.push(nr);
  postep.sylaby[nr] = P.b.sylaba;
  const piecz = P.bledyPoz === 0 ? 3 : P.bledyPoz <= 2 ? 2 : 1;
  postep.ocena = postep.ocena || {}; postep.ocena[nr] = Math.max(postep.ocena[nr] || 0, piecz); zapisz();
  const zebrane = [1, 2, 3, 4, 5].map(n => postep.sylaby[n] ? postep.sylaby[n].toUpperCase() : '?').join(' · ');
  const nast = nr < 5 ? nr + 1 : (odblokowany(6) ? 6 : [1, 2, 3, 4, 5].find(n => !postep.ukonczone.includes(n)));
  okno(`<h2>Brama ${RZYM[nr - 1]} otwarta!</h2><p>Mikołaj Wąsik zdobywa sylabę hasła:</p>
    <p class="sylaba-duza">${esc(P.b.sylaba.toUpperCase())}</p>
    <p>Ocena bramy: <b>${'●'.repeat(piecz)}${'○'.repeat(3 - piecz)}</b> (${piecz} z 3 pieczęci; błędów: ${P.bledyPoz})</p>
    <p class="male">Twoje sylaby: ${esc(zebrane)}. Hasło ułożysz z nich przy ostatniej bramie, ale nie w tej kolejności!</p>
    <div class="akcje">${nast ? przycisk('nast', 'Dalej: Brama ' + RZYM[nast - 1]) : ''}${przycisk('menu', 'Menu', true)}</div>`);
  naKlik('nast', () => startPoziomu(nast)); naKlik('menu', pokazMenu);
}

function okienkoHasla() {
  const sylaby = tasuj(BRAMY.filter(b => b.sylaba).map(b => b.sylaba));
  let ulozone = [];
  const pokaz = (komunikat) => {
    okno(`<h2>Brama finałowa: podaj hasło</h2><p>Strażnik bramy czeka na hasło. Ułóż je ze wszystkich pięciu sylab.</p>
      <div class="ulozone">${esc(ulozone.map(i => sylaby[i]).join('-')) || '&nbsp;'}</div>
      <div class="klocki">${sylaby.map((s, i) => `<button type="button" data-i="${i}" ${ulozone.includes(i) ? 'disabled' : ''}>${esc(s)}</button>`).join('')}</div>
      <p class="fb ${komunikat ? 'nie' : ''}" aria-live="polite">${esc(komunikat || '')}</p>
      <div class="akcje">${przycisk('sprawdz', 'Sprawdź hasło')}${przycisk('cofnij', 'Cofnij sylabę', true)}${przycisk('wroc', 'Wróć na drogę', true)}</div>`);
    karta.querySelectorAll('.klocki button').forEach(b => b.addEventListener('click', () => { ulozone.push(+b.dataset.i); pokaz(); }));
    naKlik('cofnij', () => { ulozone.pop(); pokaz(); });
    naKlik('wroc', zamknij);
    naKlik('sprawdz', () => {
      const h = ulozone.map(i => sylaby[i]).join('');
      if (h === GRA.haslo) {
        P.bramaHasla.otwarta = true; postep.hasloOtwarte = true; zapisz();
        okno(`<h2>Brama otwarta!</h2><p class="sylaba-duza">${esc(GRA.haslo.toUpperCase())}</p><p>Ornamentyka to zdobienia: w baroku było ich pełno. Droga do obozu króla stoi otworem.</p><div class="akcje">${przycisk('ok', 'Do obozu!')}</div>`);
        naKlik('ok', zamknij);
      } else { postep.bledy++; zapisz(); ulozone = []; pokaz('To nie to hasło. Użyj wszystkich pięciu sylab i pomyśl o słowie, które oznacza zdobienia.'); }
    });
  };
  pokaz();
}

function przegrana() {
  okno(`<h2>Mikołaj musi odpocząć</h2><p>Za dużo pomyłek. Przeczytaj uważnie komentarze i spróbuj jeszcze raz: brama poczeka.</p>
    <div class="akcje">${przycisk('znowu', 'Jeszcze raz')}${przycisk('menu', 'Menu', true)}</div>`);
  naKlik('znowu', () => startPoziomu(P.nr)); naKlik('menu', pokazMenu);
}

function koniecGry() {
  if (!postep.ukonczone.includes(6)) postep.ukonczone.push(6); zapisz();
  okno(`<h2>Wiktoria!</h2><p>${esc(GRA.zakonczenie)}</p>
    <p class="male">Dukaty: <b>${postep.dukaty}</b> · Błędne odpowiedzi i zmyłki: <b>${postep.bledy}</b>${postep.pominiete ? ` · Pominięte pytania: <b>${postep.pominiete}</b>` : ''}</p>
    <div class="akcje">${przycisk('menu', 'Menu')}${przycisk('reset', 'Zagraj od nowa', true)}</div>`);
  naKlik('menu', pokazMenu);
  naKlik('reset', () => { postep = { ukonczone: [], sylaby: {}, bledy: 0, dukaty: 0, pominiete: 0 }; zapisz(); pokazMenu(); });
}

// =====================================================================
// PĘTLA GRY: stały krok 60 Hz, rysowanie co klatkę
// =====================================================================
if (!BRAMY.length) {
  karta.innerHTML = '<h2>Brak treści gry</h2><p>Nie udało się wczytać pliku js/tresc/bramy.js.</p>';
} else {
  if (!CanvasRenderingContext2D.prototype.roundRect) {   // starsze przeglądarki
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
  }
  P = zbudujPoziom(1); gracz = nowyGracz(P.start.x, P.start.y);
  let ostatni = performance.now(), zapas = 0;
  const klatka = teraz => {
    zapas += Math.min(teraz - ostatni, 100); ostatni = teraz;
    while (zapas >= 1000 / 60) { if (stan === 'gra') aktualizuj(); zapas -= 1000 / 60; }
    rysuj();
    requestAnimationFrame(klatka);
  };
  pokazMenu();
  requestAnimationFrame(klatka);
  window.__gra = { get P() { return P; }, get gracz() { return gracz; }, get stan() { return stan; }, startPoziomu };   // do testów
}
})();
