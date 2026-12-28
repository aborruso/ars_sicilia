# Worker `ars-iter-rss`: trasferimento nel repo e correzioni

Feed RSS live dell'iter di un ddl ARS. Come provarlo e pubblicarlo: `cloudflare/ars-iter-rss/README.md`.

- [x] Codice in `cloudflare/ars-iter-rss/`, prima copia invariata (`c604918`)
- [x] Schede doppie, ultimi 10 passaggi da «Attuale» e «Storico», guid stabili, titolo del canale, testo ripulito, errori espliciti, cache (`ad0ab5b`)
- [x] Prova in locale e poi sull'indirizzo pubblico, 2026-12-28: 38 ddl, 37 feed uguali alla CLI sugli ultimi passaggi, 18/1145 risponde 409
- [x] Pubblicato su Cloudflare il 2026-12-28
- [x] Voci dagli ordini del giorno d'Aula, per coprire il ritardo del portale, e README della cartella (2026-12-28)
- [x] In `main` e su GitHub (2026-12-28)
- [ ] `data/disegni_legge.jsonl`, seduta 286: ddl 125 al posto di 1251 («n. 125 1» nel PDF)
- [ ] Validatore di feed del W3C: sospeso al 2026-12-28 per un incidente di sicurezza, da riprovare
- [ ] Da decidere: indirizzo per scegliere fra atti distinti con lo stesso numero (18/1145)
- [ ] Da decidere: link «Segui l'iter» nelle schede ddl del sito, in `DDLCard.astro` e in `cardHTML()` di `src/pages/ddl/[page].astro`
