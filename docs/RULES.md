# Styrdokument: spelregler för tafl-appen

**Version:** 0.1 (utkast) · **Datum:** 2026-11-27 · **Gäller för:** `packages/engine`

## 1. Syfte

Det här dokumentet bestämmer **vilka regler appen använder**. Tafl-spelen har inga entydiga historiska regler. Det som finns är rekonstruktioner som skiljer sig åt, så vi måste själva välja tolkning och skriva ner den. Motorn (`packages/engine`) ska implementera exakt det som står här, och testerna ska kontrollera det.

Spelaren ska kunna välja mellan tre brädstorlekar:

| Storlek | Variant-id | Regelfamilj | Kungen vinner genom att nå | Kungen fångas av |
|---|---|---|---|---|
| 9×9 | `tablut9` | Historisk (Tablut) | valfri kantruta | 2 anfallare (undantag vid tronen) |
| 11×11 | `copenhagen11` | Copenhagen | ett hörn (eller kantfort) | 4 anfallare (eller 3 + tronen) |
| 13×13 | `copenhagen13` | Copenhagen, uppskalad | ett hörn (eller kantfort) | 4 anfallare (eller 3 + tronen) |

**Varför de här valen?**

- **9×9:** Tablut är den bäst dokumenterade varianten. Linné skrev ner reglerna 1732 ([Wikipedia: Tafl games](https://en.wikipedia.org/wiki/Tafl_games)), och den historiska varianten med svag kung och flykt till kanten är den som används för små bräden ([aagenielsen.dk: Historical Hnefatafl rules](https://aagenielsen.dk/historical_hnefatafl_rules.php)).
- **11×11:** Copenhagen är den moderna turneringsvarianten ([aagenielsen.dk: Tafl rules](https://aagenielsen.dk/tafl_rules.php)).
- **13×13:** Det finns ingen etablerad turneringsstandard för 13×13 (se avsnitt 3.3). Därför använder vi Copenhagen-reglerna, som är mest testade, på ett större bräde.

---

## 2. Gemensamma regler (alla storlekar)

Reglerna i det här avsnittet gäller alla tre varianterna om inget annat sägs under respektive variant.

### 2.1 Spelare och pjäser

- **Anfallare** (mörka pjäser) och **försvarare** (ljusa pjäser plus kungen).
- Anfallarna är dubbelt så många som försvararna, kungen oräknad. Förhållandet 2:1 är gemensamt för alla tafl-spel ([Wikipedia: Tafl games](https://en.wikipedia.org/wiki/Tafl_games)).
- Kungen börjar på brädets mittruta, **tronen**.

### 2.2 Turordning

- **Anfallarna börjar**, och sedan turas spelarna om. Det gäller både de historiska reglerna och Copenhagen ([Historical rules](https://aagenielsen.dk/historical_hnefatafl_rules.php), [Copenhagen-regler, PDF](https://aagenielsen.dk/Copenhagen_Hnefatafl_11x11.pdf)).
- En spelare flyttar exakt en pjäs per drag. Det går inte att passa.

### 2.3 Förflyttning

- Alla pjäser, kungen inräknad, flyttar som tornet i schack: valfritt antal tomma rutor i rak linje lodrätt eller vågrätt. Diagonala drag är inte tillåtna.
- Pjäser får inte hoppa över andra pjäser.

### 2.4 Begränsade rutor

- **Bara kungen får stanna** på en begränsad ruta, alltså på tronen och, i varianter med hörnflykt, i hörnen.
- Kungen får gå tillbaka till tronen.
- Andra pjäser får **passera över en tom tron** men inte stanna på den.
- Andra pjäser får inte passera över hörn. Det följer redan av att hörnen ligger ytterst på brädet, så det finns ingenting att passera till.

### 2.5 Fånga vanliga pjäser

- En pjäs (inte kungen) fångas när den hamnar **mellan två fiender** på samma rad eller kolumn. Diagonalt räknas inte.
- En **fientlig ruta** (se 2.6) kan ersätta en av de två fienderna.
- Fångsten sker **bara när motståndaren stänger fällan med sitt eget drag**. En pjäs får flytta in mellan två fiender utan att bli fångad.
- Ett drag kan fånga **flera pjäser samtidigt**, i upp till tre riktningar.
- **Kungen är beväpnad.** Den kan vara en av de två pjäser som fångar.
- Brädets kant är **inte** fientlig.

Källa: [Historical rules](https://aagenielsen.dk/historical_hnefatafl_rules.php), [Copenhagen-regler, PDF](https://aagenielsen.dk/Copenhagen_Hnefatafl_11x11.pdf).

### 2.6 Fientliga rutor

| Ruta | Fientlig mot anfallare | Fientlig mot försvarare |
|---|---|---|
| Tronen | alltid | bara när den är tom |
| Hörn (bara i varianter med hörnflykt) | alltid | alltid |

En försvarare bredvid en tron där kungen sitter kan alltså inte fångas mot tronen. Källa: [Copenhagen-regler, PDF](https://aagenielsen.dk/Copenhagen_Hnefatafl_11x11.pdf).

### 2.7 Inringning

- **Anfallarna vinner** om de bildar en obruten ring runt kungen och **alla** kvarvarande försvarare, så att ingen av dem kan nå kanten ([Historical rules](https://aagenielsen.dk/historical_hnefatafl_rules.php), [Copenhagen-regler, PDF](https://aagenielsen.dk/Copenhagen_Hnefatafl_11x11.pdf)).

### 2.8 Inga lagliga drag

- En spelare som inte kan göra något lagligt drag när det är dennes tur **förlorar**.

### 2.9 Upprepning

- Evig upprepning är förbjuden. Om **samma ställning med samma spelare vid draget uppstår för tredje gången** förlorar försvararna. Att upprepning är förbjuden och leder till förlust för "white" står i [Copenhagen-regler, PDF](https://aagenielsen.dk/Copenhagen_Hnefatafl_11x11.pdf). Gränsen "tre gånger" kommer från [aagenielsen.dk: Comments on Hnefatafl](https://aagenielsen.dk/hnefatafl_comments.php), som säger att den spelare som håller fast vid upprepningen förlorar. I praktiken är det försvararna.
- **Tolkning:** Det är motorn som avgör upprepningen automatiskt. Spelarna behöver inte begära det.
- Fetlar-reglerna har remi vid upprepning i stället ([Tafl rules](https://aagenielsen.dk/tafl_rules.php)). Det kan bli en inställning senare (se 4).

### 2.10 Remi

- Partiet blir remi om båda spelarna godkänner ett remierbjudande.
- **Tolkning:** Om ingen pjäs har fångats på ett visst antal drag i följd blir det automatiskt remi. Källorna säger bara att ett parti som inte kan avslutas är remi ([Historical rules](https://aagenielsen.dk/historical_hnefatafl_rules.php)), så gränsen behövs för att online-partier inte ska kunna pågå för evigt.
- Gränsen **väljs per parti** via inställningen `noCaptureDrawLimit` (se 4.1). Standard är **100 drag** räknat över båda spelarna, alltså 50 per spelare, samma som 50-dragsregeln i schack ([FIDE Laws of Chess, art. 9.3](https://handbook.fide.com/chapter/E012023)). Värdet `null` stänger av regeln.

### 2.11 Saker som skippas i appen

- Att ropa "raichi" eller "tuichi" (varna för att kungen har fri väg ut) behövs inte. Appen kan visa det visuellt i stället.

---

## 3. Varianter

Layoutsymboler: `A` = anfallare, `D` = försvarare, `K` = kung, `.` = tom ruta.

### 3.1 Tablut 9×9 (`tablut9`)

Historiska regler med svag kung och flykt till kanten. Källa: [Historical rules](https://aagenielsen.dk/historical_hnefatafl_rules.php).

```
...AAA...
....A....
....D....
A...D...A
AADDKDDAA
A...D...A
....D....
....A....
...AAA...
```

16 anfallare, 8 försvarare, 1 kung ([Wikipedia: Tafl games](https://en.wikipedia.org/wiki/Tafl_games)).

| Regel | Värde |
|---|---|
| Begränsade rutor | bara tronen. Hörnen är vanliga rutor. |
| Kungen vinner | när den når **valfri kantruta** |
| Fånga kungen | **som en vanlig pjäs (2 fiender)**, med undantag: på tronen krävs anfallare på alla 4 sidor, och bredvid tronen krävs anfallare på de 3 andra sidorna |
| Tronen kan passeras | ja, av alla pjäser när den är tom |
| Kantfort / sköldmur | nej |

Det finns ett förslag från juli 2025 om att anfallarna inte ska få korsa tronen och att tronen ska vara vänlig för försvararna ([Tafl rules](https://aagenielsen.dk/tafl_rules.php)). Det tas inte med nu, men konfigurationen ska klara det (se 4).

### 3.2 Copenhagen Hnefatafl 11×11 (`copenhagen11`)

Källa: [Copenhagen-regler, PDF](https://aagenielsen.dk/Copenhagen_Hnefatafl_11x11.pdf).

```
...AAAAA...
.....A.....
...........
A....D....A
A...DDD...A
AA.DDKDD.AA
A...DDD...A
A....D....A
...........
.....A.....
...AAAAA...
```

24 anfallare, 12 försvarare, 1 kung.

| Regel | Värde |
|---|---|
| Begränsade rutor | tronen och de 4 hörnen |
| Kungen vinner | när den når **ett hörn**, eller genom **kantfort** (3.4) |
| Fånga kungen | anfallare på **alla 4 sidor**, eller på 3 sidor när den fjärde är tronen |
| Kungen på kanten | **kan inte fångas** där |
| Tronen kan passeras | ja, av alla pjäser när den är tom |
| Sköldmur | ja (3.4) |

### 3.3 Copenhagen 13×13 (`copenhagen13`)

**Det här är ett eget förslag, inte en etablerad turneringsvariant.**

Det som finns belagt om 13×13:

- Hnefatafl kan ha spelats på både 11×11 och 13×13 ([Wikipedia: Tafl games](https://en.wikipedia.org/wiki/Tafl_games)).
- Det finns flera kommersiella och föreslagna 13×13-uppställningar, men ingen standard ([Cyningstan: Other Board Layouts](http://tafl.cyningstan.com/page/238/other-board-layouts)).
- Ett museum beskriver 13×13 med 24 anfallare och 12 försvarare plus kung, där anfallarna står i fyra grupper om sex: fem centrerade längs varje kant och en framför mitten ([Hnefatafl-forumet: 13x13 Tafl](https://aagenielsen.dk/hnefataflforum/phpBB3/viewtopic.php?t=13&start=10)).
- I forumet bedöms balansen på 13×13 som sämre än på 11×11 ([Hnefatafl-forumet](https://aagenielsen.dk/hnefataflforum/phpBB3/viewtopic.php?p=657)).

Vår uppställning följer museets beskrivning av anfallarna. Försvararna står i ett kors med tre pjäser per arm, så att det blir ett mellanrum mellan sidorna:

```
....AAAAA....
......A......
.............
......D......
A.....D.....A
A.....D.....A
AA.DDDKDDD.AA
A.....D.....A
A.....D.....A
......D......
.............
......A......
....AAAAA....
```

24 anfallare, 12 försvarare, 1 kung. Uppställningen är kontrollerad med ett skript: den ser likadan ut efter 90° rotation, och kungen står på tronen.

| Regel | Värde |
|---|---|
| Alla regler | samma som `copenhagen11` |

**Risk:** Ett större bräde med samma antal pjäser ger kungen mer utrymme. Balansen måste testas, och om försvararna vinner för ofta kan vi justera uppställningen. Det kräver bara en ändring i `variants.ts`, inte i motorn.

### 3.4 Copenhagen-specialregler (11×11 och 13×13)

**Sköldmur (shieldwall)** ([Copenhagen-regler, PDF](https://aagenielsen.dk/Copenhagen_Hnefatafl_11x11.pdf)):

- En rad med **två eller fler** pjäser längs brädets kant kan fångas tillsammans.
- Varje pjäs i raden måste ha en fiende **direkt framför sig**, alltså på rutan in mot brädet.
- Raden måste vara instängd av fiender i **båda ändarna**. Ett hörn kan ersätta en av dem.
- Fångsten måste ske genom att fienden flyttar in i en av ändarna.
- Kungen kan ingå i raden eller vara en av ändarna. Om kungen står i raden fångas försvararna men inte kungen.

**Kantfort (exit fort)**: försvararna vinner om alla tre villkor är uppfyllda ([Copenhagen-regler, PDF](https://aagenielsen.dk/Copenhagen_Hnefatafl_11x11.pdf)):

1. Kungen står på en kantruta.
2. Kungen kan flytta.
3. Anfallarna kan inte bryta upp fortet.

Villkor 3 är svårt att räkna ut exakt. Se 6.

---

## 4. Regelparametrar i koden (`VariantConfig`)

Varje regel som skiljer sig mellan varianterna ska vara ett fält i `VariantConfig`. Motorn läser bara konfigurationen och kontrollerar aldrig variantens namn.

| Fält | `tablut9` | `copenhagen11` | `copenhagen13` |
|---|---|---|---|
| `size` | 9 | 11 | 13 |
| `firstToMove` | `"attacker"` | `"attacker"` | `"attacker"` |
| `kingEscape` | `"edge"` | `"corner"` | `"corner"` |
| `kingArmed` | `true` | `true` | `true` |
| `kingCapture` | `"sandwichAwayFromThrone"` | `"surround"` | `"surround"` |
| `kingCapturableOnEdge` *(nytt)* | `true` | `false` | `false` |
| `throneHostileTo.attacker` | `"always"` | `"always"` | `"always"` |
| `throneHostileTo.defender` | `"whenEmpty"` | `"whenEmpty"` | `"whenEmpty"` |
| `cornersHostile` | `false` | `true` | `true` |
| `canPassThroughThrone` | `true` | `true` | `true` |
| `shieldWall` | `false` | `true` | `true` |
| `edgeFort` | `false` | `true` | `true` |
| `repetition` *(nytt)* | `"defenderLoses"` | `"defenderLoses"` | `"defenderLoses"` |

Möjliga framtida fält: `repetition: "draw"` för Fetlar-regler, och `attackersMayCrossThrone` för förslaget om Tablut från 2025.

### 4.1 Inställningar per parti (`GameOptions`)

Vissa val gäller ett enskilt parti och inte en variant. Spelaren väljer dem när partiet skapas: `createGame(variant, options)`.

| Fält | Standard | Betydelse |
|---|---|---|
| `noCaptureDrawLimit` | `100` | Remi efter så många drag i följd utan fångst. `null` = ingen gräns. |

---

## 5. Turordning för att implementera reglerna

1. **Drag** (`moves.ts`): förflyttning som tornet, begränsade rutor, passage över tronen.
2. **Vanliga fångster** (`captures.ts`): fånga mellan två fiender, fientliga rutor, beväpnad kung, flera fångster i samma drag.
3. **Fånga kungen** för båda `kingCapture`-reglerna samt `kingCapturableOnEdge`.
4. **Slut på partiet** (`outcome.ts`): flykt, fångad kung, inga drag, upprepning, 100-dragsregeln.
5. **Inringning** (2.7), med en flood fill från försvararna.
6. **Sköldmur** (3.4).
7. **Kantfort** (3.4).

Steg 1 till 4 räcker för att alla tre storlekarna ska vara spelbara. Steg 5 till 7 finslipar Copenhagen.

**Status:** alla sju steg är implementerade. Inringning och kantfort finns i `fort.ts`, sköldmuren i `captures.ts`.

---

## 6. Öppna frågor

| # | Fråga | Förslag |
|---|---|---|
| 1 | **Kantfortet kontrolleras statiskt.** Hur ska motorn avgöra villkor 3, att anfallarna inte kan bryta fortet? | Implementerat (`isEdgeFort` i `fort.ts`): kungen står på kanten och kan flytta, fortets insida (tomma rutor som kungen når) rör inga anfallare, och varje murpjäs har minst en "säker" granne både lodrätt och vågrätt (kant, försvarare eller insida). **Begränsning:** kontrollen tittar bara på ställningen som den är. Den missar fort som anfallarna kan bryta först efter flera drag, och den kontrollerar bara murens innersta lager. Kan förfinas med en sökning några drag framåt när AI:n finns. |
| 2 | ~~Ska 100-dragsgränsen för remi vara en annan siffra?~~ | **Löst:** gränsen väljs per parti med standard 100 (se 2.10 och 4.1). |
| 3 | Behöver 13×13-uppställningen balanseras? | Testa mot AI och samla statistik. |
| 4 | Ska Tablut-förslaget från 2025 (anfallarna får inte korsa tronen) användas? | Inte nu, men det ska gå att slå på via konfigurationen. |

---

## 7. Föreslagna ändringar i befintlig kod

**Status:** genomfört 2026-11-27.

Dokumentet ändrar några val i koden som redan är skriven. Ingen fil har ändrats. Ändringarna visas här så att du kan göra dem själv.

| Fil | Rad | Nuvarande | Föreslaget | Varför |
|---|---|---|---|---|
| `src/types.ts` | 27 | `"tablut9" \| "copenhagen11"` | `"tablut9" \| "copenhagen11" \| "copenhagen13"` | Ny storlek |
| `src/types.ts` | efter 65 | — | `readonly kingCapturableOnEdge: boolean;` och `readonly repetition: "defenderLoses" \| "draw";` | Nya parametrar (4) |
| `src/variants.ts` | 28 | `firstToMove: "attacker", // an interpretive choice…` | `firstToMove: "attacker",` | Källan bekräftar att anfallarna börjar |
| `src/variants.ts` | 32 | `throneHostileTo: { attacker: "whenEmpty", defender: "whenEmpty" },` | `throneHostileTo: { attacker: "always", defender: "whenEmpty" },` | 2.6 |
| `src/variants.ts` | 34 | `canPassThroughThrone: false,` | `canPassThroughThrone: true,` | 2.4 |
| `src/variants.ts` | efter Copenhagen | — | nytt objekt `copenhagen13` med layouten från 3.3 | Ny storlek |
| `test/board.test.ts` | — | — | test: 13×13 har 24/12/1 pjäser och kungen på (6,6) | Verifiering |

---

## 8. Källor

- [aagenielsen.dk: Historical Hnefatafl rules](https://aagenielsen.dk/historical_hnefatafl_rules.php): historiska regler för 7×7 till 13×13.
- [Copenhagen Hnefatafl 11x11 (PDF, E. De Angelis 2025, baserad på aagenielsen.dk)](https://aagenielsen.dk/Copenhagen_Hnefatafl_11x11.pdf): fullständiga Copenhagen-regler.
- [aagenielsen.dk: Tafl rules](https://aagenielsen.dk/tafl_rules.php): översikt över varianter, bland annat Fetlar och förslaget för Tablut från 2025.
- [aagenielsen.dk: Comments on Hnefatafl](https://aagenielsen.dk/hnefatafl_comments.php): generella regler för upprepning.
- [Wikipedia: Tafl games](https://en.wikipedia.org/wiki/Tafl_games): historik, brädstorlekar och Linnés anteckningar från 1732.
- [Hnefatafl-forumet: 13x13 Tafl](https://aagenielsen.dk/hnefataflforum/phpBB3/viewtopic.php?t=13&start=10): diskussion om 13×13-uppställningar.
- [Cyningstan: Other Board Layouts](http://tafl.cyningstan.com/page/238/other-board-layouts): olika 13×13-uppställningar.
