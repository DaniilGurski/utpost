# Beslutsdokument: rendering

_Ett av teamets beslutsdokument. Skrivs i M10. Högst en sida. Frågan är var guidesidorna ska ritas: i browsern som i dag (CSR), på servern för varje besök (SSR) eller en gång vid bygget (SSG). Ni ska inte bygga om Utpost i Nuxt – ni ska kunna försvara valet._

**Datum:** 2026-12-01
**Beslut:** Guidesidorna ritas även i fortsättningen i browsern (CSR), som resten av appen: nginx skickar samma tomma `index.html` för varje adress och Vue hämtar guiden via GraphQL. Vi valde bort SSG för guiderna.

## Bakgrund

`curl` mot `/guide/gamla-sjorundan-40` i staging ger 511 byte HTML: `<title>Vite App</title>`, en tom `<div id="app"></div>` och en script-tagg, ingen titel eller text från guiden. En guide som inte finns (`/guide/finns-inte-alls`) ger också 200, eftersom nginx svarar med `index.html` på allt och först Vue i browsern vet att guiden saknas. En sökmotor som inte kör JavaScript ser alltså 40 likadana tomma sidor.

## Alternativ

Spiken `spike/nuxt-guider/` i labbrepot visar samma guider mot samma API: `ssr: false` (CSR), `swr: 60` (SSR med cache) och `npm run generate` (SSG).

|                                           | Det vi valde: CSR                                                          | Det vi valde bort: SSG                                                                                                       |
| ----------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Var sidan ritas, och när                  | I besökarens browser, vid varje besök, efter att JavaScriptet körts        | I bygget, en gång per guide; servern skickar en färdig fil                                                                   |
| Vad som står i HTML:en från servern       | Tom `<div id="app">`, `<title>Vite App</title>`                            | Guidens titel, text och bild, med rätt `<title>`                                                                             |
| När syns en ändring redaktören publicerat | Direkt: webhooken tömmer API:ets cache (M9), annars inom 60 s              | Först efter ett nytt bygge; webhooken måste starta det i stället för att bara tömma cachen                                   |
| Vad det kostar oss                        | Inget nytt. Priset är en tom sida tills JavaScript och GraphQL-svar kommit | Ett bygge per publicering som läser alla 40 guider ur API:et, ett nytt byggsteg och en andra kodbas (Nuxt) bredvid `client/` |

SSR (en container till som ritar varje besök, med `swr: 60` en sida som kan vara upp till en minut gammal) är det tredje alternativet. Vi valde bort det också: det kostar mest drift för samma vinst som SSG ger 40 guider.

## Motivering

Guiderna är redaktionellt innehåll som alla ser likadant, så de är det enda i appen där SSR eller SSG alls ger något. Turerna och uppladdningen är inloggade och personliga, och de ska ritas i browsern oavsett. Utpost har i dag inga besökare från sökmotorer, och `docs/performance.md` visar att CSR räcker för användarna: guiden har LCP 1,8 s och 60 kB JavaScript på en mobil på långsamt 4G, under budgetens 2,5 s. Att få in Nuxt för en sida som redan klarar sig vore en andra kodbas att underhålla för en vinst ingen märker.

## Vad som hade fått oss att byta

1. **Lanseringen i Norge.** Ska nya besökare hitta guiderna via Google behöver HTML:en innehålla guidens titel och text, och en saknad guide ge 404. Då byter vi guidesidorna till SSG.
2. **En siffra i `docs/performance.md`:** om guidens LCP ligger över budgetens 2,5 s (varningen i Prestanda) i flera mätningar i rad. Växer antalet guider från 40 till hundratals, så att bygget per publicering blir för långt, väljer vi SSR med `swr` i stället för SSG.

## Konsekvenser

- **Staging i Azure:** inget ändras. Containerappen kör samma nginx-image med statiska filer, ingen ny container och inget nytt byggsteg.
- **Webhooken från CMS:et (M9):** räcker som den är. Den tömmer API:ets cache, och nästa besökare hämtar den nya texten. Med SSG hade den behövt starta ett bygge och en deploy.
- **Inloggningen:** påverkas inte. Hela appen ritas i browsern, så token och inloggat läge hanteras på ett ställe. Med SSR hade servern behövt veta vem som är inloggad, eller lämna de sidorna åt browsern.
- **Det vi lever med:** `<title>Vite App</title>` och 200 för en guide som inte finns. Titeln kan sättas från Vue utan att byta rendering, men en riktig 404 kräver att servern känner till guiderna.
