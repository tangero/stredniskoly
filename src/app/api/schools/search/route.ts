import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { adresaNabidkyVeSkole, adresaPrehledu, nabidkySeStrankou } from '@/lib/adresa-oboru.mjs';
import { normalizeSchoolKey, uniqueSchoolIndex } from '@/lib/school-key';
import { getPolozkyHledani, getResultsForYear, getSchoolAnalysis, getSchools2026Data, getSimulatorBezJpz, type NabidkaSimulatoruBezJpz } from '@/lib/data';
import { readSchoolIds } from '@/lib/simulator-state';
import { MESTA } from '@/lib/mesta.mjs';
import { zrizovatelPodleRedizo } from '@/lib/simulator-filter';

type SchoolsData = Record<string, School[]>;

const CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
};

// Singleflight in-memory cache předpočítaných indexů nad neměnnými buildovými JSONy.
// Načte a zaindexuje vše jen jednou za životnost Serverless instance; při chybě se resetuje.
// Těžké zdroje bez JPZ se indexují líně zvlášť, aby cold start pro běžné dotazy a krajeOnly nečekal na obojí.
let katalogPromise: Promise<KatalogIndex> | null = null;
let bezJpzSimulatorPromise: Promise<BezJpzSimulatorIndex> | null = null;
let bezJpzHledaniPromise: Promise<IndexedBezJpzHledani[]> | null = null;

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export interface NalezeneMesto {
  nazev: string;
  slug: string;
  kraj: string;
  skol: number;
  nabidek: number;
}

interface IndexedMesto {
  mesto: NalezeneMesto;
  norm: string;
  slova: string[];
}

interface IndexedSchool {
  id: string;
  razeni: string;
  delka_studia?: number;
  kraj_kod: string;
  searchFields: string[];
  searchText: string;
  serialized: Record<string, unknown>;
}

interface IndexedBezJpzHledani {
  id: string;
  razeni: string;
  delka_studia?: number;
  kraj_kod: string;
  searchFields: string[];
  searchText: string;
  serialized: Record<string, unknown>;
}

interface BezJpzSimulatorIndex {
  serializedList: Record<string, unknown>[];
  byId: Map<string, { raw: NabidkaSimulatoruBezJpz; serialized: Record<string, unknown> }>;
  serialize: (p: NabidkaSimulatoruBezJpz, requestedId?: string) => Record<string, unknown>;
}

interface KatalogIndex {
  kraje: Array<{ kod: string; nazev: string }>;
  krajPodleKodu: Map<string, string>;
  mesta: IndexedMesto[];
  indexedSchools: IndexedSchool[];
  schoolById: Map<string, IndexedSchool>;
  legacyIndex: Map<string, School>;
  serializeSchool: (s: School, requestedId?: string) => Record<string, unknown>;
}

function vytvorHledaciPole(hodnoty: Array<string | undefined | null>): { searchFields: string[]; searchText: string } {
  const seen = new Set<string>();
  for (const v of hodnoty) {
    if (!v) continue;
    const norm = normalizeText(v);
    if (norm) seen.add(norm);
  }
  const searchFields = Array.from(seen);
  return { searchFields, searchText: searchFields.join('\0') };
}

function odpovidaDotazu(item: { searchFields: string[]; searchText: string }, query: string): boolean {
  if (!query) return true;
  return query.includes('\0')
    ? item.searchFields.some(f => f.includes(query))
    : item.searchText.includes(query);
}

/**
 * Města s vlastní stránkou přehledu, s počtem škol a nabídek.
 *
 * Kdo napíše „Pardubice“, hledá nejčastěji přehled škol ve městě, ne jednu
 * školu; bez tohohle by dostal jen seznam nabídek.
 */
function sestavMesta(schools: School[]): IndexedMesto[] {
  const skoly = new Map<string, Set<string>>();
  const nabidky = new Map<string, number>();
  for (const s of schools) {
    if (!s.obec) continue;
    if (!skoly.has(s.obec)) skoly.set(s.obec, new Set());
    skoly.get(s.obec)!.add(s.id.split('_')[0]);
    nabidky.set(s.obec, (nabidky.get(s.obec) ?? 0) + 1);
  }
  return MESTA
    .map(m => ({
      nazev: m.nazev,
      slug: m.slug,
      kraj: m.kraj,
      skol: skoly.get(m.nazev)?.size ?? 0,
      nabidek: nabidky.get(m.nazev) ?? 0,
    }))
    .filter(m => m.skol > 0)
    .map(mesto => {
      const norm = normalizeText(mesto.nazev);
      return { mesto, norm, slova: norm.split(/[\s-]+/) };
    });
}

