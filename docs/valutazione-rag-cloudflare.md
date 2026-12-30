Valutazione: search RAG su trascrizioni e PDF con Cloudflare AI Search

Data: 2026-06-14. Stato: **implementato** (aggiornamento 2026-07-28, costi e limiti rivisti il 2026-12-29; la valutazione sotto è mantenuta come contesto storico).
Domanda: ha senso aggiungere al sito un search che fa RAG su trascrizioni e testi dei PDF? Cloudflare AI Search è adeguato e a che costi?

## Stato attuale (2026-07-28): implementato e rilasciato

La "mossa pragmatica" raccomandata in fondo è stata eseguita: pilot su Cloudflare AI Search con le sole trascrizioni, prima in search mode (liv. 2), poi con generazione opt-in (liv. 3). Oggi la ricerca è pubblica su `/ricerca` (in sitemap, voce "Cerca" nel menu). Componenti:

- **Corpus**: `scripts/build_rag_corpus.py` converte gli SRT in Markdown (`data/rag_corpus/`, 137 file e 8,7 MB al 2026-12-29, tutti indicizzati) con marker `[HH:MM:SS]` per paragrafo (~60 s) usati per il deep-link al secondo; header ridotto al solo titolo (URL/ID nei metadati matchavano query spurie).
- **Ingestione**: `scripts/upload_rag_corpus.sh` → bucket R2 `ars-trascrizioni`; istanza AI Search `ars-sicilia-trascrizioni`; aggiornamento notturno.
- **Worker proxy**: `cloudflare/search-proxy/` (binding nativo `SEARCH`, niente token esposto, CORS verso GitHub Pages), come previsto dalla valutazione.
- **Frontend**: pagina Astro `/ricerca` con risultati linkati al minuto (pagina video `?t=` e YouTube `&t=Ns`) e query condivisibile via `?q=` (+`?ai=1`).

Il tuning empirico sull'italiano (il "da testare" della valutazione) ha richiesto più lavoro del previsto — dettagli in `wiki/ricerca-trascrizioni/tuning-e-valutazione.md`:

- hybrid search BM25+vettoriale con `keyword_match_mode: "or"` (il default "and" azzerava il recall delle query naturali) e `chunk_size` 512 token (finestra del reranker);
- il reranker `bge-reranker-base` azzera le query italiane di una sola parola → per quelle BM25 puro senza reranking; sulle multi-parola è inaffidabile coi nomi propri (caso "Mondello") → si uniscono sempre ramo reranked e ramo BM25 (dedup per chunk);
- le domande vengono riscritte in parole chiave da Llama 3.3 70B prima del retrieval (le parole interrogative diluiscono il match); stopwords italiane rimosse solo dal ramo BM25.

**Livello 3 (risposta AI)**: implementato nel Worker come opt-in con guardrail (genera solo se il retrieval trova passaggi; solo informazioni dai passaggi; max 150 parole; citazioni `[fonte: file]` + minuto), ma **spento nel frontend** (`AI_ANSWER_ENABLED = false` in `src/pages/ricerca/index.astro`): la franchigia gratuita giornaliera di Workers AI (10.000 neurons) si esaurisce con poco traffico e il fallimento è silenzioso (vedi `wiki/decisioni/`). Il livello 2 resta il servizio principale, coerente con la raccomandazione.

**Gap ancora aperto** (invariato rispetto alla valutazione): i testi full-text dei resoconti stenografici PDF non sono estratti; il corpus è solo trascrizioni ASR. È il passo con il miglior rapporto beneficio/sforzo per la qualità delle risposte.

## I 3 livelli di ricerca (scegliere il livello giusto)

"Trova dove si parla di X" ha due sfumature: per **nome/entità esatta** (es. *Mondello*, un toponimo: la parola compare letteralmente) e per **concetto/sinonimi** (es. "sanità" → testi che dicono "ospedali", "ASP", "pronto soccorso" senza la parola "sanità"). La keyword pura copre la prima, non la seconda.

