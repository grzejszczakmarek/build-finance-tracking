# Modular Monolith (Modułowy Monolit) — Zalety i Kompromisy

## Zalety

- **Autonomia modułów** — moduł Expenses może być rozwijany, testowany i analizowany bez znajomości wewnętrznych mechanizmów modułu Projects. Fasada (`ProjectsFacade`) jest kontraktem — małym, wyraźnym i stabilnym.
- **Odporność na refaktoring** — jeśli moduł Projects refaktoryzuje swój serwis lub encję, tylko `ProjectsFacadeImpl` wymaga aktualizacji. Moduł Expenses jest odizolowany. To radykalnie zmniejsza koszt zmian.
- **Rozszerzalność przez zdarzenia** — inne moduły mogą reagować na `ExpenseCreatedEvent` bez wiedzy modułu Expenses. Umożliwia to funkcje takie jak śledzenie budżetu, powiadomienia czy analitykę — bez dodawania bezpośrednich zależności.
- **Gotowość do podziału na mikroserwisy** — wciąż jest to monolit (jedno wdrożenie). Ale granice są na tyle wyraźne, że późniejsze wyodrębnienie Expenses jako osobnego serwisu wymaga jedynie zamiany fasady na klient HTTP/gRPC, a zdarzeń na broker wiadomości. Sam kod modułu nie zmienia się.
- **Kontrolowany kierunek zależności** — fasada jest zależnością jednokierunkową: Expenses → Projekty. Nie ma odwrotnej zależności. Łatwo to zweryfikować wzrokowo i przez linting.
- **Testowanie w izolacji** — testy modułu Expenses mogą mockować fasadę (mały interfejs z 2 metodami) zamiast całego serwisu Projects. To drastycznie upraszcza setup testowy.

## Kompromisy

- **Utrzymanie fasady** — każda nowa funkcjonalność, której Expenses potrzebuje z Projects, musi być jawnie dodana do interfejsu `ProjectsFacade`. To dobre dla klarowności, ale wymaga dyscypliny, by fasada nie stała się "obiektem-bogiem" (god object).
- **Narzut indirekcji** — sprawdzenie własności projektu przechodzi: ExpensesService → interfejs Fasady → implementacja Fasady → ProjectsService. To więcej hopów niż bezpośrednie wywołanie w architekturze bazowej.
- **Zależność od EventBus** — wprowadzenie `@nestjs/cqrs` EventBus wyłącznie dla jednego zdarzenia (`ExpenseCreatedEvent`) może być postrzegane jako przestrzelenie. Prostszym rozwiązaniem byłby `EventEmitter2` z NestJS lub bezpośrednie wywołanie.
- **Brak egzekwowania na poziomie kompilatora** — NIC nie powstrzymuje programisty przed dodaniem `import { ProjectsService } from '../../projects/projects.service'` w modułach modular-monolith. Ten wzorzec opiera się na dyscyplinie code review i (opcjonalnie) narzędziach takich jak ESLint `import/no-restricted-paths`.
- **Powielanie fasad** — jeśli Projects potrzebuje danych z Expenses w innym scenariuszu, potrzebujemy symetrycznej `ExpensesFacade`. Wzorzec może prowadzić do wielu interfejsów fasad, które trzeba utrzymywać.
- **Subiektywność granic** — czy weryfikacja własności projektu należy do domeny Projects, czy może do współdzielonego serwisu "ownership"? Wzorzec fasady wymusza podjęcie tej decyzji w sposób jawny, ale nie podpowiada, która decyzja jest słuszna.
- **Więcej kodu infra** — trzeba utrzymywać interfejs fasady, jej implementację, token DI, rejestrację w module. Wszystko to nie istnieje w architekturze bazowej.
