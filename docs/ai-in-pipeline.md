# AI i flödet

_Skrivs i M11. Här står vad ni har kopplat in, hur ofta det har rätt och vilka regler ni har för det. Underlaget är era egna PR:ar, inte labbens. Ni ska kunna säga när ni litar på kommentaren och när ni inte gör det – med exempel._

## Vad vi kopplade in

Jobbet _AI-granskning (förslag)_ i `.github/workflows/ai-review.yml` körs på varje ny PR och varje push till den (inte från forkar). Det skickar diffen under `client/src`, `api/src` och `functions/src` (utom `client/src/gql`, högst 1 500 rader) till `claude-opus-5-5` och postar svaret som en kommentar. Det får bara läsa koden och kommentera (`contents: read`, `pull-requests: write`) och blir aldrig rött, så det är inte ett krav i _main guard_.

En granskning av [#234](https://github.com/DaniilGurski/utpost/pull/234) (214 rader diff) kostade `Tokens: 4281 in, 2117 ut`. Med $4 per miljon in och $20 per miljon ut blir det ca $0,06, ungefär 60 öre.

## Vad vi skickar, och till vem

Diffen ovan, alltså vår källkod (inga `.env`-filer eller secrets), och granskningsprompten skickas till Anthropics API. Läst 2026-12-07:

| Fråga                   | Svar                                                                        | Källa                                                                                                                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sparas det?             | Ja, en tid                                                                  | [Anthropic: How long do you store my organization's data?](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data)                                                   |
| Hur länge?              | Raderas inom 30 dagar. Flaggas det mot användarpolicyn: upp till 2 år       | Samma sida                                                                                                                                                                                                |
| Tränas modeller på det? | Nej, inte som standard (bara om vi själva skickar feedback eller godkänner) | [Anthropic: Is my data used for model training?](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training), [Commercial Terms](https://www.anthropic.com/legal/commercial-terms) |

Vi har inte _zero data retention_: det kräver ett avtal med Anthropic ([dokumentationen](https://platform.claude.com/docs/en/build-with-claude/zero-data-retention)).

## Utvärderingen

På [#234](https://github.com/DaniilGurski/utpost/pull/234) svarade granskningen "Inget att anmärka på". Vi hade skrivit tre egna punkter i [#231](https://github.com/DaniilGurski/utpost/issues/231) innan vi läste den, och de är raderna nedan. [#235](https://github.com/DaniilGurski/utpost/pull/235) fick ingen granskning alls (401, nyckeln godtogs inte).

| PR                                                      | Punkten i några ord                                                        | Träff / miss / oavgjord | Varför                                                                                                            | Vad vi gjorde                 |
| ------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| [#234](https://github.com/DaniilGurski/utpost/pull/234) | 0 eller negativ längd ger "ca 0 min" eller "ca -1 h -15 min"               | miss                    | Att `length_km` saknar en check syns i `api/src/db/migrate.js`, utanför diffen. Modellen ser bara diffen          | Noterat, inte rättat i M11    |
| [#234](https://github.com/DaniilGurski/utpost/pull/234) | Okänd svårighetsgrad räknas som lätt, och jämförelsen är skiftlägeskänslig | oavgjord                | Följer regel 2 i `docs/gangtid.md`. Om okänt ska räknas som svårt är en produktfråga som modellen inte kan avgöra | Låter det vara, enligt specen |
| [#234](https://github.com/DaniilGurski/utpost/pull/234) | "h" och "min" läses dåligt av en skärmläsare                               | miss                    | Rätt men liten. Modellen tog inte upp den                                                                         | Sparat till senare            |

**Vad hade granskningen fel om?** Den var tyst på #234: det den inte såg (schemat utanför diffen, specen) kunde den inte anmärka på. "Inget att anmärka på" betyder alltså inte att det inte finns något att hitta.

**Vad gör vi när vi inte håller med, och vem avgör?** PR:ens författare svarar på kommentaren med varför. Den mänskliga granskaren avgör.

**Vad kostar det, och är det värt det på en PR med bara text?** Ca 60 öre per granskning (se ovan). En PR med bara text, som den här, granskas inte alls: diffen under kodmapparna är tom, så den kostar 0 kr. Billigt, men hittills fann den 0 av våra 3 punkter.

## Våra regler

1. Vi skriver våra egna punkter i _M11: före_ innan vi läser AI-kommentaren.
2. PR:ens författare svarar på varje punkt: rättat, eller inte och varför.
3. När vi inte håller med modellen avgör den mänskliga granskaren.
4. Modellen godkänner, mergar eller avgör aldrig, och aldrig frågor om säkerhet eller produkten.

## Den genererade komponenten

_En Vue-komponent i ert Utpost som en språkmodell skrev först och ni sedan gjorde till er egen._

`NewTourView.vue` på `/tours/new`: en inloggad användare loggar en ny tur. API:et hade redan mutationen `createTour`, men ingen sida i klienten använde den.

|                                                    |                                                                                                                                                    |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prompten                                           | Ordagrant [nedan](#prompten), i en ny chatt på claude.ai                                                                                           |
| Commiten med den genererade koden, orörd           | [`1a4e0bb`](https://github.com/DaniilGurski/utpost/commit/1a4e0bbf8297b0c26e1dc58d533bc795ec130698): `feat: #230 generated NewTourForm, untouched` |
| PR:en med anpassningarna                           | _länkas när PR:en är öppnad_                                                                                                                       |
| Det vi ändrade, och varför (tre saker räcker)      | Fem commits, en per fråga i labbens granskningsmeny: [se nedan](#det-vi-ändrade-och-varför)                                                        |
| Det modellen gissade som inte stämde med vårt repo | REST i stället för GraphQL, cookie-inloggning, databasens fältnamn och numeriska id: [se nedan](#det-modellen-gissade-fel)                         |

### Prompten

Modellen fick se prompten och två bitar ur repot, inklistrade under den: funktionen `createTour` ur `api/src/data/tours.js` (databaslagret, inte GraphQL-typen `CreateTourInput`) och typen `Guide` ur `shared/src/index.ts`. Inget annat: inte schemat, inte `client/src`, inte routern eller hur inloggningen fungerar.

```text
Skriv en Vue 3-komponent för Utpost, en webbapp där vandrare hittar
leder (guider) och loggar sina turer.

Komponenten är en sida där en inloggad användare registrerar en ny tur.
Fälten: titel, när turen startade, distans, vilken guide turen följde
(valfritt) och anteckningar (valfritt). När turen är sparad ska
användaren hamna på turens sida.

Använd TypeScript. Svara med hela komponenten i en fil.

createTour funktionen:
export const createTour = async ({ userId, guideId, title, startedAt, distanceM, notes }) => {
  const result = await query(
    `insert into tours (user_id, guide_id, title, started_at, distance_m, notes)
     values ($1,$2,$3,$4,$5,$6) returning *`,
    [userId, guideId || null, title, startedAt, distanceM, notes],
  );
  return result.rows[0];
};

Guide typen:
type Guide = {
  id: number;
  slug: string;
  title: string;
  region: string;
  difficulty: string;
  length_km: number; // NOTE: should be double precision
  body_html: string;
  hero_image: string | null;
  published: boolean;
  author_id: number | null;
  updated_at: string;
};
```

### Det vi ändrade, och varför

En commit per anpassning, var och en svarar på en av labbens fem frågor. Diffen från modellens kod: `git diff 1a4e0bb <sista commiten> -- client/src/views/NewTourView.vue`.

| Fråga       | Commit                                                             | Ändringen                                                                                                                                                                                                                                            |
| ----------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Data        | [`ff1c4bb`](https://github.com/DaniilGurski/utpost/commit/ff1c4bb) | `fetch` mot gissade REST-adresser byttes mot `useQuery` och `useMutation` med `graphql()` ur `../gql`, och modellens handskrivna typer mot de genererade. Filtret på `published` blev kvar: `guides` ger även opublicerade guider.                   |
| Säkerhet    | [`f57b645`](https://github.com/DaniilGurski/utpost/commit/f57b645) | Modellen trodde på cookies (`credentials: "include"`) och status 401. Vi skickar en Bearer-token via `urql.ts` och API:et svarar `UNAUTHENTICATED`. Routen fick `requiresAuth` (UX), och vid `UNAUTHENTICATED` skickas användaren till inloggningen. |
| Tillstånd   | [`3107c82`](https://github.com/DaniilGurski/utpost/commit/3107c82) | Guidelistan följer våra vyers ordning: fel, `Laddar...`, tomt, innehåll. Modellen visade laddning som en avstängd `<select>` och saknade tomt läge.                                                                                                  |
| Formulär    | [`900c54b`](https://github.com/DaniilGurski/utpost/commit/900c54b) | "Avbryt" gjorde `router.back()`. Efter inloggningen är föregående sida `/login`, som vakten gör om till `/guides`, och från en länk utifrån lämnar man Utpost. Nu en länk till `/tours`.                                                             |
| Tangentbord | [`9f3552f`](https://github.com/DaniilGurski/utpost/commit/9f3552f) | Enter på ett ogiltigt formulär visade felen men fokus stod kvar. Nu flyttas fokus till första felaktiga fältet, och `aria-describedby` sätts bara när felet finns.                                                                                   |

### Det modellen gissade fel

- **REST i stället för GraphQL.** `fetch("/api/guides?published=true")` och `POST /api/tours`. Adresserna finns faktiskt i API:et, men `?published=true` är påhittad, och klienten ska hämta data på ett sätt (TD-13, #17).
- **Inloggningen.** Cookie-session och `res.status === 401`. Utpost har en Bearer-token, så anropet hade gått utan inloggning.
- **Typerna, på grund av det vi klistrade in.** `Guide` ur `shared` är databasraden (`length_km`, `body_html`, numeriskt `id`), inte GraphQL-typen (`lengthKm`, id som sträng). Modellen byggde vidare på den och skrev egna typer för `Tour` och anropet. Lärdom: det vi visar modellen kan också leda fel. Schemat i `api/src/graphql/schema.js` hade varit rätt sak att klistra in.
- **Var användaren kom ifrån.** `router.back()` utgår från att föregående sida är en sida i Utpost som är värd att gå tillbaka till.

Det modellen gjorde rätt utan att bli tillsagd: km i formuläret räknas om till heltal meter, lokal tid från `datetime-local` skickas som ISO, `userId` skickas inte från klienten, ingen `v-html`, `<label for>` på varje fält och ett riktigt `<form>`.
