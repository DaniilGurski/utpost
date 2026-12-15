# Kunskapslog

| Kursmål                  | Post i vecka | Var det syns i mitt arbete                                                                      | Siktar på VG |
| ------------------------ | ------------ | ----------------------------------------------------------------------------------------------- | ------------ |
| Fullstack 4              | V38          | PR #4, PR #24, PR #35, `README.md`, `.github/`, `docs/debt.md`                                  | -            |
| Fullstack 5 · Cloud 3    | V39          | PR #34 `.github/workflows/ci.yml`, PR #36 `docs/pipeline.md`, PR #38                            | -            |
| Fullstack 3 · Cloud 5, 6 | V40          | PR #48, PR #63, PR #68, PR #74 `docs/testing.md`, PR #60 `.github/workflows/ci.yml`             | -            |
| Fullstack 1 · Cloud 4    | V41          | PR #83, PR #87 `docs/decisions/database.md`, PR #90 `README.md`, PR #92                         | -            |
| Fullstack 2              | V42          | PR #97, PR #99, PR #111, PR #114 `docs/decisions/api-style.md`                                  | -            |
| Fullstack 2 · Cloud 6    | V43          | PR #118, PR #119, PR #120, PR #122/#125, PR #124, PR #133, `README.md`                          | -            |
| Cloud 1                  | V44          | PR #141, PR #142, PR #144, PR #145, PR #152, PR #153, `docs/decisions/hosting.md`               | -            |
| Cloud 2                  | V45          | PR #165, PR #166/#167, PR #168, PR #169/#171, `docs/decisions/serverless.md`                    | -            |
| Fullstack 8              | V46          | PR #176, PR #177, PR #182, PR #187 `docs/security.md`                                           | -            |
| Fullstack 9              | V47          | PR #192, PR #193, PR #196, PR #200, PR #202 `docs/decisions/cms.md`                             | -            |
| Fullstack 6, 7           | V48          | PR #214, PR #215, PR #217, PR #218 `docs/performance.md`, PR #222 `docs/decisions/rendering.md` | -            |
| Fullstack 19             | V49          | PR #225, PR #234, PR #235, PR #236 `docs/ai-in-pipeline.md`, `docs/decisions/ai-granskning.md`  | -            |

## Vecka 38 – Ramverket och arbetssättet

**Kursmål:** Fullstack 4

### Vad jag förstått

Fullstack 4:

