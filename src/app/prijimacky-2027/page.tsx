import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { OdberBlok } from '@/components/novinky/OdberBlok';
import { KriteriaKonzervatori } from '@/components/KriteriaKonzervatori';
import calendar from '@/data/admissions-2027.json';
import { formatujDen } from '@/lib/veletrhy-pocty';
import veletrhy from '@/data/veletrhy-2027.json';
import { nadpisKonzervatore, textKonzervatore, terminUdalosti, veletrhyProbihaji, zobrazeniUdalosti, uvodSkupiny } from '@/lib/sezonni-upozorneni';

export const metadata: Metadata = {
  title: 'Termíny přijímaček 2027: přihlášky, JPZ a výsledky',
  description: 'Ověřené termíny přijímacího řízení pro nástup v září 2027. Střední školy, konzervatoře, první i druhé kolo a kalendář ke stažení.',
  alternates: { canonical: '/prijimacky-2027' },
};

// Stránka obsahuje OdberBlok, který závisí na dnešním datu a na přepínači odběru. Bez revalidate by se
// vykreslila jednou při sestavení a formulář by se do dalšího nasazení neobjevil ani nezmizel.
export const revalidate = 3600;

/** Blok veletrhů (#651): během sezóny nahoře jako aktuální akce, po ní pod kalendářem v minulém čase. */
function VeletrhyBlok({ probihaji }: { probihaji: boolean }) {
  return (
    <div className={`${probihaji ? 'mt-4' : 'mt-12'} rounded-xl border border-blue-200 bg-blue-50 p-5 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between`}>
      <div>
        <h2 className="font-semibold">Kde školy potkáte osobně: veletrhy středních škol</h2>
        <p className="text-sm text-slate-700 mt-1">
          {probihaji
            ? 'Na podzim se konají veletrhy středních škol, tedy akce, kde se na jednom místě představí školy z kraje najednou. Za jedno odpoledne porovnáte školy, které byste jinak objížděli po jedné.'
            : 'Podzimní veletrhy středních škol, tedy akce, kde se na jednom místě představí školy z kraje najednou, už proběhly. Přehled akcí podle krajů zůstává na stránce veletrhů.'}
        </p>
      </div>
      <Link href="/veletrhy" className="shrink-0 rounded-lg bg-blue-700 text-white px-5 py-3 font-semibold text-center no-underline hover:bg-blue-800">
        Veletrhy podle krajů
      </Link>
    </div>
  );
}

