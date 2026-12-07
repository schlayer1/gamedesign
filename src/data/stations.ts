import type { GameDesignAnswers } from '../utils/promptEngine';

export interface StationCameraPoint {
  name: string;
  cx: number;
  cy: number;
}

export interface ChoiceOption {
  wert: string;
  text: string;
}

export type FieldKind =
  | 'reihe'
  | 'text'
  | 'textarea'
  | 'einfuegen'
  | 'schalter'
  | 'mehrfach'
  | 'einfach'
  | 'karten'
  | 'merke'
  | 'ausgabe';

export interface StationField {
  id?: keyof GameDesignAnswers;
  art: FieldKind;
  beschriftung?: string;
  platzhalter?: string;
  hilfe?: string;
  text?: string;
  werte?: (string | ChoiceOption)[];
  felder?: StationField[];
  wenn?: (a: GameDesignAnswers) => boolean;
}

export interface StationConfig {
  titel: string;
  titelFuer?: (a: GameDesignAnswers) => string;
  frage: string;
  papier?: boolean;
  felder?: StationField[];
  felderFuer?: (a: GameDesignAnswers) => StationField[];
}

export const STUDIO_IMAGE_WIDTH = 1376;
export const STUDIO_IMAGE_HEIGHT = 768;
export const STUDIO_VISIBLE_RATIO = 0.34;
export const MOBILE_BREAKPOINT = 700;

export const STATION_CAMERAS: StationCameraPoint[] = [
  { name: 'Sofa', cx: 0.145, cy: 0.65 },
  { name: 'Regal', cx: 0.215, cy: 0.36 },
  { name: 'Pinnwand', cx: 0.385, cy: 0.31 },
  { name: 'Game-Desk', cx: 0.495, cy: 0.43 },
  { name: 'Game-Desk', cx: 0.680, cy: 0.45 },
  { name: 'Studio', cx: 0.680, cy: 0.27 },
  { name: 'Werkzeugwand', cx: 0.815, cy: 0.35 },
  { name: 'Drucker', cx: 0.925, cy: 0.56 },
];

