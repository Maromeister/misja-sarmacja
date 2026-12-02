// =====================================================================
// MECHANIKA „SZUKANIE" — szukanie anachronizmów na obrazie (brama 5).
// Obraz bierzemy z window.GRAFIKA.scena, a nazwy i komentarze
// z obiektu bramy (js/tresc/bramy.js). Tu nie ma żadnych faktów.
// =====================================================================
(function () {
  'use strict';

  window.MECHANIKI = window.MECHANIKI || {};

  var SVG_NS = 'http://www.w3.org/2000/svg';

  // Co ile kliknięć w puste tło pokazać krótką podpowiedź.
  var CO_ILE_KLIKNIEC_TLA = 4;

  // Tworzy element SVG (np. kółko) z podanymi atrybutami.
  function elementSvg(nazwa, atrybuty) {
    var el = document.createElementNS(SVG_NS, nazwa);
    Object.keys(atrybuty).forEach(function (klucz) {
      el.setAttribute(klucz, atrybuty[klucz]);
    });
    return el;
  }

  window.MECHANIKI['szukanie'] = function (kontener, brama, api) {
    var cele = brama.dane.cele;

    // Ile jest anachronizmów do znalezienia? Liczymy z danych.
    var wszystkie = cele.filter(function (cel) { return cel.anachronizm; }).length;
    var znalezione = 0;
    var zaliczone = false;
    var klikniecTla = 0;
    var sprawdzone = {}; // id celu -> true, gdy już kliknięty

    // ---------- Budujemy interfejs ----------
    var licznik = document.createElement('p');
    licznik.className = 'szukanie-licznik';
    licznik.setAttribute('aria-live', 'polite');

    var ramka = document.createElement('div');
    ramka.className = 'szukanie-ramka';

    var scena = document.createElement('div');
    scena.className = 'szukanie-scena';
    scena.innerHTML = (window.GRAFIKA && window.GRAFIKA.scena) || '';
    ramka.appendChild(scena);

    var naglowekListy = document.createElement('p');
    naglowekListy.className = 'szukanie-naglowek-listy';
    naglowekListy.textContent = 'Znalezione:';

    var lista = document.createElement('ul');
    lista.className = 'szukanie-lista';

    kontener.appendChild(licznik);
    kontener.appendChild(ramka);
    kontener.appendChild(naglowekListy);
    kontener.appendChild(lista);

    function pokazLicznik() {
      licznik.textContent = 'Znaleziono ' + znalezione + ' z ' + wszystkie;
    }
    pokazLicznik();

    var svg = scena.querySelector('svg');
    if (!svg) {
      api.komunikat('Brakuje obrazka sceny (plik js/grafika/scena.js).', 'zle');
      return;
    }

    // Obraz jest grupą klikalnych przedmiotów, a nie zwykłym obrazkiem.
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', 'Obraz: barokowa uliczka');
    svg.removeAttribute('width');
    svg.removeAttribute('height');

    // Osobna warstwa na znaczki (kółka i ✓), zawsze na wierzchu.
    var znaczki = elementSvg('g', { 'class': 'szukanie-znaczki', 'aria-hidden': 'true' });
    svg.appendChild(znaczki);

    // Rysuje kółko wokół przedmiotu. Środek i wielkość bierzemy
    // z przezroczystego prostokąta trafienia (.szukanie-pole).
    function oznacz(grupa, dobrze) {
      var pole = grupa.querySelector('.szukanie-pole');
      if (!pole) { return; }
      var x = parseFloat(pole.getAttribute('x'));
      var y = parseFloat(pole.getAttribute('y'));
      var szer = parseFloat(pole.getAttribute('width'));
      var wys = parseFloat(pole.getAttribute('height'));
      var sx = x + szer / 2;
      var sy = y + wys / 2;
      var r = Math.max(szer, wys) / 2 + 2;

      if (dobrze) {
        // Złote kółko z ciemną obwódką i znak ✓ w rogu.
        znaczki.appendChild(elementSvg('circle', { cx: sx, cy: sy, r: r, 'class': 'szukanie-kolko-cien' }));
        znaczki.appendChild(elementSvg('circle', { cx: sx, cy: sy, r: r, 'class': 'szukanie-kolko-dobrze' }));
        var bx = sx + r * 0.7;
        var by = sy - r * 0.7;
        znaczki.appendChild(elementSvg('circle', { cx: bx, cy: by, r: 15, 'class': 'szukanie-odznaka' }));
        var ptaszek = elementSvg('text', { x: bx, y: by + 7, 'class': 'szukanie-ptaszek', 'text-anchor': 'middle' });
        ptaszek.textContent = '✓';
        znaczki.appendChild(ptaszek);
      } else {
        // Zmyłka: tylko szara przerywana obwódka.
        znaczki.appendChild(elementSvg('circle', { cx: sx, cy: sy, r: r, 'class': 'szukanie-kolko-zmylka' }));
      }
    }

    // Co się dzieje po wybraniu przedmiotu (myszą, palcem lub klawiaturą).
    function wybierz(cel, grupa) {
      if (sprawdzone[cel.id]) { return; } // drugi klik nic nie zmienia
      sprawdzone[cel.id] = true;

      if (cel.anachronizm) {
        oznacz(grupa, true);
        znalezione = znalezione + 1;
        pokazLicznik();
        grupa.setAttribute('aria-label', 'Znaleziono: ' + cel.nazwa);

        var punkt = document.createElement('li');
        punkt.textContent = '✓ ' + cel.nazwa;
        lista.appendChild(punkt);

        api.komunikat(cel.komentarz, 'dobrze');

        if (znalezione === wszystkie && !zaliczone) {
          zaliczone = true;
          api.zalicz();
        }
      } else {
        oznacz(grupa, false);
        grupa.setAttribute('aria-label', 'Sprawdzony przedmiot: ' + cel.nazwa);
        api.komunikat(cel.komentarz, 'info');
      }
    }

    // ---------- Podłączamy każdy cel z danych ----------
    cele.forEach(function (cel) {
      var grupa = svg.querySelector('#cel-' + cel.id);
      if (!grupa) {
        console.warn('Na obrazie brakuje grupy cel-' + cel.id);
        return;
      }
      grupa.setAttribute('tabindex', '0');
      grupa.setAttribute('role', 'button');
      // Neutralna nazwa: nie zdradzamy, co to jest.
      grupa.setAttribute('aria-label', 'Przedmiot na obrazie');

      grupa.addEventListener('click', function () {
        wybierz(cel, grupa);
      });
      grupa.addEventListener('keydown', function (zdarzenie) {
        if (zdarzenie.key === 'Enter' || zdarzenie.key === ' ') {
          zdarzenie.preventDefault();
          wybierz(cel, grupa);
        }
      });
    });

    // Kliknięcie w tło: zwykle nic, co kilka kliknięć krótka zachęta.
    svg.addEventListener('click', function (zdarzenie) {
      if (zdarzenie.target.closest('.szukanie-cel')) { return; }
      klikniecTla = klikniecTla + 1;
      if (klikniecTla % CO_ILE_KLIKNIEC_TLA === 0) {
        api.komunikat('Tu nic szczególnego. Przyjrzyj się dokładniej.', 'info');
      }
    });
  };
})();
