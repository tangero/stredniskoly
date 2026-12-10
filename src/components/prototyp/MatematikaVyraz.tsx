'use client';

import katex from 'katex';
import 'katex/dist/katex.min.css';

function vykresliLatex(latex: string, blok: boolean): string {
  return katex.renderToString(latex, {
    displayMode: blok,
    throwOnError: false,
    strict: 'ignore',
    output: 'htmlAndMathml',
  });
}

/** Bloková rovnice nebo výraz uprostřed karty s horizontálním posuvem pro mobil. */
export function MatematikaBlok({ latex }: { latex: string }) {
  const html = vykresliLatex(latex, true);
  return (
    <div
      className="text-center text-[#0f1b2d] overflow-x-auto overflow-y-hidden py-1"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Jednoduchý inline matematický výraz. */
export function MatematikaInline({ latex }: { latex: string }) {
  const html = vykresliLatex(latex, false);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * Vykreslí běžný český text s vloženými matematickými výrazy mezi `$...$`.
 * Prostý text se vykresluje bezpečně jako textový uzel Reactu, výrazy přes KaTeX.
 */
export function TextSMatematikou({ text }: { text: string }) {
  if (!text.includes('$')) {
    return <>{text}</>;
  }
  const casti = text.split(/(\$[^$]+\$)/g);
  return (
    <>
      {casti.map((cast, idx) => {
        if (cast.startsWith('$') && cast.endsWith('$') && cast.length > 2) {
          return <MatematikaInline key={idx} latex={cast.slice(1, -1)} />;
        }
        return <span key={idx}>{cast}</span>;
      })}
    </>
  );
}
