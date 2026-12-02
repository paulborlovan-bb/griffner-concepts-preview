/* Stellen wie im Framer CMS „Stellen“ (Stand griffner.com 02.12.2026, Texte 1:1 von der Website).
   Felder wie in der Vorlage /careers/:slug: Titel, Bereich, Ort, Art, Intro, Fakten, Abschnitt 1 bis 3, Outro.
   Die fünf Varianten der Stellenseite (stelle-1.html bis stelle-5.html) lesen nur diese Felder,
   damit jede Variante für jede Stelle im CMS passt. */

const INTRO_ANFANG = [
  'Neue Führung, neue Ideen, neue Produkte. Seit Juni 2026 gestalten wir bei GRIFFNER eine neue Ära. Dafür nehmen wir uns jeden Prozess vor. Jedes Detail. Jede Gewohnheit.',
  'Und wir bringen Menschen zusammen, die ihr Fach beherrschen und mehr vorhaben. Die Erfahrung mitbringen und den Mut, neue Wege zu gehen.',
];
const INTRO_ENDE = 'Steig jetzt ein und schreib die Geschichte von GRIFFNER mit uns neu.';
const ARBEITSZEIT = 'Vollzeit. Präsenz im Headquarters in Griffen oder im Griffner Hub, Homeoffice und am Grundstück beim Kunden.';
const MAIL = 'claudia.egger@griffner.com';

const BEKOMMEN = gehalt => ({
  titel: 'Was du dafür bekommst.',
  items: [
    ['Eine neue Ära. Du prägst sie mit.', 'Neue Führung, große Pläne: Steig jetzt ein und bau mit uns das GRIFFNER auf, auf das wir in fünf Jahren gemeinsam stolz zurückblicken.'],
    ['Ein Gehaltspaket, das mitwächst.', gehalt],
    ['Ein Team, mit dem du arbeiten willst.', 'Leute, die genauso viel vorhaben wie du. Die dich fordern, dir den Rücken stärken und sehen, was du leistest.'],
    ['Freiraum für bessere Ideen.', 'Bring deine Erfahrung in unser Projektgeschäft ein, entwickle unsere Arbeitsweise weiter und nutze kurze Wege direkt zur Geschäftsführung.'],
    ['Entwicklung, die dich weiterbringt.', 'Intensives Onboarding, ein persönlicher Entwicklungsplan und die Perspektive, mehr Verantwortung zu übernehmen.'],
    ['Extras, die sich lohnen.', 'Mitarbeiterkonditionen für deinen eigenen Hausbau, ein vergünstigtes Lunch-Angebot in Griffen und gemeinsame Teamevents.'],
  ],
});

