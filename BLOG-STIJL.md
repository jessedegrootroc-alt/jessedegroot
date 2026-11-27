# Blogstijl — Webjoy

<img src="assets/smileys-v2/smiley-v-9.svg" width="52"> <img src="assets/smileys-v2/smiley-v-3.svg" width="52"> <img src="assets/smileys-v2/smiley-v-6.svg" width="52">

Hoe je een blog bouwt die eruitziet alsof hij bij de nieuwe Webjoy-pagina hoort.

**De bron is één pagina: `/v2`.** Elke kleur, maat, curve en component hieronder
is uit `v2.css` en `v2.tsx` gehaald of in de browser opgemeten. De oudere
homepage (`index.html`) is géén bron — die gebruikt blauw als accent en dat is
op `/v2` bewust losgelaten.

> **Voor wie dit leest en gaat bouwen:** de tokens in hoofdstuk 3 zijn
> plakklaar. Begin daar, en lees hoofdstuk 1 en 4 voordat je iets groots besluit.

---

## 1. Het uitgangspunt

`/v2` is een verkooppagina. Koppen van 90px, kaarten met 38px ronding, smileys
die half buiten beeld lopen, een invulzin als contactformulier. Dat werkt daar,
omdat je er kijkt en niet leest.

**Een blog heeft een andere taak.** Iemand blijft er acht minuten. Dezelfde
opmaak gaat dan in de weg zitten: koppen van 90px breken het ritme, 38px ronding
maakt van elke alinea een kaartje, en decoratie naast lopende tekst kost
aandacht die je nodig hebt.

De lijn is: **hetzelfde merk, maar de versiering stapt opzij voor de tekst.**

1. Crème, de letter, de smileys en de zwarte pil blijven — daaraan zie je dat
   het Webjoy is.
2. De typografische schaal krimpt en de regelafstand gaat omhoog.
3. Versiering staat in de randen: de kop van het artikel, de afsluiter, de
   overzichtspagina. Niet tussen de alinea's.

---

## 2. Wat je meestuurt

| Map | Inhoud |
|---|---|
| `assets/smileys-v2/` | negen smileys, `smiley-v-1.svg` t/m `smiley-v-9.svg` |
| `assets/logo/webjoy-logo.svg` | het logo, 639 × 186 |
| `assets/logo/webjoy-logo-wit.svg` | variant voor donkere vlakken |

> ⚠️ `webjoy-logo-wit.svg` is **afgeleid**: het zwart is vervangen door
> `#F6F4EF`, de smiley is ongewijzigd. Bestaat er een origineel wit logo, neem
> dat dan.

