# Feed RSS dell'iter di un disegno di legge ARS

Un Worker Cloudflare che permette di seguire un disegno di legge (ddl) dell'Assemblea Regionale Siciliana con un lettore di feed. A ogni richiesta legge la scheda del ddl sul portale ARS e ne ricava un feed RSS 2.0 con gli ultimi passaggi.

## Indice

- Uso
- Cosa contiene il feed
- Come funziona
- Scelte e casi particolari
- Limiti
- File
- Sviluppo e test
- Pubblicazione

## Uso

```
https://ars-iter-rss.andy-pr.workers.dev/ddl/<legislatura>/<numero>/rss
```

Esempi: [18/1251](https://ars-iter-rss.andy-pr.workers.dev/ddl/18/1251/rss) (legge di stabilità 2027-2029), [18/579](https://ars-iter-rss.andy-pr.workers.dev/ddl/18/579/rss). La legislatura si scrive in cifre: 18, non XVIII. L'indirizzo va incollato in un lettore di feed; non servono chiavi né registrazione.

| Codice | Significato | Cache |
|---|---|---|
| 200 | Feed RSS. Può non avere voci, se il ddl è appena stato presentato | 1 ora |
| 404 | Indirizzo sbagliato, o ddl che non esiste | 1 ora |
| 409 | Sotto quel numero ci sono atti distinti: la risposta ne elenca titoli e date | 1 ora |
| 502 | Il portale ARS non risponde, o la pagina non è leggibile | nessuna |

## Cosa contiene il feed

Al massimo 10 voci (`MAX_PASSAGGI` in `iter.ts`), dalla più recente. Il feed serve a ricevere gli aggiornamenti, non a ricostruire tutta la storia. Le voci vengono da due fonti:

1. **Iter della scheda del ddl**, sul [portale ARS](https://dati.ars.sicilia.it): assegnazioni, esami in commissione, esito per l'Aula, approvazione, pubblicazione in Gazzetta. Il link porta alla scheda.
2. **Ordini del giorno d'Aula**, da [`data/disegni_legge.jsonl`](../../data/disegni_legge.jsonl), che questo repo aggiorna ogni notte: «All'ordine del giorno dell'Aula, seduta n. 287». Il link porta alla pagina della seduta sul sito. Queste voci dicono che il ddl era in programma, non che sia stato discusso o votato.

La seconda fonte esiste perché il portale aggiorna l'iter in ritardo. Al 28 dicembre 2026 la scheda della legge di stabilità era ferma al 4 dicembre, mentre il ddl era all'ordine del giorno delle sedute del 14 e del 15.

## Come funziona

1. Si cerca il ddl sul portale (`/icaro/default.jsp`, archivio 221). La risposta apre una sessione, con un cookie, e dice quante schede ci sono sotto quel numero.
2. Con quel cookie si leggono le schede (`/icaro/doc221-1.jsp`), al massimo 5.
3. Si sceglie la scheda giusta e se ne leggono titolo e blocco «Iter».
4. Si aggiungono gli ordini del giorno, letti dal ramo `main` su GitHub.
5. Si scrive il feed. Cloudflare lo tiene in cache un'ora e intanto non interroga il portale.

## Scelte e casi particolari

- **«Attuale» e «Storico».** La scheda divide l'iter in due blocchi, e «Attuale» viene sostituito a ogni cambio di stato. Il feed li unisce, altrimenti i passaggi pubblicati insieme si perderebbero.
- **Più schede sotto lo stesso numero.** Quelle segnaposto, senza titolo o «Documento n. 1», si scartano (18/1251). Se i titoli rimasti sono uguali vale la prima scheda con un iter (18/1176). Se sono diversi sono atti distinti, e la risposta è 409 (18/1145).
- **Ordini del giorno.** Entrano solo le sedute successive all'ultimo passaggio del portale: quando la scheda si mette in pari, queste voci escono da sole. Per i ddl conclusi non si aggiungono, perché alcuni restano in elenco per mesi (18/1030). Se GitHub non risponde, il feed esce con il solo iter.
- **Testo.** Si ricuciono le parole spezzate a fine riga («Q- UINTA») e si tolgono i codici interni delle commissioni («0500») e le virgolette di riempimento.
- **Guid.** Sono fatti di ddl, data e testo ridotto a lettere e cifre minuscole, per esempio `18/579|2026-06-09|esaminatoincommissionesedutan201commissionequinta`. Non dipendono da spazi, a capo o blocco di provenienza. **Il formato non va cambiato**: chi è iscritto rivedrebbe tutte le voci come nuove.
- **Pagina non riconosciuta.** Se il blocco «Iter» manca, o ha un testo senza date leggibili, la risposta è un errore. Un feed vuoto sembrerebbe «nessuna novità».
- **`Content-Type: text/xml`.** Con `application/rss+xml` alcuni browser scaricano il file invece di mostrarlo.

## Limiti

- Un passaggio compare solo quando gli uffici dell'ARS lo registrano, anche giorni dopo. La data della voce è quella del passaggio, non quella di pubblicazione.
- Alla cache si aggiunge l'intervallo di lettura del proprio lettore di feed.
- Gli ordini del giorno sono estratti da PDF: un numero letto male fa mancare la voce. È successo per il 18/1251 nella seduta 286 del 10 dicembre 2026 («125 1»): da allora l'estrazione ricuce i numeri spezzati da uno spazio, ma non riconosce una cifra letta per un'altra.
- Il Worker dipende dall'HTML del portale: se cambia, risponde 502 finché non si aggiorna `iter.ts`.

## File

| File | Contenuto |
|---|---|
| `worker.ts` | Richieste di rete, codici di risposta, cache |
| `iter.ts` | Lettura della scheda, scelta fra schede, ordini del giorno, scrittura del feed. Nessuna richiesta di rete |
| `iter.test.ts` | Test di `iter.ts` |
| `fixtures/` | Schede reali del portale, salvate il 28 dicembre 2026 e ridotte ai blocchi letti. Il nome è `<legislatura>_<numero>_<posizione della scheda>` |
| `wrangler.jsonc` | Configurazione Cloudflare |

## Sviluppo e test

Serve Node.js 24 o successivo; non ci sono dipendenze da installare. I comandi si lanciano dalla radice del repo.

```bash
# test, senza rete
node --test cloudflare/ars-iter-rss/iter.test.ts

# Worker in locale, contro il portale vero
npx wrangler dev -c cloudflare/ars-iter-rss/wrangler.jsonc
curl http://localhost:8787/ddl/18/579/rss
```

Per un confronto più ampio c'è la CLI `ars-sicilia-pp-cli ddl iter 18 <numero> --json`: gli ultimi passaggi devono coincidere, esclusi l'evento «presentazione», che la CLI aggiunge, e le voci dagli ordini del giorno. Verso il portale conviene tenere al massimo 4 richieste insieme.

## Pubblicazione

```bash
npx wrangler deploy -c cloudflare/ars-iter-rss/wrangler.jsonc
```

Serve un token con permesso di modifica sui Worker, nella variabile d'ambiente `CLOUDFLARE_API_TOKEN`. Il push su GitHub non pubblica il Worker: sono due passi separati. La versione nuova può impiegare circa un minuto a rispondere ovunque. L'avviso su `astro/tsconfigs/strict` compare se mancano le dipendenze del sito e si può ignorare.

Per tornare alla versione precedente: `npx wrangler rollback --name ars-iter-rss`.

Questo repo è l'unica sede del codice. Nome del Worker, account e forma dell'indirizzo non vanno cambiati: i feed già sottoscritti dipendono da quelli.
