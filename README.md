# Trivia F1 Quotidiana

Gioco quotidiano di trivia sulla Formula 1: sette domande al giorno, ognuna con una regola diversa, uguali per tutti fino a mezzanotte.

Sito online: <https://matthiasdantone-3ds.github.io/TriviaF1Quotidiana/>

## Le sette regole

1. **La risposta più rara** — tra le risposte dei giocatori di oggi vince quella scelta da meno persone (3 punti alla più rara, poi 2, 1, 0).
2. **La risposta più comune** — vince quella scelta da più persone (3, 2, 1, 0).
3. **La più recente** — tra le quattro opzioni vince il fatto accaduto più di recente (3 punti o 0).
4. **Il numero più vicino** — vince il numero più vicino a quello giusto (3, 2, 1, 0).
5. **La risposta esatta** — classica domanda di trivia (3 punti o 0).
6. **Vero o falso** — un'affermazione da giudicare (3 punti o 0).
7. **La risposta più lunga** — vince l'opzione con il testo più lungo (3 punti o 0).

Punteggio massimo: 21 punti.

## Come funziona

- Sito statico (HTML, CSS, JavaScript), senza server, account, chiavi o dipendenze esterne.
- Le domande sono in `js/data.js` (42 domande su piloti, circuiti, squadre e stagioni).
- La scelta delle sette domande dipende solo dalla data italiana (`Europe/Rome`): stessa data = stesse domande, fino a mezzanotte.
- Senza server, le risposte dei 1.000 giocatori per "più rara" e "più comune" sono simulate con un sorteggio deterministico, uguale per tutti nello stesso giorno.
- La partita di oggi è salvata in `localStorage`: ricaricando la pagina non si rigioca.
- "Condividi risultato" usa `navigator.share` se disponibile, altrimenti copia il testo negli appunti. Il testo mostra solo i punti per domanda, senza le risposte.

## File

- `index.html` — pagina unica
- `css/style.css` — stile
- `js/data.js` — domande, regole, URL del sito
- `js/game.js` — logica senza DOM: data, sorteggio, punteggi, testo da condividere, salvataggio
- `js/app.js` — interfaccia e interazioni
- `README.md` — questo file
