// =====================================================================
// MECHANIKA: kompletowanie
// Gracz klika kafelki z przedmiotami i "zakłada" je na husarza.
// Potem klika "Sprawdź". Wszystkie teksty pochodzą z obiektu bramy
// (brama.dane.elementy) - w tym pliku nie ma żadnych faktów.
// =====================================================================
(function () {
  'use strict';

  window.MECHANIKI = window.MECHANIKI || {};

  // Tasuje listę (algorytm Fishera-Yatesa). Zwraca nową listę.
  function potasuj(lista) {
    var kopia = lista.slice();
    for (var i = kopia.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var pomocnicza = kopia[i];
      kopia[i] = kopia[j];
      kopia[j] = pomocnicza;
    }
    return kopia;
  }

  // Wybiera poprawną formę polskiego słowa dla liczby:
  // 1 przedmiot, 2 przedmioty, 5 przedmiotów.
  function forma(n, jedna, kilka, wiele) {
    var reszta10 = n % 10;
    var reszta100 = n % 100;
    if (n === 1) { return jedna; }
    if (reszta10 >= 2 && reszta10 <= 4 && !(reszta100 >= 12 && reszta100 <= 14)) { return kilka; }
    return wiele;
  }

  // Tworzy element HTML z klasą i (opcjonalnie) tekstem.
  function stworz(tag, klasa, tekst) {
    var el = document.createElement(tag);
    if (klasa) { el.className = klasa; }
    if (tekst) { el.textContent = tekst; }
    return el;
  }

  window.MECHANIKI['kompletowanie'] = function (kontener, brama, api) {
    var elementy = brama.dane.elementy;
    var grafika = window.GRAFIKA || {};
    var ikony = grafika.ikony || {};

    var zalozone = {};   // id -> true, gdy przedmiot jest na husarzu
    var kafelki = {};    // id -> { przycisk, znak, opis, stan }
    var liczbaProb = 0;  // ile razy kliknięto "Sprawdź" (bez udanej próby)
    var koniec = false;  // true po zaliczeniu

    // ---------- budowa układu ----------
    var uklad = stworz('div', 'kompletowanie-uklad');

    // lewa kolumna: husarz
    var postac = stworz('div', 'kompletowanie-postac');
    postac.setAttribute('role', 'img');
    postac.setAttribute('aria-label', 'Husarz z założonymi przedmiotami');
    postac.innerHTML = grafika.husarz || '';
    var svgPostaci = postac.querySelector('svg');
    if (svgPostaci) { svgPostaci.setAttribute('aria-hidden', 'true'); }

    // prawa kolumna: siatka kafelków, informacja, licznik, przycisk
    var prawa = stworz('div', 'kompletowanie-prawa');
    var siatka = stworz('div', 'siatka kompletowanie-siatka');
    siatka.setAttribute('role', 'group');
    siatka.setAttribute('aria-label', 'Przedmioty do wyboru');

    var licznik = stworz('p', 'kompletowanie-licznik');
    licznik.setAttribute('aria-live', 'polite');

    var info = stworz('p', 'kompletowanie-info', 'Kliknij przedmiot, aby założyć go na husarza. Kliknij ponownie, aby go zdjąć.');
    info.setAttribute('aria-live', 'polite');

    var przyciskSprawdz = stworz('button', 'przycisk przycisk--glowny kompletowanie-sprawdz', 'Sprawdź');
    przyciskSprawdz.type = 'button';

    prawa.appendChild(siatka);
    prawa.appendChild(licznik);
    prawa.appendChild(info);
    prawa.appendChild(przyciskSprawdz);
    uklad.appendChild(postac);
    uklad.appendChild(prawa);
    kontener.appendChild(uklad);

    // ---------- pomocnicze ----------

    // Ile przedmiotów jest teraz na husarzu?
    function ileZalozonych() {
      var n = 0;
      elementy.forEach(function (el) {
        if (zalozone[el.id]) { n++; }
      });
      return n;
    }

    function odswiezLicznik() {
      var n = ileZalozonych();
      licznik.textContent = 'Założono ' + n + ' ' + forma(n, 'przedmiot', 'przedmioty', 'przedmiotów');
    }

    // Zakłada (true) albo zdejmuje (false) przedmiot: kafelek i rysunek.
    function ustaw(el, wartosc) {
      zalozone[el.id] = wartosc;
      var k = kafelki[el.id];
      k.przycisk.setAttribute('aria-pressed', wartosc ? 'true' : 'false');
      k.przycisk.classList.toggle('karta--zaznaczona', wartosc);
      var grupa = postac.querySelector('#husarz-' + el.id);
      if (grupa) { grupa.classList.toggle('husarz-element--zalozony', wartosc); }
      odswiezLicznik();
    }

    // Usuwa znaczek ✓/✗ i opis z kafelka (np. gdy gracz znów go klika).
    function wyczyscOznaczenie(el) {
      var k = kafelki[el.id];
      k.przycisk.classList.remove('karta--zle', 'karta--dobrze');
      k.znak.textContent = '';
      k.opis.textContent = '';
      k.stan.textContent = '';
    }

    function oznaczDobrze(el) {
      var k = kafelki[el.id];
      k.przycisk.classList.add('karta--dobrze');
      k.znak.textContent = '✓';
      k.opis.textContent = el.opis;
      k.stan.textContent = ' - poprawny przedmiot';
    }

    function oznaczZle(el) {
      var k = kafelki[el.id];
      k.przycisk.classList.add('karta--zle');
      k.znak.textContent = '✗';
      k.opis.textContent = el.opis;
      k.stan.textContent = ' - zbędny przedmiot';
    }

    // ---------- kafelki ----------
    function zrobKafelek(el) {
      var przycisk = stworz('button', 'karta kompletowanie-karta');
      przycisk.type = 'button';
      przycisk.setAttribute('aria-pressed', 'false');

      var ikona = stworz('span', 'kompletowanie-ikona');
      ikona.innerHTML = ikony[el.id] || '';
      var svgIkony = ikona.querySelector('svg');
      if (svgIkony) { svgIkony.setAttribute('aria-hidden', 'true'); }

      var nazwa = stworz('span', 'kompletowanie-nazwa', el.nazwa);
      var znak = stworz('span', 'kompletowanie-znak');
      znak.setAttribute('aria-hidden', 'true');
      var opis = stworz('span', 'kompletowanie-opis-kafla');
      var stan = stworz('span', 'ukryte-wizualnie');

      przycisk.appendChild(znak);
      przycisk.appendChild(ikona);
      przycisk.appendChild(nazwa);
      przycisk.appendChild(stan);
      przycisk.appendChild(opis);

      kafelki[el.id] = { przycisk: przycisk, znak: znak, opis: opis, stan: stan };

      przycisk.addEventListener('click', function () {
        if (koniec) { return; }
        var nowa = !zalozone[el.id];
        wyczyscOznaczenie(el);
        ustaw(el, nowa);
        // Informacja zawiera tylko nazwę - żeby nie zdradzać odpowiedzi.
        // Wyjątek: przedmiot "dodatkowy" od razu pokazuje swój opis.
        if (nowa) {
          var tekst = 'Założono: ' + el.nazwa + '.';
          if (el.status === 'dodatkowy') { tekst += ' ' + el.opis; }
          info.textContent = tekst;
        } else {
          info.textContent = 'Zdjęto: ' + el.nazwa + '.';
        }
      });

      return przycisk;
    }

    potasuj(elementy).forEach(function (el) {
      siatka.appendChild(zrobKafelek(el));
    });
    odswiezLicznik();

    // ---------- sprawdzanie ----------
    function sukces() {
      koniec = true;
      elementy.forEach(function (el) {
        if (el.status === 'poprawny') {
          oznaczDobrze(el);
        } else if (el.status === 'dodatkowy' && zalozone[el.id]) {
          kafelki[el.id].opis.textContent = el.opis;
        }
      });
      przyciskSprawdz.disabled = true;
      przyciskSprawdz.hidden = true; // pod spodem silnik pokaże „Odbierz sylabę”
      info.textContent = 'Husarz jest skompletowany. Przeczytaj opisy przedmiotów na kafelkach.';
      api.komunikat('Dobrze! Husarz jest skompletowany.', 'dobrze');
      api.zalicz();
    }

    function sprawdz() {
      if (koniec) { return; }

      var brakujace = [];   // poprawne, których nie założono
      var zbedne = [];      // zmyłki, które założono
      elementy.forEach(function (el) {
        if (el.status === 'poprawny' && !zalozone[el.id]) { brakujace.push(el); }
        if (el.status === 'zmylka' && zalozone[el.id]) { zbedne.push(el); }
      });

      if (brakujace.length === 0 && zbedne.length === 0) {
        sukces();
        return;
      }

      liczbaProb++;

      // Zbędne przedmioty: oznacz ✗ z opisem i zdejmij z husarza.
      zbedne.forEach(function (el) {
        ustaw(el, false);
        oznaczZle(el);
      });

      var tekst = 'Jeszcze nie to.';
      if (brakujace.length > 0) {
        tekst += ' Brakuje przedmiotów: ' + brakujace.length + '.';
      }
      if (zbedne.length > 0) {
        tekst += ' Zbędnych przedmiotów: ' + zbedne.length +
          ' (zdjęto je z husarza, opisy są na kafelkach).';
      }
      // Od trzeciej próby podpowiadamy nazwę jednego brakującego przedmiotu.
      if (liczbaProb >= 3 && brakujace.length > 0) {
        tekst += ' Wskazówka: husarzowi brakuje przedmiotu „' + brakujace[0].nazwa + '”.';
      }

      info.textContent = tekst;
      api.komunikat(tekst, 'zle');
    }

    przyciskSprawdz.addEventListener('click', sprawdz);
  };
})();
