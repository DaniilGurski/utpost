# Teknisk motivering: Trivy på api-imagen

## Beslut

Jobbet _Säkerhet_ får stoppa en merge när Trivy hittar en sårbarhet på nivån HIGH eller CRITICAL i den byggda api-imagen som det finns en fixad version av, även när den sitter i basimagen och inte i vår kod. Sårbarheter utan fix och allt under HIGH släpps igenom.

## Vad den stoppar och vad den släpper igenom

Den ser allt som ligger i den färdiga imagen, också det som kom med basimagen `node:22-alpine`: Alpine-paket som OpenSSL och den npm som följer med Node. npm audit läser bara vår `package-lock.json` och ser inget av det. Två röda körningar i teamrepot:

- **PR #184, 15/11** ([körning 43742138286](https://github.com/DaniilGurski/utpost/actions/runs/43742138286)): 10 HIGH i npm:s egna beroenden (`brace-expansion`, `picomatch`, `sigstore` m.fl.) under `/usr/local/lib/node_modules/npm`, som `node:22-alpine` skickar med. npm audit var grön. Vi tog bort npm ur imagen (58d7f81), eftersom API:et startas med `node` och inte behöver npm för att köra.
- **`main`, 1/12** ([körning 46689956708](https://github.com/DaniilGurski/utpost/actions/runs/46689956708)): `libcrypto3` CVE-2026-124709 (HIGH, fixad i 3.5.9-r2) i Alpine-basen. Ingen kod hade ändrats: #217 var grön på sin PR och blev röd på `main` när CVE:n hade publicerats. Samma fynd stoppade sedan #218 ([körning 46692563549](https://github.com/DaniilGurski/utpost/actions/runs/46692563549)), en prestanda-PR utan koppling till säkerhet. Fixen, `apk upgrade` i `api/Dockerfile`, mergades 27 minuter senare (#221).

Den släpper igenom:

- sårbarheter som ingen har lagat än (`ignore-unfixed: true`). De filtreras bort innan rapporten skrivs, så de syns inte ens i loggen: en CRITICAL utan uppdatering ger `Total: 0` och ett grönt jobb, och inget påminner oss när uppdateringen väl kommer
- allt på nivån MEDIUM och LOW
- client-imagen (nginx), som aldrig skannas som image
- CVE:er som publiceras efter merge: imagen som redan kör på staging skannas inte igen förrän nästa push
- fel i vår egen kod, som är testernas och ZAP:s sak

## Alternativet vi valde bort

Att låta Trivy på imagen bara rapportera fynden i loggen utan att göra jobbet rött (`exit-code: "0"` i stället för `"1"`). Då hade bara npm audit och Trivy på repot kunnat stoppa en merge. Det hade någon i teamet kunnat välja: fynden i basimagen är inte vår kod, och 1/12 visade att en PR kan bli röd av något den inte rörde. Vi valde bort det för att båda gångerna image-skanningen blev röd (#184 och 1/12) låg fynden i basimagen, där varken npm audit eller Trivy på repot tittar. Om image-steget bara hade rapporterat hade jobbet varit grönt båda gångerna, och npm hade legat kvar i imagen med tio kända sårbarheter.

## Priset

- **Väntetid:** själva Trivy-steget tar 10–19 s (tre gröna körningar på `main` 7/12). Imagen byggs ändå för ZAP, så bygget kostar inget extra. _Säkerhet_ tar 2 min 46 s–3 min 13 s och kör parallellt med _Prestanda_ (2 min 39 s–2 min 50 s), så en PR blir knappt senare klar.
- **Falsklarm:** inga fynd som var fel, men fynd som inte var vår risk. CVE-2026-124709 är en DoS i QUIC, och vårt API använder inte QUIC. Ändå stod #218 still tills fixen var inne.
- **Underhåll:** tre rader som någon måste förstå: `apk upgrade` och borttagningen av npm i `api/Dockerfile`, och undantaget i `.trivyignore` med ett datum att titta igen. `apk upgrade` gör också bygget mindre reproducerbart: samma commit kan få olika paket beroende på vilken dag den byggs.
- **Pengar:** 0 kr. Trivy är öppen källkod och repot är publikt, så minuterna i Actions är gratis.

## Vad som hade fått mig att byta

Om imagen blir röd på `main` utan kodändring mer än två gånger på en månad, och minst en av gångerna inte går att fixa samma dag, sänker jag till CRITICAL eller låter image-steget bara rapportera i loggen (`exit-code: "0"`). Om `.trivyignore` får fler än fem undantag är nivån HIGH för strikt för oss: då stänger vi av kontrollen ett fynd i taget i stället för att ändra nivån. Åt andra hållet: om en sårbarhet som Trivy släppte igenom (utan fix, eller publicerad efter merge) når staging, lägger jag till en schemalagd skanning av den image som faktiskt kör.

## Dokumentationen jag läste

- [Trivy: Filtering](https://trivy.dev/latest/docs/configuration/filtering/) avgjorde tre rader i `ci.yml`: `severity: HIGH,CRITICAL`, `ignore-unfixed: true` och formatet på `.trivyignore` (ett id per rad, kommentarer med `#`).
- [trivy-action, README](https://github.com/aquasecurity/trivy-action) avgjorde `exit-code: "1"`: standardvärdet är 0, alltså att steget aldrig blir rött.

Det dokumentationen inte säger är vilken nivå vi ska stoppa på, och om en sårbarhet går att nå i vår app. Trivy jämför versionsnummer, så den vet inte att vi inte använder QUIC. Den nivån och den bedömningen fick vi göra själva, och de står i beslutet och i `.trivyignore`.