export const STELLEN = {
  'project-manager': {
    slug: 'project-manager',
    titel: 'Project Manager',
    bereich: 'Projektmanagement',
    ort: 'Salzburg und Oberösterreich',
    art: 'Vollzeit',
    claim: 'Hausbau geht besser. Mit dir.',
    intro: [...INTRO_ANFANG,
      'Für unsere Kunden suchen wir einen Projektmanager, der aus dem Hausbau ein Erlebnis macht und das Projekt vom ersten Gespräch bis zur Schlüsselübergabe in der Hand hält.',
      INTRO_ENDE],
    fakten: [
      ['Gehalt', 'Fix 84.000 Euro brutto im Jahr. Mit Verkaufserfolg und Projektleitung bis zu 150.000 Euro, bei voller Zielerreichung.'],
      ['Dienstwagen', 'Auch zur privaten Nutzung.'],
      ['Standort', 'Salzburg / Oberösterreich.'],
      ['Arbeitszeit', ARBEITSZEIT],
      ['Dein Schwerpunkt', 'Du machst das Projekt möglich. Von der ersten Analyse über Vorentwurf und Entwurf bis zur Schlüsselübergabe hältst du alle Fäden in der Hand.'],
    ],
    abschnitte: [
      { titel: 'Was du mit uns besser machst.', items: [
        ['Projektmanager von A bis Z.', 'Du bist das Gesicht von GRIFFNER für unsere Kunden, vom ersten Gespräch bis zur Schlüsselübergabe. Und auch danach bleibst du ihr Ansprechpartner für Service und Gewährleistung.'],
        ['Kunden verstehen und begeistern.', 'Du sprichst über Architektur und Stil, arbeitest mit Moodboards und erkennst die Motive, die deinen Kunden besonders wichtig sind.'],
        ['Das Grundstück ganzheitlich denken.', 'Du prüfst das Grundstück und holst früh unser Designteam dazu. Gemeinsam skizziert ihr erste Ideen und setzt das Haus ins Gelände, mit Gefühl für Ausrichtung und Wohnen und immer mit Blick auf die Kosten.'],
        ['Mit dem Architekturteam zum passenden Haus.', 'Du führst deine Kunden durch Vorentwurf und Entwurf. Gemeinsam mit unseren Teams in Griffen sicherst du Machbarkeit und Kalkulation.'],
        ['Kosten, Termine, Qualität.', 'Diese drei Wörter begleiten dich in jedem Gespräch. Du hast sie im Griff, bevor der Kunde fragen muss.'],
        ['Das Angebot als Geschichte.', 'Du präsentierst es entlang dessen, was deinen Kunden wirklich wichtig ist, und machst aus einem guten Gefühl eine klare Entscheidung.'],
        ['Das Startgespräch auf der grünen Wiese.', 'Du denkst auch Leistungen außerhalb unseres Umfangs mit, etwa Keller, Erdarbeiten oder Außenanlagen. Für dich zählt das ganze Projekt, nicht nur unser Teil.'],
        ['Am Steuer bis zur Übergabe.', 'Du koordinierst Einreichplanung, Ausstattungsauswahl, finale Planfreigabe, die Abstimmung zum Unterbau und die Abnahme. Nicht jedes Detail machst du selbst, aber du behältst die Führung, bei Bedarf gemeinsam mit unserer Bauleitung.'],
      ] },
      { titel: 'Was du mitbringst, um mehr zu bewegen.', items: [
        ['Bau im Blut.', 'Du bist Zimmermeister, hast eine bautechnische Ausbildung (HTL, FH, Uni), bist DI oder Architekt. Du hast Erfahrung in Projekt- oder Bauleitung und weißt, wie ein Haus entsteht, vom Plan bis zur Abnahme.'],
        ['Projektprofi mit Verkaufsgespür.', 'Du bist gesellig, sympathisch und überzeugend. Kunden vertrauen dir, weil du zuhörst, und du traust dich, Gespräche auch zum Abschluss zu führen.'],
        ['Gespür für Menschen und gutes Wohnen.', 'Du liest Grundstücke, Grundrisse und Menschen und begeisterst dich für moderne, nachhaltige Architektur.'],
        ['Unternehmerisch denken.', 'Du führst ein Projekt, als wäre es dein eigenes, und behältst den Überblick, auch wenn viele mitreden.'],
        ['Digital sicher unterwegs.', 'Du arbeitest sicher mit MS Office und CRM-Systemen und bist offen für KI, CAD und andere Tools.'],
        ['Eigeninitiative mit klarem Ziel.', 'Du organisierst dich selbst, bleibst verbindlich dran und übernimmst Verantwortung für deinen Erfolg.'],
      ] },
      BEKOMMEN('Fix 84.000 Euro brutto im Jahr, mit Verkaufserfolg und Projektleitung bis zu 150.000 Euro bei voller Zielerreichung. Wir rechnen dir im Gespräch offen vor, wie. Dazu ein Dienstwagen, auch zur privaten Nutzung.'),
    ],
    outroTitel: 'Du hast mehr vor. Wir auch.',
    outro: `Was würdest du als Projektmanager beim Hausbau als Erstes besser machen? Darüber möchten wir mit dir sprechen. Und darüber, was du als Nächstes vorhast. Schick deinen Lebenslauf an ${MAIL}. Du hast vorab Fragen? Claudia Egger beantwortet sie dir gern unter derselben Adresse.`,
  },

  'sales-manager': {
    slug: 'sales-manager',
    titel: 'Sales Manager',
    bereich: 'Vertrieb',
    ort: 'Steiermark, Wien und Niederösterreich',
    art: 'Vollzeit',
    claim: 'Hausbau geht besser. Mit dir.',
    intro: [...INTRO_ANFANG,
      'Für unsere Kunden suchen wir jemanden, der sie fachlich auf Augenhöhe berät und aus dem Hausbau ein Erlebnis macht. Vom ersten Gespräch bis zum Projektstart.',
      INTRO_ENDE],
    fakten: [
      ['Gehalt', 'Fix 80.000 Euro brutto im Jahr. Mit deinem Verkaufserfolg bis zu 150.000 Euro, bei voller Zielerreichung.'],
      ['Dienstwagen', 'Auch zur privaten Nutzung.'],
      ['Standort', 'Steiermark, Wien / Niederösterreich.'],
      ['Arbeitszeit', ARBEITSZEIT],
      ['Dein Schwerpunkt', 'Du machst das Projekt möglich. Von der ersten Analyse über Vorentwurf und Entwurf bis zum Kaufvertrag führst du deine Kunden zu einem Haus, das passt und sich rechnet.'],
    ],
    abschnitte: [
      { titel: 'Was du mit uns besser machst.', items: [
        ['Fachlich beraten, persönlich begleiten.', 'Du bist das Gesicht von GRIFFNER für unsere Kunden, vom ersten Gespräch bis zum Projektstart. Du berätst sie fachlich auf Augenhöhe und führst sie sicher zum Kaufvertrag.'],
        ['Kunden verstehen und begeistern.', 'Du sprichst über Architektur und Stil, arbeitest mit Moodboards und erkennst die Wünsche und Bedürfnisse, die deinen Kunden besonders wichtig sind.'],
        ['Das Grundstück ganzheitlich denken.', 'Du prüfst das Grundstück, skizzierst erste Ideen und setzt das Haus ins Gelände. Mit Gefühl für Ausrichtung und Wohnen und immer mit Blick auf die Kosten.'],
        ['Kosten, Termine, Qualität.', 'Diese drei Wörter begleiten dich in jedem Gespräch. Du hast sie im Griff, bevor der Kunde fragen muss.'],
        ['Mit dem Architekturteam zum passenden Haus.', 'Du führst deine Kunden durch Vorentwurf und Entwurf. Gemeinsam mit unseren Teams in Griffen sicherst du Machbarkeit und Kalkulation.'],
        ['Das Angebot als Geschichte.', 'Du präsentierst es entlang dessen, was deinen Kunden wirklich wichtig ist, und machst aus einem guten Gefühl eine klare Entscheidung.'],
        ['Das Projektstartgespräch auf der grünen Wiese.', 'Du denkst auch Leistungen außerhalb unseres Umfangs mit, etwa Keller, Erdarbeiten oder Außenanlagen. Für dich zählt das ganze Projekt, nicht nur unser Teil.'],
        ['Saubere Übergabe ans Projektmanagement.', 'Nach dem Kaufvertrag übergibst du dein Projekt beim Startgespräch an unser Projektmanagement, das deine Kunden bis zur Schlüsselübergabe begleitet. So hast du den Kopf frei für die nächsten Kunden.'],
      ] },
      { titel: 'Was du mitbringst, um mehr zu bewegen.', items: [
        ['Berater mit Herz und Verkaufstalent.', 'Du bist gesellig, sympathisch und überzeugend. Kunden vertrauen dir, weil du zuhörst und Gespräche zum Abschluss führst.'],
        ['Verkaufserfahrung mit Bauverständnis.', 'Du hast Erfahrung im Verkauf beratungsintensiver Produkte, idealerweise rund um Bau, Immobilien oder Architektur. Eine bautechnische Ausbildung ist ein Plus, aber kein Muss.'],
        ['Gespür für Menschen und gutes Wohnen.', 'Du liest Grundstücke, Grundrisse und Menschen und begeisterst dich für moderne, nachhaltige Architektur.'],
        ['Unternehmerisch denken.', 'Du betreust jeden Kunden, als wäre es dein eigenes Projekt, und behältst den Überblick, auch wenn viele mitreden.'],
        ['Digital sicher unterwegs.', 'Du arbeitest sicher mit MS Office und CRM-Systemen und bist offen für KI, CAD und andere Tools.'],
        ['Eigeninitiative mit klarem Ziel.', 'Du organisierst dich selbst, bleibst verbindlich dran und übernimmst Verantwortung für deinen Erfolg.'],
      ] },
      BEKOMMEN('Fix 80.000 Euro brutto im Jahr, mit deinem Verkaufserfolg bis zu 150.000 Euro bei voller Zielerreichung. Wir rechnen dir im Gespräch offen vor, wie. Dazu ein Dienstwagen, auch zur privaten Nutzung.'),
    ],
    outroTitel: 'Du hast mehr vor. Wir auch.',
    outro: `Was würdest du in der Beratung beim Hausbau als Erstes besser machen? Darüber möchten wir mit dir sprechen. Und darüber, was du als Nächstes vorhast. Schick deinen Lebenslauf an ${MAIL}. Du hast vorab Fragen? Claudia Egger beantwortet sie dir gern unter derselben Adresse.`,
  },
};