/** Města shodující se s dotazem. Shoda od začátku slova, aby „pardub“ našlo Pardubice. */
function najdiMesta(mesta: IndexedMesto[], query: string): NalezeneMesto[] {
  if (!query) return [];
  return mesta
    .filter(m => m.norm.startsWith(query) || m.slova.some(slovo => slovo.startsWith(query)))
    // Přesná shoda první, pak podle nabídky škol.
    .sort((a, b) => {
      const pa = a.norm === query ? 0 : 1;
      const pb = b.norm === query ? 0 : 1;
      return pa - pb || b.mesto.skol - a.mesto.skol;
    })
    .slice(0, 5)
    .map(m => m.mesto);
}

interface School {
  source_id?: string;
  catalog_year?: number;
  id: string;
  nazev: string;
  nazev_display?: string;
  obor: string;
  zamereni?: string;
  obec: string;
  ulice?: string;
  adresa?: string;
  kraj: string;
  kraj_kod: string;
  typ: string;
  zrizovatel?: string | null;
  delka_studia?: number;
  min_body?: number;
  jpz_min_actual?: number;
  index_poptavky?: number;
}

function normalizeZamereni(zamereni?: string): string | undefined {
  const value = (zamereni || '').trim();
  return value.length > 0 ? value : undefined;
}

/**
 * Adresu nabídky skládá sdílený modul (src/lib/adresa-oboru.mjs), tentýž, kterým ji
 * rozpoznává data.ts a staví generátor sitemapy. Do 19. 9. 2026 měl tenhle soubor
 * vlastní kopii pravidla, navíc nad loňským ročníkem, takže vyhledávání posílalo jinam
 * než odkazy na webu. Rozbor: docs/adresa-oboru-2027.md, krok D.
 */
function adresySkolPodleRedizo(nabidky: School[]) {
  const podleRedizo = new Map<string, School[]>();
  for (const n of nabidky) {
    const redizo = n.id.split('_')[0];
    if (!podleRedizo.has(redizo)) podleRedizo.set(redizo, []);
    podleRedizo.get(redizo)!.push(n);
  }
  return podleRedizo;
}

