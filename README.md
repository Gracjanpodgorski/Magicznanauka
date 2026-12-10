# 🦊 Magiczna Kraina Nauki 11 — Świat Przygód

Kolorowa, multimedialna aplikacja edukacyjna dla przedszkolaków (4+) i uczniów klas 1–3.

**Otwórz aplikację:** https://gracjanpodgorski.github.io/Magicznanauka/

## Nowy wygląd (11.0)

- **Dwa światy:** bajkowy ogród dla dzieci 4+ oraz kosmiczna akademia odkrywców dla uczniów.
- **Ruchome sceny:** wyspa, zamek, Fikuś, rakieta, chmurki, planety i gwiazdki; animacje wejścia i przejść.
- **Interaktywny Fikuś:** kliknięcie wyświetla podpowiedź; przy włączonym dźwięku może przeczytać ją po polsku (jeśli przeglądarka wspiera syntezę mowy).
- **Dwie minigry dodatkowe:** „Gwiezdny łowca” (12 gwiazdek, bez limitu czasu) i „Muzyczne echo” (5 coraz dłuższych sekwencji kolorów, działa również bez dźwięku).
- **Efekty sukcesów:** konfetti, drobne cząsteczki, płynne wejścia kart.
- **Sterowanie:** oddzielne przyciski Animacje i Dźwięk. Dźwięki są domyślnie wyłączone. Animacje respektują ustawienie „ogranicz ruch”.
- **Skupienie na lekcjach:** pełna scena na stronie głównej; podczas ćwiczeń i sprawdzianów kompaktowy pasek, bez dodatkowego liska zasłaniającego odpowiedzi.

Zmiany wizualne i dodatkowe minigry nie zmieniają danych ucznia, istniejących algorytmów nauki ani treści wydruków.

## Zawartość edukacyjna

- Memory, sekwencje, zagadki logiczne i gry dla przedszkolaków.
- Przedmioty szkolne: matematyka, polski, angielski, przyroda i niemiecki.
- Puzzle i kolorowanki.
- Sprawdziany, w tym testy z wybranych przedmiotów.
- Drukarnia kart A4, np. działania z okienkiem `3 + □ = 6`.
- Postępy dziecka i Fikuś.

## Struktura

- `index.html` — oryginalny silnik aplikacji i lekcji z linkami do nowej oprawy.
- `magic-motion.css` — podstawowe style wersji 10.0, pozostawione dla zgodności.
- `wonder-world.css` — nowy responsywny system graficzny 11.0.
- `wonder-world.js` — sceny, przejścia, Fikuś, efekty i dodatkowe minigry.
- `archive/` — starsze wersje do ewentualnego porównania.

## Jak testować wersję 11

1. Otwórz stronę na komputerze oraz telefonie i przejdź przez wybór profilu.
2. W trybie 4+ uruchom Memory, puzzle, kolorowanki i obie minigry z przycisku „Magiczna misja”.
3. W trybie szkolnym sprawdź nawigację, zadania, sprawdziany i drukarnię.
4. Wyłącz animacje i dźwięk; sprawdź nawigację klawiaturą oraz ustawienie ograniczenia ruchu.
5. Otwórz podgląd wydruku A4 i upewnij się, że nie ma scen ani przycisków ozdobnych.

> Uwaga: minigry „Gwiezdny łowca” i „Muzyczne echo” nie modyfikują zapisanych statystyk dziecka. Są osobnym, dobrowolnym trybem zabawy.

## Wdrożenie

Repozytorium jest publikowane przez GitHub Pages. Pliki `wonder-world.*` muszą pozostać w tym samym katalogu co `index.html`. Przy starym widoku odśwież stronę z pominięciem pamięci podręcznej.
