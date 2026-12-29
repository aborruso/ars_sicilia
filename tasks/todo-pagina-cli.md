# Pagina "CLI" sul sito ars_sicilia

Obiettivo: una pagina che spieghi cosa è la CLI ars-sicilia, come si installa e come si usa, per un pubblico nerd ma non sviluppatore (giornalisti, analisti, appassionati).

## Fase 1 - verifiche preliminari

- [x] Versione documentabile: rilasciata 2026.9.3; il binario locale contiene commit non ancora pubblicati (`resoconti get --con-testo`, fix scheda) -> non documentarli. Verifica: `.printing-press-release.json` vs `git log`.
- [x] `sql` non è un sottocomando: l'accesso SQL è sul file SQLite `~/.local/share/ars-sicilia-pp-cli/data.db` dopo `sync`. Verifica: `ars-sicilia-pp-cli --help` non lo elenca; il file esiste.
- [x] Ogni comando che finisce in pagina va eseguito sul binario installato e l'output riportato è quello reale. Verifica: comando eseguito, exit 0, output incollato.

## Fase 2 - contenuto

- [x] `src/pages/cli.md`, stessa forma di `about.md` (frontmatter `title`/`description`, corpo in `<article class="prose prose-gray max-w-none">`, layout iniettato da remark). Verifica: la pagina appare in `dist/` dopo il build.
- [x] Struttura: cosa è (2 frasi) -> quali domande le puoi fare -> installazione (prima la via in linguaggio naturale via MCP/skill, poi il terminale) -> 3-4 esempi con output reale -> cosa citare (permalink/docno, non url e doc_id di sessione) -> limiti.
- [x] Stile: italiano, niente trattini lunghi, niente grassetti in prosa, niente copy promozionale ("l'unica CLI"), ogni paragrafo su una riga sola.

## Fase 3 - integrazione

- [x] Voce "CLI" nel menu di `src/components/layout/Header.astro`, link `/ars_sicilia/cli` (rispettare il base path). Verifica: link presente nel markup generato e pagina raggiungibile.
- [x] Eventuale rimando dalla pagina `about`. Verifica: link risolve.
- [x] `npm run build` senza errori. Verifica: exit 0 e `dist/cli/index.html` esiste.
- [x] Voce in `LOG.md` (data odierna in cima).

## Domande aperte

- Menu già affollato (7 voci): la voce "CLI" ci sta o meglio solo link dalla home/about?
- Includere la parte MCP (Claude Desktop, Cursor) o tenere la pagina sul solo terminale?
- Screenshot/asciinema o solo blocchi di testo?

## Review (2026-09-12)

Fatto: `src/pages/strumenti.md`, voce "Strumenti" in `Header.astro`, build ok (200 pagine, `dist/strumenti/index.html`), voce in `LOG.md`.

Risposte alle domande aperte:
- Voce nel menu, etichetta "Strumenti" al posto di "CLI" (parola comprensibile a chi non sa cosa sia una CLI).
- MCP in coda e in due paragrafi, rimandando al README: la parte CLI è testata, quella MCP no.
- Esempi con output reale, eseguiti sul binario 2026.9.3.

Non fatto di proposito: nessun rimando dalla pagina `about` (non richiesto), niente screenshot o asciinema.

---

# Riscrittura della pagina, con video (piano del 2026-12-29)

Idea guida (indicata dall'utente): un unico punto d'accesso. A mano si va su tante pagine e maschere diverse; qui si parte da una domanda e si raccoglie tutto nello stesso posto. La pagina è per tutti, ma dice subito che lo strumento rende di più con un assistente AI a riga di comando; MCP è la seconda strada.

La bozza di settembre (`src/pages/strumenti.md`, voce di menu, voce in LOG) non è mai stata committata, descrive la 2026.9.3 ed è centrata sui comandi a mano. Il binario locale è 2026.12.2.

## Fase 4 - fatti da verificare

- [x] Risposte della sessione ars-sicilia-291450 integrate (due messaggi del 29/12)
- [x] Versione pubblicata 2026.12.2, prove fatte col binario della release (quello in `~/.local/bin` è una build locale)
- [x] Domande suggerite provate tutte con l'AI e la skill pubblicata (29/12): 8 tenute, tolta quella sulle cofirme (nessuna risposta in 9 minuti), precisata quella sulle Province

## Fase 5 - testo

- [x] `/strumenti` riscritta attorno al punto unico, con sezione «Una domanda, più banche dati»

## Fase 6 - video

- [x] VHS e shot-scraper provati e scartati per il video finale (finestre, percorsi personali, poco leggibile)
- [x] Video con hyperframes, terminale neutro, dalla conversazione vera del 29/12: `public/strumenti/tre-domande.mp4`. Sorgente e risposte integrali in `scripts/video-strumenti/`
- [x] Video pubblicato con l'ok dell'utente (2026-12-29)

## Fase 6b - pagina dei feed

- [x] `/feed/`: feed principale delle sedute, feed del singolo ddl con campo per comporre l'indirizzo, foto della scheda ddl. `rss.xml` resta allo stesso indirizzo
- [x] Tasto RSS (menu e piè di pagina) verso `/feed/`; menu a scomparsa fino a 1024 px, prima le voci uscivano dallo schermo

## Fase 7 - chiusura

- [x] Build finale, voce in LOG.md, ritocchi da Modern Web Guidance (2026-12-29)
- [x] Commit e push (1b8be0b), sito online verificato il 2026-12-29
- [ ] Provare l'anteprima dei link su WhatsApp o LinkedIn
