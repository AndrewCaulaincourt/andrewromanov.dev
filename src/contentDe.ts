export const projectsDe = {
  'titov-production': {
    type: 'Website für Musikproduzenten',
    description:
      'Mehrseitige digitale Bühne, die Musik, Musikvideos, Live-Fotografie, Studioleistungen und die Künstlermarke in einem ausdrucksstarken Web-Erlebnis vereint.',
    services: [
      'Art Direction',
      'UX/UI-Design',
      'Frontend-Engineering',
      'Integrationen & SEO',
    ],
  },
} as const

export const articlesDe = {
  'titov-production-behind-the-scenes': {
    readTime: '8 Min.',
    category: 'Case Study',
    title:
      'Wie die digitale Bühne von TITOV PRODUCTION entstand – und warum eine Künstler-Website keine Linksammlung sein darf',
    excerpt:
      'Einblick in die Entwicklung für den Musikproduzenten Sergey Titov: wie ein eigener Web-Audio-Player, Musikvideos, Konzertfotografie und Studioleistungen ohne technisches oder visuelles Chaos zusammenspielen.',
    intro:
      'Die meisten Musiker und Produzenten teilen online dasselbe Problem: Statt eines eigenen digitalen Raums nutzen sie eine austauschbare Landingpage mit fünf Streaming-Buttons. Hörer spüren dort keinerlei Atmosphäre, und kommerzielle Auftraggeber erkennen weder das tatsächliche Produktionsniveau noch das Leistungsspektrum oder den direkten Weg zur Anfrage.\n\nAls Sergey Titov und ich mit TITOV PRODUCTION starteten, war das Ziel ein anderes: eine vollwertige digitale Bühne zu schaffen, auf der Musik, Video, Live-Fotografie und Produktionsleistungen wie ein geschlossenes Konzert wirken – schnell auf dem Smartphone und frei von visuellem Ballast.',
    sections: [
      {
        title: 'Zwei völlig unterschiedliche Zielgruppen auf einem Bildschirm',
        body: 'Die Herausforderung einer Produzenten-Website liegt darin, zwei sehr unterschiedliche Besuchergruppen gleichzeitig abzuholen. Zur ersten zählen Hörer, Veranstalter und Künstlerkollegen, die nach Klangsignatur und Bühnenenergie suchen und innerhalb der ersten zehn Sekunden mit Augen und Ohren entscheiden. Zur zweiten gehören Auftraggeber mit einem konkreten Projekt: Arrangement, Mixing, Komplettproduktion oder Studio-Kollaboration. Sie erwarten klare Begriffe, strukturierte Leistungen und einen direkten Kontaktweg.\n\nKippt die Seite zu stark in abstrakte Art-House-Navigation, springen zahlende Kunden verwirrt ab. Baut man hingegen ein nüchternes Corporate-Raster mit Preisliste, stirbt genau jene musikalische Spannung, wegen der man überhaupt einen Produzenten sucht. Die Seitenarchitektur musste deshalb über Atmosphäre die Tür öffnen und direkt dahinter eine glasklare Nutzerführung bieten.',
        spec: {
          overline: 'Routing-Architektur für zwei Zielgruppen',
          flow: [
            'Szenischer Einstieg',
            'Audio & Musikvideos',
            'Studio-Leistungen',
            'Direkte Anfrage',
          ],
          metrics: [
            {
              label: 'Hörer',
              value: 'Atmosphäre, Releases, Live-Aufnahmen',
            },
            {
              label: 'Auftraggeber',
              value: 'Leistungsumfang, Referenzen, Buchung',
            },
            {
              label: 'Topologie',
              value: 'Mehrseitige digitale Bühne',
            },
          ],
        },
      },
      {
        title: 'Bühnenlicht, Monochromie und präzise rote Geometrie',
        body: 'Jeder Musikkatalog bringt extrem heterogenes Rohmaterial mit: Cover aus verschiedenen Jahren, Proben-Schnappschüsse, Konzertfotos unter wechselndem Licht sowie Videos im Hoch- und Querformat. Legt man all das ungefiltert auf einen dunklen Hintergrund, wirkt die Seite sofort wie ein unruhiger Flickenteppich.\n\nUm diese Medienvielfalt in eine geschlossene Welt zu überführen, habe ich die Art Direction auf tiefen Graphitflächen (`#090a0d`), kontrastreicher Schwarzweiß-Fotografie, theatralischem Gegenlicht und hauchdünner roter Geometrie aufgebaut. Rot fungiert hier niemals als lautes Werbebanner, sondern wie die `REC`-Kontrollleuchte an einem Studiomischpult: Es markiert ausschließlich aktive Wiedergabe, die Position im Raum und primäre Interaktionen.',
        callout:
          'Eine Akzentfarbe entfaltet ihre größte Wirkung, wenn sie einer klaren Funktion folgt: Wie die REC-Leuchte am Studiomischpult leuchtet sie nur dort auf, wo Musik läuft oder eine Handlung wartet.',
      },
      {
        title: 'Wie Audio-Player und Videos sich nicht gegenseitig übertönen',
        body: 'Der klassische Engineering-Fehler auf medienintensiven Websites entsteht, wenn Audio-Player, eingebettete Videos und hochauflösende Bildergalerien voneinander isoliert arbeiten. Ein Besucher startet einen Track, scrollt weiter, tippt bei einem Musikvideo auf `Play` – und plötzlich überlagern sich zwei Tonspuren im Kopfhörer, während der mobile Browser beim gleichzeitigen Puffern aller Dateien einbricht.\n\nFür TITOV PRODUCTION habe ich einen maßgeschneiderten Player auf Basis der `Web Audio API` mit zentraler Zustandssteuerung entwickelt. Jedes Medium respektiert die anderen: Tracks laufen flüssig mit präzisem Scrubbing durch, der Start eines Videos pausiert das Hintergrund-Audio automatisch, und Konzertfotos werden bedarfsgerecht per `loading="lazy"` nachgeladen. So bleibt die gesamte Plattform selbst im mobilen Datennetz unterwegs unmittelbar reaktionsfähig.',
        spec: {
          overline: 'Protokoll zur Medienstream-Isolierung',
          metrics: [
            {
              label: 'Audio-Kern',
              value: 'Web Audio API + zentraler State',
            },
            {
              label: 'Video-Sperre',
              value: 'Auto-Pause des Tracks bei Videostart',
            },
            {
              label: 'Fotostrecke',
              value: 'Viewport-basiertes Lazy Loading',
            },
          ],
        },
        code: {
          overline: 'Gegenseitige Wiedergabesperre für Audio und Video',
        },
      },
      {
        title: 'Zweisprachig ab Tag eins und gebaut für den Studioalltag',
        body: 'Musik kennt keine Sprachgrenzen – deshalb wurde die englische Fassung fest in das Layout-System einkalkuliert statt nachträglich per Maschinenübersetzung übergestülpt. Russische und englische Texte unterscheiden sich in der Länge oft um fast dreißig Prozent, besonders bei Leistungsbeschreibungen, Buttons und Player-Steuerelementen. Raster und Typografie wurden von Beginn an so bemessen, dass Sprachwechsel weder Überschriften unsauber umbrechen noch Kartenhöhen verschieben.\n\nParallel zur Gestaltung habe ich sämtliche produktionskritischen Grundlagen sauber umgesetzt: technisches `SEO`, `Open Graph`-Vorschauen für Messenger, Analytics und verlässliche Anfrageformulare. Eine echte Case Study endet nicht beim schönen Portfolio-Screenshot, sondern wenn die Live-Domain `titovmusprod.ru` Woche für Woche neue Hörer und Studioanfragen bringt.',
        callout:
          'Ein professioneller Launch endet nicht mit einem Portfolio-Screenshot, sondern mit sauberer Indexierung, gestochen scharfen Messenger-Vorschauen und verlässlichen Kundenanfragen.',
      },
    ],
  },
  'head-line-and-direct-work': {
    readTime: '7 Min.',
    category: 'Case Study',
    title:
      'Termin in dreißig Sekunden: Was mich der Launch von HEAD LINE über direkte Umsetzung ohne Agentur-Stille-Post gelehrt hat',
    excerpt:
      'Warum überinszeniertes Design lokalen Dienstleistern schadet, wie Live-Video im Hero ohne Tempoverlust auf Smartphones läuft und was sich ändert, wenn Design und Code in einer Hand liegen.',
    intro:
      'Die Webplattform für den Sankt Petersburger Barbershop HEAD LINE war mein erstes kommerzielles Komplettprojekt in alleiniger Verantwortung – vom ersten Gespräch mit dem Inhaber bis zum Live-Gang auf der Produktivdomain. Zuvor hatte ich fast ein Jahr lang als Projektmanager in einem IT-Team gearbeitet und täglich erlebt, wie gute Produktideen auf dem Weg vom Briefing über das Design bis ins Frontend die Hälfte ihrer Klarheit verlieren.\n\nBei lokalen Dienstleistern entlarvt der Alltag jede gestalterische Eitelkeit sofort. Hier kann man sich nicht hinter abstrakten Effekten verstecken: Ein Kunde öffnet die Seite unterwegs auf dem Smartphone – und hat innerhalb von dreißig Sekunden entweder Atmosphäre, transparente Preise und seinen freien Termin gefunden oder wechselt zurück zur Karten-App.',
    sections: [
      {
        title: 'Was jemand mit dem Smartphone auf der Straße wirklich sucht',
        body: 'Im lokalen Dienstleistungsgeschäft kommen rund achtzig Prozent der Zugriffe über mobile Endgeräte. Bei der Analyse konkurrierender Barbershop-Seiten zeigten sich überall dieselben Hürden: drei Bildschirmhöhen pathetischer Manifeste über „männliche Philosophie“, Preislisten versteckt in einem `PDF`-Download und ein Buchungs-Button, der Nutzer unvermittelt auf ein grellweißes Drittanbieter-`CRM`-Formular wirft.\n\nFür HEAD LINE haben wir die Informationsarchitektur konsequent an vier realen Kundenfragen ausgerichtet: Wie wirkt der Laden, was kostet der Haarschnitt konkret, wer steht am Stuhl und wie buche ich ein freies Zeitfenster ohne Telefonat? Leistungskatalog, Barber-Portfolios, Bewertungen und Standort folgen einer klaren, einhändig bedienbaren Dramaturgie.',
        spec: {
          overline: 'Mobiler Buchungsfluss in 30 Sekunden',
          flow: [
            'Live-Atmosphäre',
            'Klare Preise',
            'Barber-Auswahl',
            '24/7 Online-Slot',
          ],
        },
      },
      {
        title: 'Echte Studio-Atmosphäre ohne zähe mobile Ladezeiten',
        body: 'Den Charakter eines guten Barbershops vermittelt man nicht mit generischen Scheren-Icons – Vertrauen entsteht durch echtes Licht, den Raum und das Handwerk in Bewegung. Ein gelooptes `MP4`-Video direkt aus dem Salon löst das auf dem ersten Screen sofort ein, birgt aber eine klassische Falle: Ist die Kodierung zu schwer, starren mobile Nutzer fünf Sekunden lang auf ein schwarzes Rechteck.\n\nWir haben einen schlanken, lautlosen Videostream produziert, ein exaktes Startframe-Poster hinterlegt und `preload="metadata"` so abgestimmt, dass Typografie und Buchungs-Button sofort interaktiv sind, noch bevor das Video puffert. So schafft der Film unmittelbares Vertrauen, ohne Stammkunden auszubremsen, die mit zwei Tipps buchen wollen.',
        spec: {
          overline: 'Hero-Medienbudget im mobilen LTE-Netz',
          metrics: [
            {
              label: 'Videostream',
              value: 'Komprimierter MP4-Loop ohne Tonspur',
            },
            {
              label: 'First Paint',
              value: 'Sofort-Poster + preload metadata',
            },
            {
              label: 'Primärer CTA',
              value: 'Interaktiv vor dem Videopuffer',
            },
          ],
        },
        code: {
          overline: 'Nicht-blockierendes Hero-Video für mobile Endgeräte',
        },
      },
      {
        title: 'Wo die Kette aus Manager, Designer und Entwickler reißt',
        body: 'Ein Jahr als Projektmanager bei Black Mesa IT gab mir einen ungefilterten Blick hinter die Kulissen klassischer Agenturprozesse. In der üblichen Staffelübergabe erklärt der Unternehmer sein Ziel dem Account-Manager, dieser übersetzt es in ein Briefing für das Design, dort entstehen idealisierte statische Screens in `Figma`, und am Ende stellt der Entwickler fest: „Auf Tablets bricht das Raster auseinander, und das Buchungs-Widget funktioniert technisch anders.“\n\nAn jeder Schnittstelle gehen Nuancen verloren, während Abstimmungsschleifen wachsen. Wenn ein Ingenieur Produktstruktur, visuelles System und Produktionscode gemeinsam verantwortet, verschwindet dieser Reibungsverlust vollständig. Schon beim Entwurf der Preistabelle oder Barber-Karten denke ich `CSS Grid`, schmale `iPhone SE`-Viewports, Ladezustände und die Widget-Anbindung direkt mit.',
        callout:
          'Wenn Design und Code in einer Hand entstehen, folgt das Layout von der ersten Sekunde an der realen Browser-Physik statt statischen Mockups, die später im Code gerettet werden müssen.',
      },
      {
        title: 'Warum Auftraggeber zum Start kein 40-seitiges Pflichtenheft brauchen',
        body: 'Eine weitere Erkenntnis aus diesem Projekt: Ein Inhaber kennt sein Handwerk und seine Gäste bis ins Detail – er muss dafür weder Frameworks noch Breakpoints oder `H1`-bis-`H3`-Hierarchien beherrschen. Von Kunden vor dem ersten Gespräch ein starres vierzigseitiges Pflichtenheft zu verlangen, verlagert schlicht die eigene Architekturarbeit auf den Auftraggeber.\n\nEin gesunder Projektablauf beginnt mit einem klaren Gespräch auf Augenhöhe über Geschäftsziele. Daraus entwickle ich die Seitenlogik, zeige frühzeitig interaktive Zwischenstände direkt im Browser und übergebe am Ende eine schnelle Live-Plattform unter `headlinespb.ru` inklusive sämtlicher Zugänge und 100 % Quellcode-Eigentum. Genau so ging HEAD LINE live: ruhig, planbar und sofort bereit für tägliche Buchungen.',
      },
    ],
  },
  'motion-and-webgl-without-lag': {
    readTime: '8 Min.',
    category: 'Engineering',
    title:
      '3D und Animationen, die nicht nerven: Echte 60 FPS im Browser ohne Zwangs-Intro',
    excerpt:
      'Praxisnotizen aus der Arbeit mit WebGL, GLSL-Shadern und Seitenübergängen: Wahrnehmungsfenster, versteckte GPU-Bremsen und Respekt vor der Zeit der Nutzer.',
    intro:
      'Viele Entwickler und Auftraggeber begegnen aufwendigen Web-Animationen mit berechtigter Skepsis. Jeder kennt überladene „Award“-Websites, bei denen der Laptop-Lüfter sofort hochdreht, das Scrollen zäh nachzieht und man erst eine dreisekündige Lichtshow abwarten muss, nur um eine Kontaktzeile zu lesen.\n\nBei der Entwicklung maßgeschneiderter `ogl`-3D-Szenen, GLSL-Shader und Seitenübergänge – einschließlich der Architektur dieses Portfolios – arbeite ich nach einer strikten Ingenieursregel: Sobald Bewegung den Besucher aufhält oder die Bildrate drückt, wird sie nicht kaschiert, sondern technisch sauber optimiert oder konsequent gestrichen.',
    sections: [
      {
        title: 'Wenn man eine Animation überspringen möchte, ist sie ein Bug',
        body: 'In einem durchdachten Interface erfüllt Bewegung exakt dieselbe Aufgabe wie Typografie und Weißraum: Sie klärt Hierarchien und räumliche Zusammenhänge. Wenn Karten gestaffelt einrasten oder eine 3D-Hintergrundszene beim Scrollen sanft die Tiefenebene wechselt, erfasst das Auge Strukturwechsel mühelos statt durch harte Layout-Sprünge aus dem Lesefluss gerissen zu werden.\n\nProblematisch wird es genau dann, wenn sich Animation vor den Inhalt schiebt. Ein „Intro überspringen“-Button ist fast immer das Eingeständnis, dass Selbstdarstellung wichtiger war als das Anliegen des Besuchers. Interaktive Grafik gehört auf eine nicht-blockierende Ebene (`pointer-events: none`): Sie verleiht Tiefe und haptische Rückmeldung, blockiert aber niemals Lesen, Scrollen oder Klicken.',
        callout:
          'Ein „Skip Intro“-Button bedeutet fast immer dasselbe: Das Interface hat seine eigene Show über die Zeit des Menschen gestellt, der mit einem konkreten Anliegen gekommen ist.',
      },
      {
        title: 'Das 400–700-ms-Fenster und der Test für ungeduldige Klicks',
        body: 'Seitenübergänge bewegen sich in einem erstaunlich schmalen Wahrnehmungskorridor. Alles unter `200 ms` wirkt über einen großen Viewport wie ein versehentliches Layout-Flackern. Alles jenseits von `750–800 ms` fühlt sich bereits wie Netzwerkverzögerung an – erst recht beim dritten oder vierten Klick, wenn Besucher genau wissen, wohin sie navigieren.\n\nDer Sweet Spot liegt zwischen `400–700 ms` mit dynamischem Antritt und sanftem Auslaufen (`cubic-bezier(0.22, 1, 0.36, 1)`). Ebenso entscheidend ist Unterbrechbarkeit: Klickt jemand auf „Projekte“ und entscheidet sich `150 ms` später für „Journal“, müssen laufende Timer sofort sauber abgebrochen werden – ohne hängende Overlays oder beschädigte Browser-Historie.',
        spec: {
          overline: 'Wahrnehmungsbudget für Seitenübergänge',
          metrics: [
            {
              label: '< 200 ms',
              value: 'Wirkt wie ein unruhiger Layout-Blitz',
            },
            {
              label: '400–700 ms',
              value: 'Flüssige Raumkopplung ohne gefühlte Wartezeit',
            },
            {
              label: '> 800 ms',
              value: 'Wird als träge Netzwerk-Latenz wahrgenommen',
            },
          ],
        },
      },
      {
        title: 'Was Laptop-GPUs im Produktivbetrieb wirklich in die Knie zwingt',
        body: 'Überraschenderweise entstehen Frame-Drops auf 3D-Websites selten allein durch die Polygonzahl, sondern durch Compositing-Konflikte zwischen WebGL-Canvas und darüberliegendem CSS. Der häufigste Performance-Killer sind halbtransparente Karten mit `backdrop-filter: blur(20px)` direkt über einem bildschirmfüllenden 60-FPS-Shader. Bei jedem einzelnen Frame muss der Browser hochauflösende Texturpuffer kopieren und weichzeichnen – auf 4K-Displays oder Retina-MacBooks sprengt das sofort das Frame-Budget von `16.6 ms`.\n\nKonstante Flüssigkeit verlangt pragmatische Disziplin: Matte Obsidian-Oberflächen mit feiner Lichtkante wirken präziser als milchiges Milchglas und kosten den Browser-Compositor nahezu null Rechenzeit. Eine Begrenzung der WebGL-Device-Pixel-Ratio auf `1.5` bis `1.75` reduziert die Fragment-Shader-Last drastisch ohne sichtbaren Qualitätsverlust, während `IntersectionObserver` und `visibilitychange` nicht sichtbare Szenen konsequent schlafen legen.',
        spec: {
          overline: '60-FPS-Disziplin für produktive WebGL-Szenen',
          flow: [
            'Kein Backdrop-Blur',
            'DPR-Limit 1.5–1.75',
            'Offscreen-Ruhemodus',
            'Frame <= 16.6 ms',
          ],
        },
        code: {
          overline: 'DPR-Budget & verbrauchsfreier Ruhemodus außerhalb des Viewports',
        },
      },
      {
        title: 'Gute Interface-Architektur funktioniert auch ganz ohne 3D',
        body: 'Der ehrlichste Härtetest für jedes reichhaltige Interface besteht darin, gedanklich sämtliche Shader, Federphysik und Scroll-Effekte abzuschalten. Wenn ohne Bewegung die Lesbarkeit leidet oder die visuelle Hierarchie zusammenfällt, diente 3D lediglich als Krücke für ein schwaches Layout-Fundament.\n\nDeshalb gehören `prefers-reduced-motion` und eine saubere Abstufung für schwächere Mobilchips in die Grundarchitektur und nicht auf die Nachbesserungsliste. Wenn Nutzer reduzierte Bewegung bevorzugen oder im Energiesparmodus surfen, tritt schwere Grafik lautlos zurück – übrig bleiben präzise Typografie, unmittelbare Reaktion und klare Inhalte.',
      },
    ],
  },
  'mindflow-adaptive-audio-architecture': {
    readTime: '9 Min.',
    category: 'Architektur',
    title:
      'Warum KI in MindFlow keine Musik komponiert: Adaptives Audio rund um den menschlichen Kontext',
    excerpt:
      'Blick unter die Haube meines unabhängigen R&D-Produkts mit Flutter, Swift und Kotlin: warum synthetische KI-Musik das Gehör ermüdet, wie ein Modell identisch auf Core ML und LiteRT läuft und wie vier verlustfreie 48-kHz-FLAC-Stems in Echtzeit gemischt werden.',
    intro:
      'Aktuell wird das Etikett „Generative KI“ an fast jede erdenkliche App geheftet – selbst dort, wo es das Produkterlebnis spürbar verschlechtert. Als ich mit der Architektur von MindFlow begann, meiner plattformübergreifenden App für adaptive Fokus-, Ruhe- und Schlaf-Sessions, lag die Versuchung nahe, Ambient-Musik live von einem neuronalen Netz erzeugen zu lassen.\n\nEinige Wochen ehrlicher Kopfhörertests reichten aus, um diesen Ansatz komplett zu verwerfen. Genau dieser Verzicht formte die gesamte Produktarchitektur – vom samplegenauen vierstimmigen 48-kHz-Audiotransport bis zum lokalen SceneIntent-Modell direkt auf dem Gerät.',
    sections: [
      {
        title: 'Warum vollgeneriertes KI-Audio echter Entspannung im Weg steht',
        body: 'In einem dichten dreiminütigen Popsong gehen feine Spektralartefakte oder Phasenunschärfen mühelos hinter Schlagzeug und Gesang unter. Bei Meditation oder tiefer abendlicher Konzentration arbeitet das menschliche Gehör jedoch völlig anders: In ruhiger akustischer Umgebung reagiert das Nervensystem hochsensibel auf metallisches Höhenflirren, unnatürliche Obertondrifts und synthetische Loops. Statt loszulassen, wartet das Gehirn unbewusst auf den nächsten Störimpuls.\n\nHinzu kommt die Physik mobiler Endgeräte: Echtzeit-Wellenformgenerierung per KI erzwingt entweder eine permanente Cloud-Verbindung oder erwärmt das Smartphone spürbar und leert den Akku binnen zwanzig Minuten. Für eine Anwendung, die im Nachtflug oder neben dem Bett im `Airplane Mode` absolut verlässlich laufen muss, scheidet dieser Kompromiss sofort aus.',
        callout:
          'In ruhigen Abend-Sessions entlarvt das menschliche Ohr synthetische Artefakte sofort: Wo der Mensch durchatmen möchte, sollte kein neuronales Netz mit rohen Schallwellen würfeln.',
      },
      {
        title: 'Vierstimmige Studio-Dramaturgie statt synthetischer Lotterie',
        body: 'Auf der anderen Seite stoßen klassische Meditations-Apps mit statischen `MP3`-Dateien ebenso schnell an ihre Grenze: Hören Sie dieselbe „Abendruhe“-Session zum fünften Mal, kennt Ihr Gedächtnis jede Sekunde, in der ein Regentropfen fällt oder ein Akkord einsetzt. Das Gefühl eines lebendigen Klangraums verschwindet.\n\nDer Kern von MindFlow arbeitet deshalb wie ein samplegenauer Studiotransport auf Basis verlustfreier `24-bit / 48 kHz FLAC`-Master. Jeder der acht Grundzustände besteht aus vier synchronen Stem-Rollen: `drone` (tiefe tonale Basis), `pad` (harmonischer Raum), `texture` (organische Atmosphäre, im Mix-Baukasten frei mit Naturklängen kombinierbar) und `pulse` (subtile rhythmische oder binaurale Pulsation), ergänzt durch seltene akustische Klangschalen-`one-shots`. Statt zufällige Noten zu erfinden, plant der Arranger zwei- bis vierminütige Crossfades über drei komponierte Sets auf einem gemeinsamen Frame-Raster und steuert Ebenenbalance, logarithmische `400 Hz – 20 kHz`-Tiefpassfilter, Delay und Hall in Echtzeit.',
      },
      {
        title: 'Welche Aufgabe die SceneIntent-KI-Schicht stattdessen übernimmt',
        body: 'Genau an dieser Stelle spielt maschinelles Lernen seine echte Stärke aus. Statt den Komponisten zu imitieren, interpretiert ein kompaktes lokales Netz namens `scene-intent-v1` (`Dense 22 → 16 → 16 → 6`) den menschlichen Kontext – trainiert in `Python / Keras` und aus identischen Gewichten nach `Core ML` (iOS) sowie `LiteRT` (Android) mit einer numerischen Parität von `< 1.8e-7` exportiert.\n\nAls Eingabe dient ein `22`-dimensionaler Merkmalsvektor: zyklische Ortszeit, offline berechneter Sonnenstand zwischen Auf- und Untergang, geglättete Gerätedynamik, Session-Fortschritt, manuelle „Air“- und „Focus“-Korrekturen sowie – ausschließlich nach expliziter Freigabe – Schlafdauer und Ruhepuls aus `Apple Health` bzw. `Health Connect` (standardmäßig deaktiviert und zu 100 % lokal verarbeitet). Die sechs ausgegebenen Intent-Achsen (`energy`, `density`, `brightness`, `movement`, `stability`, `pulse_presence`) durchlaufen anschließend deterministische `SceneIntentGuardrails`: Nach wenig Schlaf am späten Abend dämpft die Engine automatisch scharfe Höhen, öffnet den Raumklang und begrenzt Änderungsraten, ohne dass müde Nutzer zehn Regler nachjustieren müssen.',
        spec: {
          overline: 'SceneIntent-KI-Pipeline in MindFlow',
          flow: [
            'Zeit, Tageslicht, Schlaf, Puls',
            'Core ML / LiteRT (22 → 6)',
            'SceneIntent + Guardrails',
            '4-Stem-FLAC-Echtzeitmix',
          ],
        },
        code: {
          overline: 'Deterministische SceneIntentGuardrails nach der 22 → 6 Inferenz',
        },
      },
      {
        title: 'Saubere Grenze zwischen Flutter-UI und nativem 48-kHz-DSP',
        body: 'Damit sich dieses Zusammenspiel mühelos anfühlt, zieht die App eine strikte Architekturgrenze. Sämtliche Produktabläufe, fünf prozedurale `CustomPainter`-Visualisierungen, der Mix-Konfigurator und die Feature-first-Zustandslogik laufen in `Flutter 3.38` und `Dart 3.10+` mit schlanken `ValueNotifier`-Primitiven, abgesichert durch `152` automatisierte Tests.\n\nSamplegenauer `48 kHz FLAC`-Transport und Modell-Inferenz liegen hingegen hinter der `mindflow_audio`-Brücke in nativen `Swift`- und `Kotlin`-Engines. Unter iOS arbeitet ein statischer `AVAudioEngine`-Rendergraph mit vorab verbundenen Knoten ohne Live-Rekonfiguration; unter Android kombiniert ein eigener `MediaCodec` + `AudioTrack`-PCM-Transport (neben `ExoPlayer` und `SoundPool`) ableitungsstetige Loop-Übergänge mit einem allokationsfreien Soft-Knee-Limiter. Da Crossfade-Zeitpläne vorab nativ übergeben werden, laufen die `CustomPainter`-Szenen stabil mit `60 FPS`, während mehrstündige Schlaf-Sessions selbst bei pausiertem Dart-Thread im Hintergrund vollkommen knackfrei durchspielen.',
        spec: {
          overline: 'Plattformübergreifende Schichtentrennung im Client',
          metrics: [
            {
              label: 'UI & Praktiken',
              value: 'Flutter 3.38 + CustomPainter (152 Tests)',
            },
            {
              label: 'Strikter Transport',
              value: 'Swift AVAudioEngine · Kotlin AudioTrack 48 kHz',
            },
            {
              label: 'KI-Inferenz',
              value: 'Offline Core ML + LiteRT (Parität < 1.8e-7)',
            },
          ],
        },
      },
    ],
  },
  'architecture-that-survives-growth': {
    readTime: '7 Min.',
    category: 'Architektur',
    title:
      'Architektur auf Zuwachs: Drei Rollen unter einer Marke, saubere mehrsprachige URLs und Flutter + Go ohne Chaos',
    excerpt:
      'Wie strukturelle Entscheidungen der ersten 48 Stunden kostspielige Neuentwicklungen nach einem halben Jahr verhindern – gezeigt am Ökosystem ARAVEN, mehrsprachigem Routing und einem eigenen Go-Messenger.',
    intro:
      'Softwarearchitektur wird oft mit trockenen Konzern-Diagrammen voller Kästchen und Pfeile verwechselt. Im Projektalltag zeigt sich Architektur viel unmittelbarer: Schlechte Architektur ist der Moment, in dem ein Auftraggeber vier Wochen nach Launch eine weitere Sprache oder einen neuen Leistungsbereich wünscht – und das Team merkt, dass ein halber Abriss schneller wäre als ein sauberer Ausbau.\n\nOb mehrseitige Webplattform oder verteiltes Echtzeit-System: Langfristige Tragfähigkeit entsteht in den ersten zwei Projekttagen. Sie ruht auf drei klaren Prinzipien: ehrlicher Zielgruppen-Routenführung, kanonischen Datenadressen und eindeutigen Modulgrenzen.',
    sections: [
      {
        title: 'Psychologe, Coach und Musiker ARAVEN unter einer gemeinsamen Domain',
        body: 'Ein anschauliches Beispiel aus meiner Web-Praxis liefert die persönliche Plattform von Sergey Abramyan. Eine Persönlichkeit vereint hier organisch drei völlig unterschiedliche Welten: psychologische Einzelberatung, öffentliche Coaching-Programme und das elektronische Musikprojekt `ARAVEN`. Würde man alle drei Bereiche auf eine einzige lange Landingpage pressen, entstünde sofort Reibung – Menschen auf der Suche nach vertraulicher Beratung träfen auf Club-Visuals, während Musikfans durch klinische Fachtexte scrollen müssten.\n\nStatt die Personenmarke in drei isolierte Microsites zu zerreißen, haben wir einen mehrseitigen Hub mit bewusster Szenario-Trennung entworfen. Eine gemeinsame typografische Handschrift hält die Identität zusammen, doch vom ersten Klick an betritt jede Zielgruppe ihren eigenen klaren Korridor mit passender Tonalität, eigenem Rhythmus und gezielter Handlungsaufforderung. Kommt später ein vierter Bereich hinzu, dockt er als sauberes Modul an, ohne bestehende Seiten umzubauen.',
      },
      {
        title: 'Mehrsprachigkeit beginnt in der URL und beim Respekt vor der Nutzerwahl',
        body: 'Ganz ähnlich verhält es sich bei mehrsprachigen Websites. Der fragilste Abkürzungsweg besteht darin, die Sprache lediglich im flüchtigen Komponenten-State eines Schalters zu halten oder HTML-Vorlagen in getrennte Ordner zu kopieren, die schon nach der dritten Änderung auseinanderlaufen. Sobald jemand einen englischen Artikel-Link teilt und beim Empfänger die russische Startseite aufgeht, ist das Vertrauen dahin.\n\nSteht das Sprachkürzel direkt im URL-Pfad (`/ru/journal/...`, `/en/journal/...`, `/de/journal/...`), besitzt jede Ansicht eine eindeutige, teilbare und sauber indexierbare Adresse. Für die Spracherkennung gilt dabei genau eine goldene Regel: Ein Blick auf die Browsersprache hilft exakt einmal beim allerersten Aufruf der nackten Domain. Sobald ein Besucher die Sprache aktiv umschaltet, hat diese explizite Wahl in `localStorage` dauerhaft Vorrang vor jeder Automatik oder Geolocation.',
        callout:
          'Automatische Spracherkennung hilft genau einmal beim Erstbesuch. Nach einem manuellen Wechsel muss die bewusste Entscheidung des Nutzers jeden Browser-Header überstimmen.',
      },
      {
        title: 'Die Grenze zwischen Flutter und Go, wenn im Aufzug das Netz abreißt',
        body: 'In der Client-Server-Entwicklung rächen sich unscharfe Grenzen noch schneller. Beim Bau meines plattformübergreifenden Messengers mit `Flutter` / `Dart`, `Go 1.23`, `PostgreSQL 16`, `Redis 7` und `MinIO` wird eines sofort klar: Im stabilen Büro-WLAN funktioniert fast jeder Code – echte Architektur beweist sich im Aufzug oder in der U-Bahn, wenn die `WebSocket`-Verbindung mitten beim Senden eines Anhangs abreißt.\n\nDamit im reaktiven Client keine Race Conditions entstehen, erzwingt das Go-Backend strikte Event-Verträge und idempotente Client-Nachrichten-IDs: PostgreSQL sichert die dauerhafte Historie, Redis verwaltet flüchtige Präsenzstatus, und MinIO entkoppelt Mediendateien sauber vom Textstrom. So kennt der Flutter-Client jederzeit den exakten Zustellstatus jedes Pakets und synchronisiert seine Warteschlange nach der Rückkehr ins Netz garantiert ohne Dubletten.',
        spec: {
          overline: 'Idempotente Nachrichten-Pipeline ohne Dubletten (Flutter + Go)',
          flow: [
            'Lokale Queue',
            'WebSocket + ID',
            'Postgres-Commit',
            'Gelesen-Status',
          ],
          metrics: [
            {
              label: 'Transport',
              value: 'Go 1.23 + WebSocket',
            },
            {
              label: 'Persistenz',
              value: 'PostgreSQL 16 + Redis 7',
            },
            {
              label: 'Medien-Layer',
              value: 'Isolierter MinIO-S3-Bucket',
            },
          ],
        },
        code: {
          overline: 'Idempotenter Nachrichten-Commit über WebSocket-Reconnects hinweg',
        },
      },
      {
        title: 'Strukturelle Disziplin am Anfang schafft gestalterische Freiheit',
        body: 'Von außen wirken strikte `TypeScript`- und `Dart`-Schemata, durchdachte URL-Bäume und klare Service-Grenzen manchmal wie trockener Formalismus. In der Praxis bewirken sie das genaue Gegenteil: Wenn das Fundament bei Änderungen nicht wackelt, bleibt der Kopf frei für starke Art Direction, präzise Mikrointeraktionen und inhaltliche Schärfe.\n\nDeshalb widme ich dem Lichtverlauf einer Shader-Kante exakt dieselbe Sorgfalt wie den Feldnamen eines Content-Wörterbuchs oder Datenbankschemas. Besucher sehen diese Interna nie direkt – sie spüren schlicht, dass ein Produkt schnell, verlässlich und mit Respekt gebaut wurde.',
      },
    ],
  },
} as const

