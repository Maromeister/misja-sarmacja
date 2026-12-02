// =====================================================================
// MECHANIKA „DIALOG" (bramy 1 i 6)
// Najpierw pokazujemy rozmowę (dane.kwestie) jako dymki. Potem pytania
// po kolei. Gracz klika odpowiedź. Zła — znak ✗ i można próbować dalej.
// Dobra — znak ✓, komentarz rozmówcy i przycisk „Dalej".
// Po ostatnim pytaniu: zakończenie rozmowy i api.zalicz().
//
// Kto zadaje pytania? Ten, kto zaczyna rozmowę (pierwsza kwestia).
// W bramie 1 pyta stary towarzysz, w bramie 6 pyta Mikołaj, a król
// odpowiada. Można to zmienić, dopisując w pytaniu pole kto: '...'.
// =====================================================================
(function () {
  'use strict';

  window.MECHANIKI = window.MECHANIKI || {};

  // Tworzy element HTML z klasą i tekstem.
  function utworz(tag, klasa, tekst) {
    var el = document.createElement(tag);
    if (klasa) { el.className = klasa; }
    if (tekst !== undefined && tekst !== null) { el.textContent = tekst; }
    return el;
  }

  // Tasuje listę (algorytm Fishera-Yatesa): zwraca nową, wymieszaną kopię.
  function potasuj(lista) {
    var kopia = lista.slice();
    for (var i = kopia.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var schowek = kopia[i];
      kopia[i] = kopia[j];
      kopia[j] = schowek;
    }
    return kopia;
  }

  window.MECHANIKI.dialog = function (kontener, brama, api) {
    var dane = brama.dane || {};
    var rozmowca = dane.rozmowca || 'Rozmówca';
    var kwestie = dane.kwestie || [];
    var pytania = dane.pytania || [];
    var zakonczenie = dane.zakonczenie || [];

    // Druga osoba rozmowy (zwykle Mikołaj) — ktoś z kwestii, kto nie jest rozmówcą.
    var gracz = 'Mikołaj Wąsik';
    kwestie.concat(zakonczenie).forEach(function (k) {
      if (k.kto && k.kto !== rozmowca) { gracz = k.kto; }
    });

    // Kto zadaje pytania: ten, kto zaczyna rozmowę.
    var pytajacyDomyslnie = (kwestie.length > 0 && kwestie[0].kto) ? kwestie[0].kto : rozmowca;

    // Rozmowa (dymki) i miejsce na odpowiedzi pod nią.
    var rozmowa = utworz('div', 'dialog-rozmowa');
    var odpowiedzi = utworz('div', 'dialog-odpowiedzi');
    kontener.appendChild(rozmowa);
    kontener.appendChild(odpowiedzi);

    // Dodaje dymek. Rozmówca mówi z lewej, druga osoba z prawej.
    function dodajDymek(kto, tekst) {
      var strona = (kto === rozmowca) ? 'dialog-dymek--rozmowca' : 'dialog-dymek--gracz';
      var dymek = utworz('div', 'dialog-dymek ' + strona);
      dymek.appendChild(utworz('p', 'dialog-kto', kto));
      dymek.appendChild(utworz('p', 'dialog-tekst', tekst));
      rozmowa.appendChild(dymek);
      return dymek;
    }

    // Przycisk w obszarze odpowiedzi (np. „Dalej").
    function pokazPrzycisk(napis, poKliknieciu) {
      odpowiedzi.innerHTML = '';
      var b = utworz('button', 'przycisk przycisk--glowny', napis);
      b.type = 'button';
      b.addEventListener('click', poKliknieciu);
      odpowiedzi.appendChild(b);
      b.focus();
    }

    // Pokazuje pytanie o numerze nr (0 = pierwsze).
    function pokazPytanie(nr) {
      var p = pytania[nr];
      var pytajacy = p.kto || pytajacyDomyslnie;
      var odpowiadajacy = (pytajacy === rozmowca) ? gracz : rozmowca;
      api.komunikat('Pytanie ' + (nr + 1) + ' z ' + pytania.length + '. Wybierz odpowiedź.', 'info');
      dodajDymek(pytajacy, p.pytanie);

      odpowiedzi.innerHTML = '';
      odpowiedzi.appendChild(utworz('p', 'dialog-instrukcja', 'Co odpowiada ' + odpowiadajacy + '?'));
      var siatka = utworz('div', 'siatka dialog-karty');
      odpowiedzi.appendChild(siatka);

      // Tasujemy NUMERY odpowiedzi, żeby wiedzieć, który był „poprawna" w oryginale.
      var numery = potasuj(p.odpowiedzi.map(function (_, i) { return i; }));
      var rozwiazane = false;
      var karty = [];

      numery.forEach(function (indeks) {
        var karta = utworz('button', 'karta dialog-karta');
        karta.type = 'button';
        var znak = utworz('span', 'dialog-znak', '');
        znak.setAttribute('aria-hidden', 'true');
        karta.appendChild(znak);
        karta.appendChild(utworz('span', 'dialog-odp', p.odpowiedzi[indeks]));
        karty.push(karta);

        karta.addEventListener('click', function () {
          if (rozwiazane) { return; }
          if (indeks === p.poprawna) {
            // DOBRA odpowiedź
            rozwiazane = true;
            karta.classList.add('karta--dobrze');
            znak.textContent = '✓';
            karta.setAttribute('aria-label', 'Dobrze: ' + p.odpowiedzi[indeks]);
            karty.forEach(function (inna) {
              if (inna !== karta) { inna.classList.add('karta--zuzyta'); inna.disabled = true; }
            });
            api.komunikat('Dobra odpowiedź!', 'dobrze');

            // Wybrana odpowiedź jako wypowiedź, potem komentarz rozmówcy.
            if (odpowiadajacy === rozmowca && p.komentarz) {
              dodajDymek(rozmowca, p.odpowiedzi[indeks] + ' ' + p.komentarz);
            } else {
              dodajDymek(odpowiadajacy, p.odpowiedzi[indeks]);
              if (p.komentarz) { dodajDymek(rozmowca, p.komentarz); }
            }

            // Pod kartami pojawia się przycisk do następnego pytania (karta z ✓ zostaje widoczna).
            var ostatnie = (nr === pytania.length - 1);
            var akcja = document.createElement('div');
            akcja.className = 'dialog-dalej';
            odpowiedzi.appendChild(akcja);
            var dalej = utworz('button', 'przycisk przycisk--glowny', ostatnie ? 'Dalej' : 'Następne pytanie');
            dalej.type = 'button';
            dalej.addEventListener('click', function () {
              if (ostatnie) { pokazKoniec(); } else { pokazPytanie(nr + 1); }
            });
            akcja.appendChild(dalej);
            dalej.focus();
          } else {
            // ZŁA odpowiedź — oznaczamy, ale można próbować dalej.
            karta.classList.add('karta--zle');
            znak.textContent = '✗';
            karta.setAttribute('aria-label', 'Źle: ' + p.odpowiedzi[indeks]);
            api.komunikat('To nie ta odpowiedź, spróbuj jeszcze raz.', 'zle');
          }
        });
        siatka.appendChild(karta);
      });
    }

    // Koniec rozmowy: kwestie z zakończenia i przycisk „Zakończ rozmowę".
    function pokazKoniec() {
      zakonczenie.forEach(function (k) { dodajDymek(k.kto, k.tekst); });
      api.komunikat('Wszystkie odpowiedzi poprawne!', 'dobrze');
      var zakonczono = false;
      pokazPrzycisk('Zakończ rozmowę', function () {
        if (zakonczono) { return; }
        zakonczono = true;
        // Rozmowa ma już własny przycisk, więc bez dodatkowego „Odbierz sylabę".
        api.zalicz({ odrazu: true });
      });
    }

    // START: najpierw kwestie powitalne, potem pierwsze pytanie.
    kwestie.forEach(function (k) { dodajDymek(k.kto, k.tekst); });
    if (pytania.length > 0) {
      pokazPytanie(0);
    } else {
      pokazKoniec();
    }
  };
}());
