# Architektura Warstwowa (Layered Architecture) — Zalety i Kompromisy

## Zalety

- **Niski próg wejścia** — każdy programista NestJS rozumie ten wzorzec od razu. Brak dodatkowych abstrakcji do nauki.
- **Szybkie wdrażanie** — dodanie nowego endpointu to 3 kroki: metoda w kontrolerze, metoda w serwisie, opcjonalnie zapytanie do repozytorium.
- **Zgodność z ekosystemem NestJS** — w pełni wykorzystuje wbudowane mechanizmy DI, dekoratory, guardy, interceptory i filtry. Działa bez żadnej dodatkowej konfiguracji.
- **Współdzielone encje** — `ExpenseEntity` jest jedynym źródłem prawdy. Brak warstw mapowania. Relacje TypeORM (ManyToOne, OneToMany) działają bezpośrednio.
- **Minimalna liczba plików** — 1 kontroler + 1 serwis + 1 encja + 1 moduł. Łatwo ogarnąć wzrokiem cały moduł.

## Kompromisy

- **Ścisłe sprzężenie z frameworkiem** — logika biznesowa jest wymieszana z dekoratorami `@Injectable`, `@InjectRepository` i `HttpException`. Testy jednostkowe wymagają uruchomienia całego modułu NestJS lub mockowania TypeORM.
- **Ścisłe sprzężenie z modułami zewnętrznymi** — serwis bezpośrednio importuje `ProjectsService` i `CategoriesService`. Zmiana API tych modułów natychmiast psuje ten kod.
- **Anemiczny model domenowy** — encja jest wyłącznie zbiorem getterów/setterów z dekoratorami. Reguły biznesowe (np. "nie można modyfikować disputed expense") są rozsiane po metodach serwisu, a nie zamknięte w obiekcie domenowym.
- **Niewydajne zapytania** — `getExpensesByDateRange` i `getProjectTotalSpent` pobierają WSZYSTKIE wiersze do pamięci i filtrują/sumują w aplikacji, zamiast pushować agregację do bazy danych. Przy 100k+ wydatków staje się to problemem wydajnościowym.
- **Trudność testowania** — trzeba mockować repozytorium TypeORM ORAZ dwa serwisy zewnętrzne, co tworzy kruche, wysokokosztowe setup-y testowe.
- **Brak granic modułów** — nie ma żadnej bariery przed zaimportowaniem wewnętrznych serwisów z innych modułów. Zależności rosną organicznie i niekontrolowanie.
