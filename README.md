# Webjoy: designcursus-website met CMS

De site draait op **Astro** (snel, statisch) met **Decap CMS** als beheerscherm. Jij schrijft je letters (blogs) in een
editor in de browser; de site doet de rest.

> De oude statische versie staat nog in `../designcursus-site/`. Die kun je weggooien zodra je tevreden bent met deze.

## Starten (op je eigen computer)

```bash
cd /Users/jessevialuxury.nl/Code/designcursus-cms
npm install        # alleen de eerste keer
npm start
```

| Wat | Adres |
|---|---|
| De website | http://localhost:4321 |
| **Het CMS (beheer)** | http://localhost:4321/admin/ → klik **Login** (geen wachtwoord, het draait lokaal) |

`npm start` start de site én de lokale CMS-server. Wijzigingen in het CMS worden **direct in je bestanden** geschreven en
verschijnen meteen op de site.

## Een letter (blog) schrijven

1. Open `/admin/` → **Letters** → **+ Letter**.
2. Vul titel, datum, categorie en korte beschrijving in.
3. Schrijf de tekst. Gebruik **Heading 2** voor tussenkopjes: die komen automatisch in "On this page".
4. Zet **Draft** aan als hij nog niet af is. Concepten zie je lokaal, maar ze worden nooit gepubliceerd.
5. Klik **Publish → Publish now**.

Dit wordt vanzelf geregeld: eigen pagina, kaart op de homepage en het archief, filter per categorie, zoekfunctie (⌘K),
inhoudsopgave, leestijd (als je hem leeg laat), "Newer/Older letter" en gerelateerde letters.

**Nieuwsbriefformulier midden in een letter:** zet je cursor waar het past, klik in de tekstbalk op **+** en kies **Newsletter form**.
Je kiest tussen twee stijlen:

* **Inline:** alleen het e-mailveld en de knop (past in een verhaal, bijvoorbeeld "Ik leer je hoe je dat doet").
* **Box:** een blok met kop en korte tekst. Kop en tekst kun je zelf aanpassen.

Kun je de knop niet vinden, typ dan zelf op een eigen regel `<div data-newsletter="inline"></div>` of `<div data-newsletter="box"></div>`.
Je kunt er zo veel plaatsen als je wilt; elk formulier werkt apart. Wie zich inschrijft krijgt de popup niet meer te zien.

**Nieuwe categorie:** voeg hem toe aan de lijst `options` bij *Category* in `public/admin/config.yml`.

## Delen, link-previews en e-mail

**Voordat je live gaat:** zet je echte adres als `SITE_URL` (zie `.env.example`; bij Netlify/Vercel onder *Environment variables*, bijvoorbeeld
`https://jouwdomein.nl`). Alle deellinks, previews, de sitemap en de RSS-feed gebruiken dat adres. Zolang het `example.com` is, wijzen ze nergens heen.

* **Link-preview:** elke letter heeft automatisch een deelafbeelding (PNG, 1200 × 630, met titel, categorie en je merk) op `/og/letters/<naam>.png`.
  Die zie je als kaart wanneer iemand de link stuurt in WhatsApp, LinkedIn, iMessage, Slack of X. Je hoeft er niets voor te doen.
  Controleer na het live gaan met de LinkedIn Post Inspector of opengraph.xyz.
* **Deelknoppen** onder elke letter: LinkedIn, X, WhatsApp en e-mail. Op telefoons staat er ook "Share…" (het deelmenu van het toestel).
  "Copy link" kopieert altijd het schone adres van de letter.
* **RSS-feed:** `/rss.xml` bevat elke letter volledig, met volledige (https) links en afbeeldingen en een afbeelding per letter.
  Koppel die in je e-mailtool (MailerLite, Kit, Mailchimp, Brevo: "RSS-campagne") en elke nieuwe letter wordt automatisch als nieuwsbrief klaargezet.
* **Sitemap en robots.txt** worden vanzelf gemaakt. `/admin/` en `/email/` staan er bewust niet in.

### Afbeeldingen en grafieken in een letter

Zet je cursor in de tekst, klik op **+ → Image** en kies een bestand. Vul altijd de **alt-tekst** in (beschrijf wat de afbeelding laat zien, bij een grafiek de conclusie) en
optioneel de **titel**: die wordt het bijschrift onder de afbeelding. De site voegt formaat, lazy loading en opmaak zelf toe. Zonder alt-tekst waarschuwt de build.

Voor een goede weergave in de e-mail: gebruik **PNG of JPG** (geen SVG), maak de afbeelding ongeveer 1600 px breed en houd hem onder 200 KB.
Veel e-mailprogramma's tonen afbeeldingen pas na toestemming, dus zet de kern van een grafiek ook in de tekst.

## Nieuwsbrief en e-mail

De formulieren sturen inschrijvingen naar `/api/subscribe`, dat ze doorgeeft aan **MailerLite** of **Buttondown** (met double opt-in:
de lezer moet eerst bevestigen). **Online werkt dit pas na het instellen van je e-mailtool**; tot die tijd staat er een eerlijke foutmelding.
Op je eigen computer werkt het zonder sleutels in testmodus (adressen komen in `.data/subscribers.jsonl`, er wordt niets verstuurd).

