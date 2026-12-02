/* smiley-fysica.js — de smileys onder in de contactsectie.

   Overgenomen van de bestaande homepage (het blok "Footer: smileys met
   zwaartekracht" in index.html) zodat het gedrag hetzelfde is: de smileys
   vallen naar binnen zodra het blok in beeld komt en je kunt ze oppakken en
   weggooien. matter.js wordt pas opgehaald als je in de buurt komt, zodat wie
   nooit zo ver scrolt die ~90KB ook nooit downloadt.

   Twee dingen wijken bewust af van het origineel:

   1. Daar hangt het veld in een <footer> en wordt de muis daaraan gehangen.
      Hier staat het in de contactsectie en ligt de zwarte voet eronder, dus de
      muis hangt aan .v2-contact. Dat moet, want het bovenste stuk van het veld
      ligt achter het invulformulier: dat blok vangt de muisbewegingen af, en
      via de sectie komen ze alsnog binnen. De offset rekent ze terug.

   2. React maakt het veld pas na de hydratatie aan. Daarom begint dit script
      niet uit zichzelf maar zet het window.webjoySmileys klaar; v2.tsx roept
      dat aan zodra de node er staat. Twee keer aanroepen is ongevaarlijk.

   Maat, aantal rijen en de hoogte van de stapel komen uit de data-attributen
   op het veld, zodat de pagina ze kan sturen zonder dit bestand te raken.   */