async function sestavKatalogIndex(): Promise<KatalogIndex> {
  const schoolsDataPath = path.join(process.cwd(), 'public', 'schools_data.json');
  const [rawSchoolsData, current, analysis, results2026] = await Promise.all([
    fs.readFile(schoolsDataPath, 'utf-8').then(text => JSON.parse(text) as SchoolsData),
    getSchools2026Data(),
    getSchoolAnalysis(),
    getResultsForYear(2026),
  ]);

  const legacyIndex = uniqueSchoolIndex(rawSchoolsData['2025'] || [], s => s.id);
  // Katalog 2026 stojí na vlastních záznamech CERMAT, nikoli na shodě s historií.
  // Staré položky ponecháváme dostupné pro uložené odkazy, ne v běžném hledání.
  const rawSchools: School[] = current.map(row => ({
    ...row,
    nazev_display: [row.nazev, row.ulice].filter(Boolean).join(' · '),
    catalog_year: 2026,
    adresa: [row.ulice, row.obec].filter(Boolean).join(', '),
    // Adresa ze zdroje 2026; nepotvrzuje místo výuky pro novou sezónu.
  }));

  const canonicalSchools = Object.values(analysis);
  const canonicalById = new Map(canonicalSchools.map(s => [s.id, s]));
  const canonicalNames = new Map<string, string>();
  for (const school of canonicalSchools) {
    const redizo = school.id.split('_')[0];
    if (!canonicalNames.has(redizo)) canonicalNames.set(redizo, school.nazev);
  }

  // Název školy pro adresu bere stejný zdroj jako data.ts, tedy school_analysis.json;
  // jinak by vyhledávání složilo adresu, kterou aplikace nerozpozná.
  const nabidkyPodleRedizo = adresySkolPodleRedizo(rawSchools);
  const proModul = (s: School) => ({
    id: s.id, obor: s.obor || '', delka_studia: s.delka_studia,
    zamereni: normalizeZamereni(s.zamereni) || undefined,
  });

  // Které nabídky vůbec mají stránku oboru, rozhoduje sdílený modul: pravidlo je jedno
  // a platí i pro generátor sitemapy, takže odkaz nikdy nemíří na adresu, která se přesměruje.
  const znaZakladniKlic = (zaklad: string) => canonicalById.has(zaklad);
  const seStrankou = new Map<string, Set<string>>();
  const povoleneNabidkyPodleRedizo = new Map<string, ReturnType<typeof proModul>[]>();
  for (const [redizo, nabidky] of nabidkyPodleRedizo) {
    const modulove = nabidky.map(proModul);
    const povolene = new Set(nabidkySeStrankou(modulove, znaZakladniKlic).map(n => String(n.id)));
    seStrankou.set(redizo, povolene);
    povoleneNabidkyPodleRedizo.set(redizo, modulove.filter(n => povolene.has(String(n.id))));
  }

  const adresaPro = (school: School): string => {
    const redizo = school.id.split('_')[0];
    const nazev = canonicalNames.get(redizo) ?? canonicalById.get(school.id)?.nazev ?? school.nazev;
    const prehled = adresaPrehledu(redizo, nazev);
    const povolene = seStrankou.get(redizo);
    if (!povolene?.has(school.id)) return prehled;
    const nabidky = povoleneNabidkyPodleRedizo.get(redizo) ?? [];
    const moje = nabidky.find(n => n.id === school.id);
    if (!moje) return prehled;
    return adresaNabidkyVeSkole(redizo, nazev, moje, nabidky) ?? prehled;
  };

  const krajMap = new Map<string, string>();
  rawSchools.forEach(s => { if (s.kraj_kod && s.kraj) krajMap.set(s.kraj_kod, s.kraj.trim()); });
  const kraje = Array.from(krajMap, ([kod, nazev]) => ({ kod, nazev }))
    .sort((a, b) => a.nazev.localeCompare(b.nazev, 'cs'));
  const krajPodleKodu = new Map(kraje.map(k => [k.kod, k.nazev]));

  const results = uniqueSchoolIndex(Array.from(results2026), ([id]) => id);
  const applications = uniqueSchoolIndex(current, s => s.id);
  const zrizovatele = zrizovatelPodleRedizo(rawSchoolsData);
  const finite = (v: unknown, max = Infinity) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? v : null;

  const serializeSchool = (s: School, requestedId = s.id): Record<string, unknown> => {
    const result = results.get(normalizeSchoolKey(s.id))?.[1];
    const application = applications.get(normalizeSchoolKey(s.id));
    const slug = adresaPro(s);
    return {
      admission_context: application?.admission_context ?? null,
      demand: application ? { year: 2026, round: 1, applications: finite(application.prihlasky), first_priority: finite(application.prihlasky_priority?.[0]), capacity: finite(application.kapacita) } : null,
      id: requestedId, nazev: s.nazev, nazev_display: s.nazev_display, obor: s.obor,
      zamereni: normalizeZamereni(s.zamereni), obec: s.obec, ulice: s.ulice, adresa: s.adresa,
      kraj: s.kraj, kraj_kod: s.kraj_kod, typ: s.typ, zrizovatel: s.zrizovatel ?? zrizovatele.get(s.id.split('_')[0]) ?? null, delka_studia: s.delka_studia,
      slug,
      // Odkaz míří vždy na stránku oboru: /nabidka/2026/… je od 19. 9. 2026 jen přesměrování.
      href: `/skola/${slug}`,
      catalog_year: s.catalog_year ?? 2025,
      offer_2027_status: 'unverified',
      history: result ? {
        year: 2026, round: 1, source_valid_at: result.source_valid_at ?? null,
        accepted: finite(result.prijati), capacity: finite(result.kapacita),
        // Import už převedl procentní skór na škálu 0–100. Nedělit podruhé.
        average: finite(result.cj_ma_prijati, 100),
        average_cj: finite(result.cj_prijati, 50), average_ma: finite(result.ma_prijati, 50),
      } : null,
      comparison: { status: 'unavailable', minimum: null },
    };
  };

  // Předpočítaný seznam škol seřazený stejně jako výsledek hledání;
  // filtrování za běhu pak pořadí zachovává bez opakovaného localeCompare a NFD normalizace.
  const indexedSchoolsUnsorted: IndexedSchool[] = rawSchools.map(s => {
    const { searchFields, searchText } = vytvorHledaciPole([
      s.nazev, s.nazev_display, s.obor, s.zamereni, s.obec, s.ulice, s.adresa,
    ]);
    return {
      id: s.id,
      razeni: s.nazev,
      delka_studia: s.delka_studia,
      kraj_kod: s.kraj_kod,
      searchFields,
      searchText,
      serialized: serializeSchool(s),
    };
  });
  const schoolById = uniqueSchoolIndex(indexedSchoolsUnsorted, s => s.id);
  const indexedSchools = [...indexedSchoolsUnsorted].sort(
    (a, b) => a.razeni.localeCompare(b.razeni, 'cs') || a.id.localeCompare(b.id, 'cs'),
  );

  return {
    kraje,
    krajPodleKodu,
    mesta: sestavMesta(rawSchools),
    indexedSchools,
    schoolById,
    legacyIndex,
    serializeSchool,
  };
}

