// Lettura della scheda di un ddl e scrittura del feed. Nessuna richiesta di
// rete: si prova con pagine salvate (iter.test.ts).

/** Passaggi nel feed. Servono gli aggiornamenti, non la storia intera. */
export const MAX_PASSAGGI = 10;

const MESI = 'gen feb mar apr mag giu lug ago set ott nov dic'.split(' ');
const RE_DATA = new RegExp(`\\b(0[1-9]|[12]\\d|3[01])\\s+(${MESI.join('|')})\\s+(\\d{4})\\b`, 'gi');

export type Passaggio = { data: Date; testo: string; chiave: string; link?: string };
export type Scheda = { titolo: string; presentato: string; docno: string; passaggi: Passaggio[] };

const ENTITA: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function testoPiano(html: string): string {
  return html
    // Il portale spezza le parole a fine riga: «Q-<br> UINTA».
    .replace(/(\p{L})-\s*<br\s*\/?>\s*(?=\p{L})/gu, '$1')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:#(\d+)|(\w+));/g, (tutto, codice, nome) =>
      codice ? String.fromCodePoint(+codice) : (ENTITA[nome] ?? tutto))
    // Riempitivo del portale nei titoli di legge su più righe.
    .replace(/"{3,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Lettere e cifre soltanto, minuscole: spazi e a capo del portale non contano. */
const normalizza = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

function blocco(html: string, nome: string): string | undefined {
  return html.match(new RegExp(
    `<h3[^>]*>\\s*${nome}\\s*</h3>\\s*</div>\\s*<div class="testo_gestionale">([\\s\\S]*?)</div>`, 'i'))?.[1];
}

function leggiPassaggi(html: string): Passaggio[] {
  const testo = testoPiano(html);
  const date = [...testo.matchAll(RE_DATA)];
  if (testo && !date.length) throw new Error('iter senza date riconoscibili');
  return date.map((d, i) => {
    const voce = testo.slice(d.index + d[0].length, date[i + 1]?.index)
      // «Seduta n. 193 0500 Commissione QUINTA»: 0500 è il codice interno della commissione.
      .replace(/(Seduta n\. ?\d+) \d{4} (?=Commissione)/g, '$1 ')
      .trim();
    const data = new Date(Date.UTC(+d[3], MESI.indexOf(d[2].toLowerCase()), +d[1]));
    return { data, testo: voce, chiave: `${data.toISOString().slice(0, 10)}|${normalizza(voce)}` };
  });
}

/** Legge una scheda. I passaggi sono in ordine di data, senza doppioni fra «Storico» e «Attuale». */
export function leggiScheda(html: string): Scheda {
  const iter = blocco(html, 'Iter');
  const parti = iter?.match(/<strong>\s*Attuale\s*<\/strong>([\s\S]*?)(?:<strong>\s*Storico\s*<\/strong>([\s\S]*))?$/i);
  if (!parti) throw new Error('blocco Iter assente');
  const tutti = [...leggiPassaggi(parti[2] ?? ''), ...leggiPassaggi(parti[1])];
  return {
    titolo: testoPiano(blocco(html, 'Titolo') ?? ''),
    presentato: testoPiano(html).match(/Legislatura Numero \d+ del (\d{1,2}\.\d{2}\.\d{2})/)?.[1] ?? '',
    docno: html.match(/icaQuery=docno\((\d+)\)/)?.[1] ?? '',
    passaggi: [...new Map(tutti.map((p) => [p.chiave, p])).values()].sort((a, b) => +a.data - +b.data),
  };
}

/**
 * Sceglie fra le schede con lo stesso numero, scartando quelle segnaposto
 * («Documento n. 1», senza titolo). Più di una scheda in uscita: atti distinti,
 * la scelta non spetta a noi.
 */
export function scegliSchede(schede: Scheda[]): Scheda[] {
  const vere = schede.filter((s) => normalizza(s.titolo) && !/^documento n\. ?\d+$/i.test(s.titolo));
  if (!vere.length) return schede.slice(0, 1);
  if (new Set(vere.map((s) => normalizza(s.titolo))).size > 1) return vere;
  return [vere.find((s) => s.passaggi.length) ?? vere[0]];
}

const SITO = 'https://aborruso.github.io/ars_sicilia';

/**
 * Aggiunge le sedute d'Aula con il ddl all'ordine del giorno, lette da
 * data/disegni_legge.jsonl. Solo quelle dopo l'ultimo passaggio del portale, che
 * aggiorna l'iter in ritardo: quando si mette in pari, queste voci escono da sole.
 */
export function aggiungiOdg(passaggi: Passaggio[], jsonl: string, leg: string, num: string): Passaggio[] {
  // Un ddl concluso può restare per mesi all'ordine del giorno (18/1030): non è una novità.
  if (passaggi.some((p) => normalizza(p.testo) === 'concluso')) return passaggi;
  const ultimo = +(passaggi.at(-1)?.data ?? 0);
  const sedute = new Map<string, Passaggio>();
  for (const riga of jsonl.split('\n')) {
    if (!riga.trim()) continue;
    const { numero_disegno, pdf_url } = JSON.parse(riga);
    const m = String(pdf_url).match(/ODG_(\d+)_(\d{4})_(\d{2})_(\d{2})_(\d+)_/);
    if (!m || String(numero_disegno) !== num || m[1] !== leg) continue;
    const [, , a, me, g, seduta] = m;
    const data = new Date(Date.UTC(+a, +me - 1, +g));
    if (+data <= ultimo) continue;
    sedute.set(seduta, {
      data,
      testo: `All'ordine del giorno dell'Aula, seduta n. ${seduta} (non indica se è stato discusso o votato)`,
      chiave: `${a}-${me}-${g}|odg${seduta}`,
      link: `${SITO}/sedute/${a}/${me}/${g}/seduta-${seduta}`,
    });
  }
  return [...passaggi, ...[...sedute.values()].sort((x, y) => +x.data - +y.data)];
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function scriviFeed(ddl: string, scheda: Scheda, link: string, self: string): string {
  const voci = scheda.passaggi.slice(-MAX_PASSAGGI).reverse().map((p) => `    <item>
      <title>${esc(p.testo)}</title>
      <link>${esc(p.link ?? link)}</link>
      <pubDate>${p.data.toUTCString()}</pubDate>
      <guid isPermaLink="false">${esc(`${ddl}|${p.chiave}`)}</guid>
    </item>
`);
  const titolo = `DDL ${ddl}${scheda.titolo && ` - ${scheda.titolo}`}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(titolo)}</title>
    <link>${esc(link)}</link>
    <description>Ultimi passaggi dell'iter all'Assemblea Regionale Siciliana</description>
    <language>it</language>
    <ttl>60</ttl>
    <atom:link href="${esc(self)}" rel="self" type="application/rss+xml"/>
${voci.join('')}  </channel>
</rss>
`;
}