export const MAIL_JOBS = MAIL;

/* Alle Stellen wie in der Auswahl im Bewerbungsformular */
export const AUSWAHL = ['Initiativbewerbung', 'Project Manager', 'Sales Manager', 'Statiker Holzbau', 'Einreichplaner', 'Haustechnikplaner',
  'Zimmerei und Fertigteilhausbau', 'Zimmereitechnik und Fertigteilhausbau', 'Technischer Zeichner'];

/* „Weitere Stellen“ wie auf der Website: drei, ohne die aktuelle */
export const WEITERE = [
  { slug: 'project-manager', titel: 'Project Manager', bereich: 'Projektmanagement', art: 'Vollzeit' },
  { slug: 'sales-manager', titel: 'Sales Manager', bereich: 'Vertrieb', art: 'Vollzeit' },
  { slug: 'statiker-holzbau', titel: 'Statiker Holzbau', bereich: 'Engineering', art: 'Vollzeit' },
  { slug: 'einreichplaner', titel: 'Einreichplaner', bereich: 'Planung', art: 'Vollzeit' },
];

export const VARIANTEN = [
  ['1', 'Klar', 'Wie heute, nur ruhiger geführt: die Überschrift bleibt links stehen, rechts laufen die Punkte mit Zähler und Linie.'],
  ['2', 'Bild', 'Ein großes Foto zum Einstieg, der Text schiebt sich darüber. Fotos öffnen sich beim Scrollen.'],
  ['3', 'Weg', 'Hell, mit den Planlinien der Marke. Das gelbe Feld gleitet aus dem Logo in die Seite, die Aufgaben stehen auf einer Linie, die sich gelb füllt.'],
  ['4', 'Räume', 'Jeder Abschnitt hat seine Farbe, der Hintergrund wechselt sanft. Die Aufgaben laufen seitlich durch.'],
  ['5', 'Satz', 'Nur Schrift. Der Text hellt sich Wort für Wort auf, die Vorteile legen sich wie Karten übereinander.'],
];