De lettertypen, exact zoals `/v2` ze laadt:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@6..144,300..700&family=JetBrains+Mono:wght@400;500&family=Caveat:wght@600&display=swap" rel="stylesheet">
```

---

## 3. Tokens

Overgenomen uit `v2.css`. De drie regels met `← toegevoegd` staan er niet in;
waarom ze er zijn staat in hoofdstuk 4 en 6.

```css
:root {
  color-scheme: light;

  /* --- Vlakken --- */
  --crm:    #F3EFEA;   /* paginakleur. Nooit wit. */
  --wit:    #FFFFFF;   /* kaarten en invoervelden */
  --donker: #1A1A1A;   /* afsluiter, codeblok, voet */

  /* --- Tekst --- */
  --inkt:       #323232;              /* tekst, koppen én links */
  --tekst-twee: rgba(50, 50, 50, .8); /* bijschrift, byline, metadata */
  --zacht:      rgba(50, 50, 50, .62);/* alleen 18px+ of UI. Zie 4.4 */

  /* --- Accent: vorm, nooit tekst --- */
  --oranje: #FF864A;
  --focus:  #D36F3D;   /* ← toegevoegd: oranje dat 3:1 haalt. Zie 4.3 */

  /* --- Sfeerkleuren: vlakken, chips, avatars --- */
  --p-blauw:  #CFE0FF;
  --p-geel:   #FFE7A3;
  --p-mint:   #CCEEE5;
  --p-roze:   #FFD9F7;
  --p-zand:   #E3DCD2;
  --p-oranje: #FFD6C3;

  /* --- Verzadigd, alleen als klein vlak --- */
  --groen: #48F08B;
  --roze:  #FFBDF9;
  --geel:  #FCC934;

  /* --- Lijnen --- */
  --rand: #E8DFD5;
  --lijn: #DDD2C3;

  /* --- Vorm --- */
  --rond:       2.4rem;  /* 38.4px — grote blokken, zoals op /v2 */
  --rond-klein: 1.6rem;  /* 25.6px — kaarten in een overzicht */
  --rond-beeld: 12px;    /* ← toegevoegd: beeld, code, aandachtsblok. Zie 6.2 */
  --pil:        999rem;

  /* --- Beweging --- */
  --veer:  cubic-bezier(.22, 1, .36, 1);   /* alles wat beweegt */
  --draai: cubic-bezier(.44, 0, .56, 1);   /* alleen omklappen */

  /* --- Letter --- */
  --tekst: "Google Sans Flex", "Google Sans", Helvetica, Arial, sans-serif;
  --mono:  "JetBrains Mono", ui-monospace, monospace;
  --hand:  "Caveat", cursive;

  /* --- Maten --- */
  --meet:  66ch;    /* ← toegevoegd: leesbreedte van de lopende tekst */
  --breed: 920px;   /* ← toegevoegd: beeld, code en tabellen breken hierheen uit */
}
```

---

## 4. Kleur

### 4.1 De rolverdeling van `/v2`

Dit is het belangrijkste hoofdstuk, want hier wijkt `/v2` af van de oude site.

| Rol | Kleur | Waar |
|---|---|---|
| Pagina | `--crm` | overal de achtergrond |
| Tekst en links | `--inkt` | ook links: géén aparte linkkleur |
| Kaart | `--wit` met rand `--lijn` | artikelkaart, invoerveld |
| Uitroepteken | `--donker` | afsluiter, codeblok, voet |
| Accent | `--oranje` | **alleen vormen**, nooit tekst |
| Sfeer | de zes pastels | vlakken, chips, avatars |

**Oranje is op `/v2` nooit tekst.** Het is de punt achter de kop, een
avatarvierkantje, een statusstip, de lijn onder een veld dat focus heeft. Vijf
plekken in het hele stijlblad, allemaal vormen. Hou dat zo.

**Blauw is geen accent meer.** `--p-blauw` bestaat nog als *vlak* — het
accentpaneel en de cirkel in de knop — maar niet als kleur die ergens nadruk
legt. Haal het merkblauw `#5E9BFF` van de oude site hier niet terug.

### 4.2 Links

Op `/v2` is een link `--inkt` met een streep eronder:

```css
a {
  color: var(--inkt);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
}
a:hover { text-decoration-thickness: 2px; }
```

Dat is geen gebrek aan ambitie maar de beste keuze die er is. Inkt op crème
haalt **11,20 : 1**. Elke merkkleur die je hier zou neerzetten valt door het
contrast af: oranje haalt 2,09 en het oude blauw 2,41 — allebei ruim onder de
4,5 die lopende tekst nodig heeft. En de streep maakt de link herkenbaar
zonder dat kleur het werk hoeft te doen.

In een artikel vol links is dit bovendien rustiger dan een gekleurde regel.

### 4.3 Focus

Hier moet ik `/v2` corrigeren. Het invoerveld in de invulzin krijgt bij focus
een oranje onderrand, en oranje haalt op crème **2,09 : 1** en op wit **2,40**.
De eis voor een focusaanduiding is 3 : 1. Dat haalt het dus niet.

Daarom staat `--focus: #D36F3D` in de tokens: exact dezelfde tint en
verzadiging als `--oranje` (H20 S71), alleen donkerder, en daarmee **3,00 : 1**
op crème en 3,44 op wit. Gebruik dat voor elke focusstaat:

```css
:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}
```

Op een donker vlak is dit niet nodig: `--oranje` haalt daar **7,26 : 1**.

### 4.4 Gemeten contrast

Doorgerekend, niet geschat. Gebruik de tabel als je twijfelt.

