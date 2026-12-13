import { readFile } from 'node:fs/promises';
import path from 'node:path';

export interface PripravaPolozka {
  slug: string;
  titulek: string;
  podtitulek: string;
  predmet: 'cestina' | 'matematika';
  predmetNazev: string;
  typ: 'pasti' | 'tahak' | 'strategie' | 'typove-ulohy';
  typNazev: string;
  kratkyPopis: string;
  pdfUrl: string;
  docxUrl: string;
  pocetSekci: number;
  pocetRovnic: number;
  pocetTabulek: number;
}

export interface PripravaIndex {
  autor: string;
  repoUrl: string;
  zipUrl: string;
  licenceNazev: string;
  licenceUrl: string;
  commitZdroje: string;
  poznamkaUpravy: string;
  dokumenty: PripravaPolozka[];
}

export interface PripravaSekce {
  id: string;
  nadpis: string;
  html: string;
  plainText: string;
}

export interface PripravaDokument extends PripravaPolozka {
  zdrojSoubor: string;
  commitZdroje: string;
  uvodHtml: string;
  sekce: PripravaSekce[];
}

const SLUG_VZOR = /^[a-z0-9-]+$/;

function cestaObsahu(soubor: string): string {
  return path.join(process.cwd(), 'content', 'priprava-cermat', soubor);
}

export async function nactiPripravaIndex(): Promise<PripravaIndex> {
  const text = await readFile(cestaObsahu('index.json'), 'utf-8');
  return JSON.parse(text) as PripravaIndex;
}

export async function nactiPripravaDokument(slug: string): Promise<PripravaDokument | null> {
  if (!SLUG_VZOR.test(slug)) return null;
  const index = await nactiPripravaIndex();
  if (!index.dokumenty.some((d) => d.slug === slug)) return null;
  const text = await readFile(cestaObsahu(`${slug}.json`), 'utf-8');
  return JSON.parse(text) as PripravaDokument;
}