| Livello | "Mondello" (entità) | "sanità" → ospedali (concetto) | Risposta sintetizzata | Costo / infra |
|---|---|---|---|---|
| **1. Lessicale** (Pagefind, Algolia base) | sì | no | no | €0 / statico |
| **2. Semantico / ibrido — retrieval only** (Cloudflare AI Search *search mode*, Algolia NeuralSearch, Typesense/Meilisearch/Orama hybrid) | sì | sì | no (restituisce passaggi + link) | backend o SaaS |
| **3. RAG** (semantico + LLM) | sì | sì | sì | + costo LLM + rischio allucinazioni |

Note:
- Il **livello 2** è il *retrieval* del RAG usato **da solo**: trova per significato, restituisce link alle sedute, **niente allucinazioni e niente costo di generazione**. È spesso il punto giusto per "dove si parla di X".
- Il semantico (liv. 2-3) richiede **embeddings** sia sui testi (a build) sia sulla query (a runtime) → serve un servizio/backend, oppure un modello WASM in-browser (es. transformers.js con Orama). Pagefind (liv. 1) non fa semantico.
- I livelli sono **complementari**: si può fare lessicale/semantico per "trova dove" + RAG per "rispondi su".

## Cos'è Cloudflare AI Search

Servizio RAG **gestito** di Cloudflare (ex **AutoRAG**, rinominato AI Search): ingestione → chunking → embedding → vector store → retrieval (ibrido semantico + keyword, con metadata filtering) → generazione della risposta. Tutto managed: niente vector DB o orchestrazione da gestire.

Interfacce di interrogazione: **REST API**, **Worker binding**, **MCP server**, più UI embeddabile. Indicizzazione automatica/continua dalla sorgente. Le istanze nuove (post-16/4/2026) includono storage e vector index integrati.

Fonti: <https://developers.cloudflare.com/ai-search/>

## Volume dati del sito (misurato il 2026-06-14 — al 2026-12-29: 137 trascrizioni, tutte nel corpus RAG)

| Fonte | Stato | Volume |
|---|---|---|
| Trascrizioni `.txt` (`data/trascrizioni/`) | pronte | 59 file, ~2 MB, ~456k parole → ~900 chunk (~500 parole) |
| Digest (`data/digest/`) | pronti | 59 file |
| Testi PDF resoconti / OdG | **non archiviati** | solo URL + DDL estratti dall'OdG |
| Studi e pubblicazioni | metadati | 252 record (no full-text) |

Punto critico: le **trascrizioni sono pronte**; i *testi dei PDF* (resoconti stenografici, i più ricchi) **non sono ancora estratti**. Per includerli serve una pipeline di estrazione full-text dei resoconti (analoga a OdG→DDL, ma estraendo tutto il testo).

## Adeguatezza

Pro:
- Volume **minuscolo** rispetto ai limiti (100k file per istanza; 21 ricerche a dicembre 2026 su 1.000 incluse).
- Managed: nessuna infrastruttura RAG da gestire.
- Si integra con un **sito statico** (GitHub Pages senza backend): il sito chiama un endpoint.
- Hybrid search + citazioni → risposte con fonti linkabili (coerente con il requisito deep-linking).

Rischi / attenzioni:
- **Serve un backend minimo**: l'API richiede un token Cloudflare, **non esponibile nel sito statico** → necessario un **Worker proxy** (free tier) per token, CORS e rate-limit.
- **Ingestione**: le trascrizioni vanno caricate nello storage di AI Search (upload da CI dopo `generate_digests`); il web-crawler vedrebbe solo i digest pubblicati, non le trascrizioni complete.
- **Italiano**: qualità dipendente dai modelli Workers AI (embedding multilingue tipo bge-m3 + LLM tipo Llama) → **da testare** su testo parlamentare.
- **Allucinazioni**: mostrare sempre le **fonti** (link a seduta/minuto); trattare la risposta come sintesi.
- **Lock-in Cloudflare** (i dati restano nostri → migrabile). Prezzi noti dal 1° dicembre 2026, vedi «Costi».

## Costi