export const dictionaryDe = {
  nav: {
    home: 'Start',
    work: 'Projekte',
    about: 'Über mich',
    journal: 'Journal',
    contact: 'Kontakt',
  },
  hero: {
    kicker: 'Full-Cycle Web- & Mobile-Engineering',
    title: ['WEBSITES UND MOBILE PRODUKTE', 'MIT INGENIEUR-CHARAKTER'],
    text: 'Ich verbinde Produktlogik, Art Direction und sauberen Code zu einem geschlossenen System – von individuellen Webplattformen bis zu plattformübergreifenden Apps.',
    work: 'Webprojekte ansehen',
    mobileCta: 'Mobile Produkte',
    contact: 'Projekt anfragen',
    available: 'Verfügbar für neue Projekte',
  },
  featured: {
    label: 'Ausgewähltes Projekt',
    open: 'Website öffnen',
    case: 'Case Study lesen',
  },
  work: {
    eyebrow: 'Portfolio',
    intro:
      'Drei produktive Webplattformen – darunter diese 3D-Plattform –, ein mehrseitiges Marken-Ökosystem in Entwicklung und zwei unabhängige Cross-Platform-Apps ohne fiktive Konzeptstudien.',
    showcaseAction: 'Website öffnen',
    showcase: [
      {
        id: 'titov-production',
        title: 'TITOV PRODUCTION',
        type: 'Musikproduzent, 2026',
        description:
          'Mehrseitige digitale Bühne mit Web-Audio-Player, Musikvideos, Konzertfotografie, Studioleistungen und Zweisprachigkeit.',
        url: 'https://titovmusprod.ru/',
        cover: '/titov-production.jpg?v=3',
      },
      {
        id: 'head-line',
        title: 'HEAD LINE',
        type: 'Barbershop, Sankt Petersburg',
        description:
          'Service-Plattform mit Leistungskatalog, Barber-Portfolios, Bewertungen, Standort und direkter Online-Terminbuchung.',
        url: 'https://headlinespb.ru/',
        cover: '/head-line.jpg?v=2',
        preview: '/head-line-preview.mp4?v=2',
        poster: '/head-line-preview.jpg?v=2',
      },
      {
        id: 'sergey-abramyan',
        title: 'SERGEY ABRAMYAN',
        type: 'Musiker, Psychologe, Coach · In Entwicklung',
        description:
          'Mehrseitiges Markensystem, das psychologische Beratung, öffentliche Auftritte und das Musikprojekt ARAVEN verbindet.',
        url: '',
        cover: '/sergey-abramyan-araven.webp',
      },
      {
        id: 'engineering-portfolio',
        title: 'ANDREW ROMANOV STUDIO',
        type: '3D-WebGL-Plattform des Entwicklers, 2026',
        description:
          'Mehrsprachige Plattform auf React 19 & OGL WebGL: 6 prozedurale 60-FPS-3D-Szenen, synchroner Brief-Konfigurator und Client-PDF-Engine.',
        url: 'https://github.com/andrewcaulaincourt',
        cover: '/portfolio-platform.jpg?v=3',
      },
    ],
  },
  mobile: {
    cards: [
      {
        title: 'MindFlow',
        type: 'ADAPTIVE WELLNESS',
        status: 'Aktives R&D',
        description:
          'Plattformübergreifende App für adaptive Fokus-, Ruhe- und Schlaf-Sessions: 4-Stem-48-kHz-FLAC-Engine in Swift und Kotlin, prozedurale Flutter-Praktiken und lokale SceneIntent-KI (Core ML / LiteRT).',
        features: [
          'Client: Flutter 3.38.4, Dart 3.10.4+, Feature-first, ValueNotifier, CustomPainter',
          '48 kHz FLAC Audio: Swift (AVAudioEngine) & Kotlin (AudioTrack PCM DSP, ExoPlayer)',
          'SceneIntent AI: Python/Keras → Core ML (iOS) & LiteRT (Android), Privacy-first',
        ],
        tags: [
          'Flutter / Dart',
          'Swift / AVAudioEngine',
          'Kotlin / AudioTrack',
          'Core ML & LiteRT',
          '48 kHz FLAC',
          'Python',
        ],
      },
      {
        title: 'Messenger',
        type: 'PRIVATE COMMUNICATION',
        status: 'MVP / RC Foundation',
        description:
          'Datenschutzorientierter Cross-Platform-Messenger: Flutter/Riverpod-Client mit X25519/AES-GCM-Kryptoschicht, nativem Bildschirmschutz und Go-1.23- + PostgreSQL-16-Backend.',
        features: [
          'Client: Flutter / Dart 3.10+, Riverpod, Swift Liquid Glass, Kotlin FLAG_SECURE',
          'Backend: Go 1.23 (net/http, pgx/v5), WebSocket, 23 PostgreSQL-16-Migrationen',
          'Security & Ops: X25519 / AES-256-GCM, Redis 7, MinIO S3, Docker, Prometheus',
        ],
        tags: [
          'Flutter / Riverpod',
          'Go 1.23',
          'PostgreSQL 16',
          'WebSocket',
          'X25519 / AES-GCM',
          'Redis 7 / MinIO',
        ],
      },
    ],
  },
  services: {
    label: 'Leistungen',
    title: 'Digitale Produkte als geschlossenes Ingenieursystem',
    items: [
      [
        '01',
        'Art Direction & Produktarchitektur',
        'Entwicklung klarer Produktlogik, Zielgruppen-Routen und einer unverwechselbaren visuellen Handschrift jenseits generischer Vorlagen.',
      ],
      [
        '02',
        'UX/UI & Designsysteme',
        'Konzeption responsiver Interfaces, interaktiver Prototypen und konsistenter Design-Tokens ohne Reibungsverlust zwischen Entwurf und Code.',
      ],
      [
        '03',
        'Web-, Mobile- & Backend-Engineering',
        'Sauberer Produktionscode für React/TS- & 3D-WebGL-Plattformen, plattformübergreifende Flutter-Apps mit Swift/Kotlin-Brücken und Go-Backends.',
      ],
      [
        '04',
        'Deployment, SEO & Weiterentwicklung',
        'Produktivsetzung (Domains, Docker, Datenbanken), technisches SEO und Analytics, 100 % Quellcode-Übergabe sowie langfristige Betreuung.',
      ],
    ],
  },
  about: {
    pageTitle: 'Über mich | Web- & Mobile-Engineering',
    pageIntro:
      'Ich konzipiere und entwickle digitale Produkte im Full-Cycle – von Informationsarchitektur und Designsystem bis zu sauberem Produktionscode in React, Flutter und Go, gestützt auf IT-Projektleitung, Informatik-Fundament und echte Releases.',
    scene: {
      heroOverline: 'Andrew Romanov, Full-Cycle Web- & Mobile-Engineering',
      heroTitle: ['ICH ENTWICKLE', 'WEBSITES & MOBILE', 'PRODUKTE'],
      heroPrimary: 'Werdegang entdecken',
      heroSecondary: 'Projekt starten',
      scrollHint: 'Durch Stationen scrollen',
      exploreAction: 'Erste Station',
      nextStage: 'Nächste Station',
      toProducts: 'Tech-Stack',
      readFull: 'Kapitel lesen',
      closePanel: 'Schließen',
      prevStory: 'Zurück',
      nextStory: 'Weiter',
      stageWord: 'Station',
      stages: [
        {
          systemTag: 'INHALT, DESIGN & STRUKTUR',
          formState: 'Architektur',
          thesis:
            'Als Direktionsassistent bei Evrotekhnika übernahm ich den kompletten Relaunch der Unternehmenswebsite: neues Markenzeichen, strukturierter Technik-Katalog und klare visuelle Hierarchie. Die Spezifikationsarbeit direkt mit der Entwicklerin zeigte mir, wie Struktur, Design und Code als ein System ineinandergreifen.',
          highlights: [
            'Markenzeichen, strukturierter Gerätekatalog und neues visuelles System',
            'Technische Seitenspezifikationen in direkter Abstimmung mit dem Engineering',
            'Wechsel von TOP-Academy-Kursen zum dokumentationsbasierten Selbststudium',
          ],
        },
        {
          systemTag: 'PROJEKTLEITUNG & TEAMPROZESS',
          formState: 'Synchronisation',
          thesis:
            'Fast ein Jahr lang verantwortete ich als Projektmanager im IT-Team von Black Mesa IT kommerzielle Softwareprojekte von Anforderungsanalyse und Scoping über QA bis zum Produktiv-Release – begleitet von individuellem Programmier-Mentoring und dem doppelten Blick aus Management und Engineering.',
          highlights: [
            'End-to-End-Auslieferung im IT-Team: Scoping, Sprints und Qualitätssicherung',
            'Abstimmung von UX/UI-Anspruch und realen technischen Rahmenbedingungen',
            'Intensives 1:1-Mentoring in Softwarearchitektur und sauberem Code',
          ],
        },
        {
          systemTag: '09.03.01 SOFTWARE & BIG DATA',
          formState: 'Informatik-Basis',
          thesis:
            'Im Frühjahr 2025 wechselte ich in die unabhängige Entwicklung und brachte meine erste kommerzielle Webplattform komplett eigenständig live. Um die Praxis auf ein solides wissenschaftliches Fundament zu stellen, bestand ich im Sommer die Aufnahmeprüfungen für ein staatliches Studienmandat in Informatik & Technische Informatik (09.03.01).',
          highlights: [
            'Erster eigenständiger kommerzieller Web-Launch bis zur Live-Domain',
            'Staatlicher Studienplatz an der Herzen-Universität (09.03.01 Informatik)',
            'Schwerpunkt: Software-Engineering & Big-Data-Verarbeitungstechnologien',
          ],
        },
        {
          systemTag: 'WEB, FLUTTER, KI-AUDIO & GO',
          formState: 'Ökosystem',
          thesis:
            'Heute verbinde ich das Informatikstudium mit schlüsselfertigen Kundenplattformen und eigenem Mobile-R&D. TITOV PRODUCTION und HEAD LINE laufen produktiv, das Markensystem ARAVEN entsteht aktuell, und im R&D wachsen MindFlow sowie ein privater Messenger auf Flutter + Go.',
          highlights: [
            'Webplattformen: TITOV PRODUCTION & HEAD LINE (live), ARAVEN (im Aufbau)',
            'MindFlow: 4-Stem-48-kHz-FLAC-Engine & SceneIntent-KI (Core ML / LiteRT)',
            'Plattformübergreifender Messenger mit Flutter + Go 1.23 (X25519 / WebSocket)',
          ],
        },
      ],
    },
    timelineLabel: 'Ingenieurweg',
    timeline: [
      [
        '01',
        'Einstieg',
        'Evrotekhnika: Relaunch der Unternehmensplattform',
        'Mein Weg in die Softwareentwicklung begann während meiner Tätigkeit als Direktionsassistent bei Evrotekhnika, wo ich die grundlegende Erneuerung der veralteten Unternehmenswebsite übernahm. Gefragt waren eine präzise Katalogstruktur, verlässliche technische Daten und visuelle Klarheit.\n\n' +
          'Ich entwarf ein neues Unternehmenszeichen, systematisierte technische Gerätespezifikationen, bereitete Bildmaterial auf und baute die Seitenhierarchie neu auf. Aus einer statischen Visitenkarte wurde ein klares, im Vertriebsalltag nutzbares Werkzeug.\n\n' +
          'Die technische Umsetzung lag bei der ursprünglichen Webentwicklerin, während ich die Produktarchitektur verantwortete: Seitenlogik, Nutzerszenarien und präzise technische Anforderungen.\n\n' +
          'Zu erleben, wie Geschäftslogik, Gestaltung und Code zu einem funktionierenden System verschmelzen, weckte meine dauerhafte Leidenschaft für Software-Engineering. Nach drei Monaten Grundlagenkurs an der TOP Academy wechselte ich konsequent ins vertiefte Selbststudium mit offizieller Dokumentation, Fachliteratur und eigenen Projekten.',
      ],
      [
        '02',
        'IT-Team',
        'Black Mesa IT: Software-Auslieferung von innen',
        'Im nächsten Schritt wechselte ich als Projektmanager zu Black Mesa IT und begleitete dort fast ein Jahr lang kommerzielle Digitalprodukte innerhalb eines spezialisierten Entwicklerteams – von Kundenkommunikation und Anforderungsdefinition über Meilensteinplanung und QA bis zur Übergabe.\n\n' +
          'Der tägliche Produktionsbetrieb zeigte mir den gesamten Software-Lebenszyklus ungefiltert: wie man eindeutige Spezifikationen verfasst, komplexe Systeme in planbare Iterationen schneidet und gestalterischen Anspruch mit Zeitplan und Stack-Grenzen ausbalanciert.\n\n' +
          'Parallel zur Projektleitung vertiefte ich meine Programmierkenntnisse systematisch gemeinsam mit Anton, einem internen Mentor, mit Fokus auf Architekturmuster, Debugging und modularen Codeaufbau.\n\n' +
          'Dieses Jahr vereinte zwei Perspektiven, die selten in einer Person zusammenkommen: die Disziplin für transparente Kundenprozesse und die technische Fähigkeit, Systeme selbst zu entwerfen und sauber zu programmieren.',
      ],
      [
        '03',
        '2025 / Studium',
        'Eigene Praxis & Informatik an der Herzen-Universität',
        'Im April 2025 konzentrierte ich mich nach meiner Zeit bei Black Mesa IT vollständig auf meine unabhängige Ingenieurpraxis – in direkter Zusammenarbeit mit Gründern und Unternehmen ohne Agentur-Zwischenstufen.\n\n' +
          'Mein erster komplett eigenständiger kommerzieller Launch war die Webplattform für den Sankt Petersburger Barbershop HEAD LINE: von Leistungsarchitektur und Barber-Portfolios über Live-Hero-Video bis zur Online-Terminbuchung. Den gesamten Stack in einer Hand auszuliefern bestätigte meinen Weg endgültig.\n\n' +
          'Um praktische Umsetzungsstärke mit einem tiefen algorithmischen und mathematischen Fundament zu verbinden, bewarb ich mich im Sommer 2025 am Institut für Informationstechnologien der Staatlichen Pädagogischen Herzen-Universität.\n\n' +
          'Ich bestand die Aufnahmeprüfungen und erhielt einen staatlich finanzierten Studienplatz im Fachbereich 09.03.01 Informatik und Technische Informatik (Softwareentwicklung und Technologien zur Verarbeitung großer Datenmengen), dessen Konzepte direkt in meine Produktivprojekte einfließen.',
      ],
      [
        '04',
        'Heute / R&D',
        'Full-Cycle-Webplattformen & eigenes Mobile-R&D',
        'Heute verbinde ich das Informatikstudium mit schlüsselfertiger Webentwicklung für Kunden und zwei eigenen plattformübergreifenden Produkten. Jedes Projekt – von Konzeption und Designsystem bis zu Deployment und technischem SEO – entsteht als geschlossenes System.\n\n' +
          'Im Produktivbetrieb laufen unter anderem die zweisprachige digitale Bühne für den Musikproduzenten TITOV PRODUCTION mit eigenem Web-Audio-Player sowie die Service-Plattform HEAD LINE; parallel entsteht das mehrseitige Marken-Ökosystem für den Musiker, Psychologen und Coach Sergey Abramyan (ARAVEN).\n\n' +
          'Mein zentrales R&D-Produkt ist MindFlow, eine Cross-Platform-App für adaptive Fokus-, Ruhe- und Schlaf-Sessions. Ihr Kern verbindet einen samplegenauen vierstimmigen 24-bit / 48 kHz FLAC-Transport (drone, pad, texture, pulse) in Swift und Kotlin mit einem lokalen SceneIntent-KI-Modell (Core ML und LiteRT), das Tageszeit, Sonnenstand, Gerätedynamik sowie optionale Schlaf- und Pulsdaten auswertet und Ebenenbalance, Filterung und Raumklang in Echtzeit steuert – ganz ohne synthetische Musikgenerierung.\n\n' +
          'Parallel entwickle ich einen datenschutzorientierten Cross-Platform-Messenger auf Basis von Flutter + Go 1.23 (X25519/AES-256-GCM, WebSocket, PostgreSQL 16, Redis 7, MinIO).',
      ],
    ],
    productsTitle: 'EIGENE PRODUKTE IM R&D',
    productsIntro:
      'Zwei plattformübergreifende Anwendungen, bei denen ich Produktszenarien, Designsystem, native Module und Backend-Architektur vollständig verantworte.',
    products: [
      {
        code: 'ADAPTIVE WELLNESS',
        title: 'MindFlow',
        status: 'Aktives R&D',
        role: 'Konzept, Produkt, Flutter & Native DSP / KI',
        text: 'Adaptive Klangraum-App für Fokus, Erholung und Schlaf: samplegenauer 4-Stem-48-kHz-FLAC-Transport (drone, pad, texture, pulse) in Swift und Kotlin, 5 prozedurale Flutter-Praktiken und lokale SceneIntent-KI über Core ML und LiteRT.',
        tags: [
          'Flutter 3.38 / Dart 3.10+',
          '4 Stems · 48 kHz FLAC',
          'Swift / AVAudioEngine',
          'Kotlin / AudioTrack DSP',
          'Core ML & LiteRT',
          '152 Unit-Tests',
        ],
      },
      {
        code: 'PRIVATE COMMUNICATION',
        title: 'Messenger',
        status: 'MVP / RC Foundation',
        role: 'Produkt, Flutter & Go Full-Stack',
        text: 'Datenschutzorientierter Cross-Platform-Messenger: Flutter/Riverpod-Client mit X25519/AES-256-GCM-Kryptografie, nativen Swift/Kotlin-Sicherheitsbrücken und Go-1.23-Backend (WebSocket, 23 PostgreSQL-16-Migrationen, Redis 7, MinIO).',
        tags: [
          'Flutter / Riverpod',
          'Go 1.23 · WebSocket',
          'PostgreSQL 16 (23 Migr.)',
          'X25519 / AES-256-GCM',
          'Redis 7 · MinIO S3',
          'Swift & Kotlin Security',
        ],
      },
    ],
    toolkitLabel: 'Engineering-Stack',
    toolGroups: [
      {
        code: 'WEB & SHADERS',
        title: 'Frontend-Architektur & Shader',
        text: 'Modulares UI ohne aufgeblähte Abstraktionen: strikte TypeScript-Verträge, eigene OGL-GLSL-Shader und präzise 60-FPS-Scroll-Choreografie.',
        items: [
          'TypeScript / React',
          'HTML5 / CSS3',
          'WebGL / GLSL Shaders',
          'Web Audio / 60 FPS UI',
        ],
      },
      {
        code: 'MOBILE & NATIVE',
        title: 'Feature-first-Clients & natives DSP',
        text: 'Deklaratives Flutter-UI gekoppelt über schlanke Platform Channels an native Audio-Engines, Kryptografie und lokale ML-Inferenz.',
        items: [
          'Flutter 3.38+ / Dart 3.10+',
          'Riverpod / ValueNotifier / CustomPainter',
          'Swift / AVAudioEngine · Core ML',
          'Kotlin / AudioTrack DSP · LiteRT',
        ],
      },
      {
        code: 'BACKEND & DATA',
        title: 'Go-Services & Datenschemata',
        text: 'Klare HTTP- und WebSocket-Dienste in Go mit sauberer Schichtentrennung, versionierten SQL-Migrationen, Redis-Caching und Metriken.',
        items: [
          'Go 1.23 / REST API',
          'WebSocket Realtime',
          'PostgreSQL 16 / Redis 7',
          'MinIO S3 / Docker',
        ],
      },
      {
        code: 'PRODUCT & LAUNCH',
        title: 'Designsysteme & Release-Disziplin',
        text: 'Durchgängiger Workflow von Typografie-Tokens und Figma-Prototypen über CI-Checks und Performance-Audits bis zur sauberen Übergabe.',
        items: [
          'UX/UI & Designsysteme',
          'Figma & Prototypen',
          'Technisches SEO & Analytics',
          'Git / CI / 100 % Code-Übergabe',
        ],
      },
    ],
  },
  journal: {
    label: 'Journal',
    title: 'Notizen zu Code und Produkten',
    sub: 'Analysen realer Launches, architektonischer Entscheidungen und präziser Interface-Bewegung.',
    all: 'Alle Beiträge',
    read: 'Beitrag lesen',
  },
  faq: {
    label: 'FAQ',
    title: 'Häufig gestellte Fragen',
    sub: 'Klare Antworten zu Ablauf, Zeitrahmen, Budget, Technologieauswahl und Betreuung nach dem Launch.',
    askLink: 'Eigene Frage stellen',
    asideStatus: 'Direkter Draht zum Entwickler',
    asideTitle: 'Haben Sie eine konkrete Produktaufgabe vor Augen?',
    asideText:
      'Schreiben Sie mir kurz auf Telegram oder per E-Mail. Ich prüfe Ihre Ziele, schätze den Zeitrahmen ein und schlage eine passende technische Architektur vor.',
    asideFacts: [
      'Rückmeldung und erste Zeiteinschätzung innerhalb von 1 Werktag',
      'Schriftlicher Vertrag, transparente Meilenstein-Abrechnung & NDA',
      'Interaktive Live-Staging-Vorschau bei jedem Projektmeilenstein',
    ],
    asideCta: 'Auf Telegram schreiben',
    items: [
      [
        'Wie läuft ein Projekt von der ersten Idee bis zum Live-Gang ab?',
        'Wir arbeiten in klaren Meilensteinen: Zuerst definieren wir Ziele, Informationsarchitektur und Nutzerflüsse, entwickeln anschließend die visuelle Richtung und das UI-Design und gehen danach in saubere Entwicklung, Tests auf echten Endgeräten und das Deployment auf Ihrer Domain. Sie sehen in jeder Phase greifbare Zwischenstände im Browser.',
      ],
      [
        'Wie lange dauert die Entwicklung einer Website oder App?',
        'Eine fokussierte Landingpage oder Markenpräsenz entsteht meist in 2 bis 3 Wochen. Eine mehrseitige Webplattform mit individueller Animation, Mehrsprachigkeit und Integrationen benötigt etwa 4 bis 6 Wochen. Plattformübergreifende Flutter-Apps werden nach Funktionsumfang und Backend-Architektur individuell kalkuliert.',
      ],
      [
        'Können wir auch nur mit einer Idee starten – ohne fertiges Pflichtenheft oder Design?',
        'Ja, genau so beginnen die meisten Projekte. Ich unterstütze Sie dabei, die Produktlogik zu schärfen, Seitenstrukturen aufzubauen, das visuelle System zu gestalten und alles ohne Reibungsverlust direkt in Produktionscode umzusetzen.',
      ],
      [
        'Wie setzen sich Kosten und Zahlungsmodalitäten zusammen?',
        'Das Budget richtet sich nach Seiten- bzw. Screen-Umfang, Komplexität interaktiver 3D-/Motion-Elemente, Sprachversionen sowie gewünschten Integrationen (Buchungssysteme, Formulare, Analytics, Backend-APIs). Die Abrechnung erfolgt transparent nach klar definierten und abgenommenen Meilensteinen.',
      ],
      [
        'Wie werden Verträge, Belege und Vertraulichkeit (NDA) geregelt?',
        'Die Zusammenarbeit erfolgt auf Basis eines schriftlichen Vertrags (registrierter Selbstständiger / NPD-Steuerstatus) mit klar definiertem Leistungsumfang, Zeitplan und Meilensteinen; auf Wunsch unterzeichnen wir vorab ein gegenseitiges NDA. Zahlungen erfolgen bargeldlos pro abgenommenem Etappenziel inklusive offizieller Abrechnungsbelege.',
      ],
      [
        'Welchen Tech-Stack nutzen Sie und wem gehört der fertige Quellcode?',
        'Für Webplattformen setze ich auf TypeScript, React, responsives CSS sowie WebGL/GLSL für maßgeschneiderte 3D-Grafik. Mobile und plattformübergreifende Produkte entstehen mit Flutter, Dart, Swift, Kotlin und Go. Nach Projektabschluss gehen 100 % des Quellcodes sowie alle Infrastruktur-Zugänge vollständig in Ihr Eigentum über.',
      ],
      [
        'Gibt es nach dem Launch technischen Support und Weiterentwicklung?',
        'Nach dem Live-Gang prüfe ich Suchmaschinenindexierung, Core Web Vitals, Analytics und Formularzustellung auf allen Geräten. Auch danach stehe ich verlässlich für Wartung, punktuelle Erweiterungen und den weiteren Ausbau Ihres Produkts bereit.',
      ],
    ],
  },
  contact: {
    label: 'Kontakt',
    intro:
      'Beschreiben Sie Ihr Vorhaben in wenigen Sätzen. Ich prüfe die Eckdaten und melde mich zeitnah auf Telegram oder per E-Mail zurück.',
    available: 'Verfügbar für neue Projekte',
    submit: 'Briefing kopieren und Telegram öffnen',
    sent: 'Briefing kopiert – fügen Sie es einfach in Ihre Telegram-Nachricht ein.',
    required: 'Bitte geben Sie Namen, Kontaktweg und eine kurze Projektbeschreibung an.',
  },
  footer: {
    status: 'Verfügbar für neue Projekte, Antwort am selben Werktag',
    actionLines: ['BESPRECHEN WIR', 'IHR PROJEKT'],
    lead: 'Schreiben Sie mir direkt auf Telegram oder füllen Sie das kurze Projekt-Briefing aus, um Umfang, Architektur und Zeitplan fundiert einzuschätzen.',
    telegramBtn: 'Auf Telegram schreiben',
    briefBtn: 'Briefing ausfüllen',
    copied: 'Nummer kopiert',
    tagline:
      'Websites und mobile Produkte im Full-Cycle: von Art Direction und Designsystem bis zu sauberem Produktionscode.',
    navCol: 'Navigation',
    workCol: 'Ausgewählte Projekte',
    connectCol: 'Direktkontakt',
    webLink: 'Webprojekte',
    mobileLink: 'Mobile Produkte',
    briefLink: 'Kurzes Projekt-Briefing',
    backToTop: 'Nach oben',
    rights: 'Alle Rechte vorbehalten.',
    copyright: 'Design & Entwicklung: Andrew Romanov',
  },
  common: {
    menu: 'Menü',
    close: 'Schließen',
    back: 'Zurück',
    language: 'Sprache',
    next: 'Weiter',
    published: 'Veröffentlicht',
    notFound: 'Seite nicht gefunden',
    home: 'Zur Startseite',
  },
} as const
