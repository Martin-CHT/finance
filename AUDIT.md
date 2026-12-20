# Kontrola Finance Terminal – prosinec 2026

## Rozsah a stav
- Hlavní dashboard a 13 modulů z rozcestníku, sdílené skripty, service worker,
  manifest, spouštěné JS soubory a automatizace sestavení.
- Provedena kontrola struktury a syntaktická kontrola 14 HTML stránek a 15 JS
  souborů (včetně userscriptů, skriptů BTC a nového kalkulátoru).
- Podrobnější kontrola finanční matematicky relevantních částí: Investice & Penze,
  Spoření & Cíle a Pre-FI/RE, plus společný most / dashboard / cache.
- Archivní záznamy, exporty, pomocné jednorázové skripty ze složky
  Soubory/Denní fondy nejsou součástí aktuálního dashboardu: neměněny.
- Reálné účty, API klíče, Apps Script backend, brokerská data a externí kurzy
  se nepoužívají v testech. Nejde o úplný bezpečnostní audit ani ověření dat ze serveru.

## Opraveno
| Oblast | Nález / změna |
|---|---|
| Investice & Penze | KPI „věčná renta“ používal sazbu modelového výnosu, přestože nápověda tvrdila 4 %. Nyní opravdu 4 % kapitálu ročně / 12. Ve skutečné fázi výběrů se nic automaticky nepřepisuje. |
| Investice & Penze | Přehled pro každé portfolio i celý souhrn: dnešní či odhadnutý kapitál, nastavitelná sazba, kapitál potřebný pro zadanou rentu, deficit, scénáře. Zabránění falešnému výsledku XIRR při neexistujícím znaménkovém intervalu nebo tocích jediného dne. |
| Spoření | Stejný kalkulátor jen pro vybraný cíl; aktuální zůstatek či cílová částka. Skládání seznamu jedním vykreslením, bezpečné zobrazení názvů, kontrola chybějících extra vkladů, čitelnější práce na mobilu. |
| Pre-FI/RE | Odstranění slibu bezpečného 4% čerpání, ochrana proti nulové sazbě a nulovým výdajům, sjednocení Coast FIRE grafu s výpočtem bez dalších vkladů. Automatické předvyplnění kapitálu konzervativně pouze odhadem Investice & Penze (ručně doplnit jiné skutečně použitelné, nezapočtené prostředky). Net worth zůstává oddělen. |
| Dashboard | Mobilní horizontální navigace s názvy, výška podle viewportu, klávesnicové ovládání dlaždic, aktivní stav pro asistivní technologie, oprava absolutní cesty při obnově iframe po loginu. |
| Společné UI | Viditelný focus, respektování preference omezeného pohybu, větší formulářové písmo na mobilu. |
| Komunikace iframe | Cílový origin, ověření zdroje, odstranění session objektu z postMessage. |
| Offline/PWA | Verze cache v4 zahrnuje nové soubory. Cache app shellu omezena na známé statické cesty; offline odpověď HTML pouze pro navigaci. |
| Tailwind | Cache hit už nezastaví JIT, takže dynamické třídy se mohou správně dogenerovat. Stará vlastní CSS cache se uvolní; finanční data bez změny. |
| Testy | Automatické jednotkové testy a syntaktická kontrola v CI. |

## Zbylé prioritní práce
1. Ověřit přihlášení/sync a konflikty s testovacím Google Sheetem, nikoli naslepo
   s ostrými daty. API klíče a session jsou dostupné klientskému JS; dlouhodobě je
   vhodné oddělit tajné klíče na backend a zavést systémové řešení CSP a XSS.
2. Sjednotit výpočty zůstatků ve Spoření, Investicích, Půjčkách a Pre-FI/RE
   do společných testovatelných funkcí. Pre-FI/RE má replikované výpočty; BTC
   vklady nejsou aktuální tržní hodnota a stará evidence Broker má různé formáty.
   Ručně zkontrolovat likviditu a nedvojí započtení i předvyplněného kapitálu.
3. Prověřit importy a výstupy AI v ostatních modulech včetně bezpečného
   vykreslování HTML a validace struktury před přepsáním lokálních dat.
4. Odstranit závislost produkčního layoutu na dynamickém CDN Tailwindu pomocí
   běžného CSS build procesu; připnout verze Chart.js, Lucide a SortableJS.
5. Oddělit archivní pracovní skripty a exporty od publikované PWA. GitHub Pages
   neprovádí autentizaci statických souborů.
6. existující workflow Android APK odkazuje na Gradle wrapper a app adresář,
   které v aktuálním stromu repozitáře nejsou. Bez nativního projektu nedává
   smysl předstírat úspěšný Android build; původní workflow nebylo změněno.
7. Praktické ověření všech modulů v Chrome/Edge a na Androidu, včetně navigace,
   grafů, přetažení, import/exportu, offline obnovení, tmavého/světlého režimu;
   v lokálním prostředí není dostupný spustitelný Chromium binární soubor.

## Metodika pravidla 4 %
Počáteční roční výběr = kapitál × sazba (standard 4 %),
měsíční ekvivalent = roční výběr / 12. Kapitálový cíl = 12 × měsíční renta /
sazba v desetinném tvaru. Pro 4 % jde o 25násobek roční renty. Od druhého roku
se zvyšuje původní částka o inflaci, nikoliv znovu vybírá 4 % aktuálního zůstatku.
Scénáře vybírají roční částku na začátku roku a potom aplikují nominální
výnos po poplatcích. Zátěžový scénář modeluje −30 % v prvním roce. Nejisté budoucí
výnosy, výkyvy, měnové riziko, inflace a daně mohou výsledek zásadně změnit.
Nejde o výpočet spolehlivosti ani individuální investiční doporučení.

- William P. Bengen (1994), Determining Withdrawal Rates Using Historical Data:
  https://robberger.com/research/determining-withdrawal-rates-using-historical-data/
- Morningstar, Retirement Income Planning Playbook:
  https://www.morningstar.com/business/insights/blog/retirement-income-planning-advisor-playbook
- Morningstar, What's a Safe Retirement Withdrawal Rate for 2026? (3. 12. 2025):
  https://www.morningstar.com/retirement/whats-safe-retirement-withdrawal-rate-2026

## Ruční akceptace změn
- Souhrn investic: kapitál 6 000 000 Kč, 4 % => 240 000 Kč/rok,
  20 000 Kč/měsíc; cílová renta 30 000 Kč => potřebný kapitál 9 000 000 Kč.
- Detail portfolia a spořicího cíle: přepnout zdroj kapitálu, sazbu a rentu,
  ověřit, že nastavení původního cíle/portfolia není změněno.
- Simulace: inflace 2 % => první výběr 240 000 Kč, druhý 244 800 Kč;
  záporný výnos na začátku vede k horšímu výsledku.
- Dashboard: přepnout každou záložku, změnit velikost okna, zapnout/vypnout téma,
  ověřit klávesnici a že již otevřený iframe při navigaci neztrácí stav.