* **Stap voor stap instellen:** [docs/EMAIL-SETUP.md](docs/EMAIL-SETUP.md) (tool kiezen, API-sleutel, domein/SPF/DKIM/DMARC, bevestigings- en welkomstmail, AVG-checklist).
* **Letters als e-mail:** open `/email/`. Elke letter en de welkomstmail staan er als kant-en-klare mail (600 px, donkere stand, afmeldlink). Kopieer de HTML naar je e-mailtool.
* **Testen:** `npm test` draait de tests van het inschrijfpunt met een nagebootste e-mailtool.

## Cursussen en producten

In het CMS: **Courses & products**. Het eerste product is de grote kaart op de homepage. Je past titel, tekst, knop, link
en cover aan. Bij *Button type = form* krijg je een e-mailveld in plaats van een knop (zoals de Starter Kit).
Wil je een product niet laten zien? Zet **Hide on the site** aan: het blijft bewaard, maar staat nergens meer op de site. Er staan er nu drie zichtbaar (webdesign-dienst, premium guides en starter kit); de andere zijn verborgen, waaronder de Growth Course.
De grote kaart verwijst naar de landingspagina `/webdesign/`. Die staat los van de rest van de site in `public/webdesign/` (een kant-en-klare React-pagina met een eigen `v2.css`, de teksten staan in `app/routes-*.js`) en wordt dus niet door het CMS beheerd. Ze komt uit `webjoy-homepagina.zip`. Het formulier daarop verstuurt via FormSubmit naar jesse@webjoy.studio.
De pagina's **Courses**, **About**, **Purpose** en de juridische pagina's bewerk je als bestand in `src/pages/`.

## Online zetten

1. Zet de map op GitHub (`git init`, commit, push).
2. Koppel de repo aan **Netlify** of **Vercel** (build: `npm run build`, map: `dist`; `netlify.toml` staat al klaar).
3. Zet in `astro.config.mjs` je echte domein bij `site`.
4. Zet in `public/admin/config.yml` je repo bij `backend.repo` (`gebruikersnaam/repo`).
5. Zodat je online kunt inloggen op `jouwdomein.nl/admin/`:
   - **Netlify:** Site settings → Access control → OAuth → *Install provider* → GitHub, en haal in `config.yml` de twee
     regels onder "If you host on Netlify" uit de commentaar.
   - **Vercel/anders:** gebruik een OAuth-proxy, zie https://decapcms.org/docs/backends-overview/

Elke keer dat je online op **Publish** klikt, wordt er een commit gemaakt en bouwt de host de site opnieuw (± 1 minuut).

## Handige commando's

| Commando | Doet |
|---|---|
| `npm start` | site + CMS lokaal |
| `npm run build` | maakt de definitieve site in `dist/` |
| `npm run preview` | bekijkt die build lokaal |
| `npm test` | test het inschrijfpunt (geen sleutels nodig) |

## Opmaakregels

De site volgt de Webjoy-huisstijl (crème pagina, Google Sans Flex, zwarte pil als knop, pastelkleuren en de smileys). De bron staat in `docs/huisstijl-bron/`,
de regels voor lopende tekst in [BLOG-STIJL.md](BLOG-STIJL.md) en hoe de site het invult in [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md), met daarin ook hoe je
`tools/design-audit.js` draait om afwijkingen te meten. `public/tokens.css` verandert niet.

**Thumbnail van een letter:** kies in het CMS bij *Thumbnail image* een eigen afbeelding (liggend, ongeveer 1600 × 1000). Die komt op de kaart en bovenaan de letter. Zonder afbeelding maakt de site zelf een thumbnail met een paar grote woorden in de kleur van het thema; die woorden zet je bij *Thumbnail text*.

## Waar staat wat

```
src/content/letters/*.md   de letters (hier schrijft het CMS naar)
src/data/products.json     cursussen en producten
src/pages/                 pagina's (home, letters, courses, about, ...)
src/components, layouts/   kaarten, header, footer
BLOG-STIJL.md              de huisstijl-guide (leidend)
public/tokens.css          kleuren, vormen en letters uit de huisstijl (niet aanpassen)
public/styles.css          de opmaak, gebouwd op die tokens
docs/huisstijl-bron/       de originele huisstijl-bestanden (css, voorbeeldpagina, overzicht)
tools/design-audit.js      meet afwijkingen van het designsysteem
public/webdesign/          de landingspagina voor de webdesign-dienst (los pakket, eigen opmaak)
public/script.js           zoeken, filters, opslaan, inhoudsopgave, ...
public/admin/config.yml    instellingen van het CMS
server/subscribe.mjs       het inschrijfpunt (/api/subscribe) + koppelingen in server/providers/
src/lib/email.ts           de e-mailopmaak van letters en welkomstmail
docs/EMAIL-SETUP.md        handleiding e-mail instellen
```

De 14 letters met "Lorem ipsum" zijn placeholders. Vervang of verwijder ze in het CMS.
