// Flashcard decks (front f / back b).
const VFRM = { t: 'ŘLP ČR VFR Příručka ENR 6', url: 'https://aim.rlp.cz/vfrmanual/actual/enr_6_cz.html' };
const AIRP = { t: 'ŘLP ČR VFR Příručka – letiště', url: 'https://aim.rlp.cz/vfrmanual/actual/lkkv_text_cz.html' };

export const FLASH_DECKS = [
  { id: 'fraze', title: 'Fráze CZ ↔ EN', icon: '🔤', desc: 'Řekni anglicky / česky', cards: [
    ['PŘIPRAVEN K ODLETU', 'READY FOR DEPARTURE'], ['VSTUPUJI NA DRÁHU 24', 'LINING UP RUNWAY 24'], ['PROVÁDÍM PRŮLET', 'GOING AROUND'],
    ['PŘED POSLEDNÍ ZATÁČKOU', 'BASE LEG'], ['POLOHA PO VĚTRU', 'DOWNWIND'], ['LETMÉ PŘISTÁNÍ A VZLET', 'TOUCH AND GO'], ['PLNÉ PŘISTÁNÍ', 'FULL STOP'],
    ['DRÁHA UVOLNĚNA', 'RUNWAY VACATED'], ['ZASTAVUJI', 'STOPPING'], ['VYČKÁVÁM', 'HOLDING POSITION'], ['ŽÁDÁM PRŮLET CTR', 'REQUEST TRANSIT THROUGH THE CTR'],
    ['PROVOZ VIDÍM', 'TRAFFIC IN SIGHT'], ['NEGATIV KONTAKT', 'NEGATIVE CONTACT'], ['ŽÁDÁM PŘEDNOST NA PŘISTÁNÍ', 'REQUEST PRIORITY LANDING'],
    ['VYSAZENÍ MOTORU', 'ENGINE FLAMEOUT'], ['STAV NOUZE', 'STATE OF EMERGENCY'], ['ROZUMÍM', 'ROGER'], ['PO VZLETU', 'AIRBORNE'],
  ].map(([cz, en], i) => ({ id: 'fr' + i, f: cz, b: en, src: VFRM })) },
  { id: 'frekvence', title: 'Frekvence a body', icon: '📡', desc: 'Líně, Vary, Ruzyně, FIS', cards: [
    ['Líně RADIO', '129,005 (CZ i EN; neřízené, bez AFIS)'], ['Okruh LKLN', 'obě dráhy (06/24) LEVÝ, 2200 ft AMSL; elevace 1188 ft'],
    ['PRAHA INFORMATION – Čechy západ / východ', '126,100 / 136,175'], ['PRAHA INFORMATION – Morava', '136,275'], ['VOLMET Praha', '125,525 (anglicky)'], ['Nouzová frekvence', '121,500'],
    ['Karlovy Vary ATIS', '127,640 (jen anglicky)'], ['Vary VĚŽ / TOWER', '121,230'], ['LKKV dráha', '11/29, elevace 1989 ft'],
    ['LKKV vstupní/výstupní body', 'NOVEMBER (Velká Nejda), ECHO (přehrada Žlutice), SIERRA (Bečov), WHISKEY (Loket)'],
    ['LKKV vyčkávací body', 'ALFA (hotel Hubertus), BRAVO (přehrada Stanovice)'], ['LKKV max. výška příletových tratí', '3500 ft AMSL'],
    ['LKKV první volání do 3500 ft', 'VARY VĚŽ 121,230 nejméně 3 min před CTR, squawk 2000, ATIS + zopakovat QNH'],
    ['Ruzyně – první volání VFR', 'Ruzyně RADAR 118,310'], ['Ruzyně TOWER / GROUND / DELIVERY', '134,560 / 121,910 / 120,060'], ['Ruzyně ATIS', '122,160'],
    ['LKPR VFR body', 'SIERRA (Beroun), NOVEMBER (Velvary), WHISKEY (Kačice), ECHO (Radotín)'],
  ].map(([f, b], i) => ({ id: 'fq' + i, f, b, src: AIRP })) },
  { id: 'zkratky', title: 'Zkratky a Q-kódy', icon: '🔠', desc: 'Z ÚCL testů a VFR Příručky', cards: [
    ['QNH', 'tlak přepočtený na hladinu moře – výškoměr ukazuje nadmořskou výšku'], ['QFE', 'tlak na úrovni letiště – výškoměr na zemi ukazuje 0'],
    ['QDM / QDR', 'magnetický kurz KE stanici / magnetický směrník OD stanice'], ['QUJ / QTE', 'zeměpisný KE stanici / zeměpisný OD stanice'],
    ['FIS / FIR', 'letová informační služba / letová informační oblast'], ['H24 / HX', 'nepřetržitě / bez stanovené provozní doby'],
    ['CTR / TMA', 'řízený okrsek (od země) / koncová řízená oblast'], ['ATZ', 'letištní provozní zóna (standardně 3 NM, do 4000 ft AMSL)'],
    ['RMZ / TMZ', 'zóna s povinným rádiem / s povinným odpovídačem'], ['TSA / TRA', 'dočasně vyhrazený / dočasně rezervovaný prostor'],
    ['LKP / LKR / LKD', 'zakázaný / omezený / nebezpečný prostor'], ['AUP / UUP', 'plán využití vzdušného prostoru / jeho aktualizace'],
    ['CAVOK', 'dohlednost ≥ 10 km, žádná oblačnost pod 5000 ft ani CB/TCU, žádné význačné počasí'], ['FRF', 'finální rezerva paliva'],
  ].map(([f, b], i) => ({ id: 'zk' + i, f, b, src: VFRM })) },
];