export default function Admissions2027Page() {
  // Upozornění se řídí dnešním datem a kalendářem; stránka se obnovuje každou hodinu (revalidate).
  const dnes = new Date().toISOString().slice(0, 10);
  const nadpisKon = nadpisKonzervatore(calendar, dnes);
  const textKon = textKonzervatore(calendar, dnes);
  const ssPrihlasky = calendar.groups.flatMap((g) => g.events).find((e) => e.id === 'ss-prihlasky');
  const veletrhyTed = veletrhyProbihaji(veletrhy.akce.filter((a) => a.terminPotvrzen), dnes);
  return (
    <>
      <Header />
      <main className="bg-slate-50 text-slate-800">
        {/* Stažená kopie kalendáře se sama neaktualizuje, připomínky jsou odpověď na to
            (docs/novinky-k-prijimackam-2027.md, oddíl 4). Stojí úplně nahoře, před úvodem,
            aby byla nabídka na telefonu (390 px) vidět bez posouvání (#523, E2, K5). */}
        <div className="max-w-4xl mx-auto px-4 pt-4 md:pt-6">
          <OdberBlok
            zdroj="kalendar-pripominky"
            varianta="stranka"
            nadpis="Připomínky termínů ti pošleme e-mailem"
          />
        </div>
        <section className="bg-slate-900 text-white px-4 py-12 md:py-16">
          <div className="max-w-4xl mx-auto">
            <p className="text-blue-300 text-sm font-semibold mb-3">NÁSTUP DO ŠKOLY V ZÁŘÍ 2027</p>
            <h1 className="text-3xl md:text-5xl font-bold mb-5">Kalendář přijímaček 2027</h1>
            <p className="text-slate-200 text-lg max-w-2xl">Kdy podat přihlášku, kdy se píší testy a kdy zjistíš výsledek. Termíny podle zveřejněného harmonogramu MŠMT, dny jednotné přijímací zkoušky (JPZ) podle sdělení MŠMT a stránky CERMAT.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              {calendar.groups.map(group => <a key={group.id} href={`#${group.id}`} className="border border-slate-500 rounded-lg px-4 py-2 hover:bg-slate-800">{group.title.split(' · ')[0]}</a>)}
            </div>
            <p className="text-sm text-slate-300 mt-6">Ověřeno <time dateTime={calendar.checkedAt}>{formatujDen(calendar.checkedAt)}</time> · školní rok 2026/2027 · <a href="#zdroje" className="underline underline-offset-4">oficiální zdroje</a></p>
          </div>
        </section>
        <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
          <aside className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6">
            {nadpisKon && <h2 className="font-bold mb-2">{nadpisKon}</h2>}
            {textKon && <p className="text-sm mb-2">{textKon}</p>}
            <p className="text-sm">{ssPrihlasky && <>Na ostatní střední školy je termín přihlášek {terminUdalosti(ssPrihlasky)}. </>}Kritéria a kapacity jednotlivých škol pro rok 2027 zatím postupně přibudou. Výsledky 2026 na tomto webu popisují minulý ročník.</p>
            <p className="text-sm mt-2"><a href="#kriteria-konzervatori" className="font-semibold text-blue-700 underline underline-offset-4">Kritéria přijetí jednotlivých konzervatoří</a></p>
          </aside>
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
            <div><h2 className="font-semibold">Ulož si termíny</h2><p className="text-sm text-slate-600 mt-1">Soubor obsahuje všechny tři skupiny. Po importu si ponech relevantní události; stažená kopie se sama neaktualizuje.</p></div>
            <a href="/prijimacky-2027.ics" download className="shrink-0 rounded-lg bg-blue-700 text-white px-5 py-3 font-semibold text-center hover:bg-blue-800">Stáhnout kalendář (.ics)</a>
          </div>
          {/* Během sezóny veletrhů stojí blok nahoře, termíny kalendáře přijdou až v zimě; po ní jde pod kalendář. */}
          {veletrhyTed && <VeletrhyBlok probihaji />}
          {calendar.groups.map(group => (
            <section key={group.id} id={group.id} className="pt-12 scroll-mt-24">
              <h2 className="text-2xl font-bold mb-2">{group.title}</h2>
              <p className="text-slate-600 mb-5">{uvodSkupiny(group.id, group.intro, calendar, dnes)}</p>
              <ol className="space-y-3">
                {group.events.map(event => { const zobr = zobrazeniUdalosti(event, calendar, dnes); return <li key={event.id} className={`rounded-xl border p-5 grid gap-2 md:grid-cols-[190px_1fr] ${'important' in event && event.important ? 'border-blue-200 bg-blue-50' : 'border-slate-200 bg-white'}`}>
                  <div className="font-semibold text-blue-800"><time dateTime={event.start}>{event.date}</time></div>
                  <div><h3 className="font-semibold">{zobr.title}</h3><p className="text-sm text-slate-600 mt-1">{zobr.note}</p></div>
                </li>; })}
              </ol>
              {group.id === 'konzervatore' && <KriteriaKonzervatori />}
            </section>
          ))}
          {!veletrhyTed && <VeletrhyBlok probihaji={false} />}
          <section id="zatim-nezverejneno" className="pt-10 scroll-mt-24">
            <h2 className="text-xl font-bold mb-2">Zatím nezveřejněno</h2>
            <p className="text-slate-600 mb-3">Tyhle údaje pro tento ročník oficiální zdroje ke dni ověření ještě neuvádějí. Nedoplňujeme je odhadem.</p>
            <ul className="space-y-2">
              {calendar.nezverejneno.map(item => (
                <li key={item.id} className="rounded-xl border border-dashed border-slate-300 bg-white p-4">
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{item.note}</p>
                </li>
              ))}
            </ul>
          </section>
          <section className="pt-10"><h2 className="text-xl font-bold mb-2">Třetí a další kola</h2><p className="text-slate-600">Termíny a podmínky se řídí vyhlášením konkrétní školy v DiPSy. Nemají jeden společný den pro všechny školy.</p></section>
          <section id="zdroje" className="mt-10 border-t border-slate-200 pt-8 scroll-mt-24">
            <h2 className="text-xl font-bold mb-3">Zdroje a platnost</h2>
            <ul className="space-y-2 text-blue-700 underline underline-offset-4">
              <li><a href={calendar.source}>MŠMT: harmonogram přijímacího řízení 2026/2027 (PDF, strany 1–3)</a></li>
              <li><a href={calendar.jpzSource}>MŠMT: sdělení o termínech JPZ 2027 (PDF)</a></li>
              <li><a href={calendar.cermatSource}>CERMAT: jednotná přijímací zkouška, tabulka termínů JPZ</a></li>
              <li><a href="https://www.dipsy.cz/">DiPSy: přihlášky a informace o řízení</a></li>
            </ul>
            <p className="text-sm text-slate-600 mt-4">Kalendář uvádí termíny pro uchazeče a pracovní dny školních zkoušek. Přesný čas, místo, přílohy a podmínky účasti ověř v kritériích školy a v pozvánce. Poslední kontrola zdrojů: <time dateTime={calendar.checkedAt}>{formatujDen(calendar.checkedAt)}</time>.</p>
            <div className="flex flex-wrap gap-5 mt-6 text-blue-700 font-semibold"><Link href="/skoly">Prozkoumat školy →</Link><Link href="/vysledky/2026">Historické výsledky 2026 →</Link></div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
