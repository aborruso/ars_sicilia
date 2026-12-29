---
title: "Informazioni sul progetto"
description: "Informazioni sul progetto ARS Sicilia: archivio video e documenti delle sedute dell'Assemblea Regionale Siciliana"
---

<article class="prose prose-gray max-w-none">

# Informazioni sul progetto

Questo sito rende più accessibili e ricercabili i contenuti pubblicati dall'Assemblea Regionale Siciliana, offrendo un'interfaccia moderna per consultare video e documenti delle sedute. L'archivio parte dalla seduta del 10 dicembre 2025.

## Cosa offre questo sito

- **Archivio video organizzato:** Tutti i video delle sedute con thumbnails, durata e link diretti a YouTube
- **Documenti ufficiali:** Link diretti agli ordini del giorno, resoconti stenografici e disegni di legge discussi
- **Ricerca per categorie:** Filtra i video per temi (bilancio, sanità, ambiente, ecc.)
- **Ricerca nelle trascrizioni:** [Cerca un argomento](/ars_sicilia/ricerca/) e arrivi al punto del video in cui se ne parla. È una dimostrazione di quello che si potrebbe fare con questi testi, con un numero limitato di ricerche al mese
- **Feed RSS:** [Due feed](/ars_sicilia/feed/) per seguire le nuove sedute o l'iter di un singolo disegno di legge
- **Uno strumento per fare domande agli archivi dell'ARS:** [`ars-sicilia`](/ars_sicilia/strumenti/), una CLI libera da usare con un assistente AI, che cerca nei dodici archivi dell'Assemblea (leggi, disegni di legge, interrogazioni, mozioni, resoconti e altri) e riporta le risposte con il link alla fonte
- **Accessibilità:** Interfaccia progettata per essere accessibile e navigabile da tastiera

## Dati aperti

I dati del sito si possono scaricare dal repository del progetto:

- [Elenco dei video e delle sedute](https://github.com/aborruso/ars_sicilia/blob/main/data/anagrafica_video.csv), in CSV
- [Disegni di legge all'ordine del giorno](https://github.com/aborruso/ars_sicilia/blob/main/data/disegni_legge.jsonl), in JSON Lines
- [Trascrizioni dei video](https://github.com/aborruso/ars_sicilia/tree/main/data/trascrizioni), in testo e con i tempi (SRT)
- [Sintesi automatiche](https://github.com/aborruso/ars_sicilia/tree/main/data/digest), in JSON

## Metodologia

I dati vengono aggiornati tramite un processo automatizzato che:

1. Scarica i metadati delle sedute dal sito dell'ARS
2. Estrae i disegni di legge dagli ordini del giorno in formato PDF
3. Ripubblica i video su YouTube
4. Crea sintesi testuali con intelligenza artificiale
5. Pubblica tutto su questo sito statico

## Crediti

- **Dati fonte:**
  <a href="https://www.ars.sicilia.it" target="_blank" rel="noopener noreferrer">Assemblea Regionale Siciliana</a>
- **Progetto:**
  <a href="https://github.com/aborruso/ars_sicilia" target="_blank" rel="noopener noreferrer">GitHub - aborruso/ars_sicilia</a>
- **Tecnologie:** Astro, Tailwind CSS, YouTube API, Gemini 2.5 Flash per le sintesi automatiche, Cloudflare AI Search per la ricerca

## Segnalare un errore

Se trovi un errore, per esempio in una sintesi, [segnalalo su GitHub](https://github.com/aborruso/ars_sicilia/issues) indicando la pagina e cosa non torna.

## Note legali

Questo è un progetto non ufficiale. Questo sito si limita a rendere più facilmente consultabile materiale già pubblico, di cui si riporta sempre URL ufficiale.

Le sintesi automatiche sono generate da intelligenza artificiale e potrebbero contenere errori o imprecisioni. Per informazioni ufficiali, consultare sempre i documenti originali sul sito dell'ARS.

</article>