function getKatalogIndex(): Promise<KatalogIndex> {
  if (!katalogPromise) {
    katalogPromise = sestavKatalogIndex().catch(error => {
      katalogPromise = null;
      throw error;
    });
  }
  return katalogPromise;
}

function getBezJpzSimulatorIndex(krajPodleKodu: Map<string, string>): Promise<BezJpzSimulatorIndex> {
  if (!bezJpzSimulatorPromise) {
    bezJpzSimulatorPromise = getSimulatorBezJpz()
      .then(simulatorBezJpz => {
        // Kraj nabídky bez JPZ podle kódu stejným slovem jako katalog („Moravskoslezský“, ne „Moravskoslezský kraj“),
        // jinak by ji filtr kraje v simulátoru minul.
        // Jen pole, která simulátor čte: katalog má přes 2 900 těchto nabídek a prázdná pole by ho zbytečně zvětšila.
        const serialize = (p: NabidkaSimulatoruBezJpz, requestedId = p.id): Record<string, unknown> => ({
          // Simulátor ukazuje `nazev_display || nazev`; stejný název se posílá jen jednou.
          id: requestedId, nazev: p.nazev_display || p.nazev, obor: p.obor, ...(p.zamereni ? { zamereni: p.zamereni } : {}),
          obec: p.obec, kraj: krajPodleKodu.get(p.kraj_kod) ?? '', zrizovatel: p.zrizovatel, delka_studia: p.delka_studia,
          slug: p.adresa_stranky, druh_oboru: p.druh_oboru, bez_jpz: p.bez_jpz,
        });
        const entries = simulatorBezJpz.map(raw => ({ raw, serialized: serialize(raw) }));
        return {
          serializedList: entries.map(e => e.serialized),
          byId: uniqueSchoolIndex(entries, e => e.raw.id),
          serialize,
        };
      })
      .catch(error => {
        bezJpzSimulatorPromise = null;
        throw error;
      });
  }
  return bezJpzSimulatorPromise;
}

