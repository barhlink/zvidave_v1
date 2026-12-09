# Zvídavě.cz – pokyny pro Claude Code

Zvídavě.cz jsou malé výukové hry pro 1. stupeň ZŠ. Web i hry dělá Baru (Barbora Hlinková), učitelka informatiky a matematiky a grafická designérka. Web běží na doméně zvidave.cz (soubor `CNAME`), je statický – žádný build, žádný framework.

## Větev `redesign/uklizena-s-charakterem`

Tahle větev obsahuje nový vzhled úvodní stránky („Uklizená s charakterem“) ve čtyřech jazycích. Vznikl na plátně v Claude Design a pak byl převeden do čistého HTML/CSS/JS. Než se sloučí do hlavní větve, je potřeba projít otevřené úkoly níže.

### Struktura

```
index.html         kořen webu: přesměrování na /cs/ (nebo na uložený jazyk)
robots.txt, sitemap.xml   sitemap generuje tools/sitemap.py
cs/index.html      úvodní stránka – čeština (zdrojová verze)
en/index.html      angličtina (britská)
fr/index.html      francouzština
uk/index.html      ukrajinština (načítá navíc assets/css/azbuka.css)
cs/hry/vrstvicka.html   hra Vrstvička (samostatná, jen česky – nová stránka ji nemění)
assets/css/zvidave.css  styly nové stránky; písma Baloo 2 a Nunito jsou vložená v base64 (latinka + čeština)
assets/css/azbuka.css   Nunito s azbukou; v ukrajinské verzi jsou nadpisy v Nunitu, protože Baloo 2 azbuku nemá
assets/js/zvidave.js    mobilní menu, zapamatování jazyka, lišta s nabídkou jazyka, lepivá lišta se stínem, let vlaštovky v logu, lodička v patičce, minihra „součet 10“
assets/img/             ilustrace (WebP) a textura papíru
```

Starší soubory `assets/css/main.css`, `bold.css`, `assets/js/main.js`, `bold.js` a složka `redesign/` patří předchozí verzi webu. Nová stránka je nepoužívá; smazat je až po sloučení a kontrole.

### Pravidla pro úpravy

- **Po změně `zvidave.css`, `azbuka.css` nebo `zvidave.js` zvyš ve všech čtyřech `index.html` číslo verze v odkazu** (`?v=2026-12-09` → dnešní datum). GitHub Pages posílá soubory s platností 10 minut, bez nové verze by prohlížeče mohly mít novou stránku se starým skriptem.
- **Každá změna textu nebo struktury se dělá ve všech čtyřech jazycích.** Zdrojem je čeština.
- Minihra bere texty ze slovníku `TEXTY` v `zvidave.js` podle `<html lang>`.
- Čeština: spisovně, první osoba, ženský rod („vyzkoušela“). Návštěvníky oslovovat „vy“, děti v minihře „ty“. Oslovovat učitelky i učitele, ne jen generické maskulinum.
- Texty nesmí znít jako od AI: žádná hesla a úderné jednověté pointy, žádné trojice do rytmu, žádné dramatické dvojtečky, žádné marketingové sliby. Raději jednoduše a věcně jako dobrý vzdělávací web (NPI, RVP.CZ).
- Typografie: pomlčka je vždy n-dash (–), nikdy em-dash (—). V češtině nezlomitelná mezera za jednopísmennými předložkami a spojkami (v, k, s, z, o, u, a, i) a mezi číslem a jednotkou. Ve francouzštině nezlomitelná mezera před ? ! : ;. V ukrajinštině apostrof ’.
- Hry ani web nesbírají data o dětech. Nepřidávat analytiku, sledovací pixely ani formuláře sbírající e-maily bez výslovného souhlasu Baru (newsletter byl zvažován a odložen).
- Listy (čtení po slabikách) jsou v `cs/listy/` a `en/listy/`, sestavené z repozitáře barhlink/listy. Na české úvodní stránce na ně vede karta v „Co chystám“, v ostatních jazycích mají zatím razítko „V přípravě“.
- Žádné body, žebříčky, časomíra, konfety ani blikající odměny – viz zásady v sekci O projektu.

### Vyhledávače (SEO)

