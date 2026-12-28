# Note di gestione problemi di deployment

## Errore: Pages deployment già in corso
**Sintomo**
- Nel log del job `actions/deploy-pages@v4` compare: `Deployment request failed ... due to in progress deployment. Please cancel <id> first or wait for it to complete.`

**Causa**
- GitHub Pages non accetta un nuovo deployment finché quello precedente è ancora `in progress`.

**Soluzione rapida (CLI)**
1) Annulla il deployment in corso (usa l'ID riportato nel log)
```
gh api -X POST repos/<OWNER>/<REPO>/pages/deployments/<ID>/cancel
```
2) Rilancia il workflow fallito
```
gh run rerun <RUN_ID> --failed
```

**Soluzione da UI**
1) Actions → apri il run in corso → annulla il job di deploy
2) Rilancia il run fallito

**Prevenzione**
- Aggiungere `concurrency` al workflow di deploy per evitare sovrapposizioni.

Esempio:
```yaml
concurrency:
  group: pages
  cancel-in-progress: true
```

## Comandi utili (gh)
- Elenco ultimi run
```
gh run list --limit 5
```
- Dettaglio ultimo run
```
gh run list --limit 1 --json databaseId,workflowName,displayTitle,conclusion,status,event
```

## Worker Cloudflare `ars-iter-rss`

Feed RSS live dell'iter di un disegno di legge: `https://ars-iter-rss.andy-pr.workers.dev/ddl/<legislatura>/<numero>/rss`, per esempio [18/579](https://ars-iter-rss.andy-pr.workers.dev/ddl/18/579/rss).

Il codice sta solo qui, in `cloudflare/ars-iter-rss/`: si modifica e si salva in questo repo, e da qui si pubblica. Nome del Worker, account e forma dell'indirizzo non vanno cambiati, i feed già sottoscritti dipendono da quelli. Anche il formato dei `guid` va lasciato com'è: se cambia, chi è iscritto rivede le voci vecchie come nuove.

- Test, senza rete
```
node --test cloudflare/ars-iter-rss/iter.test.ts
```
- Prova in locale, contro il portale ARS
```
npx wrangler dev -c cloudflare/ars-iter-rss/wrangler.jsonc
```
- Pubblicazione (serve `CLOUDFLARE_API_TOKEN` nell'ambiente)
```
npx wrangler deploy -c cloudflare/ars-iter-rss/wrangler.jsonc
```

Risposte: `404` se il ddl non esiste, `409` se sotto lo stesso numero ci sono atti distinti (per esempio 18/1145), `502` se il portale non risponde o la pagina non è leggibile.
