# Webjoy huisstijl — de spullen

Alles komt uit `/v2`. Niets nagetekend, niets verzonnen.

**Link `css/huisstijl.css` en klaar.** Dat is het complete werkende stijlblad,
inclusief alle media queries. De bestanden in `css/0*.css` zijn er alleen om
snel iets op te zoeken — gebruik ze niet als los stijlblad, want de responsieve
regels staan onderaan het complete bestand.

```
webjoy-huisstijl/
├── css/
│   ├── huisstijl.css        ← dit linken. 962 regels, compleet
│   ├── 01-tokens.css        kleuren, letters, ronding, curves
│   ├── 02-typografie.css    koptrap
│   ├── 03-knoppen.css       pil, lichte knop, ronde pijl
│   ├── 04-kaarten.css       tegels, reviewkaart, panelen, portretraster
│   ├── 05-layout.css        rijen, tabbladen, tijdlijn
│   ├── 06-animaties.css     onthullen + zwevende smileys
│   ├── 07-formulier.css     invulzin, velden, keuzechips
│   └── 08-kop-en-voet.css   zwevende kop, uitklapmenu, voet
├── assets/
│   ├── logo/                webjoy-logo.svg, webjoy-logo-wit.svg
│   └── smileys-v2/          smiley-v-1 t/m 9
└── extra/
    ├── v2.tsx               de volledige pagina, als voorbeeld van gebruik
    └── BLOG-STIJL.md        regels voor een blog: leesbreedte, contrast, links
```

---

## Kleuren

| Token | Hex | Waarvoor |
|---|---|---|
| `--crm` | `#F3EFEA` | paginakleur. Nooit wit. |
| `--wit` | `#FFFFFF` | kaarten, velden |
| `--inkt` | `#323232` | tekst, koppen én links |
| `--donker` | `#1A1A1A` | donker paneel, voet |
| `--oranje` | `#FF864A` | **alleen vormen**, nooit tekst |
| `--rand` | `#E8DFD5` | zachte scheiding |
| `--lijn` | `#DDD2C3` | kaartrand |
| `--tekst-twee` | `rgba(50,50,50,.8)` | bijschrift, metadata |
| `--zacht` | `rgba(50,50,50,.62)` | alleen 18px en groter |

**Pastels** — voor vlakken, chips en avatars:

| | | |
|---|---|---|
| `--p-blauw` `#CFE0FF` | `--p-geel` `#FFE7A3` | `--p-mint` `#CCEEE5` |
| `--p-roze` `#FFD9F7` | `--p-zand` `#E3DCD2` | `--p-oranje` `#FFD6C3` |

**Verzadigd** — alleen als klein vlak: `--groen` `#48F08B`, `--roze` `#FFBDF9`,
`--geel` `#FCC934`.

> Het blauw `#5E9BFF` van de oude homepage is op `/v2` losgelaten. Oranje doet
> het accentwerk, en dan alleen als vorm: de punt achter de kop, een avatar, een
> statusstip, de focuslijn.

---

## Letters

Google Sans Flex (500 voor koppen, 400 voor tekst), JetBrains Mono voor labels
in hoofdletters, Caveat voor een enkel terzijde.

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@6..144,300..700&family=JetBrains+Mono:wght@400;500&family=Caveat:wght@600&display=swap" rel="stylesheet">
```

Opgemeten op 1440:

| Klasse | Grootte | Regelafstand | Letterspatie | Gewicht |
|---|---|---|---|---|
| `.v2-xl` | 90px | 1.11 | −.04em | 400 |
| `.v2-lg` | 60px | 1 | −.04em | 500 |
| `.v2-oog` (mono) | 14px | .96 | normaal | 400 |
| `.v2-lead` | 22px | 1.2 | −.02em | 400 |
| `.v2-svc h3` | 32px | 1 | −.03em | 500 |
| `.v2-rij h3` | 40px | 1 | −.03em | 500 |
| `.v2-step dd` | 18px | 1.45 | −.01em | 400 |

---

## Knoppen

**De zwarte pil** — de hoofdknop. Smiley in een rond vlak van 60px, kantelt
`-11deg` bij aanwijzen.

```html
<a class="v2-btn" href="#">
  <span class="v2-btn__ic v2-btn__ic--smiley">
    <img src="/assets/smileys-v2/smiley-v-4.svg" alt="" aria-hidden="true">
  </span>
  Plan een gesprek
