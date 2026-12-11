'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { krajNames } from '@/types/school';
import { vsechnyKraje } from '@/lib/kraje.mjs';

interface SearchResult {
  href?: string;
  id: string;
  nazev: string;
  nazev_display?: string;
  obor: string;
  obec: string;
  ulice?: string;
  adresa?: string;
  kraj: string;
  slug: string;
  delka_studia?: number;
  /** Druh oboru bez jednotné zkoušky („učební obor“…), issue #244, etapa 3c-3. */
  druh_oboru?: string;
}

interface Kraj {
  kod: string;
  nazev: string;
}

/** Město s vlastní stránkou přehledu škol; vrací /api/schools/search. */
interface NalezeneMesto {
  nazev: string;
  slug: string;
  kraj: string;
  skol: number;
  nabidek: number;
}

const SEARCH_MIN_LENGTH = 3;
const SEARCH_DEBOUNCE_MS = 450;
const SEARCH_CACHE_TTL_MS = 5 * 60 * 1000;
const SEARCH_CACHE_MAX_ITEMS = 100;
const KRAJE: Kraj[] = vsechnyKraje();

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Hledání škol, oborů, měst a krajů v hlavičce webu. Logika (debounce, mezipaměť, pořadí
 * výsledků) je převzatá beze změny z dřívějšího modrého pruhu pod hlavičkou (#629).
 *
 * `lista`: kompaktní pole v řádku hlavičky, výsledky se otevřou širší pod ním.
 * `panel`: pole přes celou šířku pod hlavičkou na mobilu.
 */
export function HledaniVHlavicce({
  varianta = 'lista',
  autoFocus = false,
  onVyber,
}: {
  varianta?: 'lista' | 'panel';
  autoFocus?: boolean;
  /** Zavolá se po přechodu na výsledek, aby se dalo zavřít mobilní pole. */
  onVyber?: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchMesta, setSearchMesta] = useState<NalezeneMesto[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchDropdownRef = useRef<HTMLDivElement>(null);
  const searchCacheRef = useRef<Map<string, { expiresAt: number; results: SearchResult[]; mesta: NalezeneMesto[] }>>(new Map());
  const router = useRouter();

  // Vyhledávání s debounce
  useEffect(() => {
    const query = searchQuery.trim();
    if (!query || query.length < SEARCH_MIN_LENGTH) return;

    const cacheKey = normalizeText(query);
    const cached = searchCacheRef.current.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      setSearchResults(cached.results);
      setSearchMesta(cached.mesta);
      setIsSearchOpen(cached.results.length > 0 || cached.mesta.length > 0);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      fetch(`/api/schools/search?search=${encodeURIComponent(query)}&limit=10`, { signal: controller.signal })
        .then(res => res.json())
        .then(data => {
          if (!Array.isArray(data.schools)) return;
          const results = data.schools as SearchResult[];
          const mesta = Array.isArray(data.mesta) ? (data.mesta as NalezeneMesto[]) : [];
          if (searchCacheRef.current.size >= SEARCH_CACHE_MAX_ITEMS) {
            const oldestKey = searchCacheRef.current.keys().next().value;
            if (oldestKey) searchCacheRef.current.delete(oldestKey);
          }
          searchCacheRef.current.set(cacheKey, {
            expiresAt: Date.now() + SEARCH_CACHE_TTL_MS,
            results,
            mesta,
          });
          setSearchResults(results);
          setSearchMesta(mesta);
          setIsSearchOpen(results.length > 0 || mesta.length > 0);
        })
        .catch(err => {
          if (err instanceof Error && err.name === 'AbortError') return;
          console.error('Chyba při vyhledávání:', err);
        })
        .finally(() => setIsLoading(false));
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      controller.abort();
      clearTimeout(timeoutId);
    };
  }, [searchQuery]);

  // Zavřít dropdown při kliknutí mimo
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchDropdownRef.current &&
        !searchDropdownRef.current.contains(event.target as Node) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtrovat kraje podle hledání
  const matchedKraje = useMemo(() => {
    if (!searchQuery || searchQuery.length < SEARCH_MIN_LENGTH) return [];
    const q = normalizeText(searchQuery);
    return KRAJE
      .filter(k => {
        const nazev = normalizeText(k.nazev);
        return nazev.includes(q);
      })
      .slice(0, 3);
  }, [searchQuery]);

  // Zvýraznění hledaného textu
  const highlightMatch = (text: string, query: string) => {
    if (!query) return text;
    const q = normalizeText(query);
    const textNorm = normalizeText(text);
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

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push(`/skoly?search=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
      setSearchResults([]);
      setIsLoading(false);
      setSearchQuery('');
      onVyber?.();
    }
  };

  const handleSearchQueryChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim().length < SEARCH_MIN_LENGTH) {
      setSearchResults([]);
      setIsSearchOpen(false);
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      handleSearch();
    } else if (e.key === 'Escape') {
      setIsSearchOpen(false);
    }
  };

  const sirkaVysledku =
    varianta === 'lista' ? 'right-0 w-[min(34rem,calc(100vw-2rem))]' : 'left-0 right-0';
  // Panel začíná pod hlavičkou (asi 127 px od horního okraje), proto odečítá víc než pole v řádku.
  const maxVyska =
    varianta === 'lista'
      ? 'max-h-[min(400px,calc(100dvh-6rem))]'
      : 'max-h-[min(400px,calc(100dvh-9rem))]';

  return (
    <search className="relative block w-full">
      <div className="relative">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          ref={searchInputRef}
          type="text"
          enterKeyHint="search"
          value={searchQuery}
          autoFocus={autoFocus}
          aria-label="Hledat školu, obor, město nebo kraj"
          onChange={(e) => handleSearchQueryChange(e.target.value)}
          onFocus={() => searchQuery.trim().length >= SEARCH_MIN_LENGTH && setIsSearchOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Hledej školu, obor, město…"
          className="hs-search w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-16 text-[16px] text-[#28313b] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0074e4] focus:ring-2 focus:ring-[#0074e4]/20 md:text-sm"
        />
        {isLoading ? (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">Hledám…</span>
        ) : (
          searchQuery.trim() && (
            // Bez tlačítka by se dotaz kratší než tři znaky (bez nabídky) dal odeslat jen Enterem.
            <button
              type="button"
              onClick={handleSearch}
              aria-label="Hledat"
              className="absolute right-1.5 top-1/2 inline-flex h-7 -translate-y-1/2 items-center rounded-md bg-[#0074e4] px-2.5 text-xs font-semibold text-white hover:bg-[#005fbd]"
            >
              Hledat
            </button>
          )
        )}
      </div>

          {/* Dropdown s výsledky */}
          {isSearchOpen && searchQuery.trim().length >= SEARCH_MIN_LENGTH && (searchResults.length > 0 || searchMesta.length > 0 || matchedKraje.length > 0) && (
            <div
              ref={searchDropdownRef}
              className={`absolute z-50 mt-2 ${sirkaVysledku} bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden ${maxVyska} overflow-y-auto`}
            >
              {/* Města s přehledem škol. Nahoře záměrně: „Pardubice“ nejčastěji
                  znamená „co je u nás za školy“, ne jednu konkrétní nabídku. */}
              {searchMesta.length > 0 && (
                <div>
                  <div className="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 uppercase tracking-wide">
                    Města
                  </div>
                  {searchMesta.map((mesto) => (
                    <Link
                      key={mesto.slug}
                      href={`/mesto/${mesto.slug}`}
                      className="block px-4 py-3 hover:bg-blue-50 no-underline"
                      onClick={() => {
                        setIsSearchOpen(false);
                        setSearchQuery('');
                        onVyber?.();
                      }}
                    >
                      <div className="font-medium text-slate-900">
                        {highlightMatch(mesto.nazev, searchQuery)} — kompletní přehled škol
                      </div>
                      <div className="text-xs text-slate-400">
                        {mesto.skol} {mesto.skol === 1 ? 'škola' : mesto.skol < 5 ? 'školy' : 'škol'} · {mesto.kraj}
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* Kraje */}
              {matchedKraje.length > 0 && (
                <div>
                  <div className="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 uppercase tracking-wide">
                    Kraje
                  </div>
                  {matchedKraje.map((kraj) => (
                    <Link
                      key={kraj.kod}
                      href={`/regiony/${normalizeText(krajNames[kraj.kod] || kraj.nazev).replace(/\s+/g, '-')}`}
                      className="block px-4 py-3 hover:bg-blue-50 no-underline"
                      onClick={() => {
                        setIsSearchOpen(false);
                        setSearchQuery('');
                        onVyber?.();
                      }}
                    >
                      <div className="font-medium text-slate-900">{highlightMatch(kraj.nazev === 'Hlavní město Praha' || kraj.nazev === 'Vysočina' ? kraj.nazev : `${kraj.nazev} kraj`, searchQuery)}</div>
                      <div className="text-xs text-slate-400">Zobrazit všechny školy v kraji</div>
                    </Link>
                  ))}
                </div>
              )}

              {/* Školy */}
              {searchResults.length > 0 && (
                <div>
                  <div className="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 uppercase tracking-wide">
                    Školy a obory
                  </div>
                  {searchResults.map((school) => {
                    // Pokud existuje rozšířený název (např. „Gymnázium, Praha 9, Špitálská 700"),
                    // zobrazíme ho místo kratšího kanonického názvu — generické názvy ("Gymnázium")
                    // by jinak byly k nerozeznání. nazev_display obvykle obsahuje ulici nebo MČ.
                    const displayName = school.nazev_display && school.nazev_display.length > school.nazev.length
                      ? school.nazev_display
                      : school.nazev;
                    const locationParts = [school.ulice, school.obec, school.kraj].filter(Boolean) as string[];
                    return (
                      <Link
                        key={school.id}
                        href={school.href ?? `/skola/${school.slug}`}
                        className="block px-4 py-3 hover:bg-blue-50 no-underline"
                        onClick={() => {
                          setIsSearchOpen(false);
                          setSearchQuery('');
                          onVyber?.();
                        }}
                      >
                        <div className="font-medium text-slate-900">
                          {highlightMatch(displayName, searchQuery)}
                          {school.obor && (
                            <>
                              <span className="text-slate-400 mx-1.5">•</span>
                              <span className="text-slate-700 font-normal">
                                {highlightMatch(school.obor, searchQuery)}
                                {school.delka_studia && (
                                  <span className="text-slate-500 text-sm ml-1">({school.delka_studia}leté)</span>
                                )}
                                {school.druh_oboru && <span className="text-slate-500 text-sm ml-1">· {school.druh_oboru}</span>}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {locationParts.map((part, i) => (
                            <span key={i}>
                              {i > 0 && ' • '}
                              {highlightMatch(part, searchQuery)}
                            </span>
                          ))}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Žádné výsledky */}
          {isSearchOpen && searchQuery.trim().length >= SEARCH_MIN_LENGTH && !isLoading && searchResults.length === 0 && searchMesta.length === 0 && matchedKraje.length === 0 && (
            <div className={`absolute z-50 mt-2 ${sirkaVysledku} bg-white rounded-lg shadow-xl border border-slate-200 p-6 text-center`}>
              <div className="text-slate-400 text-lg mb-2">Nic nenalezeno</div>
              <div className="text-sm text-slate-500">Zkuste jiný výraz nebo zkontrolujte pravopis</div>
            </div>
          )}
    </search>
  );
}