| Combinatie | Ratio | Tekst (4,5) | Groot / UI (3) |
|---|---:|:---:|:---:|
| `--inkt` op crème | 11,20 | ✅ | ✅ |
| `--inkt` op wit | 12,82 | ✅ | ✅ |
| `--inkt` op elke pastel | 9,4 – 10,5 | ✅ | ✅ |
| `--tekst-twee` (80%) op crème | 6,20 | ✅ | ✅ |
| `--zacht` (62%) op crème | 3,75 | ❌ | ✅ |
| `--oranje` op crème | 2,09 | ❌ | ❌ |
| `--focus` op crème | 3,00 | ❌ | ✅ |
| wit op `--donker` | 17,40 | ✅ | ✅ |
| `--oranje` op `--donker` | 7,26 | ✅ | ✅ |
| 70% wit op `--donker` | 8,97 | ✅ | ✅ |
| 42% wit op `--donker` | 4,05 | ❌ | ✅ |

**Eén correctie op `/v2` die je niet moet overnemen.** De bijschriften en de
regels onder de actierijen staan daar op `--zacht` (62%) bij 13 tot 15,5px. Dat
haalt 3,75 en is te licht voor tekst van dat formaat. **Gebruik op een blog
`--tekst-twee`** voor alles wat klein en leesbaar moet zijn; `--zacht` alleen
vanaf 18px of voor iets dat je niet leest.

---

## 5. Typografie

**Google Sans Flex** voor alles, gewicht 500 voor koppen en 400 voor tekst.
**JetBrains Mono** voor labels in hoofdletters. **Caveat** hoogstens één keer
per artikel.

### 5.1 De schaal

Opgemeten op `/v2` bij 1440 breed, en omgerekend naar leesafstand. De
letterspatie is overgenomen: dat strakke negatieve spatiëren is wat de koppen
herkenbaar maakt.

| Rol | Grootte | Regelafstand | Letterspatie | Gewicht |
|---|---|---|---|---|
| Artikeltitel | `clamp(40px, 5.2vw, 72px)` | 1.1 | −.04em | 500 |
| Intro (lead) | 22px | 1.2 | −.02em | 400 |
| Kop in de tekst (h2) | 32px | 1.1 | −.04em | 500 |
| Tussenkop (h3) | 24px | 1.2 | −.03em | 500 |
| **Lopende tekst** | **19px** | **1.6** | −.01em | 400 |
| Bijschrift, byline | 16px | 1.45 | −.01em | 400 |
| Label (mono, hoofdletters) | 14px | .96 | **normaal** | 400 |
| Code | 16px | 1.6 | normaal | 400 |

Twee dingen om niet te verprutsen:

**De 1.6 regelafstand.** `/v2` draait op 1 tot 1.2, want daar staan korte
regels. De enige echte lopende tekst op die pagina — de uitleg bij een stap in
de aanpak — staat al op **18px met 1.45**. Voor een blog gaat dat naar 19/1.6.

**Het mono-label heeft gewone letterspatie.** `/v2` zet `.v2-oog` op 14px
hoofdletters mono met regelafstand .96 en géén extra spatiëring. JetBrains Mono
is al breed genoeg; er `.08em` bij zetten maakt het slap.

### 5.2 Leesbreedte

Lopende tekst loopt **66 tekens** breed (`--meet`, ongeveer 680px op 19px).
Beeld, code, tabellen en citaten mogen uitbreken naar `--breed` (920px). Dat
verschil in breedte is de ritmiek van de pagina — geen lijntje, geen kader.

### 5.3 Hiërarchie

Nooit dieper dan h3. Links uitlijnen, ook de titel. Boven een h2 **48px**, eronder
**16px**: een kop hoort bij wat erná komt.

Zet boven elke h2 een `<hr>` in `--rand` van 1px, net als de `.v2-rule` op `/v2`.
Dat is daar het enige scheidingsmiddel en het werkt hier ook.

---

## 6. Ruimte en vorm

### 6.1 Ruimte

Veelvouden van 4: **4, 8, 12, 16, 24, 32, 48, 64, 96, 128**.

| Tussen | Ruimte |
|---|---|
| Twee alinea's | 24px |
| Alinea en een h3 | 32px boven, 12px onder |
| Alinea en een h2 | 48px boven, 16px onder |
| Beeld en tekst | 40px boven en onder |
| Secties van de pagina | 96px, op een telefoon 64px |

