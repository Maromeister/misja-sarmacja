// =====================================================================
// SILNIK GRY — ekrany, stan gry, hasło i nawigacja.
// Tu NIE MA żadnych faktów historycznych. Wszystkie teksty bram
// silnik bierze z pliku js/tresc/bramy.js (window.GRA i window.BRAMY).
//
// Jak to działa w skrócie:
// 1. Stan gry trzymamy w zmiennej "stan" i zapisujemy w sessionStorage,
//    więc odświeżenie strony (F5) nie kasuje postępu. Zapis znika po
//    zamknięciu karty albo po kliknięciu „Zacznij od nowa".
// 2. Każdy ekran to jedna funkcja, która czyści stronę i buduje ją od nowa
//    (ekranStart, ekranKorytarz, ekranBramy, ekranNagrody, ekranHasla,
//    ekranKoncowy).
// 3. Zadanie w bramie buduje "mechanika" z window.MECHANIKI[brama.typ].
//    Silnik daje jej obiekt "api" z funkcjami zalicz() i komunikat().
// =====================================================================
(function () {
  'use strict';

  var GRA = window.GRA || { tytul: 'Misja: Sarmacja', haslo: '', wstep: '', zakonczenie: '' };
  var BRAMY = Array.isArray(window.BRAMY) ? window.BRAMY : [];
  var LICZBA_BRAM = 6;
  var NUMERY_RZYMSKIE = ['I', 'II', 'III', 'IV', 'V', 'VI'];

  // Po ilu błędnych próbach w bramie pokazujemy przycisk „Pomiń bramę".
  var BLEDY_DO_POMINIECIA = 3;

  // Tryb nauczyciela: adres strony kończy się na ?nauczyciel
  // (np. .../index.html?nauczyciel). Wtedy „Pomiń bramę" jest zawsze
  // widoczne, także w bramie VI — przydaje się do pokazu na rzutniku.
  var TRYB_NAUCZYCIELA = /[?&]nauczyciel\b/.test(window.location.search);

  // Klucz zapisu postępu w sessionStorage.
  var KLUCZ_ZAPISU = 'misja-sarmacja-stan';

  // Miejsce na stronie, w którym rysujemy ekrany.
  var scena = document.getElementById('gra');

  // ---------------------------------------------------------------
  // STAN GRY
  // ukonczone[id] = true  -> brama przejdziona
  // pominiete[id] = true  -> brama pominięta przyciskiem „Pomiń bramę"
  // hasloOtwarte          -> czy gracz wpisał już dobre hasło
  // aktywnaBrama          -> numer bramy, która jest teraz otwarta
  // ---------------------------------------------------------------
  var stan;

  function nowyStan() {
    stan = {
      ukonczone: {},
      pominiete: {},
      hasloOtwarte: false,
      aktywnaBrama: null
    };
    usunZapis();
  }

  // ---------------------------------------------------------------
  // ZAPIS POSTĘPU (sessionStorage)
  // Jeśli przeglądarka nie pozwala na zapis (np. tryb prywatny w starym
  // Safari), gra działa dalej, tylko bez zapisu.
  // ---------------------------------------------------------------
  function zapisz() {
    try {
      window.sessionStorage.setItem(KLUCZ_ZAPISU, JSON.stringify({
        ukonczone: stan.ukonczone,
        pominiete: stan.pominiete,
        hasloOtwarte: stan.hasloOtwarte
      }));
    } catch (e) { /* brak zapisu — trudno, gramy dalej */ }
  }

  function usunZapis() {
    try { window.sessionStorage.removeItem(KLUCZ_ZAPISU); } catch (e) { /* jw. */ }
  }

  // Wczytuje zapisany postęp. Zwraca true, jeśli coś było zapisane.
  function wczytajZapis() {
    try {
      var tekst = window.sessionStorage.getItem(KLUCZ_ZAPISU);
      if (!tekst) { return false; }
      var dane = JSON.parse(tekst);
      stan = {
        ukonczone: dane.ukonczone || {},
        pominiete: dane.pominiete || {},
        hasloOtwarte: !!dane.hasloOtwarte,
        aktywnaBrama: null
      };
      return Object.keys(stan.ukonczone).length > 0 || Object.keys(stan.pominiete).length > 0;
    } catch (e) {
      return false;
    }
  }

  function liczbaPominietych() {
    return Object.keys(stan.pominiete).length;
  }

  // ---------------------------------------------------------------
  // POMOCNICZE FUNKCJE
  // ---------------------------------------------------------------

  // Tworzy element HTML, np. utworz('p', 'opis', 'Jakiś tekst').
  // Tekst wstawiamy przez textContent, więc nic w nim nie zamieni się w kod.
  function utworz(tag, klasa, tekst) {
    var el = document.createElement(tag);
    if (klasa) { el.className = klasa; }
    if (tekst !== undefined && tekst !== null) { el.textContent = tekst; }
    return el;
  }

  // Tworzy przycisk z napisem i funkcją po kliknięciu.
  function przycisk(napis, klasa, poKliknieciu) {
    var b = utworz('button', 'przycisk ' + (klasa || ''), napis);
    b.type = 'button';
    b.addEventListener('click', poKliknieciu);
    return b;
  }

  // Czyści stronę i wstawia nowy ekran. Potem ustawia fokus na nagłówku,
  // żeby czytnik ekranu i klawiatura „wiedziały", że ekran się zmienił.
  function pokazEkran(ekran) {
    scena.innerHTML = '';
    scena.appendChild(ekran);
    window.scrollTo(0, 0);
    var naglowek = ekran.querySelector('h1, h2');
    if (naglowek) {
      naglowek.setAttribute('tabindex', '-1');
      naglowek.focus();
    }
  }

  // Szuka bramy o danym numerze.
  function znajdzBrame(id) {
    for (var i = 0; i < BRAMY.length; i++) {
      if (BRAMY[i].id === id) { return BRAMY[i]; }
    }
    return null;
  }

  // Bramy 1–5 to te, które dają sylaby. Brama 6 to finał.
  function bramyZSylabami() {
    return BRAMY.filter(function (b) { return b.id !== LICZBA_BRAM; });
  }

  function czyZamknieta(brama) {
    return !stan.ukonczone[brama.id] && !stan.pominiete[brama.id];
  }

  // Czy bramy 1–5 są już ukończone lub pominięte?
  function czyFinalOtwarty() {
    var bramy = bramyZSylabami();
    if (bramy.length === 0) { return false; }
    return bramy.every(function (b) { return !czyZamknieta(b); });
  }

  // Ujednolica tekst hasła: małe litery, bez spacji, myślników i kropek.
  // Dzięki temu „Or-na-men-ty-ka" i „ORNAMENTYKA" to to samo hasło.
  function normalizuj(tekst) {
    return String(tekst || '').toLowerCase().replace(/[\s\-–—.]/g, '');
  }

  // Pasek komunikatu: jeden <div>, który mówi graczowi „dobrze" lub „źle".
  // Oprócz koloru pokazuje też znak ✓ / ✗, bo nie każdy dobrze widzi kolory.
  function utworzPasekKomunikatu() {
    var pasek = utworz('div', 'komunikat');
    pasek.setAttribute('role', 'status');
    pasek.setAttribute('aria-live', 'polite');
    pasek.hidden = true;
    return pasek;
  }

  function ustawKomunikat(pasek, tekst, rodzaj) {
    var znaki = { dobrze: '✓ ', zle: '✗ ', info: '' };
    if (!rodzaj || !(rodzaj in znaki)) { rodzaj = 'info'; }
    pasek.className = 'komunikat komunikat--' + rodzaj;
    pasek.textContent = znaki[rodzaj] + tekst;
    pasek.hidden = !tekst;
  }

  // Ozdobny przerywnik między tytułem a tekstem.
  function ozdobnik() {
    var el = utworz('div', 'ozdobnik', '❦');
    el.setAttribute('aria-hidden', 'true');
    return el;
  }

  // ---------------------------------------------------------------
  // PASEK SYLAB — pokazuje zebrane sylaby w kolejności numerów bram.
  // Uwaga: to NIE jest kolejność hasła. Gracz sam musi je ułożyć.
  // ---------------------------------------------------------------
  function pasekSylab() {
    var pasek = utworz('section', 'sylaby');
    pasek.setAttribute('aria-label', 'Zebrane sylaby');
    pasek.appendChild(utworz('p', 'sylaby-tytul', 'Zebrane sylaby:'));
    var lista = utworz('ol', 'sylaby-lista');
    bramyZSylabami().forEach(function (brama) {
      var pole = utworz('li', 'sylaba');
      var numer = utworz('span', 'sylaba-numer', 'Brama ' + NUMERY_RZYMSKIE[brama.id - 1]);
      var tekst;
      if (czyZamknieta(brama)) {
        pole.className += ' sylaba--brak';
        tekst = utworz('span', 'sylaba-tekst', '?');
        tekst.setAttribute('aria-label', 'jeszcze nie zdobyta');
      } else {
        tekst = utworz('span', 'sylaba-tekst', String(brama.sylaba || '').toUpperCase());
      }
      pole.appendChild(numer);
      pole.appendChild(tekst);
      lista.appendChild(pole);
    });
    pasek.appendChild(lista);
    return pasek;
  }

  // ---------------------------------------------------------------
  // EKRAN 1: START
  // ---------------------------------------------------------------
  function ekranStart(jestZapis) {
    stan.aktywnaBrama = null;
    var ekran = utworz('section', 'ekran ekran--start');
    ekran.appendChild(utworz('p', 'naglowek-maly', 'Gra edukacyjna'));
    ekran.appendChild(utworz('h1', 'tytul-gry', GRA.tytul));
    ekran.appendChild(ozdobnik());
    ekran.appendChild(utworz('p', 'wstep', GRA.wstep));
    var akcje = utworz('div', 'akcje akcje--srodek');
    if (jestZapis) {
      // Gracz odświeżył stronę w trakcie gry: może kontynuować albo zacząć od nowa.
      akcje.appendChild(przycisk('Kontynuuj misję', 'przycisk--glowny', ekranKorytarz));
      akcje.appendChild(przycisk('Zacznij od nowa', '', function () {
        nowyStan();
        ekranStart(false);
      }));
    } else {
      akcje.appendChild(przycisk('Rozpocznij misję', 'przycisk--glowny', ekranKorytarz));
    }
    ekran.appendChild(akcje);
    pokazEkran(ekran);
  }

  // ---------------------------------------------------------------
  // EKRAN 2: KORYTARZ Z SZEŚCIOMA BRAMAMI
  // ---------------------------------------------------------------
  function ekranKorytarz() {
    stan.aktywnaBrama = null;
    var ekran = utworz('section', 'ekran ekran--korytarz');
    ekran.appendChild(utworz('h1', null, 'Korytarz Bram Wiedzy'));
    ekran.appendChild(utworz('p', 'opis',
      'Bramy od I do V możesz otwierać w dowolnej kolejności. Szósta otworzy się, gdy przejdziesz pięć pierwszych.'));
    ekran.appendChild(pasekSylab());

    var komunikat = utworzPasekKomunikatu();
    var lista = utworz('ul', 'korytarz');
    lista.setAttribute('aria-label', 'Bramy');

    BRAMY.forEach(function (brama) {
      var element = utworz('li', 'korytarz-miejsce');
      element.appendChild(przyciskBramy(brama, komunikat));
      lista.appendChild(element);
    });

    ekran.appendChild(lista);
    ekran.appendChild(komunikat);

    if (czyFinalOtwarty()) {
      ustawKomunikat(komunikat, 'Masz już wszystkie sylaby. Ułóż z nich hasło i otwórz bramę VI.', 'info');
    }
    pokazEkran(ekran);
  }

  // Jeden duży przycisk bramy w kształcie łuku.
  function przyciskBramy(brama, komunikat) {
    var jestFinal = brama.id === LICZBA_BRAM;
    var b = utworz('button', 'brama');
    b.type = 'button';

    // Stan bramy: tekst + klasa (klasa zmienia wygląd, tekst mówi to samo słowami).
    var stanTekst;
    var pokazSylabe = false;
    if (stan.ukonczone[brama.id]) {
      b.className += ' brama--ukonczona';
      stanTekst = '✓ Ukończona';
      pokazSylabe = !jestFinal;
    } else if (stan.pominiete[brama.id]) {
      b.className += ' brama--pominieta';
      stanTekst = '↷ Pominięta';
      pokazSylabe = !jestFinal;
    } else if (jestFinal && !czyFinalOtwarty()) {
      b.className += ' brama--zablokowana';
      b.setAttribute('aria-disabled', 'true');
      stanTekst = 'Zablokowana';
    } else if (jestFinal && !stan.hasloOtwarte) {
      stanTekst = 'Podaj hasło';
    } else {
      stanTekst = 'Zamknięta';
    }
    if (jestFinal) { b.className += ' brama--final'; }

    // Rysunek łuku bramy (prosty ornament SVG, tylko ozdoba).
    var ozdoba = utworz('span', 'brama-ozdoba');
    ozdoba.setAttribute('aria-hidden', 'true');
    ozdoba.innerHTML = SVG_ZWORNIK;
    b.appendChild(ozdoba);

    b.appendChild(utworz('span', 'brama-numer', NUMERY_RZYMSKIE[brama.id - 1] || String(brama.id)));
    b.appendChild(utworz('span', 'brama-tytul', brama.tytul || 'Brama ' + brama.id));
    if (pokazSylabe) {
      b.appendChild(utworz('span', 'brama-sylaba', String(brama.sylaba || '').toUpperCase()));
    }
    b.appendChild(utworz('span', 'brama-stan', stanTekst));

    b.addEventListener('click', function () {
      if (!jestFinal) {
        ekranBramy(brama);
      } else if (!czyFinalOtwarty()) {
        ustawKomunikat(komunikat, 'Brama VI jest zablokowana. Najpierw przejdź bramy od I do V.', 'zle');
      } else if (stan.hasloOtwarte) {
        ekranBramy(brama);
      } else {
        ekranHasla();
      }
    });
    return b;
  }

  // Ozdoba nad numerem bramy: zwornik łuku i dwie gałązki.
  var SVG_ZWORNIK =
    '<svg viewBox="0 0 120 40" focusable="false">' +
    '<path d="M50 4 H70 L66 30 H54 Z" fill="var(--zloto-jasne)" stroke="var(--atrament)" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M46 22 C34 22 24 14 10 18 M74 22 C86 22 96 14 110 18" fill="none" stroke="var(--atrament)" stroke-width="2.5" stroke-linecap="round"/>' +
    '<circle cx="22" cy="15" r="3.5" fill="var(--karmazyn)" stroke="var(--atrament)" stroke-width="1.5"/>' +
    '<circle cx="98" cy="15" r="3.5" fill="var(--karmazyn)" stroke="var(--atrament)" stroke-width="1.5"/>' +
    '</svg>';

  // ---------------------------------------------------------------
  // EKRAN 3: BRAMA (zadanie)
  // ---------------------------------------------------------------
  function ekranBramy(brama) {
    stan.aktywnaBrama = brama.id;
    var jestFinal = brama.id === LICZBA_BRAM;

    var ekran = utworz('section', 'ekran ekran--brama');
    ekran.appendChild(utworz('p', 'naglowek-maly', 'Brama ' + (NUMERY_RZYMSKIE[brama.id - 1] || brama.id)));
    ekran.appendChild(utworz('h1', null, brama.tytul));
    if (!jestFinal) { ekran.appendChild(pasekSylab()); }
    if (brama.wstep) { ekran.appendChild(utworz('p', 'wstep', brama.wstep)); }
    ekran.appendChild(utworz('p', 'polecenie', brama.polecenie));

    var komunikat = utworzPasekKomunikatu();
    ekran.appendChild(komunikat);

    var kontener = utworz('div', 'zadanie');
    ekran.appendChild(kontener);

    // Ramka z podpowiedzią — ukryta, dopóki gracz nie kliknie „Podpowiedź".
    var ramkaPodpowiedzi = utworz('div', 'podpowiedz');
    ramkaPodpowiedzi.id = 'podpowiedz-' + brama.id;
    ramkaPodpowiedzi.hidden = true;
    ramkaPodpowiedzi.appendChild(utworz('strong', null, 'Podpowiedź: '));
    ramkaPodpowiedzi.appendChild(document.createTextNode(brama.podpowiedz || 'Brak podpowiedzi.'));

    var przyciskPodpowiedzi = przycisk('Podpowiedź', '', function () {
      ramkaPodpowiedzi.hidden = !ramkaPodpowiedzi.hidden;
      przyciskPodpowiedzi.setAttribute('aria-expanded', String(!ramkaPodpowiedzi.hidden));
      przyciskPodpowiedzi.textContent = ramkaPodpowiedzi.hidden ? 'Podpowiedź' : 'Ukryj podpowiedź';
    });
    przyciskPodpowiedzi.setAttribute('aria-expanded', 'false');
    przyciskPodpowiedzi.setAttribute('aria-controls', ramkaPodpowiedzi.id);

    var akcje = utworz('div', 'akcje');
    akcje.appendChild(przyciskPodpowiedzi);
    akcje.appendChild(przycisk('Wróć do korytarza', '', ekranKorytarz));

    // „Pomiń bramę": w trybie nauczyciela zawsze; uczniowi dopiero po
    // BLEDY_DO_POMINIECIA błędnych próbach, a w bramie VI (finał) nigdy.
    var przyciskPomin = przycisk('Pomiń bramę', 'przycisk--cichy', function () { pominBrame(brama); });
    przyciskPomin.hidden = !TRYB_NAUCZYCIELA;
    akcje.appendChild(przyciskPomin);
    var liczbaBledow = 0;

    ekran.appendChild(ramkaPodpowiedzi);
    ekran.appendChild(akcje);

    pokazEkran(ekran);

    // Po rozwiązaniu: gracz czyta wyjaśnienia w spokoju, a sylabę odbiera
    // dopiero przyciskiem. Mechanika może pominąć ten krok, wołając
    // api.zalicz({ odrazu: true }) — tak robi dialog, który ma własny
    // przycisk „Zakończ rozmowę".
    function przejdzDalej() {
      if (jestFinal) {
        ekranKoncowy();
      } else {
        ekranNagrody(brama, false);
      }
    }

    function pokazOdbior() {
      przyciskPomin.hidden = true;
      var ramka = utworz('div', 'akcje akcje--srodek odbior');
      var napis = jestFinal ? 'Zakończ misję' : 'Odbierz sylabę';
      var b = przycisk(napis, 'przycisk--glowny', function () {
        if (stan.aktywnaBrama !== brama.id) { return; }
        przejdzDalej();
      });
      ramka.appendChild(b);
      kontener.appendChild(ramka);
      // Nie przewijamy ekranu na siłę — gracz ma przeczytać wyjaśnienia.
      b.focus({ preventScroll: true });
    }

    // API dla mechaniki. "zaliczona" pilnuje, żeby zalicz() zadziałało tylko raz.
    var zaliczona = false;
    var api = {
      zalicz: function (opcje) {
        // Ignorujemy drugie wywołanie i wywołanie po wyjściu z bramy.
        if (zaliczona || stan.aktywnaBrama !== brama.id) { return; }
        zaliczona = true;
        stan.ukonczone[brama.id] = true;
        delete stan.pominiete[brama.id];
        zapisz();
        if (opcje && opcje.odrazu) {
          przejdzDalej();
        } else {
          pokazOdbior();
        }
      },
      komunikat: function (tekst, rodzaj) {
        if (stan.aktywnaBrama !== brama.id) { return; }
        ustawKomunikat(komunikat, tekst, rodzaj);
        // Liczymy błędne próby; po kilku pozwalamy pominąć bramę (poza finałem).
        if (rodzaj === 'zle' && !zaliczona) {
          liczbaBledow++;
          if (liczbaBledow >= BLEDY_DO_POMINIECIA && !jestFinal) {
            przyciskPomin.hidden = false;
          }
        }
      }
    };

    uruchomMechanike(kontener, brama, api);
  }

  // Wywołuje mechanikę bramy. Jeśli jej jeszcze nie ma (inny plik nie jest
  // gotowy) albo wystąpi w niej błąd — pokazujemy komunikat i „Pomiń bramę".
  function uruchomMechanike(kontener, brama, api) {
    var mechaniki = window.MECHANIKI || {};
    var mechanika = mechaniki[brama.typ];

    if (typeof mechanika !== 'function') {
      pokazBudowe(kontener, brama, 'Ta brama jest jeszcze w budowie.');
      return;
    }
    try {
      mechanika(kontener, brama, api);
    } catch (blad) {
      // Błąd w mechanice nie może zatrzymać całej gry.
      if (window.console) { console.error('Błąd w mechanice „' + brama.typ + '":', blad); }
      kontener.innerHTML = '';
      pokazBudowe(kontener, brama, 'W tej bramie coś się zepsuło.');
    }
  }

  function pokazBudowe(kontener, brama, tekst) {
    var ramka = utworz('div', 'budowa');
    ramka.appendChild(utworz('p', 'budowa-tytul', tekst));
    ramka.appendChild(utworz('p', null, 'Możesz ją pominąć i wrócić do niej później.'));
    ramka.appendChild(przycisk('Pomiń bramę', 'przycisk--glowny', function () { pominBrame(brama); }));
    kontener.appendChild(ramka);
  }

  // Pominięcie bramy: brama oznaczona jako pominięta, ale sylaba i tak się odsłania.
  function pominBrame(brama) {
    if (stan.ukonczone[brama.id]) { ekranKorytarz(); return; }
    stan.pominiete[brama.id] = true;
    stan.aktywnaBrama = null;
    zapisz();
    if (brama.id === LICZBA_BRAM) {
      ekranKoncowy();
    } else {
      ekranNagrody(brama, true);
    }
  }

  // ---------------------------------------------------------------
  // EKRAN 4: NAGRODA (sylaba)
  // ---------------------------------------------------------------
  function ekranNagrody(brama, pominieta) {
    stan.aktywnaBrama = null;
    var ekran = utworz('section', 'ekran ekran--nagroda');
    ekran.appendChild(utworz('p', 'naglowek-maly',
      pominieta ? 'Brama pominięta' : '✓ Brama ' + NUMERY_RZYMSKIE[brama.id - 1] + ' otwarta'));

    var naglowek = utworz('h1', null, pominieta ? 'Odsłaniasz sylabę: ' : 'Zdobywasz sylabę: ');
    naglowek.appendChild(utworz('span', 'nagroda-sylaba', String(brama.sylaba || '').toUpperCase()));
    ekran.appendChild(naglowek);
    ekran.appendChild(ozdobnik());

    if (czyFinalOtwarty()) {
      ekran.appendChild(utworz('p', 'opis',
        'To była ostatnia sylaba! Ułóż z nich hasło i otwórz bramę VI.'));
    } else {
      ekran.appendChild(utworz('p', 'opis', 'Zapamiętaj ją. Z sylab ułożysz hasło do bramy VI.'));
    }
    ekran.appendChild(pasekSylab());

    var akcje = utworz('div', 'akcje akcje--srodek');
    akcje.appendChild(przycisk('Wróć do korytarza', 'przycisk--glowny', ekranKorytarz));
    ekran.appendChild(akcje);
    pokazEkran(ekran);
  }

  // ---------------------------------------------------------------
  // EKRAN 5: HASŁO DO BRAMY VI
  // ---------------------------------------------------------------
  function ekranHasla() {
    stan.aktywnaBrama = null;
    var ekran = utworz('section', 'ekran ekran--haslo');
    ekran.appendChild(utworz('p', 'naglowek-maly', 'Brama VI'));
    ekran.appendChild(utworz('h1', null, 'Podaj hasło'));
    ekran.appendChild(utworz('p', 'opis', 'Ułóż hasło z zebranych sylab. Każda sylaba jest potrzebna dokładnie raz.'));
    ekran.appendChild(pasekSylab());

    var formularz = utworz('form', 'haslo-formularz');
    formularz.setAttribute('novalidate', '');
    var etykieta = utworz('label', 'haslo-etykieta', 'Hasło');
    etykieta.setAttribute('for', 'pole-hasla');
    var pole = utworz('input', 'haslo-pole');
    pole.type = 'text';
    pole.id = 'pole-hasla';
    pole.autocomplete = 'off';
    pole.setAttribute('autocapitalize', 'none');
    pole.setAttribute('spellcheck', 'false');
    var otworz = utworz('button', 'przycisk przycisk--glowny', 'Otwórz bramę');
    otworz.type = 'submit';

    var komunikat = utworzPasekKomunikatu();

    formularz.appendChild(etykieta);
    var wiersz = utworz('div', 'haslo-wiersz');
    wiersz.appendChild(pole);
    wiersz.appendChild(otworz);
    formularz.appendChild(wiersz);
    formularz.appendChild(komunikat);

    // Enter lub kliknięcie „Otwórz bramę" — sprawdzamy hasło.
    formularz.addEventListener('submit', function (zdarzenie) {
      zdarzenie.preventDefault();
      if (normalizuj(pole.value) === '') {
        ustawKomunikat(komunikat, 'Wpisz hasło ułożone z sylab.', 'info');
      } else if (normalizuj(pole.value) === normalizuj(GRA.haslo)) {
        stan.hasloOtwarte = true;
        zapisz();
        var final = znajdzBrame(LICZBA_BRAM);
        if (final) { ekranBramy(final); } else { ekranKoncowy(); }
      } else {
        ustawKomunikat(komunikat, 'To nie jest właściwe hasło. Spróbuj ułożyć sylaby w innej kolejności.', 'zle');
        pole.select();
      }
    });

    ekran.appendChild(formularz);
    var akcje = utworz('div', 'akcje');
    akcje.appendChild(przycisk('Wróć do korytarza', '', ekranKorytarz));
    ekran.appendChild(akcje);
    pokazEkran(ekran);
  }

  // ---------------------------------------------------------------
  // EKRAN 6: KONIEC GRY
  // ---------------------------------------------------------------
  function ekranKoncowy() {
    stan.aktywnaBrama = null;
    var ekran = utworz('section', 'ekran ekran--koniec');
    ekran.appendChild(utworz('p', 'naglowek-maly', GRA.tytul));
    ekran.appendChild(utworz('h1', 'tytul-gry', 'Wiktoria!'));
    ekran.appendChild(ozdobnik());
    ekran.appendChild(utworz('p', 'wstep', GRA.zakonczenie));
    // Nauczyciel od razu widzi, czy misja była przejdziona uczciwie.
    var pominiete = liczbaPominietych();
    ekran.appendChild(utworz('p', 'opis pominiete-info', pominiete === 0
      ? 'Wszystkie bramy przejdzione bez pomijania. Brawo!'
      : 'Pominięte bramy: ' + pominiete + ' z ' + LICZBA_BRAM + '.'));
    var akcje = utworz('div', 'akcje akcje--srodek');
    akcje.appendChild(przycisk('Zacznij od nowa', 'przycisk--glowny', function () {
      nowyStan();
      ekranStart(false);
    }));
    ekran.appendChild(akcje);
    pokazEkran(ekran);
  }

  // ---------------------------------------------------------------
  // SAMOKONTROLA TREŚCI — sprawdza bramy.js przy starcie.
  // Jeśli czegoś brakuje, pokazuje czerwoną ramkę na górze strony.
  // Gra działa dalej, ale Marek od razu widzi, co poprawić.
  // ---------------------------------------------------------------
  function sprawdzTresc() {
    var braki = [];

    if (!window.GRA) {
      braki.push('Brak obiektu window.GRA (tytuł, hasło, wstęp, zakończenie).');
    } else if (!window.GRA.haslo) {
      braki.push('W window.GRA brakuje hasła (pole "haslo").');
    }

    if (!Array.isArray(window.BRAMY)) {
      braki.push('Brak listy bram window.BRAMY w pliku js/tresc/bramy.js.');
      return braki;
    }
    if (window.BRAMY.length !== LICZBA_BRAM) {
      braki.push('Bram powinno być ' + LICZBA_BRAM + ', a jest ' + window.BRAMY.length + '.');
    }

    window.BRAMY.forEach(function (brama, i) {
      var nazwa = 'Brama ' + (brama && brama.id ? brama.id : '(pozycja ' + (i + 1) + ')');
      if (!brama || typeof brama !== 'object') { braki.push(nazwa + ': to nie jest obiekt.'); return; }
      if (!brama.tytul) { braki.push(nazwa + ': brak tytułu (tytul).'); }
      if (!brama.typ) { braki.push(nazwa + ': brak typu (typ).'); }
      if (!brama.polecenie) { braki.push(nazwa + ': brak polecenia (polecenie).'); }
      if (!brama.podpowiedz) { braki.push(nazwa + ': brak podpowiedzi (podpowiedz).'); }
      if (!brama.sciagawka || !brama.sciagawka.pytanie) { braki.push(nazwa + ': brak pytania do ściągawki (sciagawka.pytanie).'); }
      if (!brama.sciagawka || !brama.sciagawka.odpowiedz) { braki.push(nazwa + ': brak odpowiedzi do ściągawki (sciagawka.odpowiedz).'); }
      if (brama.id !== LICZBA_BRAM && !brama.sylaba) { braki.push(nazwa + ': brak sylaby (sylaba).'); }
    });
    return braki;
  }

  function pokazBraki(braki) {
    var ramka = document.getElementById('braki');
    if (!ramka || braki.length === 0) { return; }
    ramka.innerHTML = '';
    ramka.appendChild(utworz('p', 'braki-tytul', '✗ Uwaga! W treści gry (js/tresc/bramy.js) czegoś brakuje:'));
    var lista = utworz('ul');
    braki.forEach(function (tekst) { lista.appendChild(utworz('li', null, tekst)); });
    ramka.appendChild(lista);
    ramka.hidden = false;
  }

  // ---------------------------------------------------------------
  // START
  // ---------------------------------------------------------------
  pokazBraki(sprawdzTresc());
  if (wczytajZapis()) {
    ekranStart(true);
  } else {
    nowyStan();
    ekranStart(false);
  }
}());