function getBezJpzHledaniIndex(): Promise<IndexedBezJpzHledani[]> {
  if (!bezJpzHledaniPromise) {
    // Učební obory a ostatní nabídky bez JPZ (etapa 3c-3) do hledání textem: bez výsledků jednotné zkoušky,
    // s odkazem na stránku oboru a druhem oboru. Stejný tvar odpovědi, chybějící údaje jsou null.
    bezJpzHledaniPromise = getPolozkyHledani()
      .then(polozkyHledani => polozkyHledani
        .filter(p => Boolean(p.druh_oboru))
        .map(p => {
          const { searchFields, searchText } = vytvorHledaciPole([
            p.nazev, p.nazev_display, p.obor, p.zamereni, p.obec, p.adresa,
          ]);
          return {
            id: p.id,
            razeni: p.nazev,
            delka_studia: p.delka_studia,
            kraj_kod: p.kraj_kod,
            searchFields,
            searchText,
            serialized: {
              admission_context: null, demand: null, id: p.id, nazev: p.nazev, nazev_display: p.nazev_display ?? p.nazev,
              obor: p.obor, zamereni: p.zamereni ?? null, obec: p.obec, ulice: null, adresa: p.adresa, kraj: p.kraj, kraj_kod: p.kraj_kod,
              typ: p.typ, zrizovatel: null, delka_studia: p.delka_studia, slug: p.adresa_stranky, href: `/skola/${p.adresa_stranky}`,
              catalog_year: 2026, offer_2027_status: 'unverified', history: null, comparison: { status: 'unavailable', minimum: null },
              druh_oboru: p.druh_oboru,
            },
          };
        }),
      )
      .catch(error => {
        bezJpzHledaniPromise = null;
        throw error;
      });
  }
  return bezJpzHledaniPromise;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  // Staré minScore/maxScore záměrně nemění výběr ani pořadí výsledků.
  const rawLimit = Number(params.get('limit') ?? 50);
  const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, Math.floor(rawLimit))) : 50;
  const rawOffset = Number(params.get('offset') ?? 0);
  const offset = Number.isFinite(rawOffset) ? Math.max(0, Math.floor(rawOffset)) : 0;
  try {
    const katalog = await getKatalogIndex();
    if (params.get('krajeOnly') === '1') return NextResponse.json({ kraje: katalog.kraje }, { headers: CACHE_HEADERS });

    if (params.has('ids')) {
      const ids = readSchoolIds(params.get('ids'));
      const chybiVKatalogu = ids.some(id => {
        const key = normalizeSchoolKey(id);
        return !katalog.schoolById.has(key) && !katalog.legacyIndex.has(key);
      });
      const bezJpzIndex = chybiVKatalogu ? await getBezJpzSimulatorIndex(katalog.krajPodleKodu) : null;
      const found = ids.flatMap((id): Record<string, unknown>[] => {
        const key = normalizeSchoolKey(id);
        const indexed = katalog.schoolById.get(key);
        if (indexed) return [indexed.id === id ? indexed.serialized : { ...indexed.serialized, id }];
        const legacy = katalog.legacyIndex.get(key);
        if (legacy) return [katalog.serializeSchool(legacy, id)];
        const bez = bezJpzIndex?.byId.get(key);
        if (bez) return [bez.raw.id === id ? bez.serialized : bezJpzIndex!.serialize(bez.raw, id)];
        return [];
      });
      const znamy = (id: string) => {
        const key = normalizeSchoolKey(id);
        return katalog.schoolById.has(key) || katalog.legacyIndex.has(key) || Boolean(bezJpzIndex?.byId.has(key));
      };
      return NextResponse.json({
        schools: found,
        kraje: katalog.kraje,
        total: found.length,
        missingIds: ids.filter(id => !znamy(id)),
        catalogYear: 2026,
      }, { headers: CACHE_HEADERS });
    }

    const query = normalizeText((params.get('search') || '').trim());
    const duration = params.get('delkaStudia');
    const durationNum = duration ? Number(duration) : null;
    const region = params.get('kraj');

    const filtered = katalog.indexedSchools.filter(s => {
      if (duration && s.delka_studia !== durationNum) return false;
      if (region && s.kraj_kod !== region) return false;
      return odpovidaDotazu(s, query);
    });
    const mesta = najdiMesta(katalog.mesta, query);

    if (params.get('simulatorCatalog') === '1') {
      // Nabídky bez JPZ (#244, etapa 5): učební obory jako pojistka bez bodů, ostatní do „Bez srovnání“.
      // Údaje 1. kola jdou po celém id nabídky (pojistka platí pro zaměření, ne pro celý obor školy).
      const bezJpzSim = await getBezJpzSimulatorIndex(katalog.krajPodleKodu);
      return NextResponse.json({
        schools: [...filtered.map(s => s.serialized), ...bezJpzSim.serializedList],
        mesta,
        kraje: katalog.kraje,
        total: filtered.length + bezJpzSim.serializedList.length,
        catalogYear: 2026,
      }, { headers: CACHE_HEADERS });
    }

    const bezJpz = query
      ? (await getBezJpzHledaniIndex()).filter(p =>
          (!duration || p.delka_studia === durationNum)
          && (!region || p.kraj_kod === region)
          && odpovidaDotazu(p, query),
        )
      : [];

    if (bezJpz.length === 0) {
      return NextResponse.json({
        schools: filtered.slice(offset, offset + limit).map(x => x.serialized),
        mesta,
        kraje: katalog.kraje,
        total: filtered.length,
        catalogYear: 2026,
      }, { headers: CACHE_HEADERS });
    }

    const vse: Array<{ razeni: string; id: string; serialized: Record<string, unknown> }> = [
      ...filtered,
      ...bezJpz,
    ].sort((a, b) => a.razeni.localeCompare(b.razeni, 'cs') || a.id.localeCompare(b.id, 'cs'));

    return NextResponse.json({
      schools: vse.slice(offset, offset + limit).map(x => x.serialized),
      mesta,
      kraje: katalog.kraje,
      total: vse.length,
      catalogYear: 2026,
    }, { headers: CACHE_HEADERS });
  } catch (error) {
    console.error('Error searching schools:', error);
    return NextResponse.json({ error: 'Školy se nepodařilo načíst.' }, { status: 500 });
  }
}