`/v2` zet 201px boven een sectie. Dat is marketingruimte; op een blog is dat
een gat waar je doorheen scrolt.

### 6.2 Ronding

`--rond` is `2.4rem` en dat is **38,4px** — opgemeten, niet 24px.

| Element | Ronding |
|---|---|
| Afsluiter, groot blok, paneel | `--rond` (38,4px) |
| Artikelkaart in een overzicht | `--rond-klein` (25,6px) |
| Beeld, code, aandachtsblok | `--rond-beeld` (12px) |
| Knop, chip, avatar | `--pil` |

Die 12px is een **toevoeging**, en met reden: een foto met 25px ronding midden
in een artikel leest als een sticker in plaats van als een beeld.

Eén schaduw, alleen waar iets echt zweeft:
`0 4px 16px rgba(0, 0, 0, .04)` — dat is wat de kop van `/v2` gebruikt als hij
krimpt. Verder geen kaders en geen scheidingslijnen.

---

## 7. De indeling van een artikel

Eén kolom, gecentreerd. Geen zijbalk.

```
┌─────────────────────────────────────────┐
│  kop: logo links, menu rechts            │  zwevend, krimpt bij scrollen
├─────────────────────────────────────────┤
│                                          │
│        LABEL IN MONO                     │  14px mono, hoofdletters
│        Artikeltitel over                 │  tot 72px, −.04em
│        twee regels                       │
│        Intro van twee zinnen             │  22px, --tekst-twee
│        ○ Jesse · 12 maart · 6 min        │  16px
│                                          │  ← hier mag één smiley
│  ┌───────────────────────────────────┐  │
│  │  hero-beeld, 16:9                  │  │  --breed, --rond-beeld
│  └───────────────────────────────────┘  │
│  ───────────────────────────────────    │  .v2-rule
│         lopende tekst, 66 tekens         │  --meet, 19px/1.6
│         …                                │
│                                          │
│  ┌───────────────────────────────────┐  │
│  │  afsluiter, donker, --rond         │  │
│  └───────────────────────────────────┘  │
│  verwante artikelen                      │
├─────────────────────────────────────────┤
│  voet, donker, groot woordmerk           │
└─────────────────────────────────────────┘
```

De kop mag het gedrag van `/v2` overnemen: boven de vouw doorzichtig en breed,
na 24px scrollen krimpt hij naar een pil van 800px met `rgba(255,255,255,.94)`,
een rand in `--rand` en `backdrop-filter: blur(12px)`. Dat is een van de
aardigste details van die pagina en het werkt op een blog nog beter, omdat je
er lang scrollt.

Vanaf **1200px** mag er een inhoudsopgave in de linkermarge: `position: sticky`,
14px mono, de actieve kop in `--inkt` en de rest op `--zacht`. Daaronder
ingeklapt boven het artikel. Nooit zwevend over de tekst.

---

## 8. Onderdelen

Dit is de woordenschat van `/v2`, vertaald naar wat een blog nodig heeft.

### Label boven een kop (`.v2-oog`)

14px JetBrains Mono, hoofdletters, regelafstand .96, kleur `--inkt`. Op `/v2`
staat er 48px ruimte onder. Gebruik het voor de rubriek van een artikel en voor
de kop van elke sectie op de overzichtspagina.

### Artikelkop

Label, titel, intro, byline. De byline is een avatar van 40px (rond, een pastel
met initialen in 13px/gewicht 500, of de foto), de naam op 16px gewicht 500, en
daaronder datum en leestijd op 14px in `--tekst-twee`.

### Knop

De zwarte pil van `/v2`, ongewijzigd: `--donker`, witte tekst, `--pil`,
24px/gewicht 500/−.04em, binnenruimte `6px 26px 6px 6px`, en links daarin een
rond vlak van 60px met de smiley of een pijl erin. Bij aanwijzen wordt de
achtergrond `#000` en kantelt de smiley `-11deg`.

Daarnaast de lichte variant voor secundaire acties: transparant, 1px rand in
`--lijn`, 16px/gewicht 500, binnenruimte `16px 30px`, pijl die 3px opschuift bij
aanwijzen.

