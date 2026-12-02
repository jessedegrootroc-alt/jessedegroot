# Webjoy-huisstijl op deze site

**Bron van de stijl:** de huisstijl-zip (`docs/huisstijl-bron/`, uit `/v2`) en [BLOG-STIJL.md](BLOG-STIJL.md) voor alles wat leest.
`public/tokens.css` is de tokenset uit die bron en blijft ongewijzigd. De **layout** van de site (kop, kaarten, artikel, voet) is die van de vorige versie;
alleen kleur, letter, vorm, knoppen, beweging en smileys zijn van de huisstijl. De eerdere donkere "Night"-stijl en de eerste blogguide zijn vervangen.

## Bestanden

| Bestand | Wat |
|---|---|
| `public/tokens.css` | Kleuren, vormen, letters en curves van de huisstijl. Niet aanpassen. |
| `public/styles.css` | De layout, gebouwd op die tokens. |
| `public/assets/logo/`, `assets/smileys-v2/` | Logo en smileys uit de zip. Logo niet verkleuren, nooit kleiner dan 20px. |
| `docs/huisstijl-bron/` | De originele css, `v2.tsx` en overzicht uit de zip, om iets in op te zoeken. |
| `tools/design-audit.js` | Meet afwijkingen in de browser (zie onderaan). |

## De regels die er het zwaarst toe doen

1. **Crème is de pagina, wit is inhoud, donker is het uitroepteken.** Nooit een witte pagina.
2. **Oranje is een vorm, nooit tekst.** Het zit in de smiley van de knop, de punt tussen metagegevens, de voortgangsbalk, de lijn bij een citaat en de actieve kop in de inhoudsopgave. Haal het oude blauw niet terug.
3. **Links zijn inkt met een streep eronder.** Geen linkkleur. Focus is `--focus` (`#D36F3D`), geen oranje.
4. **De hoofdknop is de zwarte pil** met de smiley in een rond vlak, die bij aanwijzen `-11deg` kantelt. De lichte knop (transparant, rand `--lijn`) is secundair; in een donker vlak is de knop wit.
5. **Eén schaduw** (`0 4px 16px rgba(0,0,0,.04)`) en alleen waar iets zweeft. Verder geen kaders.
6. **Kleine tekst** gebruikt `--tekst-twee`. `--zacht` (62%) is er alleen voor tekst van 18px of groter.

## Vorm, ruimte en letter

- Ronding: `--rond` 38,4px (hoofdkaart, paneel, foto), `--rond-klein` 25,6px (kaarten), `--rond-beeld` 12px (beeld, code, aandachtsblok), knoppen en chips volledig rond.
- Ruimte: 4pt-raster, alleen 4 · 8 · 12 · 16 · 20 · 24 · 32 · 36 · 48 · 64 · 80 · 96 · 128 (`--sp-*`).
- Bediening: elk aanraakvlak minstens 44 × 44; hoofdknop en velden 48.
- Letter: Google Sans Flex 400/500 (700 alleen voor `<strong>`), JetBrains Mono voor labels in hoofdletters (normale spatiëring), Caveat hooguit één keer.
  Koppen zijn strak gespatieerd: −.04em vanaf 40px, −.03em voor 20–32px, −.02em voor intro's en kaartkoppen.
- Artikel: 19px met regelafstand 1.6, kolom van 592px (ongeveer 66 tekens), beeld en grafiek breken uit. Boven elke h2 een lijn in `--rand` en 64px ruimte.
  In dit lettertype is `66ch` zelf 808px breed, daarom staat de breedte vast in px.

## Onderdelen

| Onderdeel | Hoe |
|---|---|
| Kop | Boven de vouw doorzichtig en breed. Na 24px scrollen een witte balk (`rgba(255,255,255,.94)`, rand `--rand`, blur 12) die krimpt naar 1040px. Links hebben een smiley die opengroeit bij aanwijzen. |
| Letterkaart | Wit, rand `--lijn`, 25,6px. Kop met "Letter:", een stip in de kleur van het thema (rand in de volle kleur van de smiley) en het thema; gecentreerd de leestijd en de titel; daaronder een thumbnail die onder de voet wegvalt; voet met datum en de zwarte pil "Read letter". Hover: titel onderstreept en de thumbnail zoomt zacht in. Geen smiley op deze kaart. |
| Resourcekaart | Dezelfde opbouw als de letterkaart: kop met stip en categorie, gecentreerde titel, thumbnail, en een voet waarin de zwarte pil de volle breedte krijgt (met de knoptekst, ook op een telefoon). Geen bladwijzer, geen beschrijving: die staat op de resources-pagina. |
| Uitgelichte kaart | Wit, 38,4px, tekst bovenaan, daaronder de thumbnail van de letter of het product over de volle breedte. |
| Chips | De witte pil met rand `--rand`. Een onderwerp-chip heeft de pastel van zijn smiley. Gekozen = dezelfde vulling met een rand van 2px: in de volle kleur van het gezicht van die smiley (bij een neutrale chip in inkt). Nooit zwart. |
| Paneel | `.band`: donker, 38,4px, één zin, één knop, één smiley op 20%. |
| Nieuwsbriefblok in een letter | Pastelblauw paneel met een wit veld. |
| Aandachtsblok | "In this letter" is een tip in `--p-mint`. Hooguit twee per artikel. |
| Voet | Donker (`#1A1A1A`), gebroken witte tekst, wit logo. |