- Web běží na GitHub Pages: serverová přesměrování (301) nejdou, `.htaccess` ani `_redirects` se neuplatní.
- **Kořen `/`** okamžitě přesměruje na `/cs/` přes `<meta http-equiv="refresh" content="0">` (Google ho bere jako 301) a má canonical `/cs/`. Kdo si jazyk už vybral (přepínač v hlavičce nebo lišta níže uloží volbu do `localStorage` jako `zvidave-jazyk`), toho skript v kořeni pošle rovnou na jeho verzi. Jazyk prohlížeče se k přesměrování nepoužívá – Googlebot se hlásí anglicky a dostal by jiný cíl než z HTML.
- **Lišta s nabídkou jazyka** (`zvidave.js`, styl `.nabidka-jazyka`): když jazyk prohlížeče odpovídá jiné verzi webu a návštěvník si ještě nevybral, ukáže se nad hlavičkou odkaz na jeho verzi. Nic nepřesměrovává. Zavřením se uloží aktuální jazyk.
- `x-default` v hreflang je `/cs/`.
- Každá stránka má v `<head>`: správný `lang`, vlastní přeložený title a description, canonical sama na sebe (absolutní URL, adresáře s lomítkem na konci – `/fr/`, ne `/fr/index.html`), hreflang na všechny jazykové verze včetně sebe a `x-default`, og:* a JSON-LD.
- Úvodní stránky: hreflang cs/en/fr/uk + x-default `https://zvidave.cz/cs/`. Listy: cs/en + x-default `/cs/listy/` (generuje build v repu listy). Vrstvička: jen česky, bez hreflang.
- **Nová hra** = title, description, canonical, og:*, JSON-LD `LearningResource` (ročník, věk, doba, zdarma) a krátký statický popis pro rodiče a učitele v HTML (ne až z JS). Rozpracované hry bez stránky nemají odkaz.
- **Po každé nové nebo přejmenované stránce** spusť `python3 tools/sitemap.py`. Skript přečte canonical a hreflang ze všech stránek, zkontroluje je (vzájemnost, lang, title, description, noindex) a přepíše `sitemap.xml`. `python3 tools/sitemap.py --kontrola` jen kontroluje. `robots.txt` na sitemap odkazuje.

### Design systém

- Barvy: zelená `#036766`, tmavá zelená `#014D4C`, světle mátová `#E3F2EF`, mátová `#80C9C1`, růžová `#FAA2AC`, světle růžová `#FDE3E6`, okrová `#BC8227`, světle okrová `#F5E6CC`, inkoust `#12403F`, tlumený text `#4C6B69`, papír `#F9F7F0`, linka `#E6E0D2`, krémová `#FDF8F1`.
- Písmo: Baloo 2 700 na nadpisy, Nunito 400/600/700 na text.
- Velikosti písma 14/17/20/28/40/64, mezery po 8 (8/16/24/32/48/96), zaoblení 12/24/40.
- Pozadí je textura papíru (`assets/img/papir.jpg`). Logo je převedené na křivky; vlaštovka nad „í“ na kliknutí obletí logo, lodička v patičce na kliknutí přepluje. Obě animace nejdou přerušit a respektují `prefers-reduced-motion`.
- Maskoti: oranžová liška, plameňák, koala.

### Otevřené úkoly

1. **Blog** – sekce je zatím skrytá (`hidden`) a odkazy na ni v menu a patičce jsou zakomentované, dokud nebude první článek. Karta článku má zástupné texty (`[datum]`, `[Název článku]`, perex, `href="#"`). Hledej komentář `BLOG` ve všech čtyřech souborech. Články budou nejspíš jen česky – u cizích jazyků to pak napsat.
2. **Kontaktní e-mail** – teď je tam školní adresa. Zvážit vlastní adresu projektu.
3. ~~Ověřit tvrzení na stránce~~ – hotovo: věta o interaktivní tabuli je zmírněná na „počítač i tablet“ (na tabuli zatím nevyzkoušeno), Badatelský deník ve Vrstvičce existuje.
4. **Cizí jazyky:** hry jsou zatím jen česky (u Vrstvičky je štítek „in Czech“ apod., Listy mají větu, že texty jsou česky). Kontakt slibuje odpověď česky nebo anglicky – nechat Baru potvrdit.
5. ~~Kořenový `index.html`~~ – hotovo: přesměrování na /cs/ + lišta s nabídkou jazyka (viz Vyhledávače).
6. **Safari** zatím nikdo neotestoval; Chromium na desktopu i mobilu je v pořádku (bez chyb v konzoli, bez vodorovného posunu).
7. Před sloučením smazat nepoužívané starší soubory (viz Struktura).

### Jak testovat

Stačí otevřít `cs/index.html` v prohlížeči (funguje i z disku). Zkontrolovat šířky 390, 768 a 1440 px, klávesnicovou navigaci (viditelný fokus), přepínač jazyků a minihru ve všech jazycích.