- Vi kör trunk-based development med PR:er (`README.md`, #4): `main` är den enda långlivade branchen, och allt arbete går via korta feature-brancher. GitFlow med en `dev`-branch valdes bort, eftersom ett extra lager brancher bara ger fler konflikter i ett team på fyra
- M0 (#4) satte arbetssättet innan någon kod fick mergas: PR- och issuemallar, CODEOWNERS och en skuldlista med 21 poster i `docs/debt.md`
- Vue-klienten (#24) fick Vitest, ESLint och Prettier från start, och turvyerna `/tours` och `/tours/:id` portades i #35. Till skillnad från React ligger mall, logik och stil i samma `.vue`-fil, och reaktiviteten kommer från `ref` i stället för `useState`

### Var det syns i mitt arbete

Fullstack 4: PR #4 (mallar, CODEOWNERS, branchstrategi i `README.md`, `docs/debt.md`), PR #24 (Vue-klienten), PR #35 (turvyerna)

### Kvar att förstå

CODEOWNERS kräver review av en ägare, men när alla fyra rör alla delar blir det samma sak som rulesetets krav på en review. När skulle det löna sig att dela upp ägarskapet per mapp?

### Siktar på VG

Nej.

## Vecka 39 – Routing, state och CI

**Kursmål:** Fullstack 5 · Cloud 3

### Vad jag förstått

Fullstack 5:

- Ingen global state behövdes än: varje vy hämtade sin egen data med `fetch`. Den första Pinia-storen kom i vecka 40 (#68), när inloggningen behövde delas mellan header, vyer och router

Cloud 3:

- `ci.yml` (#34, inte av mig) kör två jobb på varje PR mot `main`: _Kvalitet_ (lint, `format:check`, test) och _Bygg_ med `needs: quality`, så inget byggs av kod som inte klarat kontrollerna. Jobben tog 13 s och 12 s, och `npm ci` stod för 5 s av dem (`docs/pipeline.md`)
- Vitest failar när det inte finns några testfiler, så ett minimalt sanity-test behövdes innan pipelinen kunde bli grön (#34)
- Rulesetet på `main` stoppar merge utan PR, review och gröna checks

### Var det syns i mitt arbete

Fullstack 5: inget i vecka 39, se vecka 40 (PR #68)

Cloud 3: PR #34 (`.github/workflows/ci.yml`, inte av mig), PR #36 (`docs/pipeline.md`, inte av mig), PR #38 (indentering i `ci.yml`, skärmdumpar i PR-mallen)

### Kvar att förstå

_Bygg_ väntar på _Kvalitet_ fast bygget bara tar 12 s. När pipelinen växer, är det bättre att köra jobben parallellt och låta rulesetet kräva båda?

### Siktar på VG

Nej.

## Vecka 40 – TypeScript och kvalitetssäkring

**Kursmål:** Fullstack 3 · Cloud 5, 6

### Vad jag förstått

Fullstack 3:

- Typerna för `Guide`, `User`, `Tour` och `TourLog` ligger i ett eget workspace, `shared/` (#48), som både klient och API importerar. `/api/tours` skickar fler fält än en `Tour`, så de fick en egen typ, `TourEnriched` (#61), i stället för att `Tour` fick valfria fält
- `request` i `client/src/api.ts` (#63) gör alla anrop, fångar felen och returnerar ett `Result`, så en vy måste hantera felet innan den kommer åt datan
- Sessionsstoren `useSessionStore` (#68) håller användaren och sparar den i `localStorage`, så inloggningen överlever en omladdning. En global `beforeEach` skickar utloggade till `/login`, och inloggade kan inte öppna `/login`. Token flyttades senare till minnet (vecka 46, #182)

Cloud 5, 6:

- `npm run typecheck` (#60, inte av mig) kör `tsc` i pipelinen, så ett typfel gör PR:en röd
- Teststrategin (`docs/testing.md`, #74): ren logik testas som enhetstester och vyer som komponenttester med mockad `fetch`. Varje buggfix ur `docs/debt.md` får ett regressionstest. Ett av testerna för `elevationGain` (#69, inte av mig) var rött mot den gamla funktionen: `[100, null, 150]` gav 0, eftersom `null` blockerade jämförelsen. Efter fixen blir det 50

### Var det syns i mitt arbete

Fullstack 3: PR #48 (`shared/`), PR #61 (`TourEnriched`), PR #63 (`client/src/api.ts`), PR #68 (Pinia-store, route guards)

Cloud 5, 6: PR #74 (`docs/testing.md`), PR #71/#72 (komponenttester för vyerna), typecheck-steget i `.github/workflows/ci.yml` (PR #60, inte av mig)

### Kvar att förstå

Komponenttesterna mockar `fetch`, så de märker inte om API:et ändrar formen på svaret. Hur fångar vi det, med integrationstester mot API:et eller med typer som delas hela vägen?

### Siktar på VG

Nej.

## Vecka 41 – NoSQL och containrar

**Kursmål:** Fullstack 1 · Cloud 4

### Vad jag förstått

Fullstack 1:

- Turer, loggpunkter och foton flyttas till MongoDB som ett dokument per tur, medan `users` och `guides` stannar i Postgres (`docs/decisions/database.md`, #87). Gränsen går mellan det som skrivs en gång och alltid läses ihop, och det som många pekar på. `GET /api/tours` gjorde 201 databasfrågor (1 + 50 turer × 4) och svarade med ca 285 kB
- Loggpunkter och foton bäddas in, eftersom de alltid läses med turen och aldrig delas. Användare och guide refereras med id plus en liten ögonblicksbild av namnet, men aldrig `password_hash` eller `body_html`
- En tur med 39 punkter är ca 3,5 kB, och 16 MB-gränsen nås först vid ca 200 000 punkter. Blir en tur ändå för stor delas punkterna upp med bucket-mönstret (t.ex. 1 000 punkter per dokument), men det byggs inte nu
- `mongo:smoke` (#83) läser en tur från Postgres, gör om den till ett dokument och läser tillbaka den från Mongo. `/api/health` visar status för båda databaserna

Cloud 4:

- Compose (#88, inte av mig) startar Postgres, Mongo, API och klient. API:et har `depends_on` med `condition: service_healthy`, så det startar inte förrän databasernas healthchecks är gröna
- Inne i Docker-nätverket når API:et databasen på tjänstnamnet (`postgres:5432`), medan värden når den på `localhost:5433` (5433 för att inte krocka med en lokal Postgres). Compose läste först `DATABASE_URL` från `.env`, som pekar på localhost, så jag skrev in tjänstnamnen i compose (#92)
- Datan ligger i namngivna volymer (`utpost_pgdata`, `utpost_mongodata`), så den finns kvar efter `docker compose down`

### Var det syns i mitt arbete

Fullstack 1: PR #83 (`api/src/db/mongo.js`, health check, `mongo:smoke`), PR #87 (`docs/decisions/database.md`)

Cloud 4: PR #83 (Mongo-tjänsten i compose), PR #90 (Docker-avsnittet i `README.md`), PR #92 (databasadresser i compose)

### Kvar att förstå

Alla fyra tjänster ligger i samma compose-nätverk. Om API:et och databaserna hamnar på olika maskiner i molnet, vad ersätter tjänstnamnen och healthchecken i `depends_on`?

### Siktar på VG

Nej.

## Vecka 42 – GraphQL

**Kursmål:** Fullstack 2

### Vad jag förstått

Fullstack 2:

- Designa schemat (SDL) utifrån vyerna, inte tabellerna
- Fältresolvers som översätter från kolumnnamn (`length_km` → `lengthKm`)
- N+1-problemet och hur man mäter det (antal databasfrågor per operation i loggen)
- Mutation med en input-typ, och JWT i `context` (`UNAUTHENTICATED` utan token)
- När GraphQL ersätter REST och när det kompletterar

### Var det syns i mitt arbete

Fullstack 2: PR #97 (grund), PR #99 (resolvers, N+1-loggning), PR #111 (mutation, auth), PR #114 (`docs/decisions/api-style.md`)

### Kvar att förstå

Hur man löser N+1 i praktiken (DataLoader) och hur cache fungerar med GraphQL.

### Siktar på VG

Nej.

## Vecka 43 – GraphQL i klienten

**Kursmål:** Fullstack 2 · Cloud 6

### Vad jag förstått

Fullstack 2:

- DataLoader löser N+1 från vecka 42: TourList gick från 136 databasfrågor till 2
- urqls cache nycklas på fråga + variabler: samma tur igen ger inget nytt anrop, ett annat `id` gör det
- Migrera tur-loggar till MongoDB som inbäddade dokument, med ett skript som går att köra om (upsert + unikt index)

Cloud 6:

- Integrationstester mot riktiga databaser, med ett regressionstest som räknar frågor (2 med loader, 51 utan)
- Ett integrationsjobb i CI som kör testerna

### Var det syns i mitt arbete

Fullstack 2: PR #118 (mätning före), PR #119 (DataLoader), PR #120 (Mongo-migrering), PR #133 (`TourDetailView` med urql), `README.md` (B1, B4, B5)
Cloud 6: PR #122/#125 (integrationstester), PR #124 (integrationsjobb), `README.md` (B6, B7)

### Kvar att förstå

Inget just nu.

### Siktar på VG

Nej.

## Vecka 44 – Hosting och moln

**Kursmål:** Cloud 1

### Vad jag förstått

Cloud 1:

- Azure Container Apps: appen körs som en containerapp med fyra containrar (client, api, postgres, mongo) som sidecars, där bara client har ingress utåt. Den skalar till noll, och kallstarten mättes till ca 29 s
- OIDC mot Azure utan lösenord i GitHub: identiteten litar på miljön `azure-staging`, och GitHub har bara variabler på miljön, inga secrets

### Var det syns i mitt arbete

Cloud 1: PR #141 (konfiguration från miljön), PR #142 (`boot.js`, sha i `/api/health`), PR #144 (JWT-hemligheten ur koden och roterad), PR #145 (`web/` bort), PR #149/#151 (bootfix), PR #152 (`infra/azure/identity.sh`, bevis i `README.md`), PR #153 (`docs/decisions/hosting.md`, `README.md`)

### Kvar att förstå

Hur produktionsdatabaserna (Neon och MongoDB Atlas) kopplas in när sidecars försvinner.

### Siktar på VG

Nej.

## Vecka 45 – Serverless

**Kursmål:** Cloud 2

### Vad jag förstått

Cloud 2:

- Bildomskalningen är synkron och CPU-tung och blockerade event loopen i API:et. När den flyttades till funktionen `process-image` gick health max från 1447 ms till 30 ms i staging
- Flex Consumption skalar till noll och skalar ut per anrop. En kallstart tar ca 1 s, och en varm instans återanvänds men det är inte garanterat
- Inlåsning: logiken i `image.js` är portabel, men handlern, konfigurationen och deployen är Azure-specifika. Serverless Framework valdes bort eftersom v4 bara stöder AWS

### Var det syns i mitt arbete

Cloud 2: PR #165 (funktionen i Azure, nyckel till staging), PR #166/#167 (jobbet `deploy-function`), PR #168 (loggrad från pipelinen), PR #169/#171 (kallstart, `docs/decisions/serverless.md`)

### Kvar att förstå

Hur API:et kan slippa vänta på funktionen (kö i stället för synkront HTTP-anrop). Lokalt blev uppladdningen knappt snabbare.

### Siktar på VG

Nej.

## Vecka 46 – OWASP

**Kursmål:** Fullstack 8

### Vad jag förstått

Fullstack 8:

- Största risken var A01 Broken Access Control: routes för att ta bort och ändra saknade kontroll, så vem som helst kunde ta bort turer och ändra guider utan att logga in. Först skrevs tester som var röda (#176), sedan fixen (#177). Att testet är rött först visar att det verkligen fångar hålet, ett test som skrivs efteråt kan vara grönt även om det testar fel sak
- Klienten håller token i minnet (#182), inte i `localStorage`, eftersom ett skadligt skript kan läsa `localStorage` men inte minnet. Priset är att en omladdning loggar ut, vilket en refresh-token kan lösa
- Jobbet _Säkerhet_ i pipelinen (teamets PR #184) kör npm audit (sårbara paket), Trivy (sårbarheter och felkonfiguration i repot och api-imagen) och ZAP (kollar HTTP-svaren från appen, t.ex. saknade säkerhetsheaders). Ett fynd på high eller critical gör jobbet rött och blockerar merge, som när en gammal express gjorde det rött (#185)

### Var det syns i mitt arbete

Fullstack 8: PR #176 (röda tester), PR #177 (API:et lagat), PR #182 (token i minnet, skyddad route), PR #187 (`docs/security.md`)

### Kvar att förstå

Hur rate limiting på inloggningen görs i en större app: var den ska sitta (API:et, nginx eller Azure) och vilken gräns som är rimlig.

### Siktar på VG

Nej.

## Vecka 47 – Headless CMS

**Kursmål:** Fullstack 9

### Vad jag förstått

Fullstack 9:

- Guidernas text låg som `body_html` i Postgres och sattes in med `v-html`, som stoppar in all HTML som den är. Guiderna skrivs av redaktörer, så ett dåligt eller kapat redaktörskonto räcker för XSS. Nu är texten rich text i Contentful, och klienten bygger elementen själv från noderna (#193, #200), så ingen HTML stoppas in
- Management-nyckeln används bara av skripten för setup och migrering, aldrig av appen. Appen använder delivery för publicerat innehåll och preview för utkast. API:et cachar notiserna i upp till 60 s för att spara anrop, så utan webhook kan en ändring dröja en minut. Med webhooken (#196) anropar Contentful vårt API vid publicering, API:et tömmer cachen och nästa anrop hämtar det nya

### Var det syns i mitt arbete

Fullstack 9: PR #192 (CMS-lagret bakom API:et), PR #193 (rich text som data, förhandsgranskning), PR #196 (webhook), PR #200 (innehållstyp för guiderna, migreringsskript), PR #202 (`docs/decisions/cms.md`)

### Kvar att förstå

Guidernas text ligger nu också i Contentful, men notiserna kopplas fortfarande till en guide med strängen `guideSlug`. Borde det vara en referens till guidens entry i Contentful i stället, så att en felstavning inte kan hända?

### Siktar på VG

Nej.

## Vecka 48 – Rendering, prestanda och struktur

**Kursmål:** Fullstack 6, 7

### Vad jag förstått

Fullstack 6:

- CSR, SSR och SSG skiljer sig i var och när sidan ritas: i browsern vid varje besök, på servern vid varje besök eller en gång vid bygget. Med vår CSR ger `curl` mot en guide 511 byte tom HTML, och en guide som inte finns ger ändå 200. Vi behöll CSR (#222): guiden klarar budgeten och ingen hittar oss via Google än. SSG blir värt det först om guiderna ska hittas via sökmotorer, t.ex. vid lanseringen i Norge

Fullstack 7:

- gzip i nginx flyttade mest (#214). Nästan hela vikten var en enda okomprimerad bundle, och JavaScriptet gick från 144 till 58 kB (−60 %)
- Lazy routes ger en chunk per vy (#215), så varje route blir en modulgräns. Första besöket blev till och med 1–2 kB tyngre. `GuidesView` ligger kvar i huvudbundlen, eftersom dess `<h1>` är LCP-elementet och en lazy vy hade lagt en hämtning till före den

### Var det syns i mitt arbete

Fullstack 6: PR #222 (`docs/decisions/rendering.md`)

Fullstack 7: PR #214 (gzip), PR #215 (lazy routes), PR #217 (vendor-chunk), PR #218 (`docs/performance.md`)

### Kvar att förstå

Hur man får en riktig 404 för en guide som inte finns utan att byta till SSR. Kan nginx på något sätt känna till guiderna?

### Siktar på VG

Nej.

## Vecka 49 – AI i flödet

**Kursmål:** Fullstack 19

### Vad jag förstått

Fullstack 19:

- AI-granskningen är bara ett förslag. Den kommenterar men stoppar aldrig en merge (`docs/decisions/ai-granskning.md`). Modellen ser bara diffen, så på #234 hittade den 0 av våra 3 punkter: ett av felen låg i `migrate.js`, utanför diffen. "Inget att anmärka på" betyder alltså inte att PR:en är bra. Som krav hade 401-felen dessutom stoppat både #234 och #235
- Diffen skickas till Anthropic. Den raderas inom 30 dagar och används inte för träning, men vi har ingen zero data retention. En granskning kostar ca 60 öre
- Den genererade komponenten (#235): modellen gissade REST, cookie-inloggning och databasens fältnamn. Typen `Guide` som vi klistrade in ledde den fel, och schemat hade varit rätt sak att ge den. Varje anpassning blev en egen commit

### Var det syns i mitt arbete

Fullstack 19: PR #225 (workflow och skript), PR #234 (PR:en som granskades), PR #235 (genererad komponent), PR #236 (`docs/ai-in-pipeline.md`, `docs/decisions/ai-granskning.md`)

### Kvar att förstå

Blir granskningen bättre om modellen också får schemat och specen, och hur mycket kan vi skicka innan det kostar för mycket eller visar för mycket?

### Siktar på VG

Nej.
