# E-mail instellen: van inschrijfformulier tot nieuwsbrief

Dit is de handleiding om de formulieren op je site echt te laten werken. Reken op ongeveer een uur, en op een dag wachten
voordat je domeininstellingen (DNS) overal zijn doorgevoerd.

> **Belangrijk:** zolang dit niet is ingesteld, laat de site online een foutmelding zien bij het inschrijven. Dat is bewust:
> liever een eerlijke fout dan een nep-"You're in!". Op je eigen computer werken de formulieren wel (testmodus, zie onderaan).

## 1. Hoe een inschrijving verloopt

1. Iemand vult zijn e-mailadres in (header, footer, popup, in een letter, Starter Kit of Purpose-pagina).
2. De site stuurt het adres naar `/api/subscribe` (`server/subscribe.mjs`). Die controleert het adres, houdt bots buiten
   (verborgen veld, te-snel-invullen, alleen vanaf je eigen site, maximaal 5 pogingen per 10 minuten) en geeft het door aan je e-mailtool.
3. Je e-mailtool stuurt een **bevestigingsmail** (double opt-in). Pas na een klik op de link is iemand ingeschreven.
4. Daarna start je **welkomstmail** (automatisering in je e-mailtool, tekst in hoofdstuk 6).
5. Elke nieuwe letter gaat als nieuwsbrief uit (hoofdstuk 7). Onderaan staat een afmeldlink; die voegt je e-mailtool zelf toe.

Waarom double opt-in? In Nederland en de rest van de EU is aantoonbare toestemming verplicht. Met een bevestigingsklik heb je die,
je lijst blijft schoon (geen typfouten of nepadressen) en je mails belanden minder snel in de spam.

Het formulier zegt na het invullen daarom ook: "Check your inbox and confirm your email address." Het zegt nooit dat iemand al ingeschreven is.
Iedereen krijgt dezelfde melding, ook als het adres al op je lijst stond; zo kan niemand via je formulier opzoeken wie er op je lijst staat.

## 2. Kies je e-mailtool

De code ondersteunt twee tools. Je hoeft er maar één in te stellen.

| | **MailerLite** | **Buttondown** |
|---|---|---|
| Past bij | Mooie opmaak, automatiseringen, groeiende lijst | Eenvoudig, schrijven in Markdown, weinig instellen |
| Double opt-in | Zet je aan in je account | Staat standaard aan voor nieuwe abonnees |
| Welkomstmail / automatisering | Ja (automations) | Ja, eenvoudiger |
| RSS naar nieuwsbrief | Ja (RSS-campagne) | Ja |
| Gratis start | Ja, met een grens op het aantal abonnees (check de actuele grens op hun site) | Ja, met een grens op het aantal abonnees (check de actuele grens op hun site) |
| Eigen sleutel in `.env` | `MAILERLITE_API_KEY` | `BUTTONDOWN_API_KEY` |

Mijn advies: **MailerLite** als je automatiseringen en mooie mails wilt, **Buttondown** als je het zo simpel mogelijk wilt.
Controleer prijzen en gratis grenzen zelf bij de aanbieder; die veranderen.
Kit en Mailchimp kunnen ook, maar zijn niet ingebouwd. Zeg het als je ze wilt, dan voeg ik een koppeling toe.

## 3. Account en domein instellen (voor beide tools)

1. **Maak een account** en vul je afzendergegevens in. Je e-mailtool vraagt om een echt postadres: het moet onderaan elke nieuwsbrief staan.
2. **Verstuur vanaf je eigen domein**, bijvoorbeeld `jesse@jouwdomein.nl`, niet vanaf een gmail-adres. Mailtools weigeren (of
   markeren als spam) mails namens gmail.com.
