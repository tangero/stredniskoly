---
name: rizeni-brana
description: Jak brána sloučení posuzuje PR v tangero/stredniskoly (režimy R, L, E, K, H2, souhlas, stop, lhůty), šablona popisu PR a jak PR sloučit skriptem. Použij před otevřením PR, při čtení výsledku kontroly „Brána sloučení“ a před sloučením.
---

# Brána sloučení

Pravidla: `docs/navrh-rizeni-vyvoje-2027.md`, oddíly 4 až 9. Cesty a limity: `.github/rezimy.yml` v `main`.
Kód: `scripts/brana/`. Brána běží z `main` při každé změně PR, štítků, propojených issues a komentářů
a každou hodinu. Výsledek zapíše jako kontrolu „Brána sloučení“ na aktuální commit PR.

## Co brána pustí

| režim | kdy | podmínka |
|---|---|---|
| R | štítek `rutina` na PR nebo issue, do 150 řádků mimo testy, jedna oblast, bez cest K a H2 | hned |
| R | issue se štítkem `rutina` od `github-actions[bot]` (výpadek, regrese) bez dokladu `Zdroj:` (RA49); přes limit rutiny L | hned |
| E | propojené issue se štítkem `projekt` a dokladem `Zdroj:`, nebo úkol s vlastním dokladem, který je sub-issue schváleného projektu (otevřený rodič `projekt` se `schvaleno` nebo dokladem, bez `navrh`, `zamitnuto` a štítků hlášení); také veřejné hlášení, které je sub-issue schváleného projektu (RA39); `stop` na rodiči blokuje i úkol | hned |
| L | ostatní interní zadání s dokladem `Zdroj:` | 48 h od prvního vyhodnocení stavu bez `stop` |
| souhlas | propojené issue se `schvaleno` od Patricka, rozsah od schválení beze změny | hned |
| R / L | hlášení přihlášené školy z portálu (`portal-skoly`, řádek `**Kanál:**` od webu), PR mění jen cesty `hlaseni_skol` v `rezimy.yml` (soubory oprav údajů škol, testy); v limitu rutiny R, jinak L (RA52) | hned / 48 h |
| L | veřejné hlášení se štítkem `zjevna-chyba` od vlastníka, asistenta nebo automatiky (RA55, #564): PR v limitu rutiny bez cest K a H2, s oddílem `## Test chyby` a změněným souborem v `tests/`; jinak K. Nikdy R | 48 h |
| K | cesty z `k` v `rezimy.yml` (migrace, e-maily, portál, nasazení, workflow, závislosti, registr sad, slovník ukazatelů), PR bez zadání, hlášení mimo schválený projekt | `schvaleno` na PR nebo na issue |
| H2 | brána, `rezimy.yml`, `labeler.yml`, `CLAUDE.md`, workflow se změnou oprávnění nebo secrets | `schvaleno` přímo na PR, platí pro jeden commit |

**Autoři (repozitář je veřejný):** doklad `Zdroj:` platí jen v issue od vlastníka nebo asistenta zadání
(`vlastnik`, `asistent` v `rezimy.yml`), protokol z preview (dobrovolný) jen od nich nebo `github-actions[bot]`
a PR jiného autora (fork, Dependabot) projde jen se `schvaleno` na PR.

**Automatické obnovy dat** (RA46): PR bez zadání od účtu vlastníka, ne z forku, z větve v `datove_obnovy`
(`rezimy.yml`), který mění jen cesty povolené pro tu větev, projde v režimu R bez souhlasu a bez review. Platí i pro
předání z datové linky (větev `data/*` od App `prijimacky-ai`): potvrzení kódem je souhlas vlastníka (RA49).

Vždy: `stop` blokuje, při zamrznutí projde jen `incident` v rozsahu rutiny. Protokol z preview se nevyžaduje
(RA45, nahrazuje RA42); blokuje jen protokol k aktuálnímu commitu, který hlásí „nesplněno“. Vlastník místo
protokolu dostane po nasazení do Telegramu oddíl „Pro vlastníka“ z popisu PR s adresami na webu.

**Review** (oddíl 9d): u změn webu brána navíc chce pro aktuální hlavu komentář
`## Review` od účtu `asistent`, nebo automatické review workflow Review (Kimi K3, App `prijimacky-ai` se značkou
`<!-- review:kimi -->`, #455), s řádky `Verdikt: Bez P1 a P2` a `Commit: <sha7>`; neplatí s `schvaleno`
na PR. Automatické review vzniká samo po každém pushi; ruční spuštění: workflow Review s číslem PR. Review od účtu vlastníka (tedy i tvoje) se nepočítá. Lhůta L běží od review. Nálezy P1 a P2 opraví
workflow „Oprava z review“ na komentář `@claude` (nejvýš 5 kol, pak štítek `potrebuje-cloveka`);
do PR se štítkem `potrebuje-cloveka` další `@claude` nepiš, rozhodne člověk.
Automatické review blokuje jen P1 a doložené P2 na řádcích změněných v PR (u opakovaného review od posledního
review); ostatní nálezy jsou „Doporučení (neblokuje)“ a PR nedrží (RA53, #551). Na PR se `schvaleno` se kolo oprav
nespustí: po přidání `schvaleno` na větev nepushuj, souhlas platí jen pro hlavu, ke které byl přidán. Co se najde
potom, jde do dalšího PR nebo do další dávky (platí pro všechny PR, #560).

**Kontroly pravidel a „podruhé = kontrola“** (#559, `docs/kontroly-pravidel.md`): slova ze slovníku pojmů, osobní
údaje, ukazatele a nová síťová volání hlídají skripty v `scripts/pravidla/` přes `npm test` a `npm run kontroly`;
jejich nález oprav podle návodu ve výpisu, ne úpravou základu. Když se tentýž druh nálezu z review objeví ve druhém
PR, vznikne z něj kontrola v `scripts/pravidla/`, ne další věta v pravidlech. Kandidáty hledá
`scripts/review/opakovane-nalezy.mjs` (skill `trideni-issues`, bod 14) a zapisují se do `## Etapy` issue #559.

**Týdenní dávka H2 (RA54, #560).** Změny cest H2 z interních zadání nejdou po jednom, ale do jedné větve
`rizeni/davka-RRRR-TT` (rok a týden ISO) a jednoho PR týdně:
- Každé zadání má dál své issue. Popis PR dávky má `Closes #N` pro každé hotové zadání a pro každé jednu větu
  v `## Pro vlastníka`. Brána bere nejpřísnější režim ze všech propojených issues (test se třemi `Closes`).
- Část zadání mimo H2 (web, data, testy) jde samostatným PR; do dávky jde jen část, která mění H2.
- Dávka je draft, dokud nemá zelené testy a review „Bez P1 a P2“ k hlavě. O souhlas (`schvaleno`) se žádá jednou
  týdně ve čtvrtek. Po souhlasu se do dávky nepushuje; co přijde později, jde do dávky dalšího týdne.
- Výjimky (vlastní PR mimo dávku): štítek `incident`; oprava, bez které nefunguje brána, sloučení nebo review;
  zadání, u kterého vlastník napíše „mimo dávku“.
- Denní zpráva „Čeká na tebe“ ukáže PR v „Ke schválení“ jen tehdy, když brána chybí jedině souhlas; ostatní PR
  s chybějícím souhlasem jsou v „Rozpracované (souhlas zatím ne)“ bez tlačítka.

**Lhůta L** se založí znovu při novém commitu, změně oddílu „Rozsah“ propojeného issue a novém nebo
upraveném protokolu. Push na konci lhůty ji tedy restartuje; nepushuj kosmetické změny do čekajícího PR.

**Propojení s issue** se čte z těla PR: `Closes #N` nebo `Souvisí s #N`.

**Etapy:** když issue nebo vlastník projektu určí dodávku po etapách, má každá etapa vlastní větev
`zadani/<N>-etapa-<M>-<kratky-popis>` a PR se „Souvisí s #N“; `Closes #N` nese jen PR poslední etapy. Titulek PR
podle issue (například „Fáze 2 / etapa M: …“). Drobný úkol projektu (RA48) je položka zaškrtávacího seznamu
v oddílu `## Etapy` issue projektu; seznam stojí mimo `## Rozsah`, takže jeho úprava schválení projektu neruší,
a schválený projekt PR úkolu pustí jako etapu bez lhůty. Sub-issue projektu se zakládá přes
`POST /repos/tangero/stredniskoly/issues/<projekt>/sub_issues`.

**Pro vlastníka:** věty z pohledu návštěvníka bez technických slov (například „Místo krátkého divného jména
Gymnazium uvidíš celý oficiální název školy“) a adresy na webu. Po nasazení je workflow Ověření v produkci pošle
vlastníkovi do Telegramu.

## Jak číst výsledek

```bash
sha=$(gh api repos/tangero/stredniskoly/pulls/<PR> --jq .head.sha)
gh api "repos/tangero/stredniskoly/commits/$sha/check-runs?check_name=Br%C3%A1na%20slou%C4%8Den%C3%AD" \
  --jq '.check_runs[0] | "\(.conclusion): \(.output.title)\n\(.output.summary)"'
```

Nanečisto, bez zápisu: `node scripts/brana/sloucit.mjs <PR> --jen-vyhodnotit`.

Když brána neprošla kvůli chybějícímu souhlasu, nežádej o něj v komentáři opakovaně: věc je ve frontě
Patricka (štítek `navrh` na issue) a zmíní ji týdenní přehled.

## Sloučení

Jen `node scripts/brana/sloucit.mjs <PR>` a jen když je v `rezimy.yml` na `main` `slucovani_ai: true`.
Skript vyhodnotí PR, komentářem si vyžádá nové vyhodnocení na serveru, počká na odpověď na tuto žádost,
znovu ověří `stop` a commit a sloučí s pevným `sha`. Selhání skriptu nepřebíjej jiným způsobem sloučení.

Totéž dělá automaticky workflow **Sloučení** (`.github/workflows/slouceni.yml`, RA40): po každém doběhnutí
brány sloučí všechny otevřené PR, jejichž poslední kontrola prošla. Ruční spuštění skriptu je potřeba jen
tehdy, když nechceš čekat na další běh brány.

## Změny pravidel AI

PR, který mění `CLAUDE.md`, `.claude/claude.md`, skilly nebo zadání rutiny, uvede v popisu výsledek kontrolních situací
(#468): spusť workflow Kontrolní situace s větví PR (`vetev`, `pr`) a vlož souhrn porovnání s `main`. Zkrácení pravidel
se přijme jen tehdy, když skóre nezhorší. Nové pravidlo nebo výjimka přidá i novou situaci do
`tests/pravidla/kontrolni-situace.json` a změní-li se pravidlo záměrně, změní se ve stejném PR očekávaná odpověď.
Model situace jen hodnotí (`scripts/pravidla/vyhodnot.mjs`), neshody je potřeba přečíst, ne jen sečíst.

## Šablona popisu PR

```
Closes #N

## Co se změnilo
- …

## Pro vlastníka
Místo krátkého divného jména „Gymnazium“ uvidíš u školy celý oficiální název, například
„Gymnázium, Praha 2, Litoměřická“.
Adresa: /mesto/praha
```

Oddíl **Pro vlastníka** je u PR se zadáním, které mění web, povinný: bez něj brána PR nepustí. Po nasazení jde
vlastníkovi do Telegramu. Piš ho z pohledu návštěvníka webu: co na stránce uvidí jinak, jednou až třemi větami,
bez názvů souborů, funkcí a technických slov. Na zvláštní řádek dej adresu (nebo adresy) na webu, kde změnu uvidí.

PR, který opravuje zjevnou chybu (`zjevna-chyba`, RA55), má oddíl `## Test chyby`: název testu, který chybu
zopakuje, a výpis jeho selhání na `main`. S opravou test projde.

PR, který opravuje hlášení `bug-report`, má navíc oddíl `## Pro oznamovatele`: jedna až dvě věty s vykáním pro
člověka, který chybu nahlásil, bez adres. Po nasazení je dostane e-mailem (`docs/oznameni-opravy-oznamovateli.md`).

```
## Jak ověřit na náhledu (nepovinné)
1. Otevři <adresa náhledu>/skola/<slug> …
2. Očekávaný výsledek: …

## Kontroly
- [x] ESLint nad změněnými soubory
- [x] npx tsc --noEmit
- [x] npm test, npm run test:js, npm run test:mesto
- [x] npm run build

## Mimo rozsah / poznámky
- …
```
