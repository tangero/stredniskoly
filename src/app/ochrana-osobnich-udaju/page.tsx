import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

// ============================================================================
// Zásady ochrany osobních údajů.
//
// Text vznikl podle docs/novinky-k-prijimackam-2027.md, oddíl 5 a oddíl 6
// (doby uložení po druzích záznamů). **Právní kontrolu schválil zadavatel
// 18. 9. 2026**, takže odběr na ni už nečeká.
//
// Co text musí držet a co se nesmí rozejít se skutečností:
//  - rozsah údajů odpovídá schématu v db/migrace/001-novinky.sql,
//  - doby uložení odpovídají poznámkám ke schématu,
//  - jmenovaní zpracovatelé odpovídají tomu, co web opravdu používá.
// ============================================================================

export const metadata = {
  alternates: { canonical: '/ochrana-osobnich-udaju' },
  title: 'Ochrana osobních údajů',
  description:
    'Jaké údaje web Přijímačky na školu zpracovává, proč, jak dlouho je drží a jak svá práva uplatnit.',
};

const POSLEDNI_ZMENA = '16. 12. 2026';

export default function OchranaOsobnichUdajuPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="py-12" style={{ backgroundColor: '#ffffff' }}>
          <div className="max-w-3xl mx-auto px-4 prose-slate">
            <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: '#28313b' }}>
              Ochrana osobních údajů
            </h1>
            <p className="text-sm text-slate-500 mb-8">Poslední změna: {POSLEDNI_ZMENA}</p>

            <h2 className="text-2xl font-bold mt-8 mb-3">Kdo údaje zpracovává</h2>
            <p className="text-slate-700">
              Web prijimackynaskolu.cz provozuje Patrick Zandl jako správce údajů. Napsat mu jde na{' '}
              <a href="mailto:patrick@zandl.cz" className="text-blue-700 underline">
                patrick@zandl.cz
              </a>
              . Web vzniká ve spolupráci s Hlídačem státu.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-3">Bez přihlášení nic neukládáme</h2>
            <p className="text-slate-700">
              Prohlížení webu, vyhledávání škol, simulátor ani testy na přijímačky nepotřebují
              žádné údaje o vás. Co si v simulátoru nebo v historii a sešitu chyb u testů uložíte,
              zůstává výhradně ve vašem prohlížeči. Historii a sešit chyb u testů smažete tlačítkem
              „Smazat historii“ s následným potvrzením; data simulátoru smažete v nastavení
              prohlížeče (smazání dat webu).
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-3">Odběr termínů e-mailem</h2>
            <p className="text-slate-700">
              Když se přihlásíte k odběru novinek, zpracováváme:
            </p>
            <ul className="list-disc pl-6 text-slate-700 space-y-1">
              <li>
                <strong>e-mailovou adresu</strong>, na kterou odběr posíláme,
              </li>

              <li>
                <strong>místo formuláře</strong>, ze kterého jste odběr založili, abychom viděli, co
                lidem pomáhá,
              </li>
              <li>
                <strong>doklad souhlasu</strong>: znění souhlasu, se kterým jste odběr zakládali,
                a čas potvrzení,
              </li>
              <li>
                <strong>záznam o odeslaných e-mailech</strong> a jejich doručení, aby se zpráva
                neposlala dvakrát a aby nedoručitelná adresa odběr ukončila.
              </li>
            </ul>
            <p className="text-slate-700 mt-3">
              <strong>Právní titul je váš souhlas</strong> (čl. 6 odst. 1 písm. a GDPR). Odvolat ho
              jde jedním kliknutím v každém e-mailu nebo ve správě odběru; odběr tím skončí.
            </p>
            <p className="text-slate-700 mt-3">
              Odběr zakládá dospělý: buď pro sebe, nebo pro své dítě. Uchazečům mladším 15 let
              zakládá odběr rodič, protože souhlas dítěte s takovou službou zákon od 15 let
              podmiňuje (§ 7 zákona č. 110/2019 Sb.).
            </p>
            <p className="text-slate-700 mt-3">
              <strong>Dokud odběr nepotvrdíte, nezakládáme ho.</strong> Držíme jen vaši žádost, která
              sama propadne do 72 hodin. Adresu, kterou vám zadal někdo jiný, tedy nikde nedržíme.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-3">Hlídání škol e-mailem</h2>
            <p className="text-slate-700">
              Když si necháte hlídat školu, pošleme vám jednou denně jeden souhrn, ve kterém bude
              všechno, co se u hlídaných škol ten den změnilo. V den bez změny nepošleme nic.
              Zpracováváme:
            </p>
            <ul className="list-disc pl-6 text-slate-700 space-y-1">
              <li>
                <strong>e-mailovou adresu</strong>, na kterou souhrn posíláme,
              </li>
              <li>
                <strong>seznam hlídaných škol</strong> (jejich RED IZO) a čas, kdy jste je začali
                hlídat; z toho je vidět, které školy vás zajímají,
              </li>
              <li>
                <strong>doklad souhlasu</strong> s hlídáním: znění souhlasu a čas potvrzení; je
                oddělený od souhlasu s odběrem termínů,
              </li>
              <li>
                <strong>záznam o odeslaných souhrnech</strong> a jejich doručení, aby se souhrn
                neposlal dvakrát a aby nedoručitelná adresa hlídání ukončila.
              </li>
            </ul>
            <p className="text-slate-700 mt-3">
              <strong>Právní titul je váš souhlas</strong> (čl. 6 odst. 1 písm. a GDPR). Hlídání se
              potvrzuje odkazem v e-mailu, stejně jako odběr termínů, a stejně platí, že ho zakládá
              dospělý. Seznam hlídaných škol použijeme jen pro tyto souhrny. Hlídání a odběr termínů
              jsou dva oddělené souhlasy: když zrušíte jedno, druhé zůstává.
            </p>
            <p className="text-slate-700 mt-3">
              Hlídání jde zrušit jedním kliknutím v každém souhrnu, nebo po jednotlivých školách ve
              správě odběru, kde jde také zrušit všechno najednou. Po zrušení všeho už vám od nás
              nepřijde žádný e-mail, ani potvrzení zrušení.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-3">Nahlášení akce do přehledu veletrhů</h2>
            <p className="text-slate-700">
              Když nám formulářem nahlásíte veletrh nebo přehlídku středních škol, zpracováváme:
            </p>
            <ul className="list-disc pl-6 text-slate-700 space-y-1">
              <li>
                <strong>údaje o akci</strong>, tedy název, termín, adresu konání, pořadatele a odkaz
                na stránku akce; ty po ověření zveřejníme v přehledu,
              </li>
              <li>
                <strong>vaši e-mailovou adresu</strong>, abychom se mohli zeptat, když bude něco
                nejasné. <strong>Na webu ji nezveřejňujeme</strong> a k ničemu jinému ji nepoužíváme;
                nahlášením se nepřihlašujete k odběru.
              </li>
            </ul>
            <p className="text-slate-700 mt-3">
              Nahlášení není zveřejnění: každou akci před vystavením ověříme na stránce pořadatele.
              Popis, který v formuláři napíšete, slouží nám při ověřování a na stránku se nedostane
              doslova.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-3">Jak dlouho údaje držíme</h2>
            <ul className="list-disc pl-6 text-slate-700 space-y-1">
              <li>
                <strong>žádost o potvrzení:</strong> 72 hodin,
              </li>
              <li>
                <strong>odběr:</strong> do odhlášení. Odběr není vázaný na ročník, takže běží, dokud
                se neodhlásíte; odhlásit se jde jedním kliknutím v každém e-mailu,
              </li>
              <li>
                <strong>hlídání škol:</strong> do zrušení; zrušením hlídané školy její záznam
                mizí, zrušením posledního hlídání mizí i adresa, pokud neodebíráte nic jiného,
              </li>
              <li>
                <strong>doklad souhlasu:</strong> 3 roky po skončení odběru nebo hlídání, a to už jen jako otisk
                adresy bez adresy samotné; slouží k obraně, kdyby někdo namítl, že souhlas nedal,
              </li>
              <li>
                <strong>záznam o odeslaných e-mailech:</strong> 12 měsíců, s otiskem adresy,
              </li>
              <li>
                <strong>počitadlo ochrany formuláře:</strong> 30 dnů, jen jako otisk adresy nebo IP,
              </li>
              <li>
                <strong>rozpracovaný e-mail:</strong> adresa v něm zůstává, dokud se odeslání
                nedokončí, nejdéle 24 hodin; u případu, který musí rozhodnout člověk, nejdéle 30 dnů.
              </li>
              <li>
                <strong>nahlášení akce:</strong> 12 měsíců od konce sezóny, které se akce týkala.
                Držíme je i po vyřízení, aby šlo dohledat, proč jsme akci zveřejnili nebo
                nezveřejnili, a aby se opakované nahlášení téže akce poznalo. Vaši adresu z nich
                smažeme dřív, jakmile o to požádáte.
              </li>
            </ul>
            <p className="text-slate-700 mt-3">
              Po odhlášení adresu mažeme. Zůstávají doklady a záznamy o odeslání, ve kterých je
              místo adresy jen její otisk počítaný s naším tajným klíčem.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-3">Komu se údaje dostanou</h2>
            <ul className="list-disc pl-6 text-slate-700 space-y-1">
              <li>
                <strong>Vercel</strong> — provoz webu,
              </li>
              <li>
                <strong>Neon</strong> — databáze odběru, v evropském regionu,
              </li>
              <li>
                <strong>Resend</strong> — odesílání e-mailů; jde o zpracovatele ve Spojených státech,
                takže součástí zpracování je přenos do třetí země na základě standardních smluvních
                klauzulí,
              </li>
              <li>
                <strong>Matomo</strong> na serveru Hlídače státu — měření návštěvnosti webu,
              </li>
              <li>
                <strong>Clicky</strong> — měření návštěvnosti webu vedle Matoma; jde o zpracovatele
                ve Spojených státech, takže součástí zpracování je přenos do třetí země na základě
                standardních smluvních klauzulí,
              </li>
              <li>
                <strong>Vercel Analytics</strong> — souhrnné počty zobrazení stránek a rychlost webu
                bez cookies; zpracovatelem je Vercel ve Spojených státech, přenos do třetí země na
                základě standardních smluvních klauzulí,
              </li>
              <li>
                <strong>Microsoft Clarity</strong> — jen na stránce simulátoru a na stránkách škol a oborů: kam se
                kliká, jak daleko se stránka posouvá a které její oddíly se zobrazily a rozbalily; zpracovatelem je Microsoft ve Spojených státech, přenos do třetí
                země na základě standardních smluvních klauzulí.
              </li>
            </ul>
            <p className="text-slate-700 mt-3">
              Adresy nikomu neprodáváme ani nepředáváme k marketingu. Školy k nim nemají přístup.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-3">E-maily neměříme</h2>
            <p className="text-slate-700">
              V e-mailech nejsou sledovací obrázky ani měřené odkazy: nevíme, kdo e-mail otevřel ani
              na co klikl. Odkazy v e-mailu nesou označení, že návštěva přišla z odběru, ale to se
              měří až na webu a až po vašem kliknutí.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-3">Měření návštěvnosti</h2>
            <p className="text-slate-700">
              Návštěvnost webu měříme hlavně v Matomu na serveru Hlídače státu. Vedle něj běží Clicky
              a Vercel Analytics se souhrnnými počty návštěv. Potvrzovací a odhlašovací stránky odběru
              se neměří vůbec, aby se do měření nedostala adresa ani odkaz z e-mailu.
            </p>
            <p className="text-slate-700 mt-3">
              Na stránce simulátoru a na stránkách škol a oborů navíc používáme Microsoft Clarity,
              abychom viděli, kde se lidé zaseknou a které údaje čtou: kam klikají, kde klikají
              opakovaně bez odezvy, jak daleko stránku posouvají a které její oddíly se zobrazily
              a rozbalily (měříme jen název oddílu, ne to, kdo ho četl). Clarity nenastavuje cookies
              (výslovně jí sdělujeme, že souhlas s ukládáním nemáme). V simulátoru se veškerý text
              a vyplněná pole v záznamu maskují; stránky škol a oborů obsahují jen veřejná data, jejich
              text se proto neskrývá, ale formuláře (zadání výsledků testu, odběr novinek) zůstávají
              maskované. Na jiných stránkách webu se Clarity nespouští. Zpracováváme to z oprávněného
              zájmu na tom, aby simulátor a stránky škol a oborů fungovaly srozumitelně a obsahovaly
              údaje, které rodiny opravdu čtou. Údaje o zařízení a o pohybu po stránce přitom zpracovává
              Microsoft ve Spojených státech.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-3">Vaše práva</h2>
            <p className="text-slate-700">
              Máte právo na přístup ke svým údajům, na jejich opravu a výmaz, na omezení zpracování,
              na přenositelnost a právo souhlas kdykoli odvolat. Nejrychlejší cesta je odkaz
              <em> Upravit odběr</em> nebo <em>Odhlásit se</em> v každém e-mailu; jinak napište na{' '}
              <a href="mailto:patrick@zandl.cz" className="text-blue-700 underline">
                patrick@zandl.cz
              </a>{' '}
              a odpovíme do jednoho měsíce. Když si budete myslet, že s údaji zacházíme špatně, můžete
              se obrátit na Úřad pro ochranu osobních údajů.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-3">Data o školách</h2>
            <p className="text-slate-700">
              Údaje o školách, oborech a výsledcích přijímacího řízení pocházejí z otevřených dat
              CERMATu, MŠMT a České školní inspekce. Nejsou to osobní údaje uchazečů: web pracuje
              s hromadnými počty za obory a školy, ne s jednotlivými dětmi. Přehled zdrojů je
              v dokumentaci projektu.
            </p>

            <p className="text-slate-700 mt-10">
              <Link href="/novinky" className="text-blue-700 underline">
                Zpět na odběr termínů
              </Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
