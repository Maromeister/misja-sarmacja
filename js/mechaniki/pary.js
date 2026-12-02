// =====================================================================
// Mechanika „pary" (brama 3): dopasuj nazwę układu do roku.
// Runda po rundzie. Klikasz nazwę, potem rok.
// Wszystkie teksty i liczby pochodzą z obiektu bramy (js/tresc/bramy.js).
// =====================================================================
(function () {
  'use strict';

  window.MECHANIKI = window.MECHANIKI || {};

  // Tasuje kopię tablicy (losowa kolejność)
  function potasuj(tablica) {
    var kopia = tablica.slice();
    for (var i = kopia.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = kopia[i];
      kopia[i] = kopia[j];
      kopia[j] = tmp;
    }
    return kopia;
  }

  // Tworzy element z klasą i tekstem
  function element(tag, klasa, tekst) {
    var el = document.createElement(tag);
    if (klasa) { el.className = klasa; }
    if (tekst !== undefined) { el.textContent = tekst; }
    return el;
  }

  window.MECHANIKI['pary'] = function (kontener, brama, api) {
    var rundy = brama.dane.rundy;
    var numerRundy = 0;      // która runda jest teraz (od 0)
    var zaliczone = false;   // czy już wywołano api.zalicz()

    // Rysuje jedną rundę od zera
    function pokazRunde() {
      var runda = rundy[numerRundy];
      var pary = runda.pary;
      var ostatnia = (numerRundy === rundy.length - 1);

      var wybrana = null;     // wybrany przycisk z nazwą (albo null)
      var dopasowane = 0;     // ile par już dobrze
      var blokada = false;    // chwilowo blokuje klikanie po pomyłce

      kontener.innerHTML = '';
      var korzen = element('div', 'pary');
      kontener.appendChild(korzen);

      // Nagłówek: „Runda 2 z 4: Rosja"
      var naglowek = element('h3', 'pary-naglowek',
        'Runda ' + (numerRundy + 1) + ' z ' + rundy.length + ': ' + runda.nazwa);
      naglowek.tabIndex = -1;
      korzen.appendChild(naglowek);

      var licznik = element('p', 'pary-licznik');
      licznik.setAttribute('aria-live', 'polite');
      korzen.appendChild(licznik);

      function odswiezLicznik() {
        licznik.textContent = 'Dopasowano ' + dopasowane + ' z ' + pary.length;
      }
      odswiezLicznik();

      // Dwie kolumny: nazwy i lata, obie potasowane
      var kolumny = element('div', 'pary-kolumny');
      var kolNazwy = element('div', 'pary-kolumna');
      var kolLata = element('div', 'pary-kolumna');
      kolumny.appendChild(kolNazwy);
      kolumny.appendChild(kolLata);
      korzen.appendChild(kolumny);

      var przyciskiNazw = [];
      var przyciskiLat = [];

      // Lata w losowej kolejności; jeśli wyszły rosnąco (od razu „podpowiadają”), tasuj jeszcze raz
      var lata = pary.map(function (p) { return p.rok; });
      var posortowane = lata.slice().sort(function (a, b) { return a - b; });
      var proby = 0;
      do {
        lata = potasuj(lata);
        proby++;
      } while (pary.length > 1 && proby < 10 && lata.join() === posortowane.join());

      // Dodaje do przycisku znak ✓ albo ✗
      function ustawZnak(przycisk, znak, opis) {
        var stary = przycisk.querySelector('.pary-znak');
        if (stary) { przycisk.removeChild(stary); }
        var stary2 = przycisk.querySelector('.pary-opis');
        if (stary2) { przycisk.removeChild(stary2); }
        if (!znak) { return; }
        var z = element('span', 'pary-znak', znak);
        z.setAttribute('aria-hidden', 'true');
        przycisk.appendChild(z);
        var o = element('span', 'ukryte-wizualnie pary-opis', opis);
        przycisk.appendChild(o);
      }

      // Przyciski z nazwami — też w losowej kolejności. W danych układy są
      // ułożone chronologicznie; bez tasowania wystarczyłoby dopasować
      // najmniejszy rok do pierwszej nazwy itd., bez żadnej wiedzy.
      potasuj(pary).forEach(function (para) {
        var b = element('button', 'karta pary-karta');
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.appendChild(element('span', 'pary-tekst', para.nazwa));
        b.rok = para.rok; // zapamiętujemy rok tej pary (porównujemy lata, nie indeksy)
        // Dymek z opisem układu: widać go po najechaniu myszą, po wejściu klawiaturą
        // (na ekranie dotykowym opis trafia do paska komunikatu po zaznaczeniu karty)
        b.opisUkladu = para.opis || '';
        if (para.opis) {
          var dymek = element('span', 'pary-dymek', para.opis);
          dymek.setAttribute('role', 'tooltip');
          b.appendChild(dymek);
        }
        b.addEventListener('click', function () { kliknietoNazwe(b); });
        kolNazwy.appendChild(b);
        przyciskiNazw.push(b);
      });

      // Przyciski z latami
      lata.forEach(function (rok) {
        var b = element('button', 'karta pary-karta pary-rok-karta');
        b.type = 'button';
        b.appendChild(element('span', 'pary-tekst', String(rok)));
        b.rok = rok;
        b.addEventListener('click', function () { kliknietoRok(b); });
        kolLata.appendChild(b);
        przyciskiLat.push(b);
      });

      // Miejsce na przycisk „Następna runda"
      var stopka = element('div', 'pary-stopka');
      korzen.appendChild(stopka);

      function odznacz() {
        if (wybrana) {
          wybrana.classList.remove('karta--zaznaczona');
          wybrana.setAttribute('aria-pressed', 'false');
          wybrana = null;
        }
      }

      function kliknietoNazwe(b) {
        if (blokada) { return; }
        if (wybrana === b) { // drugi klik odznacza
          odznacz();
          return;
        }
        odznacz();
        wybrana = b;
        b.classList.add('karta--zaznaczona');
        b.setAttribute('aria-pressed', 'true');
        // Opis układu pokazujemy też w pasku komunikatu (ważne na ekranie dotykowym)
        api.komunikat((b.opisUkladu ? b.opisUkladu + ' ' : '') + 'Teraz kliknij rok, który pasuje do: ' + b.querySelector('.pary-tekst').textContent + '.', 'info');
      }

      function kliknietoRok(r) {
        if (blokada) { return; }
        if (!wybrana) {
          api.komunikat('Najpierw kliknij nazwę układu, potem rok.', 'info');
          return;
        }
        var nazwaBtn = wybrana;

        if (nazwaBtn.rok === r.rok) {
          // Trafienie: obie karty zielone, wyłączone, przy nazwie dopisujemy rok
          odznacz();
          nazwaBtn.classList.add('karta--dobrze');
          r.classList.add('karta--dobrze');
          nazwaBtn.disabled = true;
          r.disabled = true;
          nazwaBtn.appendChild(element('span', 'pary-rok', String(r.rok)));
          ustawZnak(nazwaBtn, '✓', 'dobrze');
          ustawZnak(r, '✓', 'dobrze');
          dopasowane++;
          odswiezLicznik();
          api.komunikat('Dobrze! ' + nazwaBtn.querySelector('.pary-tekst').textContent + ' to rok ' + r.rok + '.', 'dobrze');
          if (dopasowane === pary.length) { koniecRundy(); }
        } else {
          // Pudło: krótko pokazujemy ✗ i odznaczamy, można próbować dalej
          blokada = true;
          nazwaBtn.classList.add('karta--zle');
          r.classList.add('karta--zle');
          ustawZnak(nazwaBtn, '✗', 'źle');
          ustawZnak(r, '✗', 'źle');
          api.komunikat('To nie ten rok. Spróbuj jeszcze raz.', 'zle');
          setTimeout(function () {
            nazwaBtn.classList.remove('karta--zle');
            r.classList.remove('karta--zle');
            ustawZnak(nazwaBtn, null);
            ustawZnak(r, null);
            odznacz();
            blokada = false;
          }, 800);
        }
      }

      function koniecRundy() {
        if (ostatnia) {
          if (!zaliczone) {
            zaliczone = true;
            api.zalicz();
          }
          return;
        }
        var dalej = element('button', 'przycisk przycisk--glowny pary-dalej', 'Następna runda');
        dalej.type = 'button';
        dalej.addEventListener('click', function () {
          numerRundy++;
          pokazRunde();
        });
        stopka.appendChild(dalej);
        dalej.focus();
      }

      naglowek.focus();
    }

    pokazRunde();
  };
})();
