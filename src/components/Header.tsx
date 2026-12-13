'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { bezVyberu, ctiSurovyVyber, odebiratVyber, pocetZvazovanych } from '@/lib/vyber-zvazovanych';
import { HledaniVHlavicce } from './HledaniVHlavicce';

/** Hlavní menu. Ostatní nástroje jsou v bloku „Další nástroje“ na titulní stránce a v patičce (#629). */
const NAV_ODKAZY = [
  { href: '/skoly', label: 'Přehled škol' },
  { href: '/simulator', label: 'Simulátor přijímaček' },
  { href: '/testy-na-prijimacky', label: 'Testy na přijímačky' },
  { href: '/prijimacky-2027', label: 'Kalendář 2027' },
] as const;

/**
 * Název sekce vedle loga podle začátku adresy. Delší předpona vyhrává (`/veletrhy/nahlasit`
 * spadá pod veletrhy). Stránka bez záznamu název sekce nemá.
 */
const SEKCE: readonly { predpona: string; nazev: string }[] = [
  { predpona: '/skoly', nazev: 'Přehled škol' },
  { predpona: '/skola', nazev: 'Přehled škol' },
  { predpona: '/simulator', nazev: 'Simulátor přijímaček' },
  { predpona: '/testy-na-prijimacky', nazev: 'Testy na přijímačky' },
  { predpona: '/test-z-matematiky', nazev: 'Test z matematiky' },
  { predpona: '/test-z-cestiny', nazev: 'Test z češtiny' },
  { predpona: '/pasti-a-tahaky', nazev: 'Pasti a taháky' },
  { predpona: '/prijimacky-2027', nazev: 'Kalendář 2027' },
  { predpona: '/vysledky', nazev: 'Výsledky přijímaček' },
  { predpona: '/veletrhy', nazev: 'Veletrhy škol' },
  { predpona: '/dostupnost', nazev: 'Dojezdovost MHD' },
  { predpona: '/regiony', nazev: 'Regiony' },
  { predpona: '/mesto', nazev: 'Města' },
  { predpona: '/jak-vybrat-skolu', nazev: 'Jak vybrat školu' },
  { predpona: '/novinky', nazev: 'Termíny e-mailem' },
  { predpona: '/pro-skoly', nazev: 'Pro školy' },
  { predpona: '/pro-novinare', nazev: 'Pro novináře' },
  { predpona: '/o-projektu', nazev: 'O projektu' },
  { predpona: '/admin', nazev: 'Administrace' },
];

export function nazevSekce(cesta: string | null): string | null {
  if (!cesta) return null;
  const nalez = SEKCE.filter(
    (s) => cesta === s.predpona || cesta.startsWith(`${s.predpona}/`),
  ).sort((a, b) => b.predpona.length - a.predpona.length)[0];
  return nalez?.nazev ?? null;
}

function jeAktivni(cesta: string | null, href: string): boolean {
  if (!cesta) return false;
  if (href === '/skoly') return cesta === '/skoly' || cesta.startsWith('/skola/');
  if (href === '/testy-na-prijimacky') {
    return (
      cesta === '/testy-na-prijimacky' ||
      cesta === '/test-z-matematiky' ||
      cesta === '/test-z-cestiny' ||
      cesta.startsWith('/testy-na-prijimacky/')
    );
  }
  return cesta === href || cesta.startsWith(`${href}/`);
}

/**
 * Jednořádková hlavička webu podle prototypu trenažéru (#627, #629): logo, název sekce,
 * čtyři odkazy, hledání a zvažované obory. Při posunu stránky zůstává nahoře.
 */
