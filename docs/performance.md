# Prestanda

_Skrivs i M10. Siffrorna kommer ur `npm run perf`: Lighthouse mot den körande appen, som en mobil på långsamt 4G. En mätning per rad, avrundad. Ni ska kunna säga vad ni ändrade, vilken siffra det flyttade och hur mycket – inte mäta samma sak fem gånger._

## Före

_Klistra in tabellen från `npm run perf -- --fore`, körd innan ni ändrade något. Filen `perf-fore.json` committas._

| Sida       | LCP   | CLS | JavaScript | Bilder | Totalt |
| ---------- | ----- | --- | ---------- | ------ | ------ |
| Startsidan | 0,8 s | 0   | 144 kB     | 0 kB   | 158 kB |
| En guide   | 2 s   | 0   | 144 kB     | 0 kB   | 152 kB |
| En tur     | 2 s   | 0   | 144 kB     | 0 kB   | 155 kB |

**Vad som är LCP-elementet på startsidan:** rubriken `<h1>` i guidelistan (`/` skickar vidare till `/guides`). Ingen bild: startsidan har inga bilder alls, så LCP väntar på JavaScriptet och GraphQL-svaret (#203).

## Optimeringarna

_Minst tre. En rad per ändring, mätt direkt efter den. "Siffran" är den ni ville flytta, inte alla._

| #   | Vad vi ändrade                                                                                                       | Siffran vi ville flytta                      | Före            | Efter                         | PR   |
| --- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | --------------- | ----------------------------- | ---- |
| 1   | gzip i nginx (`client/nginx.conf.template`): JS, CSS, JSON och SVG komprimeras, även proxade `/graphql`-svar         | JavaScript / totalvikt per sida (startsidan) | 144 kB / 158 kB | 58 kB / 73 kB (−60 % / −54 %) | #214 |
| 2   | Lazy routes (`client/src/router/index.ts`): alla vyer utom `GuidesView` laddas med `() => import()`, en chunk per vy | JavaScript per sida (efter gzip)             | 58 / 58 / 58 kB | 59 / 60 / 60 kB (+1–2 kB)     | #215 |
| 3   | Vendor-chunk: vue, urql och pinia i en egen fil (vite.config.ts)                                                     | JavaScript på startsidan (kB över nätet)     | 59 kB           | 58 kB                         | 217  |

## Efter

_Tabellen från den sista `npm run perf`, med procenten mot före-värdet._

## Budgeten

_Vad som står i `lighthouserc.json` under `assert`, i ord: vilka gränser, och varför just de. Vilka är `error` (stoppar en merge) och vilka är `warn`? Länk till en pipelinekörning där budgeten sa nej._

Gränserna gäller varje mätt sida, så den tyngsta sidan sätter dem. Vikterna är byte över nätet.

| Gräns                                       | Värde        | Nivå    | Varför                                                                                                                                                      |
| ------------------------------------------- | ------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Totalvikt (`total-byte-weight`)             | 170 000 byte | `error` | Strax över tyngsta sidan i före-mätningen (startsidan, 162 214 byte). Vikten är densamma i varje körning, så över gränsen betyder att någon lagt till något |
| JavaScript (`resource-summary:script:size`) | 155 000 byte | `error` | Strax över vår enda bundle (147 406 byte, samma på alla sidor)                                                                                              |
| CLS                                         | 0,1          | `error` | Ett hopp på sidan syns för alla. Vi ligger på 0                                                                                                             |
| LCP                                         | 2 500 ms     | `warn`  | Tiden beror på vilken maskin jobbet får, så den varnar bara                                                                                                 |

Labbets gränser (300 kB totalt, 150 kB JS) hade vår app klarat, JavaScriptet med bara 2,6 kB marginal. För att se budgeten säga nej satte vi först gränserna under vår nivå (140 000 och 130 000 byte): [den röda körningen](https://github.com/DaniilGurski/utpost/actions/runs/46014790803/job/140559044705), där steget Budgeten var rött med t.ex. `total-byte-weight` expected `<=140000`, found `162214` på startsidan.

Gränserna ovan är satta efter före-värdet. Efter optimeringarna sänks de till strax över där vi står då.

## Det vi lät vara

_En eller två saker ni såg men inte lagade, och varför. En flaskhals man känner till och har valt att leva med är också ett beslut._

- **Datan:** frågorna i GuidesView, GuideDetailView och TourDetailView hämtar bara fält som sidorna visar (`excerpt` används av GuideCard, `body` av detaljvyn). Inget att ta bort, så ingen ändring gjordes.
- **Renderingen:** `<h1>` i GuidesView ligger utanför alla laddningsgrenar och ritas så fort JavaScriptet körts, och startsidans LCP var redan 0,8 s. Att göra den snabbare kräver SSR/SSG, inte en liten ändring.