### Chips (onderwerpen)

De witte pil van `/v2`: wit vlak, 1px rand `--rand`, binnenruimte `8px 16px`,
14px. Voor een aan/uit-keuze de variant uit de invulzin: `rgba(255,255,255,.7)`,
16px, binnenruimte `7px 14px`, en in de aan-stand het hele vlak `--donker` met
witte tekst.

Eén pastel per onderwerp als je ze wilt kleuren, consequent over de hele site.

### Citaat

Geen aanhalingstekens, geen cursief. Streep van 3px in `--oranje` links, 24px
inspringing, tekst op 24px met regelafstand 1.3 en −.02em. Mag uitbreken naar
`--breed`. Dit is de enige plek in de lopende tekst waar oranje mag komen, en
het is daar een vorm en geen tekstkleur.

### Aandachtsblok

Vlak in een pastel, `--rond-beeld`, 24px binnenruimte, icoon van 20px linksboven
in `--inkt`.

| Soort | Vlak |
|---|---|
| Tip | `--p-mint` |
| Let op | `--p-geel` |
| Fout / niet doen | `--p-oranje` |
| Terzijde | `--p-zand` |

Hooguit twee per artikel.

### Code

Vlak `--donker`, tekst 82% wit, `--rond-beeld`, 20px binnenruimte, 16px mono met
regelafstand 1.6, uitbreken naar `--breed`. Taal als mono-label rechtsboven in
45% wit. Kopieerknop rechtsboven, 32px, verschijnt bij aanwijzen.

Inline code: `--p-zand` als vlak, 2px/6px binnenruimte, 4px ronding, 0.9em.

### Artikelkaart in het overzicht

Wit vlak, 1px rand `--lijn`, `--rond-klein`, `overflow: hidden`. Beeld 16:9
bovenin, daaronder 24px binnenruimte: chip, kop op 24px/−.03em, twee regels
intro in `--tekst-twee`, onderaan datum en leestijd op 14px mono.

Bij aanwijzen `translateY(-2px)` met de schaduw erbij, 200ms met `--veer`. Niet
schalen.

Raster: drie kolommen vanaf 1000px, twee vanaf 700px, daaronder één. Tussenruimte
24px. Op een telefoon mag het een veegbare rij worden met kaarten van 300px en
`scroll-snap-align: start`, precies zoals de dienstentegels op `/v2`.

### Rij met actie

Voor een lijst zonder beeld — archief, categorieën, de nieuwsbrief — neem je de
actierij van `/v2` over: kop en knop naast elkaar, `border-top: 1px solid
var(--rand)`, binnenruimte `50px 0 49px`. Op een telefoon onder elkaar met 20px
ertussen. Dit is het rustigste overzicht dat je kunt maken en het past bij een
blog beter dan nog een raster.

### Afsluiter

Donker vlak, `--rond`, 48px binnenruimte. Eén zin op 32px in wit, daaronder de
zwarte pil. Hierop mag één smiley op 20% dekking.

### Aanmelden voor de nieuwsbrief

Eén veld en één knop op één regel, onderaan het artikel.

> ⚠️ `--lijn` haalt **1,29 : 1** tegen crème. Een rand in die kleur is dus geen
> geldige aanduiding dat er een invoerveld staat. Geef het veld een **witte
> vulling** — dát maakt het zichtbaar — en bij focus een rand van 2px in
> `--focus`.

---

## 9. Iconen

