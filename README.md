# PPL trenér

Interaktivní webová aplikace na opakování **praxe PPL(A)** po delší pauze. Letadla: **Bristell B23** (hlavní) a **Cruiser PS-28**. Domovské letiště **LKLN Plzeň/Líně**, rádio česky i anglicky, hodně cvičení pro **řízená letiště** (LKKV, LKPR).

Funguje v mobilu i v počítači, jde nainstalovat jako aplikace a po prvním načtení běží i offline. Bez účtu a bez serveru: postup se ukládá jen v prohlížeči.

## Co v ní je

| Oddíl | Obsah |
|---|---|
| **Za kniplem** | 25 praktických lekcí: předletová příprava v ČR (počasí, NOTAM, AUP/UUP, letový plán), pojíždění ve větru, motorová zkouška, okruh LKLN úsek po úseku, přílet a odlet, vzlet a prvních 60 s, finále a energie, podrovnání a chyby, boční vítr, průlet, krátká a měkká plocha, poloha a výkon, zatáčky, pády, simulovaná porucha motoru, preventivní přistání, námraza karburátoru, zhoršené počasí a obrat o 180°, navigace s nav logem Líně → Karlovy Vary, rychlé počty, řízené letiště LKKV, rozdíly PS-28 proti B23, první let s instruktorem a kritéria zkoušky. Každá lekce má čísla z AFM, tipy, typické chyby a kvíz. |
| **Interaktivní ukázky** | 16 widgetů: kormidla při pojíždění, zkouška zapalování, mapa okruhu, boční vítr, matice energie na finále, pohled z kabiny s PAPI, profil podrovnání, výkon podle fáze, náklon a násobek, dosah klouzání, trojúhelník rychlostí, pravidlo 1 : 60, hustotní výška, nav log, riziko námrazy karburátoru z METARu, standardní zatáčka. |
| **Teorie a zkušební test** | Všech 9 předmětů PPL(A) – otázky se zdrojem a tahák ke každému. Zkušební test po předmětech nebo mix (hranice 75 %, rozbor odpovědí). Rozhodovací situace „Co teď?“. |
| **Chair flying** | Hlasem vedený let nanečisto: okruh LKLN v B23 i PS-28, porucha motoru po vzletu, přílet do Karlových Varů česky i anglicky. |
| **Co uděláš, když…** | Popíšeš postup vlastními slovy (psaním nebo diktováním) a porovnáš ho s klíčovými body z příručky. Volitelně ho posoudí Claude – s vlastním API klíčem, který zůstává jen v prohlížeči. |
| **Doplňovačka** | Fráze, nouzové postupy a rychlosti s chybějícím slovem nebo číslem. |
| **Rozhovor s ATC hlasem** | Ve scénářích i v trenažéru Vary VĚŽ: věž promluví, mikrofon se sám zapne a odpověď se vyhodnotí. |
| **Go / No-go** | Osobní minima, IMSAFE a PAVE: rozhodnutí před letem podle větru, nárazů, boční složky, základny, dohlednosti a rezervy paliva. |
| **Čísla do hlavy** | Kartičky rychlostí a limitů B23 a PS-28 generované z tabulek AFM, se spaced repetition. |
| **Checklisty** | 17 checklistů B23 a 9 checklistů PS-28 podle letových příruček. Režimy: projít, zpaměti, seřadit. Obchůzka letadla na nákresu, předletová příprava, rychlosti s animovaným rychloměrem, hmotnost a vyvážení B23. |
| **Rádio** | 14 scénářů: LKLN RADIO, FIS, LKKV TWR (česky i anglicky), průlet CTR Vary, LKPR (Ruzyně RADAR → TWR), MAYDAY, PAN PAN. Režimy: výběr, skládání z bloků, psaní, mluvení mikrofonem. Hlas věže přes syntézu řeči. Dril na zpětné čtení a frazeologie CZ/EN. |
| **Okruh** | Animovaný okruh LKLN (RWY 24/06): letadlo letí a na klíčových místech se ptá, co uděláš a co řekneš. |
| **Nouze** | Všechny nouzové postupy B23 (AFM kap. 3) a PS-28 (POH kap. 3) a obecné postupy. Časovaný dril „co uděláš jako první“ s přístroji. Nouzové přistání: výběr plochy z letadla. |
| **Trénink** | Denní mix s opakováním v intervalech (Leitnerův systém), kvízy s vysvětlením a zdrojem, kartičky, METAR, témata (okruh, pády, námraza karburátoru, zkouška), plán návratu k létání a „létání na židli“. |

## Spuštění na GitHub Pages (zdarma)

1. Na GitHubu otevři repozitář **ppl-trener** → **Settings** → dole **Danger Zone** → **Change visibility** → **Public**. GitHub Pages je u soukromých repozitářů zdarma jen s placeným účtem.
2. **Settings → Pages** → *Build and deployment* → **Source: Deploy from a branch** → **Branch: `main`**, složka **`/ (root)`** → **Save**.
3. Za 1–2 minuty bude aplikace na `https://jurgerius.github.io/ppl-trener/`.

## Instalace do telefonu

- **iPhone (Safari):** otevři adresu → tlačítko Sdílet → **Přidat na plochu**.
- **Android (Chrome):** otevři adresu → menu ⋮ → **Instalovat aplikaci** / **Přidat na plochu**.

Mikrofon (rádio „mluvit“) funguje v Chrome a v Safari; při prvním použití povol přístup.

## Zdroje a omezení

Obsah vychází z letových příruček (Bristell B23 AFM ADxC-73-001 rev. B4, PS-28 POH PS-POH-1-1-11), VFR Příručky ŘLP ČR (AIRAC 10. 12. 2026), SERA, Part-NCO, Part-FCL a příruček FAA. Každá otázka a postup uvádí zdroj; celý seznam je v aplikaci v části **Zdroje**.

**Tohle je pomůcka k opakování, ne náhrada výcviku.** Závazná je letová příručka a checklist konkrétního letadla (imatrikulace), aktuální AIP/VFR Příručka, NOTAM a pokyny instruktora. Repliky věží v rádiových scénářích jsou ilustrativní, sestavené z oficiálních frází.

## Pro vývoj

Čisté HTML, CSS a JavaScript (ES moduly), bez sestavování. Lokálně: `python3 -m http.server` a otevřít `http://localhost:8000`. Testy: `npm test` (Node 20+). Po změně souborů zvyš `VERSION` v `sw.js`, aby se offline cache obnovila.
