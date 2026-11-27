import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { REVIEWS } from "@/content/reviews";

/* Proefopzet voor de homepage.

   De secties staan in dezelfde volgorde en opbouw als op de voorbeeldsite:
   hero met logoticker, over + dienstenraster van 3x2 met stippeniconen,
   reviewcarrousel, donker statementpaneel, aanpak in tabbladen, accentpaneel
   met tijdlijnbalken, werkraster met vierkante beelden, een vol-breed donker
   blok met verspreide quotes rond een gecentreerde kop, rijen met een
   actieknop, een gecentreerde invulzin als contactformulier en een voettekst
   met linkkolommen en een groot woordmerk.

   Alle teksten komen van de bestaande Webjoy-homepage. Op noindex zolang dit
   een proef is.                                                              */

export const Route = createFileRoute("/v2")({
  head: () => ({
    meta: [
      { title: "Proefopzet homepage | Webjoy" },
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [{ rel: "stylesheet", href: "/v2.css" }],
    scripts: [{ src: "/smiley-fysica.js", defer: true }],
  }),
  component: V2,
});

/* ---------- Hulpjes ---------- */

function Woorden({ tekst }: { tekst: string }) {
  const delen = tekst.split(" ");
  return (
    <>
      {delen.map((w, i) => (
        <span key={i} className="v2-w" style={{ ["--w" as string]: `${i * 0.04}s` }}>
          {w}{i < delen.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

function Pijl({ hoek = 0 }: { hoek?: number }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
         style={hoek ? { transform: `rotate(${hoek}deg)` } : undefined}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Ster() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0c.6 6.3 5.7 11.4 12 12-6.3.6-11.4 5.7-12 12-.6-6.3-5.7-11.4-12-12C6.3 11.4 11.4 6.3 12 0Z" />
    </svg>
  );
}

/* De kleine knoppen rechtsboven in een mail. */
function Ikoon({ naam }: { naam: "ster" | "antwoord" | "meer" }) {
  const pad = {
    ster: "M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-2.9L6.7 19.6l1.1-6L3.4 9.4l6-.8L12 3z",
    antwoord: "M9 7L4 12l5 5M4 12h9a7 7 0 017 7",
    meer: "M12 5.5v.01M12 12v.01M12 18.5v.01",
  }[naam];
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={pad} />
    </svg>
  );
}

/* Alle grote knoppen dragen de smiley in het blauwe vlak: dat is het merkteken
   en het maakt in één oogopslag duidelijk wat dé actie op de pagina is. */
/* Het sterretje dat hier eerst stond, vervangen door een smiley van dezelfde
   grootte als de tekst eromheen. Bewust niet smiley-v-4: dat is de oranje van
   de knop, en die moet van de actie blijven. */
function Vonk() {
  return <img className="v2-vonk" src="/assets/smileys-v2/smiley-v-9.svg" alt="" aria-hidden="true" />;
}

function Knop({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="v2-btn">
      <span className="v2-btn__ic v2-btn__ic--smiley">
        <img src="/assets/smileys-v2/smiley-v-4.svg" alt="" aria-hidden="true" />
      </span>
      {children}
    </a>
  );
}

function KnopKlein({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="v2-btn-sm">
      <span><Pijl hoek={-45} /></span>
      {children}
    </a>
  );
}

/* De stippentekening linksboven op een dienstentegel. Elk patroon staat voor
   de dienst zelf, in hetzelfde raster van 30 bij 30 met stippen van r=3.6 als
   de trap in de hero. Een stip met `om` krijgt de omgekeerde kleur, zodat hij
   ook op een donkere of gekleurde tegel als kern leest. */
type Stip = [number, number] | [number, number, "om"];

const ICOON: Record<string, Stip[]> = {
  /* Merk én site: een gesloten blok (het merk) met een kolom ernaast (de
     pagina), samen één geheel. */
  merkEnSite: [[4, 4], [15, 4], [4, 15], [15, 15], [26, 4], [26, 15], [26, 26]],
  /* Een pagina: een balk bovenin met tekstregels die korter worden. */
  site: [[4, 4], [15, 4], [26, 4], [4, 15], [15, 15], [4, 26]],
  /* Een merk: één kern met alles eromheen gericht op dat midden. */
  merk: [[15, 4], [4, 15], [15, 15, "om"], [26, 15], [15, 26]],
  /* Een webshop: een raster met producten en er gaat er één de mand in. */
  shop: [[4, 4], [15, 4], [4, 15], [15, 15], [26, 26]],
  /* De Glow-Up: dezelfde trap omhoog als in de hero, het beeld van groei. */
  groei: [[4, 26], [15, 26], [26, 26], [15, 15], [26, 15], [26, 4]],
  /* Conversie: een trechter, breed boven en smal onder. */
  trechter: [[4, 4], [15, 4], [26, 4], [9.5, 15], [20.5, 15], [15, 26]],
};

function Stippen({ naam }: { naam: keyof typeof ICOON }) {
  return (
    <svg className="v2-stip" viewBox="0 0 30 30" aria-hidden="true">
      {ICOON[naam]!.map(([cx, cy, om], i) => (
        <circle key={i} cx={cx} cy={cy} r="3.6" className={om ? "om" : undefined} />
      ))}
    </svg>
  );
}

/* Een getal dat optelt zodra het in beeld komt. Duur en curve zijn die van het
   voorbeeld: 1600ms met 1 - (1-t)^3, en bij een bewegingsvoorkeur staat het
   eindgetal er meteen. */
function Teller({ naar }: { naar: number }) {
  const span = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = span.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = String(naar);
      return;
    }
    let frame = 0;
    const obs = new IntersectionObserver(([e], o) => {
      if (!e?.isIntersecting) return;
      o.disconnect();
      const begin = performance.now();
      const tik = (nu: number) => {
        const t = Math.min((nu - begin) / 1600, 1);
        el.textContent = String(Math.round(naar * (1 - Math.pow(1 - t, 3))));
        if (t < 1) frame = requestAnimationFrame(tik);
      };
      el.textContent = "0";
      frame = requestAnimationFrame(tik);
    }, { threshold: 0.6 });
    obs.observe(el);
    return () => { obs.disconnect(); cancelAnimationFrame(frame); };
  }, [naar]);

  return <span ref={span}>{naar}</span>;
}

/* Het pijltje naast een cijfer, nagetekend van het voorbeeld: een schacht van
   zeven bollen die elkaar net raken en daardoor als streep leest, met vier
   losse bollen erboven en eronder die samen de punt vormen. */
function StipPijl() {
  const schacht = [1.7, 4.8, 7.9, 11, 14.1, 17.2, 20.3];
  return (
    <svg className="v2-stats__pijl" viewBox="0 0 22 16" aria-hidden="true">
      {schacht.map((cx) => <circle key={cx} cx={cx} cy="8" r="1.7" />)}
      <circle cx="14" cy="1.7" r="1.7" /><circle cx="17.2" cy="4.85" r="1.7" />
      <circle cx="17.2" cy="11.15" r="1.7" /><circle cx="14" cy="14.3" r="1.7" />
    </svg>
  );
}

/* ---------- Inhoud, overgenomen van de bestaande homepage ---------- */

/* Drie items plus één knop rechts, net als het voorbeeld. */
const MENU = [
  { naam: "Over", pad: "#over" },
  { naam: "Aanpak", pad: "#aanpak" },
  { naam: "Werk", pad: "#werk" },
];

/* De lade toont dezelfde drie items als de balk, met de actieknop eronder:
   zo is de navigatie op elk formaat hetzelfde. */
const LADE = MENU;

/* De hoogte per logo, zodat ze even groot vóélen in plaats van even hoog te
   zijn. Twee dingen bepalen dat:

   1. De verhouding. PACPROTECT is een woordmerk van 11:1; op dezelfde hoogte
      als de rest wordt dat 380px breed en overheerst het de strook.
   2. Hoeveel loze ruimte er ín het bestand zit. Bij Koffiebazen beslaat het
      eigenlijke merk maar 58% van de bestandshoogte en bij Yourhome 82%, tegen
      97-99% bij Urban Arrow en PACPROTECT. Op gelijke hoogte ogen die eerste
      twee dus kleiner. De hoogtes hieronder zijn zo gekozen dat het zichtbare
      merk bij alle vijf rond de 29-31px uitkomt. */
const LOGOS = [
  { src: "/assets/logos-klanten/clarify.svg", alt: "Clarify", h: 36 },
  { src: "/assets/logos-klanten/koffiebazen.webp", alt: "Koffiebazen", h: 50 },
  { src: "/assets/logos-klanten/pacprotect.webp", alt: "PACPROTECT", h: 21 },
  { src: "/assets/logos-klanten/urban-arrow.webp", alt: "Urban Arrow", h: 30 },
  { src: "/assets/logos-klanten/yourhome.webp", alt: "Yourhome", h: 35 },
];
const logoHoogte = (src: string) => LOGOS.find((l) => l.src === src)?.h ?? 32;

/* Echte portretten waar ik ze heb; de rest houdt de gekleurde initialen. */
const PORTRET: Record<string, string> = {
  "Ronald Klein": "/assets/reviews/ronald.webp",
  "Lody Bunsschoten": "/assets/reviews/lody.webp",
  "Wiekert Jager": "/assets/reviews/wiekert.webp",
};

/* Welke klant welk logo heeft. Staat een klant er niet bij, dan komt de naam
   als woordmerk op dezelfde plek; een logo verzinnen heeft geen zin.
   Ontbreken nu: Gemeente Amsterdam, de Producent, Groene Groeiers, SuperSchoon,
   Garage Dorenbos en Madegro. Zet die bestanden in public/assets/logos-klanten
   en vul ze hieronder aan, dan verschijnen ze vanzelf. */
const KLANTLOGO: Record<string, string> = {
  "Clarify": "/assets/logos-klanten/clarify.svg",
  "Koffiebazen": "/assets/logos-klanten/koffiebazen.webp",
  "PACPROTECT": "/assets/logos-klanten/pacprotect.webp",
  "Urban Arrow": "/assets/logos-klanten/urban-arrow.webp",
  "Yourhome": "/assets/logos-klanten/yourhome.webp",
};

/* ⚠️ PLAATSVERVANGERS. Hoe lang de samenwerking duurde, per klant. Deze getallen
   zijn verzonnen zodat de kaart compleet te beoordelen is; vul ze in met de
   echte duur voordat dit live gaat. */
const DUUR: Record<string, string> = {
  "Koffiebazen": "6 maanden",
  "Yourhome": "4 maanden",
  "Gemeente Amsterdam": "8 maanden",
  "de Producent": "3 maanden",
  "De Producent": "3 maanden",
  "Groene Groeiers": "5 maanden",
  "SuperSchoon": "2 maanden",
  "Garage Dorenbos B.V.": "3 maanden",
  "Madegro": "7 maanden",
};

/* De klanten met een logo eerst, zodat de strook meteen met merken opent. */
const MET_LOGO = ["Koffiebazen", "Yourhome"];

/* De twee mensen achter Webjoy. Van Karsten is er nog geen portret; zolang dat
   er niet is, staat er een plaatsvervanger met zijn initialen. */
const TEAM = [
  {
    naam: "Jesse de Groot",
    rol: "Founder",
    beeld: "/assets/team/jesse-founder.webp",
    alt: "Jesse de Groot, oprichter van Webjoy",
    regel: "Strategie, ontwerp en bouw. Reageert doorgaans binnen een uur.",
  },
  {
    naam: "Karsten de Groot",
    rol: "Sales",
    beeld: null,
    alt: "",
    regel: "Eerste gesprek, offerte en planning.",
  },
];

const DIENSTEN = [
  { icoon: "merkEnSite", titel: "Branding + Website", tekst: "Voor wanneer je voelt dat het totaalplaatje opnieuw mag kloppen. Een merkidentiteit die doorvertaald wordt naar een site die visueel, inhoudelijk en strategisch één geheel is." },
  { icoon: "site", titel: "Website", tekst: "Een website die niet alleen mooi oogt, maar je merk helder vertaalt naar een sterke online ervaring. Structuur, uitstraling en detail afgestemd op wat je wilt bereiken." },
  { icoon: "merk", titel: "Branding", tekst: "Een sterke visuele identiteit geeft je merk richting, herkenning en vertrouwen. Van logo tot kleur, typografie en de elementen die samen je merk vormen." },
  { icoon: "shop", titel: "Webshop", tekst: "Van productpagina tot afrekenen: zo min mogelijk stappen tussen willen en bestellen, en een beheeromgeving waar je zelf uit de voeten kunt." },
  { icoon: "groei", titel: "The Glow-Up", tekst: "In 21 dagen staat er een merk en een website die kloppen bij wat je bedrijf nu is, met twee feedbackrondes waarin je alles kwijt kunt." },
  { icoon: "trechter", titel: "Conversiegericht design", tekst: "Elke pagina is gebouwd om te overtuigen, niet alleen om mooi te zijn. En elk doel is meetbaar, ook in Google." },
] as const;

/* Zelfde opzet als de prijzensectie van het voorbeeld: per doelgroep eerst in
   één zin voor wie het is, daarna wat je concreet krijgt. Geen procesverhaal
   maar leverbaar werk, want dat is wat iemand afrekent.

   De belofte onderaan (21 dagen, twee feedbackrondes, anders drie maanden
   onderhoud gratis) staat zo ook op de bestaande homepage. */
const AANPAK = {
  "Branding + Website": {
    /* Bewust leeg: deze ruiter opent meteen met de stappen. */
    intro: "",
    stappen: [
      {
        kop: "Positionering",
        tekst: "Eén zin die vertelt voor wie je werkt en waarom jij. Daar hangt alles aan: je merk, je site en je prijs.",
        chips: ["Doelgroep", "Concurrentie", "Belofte"],
      },
      { kop: "Merkidentiteit", tekst: "Logo, kleur en typografie, plus een merkgids zodat alles wat je later laat maken klopt." },
      { kop: "Website", tekst: "Elke pagina heeft één doel en één actie. Teksten schrijf ik erbij, in jouw woorden." },
      { kop: "Live in 21 dagen", tekst: "Twee feedbackrondes waarin je alles kwijt kunt. Haal ik die 21 dagen niet, dan krijg je drie maanden onderhoud gratis." },
    ],
  },
  "Website": {
    intro: "Je merk klopt, je site niet. Bezoekers haken af voordat ze zien wat je kunt.",
    stappen: [
      {
        kop: "Structuur",
        tekst: "Welke pagina's je nodig hebt en wat elke pagina moet opleveren. Niet meer, niet minder.",
        chips: ["Paginastructuur", "Doel per pagina", "Zoekwoorden"],
      },
      { kop: "Teksten", tekst: "Conversiegerichte copy per pagina. Geen vulzinnen over passie en kwaliteit." },
      { kop: "Bouw", tekst: "Snel, vindbaar en op elk scherm te lezen. Zelf aanpasbaar zonder mij." },
      { kop: "Live in 21 dagen", tekst: "Twee feedbackrondes. Haal ik die 21 dagen niet, dan krijg je drie maanden onderhoud gratis." },
    ],
  },
  "Branding": {
    intro: "Je wordt vergeleken op prijs, omdat niemand ziet waarom jij anders bent.",
    stappen: [
      {
        kop: "Positionering",
        tekst: "Wie je klant is, wat hij al heeft geprobeerd en welke woorden hij zelf gebruikt.",
        chips: ["Doelgroep", "Concurrentie", "Belofte"],
      },
      { kop: "Identiteit", tekst: "Logo, kleur en typografie die samen één merk vormen in plaats van losse onderdelen." },
      { kop: "Merkgids", tekst: "Eén document waarmee elke ontwerper, drukker en bureau na mij dezelfde kant op werkt." },
      { kop: "Toepassing", tekst: "Doorgezet op de plekken waar je klanten je zien: site, offerte, socials en drukwerk." },
    ],
  },
} as const;

const RIJEN = [
  { kop: "Doe de kwalificatie", tekst: "Acht korte vragen. Je weet binnen 30 seconden of het een match is en wat een traject bij jou zou kosten.", actie: "/kwalificatie.html", knop: "Starten" },
  { kop: "Nog iets wat we niet besproken hebben?", tekst: "Liever eerst een gesprek? Bel of app, dan hoor je direct of ik iets voor je kan betekenen. Ik reageer doorgaans binnen een uur.", actie: "https://wa.me/31655287980", knop: "WhatsApp" },
];

/* De zwevende hero-smileys. Welke smiley, welke zweefbeweging en met hoeveel
   vertraging hij oppopt: één op één uit index.html (.gl-shape-1 t/m 4).
   Maat en plek staan in v2.css, zodat de telefoonmaten kunnen winnen. */
const ZWEVERS = [
  { n: 3, plek: 1, zweef: 1, d: ".15s" },
  { n: 7, plek: 2, zweef: 2, d: ".3s" },
  { n: 1, plek: 3, zweef: 3, d: ".45s" },
  { n: 5, plek: 4, zweef: 2, d: ".55s" },
];

const KEUZES = ["website", "merk", "webshop", "Glow-Up"];

const KLEUREN = ["#FFE7A3", "#CFE0FF", "#CCEEE5", "#FFD9F7", "#E3DCD2"];
const initialen = (n: string) => n.split(" ").map((d) => d[0]).slice(0, 2).join("");
const bedrijf = (rol: string) => rol.split(",").pop()!.trim();
const functie = (rol: string) => rol.split(",")[0]!.trim();


/* ---------- Pagina ---------- */

function V2() {
  const [gekrompen, setGekrompen] = useState(false);
  const [lade, setLade] = useState(false);
  const [gemonteerd, setGemonteerd] = useState(false);
  useEffect(() => setGemonteerd(true), []);

  /* ScrollSmoother verplaatst de inhoud met een transform, dus de browser kan
     zelf niet meer naar een anker springen: een klik op #aanpak doet dan
     niets. Daarom vangen we die klikken op en laten we de smoother scrollen.
     Zonder smoother (bewegingsvoorkeur uit, of nog niet geladen) valt hij
     terug op het gewone gedrag. */
  useEffect(() => {
    const MARGE = 110;
    const klik = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as HTMLElement | null)?.closest?.('a[href^="#"]');
      const naar = link?.getAttribute("href");
      if (!naar || naar === "#") return;
      const doel = document.getElementById(decodeURIComponent(naar.slice(1)));
      if (!doel) return;
      e.preventDefault();
      const sm = (window as { smoother?: () => { scrollTo: (d: Element, s: boolean, p: string) => void } | null }).smoother?.();
      if (sm) sm.scrollTo(doel, true, `top ${MARGE}px`);
      else window.scrollTo({ top: doel.getBoundingClientRect().top + window.scrollY - MARGE, behavior: "smooth" });
      history.replaceState(history.state, "", naar);
    };
    document.addEventListener("click", klik);
    return () => document.removeEventListener("click", klik);
  }, []);

  /* Het speelveld bestaat alleen in de browser. De server zet een leeg blok
     neer, React hydrateert dat (identiek, dus geen verschil) en pas daarna
     maakt React het veld aan. Zo hydrateert React de smileys nooit: het script
     vult een node die React zelf na de hydratatie heeft gemaakt. Het veld
     meteen meerenderen leverde "Hydration failed" op, waarna React de hele
     tak weggooide en opnieuw opbouwde. */
  const [speelveldAan, setSpeelveldAan] = useState(false);
  useEffect(() => setSpeelveldAan(true), []);
  useEffect(() => {
    if (!speelveldAan) return;
    const start = () => (window as { webjoySmileys?: () => void }).webjoySmileys?.();
    start();
    const id = window.setTimeout(start, 600);
    return () => window.clearTimeout(id);
  }, [speelveldAan]);
  const [tab, setTab] = useState<keyof typeof AANPAK>("Branding + Website");
  const [keuze, setKeuze] = useState(KEUZES[0]!);
  const [versturen, setVersturen] = useState<"rust" | "bezig" | "klaar" | "fout">("rust");

  /* Klanten met een logo vooraan in de strook. Dit staat in de component en niet
     op moduleniveau: de routesplitser neemt een berekende module-const niet mee
     naar de componentbundel. */
  const reviews = useMemo(
    () => [...REVIEWS].sort((a, b) =>
      (MET_LOGO.includes(bedrijf(a.rol)) ? 0 : 1) - (MET_LOGO.includes(bedrijf(b.rol)) ? 0 : 1)),
    [],
  );

  useEffect(() => {
    const op = () => setGekrompen(window.scrollY > 24);
    op();
    window.addEventListener("scroll", op, { passive: true });
    return () => window.removeEventListener("scroll", op);
  }, []);

  useEffect(() => {
    document.body.style.overflow = lade ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [lade]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (regels) => regels.forEach((r) => {
        if (!r.isIntersecting) return;
        r.target.classList.add("v2-zichtbaar");
        obs.unobserve(r.target);
      }),
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );
    document.querySelectorAll("[data-onthul]").forEach((d) => obs.observe(d));
    return () => obs.disconnect();
  }, []);

  /* De dienstenrij is op een telefoon een veegbare carrousel; deze twee
     knoppen schuiven er één kaart per klik doorheen en verbergen zichzelf aan
     het begin en het eind. Op grotere schermen staat het raster er gewoon. */
  const dienstSpoor = useRef<HTMLUListElement>(null);
  const [dTerug, setDTerug] = useState(false);
  const [dVerder, setDVerder] = useState(true);

  useEffect(() => {
    const el = dienstSpoor.current;
    if (!el) return;
    const meet = () => {
      setDTerug(el.scrollLeft > 4);
      setDVerder(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };
    meet();
    const ro = new ResizeObserver(meet);
    ro.observe(el);
    el.addEventListener("scroll", meet, { passive: true });
    window.addEventListener("resize", meet);
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", meet);
      window.removeEventListener("resize", meet);
    };
  }, []);

  const schuifDienst = (r: 1 | -1) => {
    const el = dienstSpoor.current;
    if (!el) return;
    const kaart = el.firstElementChild as HTMLElement | null;
    el.scrollBy({ left: r * ((kaart?.offsetWidth ?? 300) + 16), behavior: "smooth" });
  };

  const verstuur = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setVersturen("bezig");
    try {
      const data = new FormData(form);
      data.set("onderwerp", keuze);
      const res = await fetch("https://formsubmit.co/ajax/jesse@webjoy.studio", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      if (!res.ok) throw new Error(String(res.status));
      setVersturen("klaar");
      form.reset();
    } catch {
      setVersturen("fout");
    }
  };

  /* ScrollSmoother zet een transform op de inhoud, en daarbinnen werkt
     position:fixed niet meer. De kop en de lade gaan daarom naar body. Vóór
     hydratatie staan ze gewoon in de pagina, zodat er geen flits ontstaat. */
  const kopEnLade = (
    <>
      <header className={`v2-kop${gekrompen ? " is-gekrompen" : ""}`}>
        <div className="v2-kop-vak">
          <a href="/v2" className="v2-merk" aria-label="Webjoy, naar boven">
            <img src="/assets/logo/webjoy-logo.svg" alt="Webjoy" width={639} height={186} decoding="async" />
          </a>
          <nav className="v2-menu">
            {MENU.map((m) => <a href={m.pad} key={m.pad}>{m.naam}</a>)}
          </nav>
          <a href="#contact" className="v2-kop-cta">Plan een gesprek</a>
          <button
            className="v2-burger"
            aria-expanded={lade}
            aria-controls="v2-lade"
            aria-label={lade ? "Menu sluiten" : "Menu openen"}
            onClick={() => setLade((v) => !v)}
          >
            <i /><i />
          </button>
        </div>
      </header>

      <div className={`v2-lade${lade ? " is-open" : ""}`} id="v2-lade" aria-hidden={!lade}>
        {LADE.map((m) => (
          <a href={m.pad} key={m.pad} onClick={() => setLade(false)}>
            {m.naam} <Pijl hoek={-45} />
          </a>
        ))}
        <Knop href="/kwalificatie.html">Doe de kwalificatie</Knop>
      </div>
    </>
  );

  return (
    <div className="v2">
      {gemonteerd ? createPortal(kopEnLade, document.body) : kopEnLade}

      {/* 0 — Hero */}
      <section className="v2-hero">
        <div className="v2-hero__glow" aria-hidden="true" />

        {/* De vier zwevende smileys van de bestaande homepage, met dezelfde
            plekken, maten en vertragingen. Ze poppen op bij het laden en
            blijven daarna rondzweven. */}
        {ZWEVERS.map((z) => (
          <div key={z.n} aria-hidden="true"
               className={`v2-zwever v2-zweef-${z.zweef} v2-zwever-${z.plek}`}>
            <img src={`/assets/smileys-v2/smiley-v-${z.n}.svg`} alt=""
                 style={{ ["--d" as string]: z.d }} />
          </div>
        ))}
        <div className="v2-container" data-onthul>
          <h1 className="v2-xl v2-hero__titel">
            <Woorden tekst="Design voor bureaus" />
            {/* Eén punt: één bedrijf. De zes punten daarna lopen als een trap
                omhoog, het beeld van doorgroeien. Zelfde opbouw als het
                voorbeeld, alleen in het Nederlands. */}
            <span className="v2-hero__dot" aria-hidden="true" />
            <br />
            <Woorden tekst="en scale-ups" />
            <span className="v2-hero__dots" aria-hidden="true">
              <svg viewBox="0 0 30 30">
                <circle cx="4" cy="26" r="3.6" /><circle cx="15" cy="26" r="3.6" /><circle cx="26" cy="26" r="3.6" />
                <circle cx="15" cy="15" r="3.6" /><circle cx="26" cy="15" r="3.6" />
                <circle cx="26" cy="4" r="3.6" />
              </svg>
            </span>
          </h1>
          <p className="v2-lead v2-op" style={{ ["--d" as string]: ".08s" }}>
            Merk, website en copy voor B2B-bureaus, consultants en experts die &euro;100K+ per jaar draaien.
          </p>
          <div className="v2-hero__acties v2-op" style={{ ["--d" as string]: ".16s" }}>
            <Knop href="/kwalificatie.html">Doe de kwalificatie</Knop>
            <span className="v2-hero__spots"><Vonk />4,9/5 uit 30+ reviews</span>
          </div>
        </div>
        <div className="v2-container" data-onthul>
          <div className="v2-ticker v2-op" style={{ ["--d" as string]: ".24s" }}>
            <span className="v2-pil"><Vonk />Ik werk met de Nederlandse top</span>
            <div className="v2-marquee">
              <div className="v2-marquee__track">
                {[...LOGOS, ...LOGOS].map((l, i) => (
                  <img key={i} src={l.src} alt={i < LOGOS.length ? l.alt : ""} aria-hidden={i >= LOGOS.length}
                       style={{ ["--lh" as string]: `${l.h}px` }} loading="lazy" decoding="async" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1 — Over + dienstenraster */}
      <section className="v2-sectie" id="over">
        <div className="v2-container" data-onthul>
          <div className="v2-over">
            <div className="v2-over__links">
              <p className="v2-oog v2-op">Over</p>
              <h2 className="v2-lg">
                <Woorden tekst="Webdesign &amp; brandingstudio" />{" "}
                <span className="v2-muted"><Woorden tekst="uit Purmerend." /></span>
              </h2>
              <p className="v2-lead v2-op" style={{ ["--d" as string]: ".08s" }}>
                Elk project begint met scherpe strategie. Die breng ik tot leven in een website
                die opvalt, overtuigt en blijft groeien, met jou aan het roer.
              </p>
              <div className="v2-op" style={{ ["--d" as string]: ".14s" }}>
                <Knop href="#contact">Werk samen</Knop>
              </div>
            </div>
            {/* Twee tellers, zoals op de voorbeeldsite. Het eerste getal komt uit
                de reviews op de site. ⚠️ Het bedrag is een PLAATSVERVANGER:
                Jesse rekent het nog uit en vervangt het dan. */}
            <ul className="v2-stats">
              <li className="v2-op">
                <StipPijl />
                <div>
                  <strong><Teller naar={30} />+</strong>
                  <span>teams werkten met Webjoy</span>
                </div>
              </li>
              <li className="v2-op" style={{ ["--d" as string]: ".07s" }}>
                <StipPijl />
                <div>
                  <strong>&euro;<Teller naar={600} />K+</strong>
                  <span>omzet voor onze klanten</span>
                </div>
              </li>
            </ul>
          </div>

          {/* De pijlen hangen aan deze wikkel; zonder positioneringscontext
              zweven ze ergens anders op de pagina. */}
          <div className="v2-dienstenwrap">
          <ul className="v2-diensten" ref={dienstSpoor}>
            {DIENSTEN.map((d, i) => (
              <li
                className="v2-svc v2-op"
                key={d.titel}
                style={{ ["--d" as string]: `${(i % 3) * 0.06}s` }}
                tabIndex={0}
              >
                <div className="v2-svc__kant v2-svc__kant--voor">
                  <Stippen naam={d.icoon} />
                  <h3>{d.titel}</h3>
                </div>
                <div className="v2-svc__kant v2-svc__kant--achter">
                  <Stippen naam={d.icoon} />
                  <p>{d.tekst}</p>
                </div>
              </li>
            ))}
          </ul>

          <button className="v2-svc-pijl v2-svc-pijl--terug" hidden={!dTerug}
                  onClick={() => schuifDienst(-1)} aria-label="Vorige dienst">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button className="v2-svc-pijl v2-svc-pijl--verder" hidden={!dVerder}
                  onClick={() => schuifDienst(1)} aria-label="Volgende dienst">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
          </div>
        </div>
      </section>

      {/* 2 — Reviewcarrousel */}
      <section className="v2-sectie" id="reviews">
        <div className="v2-container" data-onthul>
          <p className="v2-oog v2-op">Reviews</p>
          <Spoor
            label="reviews"
            kop={(pijlen) => (
              <>
                <div className="v2-werk__kop">
                  <div>
                    <h2 className="v2-lg"><Woorden tekst="Waarom bedrijven voor mij kiezen" /></h2>
                    <p className="v2-lead v2-op" style={{ ["--d" as string]: ".08s" }}>
                      Je aanbod is een dikke 10/10. Dit zeggen de klanten bij wie de uitstraling
                      er inmiddels bij past.
                    </p>
                  </div>
                  <div className="v2-navpijlen v2-op">{pijlen}</div>
                </div>
                <hr className="v2-rule" />
              </>
            )}
            kinderen={reviews.slice(0, 8).map((r, i) => {
              const merk = bedrijf(r.rol);
              const logo = KLANTLOGO[merk];
              return (
                <article className="v2-review" key={r.naam}>
                  <div className="v2-review__top">
                    <span className="v2-status">{DUUR[merk] ?? "\u2014"}</span>
                    {logo
                      ? <img className="v2-review__logo" src={logo} alt={merk} loading="lazy" decoding="async" />
                      : <span className="v2-review__naamlogo">{merk}</span>}
                  </div>
                  <div className="v2-review__body">
                    <div className="v2-persoon">
                      {PORTRET[r.naam]
                        ? <img className="v2-bol" src={PORTRET[r.naam]} alt="" width={40} height={40} loading="lazy" decoding="async" />
                        : <span className="v2-bol" style={{ background: KLEUREN[i % KLEUREN.length] }}>{initialen(r.naam)}</span>}
                      <div>
                        <b>{r.naam}</b>
                        <span>{functie(r.rol)}</span>
                      </div>
                    </div>
                    <p>{r.quote}</p>
                  </div>
                </article>
              );
            })}
          />
        </div>
      </section>

      {/* 3 — Donker statementpaneel */}
      <section className="v2-sectie v2-sectie--paneel">
        <div className="v2-container v2-container--rand">
          <div className="v2-paneel v2-donker" data-onthul>
            <h2 className="v2-xl">
              <span className="v2-muted"><Woorden tekst="Wij werken anders." /></span><br />
              <Woorden tekst="Een mooi ontwerp is het minimum. Scherpe positionering is wat het verschil maakt." />
            </h2>
            <div className="v2-anders__voet">
              <div className="v2-msg v2-op" style={{ ["--d" as string]: ".18s" }}>
                <span className="v2-msg__bol" aria-hidden="true" />
                <div>
                  <b>Tobias</b><time>11:52</time>
                  <p>
                    De samenwerking was verfrissend. Je aanpak is gestructureerd en je
                    ontwerpkeuzes zijn onderbouwd.
                  </p>
                </div>
              </div>
              {/* Van Gemeente Amsterdam is er geen logobestand, dus staat hier
                  hun naam als woordmerk. Zet het logo in
                  public/assets/logos-klanten en vervang dit door een <img>. */}
              <span className="v2-anders__klant v2-op" style={{ ["--d" as string]: ".24s" }}>
                <span className="v2-anders__naam">Gemeente Amsterdam</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4 — Aanpak in tabbladen */}
      <section className="v2-sectie v2-sectie--prijs" id="aanpak">
        <div className="v2-container" data-onthul>
          <p className="v2-oog v2-op">Wat je krijgt</p>
          {/* ⚠️ Het voorbeeld noemt hier het bedrag ("we charge $18K/mo").
              Zodra Jesse een vast tarief wil noemen hoort dat in deze kop. */}
          <h2 className="v2-xl"><Woorden tekst="Geen giswerk. Je weet wat je krijgt, wat het kost en wanneer het live staat." /></h2>
          <div className="v2-op" style={{ ["--d" as string]: ".12s", marginTop: "48px" }}>
            <Knop href="#contact">Vraag de prijs</Knop>
          </div>
        </div>

        {/* De mappenrij staat buiten de tekstbak: op het voorbeeld loopt die
            breder door, tot 10px van de schermrand. */}
        <div className="v2-tabs v2-op" data-onthul>
            <div className="v2-tabs__lijst" role="tablist">
              {(Object.keys(AANPAK) as (keyof typeof AANPAK)[]).map((naam) => (
                <button key={naam} className="v2-tab" role="tab" aria-selected={tab === naam} onClick={() => setTab(naam)}>
                  {naam}
                </button>
              ))}
            </div>
            {/* Welke ruiter actief is bepaalt welke bovenhoek vierkant blijft:
                die hoek sluit aan op de ruiter erboven. */}
            <div className="v2-tabs__paneel" data-ruiter={
              (Object.keys(AANPAK) as (keyof typeof AANPAK)[]).indexOf(tab) === 0 ? "eerste"
                : (Object.keys(AANPAK) as (keyof typeof AANPAK)[]).indexOf(tab) === Object.keys(AANPAK).length - 1 ? "laatste"
                : "midden"
            }>
              {AANPAK[tab].intro && <p>{AANPAK[tab].intro}</p>}
              <dl className="v2-steps">
                {AANPAK[tab].stappen.map((s) => (
                  <div className="v2-step" key={s.kop}>
                    <dt>{s.kop}</dt>
                    <dd>
                      {s.tekst}
                      {"chips" in s && (
                        <span className="v2-chips">
                          {s.chips.map((c) => <span key={c}>{c}</span>)}
                        </span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
        </div>
      </section>

      {/* 5 — Accentpaneel met tijdlijn */}
      <section className="v2-sectie v2-sectie--accent">
        <div className="v2-container v2-container--rand">
          <div className="v2-paneel v2-accent" data-onthul>
            {/* Zelfde gedachte als op de voorbeeldsite ("Don't pause your roadmap
                to hire, keep product moving"), in het Nederlands. De kop en de
                balken eronder vertellen samen één verhaal. */}
            <h2 className="v2-xl">
              <Woorden tekst="Zet je plannen niet stil om te werven," />
              <br />
              <Woorden tekst="hou je merk in beweging." />
            </h2>
            <div className="v2-tijdlijn v2-op" style={{ ["--d" as string]: ".16s" }}>
              <span className="v2-tijdlijn__label">Met Webjoy</span>
              {/* De verhoudingen komen van het voorbeeld (480/112/120), maar de
                  basis is de tekstbreedte: met basis 0 werd "Feedback" smaller
                  dan het woord zelf en viel het weg. */}
              <div className="v2-tijdlijn__rij">
                <span className="v2-balk v2-balk--vol" style={{ flex: "480 1 0" }}>Ontwerp</span>
                <span className="v2-balk v2-balk--vol" style={{ flex: "112 1 0" }}>Feedback</span>
                <span className="v2-balk v2-balk--vol" style={{ flex: "120 1 0" }}>Live</span>
              </div>
              <span className="v2-tijdlijn__label">Zelf werven</span>
              <div className="v2-tijdlijn__rij">
                <span className="v2-balk v2-balk--leeg" style={{ flex: "1 1 auto" }}>Vacature, gesprekken, inwerken</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6 — Team */}
      <section className="v2-sectie v2-sectie--team" id="werk">
        <div className="v2-container" data-onthul>
          <p className="v2-oog v2-op">Team</p>
          <div className="v2-werkkop">
            <h2 className="v2-lg">
              <Woorden tekst="Uitgevoerd door mensen" /><br />
              <Woorden tekst="die het eerder deden" />
            </h2>
            <div className="v2-werkkop__logos v2-op" style={{ ["--d" as string]: ".1s" }}>
              {LOGOS.map((l) => (
                <img key={l.src} src={l.src} alt={l.alt} style={{ ["--lh" as string]: `${l.h}px` }} loading="lazy" decoding="async" />
              ))}
            </div>
          </div>
          <ul className="v2-raster">
            {TEAM.map((t, i) => (
              <li className="v2-item v2-op" key={t.naam} style={{ ["--d" as string]: `${i * 0.07}s` }}>
                {t.beeld
                  ? <img src={t.beeld} alt={t.alt} loading="lazy" decoding="async" />
                  : (
                    <span className="v2-portret-leeg" aria-hidden="true">
                      <b>{initialen(t.naam)}</b>
                      Foto volgt
                    </span>
                  )}
                <h3>{t.naam}</h3>
                <p className="v2-rol">{t.rol}</p>
                <p>{t.regel}</p>
              </li>
            ))}
          </ul>
          <hr className="v2-rule" />
        </div>
      </section>

      {/* 7 — Vol-breed donker blok met verspreide berichten */}
      <section className="v2-vrienden" data-onthul>
        <h2 className="v2-vrienden__titel">
          <Woorden tekst="Hoe klanten ons" /><br />
          <Woorden tekst="omschrijven" />
        </h2>
        <div className="v2-bord">

          {/* 1 — mailkaart, iets gedraaid, linksboven */}
          <article className="v2-frag v2-f1">
            <div className="v2-mail">
              <div className="v2-mail__balk">
                10:00 (48 minuten geleden)
                <Ikoon naam="ster" /><Ikoon naam="antwoord" /><Ikoon naam="meer" />
              </div>
              <div className="v2-mail__van">
                <span className="v2-mail__bol" style={{ background: KLEUREN[0] }}>TJ</span>
                <div>
                  <b>Tobias Jansen</b><br />
                  <span style={{ color: "#5f6368", fontSize: 11.5 }}>
                    aan <i className="v2-mail__dicht" style={{ ["--w" as string]: "78px" }} />
                  </span>
                </div>
              </div>
              <p>Hoi Jesse,</p>
              <p>
                De samenwerking was verfrissend. Je aanpak is gestructureerd, je communicatie
                helder en je ontwerpkeuzes onderbouwd.
              </p>
              <p>Dankzij jouw inzet kunnen wij nu een toegankelijkere website aanbieden.</p>
              <div className="v2-mail__onder">
                <b>Tobias Jansen</b>
                <span>Projectmanager Digitale Dienstverlening</span>
                <span className="v2-mail__merk" style={{ ["--mk" as string]: "#EC0000" }}>GEMEENTE AMSTERDAM</span>
              </div>
            </div>
          </article>

          {/* 2 — regel uit een postvak, donker */}
          <article className="v2-frag v2-f2">
            <div className="v2-inbox">
              <span className="v2-inbox__wie">Ronald, ik 4</span>
              <div className="v2-inbox__tekst">
                <b>Volledig op te vertrouwen</b>
                <span>Met diepgaande expertise in webdesign heeft Jesse alles onder de knie&hellip;</span>
              </div>
              <span className="v2-inbox__chip">Postvak</span>
              <Ikoon naam="ster" />
            </div>
          </article>

          {/* 3 — chatbericht, rechts, loopt het beeld uit */}
          <article className="v2-frag v2-f3">
            <div className="v2-chatb">
              <span className="v2-chatb__bol"><img src="/assets/reviews/wiekert.webp" alt="" width={34} height={34} loading="lazy" decoding="async" /><i /></span>
              <div>
                <div className="v2-chatb__kop"><b>Wiekert Jager</b><time>11:52</time></div>
                <p>Hoi Jesse, je vermogen om gebruikersgericht te denken maakt je een onmisbare schakel</p>
              </div>
            </div>
          </article>

          {/* 4 — chatbericht, links */}
          <article className="v2-frag v2-f4">
            <div className="v2-chatb">
              <span className="v2-chatb__bol" style={{ background: KLEUREN[3] }}>MG<i /></span>
              <div>
                <div className="v2-chatb__kop"><b>Miquel Gouwerok</b><time>21:07</time></div>
                <p>
                  Jesse heeft een design afgeleverd dat <b>precies past</b> bij de uitstraling
                  die we willen hebben: fris, professioneel en betrouwbaar
                </p>
              </div>
            </div>
          </article>

          {/* 5 — mailkaart in Outlook-vorm, rechtsonder */}
          <article className="v2-frag v2-f5">
            <div className="v2-mail v2-mail--outlook">
              <dl>
                <dt>Van:</dt>
                <dd><mark style={{ background: "#FFF1A8" }}>Lody</mark> Bunsschoten</dd>
                <dt>Verzonden:</dt>
                <dd>dinsdag 12 maart 2024 16:56</dd>
                <dt>Aan:</dt>
                <dd><i className="v2-mail__dicht" style={{ ["--w" as string]: "120px" }} /></dd>
                <dt>Onderwerp:</dt>
                <dd><i className="v2-mail__dicht" style={{ ["--w" as string]: "96px" }} /></dd>
              </dl>
              <p>Hoi Jesse,</p>
              <ul>
                <li>Met jouw waardevolle input kunnen we met vertrouwen een website maken.</li>
                <li>Een site die de verwachtingen van onze gebruikers overtreft.</li>
              </ul>
            </div>
          </article>

          {/* 6 — breed chatbericht, onderaan */}
          <article className="v2-frag v2-f6">
            <div className="v2-chatb">
              <span className="v2-chatb__bol" style={{ background: KLEUREN[2] }}>AO<i /></span>
              <div>
                <div className="v2-chatb__kop"><b>Annemarie van Oorschot</b><time>12:10</time></div>
                <p>eerlijk, we zijn omver geblazen &mdash; je gevoel voor detail is indrukwekkend</p>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 8 — Rijen met actie */}
      <section className="v2-sectie v2-sectie--acties">
        <div className="v2-container" data-onthul>
          <p className="v2-oog v2-op">Beginnen</p>
          <h2 className="v2-lg"><Woorden tekst="Is dit de juiste match?" /></h2>
          <ul className="v2-rijen">
            {RIJEN.map((r, i) => (
              <li className="v2-rij v2-op" key={r.kop} style={{ ["--d" as string]: `${i * 0.08}s` }}>
                <div>
                  <h3>{r.kop}</h3>
                  <p>{r.tekst}</p>
                </div>
                <KnopKlein href={r.actie}>{r.knop}</KnopKlein>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 9 — Contact als gecentreerde invulzin */}
      <section className="v2-sectie v2-contact v2-sectie--contact" id="contact">
        <div className="v2-container" data-onthul>
          <p className="v2-oog v2-op">Contact</p>
          <h2 className="v2-xl"><Woorden tekst="Klaar voor je Glow-Up?" /></h2>

          <form className="v2-madlib v2-op" style={{ ["--d" as string]: ".12s" }} onSubmit={verstuur}>
            {/* Label en veld zitten per paar bij elkaar. Op een breed scherm
                staan beide paren op één regel, op een telefoon onder elkaar
                maar elk mét zijn eigen label ernaast. */}
            <p className="v2-regelpaar">
              <span className="v2-paar">
                <label htmlFor="v2-naam">Ik ben </label>
                <input id="v2-naam" name="naam" type="text" required placeholder="voor- en achternaam" autoComplete="name" />
              </span>
              <span className="v2-paar">
                <label htmlFor="v2-bedrijf"> van </label>
                <input id="v2-bedrijf" name="bedrijf" type="text" required placeholder="bedrijfsnaam" autoComplete="organization" />
              </span>
            </p>
            <p className="v2-groep" role="group" aria-labelledby="v2-onderwerp">
              <span id="v2-onderwerp">Ik wil het hebben over mijn&nbsp;</span>
              <span className="v2-keuzes">
                {KEUZES.map((k) => (
                  <button type="button" key={k} className="v2-keuze" aria-pressed={keuze === k} onClick={() => setKeuze(k)}>
                    {k}
                  </button>
                ))}
              </span>
            </p>
            <p>
              <label htmlFor="v2-mail">Je kunt me bereiken op </label>
              <input id="v2-mail" name="email" type="email" className="breed" required placeholder="e-mailadres" autoComplete="email" />
            </p>

            <input className="v2-hp" type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <input type="hidden" name="_subject" value="Aanvraag via de proefopzet" />
            <input type="hidden" name="_captcha" value="false" />

            <div className="v2-verstuur">
              <button type="submit" className="v2-btn" disabled={versturen === "bezig"}>
                <span className="v2-btn__ic v2-btn__ic--smiley">
                  <img src="/assets/smileys-v2/smiley-v-4.svg" alt="" aria-hidden="true" />
                </span>
                {versturen === "bezig" ? "Versturen…" : "Versturen"}
              </button>
            </div>

            {versturen === "klaar" && <p className="v2-melding">Dank je. Je bericht is onderweg, ik reageer doorgaans binnen een uur.</p>}
            {versturen === "fout" && <p className="v2-melding">Dat lukte niet. Mail me gerust rechtstreeks op jesse@webjoy.studio.</p>}
          </form>

          <p className="v2-terugval v2-op" style={{ ["--d" as string]: ".2s" }}>
            Of mail <a href="mailto:jesse@webjoy.studio">jesse@webjoy.studio</a>
          </p>
        </div>

        {/* De smileys vallen naar binnen zodra deze sectie in beeld komt. Je
            kunt ze oppakken en weggooien, en op een telefoon rollen ze mee als
            je kantelt. Zie public/smiley-fysica.js; dat script hangt de muis
            aan het omhullende blok, dus dit veld hoort binnen de sectie. */}
        <div className="v2-speelruimte" aria-hidden="true">
          {speelveldAan && (
            <div id="smileyFysica" className="v2-speelveld" data-maat="230" data-rijen="2.1" data-stapel="420"
                 data-smileys="5,3,4,8,2,6,9,1,7" />
          )}
        </div>
      </section>

      <footer className="v2-voet">
        <div className="v2-container">
          <nav className="v2-voet__links">
            <ul>
              <li><a href="#over">Over</a></li>
              <li><a href="#reviews">Reviews</a></li>
              <li><a href="#aanpak">Aanpak</a></li>
            </ul>
            <ul>
              <li><a href="#werk">Werk</a></li>
              <li><a href="#contact">Contact</a></li>
              <li><a href="https://wa.me/31655287980" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
            </ul>
            <ul>
              <li><a href="tel:+31655287980">06 55287980</a></li>
              <li><a href="mailto:jesse@webjoy.studio">jesse@webjoy.studio</a></li>
              <li><a href="/">Huidige homepage</a></li>
            </ul>
          </nav>
          {/* De witte versie: dezelfde tekening met de zwarte paden op wit,
              zodat het oranje en het blauw van het merk behouden blijven. */}
          <img className="v2-woordmerk" src="/assets/logo/webjoy-logo-wit.svg" alt="Webjoy"
               width={639} height={186} loading="lazy" decoding="async" />
          <div className="v2-voet__onder">
            <span>Webjoy &middot; Purmerend &middot; KvK 42147880 &middot; BTW NL005534244B19</span>
            <span>Ma&ndash;vr 08:30&ndash;20:00 &middot; Za 10:00&ndash;13:00</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* Eén horizontaal spoor met pijlen die zichzelf uitzetten aan het eind. */
function Spoor({
  kinderen, label, kop,
}: {
  kinderen: React.ReactNode[];
  label: string;
  kop: (pijlen: React.ReactNode) => React.ReactNode;
}) {
  const spoor = useRef<HTMLDivElement>(null);
  const [terug, setTerug] = useState(false);
  const [verder, setVerder] = useState(true);

  useEffect(() => {
    const el = spoor.current;
    if (!el) return;
    const meet = () => {
      setTerug(el.scrollLeft > 8);
      setVerder(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
    };
    meet();
    /* Bij de eerste meting hebben de kaarten soms nog niet hun eindbreedte
       (lettertype, afbeeldingen), en dan blijft de pijl naar rechts onterecht
       uit. Daarom meten we mee zolang het spoor of een kaart van maat verandert. */
    const ro = new ResizeObserver(meet);
    ro.observe(el);
    Array.from(el.children).forEach((k) => ro.observe(k));
    el.addEventListener("scroll", meet, { passive: true });
    window.addEventListener("resize", meet);
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", meet);
      window.removeEventListener("resize", meet);
    };
  }, []);

  const schuif = (r: 1 | -1) =>
    spoor.current?.scrollBy({ left: r * spoor.current.clientWidth * 0.8, behavior: "smooth" });

  const pijlen = (
    <>
      <button className="v2-pijl" onClick={() => schuif(-1)} disabled={!terug} aria-label={`Vorige ${label}`}>
        <Pijl hoek={180} />
      </button>
      <button className="v2-pijl" onClick={() => schuif(1)} disabled={!verder} aria-label={`Volgende ${label}`}>
        <Pijl />
      </button>
    </>
  );

  return (
    <>
      {kop(pijlen)}
      <div className="v2-reviews" ref={spoor}>{kinderen}</div>
    </>
  );
}