export const STATIONS: StationConfig[] = [
  {
    titel: 'Worum geht’s?',
    frage: 'Fang mit dem an, was du unterrichten willst — das Spiel kommt später.',
    felder: [
      {
        art: 'reihe',
        felder: [
          { id: 'fach', art: 'text', beschriftung: 'Fach', platzhalter: 'z. B. Ethik' },
          { id: 'stufe', art: 'text', beschriftung: 'Lerngruppe', platzhalter: 'z. B. Klasse 8b' },
        ],
      },
      {
        id: 'thema',
        art: 'text',
        beschriftung: 'Thema in einem Satz',
        platzhalter: 'z. B. Wer darf über die Zukunft mitentscheiden?',
      },
      {
        id: 'ziel',
        art: 'textarea',
        beschriftung: 'Was sollen die Lernenden am Ende können?',
        platzhalter: 'z. B. begründen können, wer über die Zukunft mitentscheiden darf',
        hilfe:
          'Ein Satz genügt. „Am Ende können sie …“ — und dann etwas, das man sehen oder hören kann.',
      },
      {
        id: 'zielUnklar',
        art: 'schalter',
        beschriftung: '',
        text: 'Weiß ich noch nicht — die KI soll mir Vorschläge machen',
      },
    ],
  },
  {
    titel: 'Was kommt rein?',
    frage: 'Woran arbeiten die Lernenden? Das ist die Stelle, an der KI sonst gern Inhalte erfindet.',
    felder: [
      {
        id: 'materialStatus',
        art: 'karten',
        beschriftung: 'Hast du eigenes Material?',
        werte: [
          { wert: 'text', text: 'Ja, ein Text oder eine Quelle' },
          { wert: 'datei', text: 'Ja, aber als Datei (PDF, Scan, Bild, Präsentation)' },
          { wert: 'spaeter', text: 'Ja, aber noch nicht hier' },
          { wert: 'keins', text: 'Nein — die KI darf etwas vorschlagen' },
        ],
      },
      {
        id: 'materialText',
        art: 'einfuegen',
        beschriftung: 'Material einfügen',
        wenn: (a) => a.materialStatus === 'text',
        platzhalter: 'Gedicht, Zeitungsartikel, Auszug …',
      },
      {
        id: 'materialWoertlich',
        art: 'karten',
        beschriftung: 'Wie soll die KI damit umgehen?',
        wenn: (a) => a.materialStatus === 'text',
        werte: [
          { wert: 'woertlich', text: 'Der Text muss wortwörtlich so bleiben.' },
          { wert: 'aufbereiten', text: 'Du darfst ihn für die Lernenden aufbereiten.' },
        ],
      },
      {
        id: 'materialArt',
        art: 'mehrfach',
        beschriftung: 'Was für Material ist das?',
        wenn: (a) => Boolean(a.materialStatus && a.materialStatus !== 'keins'),
        werte: [
          'Sachtext',
          'literarischer Text',
          'Quelle/Dokument',
          'Zahlen und Statistik',
          'Bild',
          'Fallbeispiel',
          'Video',
        ],
      },
      {
        id: 'vorwissen',
        art: 'textarea',
        beschriftung: 'Was müssen sie schon wissen?',
        platzhalter: 'z. B. kennt den Text, hat die Begriffe schon gehört',
      },
    ],
  },
  {
    titel: 'Was sollen sie machen?',
    frage: 'Beschreib die Aufgabe so konkret, wie du sie einer Vertretung erklären würdest.',
    felder: [
      {
        id: 'aufgabe',
        art: 'textarea',
        beschriftung: 'Die Aufgabe',
        platzhalter:
          'z. B. Sie ordnen vier Aussagen nach Glaubwürdigkeit und begründen die Reihenfolge.',
        hilfe:
          'Was tun die Lernenden ganz praktisch? Je konkreter das hier steht, desto weniger muss die KI dazuerfinden.',
      },
      {
        id: 'erkennen',
        art: 'textarea',
        beschriftung: 'Woran erkennst du, dass sie es verstanden haben?',
        platzhalter: 'z. B. Sie nennen ein Kriterium, das nicht im Text steht.',
        hilfe:
          'Die wichtigste Frage im ganzen Labor — und die, mit der die KI am meisten anfangen kann. An welcher Antwort, welcher Begründung, welcher Handlung würdest du es festmachen? Genau das wird zur Messlatte: Die KI baut das Spiel so, dass man es nur besteht, wenn man das zeigt.',
      },
    ],
  },
  {
    titel: 'Wie würdest du dir wünschen, dass die Lernenden das Thema beim Spielen erleben?',
    frage: '',
    felder: [
      {
        id: 'erleben',
        art: 'mehrfach',
        beschriftung: '',
        hilfe: 'Mehrere Antworten sind möglich.',
        werte: [
          'etwas entdecken oder herausfinden',
          'Entscheidungen treffen und abwägen',
          'erleben, dass Entscheidungen Folgen haben',
          'eine andere Perspektive einnehmen',
          'unter bestimmten Bedingungen handeln',
          'etwas ausprobieren und aus Fehlern lernen',
          'vor allem üben oder wiederholen',
          'weiß ich noch nicht – die KI soll mir Möglichkeiten zeigen',
        ],
      },
      {
        id: 'ton',
        art: 'einfach',
        beschriftung: 'Welcher Ton?',
        werte: ['ernst', 'sachlich', 'verspielt', 'düster', 'absurd-komisch', 'geheimnisvoll'],
      },
    ],
  },
  {
    titel: 'Wie weit bist du mit der Spielidee?',
    frage:
      'Keine Idee zu haben ist ausdrücklich in Ordnung. Die KI soll Game-Design-Lücken später mit dir füllen.',
    titelFuer: (a) => {
      if (a.ideenstand === 'keine') return 'Die KI darf das Game Design übernehmen';
      if (a.ideenstand === 'grob') return 'Deine grobe Idee';
      if (a.ideenstand === 'konkret') return 'Was an deiner Idee schon feststeht';
      return 'Wie weit bist du mit der Spielidee?';
    },
    felderFuer: (a) => {
      const kopf: StationField[] = [
        {
          id: 'ideenstand',
          art: 'karten',
          beschriftung: 'Was bringst du schon mit?',
          werte: [
            {
              wert: 'keine',
              text: 'Noch gar keine Spielidee. Ich kenne mein Thema und Lernziel — die KI soll daraus erst Möglichkeiten entwickeln.',
            },
            {
              wert: 'grob',
              text: 'Ich habe ein Bild oder eine grobe Richtung im Kopf, aber noch keine tragfähige Spielmechanik.',
            },
            {
              wert: 'konkret',
              text: 'Ich habe schon eine recht konkrete Spielidee und möchte, dass die KI sie prüft und weiterentwickelt.',
            },
          ],
        },
      ];

      if (a.ideenstand === 'keine') {
        return kopf.concat([
          {
            art: 'merke',
            text: 'Du musst jetzt weder Rolle, Story, Mechanik noch Entscheidungen erfinden. Der fertige Prompt weist die KI an, aus deinen pädagogischen Angaben mehrere konkrete Spielkonzepte zu entwickeln.',
          },
          {
            id: 'designWunsch',
            art: 'textarea',
            beschriftung: 'Gibt es etwas, das dir für die Spielidee wichtig ist? (optional)',
            platzhalter: 'z. B. realistisch statt Fantasy, gern mit Perspektivwechsel, nicht zu textlastig',
            hilfe: 'Auch leer völlig okay. Das sind Vorlieben, kein Game-Design-Auftrag.',
          },
        ]);
      }

      if (a.ideenstand === 'grob') {
        return kopf.concat([
          {
            id: 'spielidee',
            art: 'textarea',
            beschriftung: 'Was schwebt dir grob vor?',
            platzhalter:
              'z. B. Die Lernenden könnten Abgeordnete sein und vor einer Abstimmung unter Druck geraten.',
            hilfe:
              'Beschreib nur dein Bild oder deine Richtung. Die KI soll daraus erst eine tragfähige Mechanik entwickeln.',
          },
          {
            id: 'designWunsch',
            art: 'textarea',
            beschriftung: 'Was soll davon auf jeden Fall erhalten bleiben? (optional)',
            platzhalter: 'z. B. mehrere Perspektiven; realistische Folgen; kein Zeitdruck',
          },
        ]);
      }

      if (a.ideenstand === 'konkret') {
        return kopf.concat([
          {
            id: 'spielidee',
            art: 'textarea',
            beschriftung: 'Deine Spielidee in ein paar Sätzen',
            platzhalter:
              'z. B. Die Lernenden spielen eine Abgeordnete vor drei Abstimmungen und müssen zwischen eigener Überzeugung, Fraktion und Wahlkreis abwägen.',
          },
          {
            id: 'simulation',
            art: 'textarea',
            beschriftung: 'Rolle oder Situation, falls schon klar',
            platzhalter: 'z. B. neu gewählte Abgeordnete einer Regierungsfraktion',
            hilfe: 'Nur ausfüllen, wenn du das wirklich schon weißt.',
          },
          {
            id: 'entscheidungen',
            art: 'textarea',
            beschriftung: 'Welche Entscheidungen stellst du dir vor? (optional)',
            platzhalter:
              'z. B. wie abstimmen, wem vorab etwas zusagen, wie die Entscheidung begründen',
            hilfe:
              'Die KI soll prüfen, ob daraus echte spielerische Entscheidungen mit Folgen werden.',
          },
          {
            id: 'scheitern',
            art: 'mehrfach',
            beschriftung: 'Was darf bei Fehlentscheidungen passieren? (optional)',
            werte: [
              'nochmal versuchen',
              'Konsequenz tragen und weiterspielen',
              'gestufter Hinweis',
              'die Geschichte nimmt einen anderen Verlauf',
            ],
          },
        ]);
      }

      return kopf.concat([
        {
          art: 'merke',
          text: 'Wenn du noch keine Idee hast, wähle einfach die erste Option. Das ist kein fehlender Schritt, sondern der Punkt, an dem die KI als Game-Design-Partner übernimmt.',
        },
      ]);
    },
  },
  {
    titel: 'Wie viel Zeit, welches Gerät?',
    frage: 'Nur Klicken. Was du hier offen lässt, nimmt die KI plausibel an.',
    felder: [
      {
        id: 'dauer',
        art: 'einfach',
        beschriftung: 'Wie lange wird gespielt?',
        werte: ['10 Minuten', 'eine Schulstunde', 'Doppelstunde', 'über mehrere Stunden'],
      },
      {
        id: 'geraet',
        art: 'einfach',
        beschriftung: 'Worauf?',
        werte: ['Handy', 'Laptop/Tablet', 'beides'],
      },
      {
        id: 'sozialform',
        art: 'einfach',
        beschriftung: 'Wer spielt zusammen?',
        werte: ['allein', 'zu zweit', 'Kleingruppe'],
      },
      {
        id: 'speichern',
        art: 'einfach',
        beschriftung: 'Soll der Fortschritt gespeichert werden?',
        werte: ['ja', 'nein'],
      },
    ],
  },
  {
    titel: 'Wie soll es klingen?',
    frage: 'Zwei Klicks. Wie die KI mit deinen Inhalten umgeht, hast du an Station 2 schon gesagt.',
    felder: [
      {
        id: 'ansprache',
        art: 'einfach',
        beschriftung: 'Wie werden die Lernenden angesprochen?',
        werte: ['du', 'Sie'],
      },
      {
        id: 'sprachniveau',
        art: 'einfach',
        beschriftung: 'Sprachniveau',
        werte: ['einfach', 'normal', 'fachsprachlich'],
      },
      {
        art: 'merke',
        text: 'Fest eingestellt und nicht wählbar: eine einzige Datei, läuft offline, keine Anmeldung, keine Daten verlassen das Gerät — und die KI soll dir die Datei zum Ausprobieren geben, nicht als Code-Block.',
      },
    ],
  },
  {
    titel: 'Fertig',
    frage: '',
    papier: true,
    felder: [{ art: 'ausgabe' }],
  },
];
