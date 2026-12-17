# Utpost: rapport

Teamrepo: [github.com/DaniilGurski/utpost](https://github.com/DaniilGurski/utpost) · Skriven mot taggen `M12` · I teamet: Daniil, Douglas, Cristian, Garen

## 1 Utpost före och efter

Skuldtabellen ur [`docs/debt.md`](debt.md), med status i dag och var det syns. Här står de tolv allvarligaste (alla med allvar Hög eller Medel). Alla 21 skulder står i [Status vid `M12`](debt.md#status-vid-m12): 15 betalda, 3 delvis, 3 kvar.

| #   | Skulden vi ärvde                                                          | Status (betald, delvis, kvar) | Var det syns (fil eller PR)                                                                                                                                        |
| --- | ------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Connection string och JWT-secret hårdkodade i en incheckad config (TD-01) | betald                        | [#144](https://github.com/DaniilGurski/utpost/pull/144), [#251](https://github.com/DaniilGurski/utpost/pull/251), [`api/src/config.js`](../api/src/config.js)      |
| 2   | SQL injection i sök-routen för guider (TD-02)                             | betald                        | [#177](https://github.com/DaniilGurski/utpost/pull/177)                                                                                                            |
| 3   | Lösenord i klartext (TD-03)                                               | betald                        | [#177](https://github.com/DaniilGurski/utpost/pull/177), [`api/src/lib/password.js`](../api/src/lib/password.js)                                                   |
| 4   | `PUT /api/guides/:id` utan inloggning (TD-04)                             | betald                        | [#183](https://github.com/DaniilGurski/utpost/pull/183)                                                                                                            |
| 5   | `DELETE /api/tours/:id` utan inloggning och ägarkontroll (TD-05)          | betald                        | [#177](https://github.com/DaniilGurski/utpost/pull/177)                                                                                                            |
| 6   | `POST /api/photos` utan inloggning (TD-06)                                | betald                        | [#177](https://github.com/DaniilGurski/utpost/pull/177)                                                                                                            |
| 7   | Async route handlers utan felhantering (TD-07)                            | betald                        | [#177](https://github.com/DaniilGurski/utpost/pull/177), [`api/src/lib/wrap.js`](../api/src/lib/wrap.js)                                                           |
| 8   | `unhandledRejection` sväljer fel och lämnar anrop utan svar (TD-08)       | betald                        | [#177](https://github.com/DaniilGurski/utpost/pull/177), felhanteraren i [`api/src/app.js`](../api/src/app.js)                                                     |
| 9   | Klienten hanterar inga fel från API:et (TD-09)                            | betald                        | [#63](https://github.com/DaniilGurski/utpost/pull/63), [`client/src/api.ts`](../client/src/api.ts)                                                                 |
| 10  | Fem separata anrop på startsidan (TD-10)                                  | betald                        | [#193](https://github.com/DaniilGurski/utpost/pull/193), [`client/src/views/GuidesView.vue`](../client/src/views/GuidesView.vue)                                   |
| 11  | `GET /api/tours` gör fyra frågor per tur och skickar alla punkter (TD-11) | delvis                        | [#119](https://github.com/DaniilGurski/utpost/pull/119), [#120](https://github.com/DaniilGurski/utpost/pull/120): klienten går via GraphQL, REST-routen finns kvar |
| 12  | Inga migrationer, `create table if not exists` (TD-12)                    | kvar                          | [`api/src/db/migrate.js`](../api/src/db/migrate.js)                                                                                                                |

## 2 Arkitekturen i dag

Skissen finns i [README: Arkitektur](../README.md#arkitektur).

Utpost består av en klient (med nginx som webbserver som serverar en Vue-app), ett API (Express med REST för inloggning och bilduppladdning och GraphQL för att läsa och skriva datan), två databaser (PostgreSQL för användare, guider och turer och MongoDB för turloggar för mätpunkterna), ett CMS (Contentful) och en funktion i Azure för bildarbete. Webbläsaren pratar bara med klienten som skickar /api och /graphql vidare till api i i samma Container App. API:et läser och skriver i databaserna (med omseedat innehåll för varje kallstart), hämtar texter och loggar från Contentful och anropar Azure Functions när en bild ska laddas upp. API:et sparar Contentfuls svar i 60 sekunder för att spara anrop och en webhook tömmer den när redaktören publicerar. GitHub Actions kör en pipeline på varje push som kör kontroller för kvalitet, säkerhet, prestanda och integrationstester och bygger. Vid merge till main branch bygger den images som läggs i ghcr.io och byter image i Container Appen.

## 3 Tre beslut vi står för

### Turerna i MongoDB

Vi lade turerna i MongoDB, ett dokument per tur, och lät användare och guider ligga kvar i Postgres. Förut gjorde turlistan 201 databasfrågor, fyra för varje tur. Vi valde bort att ha allt i Postgres med loggpunkterna i en `jsonb`-kolumn. Priset är två databaser att drifta och säkerhetskopiera. [`docs/decisions/database.md`](decisions/database.md)

### GraphQL bredvid REST

Vyer med nästlad data hämtas via GraphQL, resten är REST. Turlistan krympte från 292 kB till 7 kB. Vi valde bort både att laga REST-endpointsen och att flytta allt till GraphQL. Priset är två sätt att prata med API:et, och ingen HTTP-cache för GraphQL. [`docs/decisions/api-style.md`](decisions/api-style.md)

### Guidesidorna ritas i browsern

Guiderna ritas i browsern (CSR), som resten av appen. Vi valde bort att bygga dem som statiska sidor (SSG) med Nuxt, eftersom guidesidan redan klarar prestandabudgeten. Priset är att en sökmotor bara ser en tom sida, och att en guide som saknas svarar 200 i stället för 404. [`docs/decisions/rendering.md`](decisions/rendering.md)

Det första beslutet rör struktur, det andra prestanda och det tredje routing.

## 4 Kända brister och vad vi hade gjort annorlunda

Hela listan står i [`docs/known-issues.md`](known-issues.md). Ingen brist är kritisk. De viktigaste:

- En omladdning av sidan loggar ut användaren.
- Staging tappar all data vid kallstart, och första anropet tar ca 30 s.
- Inloggningen har ingen rate limit, och misslyckade inloggningar loggas inte.
- En uppladdad bild visas aldrig, bara en grå platshållare (TD-15).
- Redaktören kan inte skapa nya guider i Contentful, bara ändra text.

Två saker vet vi nu som vi inte visste när vi valde. Vi lade token bara i minnet så att skript på sidan inte kommer åt den. Då visste vi inte hur ofta en omladdning skulle logga ut någon. I dag hade vi lagt en refresh-token i en httpOnly-cookie från början: man är kvar inloggad efter en omladdning, och skript kommer ändå inte åt den. Det andra är staging utan volym för databaserna. Den var enklast att sätta upp, men all data försvinner vid kallstart, och första anropet tar ca 30 s. I dag hade vi gett Postgres och MongoDB en volym redan i staging, eller gått direkt till Neon och Atlas som i planen för produktion.

## 5 Kursmålen i repot

En fil eller en PR per rad.

| Kursmål                                                                         | Var det syns                                                |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Fullstack 10 · Planera och implementera datalagring med SQL och/eller NoSQL     | [`docs/decisions/database.md`](decisions/database.md)       |
| Fullstack 11 · Planera och implementera ett GraphQL-API                         | [`api/src/graphql/schema.js`](../api/src/graphql/schema.js) |
| Fullstack 12 · Genomföra utveckling i TypeScript inom fullstackutveckling       | [`shared/src/index.ts`](../shared/src/index.ts)             |
| Fullstack 13 · Identifiera och tillämpa AI-verktyg säkert, etiskt och hållbart  | [`docs/ai-in-pipeline.md`](ai-in-pipeline.md)               |
| Fullstack 14 · Analysera och förebygga OWASP-sårbarheter genom säkra kodmönster | [`docs/security.md`](security.md)                           |
| Fullstack 15 · Tolka och anpassa AI-genererad kod i valt ramverk                | [#235](https://github.com/DaniilGurski/utpost/pull/235)     |
| Fullstack 16 · Genomföra routing och state management i valt ramverk            | [#182](https://github.com/DaniilGurski/utpost/pull/182)     |
| Fullstack 17 · Genomföra utveckling av en webbtjänst i valt ramverk             | [#177](https://github.com/DaniilGurski/utpost/pull/177)     |
| Fullstack 18 · Integrera och arbeta med headless CMS i fullstackprojekt         | [`docs/decisions/cms.md`](decisions/cms.md)                 |

## 6 Bidrag per person

Var och en skriver sitt eget stycke.

### Daniil (DaniilGurski)

- [#177](https://github.com/DaniilGurski/utpost/pull/177): lagade API:et, med hashade lösenord, ägarkontroll, validering och felhantering
- [#120](https://github.com/DaniilGurski/utpost/pull/120): flyttade turernas loggpunkter till MongoDB
- [#182](https://github.com/DaniilGurski/utpost/pull/182): inloggning i klienten med token i minnet och protected routes
- [#200](https://github.com/DaniilGurski/utpost/pull/200): innehållstyp för guider i Contentful, migreringsskript och API
- [#235](https://github.com/DaniilGurski/utpost/pull/235): AI-genererad `NewTourView`, granskad och anpassad

### Douglas (dogge84hotmailcom)

- [#34](https://github.com/DaniilGurski/utpost/pull/34): Skapade GitHub Actions-workflowen som kör lint, format, test och build på varje PR mot main, så att fel upptäcks före merge.
- [#49](https://github.com/DaniilGurski/utpost/pull/49): Införde TypeScript i klienten (vue-tsc) och porterade Guides View, Guides Card och guides-routen i API:et, samt lade till generiska API-hjälpare i klienten.
- [#69](https://github.com/DaniilGurski/utpost/pull/69): Skrev enhetstester för höjdmeterfunktionen, och ett av dem avslöjade en bugg där mätpunkter utan höjd (null) gav 0, som jag rättade.
- [#86](https://github.com/DaniilGurski/utpost/pull/86): Skapade client/Dockerfile, som bygger klienten från repots rot och körde den som en container. Senare ersattes vite preview av nginx.
- [#98](https://github.com/DaniilGurski/utpost/pull/98): Skrev GraphQL-schemat för Utpost (api/src/graphql/schema.js), designat utifrån vad ToursView behöver, för att den vyn hade mest att vinna på att byta från REST till GraphQL.

### Garen (garenmarkarian05gmailcom)

- [#183](https://github.com/DaniilGurski/utpost/pull/183): skyddade `PUT /api/guides/:id` med inloggning och redaktörsroll, validerade indata med Zod och tog bort den öppna CORS-inställningen
- [#158](https://github.com/DaniilGurski/utpost/pull/158): bildfunktionen i Azure Functions, körbar lokalt
- [#131](https://github.com/DaniilGurski/utpost/pull/131): GraphQL-codegen i klienten, så att typerna kommer från API:ets schema
- [#234](https://github.com/DaniilGurski/utpost/pull/234): gångtiden från labben på guidesidan, med specifikationstester
- [#88](https://github.com/DaniilGurski/utpost/pull/88): Docker Compose med Postgres, MongoDB, API och klient, med healthchecks

### Cristian (Castroo-710)

- [#201](https://github.com/DaniilGurski/utpost/pull/201): guidetexten renderas som data i `RichText.vue` i stället för med `v-html`
- [#159](https://github.com/DaniilGurski/utpost/pull/159): flyttade bildbehandlingen från API:et till funktionen, health max under last gick från 1447 ms till 24 ms
- [#134](https://github.com/DaniilGurski/utpost/pull/134): visade att `npm run typecheck` fångar när schemat och en fråga i klienten glider isär
- [#85](https://github.com/DaniilGurski/utpost/pull/85): Dockerfile för API:et med cachat `npm ci`-lager
- [#70](https://github.com/DaniilGurski/utpost/pull/70): typade alla guide-routes i API:et med `Guide` från `@utpost/shared`