export function Header() {
  const [otevreneMenu, setOtevreneMenu] = useState(false);
  const [otevreneHledani, setOtevreneHledani] = useState(false);
  const cesta = usePathname();
  const sekce = nazevSekce(cesta);
  const vyber = useSyncExternalStore(odebiratVyber, ctiSurovyVyber, bezVyberu);
  // Počet je null, dokud se výběr nenačte v prohlížeči; na serveru se proto vykreslí bez závorky
  // a hydratace sedí. Ukládají se obory, ne školy, takže i počet je v oborech.
  const pocet = pocetZvazovanych(vyber);
  const zvazovane = pocet ? `Zvažované obory (${pocet})` : 'Zvažované obory';

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 shrink-0 items-center gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 no-underline">
            <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect width="40" height="40" rx="6" fill="#0074e4" />
              <path d="M20 8L8 18H12V30H18V23H22V30H28V18H32L20 8Z" fill="white" />
              <rect x="17" y="12" width="6" height="4" rx="1" fill="#0074e4" />
            </svg>
            <span className="text-lg whitespace-nowrap" style={{ color: '#28313b' }}>
              Přijímačky na <strong className="font-bold">školu</strong>
            </span>
          </Link>
          {sekce && (
            <>
              <span aria-hidden="true" className="hidden text-lg text-slate-300 sm:inline lg:hidden">
                /
              </span>
              <span className="hidden max-w-[10rem] truncate text-sm font-semibold text-slate-600 sm:inline lg:hidden">{sekce}</span>
            </>
          )}
        </div>

        <nav aria-label="Hlavní navigace" className="ml-auto hidden items-center gap-5 lg:flex">
          {NAV_ODKAZY.map((odkaz) => {
            const aktivni = jeAktivni(cesta, odkaz.href);
            return (
              <Link
                key={odkaz.href}
                href={odkaz.href}
                aria-current={aktivni ? 'page' : undefined}
                className={`whitespace-nowrap text-sm font-semibold no-underline transition-colors ${
                  aktivni ? 'text-[#0074e4]' : 'text-slate-600 hover:text-[#0074e4]'
                }`}
              >
                {odkaz.label}
              </Link>
            );
          })}
        </nav>

        {/* Mezi 1024 a 1279 px by se pole vedle čtyř odkazů stlačilo; tam hledání otevírá lupa (#632). */}
        <div className="ml-auto hidden w-72 shrink md:block lg:hidden xl:ml-0 xl:block xl:shrink-0">
          <HledaniVHlavicce varianta="lista" />
        </div>

        <Link
          href="/simulator?vyber=1"
          className="hidden whitespace-nowrap rounded-lg border border-[#0074e4]/30 px-3 py-1.5 text-sm font-semibold text-[#0074e4] no-underline transition-colors hover:bg-[#0074e4]/5 lg:inline-block"
        >
          {zvazovane}
        </Link>

        <div className="ml-auto flex items-center gap-1 md:ml-0 xl:hidden">
          <button
            type="button"
            onClick={() => {
              setOtevreneHledani((o) => !o);
              setOtevreneMenu(false);
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 md:hidden lg:inline-flex"
            aria-label={otevreneHledani ? 'Zavřít hledání' : 'Hledat školu, obor, město nebo kraj'}
            aria-expanded={otevreneHledani}
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => {
              setOtevreneMenu((o) => !o);
              setOtevreneHledani(false);
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-label={otevreneMenu ? 'Zavřít menu' : 'Otevřít menu'}
            aria-expanded={otevreneMenu}
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {otevreneMenu ? (
                <>
                  <path d="M6 6l12 12" />
                  <path d="M18 6L6 18" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {otevreneHledani && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden lg:block xl:hidden">
          <div className="mx-auto max-w-3xl">
            <HledaniVHlavicce varianta="panel" autoFocus onVyber={() => setOtevreneHledani(false)} />
          </div>
        </div>
      )}

      {otevreneMenu && (
        <nav aria-label="Mobilní navigace" className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {[...NAV_ODKAZY, { href: '/simulator?vyber=1', label: zvazovane }].map((odkaz) => (
              <Link
                key={odkaz.href}
                href={odkaz.href}
                onClick={() => setOtevreneMenu(false)}
                className="rounded-lg px-3 py-2.5 text-base font-semibold text-[#0074e4] no-underline hover:bg-slate-50"
              >
                {odkaz.label}
              </Link>
            ))}
            <Link
              href="/#dalsi-nastroje"
              onClick={() => setOtevreneMenu(false)}
              className="mt-1 rounded-lg border-t border-slate-100 px-3 pt-3 pb-2 text-sm font-medium text-slate-600 no-underline hover:text-[#0074e4]"
            >
              Další nástroje: veletrhy, dojezd MHD, regiony →
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