(function () {
  "use strict";

  var MATTER_CDN = "https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js";

  function start() {
    var veld = document.getElementById("smileyFysica");
    /* De vlag staat op het veld zelf en niet in dit bestand: maakt React een
       nieuw veld aan, dan mag het opnieuw beginnen. */
    if (!veld || veld.dataset.gestart === "ja") return;
    veld.dataset.gestart = "ja";

    var bronnen = (veld.dataset.smileys || "1,2,3,4,5,6,7,8,9")
      .split(",")
      .map(function (n) { return "/assets/smileys-v2/smiley-v-" + n.trim() + ".svg"; });

    /* Vangnet: bij 'reduce' of als matter.js niet laadt tonen we een gewone rij
       smileys. Beter een stille rij dan een leeg gat. */
    function statisch() {
      veld.classList.add("is-statisch");
      veld.style.height = "";
      veld.innerHTML = bronnen
        .map(function (src) {
          return '<img loading="lazy" decoding="async" src="' + src + '" alt="" class="smiley-fysica-item">';
        })
        .join("");
    }

    function laadMatter() {
      return new Promise(function (klaar, mislukt) {
        if (window.Matter) return klaar(window.Matter);
        var script = document.createElement("script");
        script.src = MATTER_CDN;
        script.onload = function () { window.Matter ? klaar(window.Matter) : mislukt(); };
        script.onerror = mislukt;
        document.head.appendChild(script);
      });
    }

    function startFysica(Matter) {
      var Engine = Matter.Engine, Bodies = Matter.Bodies, Composite = Matter.Composite,
          Mouse = Matter.Mouse, MouseConstraint = Matter.MouseConstraint;
      var engine, lichamen = [], elementen = [], lus = 0, inBeeld = true;

      var vak = veld.closest(".v2-contact") || veld.parentElement;

      function bouw() {
        var breedte = veld.clientWidth;
        if (!breedte) return;

        veld.innerHTML = "";
        engine = Engine.create({ gravity: { x: 0, y: 1 } });

        /* Drie maten door elkaar, zodat de stapel niet uniform oogt. */
        var schaal = [1, 0.82, 0.66];
        var maat = Number(veld.dataset.maat) || 230;
        var rijen = Number(veld.dataset.rijen) || 2.1;
        var basis = Math.max(64, Math.min(maat, breedte / 4.5));

        var perRij = Math.max(1, Math.floor(breedte / (basis * 1.05)));
        /* Minstens één van elke smiley, anders mist het merk er een paar. */
        var aantal = Math.max(bronnen.length, Math.round(perRij * rijen));

        /* Hoe hoog de bak is. Hij loopt door tot achter het formulier: daar mag
           een omhoog gegooide smiley verdwijnen. .v2-contact heeft
           overflow:hidden, dus er loopt nooit een rand door een smiley heen. */
        var stapel = Math.min(Number(veld.dataset.stapel) || 420, vak.clientHeight);
        veld.style.height = stapel + "px";
        var offset = Math.round(veld.getBoundingClientRect().top - vak.getBoundingClientRect().top);

        lichamen = [];
        elementen = [];
        for (var i = 0; i < aantal; i++) {
          var m = Math.round(basis * schaal[i % schaal.length]);
          /* Spreiding in startpunt en hoek, anders valt alles in een nette rij
             en ziet de stapel er machinaal uit. */
          var speling = (Math.random() - 0.5) * (breedte / perRij) * 0.4;
          var kolom = i % perRij;
          var rij = Math.floor(i / perRij);
          var x = Math.min(breedte - m / 2, Math.max(m / 2, ((kolom + 0.5) / perRij) * breedte + speling));
          var y = m / 2 + rij * basis * 1.05;

          lichamen.push(Bodies.circle(x, y, m / 2, {
            angle: (Math.random() - 0.5) * 0.8,
            friction: 0.1,
            frictionAir: 0.02,
            restitution: 0.35,
          }));

          var el = document.createElement("img");
          el.src = bronnen[i % bronnen.length];
          el.alt = "";
          el.className = "smiley-fysica-item";
          el.width = m;
          el.height = m;
          el.draggable = false;
          veld.appendChild(el);
          elementen.push(el);
        }
        Composite.add(engine.world, lichamen);

        /* Muren op alle vier de randen, plafond inbegrepen: zo komt geen smiley
           ooit buiten de bak en wordt er dus ook nooit een afgesneden. */
        var dik = 200;
        Composite.add(engine.world, [
          Bodies.rectangle(breedte / 2, stapel + dik / 2, breedte + dik * 2, dik, { isStatic: true }),
          Bodies.rectangle(breedte / 2, -dik / 2, breedte + dik * 2, dik, { isStatic: true }),
          Bodies.rectangle(-dik / 2, stapel / 2, dik, stapel + dik * 2, { isStatic: true }),
          Bodies.rectangle(breedte + dik / 2, stapel / 2, dik, stapel + dik * 2, { isStatic: true }),
        ]);

        var muis = Mouse.create(vak);
        Mouse.setOffset(muis, { x: 0, y: -offset });
        var sleep = MouseConstraint.create(engine, {
          mouse: muis,
          constraint: { stiffness: 0.9, angularStiffness: 0, render: { visible: false } },
        });
        Composite.add(engine.world, sleep);

        /* Matter luistert standaard mee op scroll- en touchgebaren en blokkeert
           die. Die listeners halen we weg: de pagina moet scrollbaar blijven,
           ook met je vinger over de smileys. */
        ["wheel", "mousewheel", "DOMMouseScroll"].forEach(function (t) {
          muis.element.removeEventListener(t, muis.mousewheel);
        });
        muis.element.removeEventListener("touchstart", muis.mousedown);
        muis.element.removeEventListener("touchmove", muis.mousemove);
        muis.element.removeEventListener("touchend", muis.mouseup);

        vak.addEventListener("mouseleave", function () {
          sleep.mouse.mouseup(new Event("mouseup"));
        });
      }

      function teken() {
        lus = requestAnimationFrame(teken);
        if (!inBeeld || !engine) return;
        Engine.update(engine, 1000 / 60);
        for (var i = 0; i < lichamen.length; i++) {
          var el = elementen[i];
          if (!el) continue;
          var p = lichamen[i].position, hoek = lichamen[i].angle;
          el.style.visibility = "visible";
          el.style.transform =
            "translate(" + p.x + "px, " + p.y + "px) translate(-50%, -50%) rotate(" + hoek + "rad)";
        }
      }

      bouw();
      teken();

      /* Buiten beeld laten we de motor stilstaan: scheelt rekenwerk en batterij. */
      new IntersectionObserver(function (e) { inBeeld = e[0].isIntersecting; },
        { rootMargin: "600px 0px" }).observe(veld);

      /* Alleen opnieuw opbouwen bij een echte breedtewijziging. Op een telefoon
         verandert de hoogte al bij het in- en uitschuiven van de adresbalk. */
      var laatsteBreedte = veld.clientWidth;
      var wachtOp;
      window.addEventListener("resize", function () {
        if (veld.clientWidth === laatsteBreedte) return;
        laatsteBreedte = veld.clientWidth;
        clearTimeout(wachtOp);
        wachtOp = setTimeout(function () {
          cancelAnimationFrame(lus);
          Composite.clear(engine.world, false);
          Engine.clear(engine);
          bouw();
          teken();
        }, 250);
      });
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      statisch();
      return;
    }

    var wacht = new IntersectionObserver(function (e, obs) {
      if (!e[0].isIntersecting) return;
      obs.disconnect();
      laadMatter().then(startFysica).catch(statisch);
    }, { rootMargin: "300px 0px" });
    wacht.observe(veld);
  }

  window.webjoySmileys = start;

  /* Staat het veld er al (geen React, of een statische build), dan begint het
     uit zichzelf. Anders wacht het op de aanroep uit v2.tsx. */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
