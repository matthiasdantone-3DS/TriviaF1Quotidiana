/* Trivia F1 Quotidiana — dati delle domande.
 * Nessuna dipendenza esterna: questo file espone solo dati globali
 * (RULES, RULE_ORDER, QUESTIONS, SITE_URL) usati da js/game.js e js/app.js.
 *
 * Campi comuni a tutte le domande:
 *   id       identificativo univoco e stabile
 *   rule     una delle 7 regole (vedi RULES)
 *   category Piloti | Circuiti | Squadre | Stagioni
 *   question testo della domanda
 *   options  elenco delle risposte (testi; numeri per la regola "vicino")
 *   fact     fatto breve mostrato nella spiegazione
 *
 * Campi specifici per regola:
 *   rara / comune : weights[]  peso di popolarità di ogni opzione (stesso ordine di options)
 *   recente       : years[]    anno del fatto descritto da ogni opzione
 *   vicino        : target     numero da indovinare, unit (facoltativo), numbers[] dentro options
 *   esatta        : correct    indice dell'opzione giusta
 *   vero          : correct    0 = Vero, 1 = Falso
 *   lunga         : nessuno: vince l'opzione con il testo più lungo
 */
(function (global) {
  'use strict';

  global.SITE_URL = 'https://matthiasdantone-3ds.github.io/TriviaF1Quotidiana/';

  global.RULE_ORDER = ['rara', 'comune', 'recente', 'vicino', 'esatta', 'vero', 'lunga'];

  global.RULES = {
    rara: {
      name: 'La risposta più rara',
      short: 'Più rara',
      icon: '🔎',
      hint: 'Scegli la risposta che, secondo te, hanno scelto meno persone. Vince la più rara: 3 punti, poi 2, 1 e 0.',
      how: 'Tra le risposte dei giocatori di oggi vince quella data da meno persone. 3 punti alla più rara, poi 2, 1 e 0.'
    },
    comune: {
      name: 'La risposta più comune',
      short: 'Più comune',
      icon: '👥',
      hint: 'Scegli la risposta che, secondo te, hanno scelto più persone. Vince la più comune: 3 punti, poi 2, 1 e 0.',
      how: 'Tra le risposte dei giocatori di oggi vince quella data da più persone. 3 punti alla più comune, poi 2, 1 e 0.'
    },
    recente: {
      name: 'La più recente',
      short: 'Più recente',
      icon: '⏱️',
      hint: 'Tra le quattro opzioni, scegli quella che descrive il fatto accaduto più di recente. 3 punti se indovini.',
      how: 'Tra le quattro opzioni vince quella che descrive il fatto accaduto più di recente. 3 punti se la scegli, altrimenti 0.'
    },
    vicino: {
      name: 'Il numero più vicino',
      short: 'Più vicino',
      icon: '🎯',
      hint: 'Scegli il numero più vicino a quello giusto. 3 punti al più vicino, poi 2, 1 e 0.',
      how: 'Bisogna indovinare una cifra. 3 punti al numero più vicino a quello giusto, poi 2, 1 e 0 al più lontano.'
    },
    esatta: {
      name: 'La risposta esatta',
      short: 'Esatta',
      icon: '🏁',
      hint: 'Una sola risposta è corretta. 3 punti se la trovi, altrimenti 0.',
      how: 'Classica domanda di trivia: una sola risposta è corretta. 3 punti se la trovi, altrimenti 0.'
    },
    vero: {
      name: 'Vero o falso',
      short: 'Vero o falso',
      icon: '⚖️',
      hint: 'Decidi se l’affermazione è vera o falsa. 3 punti se ci prendi, altrimenti 0.',
      how: 'Un’affermazione da giudicare: Vero o Falso. 3 punti se ci prendi, altrimenti 0.'
    },
    lunga: {
      name: 'La risposta più lunga',
      short: 'Più lunga',
      icon: '📏',
      hint: 'Non serve sapere la verità: vince l’opzione con il testo più lungo, contando le lettere. 3 punti se la scegli.',
      how: 'Non conta la verità: vince l’opzione con il testo più lungo, contando lettere e spazi. 3 punti se la scegli, altrimenti 0.'
    }
  };

  global.QUESTIONS = [
    /* ------------------------------------------------------------------ */
    /* LA RISPOSTA PIÙ RARA                                                */
    /* ------------------------------------------------------------------ */
    {
      id: 'rara-01',
      rule: 'rara',
      category: 'Piloti',
      question: 'Chi è l’unico pilota ad aver vinto un titolo mondiale con la Ferrari negli anni 2000?',
      options: ['Michael Schumacher', 'Kimi Räikkönen', 'Fernando Alonso', 'Sebastian Vettel'],
      weights: [56, 24, 12, 8],
      fact: 'Michael Schumacher ha vinto cinque titoli consecutivi con la Ferrari dal 2000 al 2004.'
    },
    {
      id: 'rara-02',
      rule: 'rara',
      category: 'Circuiti',
      question: 'Quale circuito ospita il Gran Premio d’Italia?',
      options: ['Monza', 'Imola', 'Mugello', 'Misano'],
      weights: [66, 19, 9, 6],
      fact: 'Il Gran Premio d’Italia si corre a Monza dal 1922, con poche eccezioni come Imola nel 1980.'
    },
    {
      id: 'rara-03',
      rule: 'rara',
      category: 'Squadre',
      question: 'Quale scuderia ha vinto il titolo costruttori nel 2022?',
      options: ['Red Bull', 'Ferrari', 'Mercedes', 'McLaren'],
      weights: [41, 43, 11, 5],
      fact: 'La Red Bull ha vinto il titolo costruttori 2022 con Max Verstappen e Sergio Pérez.'
    },
    {
      id: 'rara-04',
      rule: 'rara',
      category: 'Piloti',
      question: 'Chi è il pilota con più vittorie nella storia della Formula 1?',
      options: ['Lewis Hamilton', 'Michael Schumacher', 'Max Verstappen', 'Sebastian Vettel'],
      weights: [44, 31, 21, 4],
      fact: 'Lewis Hamilton ha superato Michael Schumacher nel 2020 ed è il pilota con più Gran Premi vinti.'
    },
    {
      id: 'rara-05',
      rule: 'rara',
      category: 'Stagioni',
      question: 'In quale stagione Lewis Hamilton ha vinto il suo primo titolo mondiale?',
      options: ['2008', '2007', '2009', '2014'],
      weights: [61, 25, 8, 6],
      fact: 'Hamilton ha vinto il primo titolo nel 2008 con la McLaren, davanti a Felipe Massa.'
    },
    {
      id: 'rara-06',
      rule: 'rara',
      category: 'Stagioni',
      question: 'Chi ha vinto il primo Gran Premio della storia della Formula 1, nel 1950?',
      options: ['Giuseppe Farina', 'Juan Manuel Fangio', 'Alberto Ascari', 'Stirling Moss'],
      weights: [27, 46, 19, 8],
      fact: 'Giuseppe Farina ha vinto il GP di Gran Bretagna 1950 a Silverstone e il primo titolo mondiale.'
    },

    /* ------------------------------------------------------------------ */
    /* LA RISPOSTA PIÙ COMUNE                                              */
    /* ------------------------------------------------------------------ */
    {
      id: 'comune-01',
      rule: 'comune',
      category: 'Squadre',
      question: 'Quale squadra ha vinto più titoli costruttori nella storia della Formula 1?',
      options: ['Ferrari', 'McLaren', 'Mercedes', 'Williams'],
      weights: [56, 17, 16, 11],
      fact: 'La Ferrari ha 16 titoli costruttori, il numero più alto di sempre.'
    },
    {
      id: 'comune-02',
      rule: 'comune',
      category: 'Circuiti',
      question: 'Su quale circuito si corre il Gran Premio di Monaco?',
      options: ['Monte Carlo', 'Spa-Francorchamps', 'Silverstone', 'Interlagos'],
      weights: [85, 6, 5, 4],
      fact: 'Il Gran Premio di Monaco si corre tra le strade del Principato, a Monte Carlo, dal 1929.'
    },
    {
      id: 'comune-03',
      rule: 'comune',
      category: 'Piloti',
      question: 'Chi è il pilota più giovane ad aver vinto un titolo mondiale?',
      options: ['Sebastian Vettel', 'Max Verstappen', 'Lewis Hamilton', 'Fernando Alonso'],
      weights: [52, 21, 17, 10],
      fact: 'Sebastian Vettel ha vinto il titolo 2010 a 23 anni, con la Red Bull.'
    },
    {
      id: 'comune-04',
      rule: 'comune',
      category: 'Squadre',
      question: 'Quale scuderia ha vinto il titolo costruttori nel 2021?',
      options: ['Mercedes', 'Red Bull', 'Ferrari', 'McLaren'],
      weights: [59, 29, 8, 4],
      fact: 'La Mercedes ha vinto il titolo costruttori 2021; la Red Bull ha vinto il titolo piloti con Verstappen.'
    },
    {
      id: 'comune-05',
      rule: 'comune',
      category: 'Piloti',
      question: 'Quanti Gran Premi ha vinto Ayrton Senna in carriera?',
      options: ['41', '31', '51', '21'],
      weights: [47, 23, 18, 12],
      fact: 'Ayrton Senna ha vinto 41 Gran Premi e tre titoli mondiali.'
    },
    {
      id: 'comune-06',
      rule: 'comune',
      category: 'Circuiti',
      question: 'In quale città si trova il circuito di Interlagos?',
      options: ['San Paolo', 'Rio de Janeiro', 'Buenos Aires', 'Città del Messico'],
      weights: [51, 29, 12, 8],
      fact: 'Interlagos è un quartiere di San Paolo, in Brasile, e ospita il Gran Premio del Brasile.'
    },

    /* ------------------------------------------------------------------ */
    /* LA PIÙ RECENTE                                                      */
    /* ------------------------------------------------------------------ */
    {
      id: 'recente-01',
      rule: 'recente',
      category: 'Piloti',
      question: 'Quale di questi piloti ha vinto il suo primo titolo mondiale più di recente?',
      options: ['Nico Rosberg', 'Lewis Hamilton', 'Jenson Button', 'Kimi Räikkönen'],
      years: [2016, 2008, 2009, 2007],
      fact: 'Nico Rosberg ha vinto il titolo nel 2016, poi si è ritirato. Hamilton il primo titolo nel 2008.'
    },
    {
      id: 'recente-02',
      rule: 'recente',
      category: 'Circuiti',
      question: 'Quale di questi circuiti ha fatto il suo debutto in Formula 1 più di recente?',
      options: ['Circuito di Miami', 'Circuito di Jeddah', 'Circuito di Baku', 'Circuito di Sochi'],
      years: [2022, 2021, 2016, 2014],
      fact: 'Miami ha debuttato nel 2022. Jeddah nel 2021, Baku nel 2016, Sochi nel 2014.'
    },
    {
      id: 'recente-03',
      rule: 'recente',
      category: 'Squadre',
      question: 'Quale di queste scuderie ha vinto il suo ultimo titolo costruttori più di recente?',
      options: ['McLaren', 'Renault', 'Williams', 'Lotus'],
      years: [2024, 2006, 1997, 1978],
      fact: 'La McLaren ha vinto il titolo costruttori nel 2024. La Renault l’ultimo nel 2006, la Williams nel 1997.'
    },
    {
      id: 'recente-04',
      rule: 'recente',
      category: 'Stagioni',
      question: 'Quale di questi eventi è accaduto più di recente?',
      options: [
        'L’ultimo titolo di Sebastian Vettel',
        'L’ultimo titolo di Jenson Button',
        'L’ultimo titolo di Kimi Räikkönen',
        'L’ultimo titolo di Fernando Alonso'
      ],
      years: [2013, 2009, 2007, 2006],
      fact: 'Vettel ha vinto il suo ultimo titolo nel 2013. Button nel 2009, Räikkönen nel 2007, Alonso nel 2006.'
    },
    {
      id: 'recente-05',
      rule: 'recente',
      category: 'Piloti',
      question: 'Quale di questi piloti ha ottenuto la sua prima vittoria in Formula 1 più di recente?',
      options: ['Lando Norris', 'Esteban Ocon', 'Charles Leclerc', 'Max Verstappen'],
      years: [2024, 2021, 2019, 2016],
      fact: 'Lando Norris ha vinto il primo GP a Miami nel 2024. Ocon in Ungheria nel 2021, Leclerc in Belgio nel 2019.'
    },
    {
      id: 'recente-06',
      rule: 'recente',
      category: 'Circuiti',
      question: 'Quale di questi circuiti ha ospitato il suo primo Gran Premio di Formula 1 più di recente?',
      options: ['Circuito di Lusail', 'Circuito di Baku', 'Circuit of the Americas', 'Circuito di Yas Marina'],
      years: [2021, 2016, 2012, 2009],
      fact: 'Lusail ha ospitato il primo GP del Qatar nel 2021. Baku nel 2016, Austin nel 2012, Yas Marina nel 2009.'
    },

    /* ------------------------------------------------------------------ */
    /* IL NUMERO PIÙ VICINO                                                */
    /* ------------------------------------------------------------------ */
    {
      id: 'vicino-01',
      rule: 'vicino',
      category: 'Piloti',
      question: 'Quanti Gran Premi ha vinto Michael Schumacher in carriera?',
      options: [75, 85, 98, 112],
      target: 91,
      unit: 'Gran Premi',
      fact: 'Michael Schumacher ha vinto 91 Gran Premi in carriera.'
    },
    {
      id: 'vicino-02',
      rule: 'vicino',
      category: 'Piloti',
      question: 'Quante pole position ha ottenuto Ayrton Senna in carriera?',
      options: [50, 60, 69, 79],
      target: 65,
      unit: 'pole position',
      fact: 'Ayrton Senna ha conquistato 65 pole position, un record per molti anni.'
    },
    {
      id: 'vicino-03',
      rule: 'vicino',
      category: 'Stagioni',
      question: 'Quanti punti vale la vittoria di un Gran Premio dal 2010 a oggi?',
      options: [10, 20, 28, 35],
      target: 25,
      unit: 'punti',
      fact: 'Dal 2010 la vittoria di un Gran Premio vale 25 punti; il secondo classificato ne prende 18.'
    },
    {
      id: 'vicino-04',
      rule: 'vicino',
      category: 'Piloti',
      question: 'Quanti anni aveva Max Verstappen quando ha vinto il suo primo titolo mondiale?',
      options: [18, 21, 26, 29],
      target: 24,
      unit: 'anni',
      fact: 'Verstappen è nato il 30 settembre 1997 e ha vinto il titolo 2021 il 12 dicembre, a 24 anni.'
    },
    {
      id: 'vicino-05',
      rule: 'vicino',
      category: 'Circuiti',
      question: 'Quanti giri ha il Gran Premio d’Italia sul circuito di Monza?',
      options: [44, 50, 57, 65],
      target: 53,
      unit: 'giri',
      fact: 'Il circuito di Monza è lungo 5,793 km e il Gran Premio d’Italia si corre su 53 giri.'
    },
    {
      id: 'vicino-06',
      rule: 'vicino',
      category: 'Stagioni',
      question: 'In che anno si è corso il primo campionato mondiale di Formula 1?',
      options: [1935, 1945, 1954, 1962],
      target: 1950,
      unit: '',
      fact: 'Il primo campionato mondiale di Formula 1 si è corso nel 1950, con sette Gran Premi.'
    },

    /* ------------------------------------------------------------------ */
    /* LA RISPOSTA ESATTA                                                  */
    /* ------------------------------------------------------------------ */
    {
      id: 'esatta-01',
      rule: 'esatta',
      category: 'Piloti',
      question: 'Quale pilota ha vinto il titolo mondiale 2007 con la Ferrari?',
      options: ['Kimi Räikkönen', 'Felipe Massa', 'Fernando Alonso', 'Lewis Hamilton'],
      correct: 0,
      fact: 'Kimi Räikkönen ha vinto il titolo 2007 al primo anno in Ferrari, per un solo punto su Hamilton e Alonso.'
    },
    {
      id: 'esatta-02',
      rule: 'esatta',
      category: 'Circuiti',
      question: 'Su quale circuito si corre il Gran Premio di Gran Bretagna?',
      options: ['Spa-Francorchamps', 'Silverstone', 'Brands Hatch', 'Donington'],
      correct: 1,
      fact: 'Silverstone ospita il Gran Premio di Gran Bretagna dal 1987; prima si correva anche a Brands Hatch.'
    },
    {
      id: 'esatta-03',
      rule: 'esatta',
      category: 'Squadre',
      question: 'Quale scuderia ha vinto il titolo costruttori nel 2023?',
      options: ['Mercedes', 'Red Bull', 'Ferrari', 'Aston Martin'],
      correct: 1,
      fact: 'La Red Bull ha vinto 21 gare su 22 nel 2023 e ha conquistato il titolo costruttori.'
    },
    {
      id: 'esatta-04',
      rule: 'esatta',
      category: 'Piloti',
      question: 'Chi è l’unico pilota ad aver vinto un titolo mondiale sia con la Ferrari sia con la McLaren?',
      options: ['Niki Lauda', 'Alain Prost', 'Fernando Alonso', 'Kimi Räikkönen'],
      correct: 0,
      fact: 'Niki Lauda ha vinto con la Ferrari nel 1975 e nel 1977 e con la McLaren nel 1984.'
    },
    {
      id: 'esatta-05',
      rule: 'esatta',
      category: 'Stagioni',
      question: 'In quale stagione la Ferrari ha vinto il suo ultimo titolo costruttori?',
      options: ['2007', '2008', '2004', '2010'],
      correct: 1,
      fact: 'La Ferrari ha vinto l’ultimo titolo costruttori nel 2008; l’ultimo titolo piloti con Räikkönen nel 2007.'
    },
    {
      id: 'esatta-06',
      rule: 'esatta',
      category: 'Stagioni',
      question: 'Chi ha vinto il titolo mondiale 1994 con la Benetton?',
      options: ['Damon Hill', 'Michael Schumacher', 'Ayrton Senna', 'Nigel Mansell'],
      correct: 1,
      fact: 'Michael Schumacher ha vinto il titolo 1994 con la Benetton, il primo dei suoi sette titoli.'
    },

    /* ------------------------------------------------------------------ */
    /* VERO O FALSO                                                        */
    /* ------------------------------------------------------------------ */
    {
      id: 'vero-01',
      rule: 'vero',
      category: 'Circuiti',
      question: 'Il circuito di Spa-Francorchamps è lungo più di 7 km.',
      options: ['Vero', 'Falso'],
      correct: 0,
      fact: 'Spa-Francorchamps misura 7,004 km ed è il circuito più lungo del calendario.'
    },
    {
      id: 'vero-02',
      rule: 'vero',
      category: 'Piloti',
      question: 'Lewis Hamilton ha vinto il suo primo titolo mondiale con la Mercedes.',
      options: ['Vero', 'Falso'],
      correct: 1,
      fact: 'Hamilton ha vinto il primo titolo nel 2008 con la McLaren. Con la Mercedes ne ha poi vinti sei.'
    },
    {
      id: 'vero-03',
      rule: 'vero',
      category: 'Squadre',
      question: 'La Ferrari ha vinto almeno un titolo costruttori nel XXI secolo.',
      options: ['Vero', 'Falso'],
      correct: 0,
      fact: 'La Ferrari ha vinto sette titoli costruttori tra il 2000 e il 2008.'
    },
    {
      id: 'vero-04',
      rule: 'vero',
      category: 'Stagioni',
      question: 'Jenson Button ha vinto il titolo mondiale 2009 con la Brawn GP.',
      options: ['Vero', 'Falso'],
      correct: 0,
      fact: 'Jenson Button e la Brawn GP hanno vinto il titolo 2009, al primo anno della squadra.'
    },
    {
      id: 'vero-05',
      rule: 'vero',
      category: 'Circuiti',
      question: 'Il circuito del Gran Premio di Monaco è un circuito permanente, costruito apposta per la Formula 1.',
      options: ['Vero', 'Falso'],
      correct: 1,
      fact: 'Il circuito di Monaco è un tracciato cittadino, ricavato dalle strade del Principato.'
    },
    {
      id: 'vero-06',
      rule: 'vero',
      category: 'Piloti',
      question: 'Max Verstappen è il pilota più giovane ad aver vinto un Gran Premio.',
      options: ['Vero', 'Falso'],
      correct: 0,
      fact: 'Verstappen ha vinto il GP di Spagna 2016 a 18 anni e 228 giorni, alla prima gara in Red Bull.'
    },

    /* ------------------------------------------------------------------ */
    /* LA RISPOSTA PIÙ LUNGA                                               */
    /* ------------------------------------------------------------------ */
    {
      id: 'lunga-01',
      rule: 'lunga',
      category: 'Piloti',
      question: 'Chi ha vinto il Gran Premio d’Italia 2024 a Monza?',
      options: ['Charles Leclerc', 'Max Verstappen', 'Oscar Piastri', 'Lando Norris'],
      fact: 'Charles Leclerc ha vinto il GP d’Italia 2024 a Monza con la Ferrari.'
    },
    {
      id: 'lunga-02',
      rule: 'lunga',
      category: 'Circuiti',
      question: 'Quale circuito ospita il Gran Premio del Belgio?',
      options: ['Spa-Francorchamps', 'Silverstone', 'Suzuka', 'Sepang'],
      fact: 'Il Gran Premio del Belgio si corre a Spa-Francorchamps, il circuito più lungo del calendario.'
    },
    {
      id: 'lunga-03',
      rule: 'lunga',
      category: 'Piloti',
      question: 'Chi ha vinto il Gran Premio del Brasile 2008?',
      options: ['Felipe Massa', 'Lewis Hamilton', 'Fernando Alonso', 'Kimi Räikkönen'],
      fact: 'Felipe Massa ha vinto il GP del Brasile 2008; Lewis Hamilton ha perso la gara ma vinto il titolo.'
    },
    {
      id: 'lunga-04',
      rule: 'lunga',
      category: 'Squadre',
      question: 'Quale scuderia ha vinto il titolo costruttori nel 2009?',
      options: ['Brawn GP', 'Red Bull Racing', 'McLaren', 'Ferrari'],
      fact: 'La Brawn GP ha vinto il titolo costruttori 2009 al primo anno; Red Bull Racing si è piazzata seconda.'
    },
    {
      id: 'lunga-05',
      rule: 'lunga',
      category: 'Stagioni',
      question: 'Quale nazione ha ospitato il primo Gran Premio della storia della Formula 1, nel 1950?',
      options: ['Gran Bretagna', 'Italia', 'Francia', 'Svizzera'],
      fact: 'Il primo GP della storia si è corso a Silverstone, in Gran Bretagna, il 13 maggio 1950.'
    },
    {
      id: 'lunga-06',
      rule: 'lunga',
      category: 'Piloti',
      question: 'Chi detiene il record di pole position in una singola stagione di Formula 1?',
      options: ['Sebastian Vettel', 'Max Verstappen', 'Lewis Hamilton', 'Ayrton Senna'],
      fact: 'Sebastian Vettel ha conquistato 15 pole position nel 2011, record per una stagione.'
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
