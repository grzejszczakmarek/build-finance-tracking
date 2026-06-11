# Architektura Heksagonalna (Porty i Adaptery) — Zalety i Kompromisy

## Zalety

- **Całkowita izolacja domeny** — folder `domain/` zawiera czysty TypeScript bez żadnych dekoratorów NestJS ani TypeORM. Klasy `Expense`, `Money`, `BudgetRule` można testować jednostkowo w milisekundach, bez infrastruktury. Można je nawet wyciągnąć do osobnej biblioteki npm.
- **Reguły biznesowe są jawne i widoczne** — `Expense.canBeModified()`, `Expense.markAsDisputed()`, `Money.of()`, `BudgetRule.isOverBudget()` — logika mieszka NA obiekcie domenowym, a nie ukryta w metodzie serwisu. Audytor (Łukasz) widzi reguły w jednym miejscu.
- **Możliwość wymiany infrastruktury** — przejście z TypeORM na Prisma, Knex, MongoDB lub raw SQL wymaga napisania JEDNEJ nowej implementacji `IExpenseRepository`. Domeny i przypadków użycia to nie dotyczy.
- **Odwrócone zależności (DIP)** — zależności wskazują DO WEWNĄTRZ: Adaptery → Porty → Domena. Domena nie wie o świecie zewnętrznym. Porty (interfejsy) definiują kontrakty, a adaptery je realizują.
- **Adaptery są izolowane** — `TypeOrmExpenseAdapter` to JEDYNY plik, który zna TypeORM. Jeśli ORM się zmienia, zmienia się tylko on. Reszta aplikacji działa bez zmian.
- **Testowalność w izolacji** — przypadki użycia można testować, mockując interfejs `IExpenseRepository`, bez uruchamiania NestJS, bazy danych ani HTTP.

## Kompromisy

- **Narzut mapowania** — adapter musi ręcznie mapować między `ExpenseEntity` (TypeORM) a `Expense` (domena). Przy każdym odczycie i zapisie tłumaczymy struktury. To kod boilerplate, który trzeba pisać i utrzymywać.
- **Więcej plików** — zamiast 1 serwisu mamy: interfejs portu wejściowego, interfejs portu wyjściowego, klasę domenową, value object, regułę biznesową, adapter wyjściowy, serwis aplikacyjny. Liczba plików rośnie ~3-4x.
- **Indirekcja w debugowaniu** — śledzenie przepływu danych wymaga przejścia: kontroler → interfejs use-case → serwis aplikacyjny → interfejs repozytorium → adapter → baza danych. Indirekcja spowalnia wdrożenie nowych członków zespołu.
- **Brak współdzielonej encji** — domenowy `Expense` i bazodanowy `ExpenseEntity` to osobne typy. Funkcje TypeORM jak lazy loading, nawigacja po relacjach, QueryBuilder nie są dostępne w warstwie domeny.
- **Wymaga dojrzałości zespołu** — deweloperzy muszą rozumieć terminologię heksagonalną (port, adapter, SPI, use case) i przestrzegać reguły zależności. Code review musi egzekwować brak importów NestJS w `domain/`.
- **Prostsze testy jednostkowe, ale kosztem boilerplate'u** — testowanie `Expense.create()` jest proste, ale testowanie pełnego przepłybu z adapterem TypeORM wymaga złożonego setupu.
- **Kontroler wstrzykuje tokeny, nie serwisy** — każde użycie przypadku użycia wymaga `@Inject('CREATE_EXPENSE_USE_CASE')` i odpowienich wpisów w module. To zwiększa ceremonię konfiguracji DI.
