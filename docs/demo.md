# Redovisning fredag 18/12

**Adress i molnet:** https://utpost-staging.politeriver-7b4ab2c4.swedencentral.azurecontainerapps.io · **Version:** `v1.0` (sha: …) · **Plats i ordningen:** … (lottas onsdag 16/12)
**Tid:** 12 min presentation + 8 min individuella följdfrågor

## Körschema

Reserven är skärmdumpar i [`docs/demo/`](demo/), en per rad. Samma filer ligger på skrivbordet på båda datorerna.

| Minut | Vad som visas | Vem | Reserv om molnet inte svarar |
|---|---|---|---|
| 0–2 | Utpost före och efter: TD-09 i [`docs/debt.md`](debt.md). `/tour/abc` kraschade sidan på `tour.logs.reduce`, i dag visar den ett felmeddelande | Daniil | [`demo/1-td09.png`](demo/1-td09.png) |
| 2–4 | Arkitekturen: skissen i [README](../README.md#arkitektur) | Douglas | Samma bild, ligger i repot |
| 4–5 | Moment a: guidelistan, sedan en guide med gångtid ([`docs/gangtid.md`](gangtid.md)) | Douglas | [`demo/3-guide.png`](demo/3-guide.png) |
| 5–6 | Moment b: en tur med loggar (GraphQL med DataLoader, loggarna i MongoDB) | Cristian | [`demo/4-tur.png`](demo/4-tur.png) |
| 6–7 | Moment c: logga in med det seedade kontot och skapa en tur live | Cristian | [`demo/5-skapa-tur.png`](demo/5-skapa-tur.png) |
| 7–8 | Moment e: profilen visar turen vi just skapade | Cristian | [`demo/6-profil.png`](demo/6-profil.png) |
| 8–10 | Ett beslut försvarat: hosting ([`docs/decisions/hosting.md`](decisions/hosting.md)). Valet, alternativet, priset | Garen | Beslutsdokumentet på GitHub |
| 10–12 | En känd brist vi släpper `v1.0` med: en omladdning loggar ut (rad 2 i [`docs/known-issues.md`](known-issues.md)), och varför den inte är kritisk | Daniil | [`docs/known-issues.md`](known-issues.md) |

Allt körs från en dator. Den som har raden tar musen. En andra dator står bredvid med samma flikar och skärmdumparna.

## Före start
- [ ] `/api/health` svarar och visar sha:n för `v1.0`
- [ ] Appen väckt minst tio minuter före vår tur (kallstarten tar ca 30 s, rad 4 i `known-issues.md`)
- [ ] Flikarna öppna, i ordning: `/tour/abc` · README (Arkitektur) · `/guides` · en tur · `/login` · `/profile` · `docs/decisions/hosting.md` · `docs/known-issues.md`
- [ ] Inloggad i en flik, utloggad i en annan. Den inloggade fliken laddas aldrig om: token ligger bara i minnet, så en omladdning loggar ut
- [ ] Det seedade kontots e-post och lösenord på en lapp vid datorn
- [ ] Reserven på skrivbordet: `docs/demo/*.png` på båda datorerna

## Om något går fel

Regeln för alla rader: försök en gång till, högst 15 sekunder, sedan reserven. Den som har raden bestämmer. Vi felsöker inte på scenen.

| Om | Då |
|---|---|
| Molnet svarar inte | Reserven för raden, och vi säger vad som skulle ha synts |
| Första anropet ger 502 | Kallstart: appen har somnat igen. Vänta 30 s en gång, sedan reserven |
| Inloggningen fungerar inte | Logga in igen med kontot på lappen. Misslyckas det två gånger: skärmdumparna för moment c och e, och vi går vidare |
| Något vi skapade före redovisningen är borta | Databaserna seedas om vid kallstart (rad 5 i `known-issues.md`). Demon bygger bara på seeddata och det vi skapar live |
| Datorn eller projektorn krånglar | Vi byter till den andra datorn, som har flikarna och reserven |
| Vi ligger efter i tid | Vid 4:30 ska moment a ha börjat, annars stryks moment e. Ligger vi fortfarande efter vid 6:00 stryks moment a också. Bara appmomenten stryks, aldrig skulden, arkitekturen, beslutet eller bristen |

## Generalrepet fredag 11/12
- Inför team: inget, vi körde inget generalrep
- Hur lång det blev: – min (mål 12)
- Vad responsen sa: –
- Vad vi ändrade i körschemat: –
- Reserven provad: nej