**Gebruik [Lucide](https://lucide.dev).** Niet omdat het populair is, maar omdat
`/v2` die tekenwijze al heeft: het pijltje in `v2.tsx` is een 24px-raster met
`fill="none"`, `stroke="currentColor"`, `stroke-width="2"`,
`stroke-linecap="round"` en `stroke-linejoin="round"`. Dat zijn letterlijk
Lucide's instellingen. Elk ander pakket botst daarmee.

| Regel | Waarde |
|---|---|
| Raster | 24 × 24 |
| Lijndikte | 2 (bij 16px: 1.5) |
| Uiteinden | rond |
| Kleur | `currentColor`, altijd |
| In tekst | 20px |
| In de kop en knoppen | 24px |

Een icoon staat nooit alleen zonder label, behalve bij knoppen die iedereen kent
(zoeken, sluiten, menu) — en dan met `aria-label`.

Geen gevulde iconen naast lijniconen. De smileys zijn geen iconen; zie 11.

---

## 10. Logo

| | |
|---|---|
| Op licht | `webjoy-logo.svg` |
| Op donker | `webjoy-logo-wit.svg` |
| Hoogte in de kop | 36px, op een telefoon 26px |
| In de voet | volle breedte van de kolom, als woordmerk |
| Minimale hoogte | 20px |
| Vrije ruimte rondom | de hoogte van de smiley in het logo |

Niet verkleuren, niet kantelen, geen schaduw, nooit uitrekken.

De oranje in het logo is `#FC7F3A` en wijkt af van `--oranje` (`#FF864A`). Laat
het logobestand met rust.

---

## 11. De smileys

Het handelsmerk, en de grootste verleiding om te overdrijven.

| Bestand | Cirkel | Gezicht |
|---|---|---|
| `smiley-v-1` | `#FFDCED` | `#ED789F` |
| `smiley-v-2` | `#CCB4E6` | `#693469` |
| `smiley-v-3` | `#FFF3C7` | `#A57E40` |
| `smiley-v-4` | `#FFD6C3` | `#EC756A` |
| `smiley-v-5` | `#F8DBED` | `#F8769B` |
| `smiley-v-6` | `#F9DDEE` | `#8E92CB` |
| `smiley-v-7` | `#F8DEEF` | `#8D93CB` |
| `smiley-v-8` | `#FFDCED` | `#ED789F` |
| `smiley-v-9` | `#CCEEE5` | `#4A9A90` |

Nummers 5, 6 en 7 zijn omgekeerd opgebouwd — verzadigde cirkel, licht gezicht.
Meng die niet met de rest binnen één beeld. `smiley-v-4` is de oranje uit de
knop; hou die voor de actie.

**Waar ze mogen:** één in de artikelkop (80–160px, achter of naast de titel,
aangesneden door de rand), twee of drie als compositie rond de kop van de
overzichtspagina, één op 20% dekking op de afsluiter, en als avatar-vervanger.

**Waar ze niet mogen:** tussen de alinea's, als opsommingsteken, als icoon, in
een aandachtsblok, bij een tabel of grafiek, en met een betekenis.

Altijd `pointer-events: none` en `aria-hidden="true"`, en altijd **achter** de
tekst. Op `/v2` ging dat twee keer mis: smileys die over de kop vielen en een
bord dat niet meeschaalde. Controleer het op 375, 768 en 1440.

---

## 12. Beweging

`/v2` gebruikt twee curves, en je neemt ze allebei over:

| Curve | Waarvoor |
|---|---|
| `--veer` `cubic-bezier(.22, 1, .36, 1)` | alles wat verschijnt of verschuift |
| `--draai` `cubic-bezier(.44, 0, .56, 1)` | alleen iets dat omklapt |

Duur: **200–300ms** voor bedieningselementen, **600–800ms** voor iets dat in
beeld komt.

Twee effecten van `/v2` die op een blog mogen blijven:

- **Opkomen.** `opacity: 0; transform: translateY(24px)` → in 800ms met
  `--veer`, met een vertraging per element van ongeveer .15s. Alleen voor de
  artikelkop en het hero-beeld.
- **Woord voor woord inkleuren.** De kop begint op `rgba(50,50,50,.22)` en
  kleurt per woord naar `--inkt`, .7s met .04s verschil per woord. Mooi op de
  titel van een artikel. Eén keer per pagina, verder nergens.

Laat alinea's niet één voor één invliegen. Een artikel is geen voorstelling.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
  }
}
```

---

## 13. Toegankelijkheid

- Lopende tekst haalt **4,5 : 1**. Gebruik de tabel in 4.4; gok niet.
- **Focus is altijd zichtbaar**, met `--focus` en niet met `--oranje`. Zie 4.3.
- Het aanraakvlak van elke knop en link is minstens **44 × 44px**.
- Eén `<h1>` per pagina, koppen lopen op zonder een niveau over te slaan.
- Elk beeld krijgt `alt`; decoratief beeld `alt=""` en `aria-hidden`.
- Een link is herkenbaar **zonder kleur** — hier doet de onderstreping dat.
- De pagina werkt op 200% zoom zonder horizontaal te scrollen.
- Een codeblok is met het toetsenbord te bereiken (`tabindex="0"`).

---

## 14. Donkere modus

Optioneel. Doe je het, doe het volledig.

```css
@media (prefers-color-scheme: dark) {
  :root:not([data-thema="licht"]) {
    --crm:        #1A1A1A;
    --wit:        #242424;
    --donker:     #000000;
    --inkt:       #E8E6E3;
    --tekst-twee: rgba(232, 230, 227, .72);
    --zacht:      rgba(232, 230, 227, .55);
    --focus:      #FF864A;   /* haalt 7,26 op donker */
    --rand:       rgba(255, 255, 255, .10);
    --lijn:       rgba(255, 255, 255, .16);
  }
}
:root[data-thema="donker"] { /* dezelfde waarden */ }
```

De pastels werken in de donkere modus niet als vol vlak: zet chips en
aandachtsblokken dan op de pastel met 14% dekking, met de tekst in `--inkt`.

---

## 15. Drie soorten blogs

**Zakelijk / B2B.** Lange stukken. Leestijd en datum prominent, inhoudsopgave
vanaf 1200px, citaten en aandachtsblokken als opmaak. Het archief als actierij
in plaats van een raster. Sluit af met het donkere blok en één actie.

**Technisch, met code.** Codeblokken zijn de hoofdmoot: `--breed`, taallabel,
kopieerknop. Syntax highlighting gedempt — hooguit vier kleuren, gebouwd uit de
pastels zodat het bij het merk blijft. Vaste inhoudsopgave. Chips benoemen de
techniek.

**Visueel / lifestyle.** Beeld eerst: hero op volle breedte, galerijen naar
`--breed`, bijschriften op 16px in `--tekst-twee`. Kortere stukken, dus de titel
mag naar 72px. Eén smiley extra, en het overzicht wordt een raster van beelden.

---

## 16. Wat je beter niet doet

Een witte paginakleur. Dan is het geen Webjoy meer.

Het merkblauw `#5E9BFF` van de oude site terughalen als accent. Dat is op `/v2`
bewust losgelaten.

