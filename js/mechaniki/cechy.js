// =====================================================================
// Mechanika „cechy" (brama 4).
// Krok 1: wskaż budowlę barokową (rysunki z window.GRAFIKA.budowle).
// Krok 2: zaznacz wszystkie cechy baroku i kliknij „Sprawdź".
// Wszystkie teksty i odpowiedzi pochodzą z obiektu bramy.
// =====================================================================
(function () {
  'use strict';

  window.MECHANIKI = window.MECHANIKI || {};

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

  function element(tag, klasa, tekst) {
    var el = document.createElement(tag);
    if (klasa) { el.className = klasa; }
    if (tekst !== undefined) { el.textContent = tekst; }
    return el;
  }

  window.MECHANIKI['cechy'] = function (kontener, brama, api) {
    var budowle = brama.dane.budowle;
    var cechy = brama.dane.cechy;
    var rysunki = (window.GRAFIKA && window.GRAFIKA.budowle) || {};
    var zaliczone = false;

    kontener.innerHTML = '';
    var korzen = element('div', 'cechy');
    kontener.appendChild(korzen);

    // ------------------------------------------------------------
    // KROK 1: która budowla jest barokowa?
    // ------------------------------------------------------------
    var krok1 = element('section', 'cechy-krok');
    var pytanie = element('h3', 'cechy-pytanie', 'Która budowla jest barokowa?');
    krok1.appendChild(pytanie);
    var siatka = element('div', 'siatka cechy-budowle');
    krok1.appendChild(siatka);
    korzen.appendChild(krok1);

    var przyciskiBudowli = [];

    budowle.forEach(function (b) {
      var przycisk = element('button', 'karta cechy-budowla');
      przycisk.type = 'button';

      var rysunek = element('span', 'cechy-rysunek');
      rysunek.innerHTML = rysunki[b.id] || '';
      przycisk.appendChild(rysunek);
      przycisk.appendChild(element('span', 'cechy-nazwa', b.nazwa));

      przycisk.addEventListener('click', function () { wybranoBudowle(b, przycisk); });
      siatka.appendChild(przycisk);
      przyciskiBudowli.push(przycisk);
    });

    // Dopisuje znak ✓ / ✗ do karty
    function dodajZnak(przycisk, znak, opis) {
      var z = element('span', 'cechy-znak', znak);
      z.setAttribute('aria-hidden', 'true');
      przycisk.appendChild(z);
      przycisk.appendChild(element('span', 'ukryte-wizualnie', ' ' + opis));
    }

    function wybranoBudowle(b, przycisk) {
      if (b.barokowa) {
        przycisk.classList.add('karta--dobrze');
        dodajZnak(przycisk, '✓', '(dobrze)');
        // Po dobrym wyborze blokujemy cały krok 1
        przyciskiBudowli.forEach(function (p) {
          p.disabled = true;
          if (p !== przycisk) { p.classList.add('karta--zuzyta'); }
        });
        api.komunikat('Dobrze! To ' + b.styl + '. Teraz cechy baroku.', 'dobrze');
        pokazKrok2();
      } else {
        // Zły wybór: ta karta się wyłącza, reszta zostaje do kliknięcia
        przycisk.classList.add('karta--zle');
        przycisk.disabled = true;
        dodajZnak(przycisk, '✗', '(źle)');
        api.komunikat('To ' + b.styl + '. Szukaj dalej.', 'zle');
      }
    }

    // ------------------------------------------------------------
    // KROK 2: zaznacz wszystkie cechy baroku
    // ------------------------------------------------------------
    function pokazKrok2() {
      var krok2 = element('section', 'cechy-krok');
      var naglowek = element('h3', 'cechy-pytanie', 'Zaznacz wszystkie cechy baroku');
      naglowek.tabIndex = -1;
      krok2.appendChild(naglowek);

      var lista = element('div', 'cechy-lista');
      krok2.appendChild(lista);

      var wynik = element('p', 'cechy-wynik');
      wynik.setAttribute('aria-live', 'polite');

      var sprawdz = element('button', 'przycisk przycisk--glowny cechy-sprawdz', 'Sprawdź');
      sprawdz.type = 'button';

      krok2.appendChild(sprawdz);
      krok2.appendChild(wynik);
      korzen.appendChild(krok2);

      var proba = 0;      // numer próby sprawdzania
      var karty = [];     // {przycisk, cecha, znak, komentarz}

      potasuj(cechy).forEach(function (cecha) {
        var przycisk = element('button', 'karta cechy-cecha');
        przycisk.type = 'button';
        przycisk.setAttribute('aria-pressed', 'false');

        var znak = element('span', 'cechy-znak', '☐');
        znak.setAttribute('aria-hidden', 'true');
        var tekst = element('span', 'cechy-tekst', cecha.tekst);
        var komentarz = element('span', 'cechy-komentarz');
        komentarz.hidden = true;

        przycisk.appendChild(znak);
        przycisk.appendChild(tekst);
        przycisk.appendChild(komentarz);
        lista.appendChild(przycisk);

        var karta = { przycisk: przycisk, cecha: cecha, znak: znak, komentarz: komentarz };
        karty.push(karta);

        przycisk.addEventListener('click', function () {
          var zaznaczona = przycisk.getAttribute('aria-pressed') !== 'true';
          przycisk.setAttribute('aria-pressed', zaznaczona ? 'true' : 'false');
          przycisk.classList.toggle('karta--zaznaczona', zaznaczona);
          // Zmiana zaznaczenia czyści stare oznaczenie błędu tej karty
          wyczysc(karta);
          znak.textContent = zaznaczona ? '☑' : '☐';
        });
      });

      // Usuwa oznaczenie ✗ i komentarz z karty
      function wyczysc(karta) {
        karta.przycisk.classList.remove('karta--zle');
        karta.komentarz.hidden = true;
        karta.komentarz.textContent = '';
        karta.znak.textContent =
          karta.przycisk.getAttribute('aria-pressed') === 'true' ? '☑' : '☐';
      }

      function czyZaznaczona(karta) {
        return karta.przycisk.getAttribute('aria-pressed') === 'true';
      }

      function pokazKomentarz(karta, prefiks) {
        karta.komentarz.hidden = false;
        karta.komentarz.textContent = prefiks + karta.cecha.komentarz;
      }

      sprawdz.addEventListener('click', function () {
        proba++;
        var dobrze = 0;   // zaznaczone i to cecha baroku
        var zle = 0;      // zaznaczone, ale to nie barok
        var brakuje = 0;  // cecha baroku, której nie zaznaczono

        karty.forEach(function (k) {
          wyczysc(k);
          var z = czyZaznaczona(k);
          if (z && k.cecha.barokowa) { dobrze++; }
          if (z && !k.cecha.barokowa) { zle++; }
          if (!z && k.cecha.barokowa) { brakuje++; }
        });

        if (zle === 0 && brakuje === 0) {
          // Zaznaczone dokładnie cechy baroku: wszystko na zielono z komentarzami
          karty.forEach(function (k) {
            k.przycisk.disabled = true;
            if (k.cecha.barokowa) {
              k.przycisk.classList.add('karta--dobrze');
              k.znak.textContent = '✓';
              pokazKomentarz(k, '');
            } else {
              k.przycisk.classList.add('karta--zuzyta');
              k.znak.textContent = '–';
              pokazKomentarz(k, 'Nie barok. ');
            }
          });
          sprawdz.hidden = true;
          wynik.textContent = 'Wszystkie cechy baroku wskazane poprawnie.';
          api.komunikat('Świetnie! Zaznaczone są dokładnie cechy baroku.', 'dobrze');
          if (!zaliczone) {
            zaliczone = true;
            api.zalicz();
          }
          return;
        }

        // Nie wszystko się zgadza
        var opis = 'Dobrze zaznaczone: ' + dobrze + ', błędnie zaznaczone: ' + zle + '.';
        if (brakuje > 0) { opis += ' Nie wszystkie cechy baroku są zaznaczone.'; }

        if (proba >= 2) {
          // Od drugiej próby oznaczamy błędnie zaznaczone cechy
          karty.forEach(function (k) {
            if (czyZaznaczona(k) && !k.cecha.barokowa) {
              k.przycisk.classList.add('karta--zle');
              k.znak.textContent = '✗';
              pokazKomentarz(k, 'To nie barok. ');
            }
          });
        }

        wynik.textContent = opis;
        api.komunikat(opis + ' Popraw i sprawdź jeszcze raz.', 'zle');
      });

      naglowek.focus();
    }
  };
})();