**Thema's.** De letters gebruiken de vijf hoofdthema's van de Koe Letter (thedankoe.com). Elk thema heeft één pastel en één smiley, overal gelijk (`topicOf()` in `src/lib/letters.ts`):

| Thema | Pastel | Smiley |
|---|---|---|
| Entrepreneurship | `--p-mint` | 9 |
| Lifestyle | `--p-roze` | 1 |
| Mental mastery | lila `#CCB4E6` (de cirkel van smiley 2) | 2 |
| Philosophy | `--p-geel` | 3 |
| Self-improvement | `--p-oranje` | 4 |

De filterchips op het letters-overzicht hebben dezelfde pastel als de smiley van hun thema. Smileys 5, 6 en 7 (omgekeerd opgebouwd) worden niet gebruikt. `smiley-v-4` is de oranje en blijft voor de actie (knop en navigatie).

**Het menu in de kop zijn de thema's, als echte pagina's.** Er zijn geen Courses/Resources/About-links meer in de kop: die toont alleen één link per thema (het overzicht /letters/ staat op de homepage en in "Other themes"). Elk thema heeft een eigen pagina op `/themes/<thema>/` (`src/pages/themes/[theme].astro`, gegenereerd uit de categorieën van de letters) met eigen kop en intro (`THEME_COPY` in `src/lib/letters.ts`), de letters van dat thema en een blok "Other themes". De menu-items zijn gewone tekstlinks (geen chips) met een stip in de themakleur; de huidige pagina (`aria-current="page"`) heeft een onderstreping in de themakleur, ook op de letters van dat thema. Tussen 901 en 1080px verdwijnen de stippen en draagt de onderstreping de kleur. Zoeken is een ronde knop met alleen een vergrootglas (⌘K of / opent het ook). Op ≤900px opent het menu als lijst met een stip in de themakleur. De filterchips blijven alleen op het letters-overzicht. Courses, Resources en About bestaan nog als pagina en zijn bereikbaar via de homepage-secties.

**Smileys.** Altijd achter de tekst, `pointer-events: none`, `aria-hidden`. Zwevend in de kop van de homepage en het letters-overzicht (`.zwever`), half buiten beeld in de kunstvlakken van kaarten, één op 20% in het paneel.

**Beweging.** Twee curves: `--veer` (alles wat verschijnt of verschuift) en `--draai` (alleen omklappen). Bediening 200–300ms, iets dat in beeld komt 600ms.
De titel van de pagina kleurt één keer woord voor woord in (22% → vol). `prefers-reduced-motion` zet alles uit.

**Formulieren.** Wit veld met rand `--lijn`, bij focus 2px `--focus`. Meldingen: neutraal (privacylink), fout, gelukt (met vinkje) en een typfout-hint.
Een melding zegt nooit meer dan waar is: na versturen staat er "Check your inbox and confirm your email address".

**Pictogrammen.** Lucide: 24px-raster, lijn 2, ronde uiteinden, `currentColor`. Smileys zijn geen pictogrammen.

**E-mail.** Eigen opmaak met de huiskleuren: 600px, lichte kaart op crème met een donkere variant, links in inkt met streep, zwarte pil als knop, alle stijlen inline (`src/lib/email.ts`).

## De audit

`tools/design-audit.js` meet in de browser: ruimte, lettermaat en regelafstand, gewichten, tracking, rondingen, kleuren uit de tokens, aanraakvlakken (`__audit()`), contrast (`__contrast()`)
en typografie (`__type()`: hoofdletters alleen in mono, geen cursief, geen Title Case, geen weduwen, regels niet langer dan 75 tekens).

```js
// kopieer het bestand naar public/_audit.js, laad het op een pagina op localhost, en haal het daarna weer weg
const s = document.createElement("script"); s.src = "/_audit.js"; document.head.append(s);
// daarna: __audit(), __contrast(), __type()   (lege lijst = goed)
```

Controleer op 375, 768 en 1280 breed.

## Zo houd je het strak

1. Gebruik een token; maak geen nieuwe kleur, maat of ronding.
2. Wil je iets toevoegen dat hier niet staat? Zet het eerst in dit bestand en daarna in `styles.css`.
3. Draai de audit voor je oplevert en bekijk de pagina op telefoon.

## Thumbnails

Elke letter en elk product heeft een thumbnail (8:5). Heb je in het CMS bij *Thumbnail image* een eigen afbeelding gekozen, dan wordt die gebruikt op de kaart, op de uitgelichte kaart en bovenaan de letter.
Zonder afbeelding maakt de build er zelf een (`/thumbs/<letter>.png` en `/thumbs/products/<id>.png`, `src/lib/og.ts`): de pastel van het thema, een zachte vorm in de volle kleur van het thema en een paar grote woorden in inkt.
Die woorden zet je in het CMS bij *Thumbnail text* (bijvoorbeeld "Top 1%" of "36 months"); leeg = de eerste twee woorden van de titel.