3. **Verifieer je domein.** In je e-mailtool zoek je iets als *Domains* of *Authenticate domain*. Je krijgt DNS-records
   die je toevoegt bij waar je domein is geregistreerd (TransIP, Cloudflare, Namecheap, ...):

   | Record | Wat het doet | Zo ziet het eruit |
   |---|---|---|
   | **SPF** (TXT) | Zegt welke servers namens jouw domein mogen mailen | Je tool geeft de exacte waarde. Heb je al een SPF-record? Voeg het toe aan de bestaande, **maak er nooit twee**. |
   | **DKIM** (CNAME of TXT) | Een digitale handtekening onder elke mail | Je tool geeft de exacte naam en waarde |
   | **DMARC** (TXT op `_dmarc`) | Zegt wat er met mails zonder geldige SPF/DKIM moet gebeuren | Begin met `v=DMARC1; p=none; rua=mailto:jesse@jouwdomein.nl` en verscherp later naar `p=quarantine` |

   Gebruik de waarden uit je e-mailtool. Ga niet uit van voorbeelden uit andere bronnen. Na het opslaan duurt het een paar minuten tot een dag
   voor de tool "Verified" laat zien. Zonder deze drie records belanden je mails in de spam; Gmail en Yahoo eisen dit van grotere afzenders en het is voor iedereen verstandig.
4. **Test daarna** met mail-tester.com: stuur een testmail en kijk of je 9 of 10 van de 10 scoort.

## 4. MailerLite stap voor stap

Menunamen kunnen iets afwijken, zoek naar de termen.

1. **Groep aanmaken:** *Subscribers → Groups*, bijvoorbeeld "Webjoy letters". Het nummer (ID) van de groep heb je zo nodig, je vindt het in de adresbalk of via de API-instellingen.
2. **Double opt-in aanzetten:** in de accountinstellingen onder *Subscribe settings* (of zoek "double opt-in"). Zonder deze optie
   staan nieuwe abonnees meteen op "actief" en krijgt niemand een bevestigingsmail.
3. **Bevestigingsmail aanpassen** (zelfde plek), tekst in hoofdstuk 6.
4. **API-sleutel:** *Integrations → MailerLite API → Generate new token*. Kopieer hem één keer: je ziet hem daarna niet meer.
5. In je `.env` (lokaal) of bij je host (online):

   ```
   MAILERLITE_API_KEY=de-sleutel-hier
   MAILERLITE_GROUP_ID=123456
   # optioneel: extra groep per formulier, handig voor een eigen welkomstreeks
   # MAILERLITE_GROUP_IDS={"starter-kit":"222","purpose":"333"}
   ```

   Behandel de sleutel als een wachtwoord: nooit in de code, nooit in een chat of op GitHub.
6. De naam van het formulier (`source`: hero, footer, popup, inline, box, starter-kit, purpose) en de pagina komen als velden mee. Maak
   in MailerLite desgewenst de velden `source` en `signup_page` aan om ze terug te zien.

## 5. Buttondown stap voor stap

1. **API-sleutel:** *Settings → API* en kopieer de sleutel.
2. In `.env` of bij je host: `BUTTONDOWN_API_KEY=de-sleutel-hier`
3. Nieuwe abonnees krijgen automatisch een bevestigingsmail. De bron komt mee als label (`source-footer`, `source-popup`, ...).
4. Let op: de API-limiet bij het aanmaken van abonnees is beperkt (op moment van schrijven ongeveer 100 per dag); check de actuele limiet in hun documentatie.
   Meer inschrijvingen per dag? Kies dan MailerLite.

## 6. Teksten (Engels, zoals de site)

**Bevestigingsmail (double opt-in)**

- Onderwerp: `One click to confirm your subscription`
- Tekst: *Thanks for signing up for Webjoy. Please confirm your email address so I know it's really you. [Confirm my subscription] If you didn't sign up, ignore this email and nothing will happen.*

**Welkomstmail (automatisering "als iemand de groep binnenkomt")**

- Onderwerp: `You're in. Welcome to Webjoy`
- Gebruik de kant-en-klare opmaak: open `http://localhost:4321/email/welcome.html` of kopieer via `/email/` ("Copy HTML") en plak hem in een *Custom HTML*-mail.
  De afmeldlink is daarin al een plaatsaanduiding die je tool vervangt.

**Starter Kit leveren** (formulier `starter-kit`): maak in MailerLite een tweede automatisering voor de groep uit `MAILERLITE_GROUP_IDS`
met een mail die de downloadlink bevat. Heb je de PDF nog niet online staan? Zet hem dan bij je host of in je e-mailtool en link ernaar; de site slaat de PDF zelf niet op.

## 7. Een letter als nieuwsbrief versturen

**Handmatig (meeste controle):** open `/email/` op je site. Daar staat elke letter als kant-en-klare mail (600 px breed, werkt in Gmail,
Outlook en Apple Mail, met donkere stand, knop en afmeldlink). Klik "Copy HTML", maak in je tool een *Custom HTML*-campagne en plak de code.
Verstuur eerst een testmail naar jezelf.