Il servizio si paga dal 1° dicembre 2026, oltre le quote incluse. L'account è sul piano gratuito (Workers Free, verificato nel pannello il 2026-12-29).

| Voce | Incluso al mese (Free) | Usato 1-29 dicembre 2026 | Oltre la quota |
|---|---|---|---|
| Ricerche per significato | 1.000 | 21 | 0,75 $ ogni 1.000 |
| Ricerche per parole (full-text) | 1.000 | 21 | 0,10 $ ogni 1.000 |
| Token indicizzati | 5 milioni | 2,95 milioni | non rilevato |
| Spazio | 10 GB-mese | 0,02 GB-mese | non rilevato |

- Una ricerca di più parole usa una query per tipo (i due rami uniti dal Worker), una di una parola sola quella full-text: in tutto circa 1.000 ricerche al mese.
- La documentazione non dice se sul piano gratuito, finite le quote, il servizio si ferma.
- L'indicizzazione si consuma quando si aggiungono o rielaborano i testi, non quando si cerca. L'intero corpus vale circa 2,5-3 milioni di token (stima): reindicizzarlo tutto due volte in un mese supera la quota. Da considerare prima di aggiungere i resoconti.
- La riscrittura delle domande usa Workers AI: 10.000 neuroni al giorno, azzerati a mezzanotte UTC. Se finiscono, la ricerca usa la domanda così com'è.
- Il limite di 20.000 ricerche al mese indicato in origine valeva durante la beta.

Fonte limiti/prezzi: <https://developers.cloudflare.com/ai-search/platform/limits-pricing/>

## Alternativa: Pagefind

Full-text classico, **100% statico, €0, nessun backend** (vedi `search-engine-analysis.md`). Non è RAG (niente risposte sintetizzate, solo match), ma su ~900 chunk copre bene "trova dove si è parlato di X". È il "buono a costo zero"; il RAG è il "di più" (risposte in linguaggio naturale) con backend e costi/rischi.

## Architettura proposta (poi realizzata — vedi "Stato attuale" in alto)

1. CI carica trascrizioni (e poi testi PDF estratti) nello storage di AI Search dopo `generate_digests`.
2. Cloudflare AI Search indicizza (chunk + embedding + vector).
3. **Worker proxy** (Cloudflare) nasconde il token, espone un endpoint con CORS verso il sito.
4. Sito Astro: pagina `/cerca` con input → fetch al Worker → risposta sintetizzata + **fonti** (link alle sedute, deep-link). Query condivisibile via `?q=` (requisito deep-linking).

## Raccomandazione

Scegliere il **livello** prima del prodotto (vedi tabella in alto):
- Se basta cercare nomi/entità (es. *Mondello*): **livello 1 lessicale** → **Pagefind**, €0 e statico.
- Per "dove si parla di X" anche concettuale (sinonimi/parafrasi): serve **livello 2 semantico/ibrido, retrieval-only** — restituisce passaggi + link senza generare risposte (niente allucinazioni, niente costo LLM). Candidati: Cloudflare AI Search in *search mode*, oppure Orama in-browser (€0 ma più lavoro), o Typesense/Meilisearch self-host.
- Solo se serve la **risposta sintetizzata** in linguaggio naturale: **livello 3 RAG** (Cloudflare AI Search completo), con i caveat di backend/costo/allucinazioni.

Mossa pragmatica: **pilot gratuito durante la beta** (Cloudflare AI Search) **sulle sole trascrizioni** già pronte, provando prima la **modalità search (liv. 2)** e poi eventualmente la generazione (liv. 3), per misurare la qualità in italiano prima di investire nell'estrazione dei testi PDF. Per partire subito a costo/rischio zero sul caso "trova entità", **Pagefind** (liv. 1).

Esito (2026-07-28): eseguita così com'era. Il liv. 2 è in produzione su `/ricerca`; il liv. 3 è pronto ma disattivato per i limiti della franchigia Workers AI; l'estrazione full-text dei resoconti resta il prossimo investimento.

Collegamenti: [search-engine-analysis.md](search-engine-analysis.md) · [future-ideas.md](future-ideas.md)
