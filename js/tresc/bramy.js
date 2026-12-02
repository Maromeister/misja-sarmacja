// =====================================================================
// TREŚĆ GRY — jedyne miejsce z faktami historycznymi.
// Marek: tu zmieniasz pytania, odpowiedzi i podpowiedzi. Po zmianie
// zapisz plik i odśwież stronę (F5).
// Treść pochodzi z docs/decyzje.md — sprawdź każdą bramę z podręcznikiem.
// =====================================================================

window.GRA = {
  tytul: 'Misja: Sarmacja',
  haslo: 'ornamentyka',
  wstep: 'Jest wrzesień 1683 roku. Szlachcic Mikołaj Wąsik jedzie pod Wiedeń, do obozu króla Jana III Sobieskiego. Po drodze musi przejść sześć Bram Wiedzy. Każda z pięciu pierwszych da mu jedną sylabę hasła, które otwiera bramę szóstą.',
  zakonczenie: 'Misja wykonana! Mikołaj Wąsik wraca do domu z opowieścią o wiedeńskiej wiktorii.'
};

window.BRAMY = [
  {
    id: 1,
    tytul: 'Opowieść spod Chocimia',
    typ: 'dialog',
    sylaba: 'ka',
    wstep: 'Przy drodze odpoczywa stary żołnierz. Służył kiedyś pod hetmanem Sobieskim.',
    polecenie: 'Odpowiedz na pytanie starego towarzysza.',
    podpowiedz: 'Chocim leży nad Dniestrem. W 1673 roku Rzeczpospolita walczyła tam z tym samym wrogiem, który dziesięć lat później oblegał Wiedeń.',
    dane: {
      rozmowca: 'Stary towarzysz',
      kwestie: [
        { kto: 'Stary towarzysz', tekst: 'Waszmość jedzie pod Wiedeń? Jak przed dziesięciu laty, gdy hetman Sobieski prowadził nas pod Chocim!' },
        { kto: 'Mikołaj Wąsik', tekst: 'Słyszałem o tej bitwie. Opowiedz, panie bracie.' },
        { kto: 'Stary towarzysz', tekst: 'Był listopad 1673 roku. Hetman Jan Sobieski stanął na czele wojsk Rzeczypospolitej pod twierdzą Chocim nad Dniestrem.' },
        { kto: 'Mikołaj Wąsik', tekst: 'I co było dalej?' },
        { kto: 'Stary towarzysz', tekst: 'Bitwa trwała dwa dni, dziesiątego i jedenastego listopada. Rozbiliśmy wrogą armię i zdobyliśmy jej obóz. Sława hetmana rozeszła się po całej Rzeczypospolitej, a już w następnym roku szlachta obrała go królem.' },
        { kto: 'Stary towarzysz', tekst: 'No, ale dość gadania. Sprawdzę, czy waszmość słuchał uważnie.' }
      ],
      pytania: [
        {
          pytanie: 'Kogo pobiliśmy pod Chocimiem w 1673 roku?',
          odpowiedzi: ['Turków', 'Szwedów', 'Moskwę'],
          poprawna: 0,
          komentarz: 'Tak! Pod Chocimiem pokonaliśmy armię turecką.'
        },
        {
          pytanie: 'A kto dowodził naszym wojskiem?',
          odpowiedzi: ['Hetman Jan Sobieski', 'Hetman Stefan Czarniecki', 'Król Jan Kazimierz'],
          poprawna: 0,
          komentarz: 'Zgadza się, hetman Jan Sobieski. Wtedy jeszcze nie był królem.'
        },
        {
          pytanie: 'Kim został hetman Sobieski rok po bitwie pod Chocimiem?',
          odpowiedzi: ['Królem Rzeczypospolitej', 'Kanclerzem wielkim koronnym', 'Wojewodą krakowskim'],
          poprawna: 0,
          komentarz: 'Dobrze! W 1674 roku szlachta wybrała hetmana na króla. Dziś jako Jan III prowadzi nas pod Wiedeń.'
        }
      ]
    },
    sciagawka: { pytanie: 'Kogo pokonał hetman Jan Sobieski pod Chocimiem w 1673 r.?', odpowiedz: 'Turków' }
  },

  {
    id: 2,
    tytul: 'Uzbrojenie husarii',
    typ: 'kompletowanie',
    sylaba: 'ty',
    wstep: 'W zbrojowni leży stos broni z różnych epok. Husarz czeka na swój rynsztunek.',
    polecenie: 'Skompletuj uzbrojenie husarza. Wybierz tylko to, co do niego należy, i kliknij „Sprawdź”.',
    podpowiedz: 'Husarz to ciężka jazda. W czasach Sobieskiego nie nosił już tarczy i nie strzelał z kuszy.',
    dane: {
      elementy: [
        { id: 'kopia', nazwa: 'Kopia', opis: 'Długa na 4–6 metrów, wydrążona w środku, dlatego lekka. Służyła do pierwszego uderzenia w szarży.', status: 'poprawny' },
        { id: 'szabla', nazwa: 'Szabla', opis: 'Husarz sięgał po nią, gdy kopia się złamała.', status: 'poprawny' },
        { id: 'koncerz', nazwa: 'Koncerz', opis: 'Bardzo długa, prosta broń do kłucia. Husarz woził ją przy siodle.', status: 'poprawny' },
        { id: 'pistolety', nazwa: 'Pistolety', opis: 'Dwa pistolety w olstrach przy siodle.', status: 'poprawny' },
        { id: 'szyszak', nazwa: 'Szyszak', opis: 'Hełm z nakarczkiem i nosalem.', status: 'poprawny' },
        { id: 'napiersnik', nazwa: 'Napierśnik', opis: 'Stalowa osłona piersi.', status: 'poprawny' },
        { id: 'karwasze', nazwa: 'Karwasze', opis: 'Osłony przedramion.', status: 'poprawny' },
        { id: 'naramienniki', nazwa: 'Naramienniki', opis: 'Osłony ramion zakładane na zbroję.', status: 'poprawny' },
        { id: 'skrzydla', nazwa: 'Skrzydła', opis: 'Historycy spierają się, czy husarze nosili skrzydła w bitwie, czy tylko na paradach. Możesz je założyć albo nie.', status: 'dodatkowy' },
        { id: 'helm-garnczkowy', nazwa: 'Hełm garnczkowy', opis: 'To hełm średniowiecznego rycerza. Husarz nosił szyszak.', status: 'zmylka' },
        { id: 'kusza', nazwa: 'Kusza', opis: 'W XVII wieku kuszę zastąpiła już broń palna.', status: 'zmylka' },
        { id: 'tarcza', nazwa: 'Tarcza rycerska', opis: 'W XVI wieku husarze nosili tarcze, ale w czasach Sobieskiego chroniła ich już zbroja.', status: 'zmylka' },
        { id: 'halabarda', nazwa: 'Halabarda', opis: 'To broń piechoty, nie jazdy.', status: 'zmylka' }
      ]
    },
    sciagawka: { pytanie: 'Która długa broń husarza służyła do pierwszego uderzenia w szarży?', odpowiedz: 'Kopia' }
  },

  {
    id: 3,
    tytul: 'Układy pokojowe',
    typ: 'pary',
    sylaba: 'or',
    wstep: 'W kancelarii królewskiej pomieszały się dokumenty. Pisarz prosi o pomoc.',
    polecenie: 'Dopasuj każdy układ do roku. Kliknij nazwę, a potem rok.',
    podpowiedz: 'Przypomnij sobie, kto wtedy panował: Zygmunt III Waza (do 1632), Władysław IV (1632–1648), Jan Kazimierz (1648–1668), Michał Korybut Wiśniowiecki (1669–1673), Jan III Sobieski (od 1674). Najedź na nazwę układu albo ją kliknij, żeby przeczytać, co w nim ustalono.',
    dane: {
      rundy: [
        { nazwa: 'Szwecja', pary: [
          { nazwa: 'Rozejm w Altmarku', rok: 1629, opis: 'Rozejm ze Szwecją. Szwedzi zatrzymali porty w Prusach i Inflantach oraz zyski z ceł gdańskich.' },
          { nazwa: 'Rozejm w Sztumskiej Wsi', rok: 1635, opis: 'Szwedzi oddali porty pruskie, ale zostali w Inflantach.' },
          { nazwa: 'Pokój w Oliwie', rok: 1660, opis: 'Koniec wojny ze Szwecją. Jan Kazimierz zrzekł się praw do tronu szwedzkiego, a Szwecja zatrzymała większość Inflant.' }
        ] },
        { nazwa: 'Rosja', pary: [
          { nazwa: 'Pokój w Polanowie', rok: 1634, opis: 'Władysław IV zrzekł się praw do tronu rosyjskiego, a Rzeczpospolita zatrzymała Smoleńsk.' },
          { nazwa: 'Rozejm w Niemieży', rok: 1656, opis: 'Rozejm z Rosją i wspólna walka przeciw Szwecji.' },
          { nazwa: 'Rozejm andruszowski', rok: 1667, opis: 'Rzeczpospolita straciła Smoleńsk i Ukrainę na lewym brzegu Dniepru. Kijów miał wrócić po dwóch latach, ale został przy Rosji.' },
          { nazwa: 'Traktat Grzymułtowskiego', rok: 1686, opis: '„Pokój wieczysty” z Rosją. Kijów na zawsze został przy Rosji, a oba państwa zawarły sojusz przeciw Turcji.' }
        ] },
        { nazwa: 'Kozacy', pary: [
          { nazwa: 'Ugoda zborowska', rok: 1649, opis: 'Ugoda z Bohdanem Chmielnickim. Rejestr Kozaków wzrósł do 40 tysięcy.' },
          { nazwa: 'Ugoda w Białej Cerkwi', rok: 1651, opis: 'Rejestr Kozaków zmniejszono do 20 tysięcy, a Chmielnicki miał zerwać sojusz z Tatarami.' },
          { nazwa: 'Unia hadziacka', rok: 1658, opis: 'Obok Korony i Litwy miało powstać trzecie, równe państwo: Księstwo Ruskie. Ugoda nie weszła w życie.' },
          { nazwa: 'Ugoda cudnowska', rok: 1660, opis: 'Kozacy wrócili spod władzy Moskwy pod władzę Rzeczypospolitej.' }
        ] },
        { nazwa: 'Turcja i inni sąsiedzi', pary: [
          { nazwa: 'Traktaty welawsko-bydgoskie (Brandenburgia)', rok: 1657, opis: 'Rzeczpospolita zrzekła się zwierzchności nad Prusami Książęcymi.' },
          { nazwa: 'Pokój w Buczaczu', rok: 1672, opis: 'Rzeczpospolita oddała Turcji Podole i zgodziła się płacić haracz.' },
          { nazwa: 'Rozejm w Żurawnie', rok: 1676, opis: 'Turcja zrezygnowała z haraczu, a Rzeczpospolita odzyskała część utraconych ziem.' }
        ] }
      ]
    },
    sciagawka: { pytanie: 'Z kim Rzeczpospolita zawarła pokój w Oliwie w 1660 r.?', odpowiedz: 'Ze Szwecją' }
  },

  {
    id: 4,
    tytul: 'Cechy baroku',
    typ: 'cechy',
    sylaba: 'na',
    wstep: 'Architekt królewski pokazuje trzy budowle i pyta o styl, który panuje w XVII wieku.',
    polecenie: 'Najpierw wskaż budowlę barokową, potem zaznacz wszystkie cechy baroku.',
    podpowiedz: 'Barok lubi przepych, ruch i kontrast. Prostota i strzeliste wieże to inne epoki.',
    dane: {
      budowle: [
        { id: 'gotyk', nazwa: 'Kościół Mariacki w Krakowie', styl: 'gotyk', barokowa: false },
        { id: 'renesans', nazwa: 'Dziedziniec zamku na Wawelu', styl: 'renesans', barokowa: false },
        { id: 'barok', nazwa: 'Pałac w Wilanowie', styl: 'barok', barokowa: true }
      ],
      cechy: [
        { tekst: 'Elipsy i kopuły', barokowa: true, komentarz: 'Barok lubi kopuły i falujące linie.' },
        { tekst: 'Bogate zdobienia', barokowa: true, komentarz: 'Złocenia, sztukaterie, freski.' },
        { tekst: 'Monumentalizm', barokowa: true, komentarz: 'Budowle mają robić wrażenie wielkością.' },
        { tekst: 'Światłocień', barokowa: true, komentarz: 'Mocny kontrast światła i cienia.' },
        { tekst: 'Ostre, strzeliste kształty', barokowa: false, komentarz: 'To cecha gotyku.' },
        { tekst: 'Prosta, oszczędna forma', barokowa: false, komentarz: 'To cecha klasycyzmu.' },
        { tekst: 'Lekki dziedziniec z arkadami', barokowa: false, komentarz: 'To cecha renesansu.' }
      ]
    },
    sciagawka: { pytanie: 'Która cecha NIE należy do baroku: bogate zdobienia, światłocień, prosta i oszczędna forma?', odpowiedz: 'Prosta i oszczędna forma' }
  },

  {
    id: 5,
    tytul: 'Polowanie na anachronizmy',
    typ: 'szukanie',
    sylaba: 'men',
    wstep: 'Malarz namalował uliczkę z roku 1680, ale coś mu się pomyliło. Kilka rzeczy na obrazie jeszcze wtedy nie istniało.',
    polecenie: 'Znajdź i kliknij wszystkie rzeczy, których w XVII wieku nie było. Uwaga na zmyłki!',
    podpowiedz: 'Spójrz na niebo, na parapet, pod ścianę kamienicy, w cień bramy i na rękę eleganckiego pana.',
    dane: {
      cele: [
        { id: 'rower', nazwa: 'Rower', anachronizm: true, komentarz: 'Brawo! Pierwszy przodek roweru powstał dopiero w 1817 roku.' },
        { id: 'zegarek', nazwa: 'Zegarek na rękę', anachronizm: true, komentarz: 'Brawo! Zegarki na rękę pojawiły się dopiero w XIX wieku.' },
        { id: 'balon', nazwa: 'Balon', anachronizm: true, komentarz: 'Brawo! Pierwszy balon na ogrzane powietrze wzleciał w 1783 roku.' },
        { id: 'butelka', nazwa: 'Butelka z kapslem', anachronizm: true, komentarz: 'Brawo! Kapsel wynaleziono pod koniec XIX wieku.' },
        { id: 'aparat', nazwa: 'Aparat na statywie', anachronizm: true, komentarz: 'Brawo! Pierwsze zdjęcia powstały dopiero w XIX wieku, a dagerotyp ogłoszono w 1839 roku.' },
        { id: 'kot', nazwa: 'Kot', anachronizm: false, komentarz: 'Koty były, są i będą. To nie anachronizm.' },
        { id: 'okulary', nazwa: 'Okulary', anachronizm: false, komentarz: 'Okulary znano w Europie już w średniowieczu.' },
        { id: 'luneta', nazwa: 'Luneta', anachronizm: false, komentarz: 'Lunetę wynaleziono w 1608 roku, więc w 1680 już była.' },
        { id: 'latarnia', nazwa: 'Latarnia uliczna', anachronizm: false, komentarz: 'Latarnie olejowe oświetlały ulice miast już w XVII wieku.' }
      ]
    },
    sciagawka: { pytanie: 'Wskaż anachronizm w barokowej uliczce: latarnia, luneta, rower.', odpowiedz: 'Rower' }
  },

  {
    id: 6,
    tytul: 'Brama finałowa: rozmowa z królem',
    typ: 'dialog',
    sylaba: null,
    wstep: 'Wieczór 12 września 1683 roku. Mikołaj Wąsik staje przed namiotem króla Jana III Sobieskiego pod Wiedniem.',
    polecenie: 'Król opowiada o bitwie. Wybierz odpowiedź zgodną z historią.',
    podpowiedz: 'Bitwa trwała jeden dzień. Wojska sprzymierzone zeszły ze wzgórz Lasu Wiedeńskiego, Polacy na prawym skrzydle, a husaria uderzyła późno.',
    dane: {
      rozmowca: 'Król Jan III Sobieski',
      kwestie: [
        { kto: 'Mikołaj Wąsik', tekst: 'Miłościwy Panie! Niech Bóg błogosławi tę wiktorię! Pozwól, że zapytam o rzeczy, które cała Rzeczpospolita chce wiedzieć.' }
      ],
      pytania: [
        {
          pytanie: 'Jaka była strategia?',
          odpowiedzi: [
            'Wszystkie wojska uderzyły jednocześnie frontalnie na obóz wezyra.',
            'Wszyscy zeszliśmy ze wzgórz Lasu Wiedeńskiego. Cesarscy uderzyli na lewym skrzydle, wzdłuż Dunaju, a my, Polacy, na prawym, prosto na obóz wezyra.',
            'Obrońcy czekali za murami, aż Turcy wyczerpią zapasy.'
          ],
          poprawna: 1,
          komentarz: 'Tak było. Kara Mustafa nie spodziewał się tak silnego uderzenia ze wzgórz.'
        },
        {
          pytanie: 'Czy walka była wyrównana?',
          odpowiedzi: [
            'Tak, obie strony miały podobne siły i równie dobre przygotowanie.',
            'Nie, Turcy byli bez szans, bo Kara Mustafa nie miał żadnych żołnierzy.',
            'Turków było więcej, około 90 tysięcy przeciw około 70 tysiącom, ale byli zmęczeni długim oblężeniem.'
          ],
          poprawna: 2,
          komentarz: 'Historycy podają różne liczby, ale przewaga była po stronie Turków. Liczby nie decydują jednak o wszystkim: liczy się też ustawienie i zmęczenie wojska.'
        },
        {
          pytanie: 'Ile trwała bitwa?',
          odpowiedzi: [
            'Kilka dni, bo walki toczyły się przez cały wrzesień.',
            'Cały dzień: zaczęła się rano, a husaria uderzyła dopiero pod wieczór i wtedy Turcy uciekli.',
            'Kilka minut, bo Turcy uciekli na sam widok husarii.'
          ],
          poprawna: 1,
          komentarz: 'Jeden dzień, ale jakże długi!'
        },
        {
          pytanie: 'Jakie zdobycze zabraliście?',
          odpowiedzi: [
            'Tylko zapasy żywności, bo sprzęt wojskowy spalono przed odwrotem.',
            'Namioty, broń i cenne tureckie tkaniny, a turecką chorągiew wysłałem papieżowi do Rzymu.',
            'Wyłącznie złoto i klejnoty, bo żołnierze nie chcieli niczego innego.'
          ],
          poprawna: 1,
          komentarz: 'Z tureckich tkanin uszyto potem szaty kościelne.'
        }
      ],
      zakonczenie: [
        { kto: 'Mikołaj Wąsik', tekst: 'Dziękuję, Miłościwy Panie! Opowiem o tym w całej Rzeczypospolitej.' },
        { kto: 'Król Jan III Sobieski', tekst: 'Opowiedz, ale pamiętaj, że pod Wiedniem wygrali wszyscy razem: nasi husarze, Niemcy i Austriacy. Bez wspólnego wysiłku nie byłoby tej wiktorii.' }
      ]
    },
    sciagawka: { pytanie: 'Komu król Jan III wysłał zdobytą pod Wiedniem turecką chorągiew?', odpowiedz: 'Papieżowi' }
  }
];