</a>
```

**De lichte knop** — secundair. Transparant, 1px rand, pijl schuift 3px op.

```html
<a class="v2-btn-sm" href="#">Lees verder <svg>…</svg></a>
```

**De ronde pijl** — `.v2-pijl`, 48px, zwart, schaalt 1.06 bij aanwijzen.

Chips: `.v2-pil` (wit, rand, 14px) en `.v2-keuze` (aan/uit; in de aan-stand
wordt het hele vlak zwart).

---

## Kaarten

| Klasse | Wat |
|---|---|
| `.v2-svc` | dienstentegel, 215px hoog, **klapt om** over de Y-as in 600ms. Elke tegel een eigen pastel. |
| `.v2-review` | reviewkaart, 360px, wit, rand `--lijn`, ronding 38.4px |
| `.v2-paneel` + `.v2-donker` | donker paneel, ronding 38.4px |
| `.v2-paneel` + `.v2-accent` | pastelblauw paneel |
| `.v2-item` | portret in een raster, vierkant beeld |
| `.v2-rij` | rij met kop + knop, lijn erboven |

Ronding: `--rond` 2.4rem = **38,4px** (grote blokken), `--rond-klein` 1.6rem =
**25,6px**, knoppen en chips volledig rond.

Eén schaduw, alleen waar iets zweeft: `0 4px 16px rgba(0,0,0,.04)`.

---

## Animaties

Twee curves, meer niet:

| | |
|---|---|
| `--veer` `cubic-bezier(.22, 1, .36, 1)` | alles wat verschijnt of verschuift |
| `--draai` `cubic-bezier(.44, 0, .56, 1)` | alleen het omklappen van een tegel |

| Klasse | Effect |
|---|---|
| `.v2-op` | komt op: `translateY(24px)` + opacity, 800ms. Vertraging via `--d` |
| `.v2-w` | kop kleurt **woord voor woord** in van 22% naar vol, 700ms, .04s per woord |
| `.v2-zichtbaar` | zet je met een IntersectionObserver op de sectie; triggert beide |
| `.v2-zwever` | zwevende smiley, drie keyframes `v2-zweef-1/2/3`, 7.5–11s |
| `v2-popin` | smiley popt op: schaal .6 → 1, 600ms |
| `v2-schuif` | logostrook, 40s lineair, pauzeert bij aanwijzen |
| `.v2-svc:hover` | tegel klapt om, 600ms met `--draai` |

Zet dit er altijd bij:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
```

---

## Layout

| | |
|---|---|
| Container | max 1440px, 40px kantlijn (12px op een telefoon) |
| Brede container | `.v2-container--rand`, 10px kantlijn — voor panelen |
| Sectieruimte | 201px boven (171px op een telefoon) |
| Dienstenraster | 3 × 2; 2 kolommen onder 1000px; veegbare rij onder 640px |
| Portretraster | 4 kolommen; 2 onder 900px |
| Scheiding | `.v2-rule`, 1px in `--rand` |

---

## Logo

`webjoy-logo.svg` op licht, `webjoy-logo-wit.svg` op donker. 36px hoog in de
kop, 26px op een telefoon, nergens kleiner dan 20px. Niet verkleuren, kantelen
of uitrekken.

> `webjoy-logo-wit.svg` is afgeleid: het zwart is `#F6F4EF` geworden, de oranje
> smiley is ongewijzigd. Heb je het echte witte bestand, vervang het dan.
> De oranje in het logo is `#FC7F3A` en wijkt af van `--oranje` `#FF864A`.

---

## Smileys

| Bestand | Cirkel | Gezicht | | Bestand | Cirkel | Gezicht |
|---|---|---|---|---|---|---|
| `smiley-v-1` | `#FFDCED` | `#ED789F` | | `smiley-v-6` | `#F9DDEE` | `#8E92CB` |
| `smiley-v-2` | `#CCB4E6` | `#693469` | | `smiley-v-7` | `#F8DEEF` | `#8D93CB` |
| `smiley-v-3` | `#FFF3C7` | `#A57E40` | | `smiley-v-8` | `#FFDCED` | `#ED789F` |
| `smiley-v-4` | `#FFD6C3` | `#EC756A` | | `smiley-v-9` | `#CCEEE5` | `#4A9A90` |
| `smiley-v-5` | `#F8DBED` | `#F8769B` | | | | |

`smiley-v-4` is de oranje uit de knop — hou die voor de actie. Nummers 5, 6 en 7
zijn omgekeerd opgebouwd (verzadigde cirkel, licht gezicht); meng die niet met
de rest in één beeld.

Altijd achter de tekst, `pointer-events: none`, `aria-hidden="true"`.