**Automatisch (RSS):** koppel `https://jouwdomein.nl/rss.xml` aan een RSS-campagne in je tool. Elke nieuwe letter wordt dan
klaargezet of verstuurd (kies zelf of je eerst wilt goedkeuren; dat raad ik aan). Nadeel: je tool gebruikt dan zijn eigen opmaak in plaats van de huisstijl.

**De afmeldlink.** Dit is een plaatsaanduiding die je tool vervangt: `{$unsubscribe}` voor MailerLite en `{{ unsubscribe_url }}` voor Buttondown.
Welke wordt gebruikt hangt af van `EMAIL_PROVIDER` (standaard MailerLite). Gebruik je een andere tool, zet dan `EMAIL_UNSUBSCRIBE_TAG`
op de aanduiding van die tool.

## 8. Online zetten (Netlify)

1. Zet het project op GitHub en koppel de repo aan Netlify (zie README, "Online zetten").
2. Zet onder *Site configuration → Environment variables*:
   `SITE_URL` (je echte domein, met `https://`), de sleutel van je e-mailtool (`MAILERLITE_API_KEY` of `BUTTONDOWN_API_KEY`),
   en bij MailerLite `MAILERLITE_GROUP_ID`.
   **Let op:** zet de variabelen in de Netlify-instellingen, niet in `netlify.toml` (daar zijn ze niet beschikbaar voor functies). Heb je een betaald
   plan met "scopes", laat het bereik dan ook **Functions** bevatten. Een gewijzigde waarde werkt pas na een nieuwe deploy.
3. Deploy opnieuw. Het formulier praat via `netlify/functions/subscribe.mjs` met je e-mailtool; `netlify.toml` staat klaar.
4. **Vercel** kan ook (`api/subscribe.mjs`). Die route is niet in een echte Vercel-omgeving getest. Netlify is daarom de aanbevolen route.

## 9. Testen voor je live gaat

1. **Lokaal zonder sleutels:** `npm start`, vul een formulier in. Je ziet de succesmelding en het adres staat in `.data/subscribers.jsonl`. Er wordt niets verstuurd.
2. **Lokaal met sleutels:** zet de sleutel in `.env` en start opnieuw. Nu loopt het echt via je e-mailtool. Gebruik een eigen adres, en een tweede (bijvoorbeeld `jij+test@gmail.com`).
3. **Controleer:** bevestigingsmail binnen (niet in spam?), klik op de link, welkomstmail volgt, afmelden werkt, opnieuw inschrijven met hetzelfde adres geeft geen fout.
4. **Online:** herhaal stap 3 op je echte domein, ook op je telefoon.
5. **Foutmeldingen:** "Something went wrong on our side" betekent dat de e-mailtool de aanvraag weigerde. Kijk bij Netlify onder *Logs → Functions*:
   daar staat de reden (`[subscribe] mailerlite failed: ...`). Vaak is het een verkeerde sleutel of groep.

## 10. AVG-checklist

- [ ] Double opt-in staat aan en de bevestigingsmail werkt
- [ ] Onder elk formulier staat de regel met de link naar het privacybeleid (staat er al)
- [ ] Privacybeleid is nagelopen en `hello@yourdomain.com` is vervangen door je echte adres (juridisch laten controleren; dit is een startpunt)
- [ ] Je e-mailtool is als verwerker benoemd (de meeste hebben een verwerkersovereenkomst die je in je account accepteert)
- [ ] Elke mail heeft een werkende afmeldlink en je postadres
- [ ] Je mailt alleen mensen die zich hebben aangemeld en bevestigd, nooit geïmporteerde lijsten zonder toestemming

## Wat dit niet doet

- Geen account of inlog voor lezers. "Save for later" blijft in de browser van de bezoeker. Een "mail me mijn leeslijst"-knop of synchronisatie kan later.
- Geen statistieken. Wil je bezoekersaantallen zonder cookiebanner? Dan is een privacyvriendelijke tool als Plausible of Fathom een logische volgende stap.
- De koppelingen met MailerLite en Buttondown zijn gebouwd naar hun documentatie en met een nagebootste (mock) server getest.
  Ze zijn **niet** getest met een echt account; doe dat met hoofdstuk 9 voordat je live gaat.
