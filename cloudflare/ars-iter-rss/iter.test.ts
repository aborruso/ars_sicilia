// node --test cloudflare/ars-iter-rss/iter.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { aggiungiOdg, leggiScheda, scegliSchede, scriviFeed, MAX_PASSAGGI } from './iter.ts';

const pagina = (n: string) => readFileSync(new URL(`./fixtures/${n}.html`, import.meta.url), 'utf8');
const scheda = (n: string) => leggiScheda(pagina(n));

test('schede doppie: vince quella con il contenuto', () => {
  assert.match(scegliSchede([scheda('18_1251_1'), scheda('18_1251_2')])[0].titolo, /^Legge di stabilità/);
  const doppie = [scheda('18_1176_1'), scheda('18_1176_2')];
  assert.deepEqual(scegliSchede(doppie), [doppie[0]]);
});

test('atti distinti: nessuna scelta, titoli e date disponibili', () => {
  const s = scegliSchede([scheda('18_1145_1'), scheda('18_1145_2')]);
  assert.deepEqual(s.map((x) => x.presentato), ['16.06.26', '3.06.26']);
});

test('i passaggi finiti solo nello Storico restano nel feed', () => {
  const s = scheda('18_1200_1');
  assert.deepEqual(s.passaggi.slice(-4).map((p) => p.testo.slice(0, 13)),
    ['Inviato Presi', 'Lr 22 ottobre', 'Pubblicazione', 'Concluso']);
  assert.equal(scriviFeed('18/1200', s, 'x', 'x').match(/<item>/g)?.length, MAX_PASSAGGI);
});

test('testo pulito', () => {
  const testi = scheda('18_579_1').passaggi.map((p) => p.testo);
  assert.ok(testi.includes('Esaminato in commissione Seduta n. 193 Commissione QUINTA'));
  assert.ok(!scheda('18_1200_1').passaggi.some((p) => p.testo.includes('""')));
});

test('la chiave non cambia con a capo, maiuscole o passaggio di blocco', () => {
  const p = pagina('18_579_1');
  const chiavi = (h: string) => leggiScheda(h).passaggi.map((x) => x.chiave);
  assert.deepEqual(chiavi(p.replace('Q-<br> UINTA', '<br>\n quinta')), chiavi(p));
  const spostato = p.replace(/<strong>Storico<\/strong><br>/, '').replace('<strong>Attuale</strong><br>', '<strong>Attuale</strong><br/></p><p><strong>Storico</strong><br>');
  assert.deepEqual(chiavi(spostato).sort(), chiavi(p).sort());
});

test('iter vuoto: feed valido senza voci; iter illeggibile: errore', () => {
  assert.equal(scheda('18_1251_1').passaggi.length, 0);
  assert.throws(() => leggiScheda('<html></html>'), /blocco Iter assente/);
  assert.throws(() => leggiScheda(pagina('18_1145_2').replace('11 giu 2026', '11/06/2026')), /senza date/);
});

test('ordini del giorno: solo dopo l’ultimo passaggio del portale, una voce per seduta', () => {
  const riga = (n: string, coda: string) => JSON.stringify({ numero_disegno: n, pdf_url: `https://x/ODG_18_${coda}.pdf` });
  const jsonl = [riga('1251', '2026_12_15_288_A'), riga('1251', '2026_12_14_287_P'), riga('1251', '2026_12_14_287_A'),
    riga('1251', '2026_12_04_285_P'), riga('125', '2026_12_16_289_P'), ''].join('\n');
  const s = scheda('18_1251_2');
  const nuovi = aggiungiOdg(s.passaggi, jsonl, '18', '1251').slice(s.passaggi.length);
  assert.deepEqual(nuovi.map((p) => p.chiave), ['2026-12-14|odg287', '2026-12-15|odg288']);
  assert.match(scriviFeed('18/1251', { ...s, passaggi: nuovi }, 'x', 'x'), /sedute\/2026\/12\/14\/seduta-287/);
  const concluso = scheda('18_1200_1').passaggi;
  assert.equal(aggiungiOdg(concluso, riga('1200', '2026_12_15_288_A'), '18', '1200').length, concluso.length);
  assert.equal(aggiungiOdg(s.passaggi, jsonl, '17', '1251').length, s.passaggi.length);
});
