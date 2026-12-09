# Teknisk motivering: Prestanda

## Beslut

Vi låter vikt (JavaScript och totalvikt) och CLS stoppa en merge när de går över gränser strax över dagens nivå, men inte LCP, som bara varnar.

## Vad den stoppar och vad den släpper igenom

Den stoppar om totalvikten för appen är för hög, om bygget innehåller för mycket Javascript eller om något har lagts till som gör att ett eller flera element på sidan hoppar/flyttar sig.

Röd körning: https://github.com/DaniilGurski/utpost/actions/runs/46014790803/job/140559044705

<Ett exempel på något kontrollen inte ser.>

## Alternativet vi valde bort

<Ett alternativ som någon i teamet hade kunnat välja, och varför ni inte gjorde det.>

## Priset

<Vad kontrollen kostar er: väntetid, falsklarm, underhåll, pengar.>

## Vad som hade fått mig att byta

<Vad som skulle behöva hända för att du byter till alternativet eller tar bort kontrollen.>

## Dokumentationen jag läste

Sidan: <länk till den officiella dokumentationssidan>
Läst: <datum>
Det som avgjorde: <vad sidan sa som avgjorde hur kontrollen är konfigurerad hos er>
Det den inte svarade på: <en sak du inte hittade svar på där>

## Underskrift

<Namn>, <datum>

Jag har skrivit det här själv och kan försvara det muntligt.
