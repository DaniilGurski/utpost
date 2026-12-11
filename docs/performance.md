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
| 3   | Vendor-chunk: vue, urql och pinia i en egen fil (`client/vite.config.js`)                                            | JavaScript på startsidan (kB över nätet)     | 59 kB           | 58 kB                         | #217 |

## Efter

_Tabellen från den sista `npm run perf`, med procenten mot före-värdet._

`npm run perf -- --runs 3` på `main` efter #214, #215 och #217 (medianen av tre körningar per sida):

| Sida       | LCP           | CLS | JavaScript    | Bilder | Totalt        |
| ---------- | ------------- | --- | ------------- | ------ | ------------- |
| Startsidan | 0,8 s         | 0   | 58 kB (−60 %) | 0 kB   | 72 kB (−54 %) |
| En guide   | 1,8 s (−10 %) | 0   | 60 kB (−58 %) | 0 kB   | 68 kB (−55 %) |
| En tur     | 2 s           | 0   | 60 kB (−58 %) | 0 kB   | 71 kB (−54 %) |

Förbättring mot `perf-fore.json`: 339 poäng. Vikterna föll med drygt hälften på alla tre sidorna. Tiderna rörde sig knappt, vilket är väntat: LCP-elementet är text, och tiden går till att köra JavaScriptet och vänta på GraphQL-svaret, inte till att hämta byte.

### Frågorna

**Vilken siffra i före-tabellen fick oss att välja just de tre, och vad valde vi bort?** JavaScript: 144 kB på varje sida, av 152–158 kB totalt. Nästan hela vikten var en enda bundle, och den gick okomprimerad över nätet. Därför gzip först (#214), sedan att dela upp bundlen så att varje sida bara laddar sin vy (#215) och att lägga ramverkskoden i en egen fil som kan ligga kvar i cachen mellan deployer (#217). Bilder valde vi bort direkt: kolumnen var 0 kB på alla sidor. Datan och renderingen tittade vi på men lät vara (se _Det vi lät vara_).

**Vilken av våra tre flyttade mest, och på vilken sida?** gzip (#214), på startsidan: JavaScript 144 → 58 kB (−86 kB, −60 %) och totalt 158 → 73 kB. De andra två flyttade första besöket med 1–2 kB åt vardera hållet. Lazy routes gav till och med 1–2 kB mer, eftersom varje sida nu hämtar en fil till.

**Vad är LCP-elementet på startsidan, och vad måste ha hänt innan det kan ritas?** Rubriken `<h1>` i `GuidesView` (`body > div#app > h1` före #241; nu `body > div#app > main.page > h1`, som App.vue lindar vyerna i), bekräftad i Lighthouse-rapporten. Före den kan ritas måste HTML:en hämtas (cirka 0,3 s till första byte), och sedan JavaScriptet laddas och köras så att Vue monterar appen, routern skickar `/` vidare till `/guides` och `GuidesView` renderas. Det är _Element render delay_, resten av tiden. Rubriken ligger utanför laddningsgrenarna, så den väntar inte på GraphQL-svaret. Därför ligger `GuidesView` kvar i huvudbundlen i #215: en lazy start-vy hade lagt en hämtning till framför LCP.

## Budgeten

_Vad som står i `lighthouserc.json` under `assert`, i ord: vilka gränser, och varför just de. Vilka är `error` (stoppar en merge) och vilka är `warn`? Länk till en pipelinekörning där budgeten sa nej._

Gränserna gäller varje mätt sida, så den tyngsta sidan sätter dem. Vikterna är byte över nätet. Gränserna är satta strax över _Efter_ (`npm run perf -- --runs 3`, se ovan).

| Gräns                                       | Värde       | Nivå    | Varför                                                                                                                                                                    |
| ------------------------------------------- | ----------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Totalvikt (`total-byte-weight`)             | 80 000 byte | `error` | Strax över tyngsta sidan efter optimeringarna (startsidan, 74 228 byte). Vikten är densamma i varje körning, så över gränsen betyder att någon lagt till något            |
| JavaScript (`resource-summary:script:size`) | 65 000 byte | `error` | Strax över tyngsta sidan (turen, 61 192 byte). Knappt 4 kB marginal: ett nytt bibliotek märks direkt                                                                      |
| CLS                                         | 0,1         | `error` | Ett hopp på sidan syns för alla. Högsta värdet i tre körningar i rad per sida var 0,002, så gränsen håller och får vara `error`                                           |
| LCP                                         | 2 500 ms    | `warn`  | Tiden beror på vilken maskin jobbet får (turen gav 1,9–2,1 s i tre körningar på samma kod). En gräns strax över hade blinkat, så den varnar bara och ligger kvar på 2,5 s |

**Vad som gör det rött:** att ta bort `gzip` i `client/nginx.conf.template` (JavaScriptet blir ~147 kB igen, över båda vikterna), eller att lägga till ett bibliotek på 4 kB gzippat, eller en bild på mer än ~6 kB på startsidan. Att något ritas in sent och trycker ner sidan (CLS över 0,1) gör det också rött. En långsammare LCP ger bara en varning.

Före optimeringarna låg gränserna på 170 000 byte totalt och 155 000 byte JavaScript, strax över före-värdet (162 214 och 147 406 byte).

Labbets gränser (300 kB totalt, 150 kB JS) hade vår app klarat, JavaScriptet med bara 2,6 kB marginal. För att se budgeten säga nej satte vi först gränserna under vår nivå (140 000 och 130 000 byte): [den röda körningen](https://github.com/DaniilGurski/utpost/actions/runs/46014790803/job/140559044705), där steget Budgeten var rött med t.ex. `total-byte-weight` expected `<=140000`, found `162214` på startsidan.

## Det vi lät vara

_En eller två saker ni såg men inte lagade, och varför. En flaskhals man känner till och har valt att leva med är också ett beslut._

- **Datan:** frågorna i GuidesView, GuideDetailView och TourDetailView hämtar bara fält som sidorna visar (`excerpt` används av GuideCard, `body` av detaljvyn). Inget att ta bort, så ingen ändring gjordes.
- **Renderingen:** `<h1>` i GuidesView ligger utanför alla laddningsgrenar och ritas så fort JavaScriptet körts, och startsidans LCP var redan 0,8 s. Att göra den snabbare kräver SSR/SSG, inte en liten ändring.
