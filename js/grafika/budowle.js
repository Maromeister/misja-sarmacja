// =====================================================================
// Rysunki trzech budowli (schematy stylu, nie portrety prawdziwych
// budynków). Wszystkie w jednej skali: viewBox 0 0 300 260.
// Styl ryciny: płaskie kolory, ciemny kontur, bez gradientów.
// =====================================================================
(function () {
  'use strict';

  window.GRAFIKA = window.GRAFIKA || {};

  // Kolory (te same co w palecie gry)
  var KONTUR = '#2b2118';
  var PERGAMIN = '#efe2bd';
  var KREM = '#e6d29b';
  var BRAZ = '#8a5a3b';
  var CEGLA = '#a4543a';
  var CEGLA_JASNA = '#b96a4b';
  var KARMAZYN = '#8c1c2b';
  var ZLOTO = '#c9a227';
  var GRANAT = '#26385a';
  var OKNO = '#3a2c24';
  var ZIEMIA = '#b9a77a';

  // Pomocnik: składa atrybuty wspólne dla obrysu
  function obrys(grubosc) {
    return ' stroke="' + KONTUR + '" stroke-width="' + (grubosc || 2) + '" stroke-linejoin="round" stroke-linecap="round"';
  }

  // Początek i koniec każdego rysunku
  var POCZATEK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260" role="img" aria-label="Rysunek budowli" focusable="false">';
  var KONIEC = '</svg>';

  // Wspólne tło: ziemia pod budowlą
  var GRUNT = '<rect x="0" y="240" width="300" height="20" fill="' + ZIEMIA + '"' + obrys(2) + '/>';

  // ------------------------------------------------------------------
  // GOTYK: ceglana bryła, dwie strzeliste wieże różnej wysokości,
  // ostrołukowe okna i portal.
  // ------------------------------------------------------------------

  // Ostrołukowe okno (łuk zaostrzony jak czubek ołówka)
  // x, y = lewy dolny róg, s = szerokość, w = wysokość
  function oknoOstre(x, y, s, w) {
    var srodek = x + s / 2;
    var gora = y - w;
    var bok = gora + s * 0.7;
    return '<path d="M' + x + ' ' + y + ' V' + bok + ' L' + srodek + ' ' + gora +
      ' L' + (x + s) + ' ' + bok + ' V' + y + ' Z" fill="' + OKNO + '"' + obrys(1.5) + '/>' +
      '<line x1="' + srodek + '" y1="' + (gora + 4) + '" x2="' + srodek + '" y2="' + y + '"' + obrys(1.2) + '/>';
  }

  function gotyk() {
    var s = POCZATEK + GRUNT;

    // Nawa (środek) z stromym dachem
    s += '<rect x="100" y="150" width="100" height="90" fill="' + CEGLA + '"' + obrys(3) + '/>';
    s += '<path d="M92 150 L150 100 L208 150 Z" fill="' + GRANAT + '"' + obrys(3) + '/>';

    // Wieża lewa (wyższa)
    s += '<rect x="48" y="80" width="60" height="160" fill="' + CEGLA_JASNA + '"' + obrys(3) + '/>';
    s += '<path d="M44 80 L78 6 L112 80 Z" fill="' + GRANAT + '"' + obrys(3) + '/>';
    s += '<circle cx="78" cy="6" r="3" fill="' + ZLOTO + '"' + obrys(1.5) + '/>';

    // Wieża prawa (niższa)
    s += '<rect x="192" y="118" width="60" height="122" fill="' + CEGLA_JASNA + '"' + obrys(3) + '/>';
    s += '<path d="M188 118 L222 52 L256 118 Z" fill="' + GRANAT + '"' + obrys(3) + '/>';
    s += '<circle cx="222" cy="52" r="3" fill="' + ZLOTO + '"' + obrys(1.5) + '/>';

    // Okna wież (wąskie, wysokie, ostrołukowe)
    s += oknoOstre(70, 150, 16, 44);
    s += oknoOstre(70, 100, 16, 18);
    s += oknoOstre(214, 160, 16, 36);
    s += oknoOstre(214, 128, 16, 6);

    // Okna nawy
    s += oknoOstre(110, 205, 14, 36);
    s += oknoOstre(176, 205, 14, 36);

    // Portal: zaostrzony łuk, podwójny
    s += '<path d="M128 240 V206 L150 172 L172 206 V240 Z" fill="' + BRAZ + '"' + obrys(3) + '/>';
    s += '<path d="M137 240 V210 L150 188 L163 210 V240 Z" fill="' + OKNO + '"' + obrys(2) + '/>';

    // Różyczka nad portalem (okrągłe okno)
    s += '<circle cx="150" cy="150" r="9" fill="' + OKNO + '"' + obrys(2) + '/>';
    s += '<line x1="141" y1="150" x2="159" y2="150"' + obrys(1.2) + '/>';
    s += '<line x1="150" y1="141" x2="150" y2="159"' + obrys(1.2) + '/>';

    return s + KONIEC;
  }

  // ------------------------------------------------------------------
  // RENESANS: trzy kondygnacje lekkich arkad na kolumnach,
  // attyka i prosty dach.
  // ------------------------------------------------------------------

  // Jedna kondygnacja arkad: 5 półokrągłych łuków na kolumnach
  // yGora, yDol = górna i dolna krawędź kondygnacji
  function arkady(yGora, yDol) {
    var s = '';
    var x0 = 30;
    var szer = 48; // szerokość jednego przęsła
    var r = 15;    // promień łuku (łuk półkolisty)
    var i;
    for (i = 0; i < 5; i++) {
      var lewa = x0 + i * szer + 9;
      var prawa = x0 + i * szer + szer - 9;
      var srodek = (lewa + prawa) / 2;
      var luk = yGora + 12 + r;
      // otwór: prostokąt zakończony półkolem
      s += '<path d="M' + lewa + ' ' + (yDol - 4) + ' V' + luk + ' A' + r + ' ' + r + ' 0 0 1 ' + prawa + ' ' + luk +
        ' V' + (yDol - 4) + ' Z" fill="' + OKNO + '"' + obrys(2) + '/>';
      // zwornik (kamień w szczycie łuku)
      s += '<rect x="' + (srodek - 3) + '" y="' + (luk - r - 4) + '" width="6" height="7" fill="' + ZLOTO + '"' + obrys(1.2) + '/>';
    }
    // kolumny (6 sztuk) z głowicami
    for (i = 0; i <= 5; i++) {
      var kx = x0 + i * szer;
      s += '<rect x="' + (kx - 3) + '" y="' + (yGora + 14) + '" width="6" height="' + (yDol - yGora - 14) + '" fill="' + PERGAMIN + '"' + obrys(1.8) + '/>';
      s += '<rect x="' + (kx - 5) + '" y="' + (yGora + 10) + '" width="10" height="5" fill="' + ZLOTO + '"' + obrys(1.5) + '/>';
    }
    // gzyms (pozioma listwa) pod kondygnacją
    s += '<rect x="26" y="' + (yDol - 2) + '" width="248" height="5" fill="' + PERGAMIN + '"' + obrys(2) + '/>';
    return s;
  }

  function renesans() {
    var s = POCZATEK + GRUNT;

    // Ściana całego dziedzińca
    s += '<rect x="30" y="76" width="240" height="164" fill="' + KREM + '"' + obrys(3) + '/>';

    // Trzy kondygnacje
    s += arkady(180, 238);
    s += arkady(128, 184);
    s += arkady(76, 132);

    // Attyka: niski mur z półokrągłymi wykończeniami
    s += '<rect x="26" y="58" width="248" height="20" fill="' + PERGAMIN + '"' + obrys(3) + '/>';
    var i;
    for (i = 0; i < 12; i++) {
      var ax = 32 + i * 20;
      s += '<path d="M' + ax + ' 58 A8 8 0 0 1 ' + (ax + 16) + ' 58 Z" fill="' + KREM + '"' + obrys(2) + '/>';
    }
    // Prosty niski dach za attyką
    s += '<path d="M40 58 L70 38 H230 L260 58 Z" fill="' + BRAZ + '"' + obrys(3) + '/>';

    return s + KONIEC;
  }

  // ------------------------------------------------------------------
  // BAROK: szeroka symetryczna fasada pałacu, falujący szczyt, kopuła,
  // hełmy na wieżyczkach, bogata dekoracja, woluty, rzeźby na attyce.
  // ------------------------------------------------------------------

  // Okno z łukiem i złotą ramą; trójkątny lub łukowy naczółek
  function oknoBarok(x, y, trojkat) {
    var s = '';
    s += '<rect x="' + x + '" y="' + y + '" width="14" height="24" fill="' + OKNO + '"' + obrys(1.8) + '/>';
    s += '<rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="20" height="30" fill="none" stroke="' + ZLOTO + '" stroke-width="2.5"/>';
    if (trojkat) {
      s += '<path d="M' + (x - 4) + ' ' + (y - 3) + ' L' + (x + 7) + ' ' + (y - 13) + ' L' + (x + 18) + ' ' + (y - 3) + ' Z" fill="' + KARMAZYN + '"' + obrys(1.8) + '/>';
    } else {
      s += '<path d="M' + (x - 4) + ' ' + (y - 3) + ' Q' + (x + 7) + ' ' + (y - 18) + ' ' + (x + 18) + ' ' + (y - 3) + ' Z" fill="' + KARMAZYN + '"' + obrys(1.8) + '/>';
    }
    return s;
  }

  // Mała rzeźba na attyce: głowa i tułów na cokole
  function rzezba(x, y) {
    return '<rect x="' + (x - 4) + '" y="' + y + '" width="8" height="4" fill="' + PERGAMIN + '"' + obrys(1.3) + '/>' +
      '<path d="M' + (x - 4) + ' ' + y + ' L' + (x - 2) + ' ' + (y - 9) + ' H' + (x + 2) + ' L' + (x + 4) + ' ' + y + ' Z" fill="' + ZLOTO + '"' + obrys(1.3) + '/>' +
      '<circle cx="' + x + '" cy="' + (y - 13) + '" r="3.5" fill="' + ZLOTO + '"' + obrys(1.3) + '/>';
  }

  // Wolut: ślimak łączący niższe skrzydło z wyższym środkiem
  function wolut(strona) {
    // strona = 1 (prawa) albo -1 (lewa); środek symetrii x = 150
    var x = 150 + strona * 58;
    var z = 150 + strona * 46;
    var kraniec = 150 + strona * 78;
    var s = '<path d="M' + z + ' 112 Q' + x + ' 118 ' + x + ' 130 Q' + (x + strona * 6) + ' 140 ' + kraniec + ' 140 L' + z + ' 140 Z" fill="' + KREM + '"' + obrys(2.5) + '/>';
    s += '<circle cx="' + (x + strona * 2) + '" cy="130" r="9" fill="' + ZLOTO + '"' + obrys(2.5) + '/>';
    s += '<path d="M' + (x + strona * 2) + ' 130 m-4 0 a4 4 0 1 1 4 4" fill="none"' + obrys(1.8) + '/>';
    return s;
  }

  function barok() {
    var s = POCZATEK + GRUNT;
    var i;

    // Skrzydła boczne (długie, niskie)
    s += '<rect x="12" y="144" width="276" height="96" fill="' + KREM + '"' + obrys(3) + '/>';
    // Karmazynowy dach skrzydeł
    s += '<path d="M8 144 L22 126 H278 L292 144 Z" fill="' + KARMAZYN + '"' + obrys(3) + '/>';

    // Balustrada z rzeźbami na attyce skrzydeł
    for (i = 0; i < 4; i++) {
      s += rzezba(30 + i * 18, 126);
      s += rzezba(270 - i * 18, 126);
    }

    // Wieżyczki narożne z hełmami cebulastymi
    var wieze = [24, 276];
    for (i = 0; i < wieze.length; i++) {
      var wx = wieze[i];
      s += '<rect x="' + (wx - 16) + '" y="96" width="32" height="48" fill="' + KREM + '"' + obrys(3) + '/>';
      // hełm: cebula z iglicą
      s += '<path d="M' + (wx - 18) + ' 96 Q' + (wx - 24) + ' 74 ' + wx + ' 68 Q' + (wx + 24) + ' 74 ' + (wx + 18) + ' 96 Z" fill="' + GRANAT + '"' + obrys(3) + '/>';
      s += '<line x1="' + wx + '" y1="68" x2="' + wx + '" y2="50"' + obrys(2.5) + '/>';
      s += '<circle cx="' + wx + '" cy="50" r="4" fill="' + ZLOTO + '"' + obrys(1.8) + '/>';
      s += '<rect x="' + (wx - 5) + '" y="108" width="10" height="18" fill="' + OKNO + '"' + obrys(1.5) + '/>';
    }

    // Woluty po bokach środka
    s += wolut(-1);
    s += wolut(1);

    // Środkowy ryzalit (wysoki, wysunięty)
    s += '<rect x="96" y="104" width="108" height="136" fill="' + PERGAMIN + '"' + obrys(3) + '/>';

    // Falujący szczyt (fale zamiast trójkąta)
    s += '<path d="M92 104 Q104 84 120 94 Q136 66 150 84 Q164 66 180 94 Q196 84 208 104 Z" fill="' + KARMAZYN + '"' + obrys(3) + '/>';
    s += '<circle cx="150" cy="96" r="7" fill="' + ZLOTO + '"' + obrys(2) + '/>';

    // Bęben i kopułka nad środkiem
    s += '<rect x="130" y="58" width="40" height="28" fill="' + KREM + '"' + obrys(3) + '/>';
    s += '<path d="M126 58 Q126 22 150 22 Q174 22 174 58 Z" fill="' + GRANAT + '"' + obrys(3) + '/>';
    s += '<rect x="145" y="10" width="10" height="14" fill="' + ZLOTO + '"' + obrys(2) + '/>';
    s += '<line x1="150" y1="10" x2="150" y2="0"' + obrys(2.5) + '/>';
    s += '<rect x="140" y="64" width="6" height="16" fill="' + OKNO + '"' + obrys(1.3) + '/>';
    s += '<rect x="154" y="64" width="6" height="16" fill="' + OKNO + '"' + obrys(1.3) + '/>';

    // Rzeźby na szczycie ryzalitu
    s += rzezba(104, 94);
    s += rzezba(196, 94);

    // Okna środka: dwie kondygnacje, naprzemiennie trójkątne i łukowe naczółki
    s += oknoBarok(108, 124, true);
    s += oknoBarok(178, 124, true);
    s += oknoBarok(108, 170, false);
    s += oknoBarok(178, 170, false);

    // Portal z kolumnami, złotym obramowaniem i balkonem
    s += '<rect x="130" y="176" width="40" height="64" fill="' + KARMAZYN + '"' + obrys(3) + '/>';
    s += '<path d="M136 240 V196 Q150 178 164 196 V240 Z" fill="' + OKNO + '"' + obrys(2.5) + '/>';
    s += '<rect x="124" y="170" width="8" height="70" fill="' + ZLOTO + '"' + obrys(2) + '/>';
    s += '<rect x="168" y="170" width="8" height="70" fill="' + ZLOTO + '"' + obrys(2) + '/>';
    s += '<rect x="120" y="162" width="60" height="8" fill="' + ZLOTO + '"' + obrys(2) + '/>';
    s += '<path d="M126 162 Q150 138 174 162 Z" fill="' + KARMAZYN + '"' + obrys(2.5) + '/>';

    // Okna skrzydeł: rząd po każdej stronie, z naczółkami
    for (i = 0; i < 3; i++) {
      s += oknoBarok(24 + i * 22, 166, i % 2 === 0);
      s += oknoBarok(212 + i * 22, 166, i % 2 === 0);
    }

    // Schody przed wejściem
    s += '<rect x="118" y="234" width="64" height="6" fill="' + PERGAMIN + '"' + obrys(2) + '/>';

    return s + KONIEC;
  }

  window.GRAFIKA.budowle = {
    gotyk: gotyk(),
    renesans: renesans(),
    barok: barok()
  };
})();
