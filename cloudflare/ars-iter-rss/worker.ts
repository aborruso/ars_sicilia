// Feed RSS dell'iter di un disegno di legge ARS: /ddl/<legislatura>/<numero>/rss
import { aggiungiOdg, leggiScheda, scegliSchede, scriviFeed } from './iter.ts';

const HOST = 'https://dati.ars.sicilia.it';
/** Ddl negli ordini del giorno d'Aula, estratti ogni notte da questo repo. */
const ODG = 'https://raw.githubusercontent.com/aborruso/ars_sicilia/main/data/disegni_legge.jsonl';
/** Schede con lo stesso numero da guardare al massimo. */
const MAX_SCHEDE = 5;
const CACHE = 'public, max-age=3600';

const ricerca = (query: string) =>
  `${HOST}/icaro/default.jsp?${new URLSearchParams({ icaDB: '221', icaQuery: query })}`;

const messaggio = (testo: string, status: number, cache = CACHE) =>
  new Response(testo, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': cache } });

async function scarica(url: string, init?: RequestInit): Promise<Response> {
  const r = await fetch(url, init);
  if (!r.ok) throw new Error(`${new URL(url).host} risponde ${r.status}`);
  return r;
}

export default {
  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/ddl\/([1-9]\d?)\/([1-9]\d{0,5})\/rss$/);
    if (!m) return messaggio('Usa /ddl/<legislatura>/<numero>/rss, per esempio /ddl/18/579/rss', 404);
    const [, leg, num] = m;
    const ddl = `${leg}/${num}`;
    let link = ricerca(`(${leg}.LEGISL E ${num}.NUMDDL)`);

    try {
      // La ricerca apre una sessione: le schede si leggono con i suoi cookie.
      const elenco = await scarica(link);
      const Cookie = elenco.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
      const html = await elenco.text();
      const percorso = html.match(/\.load\("(\/icaro\/doc221-1\.jsp\?icaQueryId=\d+&icaDocId=)"/)?.[1];
      const trovate = html.match(/if\(docId > (\d+)\)/)?.[1];
      if (!percorso || !trovate) throw new Error('pagina di ricerca non riconosciuta');
      if (trovate === '0') return messaggio(`Nessun ddl ${ddl} sul portale ARS`, 404);

      const schede = [];
      for (let i = 1; i <= Math.min(+trovate, MAX_SCHEDE); i++) {
        schede.push(leggiScheda(await (await scarica(HOST + percorso + i, { headers: { Cookie } })).text()));
      }
      const scelte = scegliSchede(schede);
      if (scelte.length > 1) {
        const atti = scelte.map((s) => `- ${s.titolo} (presentato il ${s.presentato})`).join('\n');
        return messaggio(`Sotto il numero ${ddl} il portale ARS tiene atti distinti, il feed non può sceglierne uno:\n${atti}`, 409);
      }
      // Con più schede la ricerca per numero apre un elenco: meglio il documento scelto.
      if (schede.length > 1 && scelte[0].docno) link = ricerca(`docno(${scelte[0].docno})`);
      // Senza ordini del giorno il feed resta valido: contiene l'iter del portale.
      try {
        scelte[0].passaggi = aggiungiOdg(scelte[0].passaggi, await (await scarica(ODG)).text(), leg, num);
      } catch (e) {
        console.error('ordini del giorno non letti:', (e as Error).message);
      }
      // text/xml, non application/rss+xml: così il browser lo mostra invece di scaricarlo.
      return new Response(scriviFeed(ddl, scelte[0], link, url.origin + url.pathname), {
        headers: { 'Content-Type': 'text/xml; charset=utf-8', 'Content-Disposition': 'inline', 'Cache-Control': CACHE },
      });
    } catch (e) {
      return messaggio(`Impossibile leggere l'iter dal portale ARS: ${(e as Error).message}`, 502, 'no-store');
    }
  },
};
