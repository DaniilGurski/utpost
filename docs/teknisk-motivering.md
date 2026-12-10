# Teknisk motivering: Prestanda

## Beslut

Vi låter vikt (JavaScript och totalvikt) och CLS stoppa en merge när de går över gränser strax över dagens nivå (för totalvikten 80 000 byte/sida, JavaScript 65 000 byte och för CLS ett maxvärde på 0,1), men inte LCP, som bara varnar.

## Vad den stoppar och vad den släpper igenom

Den stoppar om totalvikten för appen är för hög, om sidan hämtar för mycket JavaScript eller om något har lagts till som gör att ett eller flera element på sidan hoppar/flyttar sig. Jobbet blev rött innan vi gjorde fixar, där budgeten var satt snävt med flit. Totalvikt för startsidan t.ex. förväntade sig ett maxvärde på 140 kB men fick ett resultat på drygt 162 kB. Efter detta tillämpade vi gzip, lazy routes och vendor-chunk där framför allt gzip krympte vikten. Körningen blev grön efter att vikterna minskats. Budgetgränserna sänktes även därefter för att passa de nya värdena.

Röd körning: https://github.com/DaniilGurski/utpost/actions/runs/46014790803/job/140559044705

Jobbet släpper igenom det som gör sidan långsammare, alltså tiden. Detta för att den endast varnar om LCP-värdet överskrider budgeten. I våra körningar översteg dock inte LCP-tiden vår budget så den varnade inte ens.

Eftersom jobbet inte tar hänsyn till cache ser det inte det som återkommande besökare upplever. Det mäter endast sidorna som vid ett första besök, med tom cache.

## Alternativet vi valde bort

En enkel sak hade varit att ändra `warn` till `error` även för LCP i `lighthouserc.json`, då hade ett för stort värde på LCP stoppat en merge. Att mäta LCP ger ett varierande resultat eftersom det ändras mellan körningar på samma sida (turen gav 1,9 – 2,1 s i tre körningar på samma kod, så en gräns på tiden hade kunnat bli röd utan att något ändrats) och beror på vilken maskin jobbet körs på. Eftersom vi vet att det största elementet endast är rubrik/text och ingen data webbläsaren behöver invänta GraphQL för är risken för en långsam sida liten just nu. Därför lät vi LCP varna och inte stoppa.

## Priset

Jobbet går parallellt med Säkerhet och är i regel lika långt, det kan alltså förlänga totaltiden med max några sekunder (2 min 49 sek mot 2 min 46 sek i senaste körningen). Eftersom repot är publikt kostar det heller inget i pengar då GitHub Actions på GitHubs egna servrar är gratis, läst 2026-12-10: https://docs.github.com/en/billing/concepts/product-billing/github-actions

Det som kostar för oss är underhåll. Vi ligger redan nära gränsen satt i budget för vår JavaScript så även en liten ändring kan göra jobbet rött. Att importera ett nytt bibliotek skulle spräcka budgeten mer ordentligt och medföra att vi behöver optimera ytterligare för att krympa vikt, eller att justera gränser för budgeten. Varje gång ett jobb blir rött krävs det att vi avgör om vikten ska minskas eller gränsen höjas. Ett pris är även att en relevant varning istället för ett stopp kan missas av utvecklare.

## Vad som hade fått mig att byta

Om LCP-tiden i guiden ligger över budgetens gräns på 2,5 sek i flera mätningar i rad överväger vi att låta LCP stoppa merge. Ett konsekvent högt LCP-värde kräver även ett större beslut än en liten fix, som att byta guidesidorna till SSG, och då räcker inte en varning eftersom det kan missas när ett viktigt beslut behöver tas. Hänvisning: `docs/decisions/rendering.md`.

Om det största elementet på sidan förändras från en rubrik till något som väntar på data (t.ex. en bild från GraphQL), blir LCP mer varierande och mer värd att stoppa på.

## Dokumentationen jag läste

Sidan: https://googlechrome.github.io/lighthouse-ci/docs/configuration.html

Läst: 2026-12-10

Det som avgjorde: Avsnittet assert: Nivåerna som varje mätvärde ska ha, där `warn` innebär att mätresultatet kontrolleras men stoppar inte en körning, medan `error` gör samma sak men körningen avslutas med felkod (inte 0) och stoppas. Därför kunde vi låta LCP varna och vikterna och CLS stoppa.

Det den inte svarade på: Vad som gäller när `lighthouserc.json` säger `numberOfRuns: 1` och vi anger `--numberOfRuns=3` på kommandoraden. Sidan säger att CLI-flaggor kan åsidosätta konfigurationen, men inte vad de åsidosätter eller vilket värde som vinner när filen och flaggan säger olika. Vi fick tre mätningar, men det visste vi från vår egen körning och inte från sidan.

## Underskrift

Douglas Netzel 2026-12-10

Jag har skrivit det här själv och kan försvara det muntligt.
