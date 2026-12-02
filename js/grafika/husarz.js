// =====================================================================
// GRAFIKA: husarz (postać do kompletowania) i ikony przedmiotów.
//
// window.GRAFIKA.husarz  - jedno duże SVG (viewBox 0 0 400 600).
//   Postać bazowa jest widoczna zawsze. Każdy przedmiot to osobna grupa
//   <g id="husarz-<id>" class="husarz-element"> - CSS ukrywa ją,
//   a mechanika pokazuje ją po "założeniu" przedmiotu.
// window.GRAFIKA.ikony   - małe SVG (viewBox 0 0 64 64), jedno na przedmiot.
//
// Styl rycin: płaskie kolory, ciemny kontur, bez gradientów.
// =====================================================================
(function () {
  'use strict';

  window.GRAFIKA = window.GRAFIKA || {};

  // Paleta. W tekstach SVG wpisujemy {K} zamiast #8b1e2d itd.
  var KOLORY = {
    A: '#2b2118',   // atrament - kontur
    K: '#8b1e2d',   // karmazyn
    KC: '#5f1220',  // ciemny karmazyn
    Z: '#b8892b',   // stare złoto
    S: '#9aa3a8',   // stal
    SC: '#6f787d',  // ciemna stal
    B: '#6b4a2b',   // brąz
    BJ: '#9a6e3f',  // jasny brąz
    P: '#efe3c2',   // pergamin
    PC: '#d8c493',  // ciemny pergamin
    C: '#e0bf96',   // skóra
    W: '#3b2a1c',   // włosy i wąsy
    G: '#2c4a6b'    // granat
  };

  // Zamienia {K}, {Z}... na prawdziwe kolory.
  function kolory(tekst) {
    return tekst.replace(/\{(\w+)\}/g, function (calosc, nazwa) {
      return KOLORY[nazwa];
    });
  }

  // Jedno pióro skrzydła. Rysujemy je "do góry", potem obracamy o kąt
  // i rozciągamy do potrzebnej długości (dl to długość w pikselach).
  function pioro(x, y, kat, dl, barwa) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + kat + ') scale(1.15 ' + (dl / 100) + ')">' +
      '<path d="M0 0 C-11 -25 -11 -75 0 -100 C11 -75 11 -25 0 0Z" fill="' + barwa + '" vector-effect="non-scaling-stroke"/>' +
      '<path d="M0 -8 L0 -88" stroke-width="1.3" vector-effect="non-scaling-stroke"/>' +
      '</g>';
  }

  // Jedno skrzydło: pięć piór wachlarzem + drewniany łuk. strona = -1 (lewe) lub 1 (prawe).
  function skrzydlo(strona) {
    var x0 = 200 + strona * 18;
    var katy = [6, 17, 28, 39, 50];
    var dlugosci = [170, 170, 158, 142, 120];
    var wynik = '';
    // od najbardziej odchylonego pióra do środkowego, żeby się nakładały
    for (var i = katy.length - 1; i >= 0; i--) {
      wynik += pioro(x0, 212, strona * katy[i], dlugosci[i], i % 2 === 0 ? '{P}' : '{PC}');
    }
    // drewniany łuk skrzydła (kontur, potem brąz)
    var lukX = 200 + strona * 70;
    var luk = 'M' + x0 + ' 230 Q' + lukX + ' 190 ' + (200 + strona * 58) + ' 70';
    wynik += '<path d="' + luk + '" fill="none" stroke="{A}" stroke-width="9"/>' +
             '<path d="' + luk + '" fill="none" stroke="{B}" stroke-width="5"/>';
    return wynik;
  }

  var husarz =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid meet" focusable="false">' +
    '<g stroke="{A}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none">' +

    // ---------- SKRZYDŁA (za plecami, więc rysujemy je pierwsze) ----------
    '<g id="husarz-skrzydla" class="husarz-element">' + skrzydlo(-1) + skrzydlo(1) + '</g>' +

    // ---------- POSTAĆ BAZOWA ----------
    '<g id="husarz-postac">' +
      // cień pod stopami
      '<path d="M110 568 Q200 578 290 568" stroke-width="2"/>' +
      // spodnie (czerwone) pod żupanem
      '<path d="M168 330 L232 330 L232 400 L168 400Z" fill="{KC}"/>' +
      // wysokie buty
      '<path d="M162 396 L199 396 L198 534 L204 552 Q204 563 190 563 L156 563 Q146 561 151 551 L164 536 Z" fill="{B}"/>' +
      '<path d="M238 396 L201 396 L202 534 L196 552 Q196 563 210 563 L244 563 Q254 561 249 551 L236 536 Z" fill="{B}"/>' +
      // mankiety butów
      '<path d="M162 396 L199 396 L199 414 L162 414Z" fill="{BJ}"/>' +
      '<path d="M201 396 L238 396 L238 414 L201 414Z" fill="{BJ}"/>' +
      // szyja
      '<path d="M189 116 L211 116 L212 150 L188 150Z" fill="{C}"/>' +
      // ręce (gruba linia z konturem: najpierw ciemna, potem kolor rękawa)
      '<path d="M152 164 L126 236 L84 298" stroke="{A}" stroke-width="30"/>' +
      '<path d="M152 164 L126 236 L84 298" stroke="{K}" stroke-width="25"/>' +
      '<path d="M248 164 L274 236 L284 306" stroke="{A}" stroke-width="30"/>' +
      '<path d="M248 164 L274 236 L284 306" stroke="{K}" stroke-width="25"/>' +
      // żupan (karmazynowy)
      '<path d="M140 160 Q146 146 172 142 L228 142 Q254 146 260 160 L246 262 L256 352 L144 352 L154 262Z" fill="{K}"/>' +
      // listwa i guziki żupana
      '<path d="M200 150 L200 262" stroke-width="2"/>' +
      '<circle cx="200" cy="172" r="3.5" fill="{Z}"/><circle cx="200" cy="192" r="3.5" fill="{Z}"/>' +
      '<circle cx="200" cy="212" r="3.5" fill="{Z}"/><circle cx="200" cy="232" r="3.5" fill="{Z}"/>' +
      // dolne poły żupana: kilka fałd
      '<path d="M178 282 L174 350 M222 282 L226 350" stroke-width="1.5"/>' +
      // złoty pas
      '<path d="M151 258 L249 258 L251 280 L149 280Z" fill="{Z}"/>' +
      '<path d="M150 269 L250 269" stroke-width="1.5"/>' +
      '<rect x="192" y="256" width="16" height="26" rx="3" fill="{K}"/>' +
      // kołnierz
      '<path d="M176 140 L224 140 L218 154 Q200 164 182 154Z" fill="{KC}"/>' +
      '<path d="M182 154 Q200 164 218 154" stroke="{Z}" stroke-width="3"/>' +
      // dłonie
      '<circle cx="82" cy="304" r="11.5" fill="{C}"/>' +
      '<circle cx="285" cy="316" r="11.5" fill="{C}"/>' +
      // głowa: uszy, twarz
      '<ellipse cx="175" cy="94" rx="5" ry="8" fill="{C}"/><ellipse cx="225" cy="94" rx="5" ry="8" fill="{C}"/>' +
      '<ellipse cx="200" cy="92" rx="25" ry="30" fill="{C}"/>' +
      // włosy (półgolone, z czupryną na czole)
      '<path d="M175 86 Q174 58 200 56 Q226 58 225 86 Q218 72 200 70 Q182 72 175 86Z" fill="{W}"/>' +
      // brwi, oczy, nos
      '<path d="M183 86 L195 84 M205 84 L217 86" stroke-width="2.5"/>' +
      '<circle cx="190" cy="93" r="2.6" fill="{A}"/><circle cx="210" cy="93" r="2.6" fill="{A}"/>' +
      '<path d="M200 96 L197 106 L203 106" stroke-width="1.8"/>' +
      // wąsy
      '<path d="M170 102 Q184 100 200 108 Q216 100 230 102 Q222 120 202 113 L198 113 Q178 120 170 102Z" fill="{W}"/>' +
      // usta i podbródek
      '<path d="M194 120 L206 120" stroke-width="1.8"/>' +
    '</g>' +

    // ---------- KONCERZ (pod pasem po lewej stronie obrazka, długi i prosty) ----------
    '<g id="husarz-koncerz" class="husarz-element">' +
      // pochwa: kontur i brąz
      '<path d="M160 280 L98 570" stroke="{A}" stroke-width="11"/>' +
      '<path d="M160 280 L98 570" stroke="{BJ}" stroke-width="6.5"/>' +
      // złote okucia pochwy
      '<path d="M134 367 L148 370 M116 453 L130 456 M96 546 L109 549" stroke="{Z}" stroke-width="5"/>' +
      '<path d="M97 562 L100 576 L103 562 Z" fill="{Z}"/>' +
      // rękojeść: chwyt, jelec (długa poprzeczka), głowica
      '<path d="M160 278 L166 252" stroke="{A}" stroke-width="10"/>' +
      '<path d="M160 278 L166 252" stroke="{W}" stroke-width="5.5"/>' +
      '<path d="M144 275 L176 282" stroke="{A}" stroke-width="8"/>' +
      '<path d="M144 275 L176 282" stroke="{Z}" stroke-width="4"/>' +
      '<circle cx="167" cy="249" r="5.5" fill="{Z}"/>' +
    '</g>' +

    // ---------- NARAMIENNIKI (na ramionach) ----------
    '<g id="husarz-naramienniki" class="husarz-element">' +
      '<path d="M120 178 Q118 140 152 138 Q184 142 180 178Z" fill="{S}"/>' +
      '<path d="M122 166 Q150 152 178 166" stroke-width="2"/>' +
      '<path d="M121 173 Q150 160 179 173" stroke-width="2"/>' +
      '<path d="M120 178 L180 178" stroke="{A}" stroke-width="2.5"/>' +
      '<path d="M122 182 Q150 190 178 182" stroke="{Z}" stroke-width="4"/>' +
      '<circle cx="152" cy="150" r="3" fill="{Z}"/>' +
      '<path d="M280 178 Q282 140 248 138 Q216 142 220 178Z" fill="{S}"/>' +
      '<path d="M278 166 Q250 152 222 166" stroke-width="2"/>' +
      '<path d="M279 173 Q250 160 221 173" stroke-width="2"/>' +
      '<path d="M280 178 L220 178" stroke="{A}" stroke-width="2.5"/>' +
      '<path d="M278 182 Q250 190 222 182" stroke="{Z}" stroke-width="4"/>' +
      '<circle cx="248" cy="150" r="3" fill="{Z}"/>' +
    '</g>' +

    // ---------- NAPIERŚNIK (na piersi) ----------
    '<g id="husarz-napiersnik" class="husarz-element">' +
      '<path d="M170 154 L188 148 Q200 160 212 148 L230 154 L236 214 Q234 244 224 258 L176 258 Q166 244 164 214Z" fill="{S}"/>' +
      '<path d="M188 148 Q200 160 212 148" stroke="{Z}" stroke-width="4"/>' +
      '<path d="M200 160 L200 258" stroke="{Z}" stroke-width="3.5"/>' +
      '<path d="M166 232 Q200 244 234 232" stroke-width="2"/>' +
      '<circle cx="178" cy="176" r="2.8" fill="{Z}"/><circle cx="222" cy="176" r="2.8" fill="{Z}"/>' +
      '<circle cx="172" cy="206" r="2.8" fill="{Z}"/><circle cx="228" cy="206" r="2.8" fill="{Z}"/>' +
    '</g>' +

    // ---------- KARWASZE (na przedramionach) ----------
    '<g id="husarz-karwasze" class="husarz-element">' +
      '<g transform="translate(104 268) rotate(34)">' +
        '<path d="M-16 -30 L16 -30 L11 30 L-11 30Z" fill="{S}"/>' +
        '<path d="M-16 -26 L16 -26 M-12.5 22 L12.5 22" stroke="{Z}" stroke-width="5"/>' +
        '<circle cx="0" cy="-8" r="2.5" fill="{Z}"/><circle cx="0" cy="8" r="2.5" fill="{Z}"/>' +
      '</g>' +
      '<g transform="translate(279 272) rotate(-8)">' +
        '<path d="M-16 -29 L16 -29 L11 29 L-11 29Z" fill="{S}"/>' +
        '<path d="M-16 -25 L16 -25 M-12.5 21 L12.5 21" stroke="{Z}" stroke-width="5"/>' +
        '<circle cx="0" cy="-8" r="2.5" fill="{Z}"/><circle cx="0" cy="8" r="2.5" fill="{Z}"/>' +
      '</g>' +
    '</g>' +

    // ---------- SZABLA (u boku po prawej stronie obrazka, zakrzywiona) ----------
    '<g id="husarz-szabla" class="husarz-element">' +
      // pochwa (zakrzywiona)
      '<path d="M240 284 Q258 384 296 474" stroke="{A}" stroke-width="12"/>' +
      '<path d="M240 284 Q258 384 296 474" stroke="{B}" stroke-width="7"/>' +
      '<path d="M251 352 L261 350 M268 414 L278 410" stroke="{Z}" stroke-width="5"/>' +
      '<path d="M290 470 L300 484 L304 468Z" fill="{Z}"/>' +
      // rękojeść: chwyt, jelec, głowica
      '<path d="M240 284 L230 258" stroke="{A}" stroke-width="10"/>' +
      '<path d="M240 284 L230 258" stroke="{W}" stroke-width="5.5"/>' +
      '<path d="M226 290 L252 274" stroke="{A}" stroke-width="8"/>' +
      '<path d="M226 290 L252 274" stroke="{Z}" stroke-width="4"/>' +
      '<circle cx="228" cy="254" r="5.5" fill="{Z}"/>' +
    '</g>' +

    // ---------- PISTOLETY (za pasem, w olstrach) ----------
    '<g id="husarz-pistolety" class="husarz-element">' +
      // olstra z kolbą po lewej
      '<path d="M183 270 L199 270 L197 308 L185 308Z" fill="{W}"/>' +
      '<path d="M185 254 L197 254 L196 272 L186 272Z" fill="{BJ}"/>' +
      '<path d="M184 254 L198 254 L198 249 L184 249Z" fill="{Z}"/>' +
      // olstra z kolbą po prawej
      '<path d="M217 270 L201 270 L203 308 L215 308Z" fill="{W}"/>' +
      '<path d="M215 254 L203 254 L204 272 L214 272Z" fill="{BJ}"/>' +
      '<path d="M216 254 L202 254 L202 249 L216 249Z" fill="{Z}"/>' +
    '</g>' +

    // ---------- SZYSZAK (na głowie) ----------
    '<g id="husarz-szyszak" class="husarz-element">' +
      // nakarczek: płytki osłaniające kark i policzki (po bokach, nie zasłaniają twarzy)
      '<path d="M171 82 L162 122 L180 128 L178 88Z" fill="{SC}"/>' +
      '<path d="M229 82 L238 122 L220 128 L222 88Z" fill="{SC}"/>' +
      // kopuła
      '<path d="M170 76 Q166 46 200 42 Q234 46 230 76Z" fill="{S}"/>' +
      '<path d="M200 43 L200 72" stroke-width="2"/>' +
      // złoty otok
      '<path d="M168 70 Q200 77 232 70 L232 80 Q200 87 168 80Z" fill="{Z}"/>' +
      // nosal (pionowa sztaba nad nosem)
      '<path d="M196.5 82 L203.5 82 L203.5 108 L200 112 L196.5 108Z" fill="{S}"/>' +
      // kolec na szczycie
      '<path d="M196 44 L200 28 L204 44Z" fill="{Z}"/>' +
    '</g>' +

    // ---------- KOPIA (długa, w dłoni po lewej stronie obrazka, z proporcem) ----------
    '<g id="husarz-kopia" class="husarz-element">' +
      // drzewce
      '<path d="M76 30 L76 586" stroke="{A}" stroke-width="10"/>' +
      '<path d="M76 30 L76 586" stroke="{BJ}" stroke-width="5.5"/>' +
      // grot
      '<path d="M76 6 L68 32 L84 32Z" fill="{S}"/>' +
      '<rect x="71" y="32" width="10" height="7" rx="1.5" fill="{Z}"/>' +
      // proporzec z rozcięciem
      '<path d="M71 44 L14 50 L30 64 L14 78 L71 84Z" fill="{K}"/>' +
      '<path d="M71 64 L32 64" stroke="{Z}" stroke-width="4"/>' +
      // krąg osłaniający dłoń
      '<ellipse cx="76" cy="286" rx="11" ry="4.5" fill="{Z}"/>' +
      // dłoń zaciśnięta na drzewcu
      '<circle cx="78" cy="304" r="12" fill="{C}"/>' +
      '<path d="M69 298 L87 298 M69 304 L87 304 M70 310 L86 310" stroke-width="1.5"/>' +
    '</g>' +

    // ================== ZMYŁKI ==================

    // ---------- TARCZA RYCERSKA (na ramieniu po prawej stronie obrazka) ----------
    '<g id="husarz-tarcza" class="husarz-element">' +
      '<path d="M262 262 L348 262 L348 330 Q348 392 305 422 Q262 392 262 330Z" fill="{G}"/>' +
      '<path d="M305 264 L305 418 M264 322 L346 322" stroke="{Z}" stroke-width="9"/>' +
      '<path d="M262 262 L348 262 L348 330 Q348 392 305 422 Q262 392 262 330Z" stroke-width="3"/>' +
    '</g>' +

    // ---------- HALABARDA (drzewce z toporem i szpikulcem, po prawej) ----------
    '<g id="husarz-halabarda" class="husarz-element">' +
      '<path d="M370 60 L370 588" stroke="{A}" stroke-width="10"/>' +
      '<path d="M370 60 L370 588" stroke="{BJ}" stroke-width="5.5"/>' +
      // szpikulec na szczycie
      '<path d="M370 14 L364 64 L376 64Z" fill="{S}"/>' +
      // ostrze topora
      '<path d="M370 60 Q326 56 330 100 Q334 126 370 116Z" fill="{S}"/>' +
      // hak z tyłu
      '<path d="M370 72 L394 82 L370 94Z" fill="{S}"/>' +
      '<rect x="364" y="116" width="12" height="7" rx="1.5" fill="{Z}"/>' +
    '</g>' +

    // ---------- KUSZA (trzymana w poprzek, pod kątem) ----------
    '<g id="husarz-kusza" class="husarz-element">' +
      '<g transform="translate(222 428) rotate(-16)">' +
        // łuk
        '<path d="M52 -50 Q86 0 52 50" stroke="{A}" stroke-width="11"/>' +
        '<path d="M52 -50 Q86 0 52 50" stroke="{BJ}" stroke-width="6"/>' +
        // cięciwa
        '<path d="M52 -50 L52 50" stroke-width="2"/>' +
        // łoże
        '<path d="M-70 -5 L-56 -9 L62 -6 L62 6 L-56 10 L-70 5Z" fill="{B}"/>' +
        // bełt
        '<path d="M-48 0 L66 0" stroke-width="2"/>' +
        '<path d="M66 -4 L80 0 L66 4Z" fill="{S}"/>' +
        '<path d="M-22 6 L-16 20 L-8 7" fill="{B}"/>' +
      '</g>' +
    '</g>' +

    // ---------- HEŁM GARNCZKOWY (zamknięty "garnek" ze szparą na oczy; na wierzchu) ----------
    '<g id="husarz-helm-garnczkowy" class="husarz-element">' +
      '<rect x="166" y="50" width="68" height="76" rx="9" fill="{SC}"/>' +
      '<path d="M166 62 L234 62" stroke-width="2"/>' +
      '<path d="M166 114 L234 114" stroke-width="2"/>' +
      '<rect x="172" y="82" width="56" height="8" fill="{A}"/>' +
      '<path d="M200 90 L200 114" stroke-width="2.5"/>' +
      '<circle cx="216" cy="100" r="2" fill="{A}"/><circle cx="216" cy="107" r="2" fill="{A}"/>' +
      '<circle cx="184" cy="100" r="2" fill="{A}"/><circle cx="184" cy="107" r="2" fill="{A}"/>' +
    '</g>' +

    '</g></svg>';

  window.GRAFIKA.husarz = kolory(husarz);

  // ---------------------------------------------------------------
  // IKONY (64 x 64) - po jednej na przedmiot
  // ---------------------------------------------------------------
  function ikona(wnetrze) {
    return kolory(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" focusable="false">' +
      '<g stroke="{A}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none">' +
      wnetrze + '</g></svg>'
    );
  }

  window.GRAFIKA.ikony = {

    // Kopia: długi drzewiec z grotem i proporcem, pod kątem
    'kopia': ikona(
      '<g transform="rotate(32 32 32)">' +
        '<path d="M32 61 V20" stroke="{A}" stroke-width="6"/><path d="M32 61 V20" stroke="{BJ}" stroke-width="2.6"/>' +
        '<path d="M32 2 L27 18 L37 18Z" fill="{S}"/>' +
        '<rect x="28.5" y="18" width="7" height="4" fill="{Z}"/>' +
        '<path d="M35 25 L59 26 L52 32 L59 38 L35 39Z" fill="{K}"/>' +
      '</g>'
    ),

    // Szabla: szerokie, zakrzywione ostrze
    'szabla': ikona(
      '<path d="M18 46 C40 46 53 30 54 7" stroke="{A}" stroke-width="9"/>' +
      '<path d="M18 46 C40 46 53 30 54 7" stroke="{S}" stroke-width="5"/>' +
      '<path d="M17 47 L9 57" stroke="{A}" stroke-width="7"/><path d="M17 47 L9 57" stroke="{B}" stroke-width="3.5"/>' +
      '<path d="M11 41 L23 53" stroke="{A}" stroke-width="6"/><path d="M11 41 L23 53" stroke="{Z}" stroke-width="3"/>' +
      '<circle cx="8" cy="58" r="3.2" fill="{Z}"/>'
    ),

    // Koncerz: bardzo długi, prosty i wąski
    'koncerz': ikona(
      '<path d="M16 48 L59 5" stroke="{A}" stroke-width="6"/>' +
      '<path d="M16 48 L59 5" stroke="{S}" stroke-width="2.4"/>' +
      '<path d="M16 48 L7 57" stroke="{A}" stroke-width="6"/><path d="M16 48 L7 57" stroke="{B}" stroke-width="2.6"/>' +
      '<path d="M9 41 L23 55" stroke="{A}" stroke-width="6"/><path d="M9 41 L23 55" stroke="{Z}" stroke-width="3"/>' +
      '<circle cx="5.5" cy="58.5" r="3" fill="{Z}"/>'
    ),

    // Pistolety: skałkowy pistolet z lufą, zamkiem i kolbą
    'pistolety': ikona(
      '<path d="M26 27 L52 27 L58 31 L61 54 L50 56 L46 41 L38 35 L26 32Z" fill="{BJ}"/>' +
      '<rect x="4" y="19" width="42" height="8" rx="2" fill="{S}"/>' +
      '<path d="M7 22 L40 22" stroke-width="1"/>' +
      '<path d="M45 27 L48 15 L54 18 L52 27Z" fill="{S}"/>' +
      '<path d="M38 35 Q38 45 47 43" stroke="{Z}" stroke-width="3"/>' +
      '<path d="M50 56 L61 54 L61 59 L50 61Z" fill="{Z}"/>'
    ),

    // Szyszak: półkolista kopuła, nosal, nakarczek, kolec
    'szyszak': ikona(
      '<path d="M50 38 L58 38 L57 54 L44 52 L46 40Z" fill="{SC}"/>' +
      '<path d="M9 40 Q8 12 34 11 Q56 12 56 40Z" fill="{S}"/>' +
      '<path d="M34 12 Q22 20 20 38" stroke-width="1.5"/>' +
      '<path d="M7 38 L58 38 L58 44 L7 44Z" fill="{Z}"/>' +
      '<path d="M8 44 L14 44 L14 58 L11 60 L8 58Z" fill="{S}"/>' +
      '<path d="M32 12 L36 3 L40 12Z" fill="{Z}"/>'
    ),

    // Napierśnik: wypukła płyta na tułów z grzbietem
    'napiersnik': ikona(
      '<path d="M16 9 L26 7 Q32 17 38 7 L48 9 Q52 22 49 34 Q47 48 41 58 L23 58 Q17 48 15 34 Q12 22 16 9Z" fill="{S}"/>' +
      '<path d="M26 7 Q32 17 38 7" stroke="{Z}" stroke-width="3.5"/>' +
      '<path d="M32 17 L32 58" stroke="{Z}" stroke-width="3"/>' +
      '<path d="M16 38 Q32 46 48 38" stroke-width="1.5"/>' +
      '<circle cx="21" cy="20" r="2" fill="{Z}"/><circle cx="43" cy="20" r="2" fill="{Z}"/>'
    ),

    // Karwasze: dwie zwężające się osłony przedramion
    'karwasze': ikona(
      '<g transform="translate(18 36) rotate(32) scale(0.88)">' +
        '<path d="M-12 -24 L12 -24 L7 24 L-7 24Z" fill="{S}"/>' +
        '<path d="M-12 -20 L12 -20 M-7.5 20 L7.5 20" stroke="{Z}" stroke-width="4"/>' +
        '<path d="M0 -17 L0 17" stroke-width="1.3"/>' +
        '<circle cx="-5" cy="-9" r="1.8" fill="{Z}"/><circle cx="5" cy="-9" r="1.8" fill="{Z}"/>' +
      '</g>' +
      '<g transform="translate(41 33) rotate(32) scale(0.88)">' +
        '<path d="M-12 -24 L12 -24 L7 24 L-7 24Z" fill="{S}"/>' +
        '<path d="M-12 -20 L12 -20 M-7.5 20 L7.5 20" stroke="{Z}" stroke-width="4"/>' +
        '<path d="M0 -17 L0 17" stroke-width="1.3"/>' +
        '<circle cx="-5" cy="-9" r="1.8" fill="{Z}"/><circle cx="5" cy="-9" r="1.8" fill="{Z}"/>' +
      '</g>'
    ),

    // Naramienniki: dwie kopuły z blaszek
    'naramienniki': ikona(
      '<path d="M3 44 Q2 16 17 14 Q31 16 31 44Z" fill="{S}"/>' +
      '<path d="M4 33 Q17 24 30 33 M3 39 Q17 30 31 39" stroke-width="1.5"/>' +
      '<path d="M3 47 L31 47" stroke="{Z}" stroke-width="4"/>' +
      '<circle cx="17" cy="21" r="2" fill="{Z}"/>' +
      '<path d="M33 44 Q32 16 47 14 Q61 16 61 44Z" fill="{S}"/>' +
      '<path d="M34 33 Q47 24 60 33 M33 39 Q47 30 61 39" stroke-width="1.5"/>' +
      '<path d="M33 47 L61 47" stroke="{Z}" stroke-width="4"/>' +
      '<circle cx="47" cy="21" r="2" fill="{Z}"/>'
    ),

    // Skrzydła: łuk z wachlarzem piór
    'skrzydla': ikona(
      '<g transform="translate(18 59) scale(0.5)">' +
        '<g transform="rotate(80) scale(1.5 0.62)"><path d="M0 0 C-11 -25 -11 -75 0 -100 C11 -75 11 -25 0 0Z" fill="{PC}" vector-effect="non-scaling-stroke"/></g>' +
        '<g transform="rotate(62) scale(1.5 0.8)"><path d="M0 0 C-11 -25 -11 -75 0 -100 C11 -75 11 -25 0 0Z" fill="{P}" vector-effect="non-scaling-stroke"/></g>' +
        '<g transform="rotate(44) scale(1.5 0.94)"><path d="M0 0 C-11 -25 -11 -75 0 -100 C11 -75 11 -25 0 0Z" fill="{PC}" vector-effect="non-scaling-stroke"/></g>' +
        '<g transform="rotate(26) scale(1.5 1.04)"><path d="M0 0 C-11 -25 -11 -75 0 -100 C11 -75 11 -25 0 0Z" fill="{P}" vector-effect="non-scaling-stroke"/></g>' +
        '<g transform="rotate(8) scale(1.5 1.08)"><path d="M0 0 C-11 -25 -11 -75 0 -100 C11 -75 11 -25 0 0Z" fill="{PC}" vector-effect="non-scaling-stroke"/></g>' +
        '<g transform="rotate(-8) scale(1.5 1.06)"><path d="M0 0 C-11 -25 -11 -75 0 -100 C11 -75 11 -25 0 0Z" fill="{P}" vector-effect="non-scaling-stroke"/></g>' +
      '</g>' +
      '<path d="M16 58 Q4 34 10 6" stroke="{A}" stroke-width="7"/><path d="M16 58 Q4 34 10 6" stroke="{B}" stroke-width="3.2"/>'
    ),

    // Hełm garnczkowy: zamknięty garnek ze szparą na oczy
    'helm-garnczkowy': ikona(
      '<rect x="13" y="8" width="38" height="50" rx="7" fill="{SC}"/>' +
      '<path d="M13 17 L51 17 M13 50 L51 50" stroke-width="1.5"/>' +
      '<rect x="16" y="26" width="32" height="6" fill="{A}"/>' +
      '<path d="M32 32 L32 50" stroke-width="2.5"/>' +
      '<circle cx="42" cy="38" r="1.7" fill="{A}"/><circle cx="42" cy="44" r="1.7" fill="{A}"/>' +
      '<circle cx="22" cy="38" r="1.7" fill="{A}"/><circle cx="22" cy="44" r="1.7" fill="{A}"/>'
    ),

    // Kusza: łoże, łuk, cięciwa i bełt
    'kusza': ikona(
      '<path d="M46 8 Q64 32 46 56" stroke="{A}" stroke-width="8"/><path d="M46 8 Q64 32 46 56" stroke="{BJ}" stroke-width="4"/>' +
      '<path d="M46 8 L46 56" stroke-width="1.5"/>' +
      '<path d="M3 29 L8 27 L50 28 L50 36 L8 37 L3 35Z" fill="{B}"/>' +
      '<path d="M10 32 L56 32" stroke-width="1.8"/>' +
      '<path d="M56 29 L62 32 L56 35Z" fill="{S}"/>' +
      '<path d="M22 37 L25 47 L30 37" fill="{B}"/>'
    ),

    // Tarcza rycerska: tarcza trójkątna z krzyżem
    'tarcza': ikona(
      '<path d="M9 8 L55 8 L55 32 Q55 50 32 60 Q9 50 9 32Z" fill="{G}"/>' +
      '<path d="M32 9 L32 59 M10 26 L54 26" stroke="{Z}" stroke-width="6"/>' +
      '<path d="M9 8 L55 8 L55 32 Q55 50 32 60 Q9 50 9 32Z" stroke-width="2.5"/>'
    ),

    // Halabarda: drzewce z toporem, hakiem i szpikulcem
    'halabarda': ikona(
      '<g transform="rotate(24 32 32)">' +
        '<path d="M32 62 V12" stroke="{A}" stroke-width="6"/><path d="M32 62 V12" stroke="{BJ}" stroke-width="2.6"/>' +
        '<path d="M32 2 L28 15 L36 15Z" fill="{S}"/>' +
        '<path d="M32 14 Q55 10 53 26 Q51 36 32 33Z" fill="{S}"/>' +
        '<path d="M32 19 L21 23 L32 27Z" fill="{S}"/>' +
        '<rect x="28.5" y="33" width="7" height="4" fill="{Z}"/>' +
      '</g>'
    )
  };
})();
