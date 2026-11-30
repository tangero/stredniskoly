'use client';

import { Suspense, useState, useMemo, useRef, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { dotazZAdresy } from '@/lib/hledani-z-adresy';
import Link from 'next/link';
import type { PolozkaHledani } from '@/types/school';
import { rozbalPolozkyHledani } from '@/lib/hledani-kompakt';
import { MESTA } from '@/lib/mesta.mjs';

interface SchoolSearchProps {
  kraje: { kod: string; nazev: string; slug: string }[];
}

// Lokální verze createSlug (musí odpovídat utils.ts)
function createSlug(name: string, obor?: string, zamereni?: string): string {
  const slugify = (text: string, maxLen?: number) => {
    let s = text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    if (maxLen && s.length > maxLen) {
      s = s.substring(0, maxLen);
      const ld = s.lastIndexOf('-');
      if (ld > maxLen * 0.6) s = s.substring(0, ld);
    }
    return s;
  };

  let slug = slugify(name, 60);
  if (obor) slug = `${slug}-${slugify(obor, 40)}`;
  if (zamereni) slug = `${slug}-${slugify(zamereni, 40)}`;
  if (slug.length > 150) {
    slug = slug.substring(0, 150);
    const ld = slug.lastIndexOf('-');
    if (ld > 100) slug = slug.substring(0, ld);
  }
  return slug;
}

// Aliasy pro školy s pobočkami (PORG má více kampusů pod jedním REDIZO)
const SCHOOL_ALIASES: Array<{
  searchTerms: string[];  // Hledané výrazy
  displayName: string;    // Zobrazený název
  description: string;    // Popis
  slug: string;           // URL slug
}> = [
  {
    searchTerms: ['porg libeň', 'porg liben', 'porg praha 8', 'porg lindnerova'],
    displayName: 'PORG Libeň',
    description: 'Gymnázium 8leté • Praha 8, Lindnerova',
    slug: '600006018-porg-gymnazium-pod-krcskym-lesem-gymnazium-8lete-porg-liben-praha-8',
  },
  {
    searchTerms: ['porg ostrava', 'porg rostislavova'],
    displayName: 'PORG Ostrava',
    description: 'Gymnázium 8leté • Ostrava, Rostislavova',
    slug: '600006018-porg-gymnazium-pod-krcskym-lesem-gymnazium-8lete-porg-ostrava',
  },
  {
    searchTerms: ['porg krč', 'porg krc', 'novy porg', 'nový porg', 'porg praha 4'],
    displayName: 'Nový PORG (Praha-Krč)',
    description: 'Gymnázium 4leté a 8leté • Praha 4, Pod Krčským lesem',
    slug: '600006018-porg-gymnazium-pod-krcskym-lesem',
  },
];

// Položky hledání se nevkládají do HTML stránky (byly přes 3 MB); stáhnou se jednou ze statického souboru
// při prvním zaměření pole nebo psaní a drží se v paměti, aby se nestahovaly při každém použití pole.
let polozkyHledaniPromise: Promise<PolozkaHledani[]> | null = null;
function nactiPolozkyHledani(): Promise<PolozkaHledani[]> {
  if (!polozkyHledaniPromise) {
    polozkyHledaniPromise = fetch('/api/hledani-v1')
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(rozbalPolozkyHledani)
      .catch(() => {
        polozkyHledaniPromise = null;
        return Promise.reject(new Error('hledani'));
      });
  }
  return polozkyHledaniPromise;
}

// Parametry adresy se čtou přes useSearchParams, aby se dotaz změnil i při přechodu z hlavičky na již otevřenou
// stránku (komponenta zůstane připojená). Bez parametrů se stránka předrenderuje jako dosud.
export function SchoolSearch({ kraje }: SchoolSearchProps) {
  return (
    <Suspense fallback={<SchoolSearchPole kraje={kraje} dotaz="" />}>
      <SchoolSearchSAdresou kraje={kraje} />
    </Suspense>
  );
}

function SchoolSearchSAdresou({ kraje }: SchoolSearchProps) {
  const dotaz = dotazZAdresy(`?${useSearchParams().toString()}`);
  return <SchoolSearchPole kraje={kraje} dotaz={dotaz} />;
}

function SchoolSearchPole({ kraje, dotaz }: SchoolSearchProps & { dotaz: string }) {
  const [schools, setSchools] = useState<PolozkaHledani[]>([]);
  const [stavDat, setStavDat] = useState<'nacitani' | 'hotovo' | 'chyba'>('nacitani');
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const nactiDataHledani = () => {
    setStavDat('nacitani');
    nactiPolozkyHledani().then(
      data => {
        setSchools(data);
        setStavDat('hotovo');
      },
      () => setStavDat('chyba'),
    );
  };

  // Dotaz z hledání v hlavičce (/skoly?search=…, #571): předvyplnit a rovnou ukázat výsledky.
  useEffect(() => {
    if (dotaz) {
      // Adresa je známá až v prohlížeči; jako počáteční stav by se rozešla s HTML ze serveru.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuery(dotaz);
      setIsOpen(true);
      nactiDataHledani();
    } else {
      // Adresa už dotaz neobsahuje (např. přechod z /skoly?search=… na /skoly): pole vyčistit a výsledky zavřít.
      setQuery('');
      setIsOpen(false);
    }
  }, [dotaz]);

  // Získat unikátní obce a okresy
  const locations = useMemo(() => {
    const obceSet = new Set<string>();
    const okresySet = new Set<string>();

    schools.forEach(s => {
      if (s.obec) obceSet.add(s.obec);
      if (s.okres) okresySet.add(s.okres);
    });

    return {
      obce: Array.from(obceSet).sort((a, b) => a.localeCompare(b, 'cs')),
      okresy: Array.from(okresySet).sort((a, b) => a.localeCompare(b, 'cs'))
    };
  }, [schools]);

  // Vyhledávání
  const results = useMemo(() => {
    if (!query || query.length < 2) return { schools: [], aliases: [], mesta: [], kraje: [], obce: [], okresy: [] };

    const q = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    // Hledat aliasy (PORG pobočky atd.)
    const matchedAliases = SCHOOL_ALIASES.filter(alias =>
      alias.searchTerms.some(term => {
        const termNorm = term.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return termNorm.includes(q) || q.includes(termNorm);
      })
    );

    // Města s vlastní stránkou přehledu. Kdo napíše „Pardubice“, hledá nejčastěji
    // přehled škol ve městě; bez tohohle by dostal jen jednotlivé nabídky.
    const matchedMesta = MESTA
      .filter(m => {
        const norm = m.nazev.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        // Od začátku slova, aby „pardub“ našlo Pardubice a „brno“ nenašlo Dobronín.
        return norm.startsWith(q) || norm.split(/[\s-]+/).some(slovo => slovo.startsWith(q));
      })
      .map(m => ({ ...m, skol: new Set(schools.filter(sk => sk.obec === m.nazev).map(sk => sk.id.split('_')[0])).size }))
      .filter(m => m.skol > 0)
      .sort((a, b) => {
        const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return (norm(a.nazev) === q ? 0 : 1) - (norm(b.nazev) === q ? 0 : 1) || b.skol - a.skol;
      })
      .slice(0, 3);
    const mestaSPrehledem = new Set<string>(matchedMesta.map(m => m.nazev));

    // Hledat školy
    const matchedSchools = schools
      .filter(s => {
        const nazev = s.nazev.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const nazevDisplay = (s.nazev_display || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const obor = s.obor.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const zamereni = (s.zamereni || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const obec = s.obec.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const adresa = (s.adresa || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return nazev.includes(q) || nazevDisplay.includes(q) || obor.includes(q) || zamereni.includes(q) || obec.includes(q) || adresa.includes(q);
      })
      .slice(0, 5);

    // Hledat kraje
    const matchedKraje = kraje
      .filter(k => {
        const nazev = k.nazev.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return nazev.includes(q);
      })
      .slice(0, 3);

    // Obce bez vlastní stránky přehledu; ty s přehledem jsou výš jako města.
    const matchedObce = locations.obce
      .filter(o => {
        if (mestaSPrehledem.has(o)) return false;
        const norm = o.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return norm.includes(q);
      })
      .slice(0, 3);

    // Hledat okresy
    const matchedOkresy = locations.okresy
      .filter(o => {
        const norm = o.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return norm.includes(q);
      })
      .slice(0, 2);

    return {
      schools: matchedSchools,
      aliases: matchedAliases,
      mesta: matchedMesta,
      kraje: matchedKraje,
      obce: matchedObce,
      okresy: matchedOkresy
    };
  }, [query, schools, kraje, locations]);

  // Celkový počet výsledků
  const totalResults = results.schools.length + results.aliases.length + results.mesta.length
    + results.kraje.length + results.obce.length + results.okresy.length;

  // Zavřít dropdown při kliknutí mimo
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node) &&
          inputRef.current && !inputRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Klávesová navigace
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, totalResults - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  // Zvýraznění hledaného textu
  const highlightMatch = (text: string, query: string) => {
    if (!query) return text;
    const q = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const textNorm = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const index = textNorm.indexOf(q);
    if (index === -1) return text;

    return (
      <>
        {text.slice(0, index)}
        <mark className="bg-yellow-200 text-yellow-900">{text.slice(index, index + query.length)}</mark>
        {text.slice(index + query.length)}
      </>
    );
  };

  return (
    <search className="relative block w-full max-w-2xl mx-auto">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setSelectedIndex(0);
            // Po chybě načtení stačí psát dál, není nutné pole opouštět a zaměřit znovu.
            if (stavDat === 'chyba') nactiDataHledani();
          }}
          onFocus={() => {
            setIsOpen(true);
            if (schools.length === 0) nactiDataHledani();
          }}
          onKeyDown={handleKeyDown}
          placeholder="Hledat školu, obec, okres nebo kraj..."
          className="w-full px-4 py-3 pl-12 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-lg text-slate-900 bg-white"
        />
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        {query && (
          <button
            onClick={() => { setQuery(''); setIsOpen(false); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Dropdown s výsledky */}
      {isOpen && query.length >= 2 && totalResults > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-2 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden max-h-[400px] overflow-y-auto"
        >
          {/* Města s přehledem škol. Nahoře záměrně: „Pardubice“ nejčastěji
              znamená „co je u nás za školy“, ne jednu konkrétní nabídku. */}
          {results.mesta.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 uppercase tracking-wide">
                Města
              </div>
              {results.mesta.map((mesto, idx) => (
                <Link
                  key={mesto.slug}
                  href={`/mesto/${mesto.slug}`}
                  className={`block px-4 py-3 hover:bg-blue-50 ${selectedIndex === idx ? 'bg-blue-50' : ''}`}
                  onClick={() => setIsOpen(false)}
                >
                  <div className="font-medium text-slate-900">
                    {highlightMatch(mesto.nazev, query)} — kompletní přehled škol
                  </div>
                  <div className="text-xs text-slate-400">
                    {mesto.skol} {mesto.skol === 1 ? 'škola' : mesto.skol < 5 ? 'školy' : 'škol'} · {mesto.kraj}
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Aliasy (PORG pobočky) */}
          {results.aliases.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 uppercase tracking-wide">
                Pobočky škol
              </div>
              {results.aliases.map((alias, idx) => (
                <Link
                  key={alias.slug}
                  href={`/skola/${alias.slug}`}
                  className={`block px-4 py-3 hover:bg-blue-50 ${selectedIndex === idx + results.mesta.length ? 'bg-blue-50' : ''}`}
                  onClick={() => setIsOpen(false)}
                >
                  <div className="font-medium text-slate-900">{highlightMatch(alias.displayName, query)}</div>
                  <div className="text-sm text-slate-600">{alias.description}</div>
                </Link>
              ))}
            </div>
          )}

          {/* Školy */}
          {results.schools.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 uppercase tracking-wide">
                Školy
              </div>
              {results.schools.map((school, idx) => {
                const displayNazev = school.nazev_display || school.nazev;
                // Adresa z kanonického názvu (school_analysis.json), stejně jako ji skládá
                // getSchoolPageType; zobrazovaný název se od něj může lišit číslem popisným.
                const slug = school.adresa_stranky ?? (school.zamereni
                  ? `${school.id.split('_')[0]}-${createSlug(school.nazev, school.obor, school.zamereni)}`
                  : `${school.id.split('_')[0]}-${createSlug(school.nazev, school.obor)}`);
                const adjustedIdx = idx + results.mesta.length + results.aliases.length;
                return (
                  <Link
                    key={school.id}
                    href={`/skola/${slug}`}
                    className={`block px-4 py-3 hover:bg-blue-50 ${selectedIndex === adjustedIdx ? 'bg-blue-50' : ''}`}
                    onClick={() => setIsOpen(false)}
                  >
                    <div className="font-medium text-slate-900">{highlightMatch(school.nazev_display || school.nazev, query)}</div>
                    <div className="text-sm text-slate-600">
                      {highlightMatch(school.zamereni ? `${school.obor} - ${school.zamereni}` : school.obor, query)}
                      {school.typ?.startsWith('GY') && school.delka_studia && (
                        <span className="text-slate-400"> ({school.delka_studia}leté)</span>
                      )}
                      {school.druh_oboru && <span className="text-slate-400"> · {school.druh_oboru}</span>}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {school.adresa ? highlightMatch(school.adresa, query) : <>{school.obec} • {school.kraj}</>}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Kraje */}
          {results.kraje.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 uppercase tracking-wide">
                Kraje
              </div>
              {results.kraje.map((kraj) => (
                <Link
                  key={kraj.kod}
                  href={`/regiony/${kraj.slug}`}
                  className="block px-4 py-3 hover:bg-blue-50"
                  onClick={() => setIsOpen(false)}
                >
                  <div className="font-medium text-slate-900">{highlightMatch(kraj.nazev, query)} kraj</div>
                  <div className="text-xs text-slate-400">Zobrazit všechny školy v kraji</div>
                </Link>
              ))}
            </div>
          )}

          {/* Obce */}
          {results.obce.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 uppercase tracking-wide">
                Obce
              </div>
              {results.obce.map((obec) => {
                // Najít kraj pro tuto obec
                const schoolInObec = schools.find(s => s.obec === obec);
                const krajSlug = schoolInObec ? kraje.find(k => k.kod === schoolInObec.kraj_kod)?.slug : '';
                return (
                  <Link
                    key={obec}
                    href={`/regiony/${krajSlug}?obec=${encodeURIComponent(obec)}`}
                    className="block px-4 py-3 hover:bg-blue-50"
                    onClick={() => setIsOpen(false)}
                  >
                    <div className="font-medium text-slate-900">{highlightMatch(obec, query)}</div>
                    <div className="text-xs text-slate-400">
                      {schools.filter(s => s.obec === obec).length} škol
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Okresy */}
          {results.okresy.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 uppercase tracking-wide">
                Okresy
              </div>
              {results.okresy.map((okres) => {
                const schoolInOkres = schools.find(s => s.okres === okres);
                const krajSlug = schoolInOkres ? kraje.find(k => k.kod === schoolInOkres.kraj_kod)?.slug : '';
                return (
                  <Link
                    key={okres}
                    href={`/regiony/${krajSlug}?okres=${encodeURIComponent(okres)}`}
                    className="block px-4 py-3 hover:bg-blue-50"
                    onClick={() => setIsOpen(false)}
                  >
                    <div className="font-medium text-slate-900">{highlightMatch(okres, query)}</div>
                    <div className="text-xs text-slate-400">
                      {schools.filter(s => s.okres === okres).length} škol v okrese
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Žádné výsledky */}
      {isOpen && query.length >= 2 && totalResults === 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white rounded-lg shadow-xl border border-slate-200 p-6 text-center">
          {stavDat === 'nacitani' ? (
            <div className="text-slate-500 text-lg">Načítám data hledání…</div>
          ) : stavDat === 'chyba' ? (
            <>
              <div className="text-slate-500 text-lg mb-2">Hledání je teď nedostupné</div>
              <div className="text-sm text-slate-500">Data se nepodařilo načíst. Zkontrolujte připojení a pište dál nebo klikněte do pole znovu.</div>
            </>
          ) : (
            <>
              <div className="text-slate-400 text-lg mb-2">Nic nenalezeno</div>
              <div className="text-sm text-slate-500">Zkuste jiný výraz nebo zkontrolujte pravopis</div>
            </>
          )}
        </div>
      )}
    </search>
  );
}
