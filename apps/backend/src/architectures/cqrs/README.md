# Architektura CQRS (Command Query Responsibility Segregation) — Zalety i Kompromisy

## Zalety

- **Optymalizacja zapytań odczytu** — `total-spent` używa agregacji SQL (`COALESCE(SUM(amount), 0)`) zamiast ładować wszystkie wiersze do pamięci. Filtrowanie po dacie odbywa się w SQL (`WHERE e.date BETWEEN`), a nie w pętli w aplikacji. Przy 100k+ wydatkach różnica jest dramatyczna.
- **Rozdzielenie odpowiedzialności** — ścieżka odczytu i zapisu mogą ewoluować niezależnie. Nowy model odczytu (np. miesięczne podsumowanie wydatków) może queryować inne kolumny bez wpływu na logikę zapisu.
- **Izolacja komend od zapytań** — można wprowadzić klucz API tylko-do-odczytu (read-only API key), który pozwala wyłącznie na zapytania, a blokuje komendy. CQRS wspiera to w naturalny sposób.
- **Audytowalność** — każda zmiana stanu przechodzi przez nazwaną komendę (`CreateExpenseCommand`, `UpdateExpenseCommand`). Można logować komendy do audytu, replayować je lub użyć do event sourcingu.
- **Niezależność wydajnościowa** — ścieżka odczytu może używać surowego SQL-a, materializowanych widoków, a nawet osobnej bazy zoptymalizowanej do odczytów — bez zmiany ścieżki zapisu.
- **Skalowalność zespołu** — jeden deweloper może pracować nad CommandHandlers, inny nad QueryHandlers, bez konfliktów merge. Granica jest wyraźna i egzekwowana przez strukturę folderów.

## Kompromisy

- **Ceremonia na endpoint** — każda operacja wymaga KLASY komendy/zapytania ORAZ KLASY handlera. Prosty CRUD przechodzi z 1 metody serwisowej do 4 plików (komenda, handler + istniejący kontroler i moduł). To dużo boilerplate'u.
- **Brak współdzielonej walidacji** — logika walidacji jest powielona w CommandHandlerach (ścieżka zapisu) i może się rozejść z logiką QueryHandlerów. Trzeba pilnować dyscypliny.
- **Przesada dla prostego CRUD-a** — jeśli 90% endpointów to proste CRUD-y bez asymetrycznych wzorców odczytu/zapisu, CQRS dodaje złożoność bez proporcjonalnych korzyści.
- **Złożoność spójności** — jeśli później rozdzielimy bazy odczytu i zapisu, zespół musi obsłużyć opóźnienia replikacji i potencjalnie nieświeże dane. Na razie nie dotyczy (jedna baza), ale wzorzec toruje drogę do większej złożoności.
- **Powielona autoryzacja** — autoryzacja istnieje w CommandHandlerach i QueryHandlerach osobno. Globalny guard JWT obsługuje autoryzację HTTP, ale autoryzacja biznesowa musi być sprawdzana w każdym handlerze z osobna.
- **Brak modelu domenowego w zapytaniach** — QueryHandlery pracują bezpośrednio na surowych wierszach bazy danych, a nie na obiektach domenowych. Jeśli logika odczytu staje się złożona (pola pochodne, wyliczane statusy), trzeba ją powielić lub wydzielić.
- **Zależność od pakietu** — wymaga `@nestjs/cqrs`. To dodatkowa zależność, która musi być utrzymywana i rozumiana przez zespół. Wprowadza własne mechanizmy (CommandBus, QueryBus, EventBus, Sagas), które mają swoją krzywą uczenia.
