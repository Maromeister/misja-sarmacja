# Misja: Sarmacja

Szkolna gra edukacyjna o XVII-wiecznej Rzeczypospolitej: escape room w przeglądarce.

Jest wrzesień 1683 roku. Szlachcic Mikołaj Wąsik jedzie pod Wiedeń, do obozu króla Jana III Sobieskiego. Po drodze przechodzi sześć Bram Wiedzy. Każda z pięciu pierwszych daje jedną sylabę hasła, które otwiera bramę szóstą.

**Zagraj:** https://maromeister.github.io/misja-sarmacja/ (po włączeniu GitHub Pages, patrz niżej)

Gra to czysty HTML, CSS i JavaScript. Nie wymaga instalacji, serwera, kont uczniów ani internetu poza wczytaniem strony. Działa w każdej współczesnej przeglądarce, także na tablecie.

## Bramy Wiedzy

| Brama | Temat | Mechanika | Sylaba |
|---|---|---|---|
| I | Opowieść spod Chocimia (1673) | rozmowa ze starym towarzyszem i pytania | KA |
| II | Uzbrojenie husarii | kompletowanie rynsztunku husarza | TY |
| III | Układy pokojowe | łączenie traktatów w pary z datami | OR |
| IV | Cechy baroku | wskazanie budowli barokowej i jej cech | NA |
| V | Polowanie na anachronizmy | szukanie na obrazie rzeczy, których w 1680 r. nie było | MEN |
| VI | Brama finałowa: rozmowa z królem pod Wiedniem | rozmowa i pytania; wymaga hasła | – |

Bramy I–V można przechodzić w dowolnej kolejności; brama VI otwiera się po nich. Sylaby nie leżą w kolejności bram, hasło układa się inaczej: **OR-NA-MEN-TY-KA**, czyli „ornamentyka”. Ułożenie go z rozsypanych sylab to część zagadki.

## Dla nauczyciela

**Przebieg lekcji.** Gra zajmuje zwykle jedną lekcję (ok. 30–40 minut). Uczniowie grają sami lub w parach. Postęp zapisuje się w karcie przeglądarki (sessionStorage): odświeżenie strony nie kasuje postępu, ale zamknięcie karty już tak. Na wspólnym komputerze zamknięcie karty to więc najprostszy reset dla następnej osoby.

**Pomijanie bram.** Uczeń może pominąć bramę dopiero po trzech błędnych próbach, a bramy finałowej nie da się pominąć. Ekran końcowy pokazuje, ile bram pominięto, więc widać, kto przeszedł grę samodzielnie.

**Tryb nauczyciela.** Dopisz `?nauczyciel` do adresu, np. `https://maromeister.github.io/misja-sarmacja/?nauczyciel`. Przycisk „Pomiń bramę” jest wtedy dostępny od razu, co pozwala szybko przejrzeć grę przed lekcją albo pokazać konkretną bramę na tablicy.

**Karta Gry.** Ściągawka z kluczowymi pytaniami i odpowiedziami jest zapisana w treści gry (pole `sciagawka` w `js/tresc/bramy.js`), ale gra jej nie wyświetla. Karta Gry rozdawana uczniom jest przygotowywana osobno.

## Jak zmienić treść

Wszystkie fakty historyczne, pytania, odpowiedzi i podpowiedzi są w jednym pliku: [`js/tresc/bramy.js`](js/tresc/bramy.js). Po zmianie zapisz plik i odśwież stronę (F5). Silnik sprawdza treść przy starcie i w razie braków pokazuje czerwoną ramkę z opisem problemu.

Przed lekcją warto sprawdzić każdą bramę z podręcznikiem używanym w klasie.

## Struktura

```
index.html            strona gry
css/                  style: wspólny (styl.css) i po jednym na mechanikę
js/tresc/bramy.js     treść gry (jedyne miejsce z faktami)
js/silnik.js          silnik: ekrany, sylaby, hasło, zapis postępu, tryb nauczyciela
js/mechaniki/         mechaniki bram: dialog, kompletowanie, pary, cechy, szukanie
js/grafika/           ilustracje SVG rysowane kodem (scena, husarz, budowle)
```

## Uruchomienie lokalne

Wystarczy otworzyć `index.html` w przeglądarce (dwuklik). Można też uruchomić prosty serwer, np. `python3 -m http.server` w katalogu repozytorium, i wejść na http://localhost:8000.

## Publikacja (GitHub Pages)

Jednorazowo, przez właściciela repozytorium: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, gałąź `main`, katalog `/ (root)`, **Save**. Po minucie lub dwóch gra jest dostępna pod adresem podanym wyżej, a każda zmiana na `main` publikuje się automatycznie. Plik `.nojekyll` wyłącza przetwarzanie Jekyll, którego ta strona nie potrzebuje.

## Autor

Marek. Grafiki, kod i treść powstały z pomocą Claude.