Oranje als tekstkleur, in welke maat dan ook. Het haalt 2,09 : 1.

Een gekleurde linkkleur. Links zijn inkt met een streep.

`--zacht` onder 18px. Gebruik `--tekst-twee`.

Lopende tekst breder dan 66 tekens, of een regelafstand onder 1.6.

Smileys tussen de alinea's, als opsommingsteken of met een betekenis.

Meer dan twee aandachtsblokken of twee donkere vlakken per artikel.

Een zijbalk, een meescrollende deelbalk, of een pop-up voor de nieuwsbrief.

Koppen dieper dan h3.

---

## 17. Opleverchecklist

- [ ] De tokens uit hoofdstuk 3 staan in `:root`, zonder toevoegingen
- [ ] Lettertypen laden via de link uit hoofdstuk 2
- [ ] Lopende tekst is 19px met regelafstand 1.6 en loopt 66 tekens breed
- [ ] Links zijn `--inkt` met een streep, niet gekleurd
- [ ] Oranje komt nergens als tekst voor
- [ ] Focus gebruikt `--focus`, en is overal zichtbaar
- [ ] Bijschriften en metadata gebruiken `--tekst-twee`, niet `--zacht`
- [ ] Het mono-label heeft géén extra letterspatie
- [ ] Iconen zijn Lucide, lijn, 2px, `currentColor`
- [ ] Hooguit één smiley in de artikelkop, met `aria-hidden`, achter de tekst
- [ ] `prefers-reduced-motion` is afgevangen
- [ ] Getest op 375, 768 en 1440 breed, en op 200% zoom
- [ ] Het logo staat nergens kleiner dan 20px hoog

---

*Afgeleid van `/v2`: `v2-hersteld/public/v2.css` en `src/routes/v2.tsx`, opgemeten
in de browser op 27 november 2026. De oude homepage `index.html` is geen bron.
Voor decks geldt `PRESENTATIE-STIJL.md`.*
