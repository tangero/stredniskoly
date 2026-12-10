'use client';

import Link from 'next/link';
import { useState } from 'react';

type AktivniSekce = 'trenazer' | 'materialy';

/**
 * Odlehčená jednořádková hlavička sdílená pilotními sekcemi přípravy
 * (`/prototyp/trenazer` a `/prototyp/priprava-cermat`).
 */
export function TrenazerHeader({ sekce = 'trenazer' }: { sekce?: AktivniSekce }) {
  const [otevreneMenu, setOtevreneMenu] = useState(false);

  const nazevSekce = sekce === 'materialy' ? 'Pasti a taháky' : 'Trenažér matematiky';
  const odkazy =
    sekce === 'materialy'
      ? ([
          { href: '/trenazer-matematiky', label: 'Trenažér matematiky' },
          { href: '/simulator', label: 'Simulátor' },
          { href: '/skoly', label: 'Přehled škol' },
        ] as const)
      : ([
          { href: '/prototyp/priprava-cermat', label: 'Pasti a taháky' },
          { href: '/simulator', label: 'Simulátor' },
          { href: '/skoly', label: 'Přehled škol' },
        ] as const);

  return (
    <header className="cermat-no-print sticky top-0 z-40 border-b border-slate-200/80 bg-[#f5f8fc]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="trenazer-prechod group inline-flex items-center gap-2.5 text-[#0f1b2d] hover:text-[#0062cc] min-w-0"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0062cc] text-white"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 13l4 6 5-14h7" />
              </svg>
            </span>
            <span className="truncate text-lg font-bold tracking-tight">
              Přijímačky na školu
            </span>
          </Link>
          <span aria-hidden="true" className="hidden sm:inline text-slate-300 text-lg font-normal">
            /
          </span>
          <span className="hidden sm:inline text-sm font-semibold text-slate-600">
            {nazevSekce}
          </span>
        </div>

        <nav aria-label="Navigace přípravy" className="hidden sm:flex items-center gap-6">
          {odkazy.map((odkaz) => (
            <Link
              key={odkaz.href}
              href={odkaz.href}
              className="trenazer-prechod text-sm font-medium text-slate-600 hover:text-[#0f1b2d]"
            >
              {odkaz.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          aria-expanded={otevreneMenu}
          aria-label="Otevřít nabídku"
          onClick={() => setOtevreneMenu((o) => !o)}
          className="trenazer-prechod sm:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-white/80 cursor-pointer"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {otevreneMenu ? (
              <>
                <path d="M6 6l12 12" />
                <path d="M18 6l-12 12" />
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

      {otevreneMenu && (
        <nav
          aria-label="Mobilní navigace přípravy"
          className="sm:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1"
        >
          {odkazy.map((odkaz) => (
            <Link
              key={odkaz.href}
              href={odkaz.href}
              onClick={() => setOtevreneMenu(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0f1b2d]"
            >
              {odkaz.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
