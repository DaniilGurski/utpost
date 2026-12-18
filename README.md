# Utpost

Plattform för friluftsdestinationer. Redaktionella guider, användarnas egna turer och bilder.

## Kom igång

Du behöver:

- **Docker** med Compose (`docker compose`)
- **Node 22**, bara för sätt 2 nedan. Versionen står i `.nvmrc`, så `nvm use` eller `fnm use` väljer rätt. Det är samma version som i Dockerfilerna och i CI.
- **`jq`**, bara för token-exemplet under [Skapa en testanvändare](#skapa-en-testanvändare)

Kopiera först `.env.example` till `.env`. `.env` committas aldrig.

```bash
cp .env.example .env
```

Fyll sedan i egna värden för `POSTGRES_USER`/`POSTGRES_PASSWORD` och `MONGO_USER`/`MONGO_PASSWORD`. Det är lokala databaser, så du hittar på värdena själv. Skriv in samma användarnamn och lösenord i `DATABASE_URL` och `MONGO_URL` (byt ut `<user>:<pw>`). De två raderna används bara när koden körs lokalt (sätt 2). I Docker bygger compose egna adresser av `POSTGRES_*` och `MONGO_*`.

Resten av `.env.example` kan stå kvar som det är lokalt. Du behöver inga nycklar från någon i teamet:

- `JWT_SECRET` har ett dev-värde som bara gäller på din dator. Värdet i molnet är ett annat (se [Konfiguration och hemligheter](#konfiguration-och-hemligheter-m6)).
- Contentful-variablerna (`CONTENTFUL_*`, `CMS_WEBHOOK_SECRET`) är tomma, och då är CMS:et avstängt: appen kör, utan notiser.
- `IMAGE_FUNCTION_URL`/`IMAGE_FUNCTION_KEY` gäller bildfunktionen. Utan den kör appen, men bilduppladdning svarar 502. Se [Bildfunktionen lokalt](#bildfunktionen-lokalt).

Det finns två sätt att köra Utpost. Båda använder samma compose-fil (`docker-compose.yml`).

### 1. Allt i Docker

Kräver bara Docker. Klienten, API:et, Postgres och MongoDB startar med ett kommando:

```bash
docker compose up --build

# i en annan terminal, när allt har startat:
docker compose exec api node src/db/seed.js           # fyller Postgres med testdata
docker compose exec api node src/db/migrate-logs.js   # kopierar turloggarna till MongoDB (Tour.logs i GraphQL)
```

API-imagen har inget `npm` (det tas bort av säkerhetsskäl, se `api/Dockerfile`), därför körs skripten med `node` direkt.

Kör alltid med `--build` efter ändringar i en Dockerfile eller i koden, annars körs en gammal image.

Client-imagen byggs i två steg (multi-stage): `node:22-alpine` bygger klienten och `nginx:1.27-alpine` serverar `dist/`. Nginx skickar också `/api/` och `/graphql` vidare till API:et.

| Client-image                                      | Storlek (`docker image ls`, DISK USAGE) |
| ------------------------------------------------- | --------------------------------------- |
| Före: ett steg, `node:22-alpine` + `vite preview` | 626 MB                                  |
| Efter: multi-stage, `nginx:1.27-alpine`           | 73,8 MB                                 |

### 2. Databaserna i Docker, koden lokalt

Bra när du utvecklar och vill ha hot reload. Kräver Node 22 (se ovan). Kontrollera att `DATABASE_URL` och `MONGO_URL` i `.env` har dina användarnamn och lösenord.

```bash
docker compose up -d postgres mongo
npm install

npm run seed           # fyller Postgres med testdata
npm run migrate:logs   # kopierar turloggarna till MongoDB (Tour.logs i GraphQL)
npm run dev            # API:et och klienten med hot reload
```

Postgres är publicerad på 5433 (inte 5432) för att inte krocka med en lokalt installerad Postgres. MongoDB är publicerad på 27017. Har du en egen MongoDB igång på den porten, stoppa den först.

I båda fallen ligger appen på http://localhost:3001 och API:et på http://localhost:4000.

### Stoppa och börja om

```bash
docker compose down      # stoppar och tar bort containrarna, datan ligger kvar
docker compose down -v   # tar även bort databasernas volymer: tomma databaser nästa gång
```

Postgres och MongoDB skapar användaren bara första gången, när volymen är tom. Har du bytt lösenord i `.env`, eller kört en äldre version av repot på samma dator, finns de gamla volymerna kvar (`utpost_utpost_pgdata`, `utpost_utpost_mongodata`) och inloggningen misslyckas. Kör då `docker compose down -v` och starta igen. Glöm inte seed efteråt.

### Bildfunktionen lokalt

Bildbearbetningen är en Azure Function i `functions/` (M7). Den behövs bara om du ska ladda upp bilder.

1. Installera [Azure Functions Core Tools](https://learn.microsoft.com/azure/azure-functions/functions-run-local) (kommandot `func`).
2. Starta den:

```bash
cd functions && npm install && cd ..
cp functions/local.settings.example.json functions/local.settings.json   # om filen inte finns
npm run dev:functions   # func start, på http://localhost:7071
```

Lokalt behövs ingen nyckel, så `IMAGE_FUNCTION_KEY` får vara tom. API:et i Docker når funktionen via `host.docker.internal`. Det fungerar inte på Linux: kör API:et med sätt 2 (`npm run dev:api`) i stället.

### Skapa en testanvändare

Registrera en användare direkt mot API:et. Svaret innehåller en JWT (`token`) och användaren.

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "test1234", "displayName": "Test User"}'
```

För att använda token i anrop mot GraphQL (kräver `jq`):

```bash
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "test1234", "displayName": "Test User"}' | jq -r .token)

curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"query": "{ __typename }"}'
```

Finns e-postadressen redan svarar API:et `409`. Logga då in med `POST /api/auth/login` (`email` + `password`) i stället, så får du en ny token.

### Det här var oklart på en färsk klon

README:n testades av någon som inte skrev den: en färsk klon, bara README:n, inga frågor till teamet. Det här fastnade hen på. Allt är åtgärdat ovan.

- `docker compose exec api npm run seed` misslyckades: API-imagen har inget `npm`.
- `localhost:4000` svarade inte i sätt 1, eftersom API:ets port inte var publicerad i compose. Alla `curl`-exempel mot 4000 misslyckades.
- En kommentar påstod att `.env` pekar på tjänstnamnen (`postgres:5432`), men den pekar på `localhost`. Det stod inte heller att `DATABASE_URL`/`MONGO_URL` behöver samma lösenord som `POSTGRES_*`/`MONGO_*`.
- Gamla Docker-volymer från en tidigare klon återanvändes, så nya lösenord i `.env` gick inte att logga in med. Det stod inte hur man börjar om.
- `npm run migrate:logs` saknades i stegen, så `Tour.logs` i GraphQL blev tom.
- Node-versionen stod bara i text, det fanns ingen `.nvmrc`.
- `jq` krävdes men stod inte bland förutsättningarna.
- Det stod inte vilka variabler i `.env.example` som behövs lokalt, eller om man måste be någon om nycklar. Bildfunktionen lokalt beskrevs inte alls.
- Texten sa att dubbletter vid registrering saknade felhantering, men API:et svarar redan `409`.

## Struktur

- `api/` – Express + Postgres (Drizzle)
- `client/` – Vue + Vite, den nya appen på http://localhost:3001. Det är här du jobbar.
- `shared/` – `@utpost/shared`, delade TypeScript-typer (API-kontraktet) som både `api` och `client` importerar
- `infra/azure/` – staging i Azure Container Apps (se [Deploy](#deploy))

## Arkitektur

```mermaid
flowchart LR
  user([Webbläsare])

  subgraph aca["Azure Container Apps: en app, fyra containrar"]
    client["client<br/>nginx + Vue"]
    api["api<br/>Express, REST + GraphQL"]
    pg[("Postgres<br/>användare, guider, turer")]
    mongo[("MongoDB<br/>turloggar")]
  end

  fn["Bildfunktion<br/>Azure Functions"]
  cms["Contentful<br/>CMS, guidetexter och notiser"]

  subgraph gh["GitHub"]
    ci["GitHub Actions<br/>CI/CD"]
    ghcr["ghcr.io<br/>images"]
  end

  user -->|HTTPS| client
  client -->|"/api, /graphql"| api
  api --> pg
  api --> mongo
  api -->|bildmått| fn
  api -->|hämtar innehåll| cms
  cms -.->|webhook vid publicering| api

  ci -->|bygger images| ghcr
  ci -->|"merge till main: byter image (OIDC)"| aca
  ci -->|lägger upp koden| fn
```

- **Klienten och API:et** kör i samma Container App. Bara `client` (nginx) nås utifrån, och den skickar `/api/` och `/graphql` vidare till `api` på `localhost`.
- **Databaserna** kör i staging som containrar i samma app, utan volym: varje kallstart ger tomma databaser som API:et seedar. I produktion blir det Neon och MongoDB Atlas, se [`docs/decisions/hosting.md`](docs/decisions/hosting.md).
- **Bildfunktionen** körs i Azure Functions och **Contentful** ligger utanför appen. Utan dem kör appen ändå, men utan bilduppladdning och utan CMS-innehåll.
- **Pipelinen** beskrivs i [Deploy](#deploy) och [`docs/pipeline.md`](docs/pipeline.md).
- **Lokalt** kör samma client, api, Postgres och MongoDB i Docker Compose (se [Kom igång](#kom-igång)).

## Arbetssätt

### Så ser ett vanligt arbetsflöde ut

```bash
# 1. Skapa branchen från din issue på GitHub (Development-sektionen) och checka ut den
git commit --allow-empty -m "chore: #<id> init"
git push origin HEAD          # 2. Skapa sen en draft-PR på GitHub
# 3. Jobba, committa och pusha ofta
npm run lint && npm run format:check && npm run typecheck && npm run test -- --run
# 4. Allt grönt? Markera PR:en som ready for review, och merga till main efter review
```

Brancher ska vara korta: små PR:er mergas snabbt, så vi får färre konflikter och slipper långa brancher som glider isär från `main`.

### Git

1. **Branch:** skapa en branch från en issue på GitHub (under _Development_-sektionen) och följ instruktionerna där.
2. **Init-commit:** gör en tom commit innan du börjar jobba:
   `git commit --allow-empty -m "chore: #<id> init"`
3. **Draft-PR:** skapa en draft-PR för branchen på GitHub, så att teamet kan följa arbetet.
4. **Pusha ofta:** `git push origin HEAD`
5. **Commits:** använd conventional commits (`typ: beskrivning`):
   - `feat`: något nytt
   - `fix`: buggfix
   - `docs`: dokumentation (markdown)
   - `chore`: organisation och justeringar som inte lägger till något nytt
6. **Ready for review:** kör lint, `format:check`, typkontrollen och testerna (`npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run test -- --run`). Fixa allt som är rött innan du markerar PR:en som ready.

### Kommunikation

- Vi når varandra i vår Discord-kanal.
- Fastnar du på en uppgift? Skriv på Discord så snart du kan.

## Workspaces

Repot är ett npm-workspace med `api`, `client` och `shared`. Alla paket delar en `node_modules` och en `package-lock.json` i roten.

- Kör `npm install` bara i roten, aldrig inne i en workspace-mapp. Annars riskerar vi en extra lockfil.
- Scripten för `client` (lint, test, format) körs direkt från roten, du behöver inte ange workspace.
- Lägg till ett beroende i en workspace med `--workspace` (eller `-w`):
  `npm install <paket> -w client` (`-D` för dev-beroenden)
- Övriga scripts i en workspace: `npm run <script> -w <api|client>`.
- Genvägar i roten: `npm run dev:client`, `npm run dev:api`.

### Lint (ESLint)

```bash
npm run lint        # hitta problem
npm run lint:fix    # fixa det som går automatiskt
```

### Typkontroll (TypeScript)

```bash
npm run typecheck    # vue-tsc i client/ och tsc i api/
```

Körs även i CI (jobbet `Kvalitet`), så typfel stoppar PR:en.

### Tester (Vitest)

```bash
npm run test              # watch-läge, kör om vid ändringar
npm run test -- --run     # kör en gång och avsluta
```

Lägg testfiler bredvid koden de testar, t.ex. `Foo.test.js`.

### Prettier

```bash
npm run format:check    # kolla formatering
npm run format:write    # formatera om filerna i src/
```

Tips: aktivera "format on save" i editorn så slipper du köra det för hand.

## Branchstrategi

Vi använder **trunk-based development med pull requests**. Strategin är ny för oss och vi vill testa den.

- `main` är den enda långlivade branchen. Vi har ingen `dev`-branch.
- Allt arbete sker i korta feature-brancher som mergas till `main` via PR.
- Varför: det tar bort ett lager av komplexitet, vilket passar ett litet team på 4 personer. Genom att merga oftare undviker vi också konflikter och synkroniseringsproblem mellan brancherna.
- Vi använder ändå PR:er (även som drafts) så att teamet kan följa en features framsteg under dagen.

## Mätning före/efter (M5)

### B1:

Före M5: När man navigerar från Turer till Guider och tillbaka syns två POST /graphql för turlistan, ett per besök, eftersom gql() gör ett nytt fetch varje gång vyn monteras.
Efter M5: När man navigerar från Turer till Guider och tillbaka syns bara ett POST /graphql för turlistan, eftersom urqls cache svarar på det andra besöket.
Turdetalj (`TourDetails`): första besöket på en tur ger ett POST /graphql, att gå tillbaka till listan och öppna samma tur igen ger inget nytt, en tur med annat `id` ger ett nytt POST (cachen nycklas på fråga + variabler).

B2:
Tog bort `distanceM` från `type Tour` i schemat och körde `npm run typecheck` (kör codegen först):

```
Error 0: Cannot query field "distanceM" on type "Tour".
    at client/src/views/TourDetailView.vue:5:9
```

Codegen stannar vid första frågan som inte validerar, så `ToursView` (som också använder `distanceM`) syns först när `TourDetailView` är fixad.

### B3:

Två vyer:

- ToursView använder `Turer` query
- TourDetailView använder `TourDetails`

### B4:

```graphql
query TourList {
  tours {
    id
    title
    distanceM
    user {
      displayName
    }
    guide {
      title
    }
    photos {
      id
    }
  }
}
```

Före: [graphql] TourList: 136 databasfrågor, 126 ms
Efter: 2 för varje

### B5:

`npm run migrate:logs` skriver ett dokument per tur i MongoDB med loggpunkterna inbäddade i `logs`.
Skriptet går att köra om (`replaceOne` med upsert + unikt index på `tour_id`) och avslutar med felkod om antalen inte stämmer.
`Tour.logs` i GraphQL läser nu MongoDB; `tour_logs` i Postgres ligger kvar för REST och den gamla klienten.

Första körningen:

```
Postgres: 201 turer, 5769 rader i tour_logs
MongoDB: 200 nya dokument, 1 ersatta
MongoDB: 201 dokument, 5769 loggpunkter i tours-samlingen
Verifierat
```

Andra körningen (inget nytt skapas):

```
Postgres: 201 turer, 5769 rader i tour_logs
MongoDB: 0 nya dokument, 201 ersatta
MongoDB: 201 dokument, 5769 loggpunkter i tours-samlingen
Verifierat
```

### B6:

Regressionstestet: "tours returns 50 tours with their user in 2 database queries, not 51"
Loader bortkopplad: 51 queries

### B7:

PR tog 50s, main tog 44s
Required checks:

- Quality
- Integration
- Build
- Image

## Konfiguration och hemligheter (M6)

### B1:

`npm ci`-tiden före och efter att `web/` togs bort finns i [`docs/pipeline.md`](docs/pipeline.md#b1-web-bort).

### B2:

nginx-mallen `client/nginx.conf.template` har raden `proxy_pass http://${API_UPSTREAM};` (för både `/api/` och `/graphql`). Värdet kommer från `API_UPSTREAM`:

| Miljö   | `API_UPSTREAM`   | Var det sätts                                   | Resultat i `default.conf`           |
| ------- | ---------------- | ----------------------------------------------- | ----------------------------------- |
| Compose | `api:4000`       | `docker-compose.yml`, tjänsten `client`         | `proxy_pass http://api:4000;`       |
| Azure   | `localhost:4000` | `infra/azure/staging.yaml`, containern `client` | `proxy_pass http://localhost:4000;` |

I Azure kör api som sidecar i samma app och delar `localhost` med client. I compose är `api` tjänstnamnet i nätverket.

Kontroll i compose:

```
docker compose exec client grep proxy_pass /etc/nginx/conf.d/default.conf
    proxy_pass http://api:4000;
    proxy_pass http://api:4000;
```

### B3:

Den gamla JWT-secret låg hårdkodad i `api/src/config.js` och är bränd. Nu läses den från `JWT_SECRET`, och standardvärdet i koden är ett dev-värde som bara används på våra egna maskiner.

```
git log --oneline -S 'utpost-super-secret'
65be1bf docs: add b3 for m6
1f35a64 feat: create mongo client
4a92f71 Initial commit
```

`4a92f71` lade till värdet och `1f35a64` tog bort det ur koden. `65be1bf` är README:n själv, som citerar strängen i kommandot ovan. Ingen kod använder värdet.

Värdet i Azure skapas av `infra/azure/create-staging.sh` med `openssl rand -hex 32` och sparas bara som secret (`jwt-secret`) i Container Appen, som api-containern läser som `JWT_SECRET`.

## I molnet (M6)

### B4:

```
curl -s https://utpost-staging.politeriver-7b4ab2c4.swedencentral.azurecontainerapps.io/api/health
{"postgres":"ok","mongodb":"ok","sha":"d1a6778f8ecdbb7d5222c28fb0b3eaa9882e507f"}

git rev-parse main
d1a6778f8ecdbb7d5222c28fb0b3eaa9882e507f
```

### B5:

Staging: https://utpost-staging.politeriver-7b4ab2c4.swedencentral.azurecontainerapps.io

```
az containerapp logs show --name $APP --resource-group $RG --container api --tail 30
{"TimeStamp": "2026-10-31T18:24:50.02143", "Log": "Connecting to the container 'api'..."}
{"TimeStamp": "2026-10-31T18:24:50.17498", "Log": "Successfully Connected to container: 'api' [Revision: 'utpost-staging--0000003', Replica: 'utpost-staging--0000003-7d965f5f98-ps8z8']"}
{"TimeStamp": "2026-10-31T18:16:32.4169665+00:00", "Log": "F boot: v\u00e4ntar p\u00e5 Postgres (1/30): connect ECONNREFUSED 127.0.0.1:5432"}
{"TimeStamp": "2026-10-31T18:16:34.420722+00:00", "Log": "F boot: v\u00e4ntar p\u00e5 Postgres (2/30): connect ECONNREFUSED 127.0.0.1:5432"}
{"TimeStamp": "2026-10-31T18:16:36.4619283+00:00", "Log": "F boot: tom databas - seedar"}
{"TimeStamp": "2026-10-31T18:16:37.7119216+00:00", "Log": "F Seed klar: 12 anv\u00e4ndare, 40 guider, 200 turer, 5799 loggpunkter."}
{"TimeStamp": "2026-10-31T18:16:38.0870524+00:00", "Log": "F Postgres: 200 turer, 5799 rader i tour_logs"}
{"TimeStamp": "2026-10-31T18:16:38.0871048+00:00", "Log": "F MongoDB: 200 nya dokument, 0 ersatta"}
{"TimeStamp": "2026-10-31T18:16:38.0929462+00:00", "Log": "F MongoDB: 200 dokument, 5799 loggpunkter i tours-samlingen"}
{"TimeStamp": "2026-10-31T18:16:38.0929799+00:00", "Log": "F Verifierat"}
{"TimeStamp": "2026-10-31T18:16:38.9908376+00:00", "Log": "F REST listening: http://localhost:4000"}
{"TimeStamp": "2026-10-31T18:16:38.9908803+00:00", "Log": "F GraphQL listening: http://localhost:4000/graphql"}
```

## Deploy

Staging: https://utpost-staging.politeriver-7b4ab2c4.swedencentral.azurecontainerapps.io

### Automatiskt vid merge

Varje merge till `main` kör två oberoende deployjobb sist i `.github/workflows/ci.yml`:

- **`Deploy → Azure staging`** byter image på `api` och `client` till commitens tagg (`sha-<7 tecken>`), väntar tills `/api/health` svarar med samma sha och röktestar `/graphql` genom nginx. Vi bygger och pushar aldrig images från egen dator.
- **`Deploy → Azure Functions`** (M7) lägger upp `functions/` i bildfunktionens function app och röktestar `process-image`. Appen skapades en gång för hand med `infra/azure/skapa-funktion.sh`. Jobbet skapar ingenting, det lägger bara upp ny kod i appen som variabeln `AZURE_FUNCTION_APP` på miljön `azure-staging` pekar ut. Funktionsnyckeln finns inte i GitHub: jobbet hämtar den ur Azure med sin OIDC-identitet och maskerar den i loggen.

Jobben beskrivs i [`docs/pipeline.md`](docs/pipeline.md), och varför vi valde Azure i [`docs/decisions/hosting.md`](docs/decisions/hosting.md).

### Vilken commit kör?

```bash
curl -s https://utpost-staging.politeriver-7b4ab2c4.swedencentral.azurecontainerapps.io/api/health
git rev-parse main   # ska vara samma som "sha"
```

Appen skalar till noll mellan passen. Första anropet efter en paus tar ca 30 s, och nginx svarar 502 tills api:et är uppe. Databaserna är tomma efter varje kallstart och seedas om (`SEED_ON_START=1`).

### Rollback

Kräver `az`-inloggning med åtkomst till resursgruppen. Kör en äldre image (taggen finns i GHCR):

```bash
az containerapp update --name utpost-staging --resource-group $RG \
  --container-name api --image ghcr.io/daniilgurski/utpost-api:sha-<förra> \
  --revision-suffix rollback-1
```

Gör samma sak för `client` (`utpost-client`) om klienten också ska tillbaka. Nästa merge till `main` tar staging framåt igen. Ett suffix går bara att använda en gång, så nästa rollback blir `rollback-2`.

### Sätta upp staging från början

Bara för den som har Azure-åtkomst, och behövs bara om appen är borta:

```bash
SHA=$(git rev-parse main) ./infra/azure/create-staging.sh   # appen ur staging.yaml + nya secrets
./infra/azure/identity.sh                                    # OIDC för GitHub, skriver ut variablerna
```

`identity.sh` skriver ut kommandon som skapar GitHub-miljön `azure-staging` med sex variabler. Det finns inga secrets i GitHub: jobbet loggar in med OIDC.

Bildfunktionen skapas en gång med `REPO=<ägare>/<repo> RG=$RG CONTAINER_APP=utpost-staging ./infra/azure/skapa-funktion.sh`. Skriptet skriver ut kommandot som sätter den sjunde variabeln, `AZURE_FUNCTION_APP`, på `azure-staging`.
