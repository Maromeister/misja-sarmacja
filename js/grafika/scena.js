// =====================================================================
// GRAFIKA: scena do bramy 5 — barokowa uliczka w stylu ryciny.
// Wynik to jeden tekst SVG w window.GRAFIKA.scena.
//
// Obraz składamy z małych kawałków (funkcji), bo tak łatwiej go
// zmieniać. Każdy przedmiot do znalezienia to osobna grupa
// <g id="cel-..." class="szukanie-cel"> z przezroczystym
// prostokątem trafienia na końcu (class="szukanie-pole").
// =====================================================================
(function () {
  'use strict';

  window.GRAFIKA = window.GRAFIKA || {};

  // ---------- Kolory (paleta ryciny) ----------
  var K = '#2b2118'; // atrament — kolor konturu
  var KOL = {
    niebo: '#d4dcd5',
    oblok: '#f4ecd6',
    pergamin: '#efe2c2',
    pergaminCiemny: '#dcc79c',
    piasek: '#e2cc9c',
    ochra: '#d4ae72',
    braz: '#8a5a3b',
    brazJasny: '#b98a5e',
    brazCiemny: '#5b3a26',
    karmazyn: '#8b1e2d',
    ceglasty: '#a4553e',
    zloto: '#b8892b',
    zlotoJasne: '#d8b96a',
    granat: '#2c3e63',
    szyba: '#3a4660',
    zielen: '#6b7f55',
    zielenCiemna: '#4d5e3d',
    patyna: '#7c9276',
    lupek: '#4f5d78',
    kamien: '#c9b48e',
    bruk: '#c4ad84',
    brukLinia: '#9c8660',
    skora: '#e3bd94',
    siwy: '#b8b0a2',
    cien: '#5e4936'
  };

  // ---------- Pomocnicze funkcje rysujące ----------
  function z1(n) { return Math.round(n * 10) / 10; }

  function punkty(lista) {
    return lista.map(function (p) { return z1(p[0]) + ',' + z1(p[1]); }).join(' ');
  }

  // Wielokąt z konturem.
  function wiel(lista, kolor, grubosc) {
    return '<polygon points="' + punkty(lista) + '" fill="' + kolor + '" stroke="' + K +
      '" stroke-width="' + (grubosc || 2) + '" stroke-linejoin="round"/>';
  }

  // Linia (np. szprycha, rama okna).
  function lin(a, b, grubosc, kolor) {
    return '<line x1="' + z1(a[0]) + '" y1="' + z1(a[1]) + '" x2="' + z1(b[0]) + '" y2="' + z1(b[1]) +
      '" stroke="' + (kolor || K) + '" stroke-width="' + (grubosc || 2) + '" stroke-linecap="round"/>';
  }

  // Prostokąt z konturem.
  function prost(x, y, w, h, kolor, grubosc) {
    return '<rect x="' + z1(x) + '" y="' + z1(y) + '" width="' + z1(w) + '" height="' + z1(h) +
      '" fill="' + kolor + '" stroke="' + K + '" stroke-width="' + (grubosc || 2) + '"/>';
  }

  function kolo(x, y, r, kolor, grubosc) {
    return '<circle cx="' + z1(x) + '" cy="' + z1(y) + '" r="' + z1(r) + '" fill="' + kolor +
      '" stroke="' + K + '" stroke-width="' + (grubosc || 2) + '"/>';
  }

  function elipsa(x, y, rx, ry, kolor, grubosc) {
    return '<ellipse cx="' + z1(x) + '" cy="' + z1(y) + '" rx="' + z1(rx) + '" ry="' + z1(ry) +
      '" fill="' + kolor + '" stroke="' + K + '" stroke-width="' + (grubosc || 2) + '"/>';
  }

  // Dowolna ścieżka SVG (d = opis kształtu).
  function sciezka(d, kolor, grubosc) {
    return '<path d="' + d + '" fill="' + kolor + '" stroke="' + K + '" stroke-width="' +
      (grubosc || 2) + '" stroke-linejoin="round" stroke-linecap="round"/>';
  }

  // Przezroczysty prostokąt trafienia — zawsze na końcu grupy celu.
  function pole(x, y, w, h) {
    return '<rect class="szukanie-pole" x="' + x + '" y="' + y + '" width="' + w + '" height="' +
      h + '" fill="transparent"/>';
  }

  // Grupa celu do znalezienia.
  function cel(id, rysunek, x, y, w, h) {
    return '<g id="cel-' + id + '" class="szukanie-cel">' + rysunek + pole(x, y, w, h) + '</g>';
  }

  // ---------- Perspektywa ----------
  // Patrzymy wzdłuż ulicy. Wszystkie linie biegną do punktu zbiegu
  // na środku horyzontu. X = w bok (metry), Y = w górę, Z = w głąb.
  var OGNISKOWA = 800;
  var HORYZONT = 420;
  var SRODEK = 640;
  var OKO = 1.6;        // wysokość oczu malarza (m)
  var POL_ULICY = 8;    // połowa szerokości ulicy (m)
  var Z_PRZOD = 15.6;   // głębokość frontów narożnych kamienic
  var Z_KONIEC = 46;    // tu kończy się ulica i zaczyna plac z pałacem

  function P(X, Y, Z) {
    return [SRODEK + OGNISKOWA * X / Z, HORYZONT - OGNISKOWA * (Y - OKO) / Z];
  }

  // Czworokąt leżący na ścianie bocznej (strona: -1 lewa, +1 prawa).
  function naScianie(strona, za, zb, ya, yb) {
    var X = strona * POL_ULICY;
    return [P(X, ya, za), P(X, ya, zb), P(X, yb, zb), P(X, yb, za)];
  }

  // ---------- Niebo i obłoki ----------
  function niebo() {
    return '<rect x="0" y="0" width="1280" height="440" fill="' + KOL.niebo + '"/>';
  }

  function oblok(x, y, s) {
    // Obłok z kilku łuków, jak na rycinie.
    var d = 'M' + (x - 60 * s) + ',' + y +
      ' a' + 22 * s + ',' + 16 * s + ' 0 0 1 ' + 30 * s + ',-' + 14 * s +
      ' a' + 26 * s + ',' + 22 * s + ' 0 0 1 ' + 44 * s + ',-' + 8 * s +
      ' a' + 24 * s + ',' + 18 * s + ' 0 0 1 ' + 40 * s + ',' + 8 * s +
      ' a' + 18 * s + ',' + 14 * s + ' 0 0 1 ' + 6 * s + ',' + 14 * s + ' Z';
    return sciezka(d, KOL.oblok, 2);
  }

  // ---------- Bruk ----------
  function bruk() {
    var s = '<rect x="0" y="' + HORYZONT + '" width="1280" height="' + (720 - HORYZONT) + '" fill="' + KOL.bruk + '"/>';
    var i, z, y;
    // linie biegnące w głąb
    for (i = -14; i <= 14; i++) {
      s += lin([SRODEK, HORYZONT], [SRODEK + i * 110, 720], 1, KOL.brukLinia);
    }
    // linie poprzeczne (coraz gęściej w głębi)
    var glebokosci = [3, 3.5, 4.1, 4.8, 5.6, 6.6, 7.8, 9.2, 11, 13, 15.6, 19, 23, 28, 34, 41];
    for (i = 0; i < glebokosci.length; i++) {
      z = glebokosci[i];
      y = HORYZONT + OGNISKOWA * OKO / z;
      s += lin([0, y], [1280, y], 1, KOL.brukLinia);
    }
    // rynsztok na środku ulicy
    s += wiel([P(-0.25, 0, 46), P(0.25, 0, 46), P(0.25, 0, 3), P(-0.25, 0, 3)], KOL.kamien, 1.5);
    return s;
  }

  // ---------- Pałac w tle ----------
  var PAL_Z = 70;
  var PAL_SKALA = OGNISKOWA / PAL_Z;           // ile pikseli na metr
  var PAL_DOL = HORYZONT + OKO * PAL_SKALA;     // linia gruntu pod pałacem

  function M(X, Y) { return [SRODEK + X * PAL_SKALA, PAL_DOL - Y * PAL_SKALA]; }
  function Mx(X) { return z1(SRODEK + X * PAL_SKALA); }
  function My(Y) { return z1(PAL_DOL - Y * PAL_SKALA); }

  function oknaPalacu(xa, xb, ya, krok) {
    var s = '';
    for (var X = xa; X <= xb + 0.01; X += krok) {
      var a = M(X - 0.55, ya + 2.2);
      s += prost(a[0], a[1], 1.1 * PAL_SKALA, 2.2 * PAL_SKALA, KOL.szyba, 1.5);
    }
    return s;
  }

  // Barokowy hełm na wieży (cebulasty).
  function helm(Xs, Yd, szer) {
    var h = szer / 2;
    var d = 'M' + Mx(Xs - h) + ',' + My(Yd) +
      ' C' + Mx(Xs - h - 0.6) + ',' + My(Yd + 1.6) + ' ' + Mx(Xs - 0.4) + ',' + My(Yd + 3) + ' ' + Mx(Xs - 0.35) + ',' + My(Yd + 4.4) +
      ' L' + Mx(Xs + 0.35) + ',' + My(Yd + 4.4) +
      ' C' + Mx(Xs + 0.4) + ',' + My(Yd + 3) + ' ' + Mx(Xs + h + 0.6) + ',' + My(Yd + 1.6) + ' ' + Mx(Xs + h) + ',' + My(Yd) + ' Z';
    var s = sciezka(d, KOL.patyna, 1.5);
    // latarnia i iglica
    var a = M(Xs - 0.4, Yd + 5.4);
    s += prost(a[0], a[1], 0.8 * PAL_SKALA, 1 * PAL_SKALA, KOL.piasek, 1.5);
    s += elipsa(Mx(Xs), My(Yd + 5.9), 0.6 * PAL_SKALA, 0.5 * PAL_SKALA, KOL.patyna, 1.5);
    s += lin(M(Xs, Yd + 6.3), M(Xs, Yd + 8), 1.5);
    s += kolo(Mx(Xs), My(Yd + 7.6), 2.5, KOL.zloto, 1);
    return s;
  }

  function palac() {
    var s = '<g>';
    // skrzydła
    s += wiel([M(-20, 0), M(20, 0), M(20, 12), M(-20, 12)], KOL.piasek, 1.5);
    s += wiel([M(-20.4, 12), M(20.4, 12), M(19.4, 14.4), M(-19.4, 14.4)], KOL.lupek, 1.5);
    s += lin(M(-20, 5.2), M(20, 5.2), 1.5);
    s += oknaPalacu(-13.5, -7.5, 1.6, 2);
    s += oknaPalacu(7.5, 13.5, 1.6, 2);
    s += oknaPalacu(-13.5, -7.5, 6.6, 2);
    s += oknaPalacu(7.5, 13.5, 6.6, 2);
    // narożne pawilony z hełmami
    [-18, 18].forEach(function (Xs) {
      s += wiel([M(Xs - 3, 0), M(Xs + 3, 0), M(Xs + 3, 14), M(Xs - 3, 14)], KOL.pergamin, 1.5);
      s += wiel([M(Xs - 3.3, 14), M(Xs + 3.3, 14), M(Xs + 3.3, 14.8), M(Xs - 3.3, 14.8)], KOL.pergaminCiemny, 1.5);
      s += oknaPalacu(Xs - 1.4, Xs + 1.4, 1.6, 2.8);
      s += oknaPalacu(Xs - 1.4, Xs + 1.4, 6.8, 2.8);
      s += helm(Xs, 14.8, 5.6);
    });
    // kopuła za środkiem
    s += wiel([M(-4, 16), M(4, 16), M(4, 21.5), M(-4, 21.5)], KOL.pergamin, 1.5);
    for (var X = -3; X <= 3; X += 1.5) {
      var o = M(X - 0.35, 20.4);
      s += prost(o[0], o[1], 0.7 * PAL_SKALA, 2.6 * PAL_SKALA, KOL.szyba, 1.2);
    }
    s += wiel([M(-4.4, 21.5), M(4.4, 21.5), M(4.4, 22.2), M(-4.4, 22.2)], KOL.pergaminCiemny, 1.5);
    s += sciezka('M' + Mx(-4.3) + ',' + My(22.2) + ' A' + z1(4.3 * PAL_SKALA) + ',' + z1(4.6 * PAL_SKALA) + ' 0 0 1 ' +
      Mx(4.3) + ',' + My(22.2) + ' Z', KOL.patyna, 1.5);
    s += sciezka('M' + Mx(-1.6) + ',' + My(22.2) + ' Q' + Mx(-1.4) + ',' + My(25.6) + ' ' + Mx(0) + ',' + My(26.8), 'none', 1.2);
    s += sciezka('M' + Mx(1.6) + ',' + My(22.2) + ' Q' + Mx(1.4) + ',' + My(25.6) + ' ' + Mx(0) + ',' + My(26.8), 'none', 1.2);
    var lat = M(-0.8, 28.6);
    s += prost(lat[0], lat[1], 1.6 * PAL_SKALA, 1.9 * PAL_SKALA, KOL.pergamin, 1.5);
    s += elipsa(Mx(0), My(29), 1.1 * PAL_SKALA, 0.7 * PAL_SKALA, KOL.patyna, 1.5);
    s += lin(M(0, 29.6), M(0, 31.6), 1.5);
    s += kolo(Mx(0), My(31), 3, KOL.zloto, 1);
    // środkowy ryzalit z falistym szczytem
    s += wiel([M(-6, 0), M(6, 0), M(6, 15.5), M(-6, 15.5)], KOL.pergamin, 1.5);
    s += sciezka('M' + Mx(-6.3) + ',' + My(15.5) +
      ' C' + Mx(-6.3) + ',' + My(17.2) + ' ' + Mx(-4.2) + ',' + My(16.2) + ' ' + Mx(-3.6) + ',' + My(17.6) +
      ' C' + Mx(-3.2) + ',' + My(19.2) + ' ' + Mx(-1.4) + ',' + My(19.8) + ' ' + Mx(0) + ',' + My(20) +
      ' C' + Mx(1.4) + ',' + My(19.8) + ' ' + Mx(3.2) + ',' + My(19.2) + ' ' + Mx(3.6) + ',' + My(17.6) +
      ' C' + Mx(4.2) + ',' + My(16.2) + ' ' + Mx(6.3) + ',' + My(17.2) + ' ' + Mx(6.3) + ',' + My(15.5) + ' Z',
      KOL.pergamin, 1.5);
    s += kolo(Mx(0), My(17.3), 1.1 * PAL_SKALA, KOL.szyba, 1.5);
    s += wiel([M(-6.3, 15), M(6.3, 15), M(6.3, 15.6), M(-6.3, 15.6)], KOL.pergaminCiemny, 1.5);
    [-5.2, -2.6, 2.6, 5.2].forEach(function (Xp) {
      s += wiel([M(Xp - 0.35, 0.8), M(Xp + 0.35, 0.8), M(Xp + 0.35, 15), M(Xp - 0.35, 15)], KOL.piasek, 1.2);
    });
    s += oknaPalacu(-3.9, -3.9, 6.6, 1);
    s += oknaPalacu(3.9, 3.9, 6.6, 1);
    s += oknaPalacu(-1.3, 1.3, 6.6, 1.3);
    s += oknaPalacu(-1.3, 1.3, 10.6, 1.3);
    s += oknaPalacu(-3.9, -3.9, 10.6, 1);
    s += oknaPalacu(3.9, 3.9, 10.6, 1);
    // portal
    s += sciezka('M' + Mx(-1.6) + ',' + My(0) + ' L' + Mx(-1.6) + ',' + My(3) + ' A' + z1(1.6 * PAL_SKALA) + ',' +
      z1(1.6 * PAL_SKALA) + ' 0 0 1 ' + Mx(1.6) + ',' + My(3) + ' L' + Mx(1.6) + ',' + My(0) + ' Z', KOL.brazCiemny, 1.5);
    s += wiel([M(-21, 0), M(21, 0), M(21, 0.8), M(-21, 0.8)], KOL.kamien, 1.5);
    s += '</g>';
    return s;
  }

  // ---------- Kamienice wzdłuż ulicy (widziane w perspektywie) ----------
  function oknoBoczne(strona, zc, ya, yb, szer, kolorOkiennic) {
    var s = '';
    var za = zc - szer / 2, zb = zc + szer / 2;
    // okiennice (otwarte, przylegają do ściany)
    if (kolorOkiennic) {
      s += wiel(naScianie(strona, za - szer * 0.45, za, ya, yb), kolorOkiennic, 1.5);
      s += wiel(naScianie(strona, zb, zb + szer * 0.45, ya, yb), kolorOkiennic, 1.5);
    }
    s += wiel(naScianie(strona, za, zb, ya, yb), KOL.szyba, 1.5);
    // szczebel okna (krzyż)
    var X = strona * POL_ULICY;
    s += lin(P(X, (ya + yb) / 2, za), P(X, (ya + yb) / 2, zb), 1.2, KOL.pergaminCiemny);
    s += lin(P(X, ya, zc), P(X, yb, zc), 1.2, KOL.pergaminCiemny);
    // parapet
    s += wiel(naScianie(strona, za - 0.15, zb + 0.15, ya - 0.18, ya), KOL.kamien, 1.2);
    return s;
  }

  function drzwiBoczne(strona, zc, szer, wys) {
    var X = strona * POL_ULICY;
    var za = zc - szer / 2, zb = zc + szer / 2;
    var lista = [P(X, 0, za), P(X, 0, zb), P(X, wys - 0.5, zb)];
    for (var i = 1; i < 8; i++) {
      var t = i / 8;
      lista.push(P(X, wys - 0.5 + 0.5 * Math.sin(Math.PI * t), zb - szer * t));
    }
    lista.push(P(X, wys - 0.5, za));
    var s = wiel(naScianie(strona, za - 0.2, zb + 0.2, 0, wys + 0.25), KOL.kamien, 1.5);
    s += wiel(lista, KOL.brazCiemny, 1.5);
    return s;
  }

  function kamienicaBoczna(strona, za, zb, h, kolor, okiennice) {
    var s = '';
    var X = strona * POL_ULICY;
    // attyka: ścianka z łukowym szczytem pośrodku i pinaklami
    var gora = [];
    var n = 16;
    for (var i = n; i >= 0; i--) {
      var t = i / n;
      var luk = (t > 0.3 && t < 0.7) ? 1.0 * Math.sin(Math.PI * (t - 0.3) / 0.4) : 0;
      gora.push(P(X, h + 0.7 + luk, za + (zb - za) * t));
    }
    s += wiel([P(X, h - 0.1, za), P(X, h - 0.1, zb)].concat(gora), KOL.pergaminCiemny, 1.5);
    [0.05, 0.3, 0.7, 0.95].forEach(function (t) {
      var zp = za + (zb - za) * t;
      var dol = P(X, h + 0.7, zp), g2 = P(X, h + 1.2, zp);
      s += lin(dol, g2, 2);
      s += kolo(g2[0], g2[1], Math.max(1.5, 0.1 * OGNISKOWA / zp), KOL.kamien, 1.2);
    });
    // ściana
    s += wiel(naScianie(strona, za, zb, 0, h), kolor, 2);
    // cokół i gzymsy
    s += wiel(naScianie(strona, za, zb, 0, 0.6), KOL.kamien, 1.5);
    s += wiel(naScianie(strona, za, zb, h - 0.35, h), KOL.pergaminCiemny, 1.5);
    s += wiel(naScianie(strona, za, zb, 3.1, 3.3), KOL.pergaminCiemny, 1.2);
    // okna na piętrach
    var kolumny = Math.max(2, Math.round((zb - za) / 2.6));
    var pietra = [[3.9, 5.5], [6.4, 7.9]];
    for (var p = 0; p < pietra.length; p++) {
      if (pietra[p][1] > h - 0.6) { continue; }
      for (var k = 0; k < kolumny; k++) {
        var zc = za + (zb - za) * (k + 0.5) / kolumny;
        s += oknoBoczne(strona, zc, pietra[p][0], pietra[p][1], 0.9, okiennice);
      }
    }
    // parter: drzwi i okno
    s += drzwiBoczne(strona, za + (zb - za) * 0.5 / kolumny, 1.2, 2.5);
    for (var q = 1; q < kolumny; q++) {
      s += oknoBoczne(strona, za + (zb - za) * (q + 0.5) / kolumny, 1.1, 2.4, 1, null);
    }
    return s;
  }

  // Szyld wiszący na wysięgniku (prostopadle do ściany, więc widać go z przodu).
  function szyld(strona, z, znak) {
    var X = strona * POL_ULICY;
    var a = P(X, 3.5, z);
    var b = P(X - strona * 0.95, 3.5, z);
    var sk = OGNISKOWA / z;
    var s = lin(a, b, 2);
    s += lin(P(X, 3.0, z), P(X - strona * 0.5, 3.5, z), 1.5);
    var lewy = Math.min(a[0], b[0]) + 0.15 * sk;
    var szer = 0.65 * sk;
    s += lin([lewy + 0.1 * sk, a[1]], [lewy + 0.1 * sk, a[1] + 0.12 * sk], 1.2);
    s += lin([lewy + szer - 0.1 * sk, a[1]], [lewy + szer - 0.1 * sk, a[1] + 0.12 * sk], 1.2);
    s += prost(lewy, a[1] + 0.12 * sk, szer, 0.6 * sk, KOL.karmazyn, 2);
    var cx = lewy + szer / 2, cy = a[1] + 0.42 * sk;
    if (znak === 'kufel') {
      s += prost(cx - 0.14 * sk, cy - 0.17 * sk, 0.26 * sk, 0.34 * sk, KOL.zloto, 1.2);
      s += sciezka('M' + z1(cx + 0.12 * sk) + ',' + z1(cy - 0.1 * sk) + ' q' + z1(0.12 * sk) + ',' + z1(0.1 * sk) + ' 0,' + z1(0.2 * sk), 'none', 1.2);
    } else {
      // klucz
      s += kolo(cx - 0.12 * sk, cy, 0.09 * sk, KOL.zloto, 1.2);
      s += lin([cx - 0.03 * sk, cy], [cx + 0.2 * sk, cy], 2.5, KOL.zloto);
      s += lin([cx + 0.16 * sk, cy], [cx + 0.16 * sk, cy + 0.08 * sk], 2, KOL.zloto);
    }
    return s;
  }

  // ---------- Drobne postacie w głębi ----------
  // Rysowane w jednostkach: stopy w (0,0), czubek głowy w (0,-100).
  function postacMala(x, stopy, wys, rodzaj, kolor) {
    var sk = wys / 100;
    var s = '<g transform="translate(' + z1(x) + ',' + z1(stopy) + ') scale(' + sk.toFixed(3) + ')" stroke-width="' + (1.6 / sk).toFixed(2) + '">';
    var g = (1.6 / sk).toFixed(2);
    if (rodzaj === 'kobieta') {
      s += sciezka('M-12,-74 L12,-74 L26,0 L-26,0 Z', kolor, g);
      s += sciezka('M-10,-40 L10,-40 L20,0 L-20,0 Z', KOL.pergamin, g);
      s += sciezka('M-12,-72 L-20,-42 L-14,-40 L-6,-62 Z', kolor, g);
      s += kolo(0, -85, 10, KOL.skora, g);
      s += sciezka('M-11,-86 Q0,-104 11,-86 L12,-80 Q0,-90 -12,-80 Z', KOL.pergamin, g);
      // koszyk
      s += sciezka('M10,-50 Q20,-72 30,-50', 'none', g);
      s += sciezka('M8,-50 L32,-50 L28,-36 L12,-36 Z', KOL.brazJasny, g);
      s += sciezka('M12,-62 L14,-48 L8,-46 Z', kolor, g);
    } else if (rodzaj === 'tragarz') {
      s += prost(-9, -30, 7, 30, KOL.brazCiemny, g);
      s += prost(2, -30, 7, 30, KOL.brazCiemny, g);
      s += sciezka('M-14,-74 L14,-74 L17,-26 L-17,-26 Z', kolor, g);
      s += kolo(0, -85, 10, KOL.skora, g);
      s += sciezka('M-11,-90 Q0,-102 11,-90 L14,-88 L-14,-88 Z', KOL.brazCiemny, g);
      // worek na plecach
      s += sciezka('M2,-78 Q30,-96 34,-70 Q34,-48 12,-50 Z', KOL.pergaminCiemny, g);
      s += sciezka('M-14,-72 L-20,-46 L-13,-44 L-8,-64 Z', kolor, g);
    } else {
      // dziecko z obręczą
      s += prost(-8, -30, 6, 30, KOL.brazCiemny, g);
      s += prost(2, -30, 6, 30, KOL.brazCiemny, g);
      s += sciezka('M-13,-72 L13,-72 L16,-28 L-16,-28 Z', kolor, g);
      s += kolo(0, -84, 13, KOL.skora, g);
      s += sciezka('M-13,-86 Q0,-104 13,-86 Z', KOL.brazCiemny, g);
      s += sciezka('M12,-66 L32,-40 L28,-36 L10,-56 Z', kolor, g);
      s += elipsa(30, -40, 12, 7, KOL.ochra, g);
    }
    s += '</g>';
    return s;
  }

  // Wóz stojący przy prawej ścianie.
  function woz() {
    var X = 6.3, Xw = 5.0;
    var s = '';
    // dyszel
    s += lin(P(5.6, 0.75, 19.4), P(5.7, 0.1, 16.6), 2.5);
    s += lin(P(6.8, 0.75, 19.4), P(6.7, 0.1, 16.6), 2.5);
    // skrzynia: bok i tył
    s += wiel([P(Xw, 0.7, 19.4), P(X + 0.6, 0.7, 19.4), P(X + 0.6, 1.4, 19.4), P(Xw, 1.4, 19.4)], KOL.brazJasny, 2);
    s += wiel([P(Xw, 0.7, 19.4), P(Xw, 0.7, 23.5), P(Xw, 1.4, 23.5), P(Xw, 1.4, 19.4)], KOL.braz, 2);
    // worki
    var w1 = P(5.6, 1.7, 20), w2 = P(6.4, 1.7, 21.2);
    var sk = OGNISKOWA / 20.5;
    s += elipsa(w2[0], w2[1], 0.45 * sk, 0.35 * sk, KOL.pergaminCiemny, 1.5);
    s += elipsa(w1[0], w1[1], 0.5 * sk, 0.38 * sk, KOL.pergamin, 1.5);
    // koło (od boku, skrócone w perspektywie)
    var c = P(Xw - 0.05, 0.6, 21.4);
    var ry = 0.6 * OGNISKOWA / 21.4;
    s += elipsa(c[0], c[1], ry * 0.38, ry, KOL.brazJasny, 2);
    s += lin([c[0], c[1] - ry], [c[0], c[1] + ry], 1.2);
    s += lin([c[0] - ry * 0.33, c[1] - ry * 0.5], [c[0] + ry * 0.33, c[1] + ry * 0.5], 1.2);
    s += lin([c[0] - ry * 0.33, c[1] + ry * 0.5], [c[0] + ry * 0.33, c[1] - ry * 0.5], 1.2);
    return s;
  }

  // Studnia z daszkiem.
  function studnia() {
    var s = '';
    s += prost(966, 470, 82, 57, KOL.kamien, 2);
    s += lin([966, 489], [1048, 489], 1.2);
    s += lin([966, 508], [1048, 508], 1.2);
    s += lin([990, 470], [990, 489], 1.2) + lin([1022, 470], [1022, 489], 1.2);
    s += lin([976, 489], [976, 508], 1.2) + lin([1008, 489], [1008, 508], 1.2) + lin([1038, 489], [1038, 508], 1.2);
    s += lin([990, 508], [990, 527], 1.2) + lin([1022, 508], [1022, 527], 1.2);
    s += prost(960, 462, 94, 10, KOL.pergaminCiemny, 2);
    s += prost(972, 385, 8, 77, KOL.braz, 2);
    s += prost(1034, 385, 8, 77, KOL.braz, 2);
    s += wiel([[952, 390], [1062, 390], [1007, 350]], KOL.ceglasty, 2);
    s += lin([965, 380], [1007, 357], 1.2) + lin([1049, 380], [1007, 357], 1.2);
    s += prost(980, 404, 54, 7, KOL.brazJasny, 1.5);
    s += lin([1007, 411], [1007, 432], 1.2);
    s += wiel([[999, 432], [1015, 432], [1013, 448], [1001, 448]], KOL.brazJasny, 1.5);
    return s;
  }

  // Beczka (z przodu widoczna jako zaokrąglony kształt z obręczami).
  function beczka(x, y, w, h, dodatki) {
    var s = '<g' + (dodatki || '') + '>';
    var d = 'M' + (x + w * 0.1) + ',' + y + ' L' + (x + w * 0.9) + ',' + y +
      ' Q' + (x + w * 1.08) + ',' + (y + h / 2) + ' ' + (x + w * 0.9) + ',' + (y + h) +
      ' L' + (x + w * 0.1) + ',' + (y + h) + ' Q' + (x - w * 0.08) + ',' + (y + h / 2) + ' ' + (x + w * 0.1) + ',' + y + ' Z';
    s += sciezka(d, KOL.brazJasny, 2);
    s += lin([x + w * 0.35, y + 1], [x + w * 0.33, y + h - 1], 1.2);
    s += lin([x + w * 0.65, y + 1], [x + w * 0.67, y + h - 1], 1.2);
    s += lin([x + w * 0.02, y + h * 0.25], [x + w * 0.98, y + h * 0.25], 2.5, KOL.brazCiemny);
    s += lin([x + w * 0.02, y + h * 0.75], [x + w * 0.98, y + h * 0.75], 2.5, KOL.brazCiemny);
    s += '</g>';
    return s;
  }

  function golab(x, y, k, wPrawo) {
    var t = 'translate(' + x + ',' + y + ') scale(' + (wPrawo ? k : -k) + ',' + k + ')';
    var s = '<g transform="' + t + '" stroke-width="' + (1.5 / k).toFixed(2) + '">';
    s += sciezka('M-10,0 Q-4,-8 6,-6 L10,-10 Q14,-11 13,-6 L16,-5 L12,-3 Q10,4 0,4 L-12,5 Z', '#8e8c86', (1.5 / k).toFixed(2));
    s += sciezka('M-6,-3 Q0,-6 5,-2', 'none', (1.2 / k).toFixed(2));
    s += lin([0, 4], [-1, 8], (1.2 / k).toFixed(2)) + lin([3, 4], [3, 8], (1.2 / k).toFixed(2));
    s += '</g>';
    return s;
  }

  function koszyk(x, y, w, h, owoce) {
    var s = sciezka('M' + x + ',' + y + ' L' + (x + w) + ',' + y + ' L' + (x + w * 0.85) + ',' + (y + h) + ' L' + (x + w * 0.15) + ',' + (y + h) + ' Z', KOL.brazJasny, 2);
    s += lin([x + 3, y + h * 0.4], [x + w - 3, y + h * 0.4], 1.2) + lin([x + 5, y + h * 0.7], [x + w - 5, y + h * 0.7], 1.2);
    if (owoce) {
      s += kolo(x + w * 0.3, y - 3, 4, KOL.karmazyn, 1.5) + kolo(x + w * 0.55, y - 4, 4, KOL.zielen, 1.5) + kolo(x + w * 0.78, y - 3, 4, KOL.karmazyn, 1.5);
    }
    return s;
  }

  // ---------- Narożna kamienica z lewej (front widoczny na wprost) ----------
  function oknoFront(x, y, w, h, okiennice) {
    var s = '';
    if (okiennice) {
      s += prost(x - w * 0.42, y, w * 0.42, h, okiennice, 2);
      s += prost(x + w, y, w * 0.42, h, okiennice, 2);
      s += lin([x - w * 0.21, y + 6], [x - w * 0.21, y + h - 6], 1.2);
      s += lin([x + w * 1.21, y + 6], [x + w * 1.21, y + h - 6], 1.2);
    }
    s += prost(x - 4, y - 8, w + 8, 8, KOL.pergaminCiemny, 2);
    s += prost(x, y, w, h, KOL.szyba, 2);
    s += lin([x + w / 2, y], [x + w / 2, y + h], 1.5, KOL.pergaminCiemny);
    s += lin([x, y + h * 0.45], [x + w, y + h * 0.45], 1.5, KOL.pergaminCiemny);
    s += prost(x - 6, y + h, w + 12, 7, KOL.kamien, 2);
    return s;
  }

  // Attyka na froncie narożnej kamienicy: ścianka z arkadkami i pinakle.
  function attykaFront(x0) {
    var s = prost(x0 - 2, 12, 234, 28, KOL.pergaminCiemny, 2);
    for (var x = x0 + 14; x < x0 + 220; x += 34) {
      s += sciezka('M' + x + ',38 L' + x + ',26 A9,9 0 0 1 ' + (x + 18) + ',26 L' + (x + 18) + ',38 Z', KOL.kamien, 1.5);
    }
    [x0 + 6, x0 + 75, x0 + 150, x0 + 220].forEach(function (x) {
      s += wiel([[x - 5, 12], [x + 5, 12], [x + 2, -2], [x - 2, -2]], KOL.kamien, 1.5);
      s += kolo(x, -4, 3, KOL.zloto, 1.2);
    });
    return s;
  }

  function kamienicaLewa() {
    var s = '';
    // attyka (szczyt częściowo poza kadrem)
    s += attykaFront(0);
    s += prost(-2, 40, 234, 462, '#dcc496', 2);
    // narożne boniowanie
    for (var y = 50; y < 500; y += 34) {
      s += prost(212, y, 18, 17, KOL.kamien, 1.5);
    }
    s += prost(-4, 36, 238, 10, KOL.kamien, 2);
    s += prost(-4, 200, 238, 7, KOL.kamien, 2);
    s += prost(-4, 355, 238, 7, KOL.kamien, 2);
    // gołębie na gzymsie
    s += golab(62, 32, 0.9, true) + golab(150, 32, 0.9, false);
    // 2. piętro
    s += oknoFront(36, 90, 48, 72, KOL.zielen);
    s += oknoFront(140, 90, 48, 72, KOL.zielen);
    // 1. piętro
    s += oknoFront(36, 238, 48, 80, KOL.zielen);
    s += oknoFront(140, 238, 48, 80, KOL.zielen);
    // doniczka z kwiatami na parapecie
    s += wiel([[144, 306], [160, 306], [158, 318], [146, 318]], KOL.ceglasty, 1.5);
    s += kolo(147, 300, 5, KOL.zielen, 1.5) + kolo(157, 299, 5, KOL.zielen, 1.5) + kolo(152, 294, 5, KOL.karmazyn, 1.5);
    // parter: drzwi z łukiem i szyld nad nimi
    s += sciezka('M16,502 L16,420 A33,33 0 0 1 82,420 L82,502 Z', KOL.kamien, 2);
    s += sciezka('M24,502 L24,422 A25,25 0 0 1 74,422 L74,502 Z', KOL.brazCiemny, 2);
    s += lin([49, 400], [49, 502], 1.5);
    s += kolo(43, 462, 2.5, KOL.zloto, 1);
    s += prost(24, 372, 52, 18, KOL.karmazyn, 2);
    s += lin([32, 381], [68, 381], 2, KOL.zloto);
    // małe okno z kratą
    s += prost(132, 378, 60, 40, KOL.szyba, 2);
    for (var kx = 144; kx < 192; kx += 12) { s += lin([kx, 378], [kx, 418], 1.5); }
    s += lin([132, 398], [192, 398], 1.5);
    s += prost(-4, 494, 238, 8, KOL.kamien, 2);
    return s;
  }

  // ---------- Narożna kamienica z prawej: brama przejazdowa i balkon ----------
  function kamienicaPrawa() {
    var s = '';
    s += attykaFront(1050);
    s += prost(1048, 40, 234, 462, '#c99f72', 2);
    for (var y = 50; y < 500; y += 34) {
      s += prost(1050, y, 18, 17, KOL.kamien, 1.5);
    }
    s += prost(1046, 36, 238, 10, KOL.kamien, 2);
    s += prost(1046, 200, 238, 7, KOL.kamien, 2);
    // 2. piętro
    s += oknoFront(1098, 90, 46, 72, KOL.granat);
    s += oknoFront(1206, 90, 46, 72, KOL.granat);
    // balkon: drzwi
    s += prost(1132, 232, 66, 66, KOL.szyba, 2);
    s += lin([1165, 232], [1165, 298], 1.5, KOL.pergaminCiemny);
    s += prost(1126, 224, 78, 8, KOL.pergaminCiemny, 2);
    // brama przejazdowa — boniowane obramienie
    s += sciezka('M1078,502 L1078,428 A77,77 0 0 1 1232,428 L1232,502 Z', KOL.kamien, 2);
    // wnętrze bramy w półcieniu
    s += sciezka('M1088,502 L1088,430 A67,67 0 0 1 1222,430 L1222,502 Z', KOL.cien, 2);
    // dalszy prześwit na podwórze
    s += sciezka('M1176,488 L1176,446 A18,18 0 0 1 1212,446 L1212,488 Z', KOL.pergamin, 2);
    s += wiel([[1088, 502], [1222, 502], [1212, 488], [1100, 488]], '#7a6248', 1.5);
    // zwornik
    s += wiel([[1146, 356], [1164, 356], [1160, 376], [1150, 376]], KOL.zloto, 2);
    return s;
  }

  // Balustrada balkonu — rysowana po postaci z lunetą, żeby ją zasłonić od dołu.
  function balustrada() {
    var s = prost(1110, 296, 110, 7, KOL.kamien, 2);
    s += prost(1110, 303, 110, 32, '#b78f63', 1.5);
    for (var x = 1114; x < 1216; x += 13) {
      s += sciezka('M' + x + ',303 l8,0 l-1,4 q4,6 2,14 q-1,6 1,10 l0,4 l-10,0 l0,-4 q2,-4 1,-10 q-2,-8 2,-14 Z', KOL.kamien, 1.5);
    }
    s += prost(1104, 335, 122, 10, KOL.kamien, 2);
    return s;
  }

  // ---------- Duże postacie z pierwszego planu ----------
  function dama() {
    var s = '<g>';
    // spódnica
    s += sciezka('M672,520 L718,520 Q760,600 788,688 Q695,700 602,688 Q630,600 672,520 Z', KOL.granat, 2.5);
    s += sciezka('M686,522 L704,522 L738,690 Q695,696 652,690 Z', KOL.zlotoJasne, 2);
    s += sciezka('M662,600 Q695,606 728,600 M656,640 Q695,648 734,640', 'none', 1.5);
    s += sciezka('M602,688 Q695,700 788,688 L786,680 Q695,692 604,680 Z', KOL.zloto, 1.5);
    // gorset
    s += wiel([[676, 458], [714, 458], [707, 524], [683, 524]], KOL.granat, 2);
    s += wiel([[687, 462], [703, 462], [695, 528]], KOL.zlotoJasne, 1.5);
    // rękawy bufiaste
    s += elipsa(668, 474, 13, 18, KOL.granat, 2);
    s += elipsa(722, 474, 13, 18, KOL.granat, 2);
    s += wiel([[660, 486], [672, 488], [692, 506], [684, 514]], KOL.granat, 2);
    s += wiel([[730, 486], [718, 488], [700, 506], [708, 514]], KOL.granat, 2);
    s += kolo(689, 510, 5, KOL.skora, 1.5) + kolo(702, 510, 5, KOL.skora, 1.5);
    // wachlarz
    s += sciezka('M696,512 L676,494 A27,27 0 0 1 716,492 Z', KOL.karmazyn, 1.5);
    s += lin([696, 512], [686, 492], 1) + lin([696, 512], [696, 488], 1) + lin([696, 512], [706, 491], 1);
    // koronkowy kołnierz
    s += sciezka('M674,456 L716,456 L712,466 Q706,472 700,466 Q695,472 690,466 Q684,472 678,466 Z', KOL.pergamin, 1.5);
    // szyja i głowa
    s += prost(689, 440, 12, 17, KOL.skora, 1.5);
    s += elipsa(695, 428, 14, 17, KOL.skora, 2);
    // włosy z lokami
    s += sciezka('M680,426 Q678,404 695,402 Q712,404 710,426 Q706,414 695,413 Q684,414 680,426 Z', '#4a2f1f', 2);
    s += kolo(679, 432, 5, '#4a2f1f', 1.5) + kolo(711, 432, 5, '#4a2f1f', 1.5);
    s += kolo(695, 398, 7, '#4a2f1f', 1.5);
    s += kolo(695, 404, 2.5, KOL.pergamin, 1);
    s += kolo(690, 428, 1.5, K, 0) + kolo(701, 428, 1.5, K, 0);
    s += lin([692, 437], [698, 437], 1.5, KOL.karmazyn);
    s += '</g>';
    return s;
  }

  // Ręka szlachcica uniesiona w geście. Rysujemy ją w obróconym układzie:
  // oś x biegnie wzdłuż ręki od barku do palców.
  var BARK = [519, 466];
  var KAT_REKI = -131;

  function szlachcic() {
    var s = '<g>';
    // buty z safianu
    s += sciezka('M530,668 L552,668 L553,700 L524,705 Q520,700 528,696 Z', KOL.ochra, 2);
    s += sciezka('M568,668 L590,668 L596,696 Q600,702 594,705 L567,700 Z', KOL.ochra, 2);
    // żupan widoczny pod kontuszem
    s += wiel([[522, 640], [598, 640], [600, 672], [520, 672]], KOL.zlotoJasne, 2);
    // wylot kontusza zarzucony na plecy (prawa strona)
    s += wiel([[598, 458], [612, 456], [630, 602], [614, 604]], KOL.karmazyn, 2);
    s += lin([606, 460], [622, 600], 2, KOL.zloto);
    // kontusz
    s += wiel([[516, 452], [604, 452], [618, 656], [502, 656]], KOL.karmazyn, 2.5);
    // przód żupana w rozcięciu kontusza
    s += wiel([[549, 452], [571, 452], [578, 656], [542, 656]], KOL.zlotoJasne, 2);
    for (var y = 466; y < 530; y += 12) { s += kolo(560, y, 2.5, KOL.zloto, 1); }
    // pas kontuszowy
    s += wiel([[511, 532], [609, 532], [610, 551], [510, 551]], KOL.zloto, 2);
    s += lin([511, 538], [609, 538], 1.5, KOL.granat) + lin([511, 545], [610, 545], 1.5, KOL.granat);
    s += wiel([[536, 551], [552, 551], [554, 590], [534, 590]], KOL.zloto, 2);
    s += lin([538, 580], [552, 580], 1.5, KOL.karmazyn);
    for (var x = 537; x < 553; x += 4) { s += lin([x, 590], [x, 598], 1.2); }
    // karabela przy lewym boku
    s += wiel([[602, 552], [611, 548], [658, 650], [649, 654]], KOL.granat, 2);
    s += wiel([[617, 580], [626, 576], [629, 584], [620, 588]], KOL.zloto, 1.2);
    s += wiel([[645, 640], [656, 636], [658, 650], [649, 654]], KOL.zloto, 1.2);
    s += lin([598, 548], [614, 541], 3, KOL.zloto);
    s += wiel([[600, 544], [606, 541], [597, 524], [590, 526]], KOL.brazCiemny, 1.5);
    // prawa ręka oparta na rękojeści
    s += wiel([[600, 458], [614, 462], [620, 534], [604, 536]], KOL.zlotoJasne, 2);
    s += kolo(610, 540, 8, KOL.skora, 2);
    // kołnierz żupana, szyja, głowa
    s += prost(552, 430, 16, 22, KOL.skora, 2);
    s += wiel([[546, 444], [574, 444], [572, 456], [548, 456]], KOL.zlotoJasne, 2);
    s += elipsa(560, 414, 17, 21, KOL.skora, 2);
    s += kolo(553, 410, 1.8, K, 0) + kolo(567, 410, 1.8, K, 0);
    s += sciezka('M549,404 L557,403 M563,403 L571,404', 'none', 1.5);
    // sumiaste wąsy
    s += sciezka('M560,421 Q548,418 540,428 Q536,436 532,434 Q540,430 544,424 Q550,420 560,424 Q570,420 576,424 Q580,430 588,434 Q584,436 580,428 Q572,418 560,421 Z', KOL.brazCiemny, 1.5);
    // kołpak z piórem czapli
    s += wiel([[545, 386], [575, 386], [570, 362], [550, 366]], KOL.karmazyn, 2);
    s += sciezka('M540,388 Q560,380 580,388 L582,400 Q560,394 538,400 Z', KOL.brazCiemny, 2);
    s += sciezka('M566,384 Q572,360 586,344 Q578,364 572,386 Z', KOL.pergamin, 1.5);
    s += kolo(566, 388, 4, KOL.zloto, 1.5);
    // uniesiona lewa ręka: rękaw żupana, mankiet, nadgarstek, dłoń
    s += '<g transform="translate(' + BARK[0] + ',' + BARK[1] + ') rotate(' + KAT_REKI + ')">';
    s += sciezka('M-4,-14 Q30,-15 66,-11 L66,11 Q30,14 -4,14 Z', KOL.zlotoJasne, 2);
    s += lin([20, -6], [40, -4], 1.2) + lin([30, 6], [50, 4], 1.2);
    s += wiel([[62, -13], [72, -13], [72, 13], [62, 13]], KOL.zloto, 2);
    s += wiel([[72, -10], [90, -10], [90, 10], [72, 10]], KOL.skora, 2);
    s += sciezka('M89,-11 Q101,-13 106,-6 L124,-5 Q128,-2 124,1 L108,1 Q112,6 108,10 Q100,13 89,10 Z', KOL.skora, 2);
    s += sciezka('M96,-11 Q102,-16 107,-11', KOL.skora, 1.5);
    s += sciezka('M100,4 Q104,6 106,3', 'none', 1.2);
    s += '</g>';
    // wylot kontusza zwisający z lewego barku
    s += wiel([[512, 456], [526, 458], [512, 566], [498, 562]], KOL.karmazyn, 2);
    s += lin([518, 462], [504, 560], 2, KOL.zloto);
    s += '</g>';
    return s;
  }

  // Starszy mieszczanin czytający książkę.
  function mieszczanin() {
    var s = '<g>';
    s += sciezka('M352,612 L372,612 L374,624 L348,624 Z', K, 1.5);
    s += sciezka('M408,612 L428,612 L432,624 L406,624 Z', K, 1.5);
    s += wiel([[366, 448], [414, 448], [430, 614], [350, 614]], '#5a4030', 2.5);
    s += lin([390, 470], [390, 612], 1.5);
    // płaski biały kołnierz
    s += sciezka('M370,446 L410,446 L406,458 L390,462 L374,458 Z', KOL.pergamin, 1.5);
    // ręce z książką
    s += wiel([[366, 452], [354, 470], [364, 500], [374, 496], [368, 470]], '#5a4030', 2);
    s += wiel([[414, 452], [426, 470], [416, 500], [406, 496], [412, 470]], '#5a4030', 2);
    s += sciezka('M362,488 L390,496 L418,488 L418,512 L390,520 L362,512 Z', KOL.pergamin, 2);
    s += lin([390, 496], [390, 520], 1.5);
    s += lin([368, 496], [384, 500], 1, KOL.brukLinia) + lin([368, 502], [384, 506], 1, KOL.brukLinia);
    s += lin([396, 500], [412, 496], 1, KOL.brukLinia) + lin([396, 506], [412, 502], 1, KOL.brukLinia);
    s += kolo(366, 502, 5, KOL.skora, 1.5) + kolo(414, 502, 5, KOL.skora, 1.5);
    // głowa z siwą brodą
    s += elipsa(390, 428, 16, 19, KOL.skora, 2);
    s += sciezka('M376,432 Q378,440 384,438 L396,438 Q402,440 404,432 Q404,452 390,462 Q376,452 376,432 Z', KOL.siwy, 1.5);
    s += sciezka('M382,437 Q390,433 398,437', 'none', 1.5);
    // kapelusz
    s += wiel([[378, 410], [402, 410], [399, 388], [381, 388]], '#3a2c22', 2);
    s += elipsa(390, 411, 26, 5, '#3a2c22', 2);
    s += sciezka('M375,414 Q370,424 376,432 L378,418 Z', KOL.siwy, 1.5) + sciezka('M405,414 Q410,424 404,432 L402,418 Z', KOL.siwy, 1.5);
    s += '</g>';
    return s;
  }

  // ---------- CELE: anachronizmy ----------
  function celRower() {
    var r = '';
    var tyl = [138, 481], przod = [207, 481], suport = [166, 481];
    var siod = [160, 447], kier = [198, 446];
    [tyl, przod].forEach(function (c) {
      r += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="21" fill="none" stroke="' + K + '" stroke-width="3.5"/>';
      r += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="17" fill="none" stroke="' + KOL.brazCiemny + '" stroke-width="1"/>';
      for (var a = 0; a < 180; a += 30) {
        var rad = a * Math.PI / 180;
        r += lin([c[0] - 17 * Math.cos(rad), c[1] - 17 * Math.sin(rad)], [c[0] + 17 * Math.cos(rad), c[1] + 17 * Math.sin(rad)], 0.8, KOL.brazCiemny);
      }
      r += kolo(c[0], c[1], 2.5, KOL.zloto, 1);
    });
    // rama
    var rama = KOL.brazCiemny;
    r += lin(tyl, suport, 3, rama) + lin(tyl, siod, 3, rama) + lin(suport, siod, 3, rama);
    r += lin(siod, kier, 3, rama) + lin(suport, [196, 454], 3, rama) + lin(kier, przod, 3, rama);
    // siodełko i kierownica
    r += sciezka('M152,444 Q160,440 168,444 L166,447 L154,447 Z', KOL.brazCiemny, 1.5);
    r += sciezka('M198,446 L196,438 Q190,434 184,437', 'none', 3);
    // korba z pedałem
    r += kolo(suport[0], suport[1], 5, KOL.zloto, 1.5);
    r += lin(suport, [172, 492], 2.5) + lin([168, 492], [177, 492], 3);
    return cel('rower', r, 110, 434, 124, 72);
  }

  function celZegarek() {
    // Ten sam obrót co ręka; zegarek siedzi na nadgarstku.
    var r = '<g transform="translate(' + BARK[0] + ',' + BARK[1] + ') rotate(' + KAT_REKI + ') translate(81,0)">';
    r += prost(-6, -13, 12, 26, KOL.brazCiemny, 2);
    r += kolo(0, 0, 10, KOL.zloto, 2);
    r += kolo(0, 0, 7, KOL.pergamin, 1.2);
    r += lin([0, 0], [0, -5], 1.5) + lin([0, 0], [4, 0], 1.5);
    r += '</g>';
    return cel('zegarek', r, 438, 377, 56, 56);
  }

  function celBalon() {
    // Mały balon w kolorach sceny, przy brzegu obłoku.
    var cx = 772, cy = 150, R = 17;
    var r = '';
    var d = 'M' + (cx - R) + ',' + cy + ' A' + R + ',' + (R + 1) + ' 0 1 1 ' + (cx + R) + ',' + cy +
      ' Q' + (cx + R - 2) + ',' + (cy + 13) + ' ' + (cx + 6) + ',' + (cy + 22) + ' L' + (cx - 6) + ',' + (cy + 22) +
      ' Q' + (cx - R + 2) + ',' + (cy + 13) + ' ' + (cx - R) + ',' + cy + ' Z';
    r += sciezka(d, KOL.ochra, 2);
    r += sciezka('M' + cx + ',' + (cy - R - 1) + ' Q' + (cx - 10) + ',' + cy + ' ' + (cx - 3) + ',' + (cy + 22) +
      ' L' + (cx + 3) + ',' + (cy + 22) + ' Q' + (cx + 10) + ',' + cy + ' ' + cx + ',' + (cy - R - 1) + ' Z', KOL.ceglasty, 1.5);
    r += sciezka('M' + (cx - R) + ',' + (cy - 1) + ' Q' + cx + ',' + (cy + 4) + ' ' + (cx + R) + ',' + (cy - 1), 'none', 1.2);
    r += lin([cx - 6, cy + 22], [cx - 4, cy + 29], 1.2) + lin([cx + 6, cy + 22], [cx + 4, cy + 29], 1.2);
    r += prost(cx - 5, cy + 28, 10, 7, KOL.braz, 1.5);
    return cel('balon', r, cx - 30, cy - 32, 60, 72);
  }

  // Ptaki na niebie (kreski w kształcie litery V).
  function ptaki(lista) {
    return lista.map(function (p) {
      return sciezka('M' + (p[0] - 7) + ',' + (p[1] - 3) + ' Q' + (p[0] - 3) + ',' + (p[1] - 5) + ' ' + p[0] + ',' + p[1] +
        ' Q' + (p[0] + 3) + ',' + (p[1] - 5) + ' ' + (p[0] + 7) + ',' + (p[1] - 3), 'none', 1.5);
    }).join('');
  }

  function celButelka() {
    var r = '';
    r += sciezka('M174,318 L174,302 Q174,296 178,294 L178,288 L182,288 L182,294 Q186,296 186,302 L186,318 Z', '#58744f', 2);
    r += lin([177, 300], [177, 315], 1.5, '#9db48f');
    // ząbkowany kapsel
    r += sciezka('M176.5,288 L176.5,284 L178,285.5 L179.5,284 L180.5,285.5 L182,284 L183.5,285.5 L183.5,288 Z', KOL.zloto, 1.2);
    return cel('butelka', r, 152, 270, 56, 56);
  }

  function celAparat() {
    var r = '';
    // trójnóg
    r += lin([1140, 430], [1112, 500], 2.5, KOL.brazJasny) + lin([1140, 430], [1166, 500], 2.5, KOL.brazJasny) + lin([1140, 430], [1142, 498], 2.5, KOL.brazJasny);
    // skrzynka, miech i obiektyw
    r += prost(1124, 402, 36, 28, KOL.braz, 2);
    r += wiel([[1124, 405], [1124, 427], [1108, 423], [1108, 409]], K, 1.5);
    r += lin([1119, 406], [1119, 426], 1, KOL.brazJasny) + lin([1114, 408], [1114, 424], 1, KOL.brazJasny);
    r += prost(1100, 410, 9, 12, KOL.zloto, 1.5);
    r += prost(1146, 398, 10, 4, KOL.zloto, 1.2);
    return cel('aparat', r, 1094, 392, 80, 112);
  }

  // ---------- CELE: zmyłki ----------
  function celKot() {
    var r = '';
    r += sciezka('M44,690 Q20,694 22,676 Q24,668 30,672 Q28,684 46,684 Z', K, 2);
    r += elipsa(60, 676, 20, 20, '#2b2620', 2);
    r += sciezka('M62,662 Q74,676 66,694 L56,694 Q52,678 62,662 Z', KOL.pergamin, 1.5);
    r += elipsa(58, 694, 6, 3.5, KOL.pergamin, 1.5) + elipsa(72, 694, 6, 3.5, KOL.pergamin, 1.5);
    r += kolo(68, 650, 13, '#2b2620', 2);
    r += wiel([[58, 642], [60, 628], [67, 638]], '#2b2620', 2);
    r += wiel([[72, 638], [80, 627], [81, 643]], '#2b2620', 2);
    r += sciezka('M64,654 Q70,664 76,654 Q72,658 70,658 Q66,658 64,654 Z', KOL.pergamin, 1);
    r += kolo(63, 648, 2.2, KOL.zlotoJasne, 0.8) + kolo(74, 648, 2.2, KOL.zlotoJasne, 0.8);
    return cel('kot', r, 26, 624, 70, 74);
  }

  function celOkulary() {
    var r = '';
    r += '<circle cx="383" cy="425" r="6" fill="#e6ece6" fill-opacity="0.55" stroke="' + K + '" stroke-width="1.8"/>';
    r += '<circle cx="397" cy="425" r="6" fill="#e6ece6" fill-opacity="0.55" stroke="' + K + '" stroke-width="1.8"/>';
    r += sciezka('M389,424 Q390,421 391,424', 'none', 1.5);
    r += lin([377, 424], [374, 422], 1.5) + lin([403, 424], [406, 422], 1.5);
    r += kolo(383, 426, 1.6, K, 0) + kolo(397, 426, 1.6, K, 0);
    return cel('okulary', r, 362, 397, 56, 56);
  }

  function celLuneta() {
    var r = '';
    // postać w drzwiach balkonowych
    r += wiel([[1150, 272], [1186, 272], [1190, 330], [1146, 330]], KOL.zielenCiemna, 2);
    r += kolo(1168, 258, 12, KOL.skora, 2);
    r += sciezka('M1154,254 Q1168,236 1182,254 L1188,256 L1150,256 Z', KOL.brazCiemny, 2);
    // ręce trzymające lunetę
    r += wiel([[1152, 280], [1142, 268], [1136, 262], [1142, 258], [1158, 272]], KOL.zielenCiemna, 2);
    r += wiel([[1184, 282], [1160, 262], [1166, 258], [1186, 274]], KOL.zielenCiemna, 2);
    // luneta
    r += '<g transform="translate(1158,258) rotate(-162)">';
    r += prost(0, -3.5, 16, 7, KOL.brazCiemny, 1.5);
    r += prost(16, -4.5, 16, 9, KOL.zloto, 1.5);
    r += prost(32, -5.5, 16, 11, KOL.brazCiemny, 1.5);
    r += prost(46, -6.5, 5, 13, KOL.zloto, 1.5);
    r += '</g>';
    return cel('luneta', r, 1100, 228, 92, 62);
  }

  function celLatarnia() {
    var r = '';
    // wysięgnik z ozdobnym wspornikiem
    r += lin([322, 330], [364, 330], 3);
    r += sciezka('M322,350 Q344,348 352,330', 'none', 2);
    r += sciezka('M330,330 q4,-8 10,-4', 'none', 1.5);
    r += lin([358, 330], [358, 336], 1.5);
    // latarnia olejowa
    r += wiel([[350, 342], [366, 342], [358, 334]], K, 1.5);
    r += wiel([[348, 342], [368, 342], [365, 366], [351, 366]], '#eadfb4', 2);
    r += lin([358, 342], [358, 366], 1.2);
    r += wiel([[350, 366], [366, 366], [362, 372], [354, 372]], K, 1.5);
    r += elipsa(358, 357, 2, 3.5, KOL.zlotoJasne, 0.8);
    return cel('latarnia', r, 322, 318, 58, 58);
  }

  // ---------- Składamy całą scenę (od tła do pierwszego planu) ----------
  var s = '';
  s += '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid meet">';
  s += niebo();
  s += oblok(330, 92, 1.2) + oblok(930, 66, 1.0) + oblok(560, 40, 0.8) + oblok(840, 140, 0.7);
  s += ptaki([[470, 70], [488, 62], [455, 84], [700, 60], [890, 104], [905, 96]]);
  s += bruk();
  s += palac();
  s += celBalon();

  // kamienice po lewej (od najbliższej do najdalszej)
  s += kamienicaBoczna(-1, 15.6, 21, 10.6, '#d8bf8f', KOL.zielen);
  s += kamienicaBoczna(-1, 21, 27, 9, KOL.brazJasny, KOL.karmazyn);
  s += kamienicaBoczna(-1, 27, 33, 10, '#e2cfa3', KOL.granat);
  s += kamienicaBoczna(-1, 33, 39.5, 8.6, KOL.ceglasty, KOL.zielenCiemna);
  s += kamienicaBoczna(-1, 39.5, 46, 9.6, '#d8bf8f', KOL.karmazyn);
  // kamienice po prawej
  s += kamienicaBoczna(1, 15.6, 22, 9.6, '#c9a77a', KOL.granat);
  s += kamienicaBoczna(1, 22, 28, 11, '#e2cfa3', KOL.zielen);
  s += kamienicaBoczna(1, 28, 35, 9, '#9aa47e', KOL.karmazyn);
  s += kamienicaBoczna(1, 35, 41, 10, KOL.brazJasny, KOL.zielenCiemna);
  s += kamienicaBoczna(1, 41, 46, 9, '#d8bf8f', KOL.granat);

  s += szyld(-1, 17, 'klucz');
  s += szyld(1, 26, 'kufel');
  s += celLatarnia();

  // drobne postacie i wóz w głębi
  s += postacMala(762, HORYZONT + OGNISKOWA * OKO / 36, 1.6 * OGNISKOWA / 36, 'kobieta', KOL.zielen);
  s += postacMala(446, HORYZONT + OGNISKOWA * OKO / 28, 1.25 * OGNISKOWA / 28, 'dziecko', KOL.karmazyn);
  s += woz();
  s += postacMala(907, HORYZONT + OGNISKOWA * OKO / 15, 1.7 * OGNISKOWA / 15, 'tragarz', KOL.braz);
  s += studnia();

  // narożne kamienice
  s += kamienicaLewa();
  s += celButelka();
  s += celRower();
  s += beczka(78, 452, 52, 60, ' pointer-events="none"');
  s += kamienicaPrawa();
  s += celAparat();
  s += celLuneta();
  s += balustrada();
  s += koszyk(1238, 480, 36, 22, true) + koszyk(1240, 458, 32, 20, false);

  // pierwszy plan
  s += golab(258, 668, 1.1, true) + golab(292, 678, 1.1, false) + golab(468, 690, 1.1, true);
  s += mieszczanin();
  s += celOkulary();
  s += dama();
  s += szlachcic();
  s += celZegarek();
  s += celKot();
  s += '</svg>';

  window.GRAFIKA.scena = s;
})();
