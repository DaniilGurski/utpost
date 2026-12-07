# Beslutsdokument: AI-granskningen i pipelinen

_Ett av teamets beslutsdokument. Skrivs i M11. Högst en sida._

**Datum:** 2026-12-07
**Beslut:** AI-granskningen får kommentera på PR:ar, som ett förslag. Den får inte stoppa en merge eller ändra kod, och den är inte ett krav i rulesetet _main guard_.

## Bakgrund

En människa granskar varje PR innan den mergas. Det som redan stoppar en merge är kraven i _main guard_: Kvalitet (lint, format, tester, typkontroll), Bygg, Image, Säkerhet (npm audit, Trivy, ZAP) och Prestanda (Lighthouse-budget).

## Alternativ

|                                                                | Det vi valde: förslag (kommentar)                                       | Det vi valde bort: kontroll som kan stoppa en merge                   |
| -------------------------------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Vad steget får göra (kommentera, stoppa en merge, ändra kod)   | Kommentera                                                              | Kommentera och stoppa en merge                                        |
| Vad som händer när modellen har fel                            | Vi svarar på kommentaren med varför och går vidare                      | Ett falskt rött stoppar en korrekt PR tills någon tar bort kravet     |
| Vad som händer när tjänsten ligger nere eller nyckeln tar slut | Kommentaren säger att den inte kunde köras, och PR:en kan mergas ändå   | Ingen PR kan mergas                                                   |
| Vad det kostar oss (pengar, väntetid, uppmärksamhet)           | Ca 60 öre och en minut per push, och tiden det tar att läsa kommentaren | Samma pengar, plus väntan på jobbet och tid för att häva falska stopp |

## Motivering

Vår utvärdering i [`docs/ai-in-pipeline.md`](../ai-in-pipeline.md#utvärderingen) talar emot att låta modellen stoppa något. På [#234](https://github.com/DaniilGurski/utpost/pull/234) hittade den 0 av våra 3 punkter (2 missar, 1 oavgjord). Två av fyra AI-kommentarer den veckan sa bara att granskningen inte kunde köras (401): som krav hade den stoppat både #234 och #235. Som förslag kostar den nästan ingenting och skadar inte när den har fel.

## Vad som hade fått oss att byta

- Om den på minst 10 punkter från våra egna PR:ar har rätt i minst 8, utan ett enda falskt larm som hade stoppat en korrekt PR.
- Om den hittar en sorts fel som våra tester och människor har missat, till exempel en säkerhetsbugg som kom ut till staging.

## Konsekvenser

PR:ens granskare läser AI-kommentaren efter sin egen genomgång. Allt utanför diffen (schemat, specen, resten av koden), säkerhet och produktfrågor måste en människa fortfarande kontrollera själv. "Inget att anmärka på" betyder inte att PR:en är granskad.

**Skrivet av:** Daniil
