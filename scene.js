// Piksel sahne: her şey 160x120 "mantıksal piksel" üzerinde çizilir,
// CSS ile büyütülür (image-rendering: pixelated).
const Scene = (() => {
  const W = 160, H = 120;

  // Bina renkleri (isimler özgün; istersen değiştir)
  const HOUSES = {
    kizil:    { name: 'Kızıl & Altın',    a: '#9c1c1c', b: '#e3b23c' },
    zumrut:   { name: 'Zümrüt & Gümüş',   a: '#1f5e3a', b: '#b9c0c7' },
    safir:    { name: 'Safir & Bronz',    a: '#1f3f8a', b: '#b07a3a' },
    kehribar: { name: 'Kehribar & Siyah', a: '#d9a520', b: '#2a2a2a' },
  };
  const HAIR = {
    siyah: '#2b1d16', kahve: '#6b3e1f', kizil: '#b5481f', sari: '#e3c46a', gumus: '#cfcbe0', mavi: '#3a68c8',
  };
  const SKIN = ['#f6d2b5', '#e8b48f', '#c98a5e', '#8d5a3b'];

  // Karakter (26x34, chibi). En alt satırlar masanın hemen üstünde biter.
  const CHAR = [
    '...............KK.........',
    '..............KHK.........',
    '.............KHHK.........',
    '............KHHHK.........',
    '...........KHHHHK.........',
    '..........KHHHhHK.........',
    '..........KHHHHhHK........',
    '.........KHHHHHhHK........',
    '........KHHHHHHhHHK.......',
    '.......KCCcCCcCCcCK.......',
    '.......KcCCcCCcCCcK.......',
    '...KKKKHHHHHHHHHHHHKKKK...',
    '.KKHHHHHHHHHHHHHHHHHHHHKK.',
    '..KKKKKKKKKKKKKKKKKKKKKK..',
    '...KRRRRRRRRRRRRRRRRRRK...',
    '...KRRRRRRRRRRRRRRRRRRK...',
    '...KRRRSRRRRSSRRRRSRRRK...',
    '...KRRSSSRRSSSSRRSSSRRK...',
    '...KRSSSSSSSSSSSSSSSSRK...',
    '...KRSSSSSSSSSSSSSSSSRK...',
    '...KRSSWESSSSSSSSWESSRK...',
    '...KRSSEESSSSSSSSEESSRK...',
    '...KRSSEESSSSSSSSEESSRK...',
    '...KRSBBSSSSSSSSSSBBSRK...',
    '...KRSSSSSSSMMSSSSSSSRK...',
    '...KRRSSSSSSSSSSSSSSRRK...',
    '...KRRRSSSSSSSSSSSSRRRK...',
    '...KRRRKSSSSSSSSSSKRRRK...',
    '...KRRRKCcCcCcCcCcKRRRK...',
    '..KOKRRKCcCcCcCcCcKRRKOK..',
    '.KOOOOOOOOcCOOOOOOOOOOOOK.',
    '.KOOOOOOOOCcOOOOOOOOOOOOK.',
    'KOOOOOOOOOcCOOOOOOOOcOOOOK',
    'KOOOOOOOOOCcOOOOOOOOOOOOOK',
  ];
  // Kısa saç: yandaki uzun saç tutamlarını kaldırır
  const SHORT_HAIR = {
    18: '....KSSSSSSSSSSSSSSSSK....', 19: '....KSSSSSSSSSSSSSSSSK....',
    20: '....KSSWESSSSSSSSWESSK....', 21: '....KSSEESSSSSSSSEESSK....', 22: '....KSSEESSSSSSSSEESSK....',
    23: '....KSBBSSSSSSSSSSBBSK....', 24: '....KSSSSSSSMMSSSSSSSK....', 25: '.....KSSSSSSSSSSSSSSK.....',
    26: '......KSSSSSSSSSSSSK......', 27: '.......KSSSSSSSSSSK.......', 28: '.......KCcCcCcCcCcK.......',
    29: '..KOKOOKCcCcCcCcCcKOOKOK..',
  };
  const EYES_CLOSED_SHORT = {
    20: '....KSSSSSSSSSSSSSSSSK....', 21: '....KSSSSSSSSSSSSSSSSK....', 22: '....KSSKKSSSSSSSSKKSSK....',
  };
  const EYES_CLOSED = {
    20: '...KRSSSSSSSSSSSSSSSSRK...',
    21: '...KRSSSSSSSSSSSSSSSSRK...',
    22: '...KRSSKKSSSSSSSSKKSSRK...',
  };

  // Baykuş (9x9)
  const OWL = [
    '.K.....K.',
    '.KbbbbbK.',
    'KbWWbWWbK',
    'KbWEbWEbK',
    'KbbbYbbbK',
    'KblllllbK',
    'KblLlLlbK',
    '.KblllbK.',
    '..KYKYK..',
  ];
  const OWL_BLINK = { 2: 'KbbbbbbbK', 3: 'KbKKbKKbK' };
  const OWL_PAL = { K: '#1e1726', b: '#8a6a4a', W: '#f0d890', E: '#1a1a1a', Y: '#e8a030', l: '#c8a878', L: '#a88858' };

  const CANDLES = [
    { x: 26, y: 5, p: 0 }, { x: 58, y: 15, p: 1.7 }, { x: 98, y: 8, p: 3.1 }, { x: 140, y: 11, p: 4.4 },
  ];

  const WIN = { x: 12, y: 12, w: 34, h: 50 };

  // Gerçek saate göre gökyüzü (oda penceresi ve kale tavanı): 08–17 gündüz, 06–08 ve 17–20 alacakaranlık
  function skyPhase(d = new Date()) {
    const h = d.getHours();
    return h >= 8 && h < 17 ? 'day' : (h >= 6 && h < 8) || (h >= 17 && h < 20) ? 'dusk' : 'night';
  }
  // Mevsim süsleri: Aralık–Şubat kar, 20–31 Ekim balkabağı
  function season(d = new Date()) {
    const m = d.getMonth() + 1;
    return m === 12 || m <= 2 ? 'winter' : m === 10 && d.getDate() >= 20 ? 'pumpkin' : '';
  }
  const WIN_SKY = {
    night: { sky: ['#141a3d', '#1c2a5c', '#2b3c78'], hill: '#0e1128' },
    dusk: { sky: ['#2e2a5e', '#8a4a6a', '#e08a5a'], hill: '#2a1a2a' },
    day: { sky: ['#4a8ad0', '#6aa8e0', '#9ccaf0'], hill: '#3a4a68' },
  };
  let skyKey = '';
  let view = 'kale';   // pencere manzarası (dükkandan): kale | gol | orman | dag | deniz
  let fest = null;     // sürmekte olan etkinlik (Kış Şenliği'nde oda süslenir)
  let books = 0, bookGlows = []; // kitaplıktaki kitap sayısı (her 2 saat odak = 1 kitap) ve ışıldayan kitapların yeri

  // Oda temaları (dükkandan alınır): duvar deseni ve renkleri, zemin. b: üç tuğla/tahta tonu, hl: üst kenar
  const THEMES = {
    tas:      { wall: '#26222f', b: ['#3a3448', '#433c52', '#4b4459'], hl: '#544c63', floor: '#4a3222', fl: '#3b2719', edge: '#2d1f16' },
    gece:     { wall: '#121633', b: ['#1c2450', '#222c5c', '#29346a'], hl: '#34427a', floor: '#2a2640', fl: '#1e1a30', edge: '#151226', spark: '#c8d4ff' },
    orman:    { kind: 'plank', wall: '#3a2414', b: ['#6a4428', '#74502e', '#7e5a34'], hl: '#4e321c', floor: '#3e4a28', fl: '#2e3a1e', edge: '#2a2414' },
    kristal:  { wall: '#2e2648', b: ['#4a3e6e', '#54487a', '#5e5288'], hl: '#6e62a0', floor: '#38344e', fl: '#2a2640', edge: '#221e34', spark: '#e8d8ff', spark2: '#a8e0ff' },
    kraliyet: { kind: 'paper', wall: '#2a1436', b: ['#3e2616', '#3a1e48', '#4a2e1a'], hl: '#c9a24a', floor: '#3a2418', fl: '#2a180e', edge: '#20120a' },
    bahce:    { wall: '#2e4a36', b: ['#4a7a52', '#548a5c', '#5e9466'], hl: '#74a87a', floor: '#5a4630', fl: '#46361f', edge: '#2e2416', spark: '#ffb0d0', spark2: '#fff0a0' },
    bilgelik: { kind: 'paper', wall: '#14303a', b: ['#3a2a1a', '#1e4450', '#4a3420'], hl: '#c9a24a', floor: '#3a2a1e', fl: '#2a1c12', edge: '#1e140c' },
    cadikule: { wall: '#1a1424', b: ['#2e2240', '#36284a', '#3e2e54'], hl: '#4a3a64', floor: '#2a2030', fl: '#1e1624', edge: '#140e1a', spark: '#ff9a3c', spark2: '#9aff6a' },
    buz:      { wall: '#3a5a7a', b: ['#6a90b8', '#7aa0c6', '#8ab0d2'], hl: '#b8d4ee', floor: '#8aa8c8', fl: '#7090b0', edge: '#4a6a8a', spark: '#ffffff' },
  };
  let theme = 'tas';

  // ---------- Evcil hayvan (yumurtadan çıkan sürpriz yaratık; oda ve kale birlikte kullanır) ----------
  // Yandan görünüş, sağa bakar (flip ile sola). Her türün kendi renginde koyu konturu (K) var.
  // A ana renk  a gölge  h ışık  W karın/yüz  w karın gölgesi  E göz  P burun/gaga  p yanak/kulak içi  d ayak
  // S, s, R, r, Y, e: türe özgü (diken, kanat, boynuz/ay, göz akı). Kuşlar (sultan, muhabbet) pervazdaki İlmiye/Cüneyt çizimini kullanır.
  const PET_PAL = {
    tilki: { K: '#5a2418', A: '#e8884a', a: '#c0643a', h: '#f6aa6e', W: '#fff0dc', w: '#e8d0b8', E: '#2a1418', P: '#2a1418', p: '#f0a888', Y: '#ffe9a0', d: '#5a3020' },
    tekboynuz: { K: '#5a5080', A: '#f4f0fa', a: '#cfc8e0', h: '#ffffff', m: '#f0a0d0', n: '#9ac0f0', o: '#f8e08a', Y: '#f0c840', y: '#fff6c0', E: '#2a2040', e: '#ffffff', p: '#f6b8d0', P: '#c8a0c0', d: '#a08cb0' },
    yildizkedi: { K: '#14123a', A: '#2c2c6a', a: '#20205a', h: '#3e3e86', W: '#5a5aa0', s: '#fff6c0', Y: '#ffe070', y: '#fff8d0', E: '#ffe070', p: '#e890c0', P: '#e890c0' },
    semender: { K: '#4a1408', A: '#e0502a', a: '#b03820', h: '#f07848', W: '#f8c848', s: '#5a1a0e', E: '#1a0a08', d: '#902a18' },
    grifon: { K: '#3a2818', A: '#d8b070', a: '#b08850', h: '#ecd098', W: '#ffffff', w: '#d8d8e0', P: '#f0b020', E: '#1a1010', R: '#8a6040', r: '#6a4830', d: '#f0b020' },
    kurbaga: { K: '#2a5a2a', A: '#7ac06a', a: '#5a9a4e', h: '#a8dc88', W: '#e8f4b8', w: '#c8dc98', E: '#1a2a1a', e: '#ffffff', p: '#f09090', s: '#4a8a40' },
    tavsan: { K: '#6a5a5a', A: '#ece2d8', a: '#c8b8a8', h: '#ffffff', W: '#ffffff', p: '#f6a0b0', E: '#2a1a20', e: '#ffffff', P: '#e87890' },
    kirpi: { K: '#3a2418', S: '#6a4a32', s: '#9a7450', A: '#b08860', a: '#8a6844', W: '#f4e0c4', w: '#dcc4a4', E: '#1a1010', P: '#1a1010', p: '#f0a0a0', d: '#5a3a28' },
    baykus: { K: '#3a2618', A: '#9a7454', a: '#7a5a40', h: '#b89070', W: '#f4e6c8', w: '#dcc8a0', E: '#1a1010', Y: '#f0c030', P: '#e8a030' },
    ejder: { K: '#1a4a2a', A: '#5ab070', a: '#3a8a5a', h: '#8ad898', W: '#e0f4a8', w: '#c0dc88', E: '#1a1a10', P: '#1a3a1a', R: '#a0dca8', r: '#6ab07a', Y: '#f0e0a0' },
    anka: { K: '#5a1810', A: '#e8603a', a: '#c0402a', h: '#ff9058', W: '#ffd890', w: '#f0b860', E: '#1a0a08', P: '#e3b23c', R: '#ffb030', r: '#ff7a20', Y: '#fff0a0', d: '#e3b23c' },
  };
  // Her tür: [yavru, genç/yetişkin]
  const PET_SPR = {
    tilki: [
      ['......K.K.', '.....KpKpK', '.K..KhYhAK', 'KWK.KAEAWP', 'KhAKKaEAWK', '.KAAKAAWK.', '..KhhAAWWK', '..KaAAAawK', '...KK.KK..'],
      ['...........K.K..', '..........KpKpK.', '..........KhYhAK', '.KKK.....KhAEAAK', 'KWWhK...KAAAEAWP', 'KWhAK..KKaAAWWK.', '.KAAAAKhhhAWWWK.', '..KaAAAAAAAWWWK.', '...KaAAAAAAAWWK.', '...KaaaAAAAAawK.', '....KdK.KdKKdK..', '....KK..KK..KK..'],
    ],
    tekboynuz: [ // tek boynuzlu at: tombul, gökkuşağı yelesi, altın boynuz
      ['........y..', '.......YK..', '.....KKYKK.', '....KmhAAAK', '...KmnAeEAK', '...KnoAEEpK', '..KmoAAAAPK', 'KKnmKAAAKK.', 'KoKAAAAAK..', '.KKaAAAaK..', '..KdK.KdK..'],
      ['...........y..', '..........YK..', '.........YoK..', '.......KKYKK..', '......KmhAAAK.', '.....KmnAAeEAK', '.....KnoAAEEApK', '....KmoAAAAAAPK', '..KKnmKAAAAKK.', '.KmoKAAAAAAK..', 'KmnKAAAAAAAAK.', 'KnoKAAAAAAAAK.', '.KKKaAAAAAAaK.', '...KaAKKKaAK..', '...KdKK.KdKK..'],
    ],
    yildizkedi: [ // yıldız kedisi: gece mavisi tüylerde yıldızlar, kuyruğunun ucu parlar
      ['.....K..K.', '....KpKKpK', '.Y..KAAAAK', 'KyK.KAEAEK', '.KK.KhAPAK', '.K.KAAAAK.', '..KAsAAaK.', '..KK.KK...'],
      ['...........K..K.', '..........KpKKpK', '.Y........KAAAAK', 'KyK.......KAEAEK', '.KYK......KhAPAK', '..KK.....KAAAAK.', '...K..KKKAAAAK..', '...KKKAAsAAAWK..', '....KAsAAAAsWK..', '....KAAAAsAAAK..', '....KaAAAAAAaK..', '....KaK.KaKKaK..', '....KK..KK..KK..'],
    ],
    semender: [ // ateş semenderi
      ['.....KKK..', '..KKKhAEK.', '.KAsAAAAAK', 'KAKWWWWWK.', 'K..KdKKdK.'],
      ['...........KKK..', '.....KKKKKKhAAK.', '...KKhAsAAhAAEAK', '..KAAAAAAsAAAAAK', '.KAsAAAAAAAAAAK.', 'KAKKWWWWWWWWWK..', 'KK.KdK...KdK....', '...KK....KK.....'],
    ],
    grifon: [ // grifon: kartal başı, aslan gövdesi, minik kanatlar
      ['......KKK.', '.....KWWEP', '.....KWWPP', '..KK.KWWK.', '.KRrKAAAAK', 'KrRKAAAAK.', '.K.KaAAaK.', '...KdK.KdK'],
      ['..........KKK...', '.........KWWWK..', '.........KWWEWP.', '........KwWWWPP.', '........KwWWWK..', '...KK...KAWWK...', '..KRRK.KAAAAK...', '.KRrrRKAhAAAK...', 'KRrrRRAAAAAAK...', 'KRRRKAAAAAAAK...', '.KKKAAAAAAAAK...', 'KAKaAAaaaAAaK...', 'KKKaK.KdK.KaK...', '...KK..KK..KK...'],
    ],
    kurbaga: [ // önden bakar: kocaman gözler, pembe yanaklar, küçük gülümseme
      ['.KKK.KKK.', 'KeEKKKeEK', 'KhAAAAAhK', 'KApKKKpAK', '.KAWWWAK.', 'KAKWWWKAK', '.K.KKK.K.'],
      ['..KKK...KKK..', '.KeeEK.KeeEK.', '.KeEEKKKeEEK.', 'KhAAAAAAAAAhK', 'KAAAsAAAsAAAK', 'KApAAKKKAApAK', '.KAAAAAAAAAK.', '..KKAAAAAKK..', '.KAAKWWWKAAK.', 'KAAKWWWWWKAAK', '.KKK.KKK.KKK.'],
    ],
    tavsan: [ // küçük, yandan oturan, dik kulaklı, pamuk kuyruklu
      ['..KK.K...', '..KpKpK..', '..KhAAAK.', '.KhAAAEpK', 'KhAAAAAPK', 'KWAAAAAK.', 'KWAAaaK..', '.KKKKdK..'],
      ['....KK.....', '...KpK.KK..', '...KpKKpK..', '....KpKpK..', '....KhAAK..', '...KhAAeEK.', '..KhAAAEEpK', '.KhAAAAAAPK', 'KWAAAAAAAK.', 'KWAAAaaAK..', '.KKaKKKdK..'],
    ],
    kirpi: [
      ['..K.K.K...', '.KsKsKsK..', 'KSsSSsSKK.', 'KSSSsSKWWK', '.KSSSKWEWP', '.KaAAAAwK.', '..KK.KK...'],
      ['....K.K.K.K.....', '...KsKsKsKsK....', '.K.SsSSsSSsSK...', 'KsKSSSsSSSsSKK..', 'KSSSsSSSSsSKWWK.', 'KSsSSSSsSSKWWEWK', '.KSSSSSSSSKWpEWP', '.KSSSsSSSKWWWWK.', '..KaAAAAAAAWwK..', '...KdK.KdK.KdK..', '...KK..KK..KK...'],
    ],
    baykus: [
      ['.K......K.', 'KhK....KhK', 'KAAKKKKAAK', 'KWEWAAWEWK', 'KWEWPPWEWK', 'KAWAPPAWAK', 'KaAwAwAaK.', '.KaaaaaaK.', '..PP..PP..'],
      ['.K........K.', '.KhK....KhK.', '.KAAKKKKAAK.', 'KAhhAAAAhhAK', 'KAWWWAAWWWAK', 'KWYEEWWYEEWK', 'KWYEEPPYEEWK', 'KAWWWPPWWWAK', 'KAAAwAwAwAAK', 'KaAwAwAwAwaK', 'KaaAAAAAAaaK', '.KaaaaaaaaK.', '..PP....PP..'],
    ],
    ejder: [
      ['......KY..', '..KK.KAAK.', '.KRRKKhEAK', '.KRrKAAEPK', 'KhAAKAAAK.', 'KaAAAWwWK.', '.KAAAAWWK.', '.KaKKaKK..'],
      ['...........Y.Y..', '..........KYKYK.', '....KK...KhhhAK.', '...KRRK..KhAEAAK', '..KRrRRKKAAAEAPK', '..KRrRRKAAAAWWK.', '..KRrRKAhAAWWK..', '.K.KKKAhAAWwWK..', 'KhK.KAAAAAWwWK..', 'KAAKAAAAAAWwWK..', '.KAAAAAAAAAAK...', '..KKaaKaaKaaK...', '....KK.KK.KK....'],
    ],
    anka: [
      ['......Y.Y.', '.....KRKRK', '...Y.KhAAK', '..KRKKhEAK', '.KRrKAAEPK', 'KRrAKAAAK.', '.KAAAAWWK.', '..KaAAAwK.', '...dK.dK..'],
      ['...........Y.Y.Y.', '............KRKRK', '...........KhhAAK', '.....Y.....KhAEAK', '...KrK....KAAAEAP', '..KRrRK..KAAAAAK.', '.KRrRRRKKAAAAWK..', 'KRrRRAAKAhAAWWK..', 'KRRAAAhAAAAWWWK..', 'rKRAAAAAAAWWWWK..', 'RrKKaAAAAAWwWK...', '.Rr.KaaaaaaKK....', '..Y...dK..dK.....'],
    ],
    egg: ['..KKK..', '.KWWWK.', 'KWWSWWK', 'KWWWWSK', 'KSWWWWK', 'KWWSWWK', '.KWWWK.', '..KKK..'],
  };
  // Uçarken kanat çırpma karesi (satır no -> satır), [yavru, büyük]
  const PET_FLAP = {
    ejder: [
      { 1: '.....KAAK.', 2: '....KKhEAK', 3: '.KKKKAAEPK', 4: 'KRrRKAAAK.' },
      { 2: '.........KhhhAK.', 3: '.........KhAEAAK', 4: '........KAAAEAPK', 5: '...KKKKKAAAAWWK.', 6: '.KRrRRRKhAAWWK..', 7: 'KRrRKKAhAAWwWK..' },
    ],
    grifon: [ // ara sıra kanat çırpar (yalnız büyükken)
      {},
      { 1: '.K.......KWWWK..', 2: 'KRK......KWWEWP.', 3: 'KRrK....KwWWWPP.', 4: '.KRrK...KwWWWK..', 5: '..KRrK..KAWWK...', 6: '...KRrK.KAAAAK..', 7: '....KRRKAhAAK...', 8: '....KAAAAAAAK...', 9: '...KAAAAAAAAK...' },
    ],
  };
  // Hayvana göre duruş: walk yerde yürür, hop zıplayarak, fly uçar,
  // perch kuş gibi: kalede omzunda, odada pencere pervazında, kuşhanede ağaçta
  const PET_MOVE = { kurbaga: 'hop', tavsan: 'hop', ejder: 'fly', baykus: 'perch', anka: 'perch', sultan: 'perch', muhabbet: 'perch' };
  const petMove = sp => PET_MOVE[sp] || 'walk';
  const BIRD_SPECIES = { sultan: 'ilmiye', muhabbet: 'cuneyt', baykus: 'baykus', anka: 'anka' }; // tünekleyen tür -> omuz/dal çizimi
  const mirror = (rows, w) => rows.map(r => [...r.padEnd(w, '.')].reverse().join(''));
  // info: { species, stage (0 yumurta, 1 yavru, 2 genç, 3 yetişkin), sleepy, sad, cape }
  // (cx, by): ayakların ortası (havada duranlar için yerdeki gölgenin yeri); flip: sola bakar
  // live: odada/kalede canlı (havadakiler yükselir, zıplayanlar yürürken zıplar); moving: o an yürüyor mu
  function drawPet(c, cx, by, info, time, flip, live, moving) {
    if (!info) return;
    const sp = info.species === 'pofuduk' ? 'yildizkedi' : info.species; // eski Pofuduk'lar (arkadaşın odasında da) yıldız kedisi oldu
    if (!info.stage || !PET_SPR[sp]) { // yumurta: ara sıra sallanır
      const wob = Math.sin(time * 9) > 0.7 && Math.sin(time * 0.9) > 0.4 ? (Math.sin(time * 30) > 0 ? 1 : -1) : 0;
      sprite(c, PET_SPR.egg, { K: '#5a4050', W: '#f4ecdc', S: '#b8a0d8' }, Math.round(cx - 3 + wob), Math.round(by - 8));
      return;
    }
    const big = info.stage >= 2 ? 1 : 0, mv = petMove(sp), awake = !info.sleepy && !info.sad;
    let base = PET_SPR[sp][big];
    const flapNow = sp !== 'grifon' || Math.sin(time * 0.9) > 0.8; // grifon arada bir çırpar
    const flap = PET_FLAP[sp] && live && awake && flapNow && Math.floor(time * 7) % 2 ? PET_FLAP[sp][big] : null;
    if (flap) base = base.map((r, i) => flap[i] || r);
    const step = live && moving && mv === 'walk' && awake ? Math.floor(time * 8) % 2 : 0; // yürürken adım: ayaklar kayar, gövde iner kalkar
    if (step) base = base.map((r, i) => (i !== base.length - 1 ? r : r.endsWith('.') ? '.' + r.slice(0, -1) : r.slice(1) + '.'));
    const w = Math.max(...base.map(r => r.length)), h = base.length, rows = flip ? mirror(base, w) : base;
    let lift = 0;
    if (live && mv === 'fly') lift = (awake ? 9 : 2) + Math.round(Math.sin(time * 3) * 1.5);
    else if (live && mv === 'hop' && moving) lift = Math.round(Math.abs(Math.sin(time * 9)) * 3);
    if (lift) { c.fillStyle = 'rgba(30,20,40,0.22)'; c.fillRect(Math.round(cx - 3), Math.round(by - 1), 6, 1); } // havadayken yerdeki gölgesi
    const bob = lift || !awake ? 0 : live && moving && mv === 'walk' ? step : Math.sin(time * 4) > 0.3 ? 1 : 0;
    const ox = Math.round(cx - w / 2), oy = Math.round(by - h - bob - lift);
    const pal = { K: '#3a2838', E: '#1a1220', ...PET_PAL[sp] };
    if (info.sleepy) pal.E = pal.K;
    sprite(c, rows, pal, ox, oy);
    const P = (dx, dy, ww, hh, col) => px(c, flip ? ox + w - dx - ww : ox + dx, oy + dy, ww, hh, col); // yöne göre aynalanan süs
    if (info.stage === 3) {
      if (sp === 'tavsan') { // sırtında bina renginde pelerin, boynunda altın toka
        const cape = info.cape || '#9c1c1c';
        P(2, 7, 3, 1, cape); P(1, 8, 3, 2, cape); P(5, 7, 1, 1, '#e3b23c');
      } else if (sp === 'tilki') { // kuyruğunun ucunda parlayan yıldızlar
        if (Math.sin(time * 3) > -0.2) P(0, 2, 1, 1, '#fff6a0');
        if (Math.sin(time * 3 + 2) > -0.2) P(4, 3, 1, 1, '#fff6a0');
      } else if (sp === 'tekboynuz') { // boynuzunun ucu ışıldar
        if (Math.sin(time * 3) > 0) P(13, 0, 1, 1, '#fff6c0');
        if (Math.sin(time * 3 + 2.5) > 0) P(9, 1, 1, 1, '#fff6c0');
      } else if (sp === 'yildizkedi') { // üstünden yükselen yıldız tozu
        for (let i = 0; i < 3; i++) {
          const k = (time * 0.5 + i / 3) % 1;
          c.globalAlpha = 1 - k; P(5 + i * 3, 6 - Math.round(k * 9), 1, 1, '#fff6c0'); c.globalAlpha = 1;
        }
      } else if (sp === 'semender') { // sırtında titreşen alevler
        for (let i = 0; i < 3; i++) {
          const hh = 1 + ((Math.floor(time * 8) + i) % 2);
          P(6 + i * 2, 1 - hh, 1, hh, '#ff9a30'); P(6 + i * 2, 1 - hh, 1, 1, '#ffe070');
        }
      } else if (sp === 'grifon') { // boynunda yakutlu altın tasma
        P(9, 5, 3, 1, '#e3b23c'); P(10, 5, 1, 1, '#e04860');
      } else if (sp === 'kirpi') { // dikenlerinde elma
        P(6, -1, 2, 2, '#e04848'); P(7, -2, 1, 1, '#4a8a3a');
      } else if (sp === 'baykus') { // mezuniyet kepi
        P(2, -1, 8, 1, '#1c1c2a'); P(3, -2, 6, 1, '#2a2a3a'); P(9, -1, 1, 3, '#e3b23c');
      } else if (sp === 'ejder') { // burnundan duman
        const k = (time * 0.8) % 1;
        if (k < 0.7) { c.globalAlpha = 0.7 - k; P(13 + Math.round(k * 2), 2 - Math.round(k * 8), 2, 2, '#c8c8d0'); c.globalAlpha = 1; }
      } else if (sp === 'anka') { // kanatlarında kıvılcım
        if (Math.sin(time * 4) > 0) P(0, 6, 1, 1, '#fff0a0');
        if (Math.sin(time * 4 + 2) > 0) P(3, 3, 1, 1, '#fff0a0');
      } else if (sp === 'kurbaga') { // büyücü şapkası
        P(3, 0, 7, 1, '#3a3058'); P(4, -1, 5, 1, '#e3b23c'); P(4, -2, 5, 1, '#6a5e90'); P(5, -3, 3, 1, '#6a5e90');
        P(5, -4, 2, 1, '#6a5e90'); P(6, -5, 1, 1, '#6a5e90'); P(7, -6, 1, 1, '#6a5e90'); P(6, -2, 1, 1, '#e3b23c');
      }
    }
    if (info.sleepy && Math.sin(time * 1.5) > 0) P(w, -3, 2, 1, '#c8c8e8'); // uyuyor (z)
    if (info.sad && !info.sleepy) { // üzgün: gözünden süzülen minik gözyaşı
      const eye = rows.findIndex(r => r.includes('E')), ex = rows[eye].indexOf('E');
      px(c, ox + ex, oy + eye + 1 + (Math.floor(time * 2) % 3), 1, 1, '#7ab8f0');
    }
  }

  let ctx, bg, look = { house: 'kizil', hair: 'kahve', skin: 1 }, state = 'idle';
  let t = 0, last = 0, acc = 0, sparkTimer = 0, particles = [], stars = [], items = [];
  // Ortak oda: arkadaş varken iki kişilik düzen (sen solda, arkadaşın sağda)
  let friend = null;
  let brew = null; // { level 0..1, color, done } — odadaki iksir demleme
  let pet = null, chart = false; // evcil hayvan bilgisi, duvardaki yıldız haritası
  // Ortak odada misafirken oda sahibinin odası çizilir: eşyalar, tema, manzara, kitaplık, harita, iksir ve hayvan onun.
  // Kendi ayarlarımız "own"da saklanır; oda sahibinin odası kalkınca geri gelir. Üstümüzdeki gözlük/şapka hep bizim.
  const own = { items: [], theme: 'tas', view: 'kale', books: 0, chart: false, brew: null, pet: null };
  let hostRoom = null;
  function applyRoom() {
    const r = hostRoom || own, rebuild = r.theme !== theme || r.view !== view || r.books !== books || r.chart !== chart;
    items = r.items; theme = r.theme; view = r.view; books = r.books; chart = r.chart; brew = r.brew; pet = r.pet; companion = (pet && pet.stage && BIRD_SPECIES[pet.species]) || null;
    if (rebuild && bg) buildBg();
  }
  const FRIEND_X = 86;
  const duo = () => friend && !iconMode;
  const meX = () => (duo() ? 50 : 67);

  function hash(a, b) {
    let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(c, x, y, w, h, color) { c.fillStyle = color; c.fillRect(x | 0, y | 0, w, h); }

  function sprite(c, rows, pal, ox, oy, over) {
    for (let y = 0; y < rows.length; y++) {
      const row = (over && over[y]) || rows[y];
      for (let x = 0; x < row.length; x++) {
        const col = pal[row[x]];
        if (col) px(c, ox + x, oy + y, 1, 1, col);
      }
    }
  }

  function inArch(x, y, ax, ay, aw, ah) {
    const r = aw / 2;
    if (x < ax || x >= ax + aw || y < ay || y >= ay + ah) return false;
    if (y >= ay + r) return true;
    const dx = x + 0.5 - (ax + r), dy = y + 0.5 - (ay + r);
    return dx * dx + dy * dy <= r * r;
  }

  // ---------- Statik arka plan (sadece görünüm değişince yeniden çizilir) ----------
  function buildBg(c = bg.getContext('2d'), bare = false) {
    const house = HOUSES[look.house];

    // Duvar (oda temasına göre: taş, ahşap ya da desenli duvar kâğıdı)
    const th = THEMES[theme] || THEMES.tas, [b0, b1, b2] = th.b;
    px(c, 0, 0, W, 92, th.wall);
    if (th.kind === 'plank') {
      for (let x = 0; x < W; x += 10) {
        const v = hash(x, 5);
        px(c, x, 0, 9, 92, v < 0.3 ? b0 : v < 0.75 ? b1 : b2);
        px(c, x, 0, 1, 92, th.hl);
        for (let y = 6; y < 92; y += 23 + Math.floor(hash(x, 9) * 9)) px(c, x + 3 + Math.floor(hash(x, y) * 3), y, 2, 1, th.wall); // budak
      }
    } else if (th.kind === 'paper') {
      px(c, 0, 0, W, 92, b1);
      for (let y = 4; y < 72; y += 10) for (let x = (y / 10) % 2 ? 0 : 6; x < W; x += 12) {
        px(c, x + 1, y, 1, 1, th.hl); px(c, x, y + 1, 3, 1, th.hl); px(c, x + 1, y + 2, 1, 1, th.hl);
      }
      px(c, 0, 72, W, 20, b0); px(c, 0, 72, W, 1, th.hl); // ahşap lambri
      for (let x = 4; x < W; x += 16) px(c, x, 76, 12, 12, b2);
    } else {
      for (let r = 0; r < 12; r++) {
        const y = r * 8, off = r % 2 ? 6 : 0;
        for (let x = -off; x < W; x += 12) {
          const v = hash(x + 40, r + 7);
          px(c, x + 1, y + 1, 10, 6, v < 0.15 ? b0 : v < 0.8 ? b1 : b2);
          px(c, x + 1, y + 1, 10, 1, th.hl);
        }
      }
    }
    if (th.spark) for (let i = 0; i < 26; i++) { // duvarda parıltılar
      const x = Math.floor(hash(i, 31) * W), y = Math.floor(hash(i, 37) * 88);
      px(c, x, y, 1, 1, th.spark);
      if (hash(i, 41) > 0.6) { px(c, x - 1, y, 1, 1, th.spark2 || th.spark); px(c, x + 1, y, 1, 1, th.spark2 || th.spark); }
    }

    if (!bare) {
    // Kemerli pencere (gökyüzü gerçek saate göre)
    const { x: wx, y: wy, w: ww, h: wh } = WIN;
    const phase = skyPhase(), sea = season(), S = WIN_SKY[phase];
    skyKey = phase + sea;
    for (let y = wy - 2; y < wy + wh + 2; y++) {
      for (let x = wx - 2; x < wx + ww + 2; x++) {
        if (!inArch(x, y, wx - 2, wy - 2, ww + 4, wh + 4)) continue;
        if (!inArch(x, y, wx, wy, ww, wh)) { px(c, x, y, 1, 1, '#6b4a2f'); continue; }
        const k = (y - wy) / wh;
        px(c, x, y, 1, 1, S.sky[k < 0.35 ? 0 : k < 0.7 ? 1 : 2]);
      }
    }
    const disc = (cx, cy, r, col) => {
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        if (x * x + y * y <= r * r && inArch(cx + x, cy + y, wx, wy, ww, wh)) px(c, cx + x, cy + y, 1, 1, col);
      }
    };
    if (phase === 'night') { // Ay
      disc(36, 26, 5, '#f4ecc8');
      px(c, 34, 24, 2, 2, '#ddd3aa'); px(c, 38, 28, 2, 1, '#ddd3aa');
    } else if (phase === 'day') { // Güneş ve bulutlar
      disc(37, 22, 4, '#ffe9a0'); disc(37, 22, 3, '#fff6d0');
      px(c, 15, 30, 9, 2, '#eef6ff'); px(c, 17, 28, 5, 2, '#eef6ff');
      px(c, 31, 46, 10, 2, '#eef6ff'); px(c, 33, 44, 5, 2, '#eef6ff');
    } else disc(38, 50, 5, '#ffb468'); // Batan/doğan güneş
    // Manzara (dükkandan alınır): uzak kale, göl, orman, karlı dağlar ya da deniz feneri; renkler günün saatine göre
    const bot = wy + wh, sh = { night: 0, dusk: 1, day: 2 }[phase];
    const P = (x, y, col) => { if (inArch(x, y, wx, wy, ww, wh)) px(c, x, y, 1, 1, col); };
    if (view === 'gol') {
      const water = ['#1a2550', '#4a2a4a', '#3a6aa8'][sh], glint = ['#3a4a8a', '#e09a6a', '#9ccaf0'][sh], wl = bot - 13;
      for (let x = wx; x < wx + ww; x++) { // karşı kıyının tepeleri
        const hgt = 2 + Math.floor(hash(x, 8) * 2) + (x > 13 && x < 23 ? 3 : 0);
        for (let y = wl - hgt; y < wl; y++) P(x, y, S.hill);
      }
      for (let y = wl; y < bot; y++) for (let x = wx; x < wx + ww; x++) P(x, y, water);
      for (let k = 0; k < 8; k++) { const x0 = wx + 1 + Math.floor(hash(k, 4) * 28), y = wl + 2 + Math.floor(hash(k, 6) * 10); for (let x = x0; x < x0 + 3; x++) P(x, y, glint); }
      const rx = phase === 'night' ? 36 : phase === 'day' ? 37 : 38, rc = phase === 'night' ? '#f4ecc8' : '#ffd890';
      for (let y = wl + 1; y < bot; y += 2) { P(rx - 1, y, rc); P(rx + 1, y + 1, rc); } // ayın ya da güneşin sudaki yansıması
      for (const sx of [wx + 1, wx + 3, wx + 4]) for (let y = bot - 5 - (sx % 3); y < bot; y++) P(sx, y, '#141a24'); // sazlar
    } else if (view === 'orman') {
      const far = ['#141a34', '#3a2438', '#4a6a5a'][sh], near = ['#0a1018', '#1a1020', '#2a4a3a'][sh];
      const tree = (tx, top, col) => { for (let y = top; y < bot; y++) { const half = Math.min(4, Math.floor((y - top) / 2)); for (let x = tx - half; x <= tx + half; x++) P(x, y, col); } };
      for (let k = 0; k < 7; k++) tree(wx + 2 + k * 5, bot - 16 - Math.floor(hash(k, 3) * 6), far);
      for (let k = 0; k < 5; k++) tree(wx + 4 + k * 7 + Math.floor(hash(k, 5) * 2), bot - 10 - Math.floor(hash(k, 7) * 5), near);
    } else if (view === 'dag') {
      const rock = ['#2a3058', '#5a3a5a', '#6a7a9a'][sh], rockD = ['#1e2242', '#422a44', '#4e5a78'][sh], snow = ['#b8c4e8', '#f0d0c8', '#ffffff'][sh];
      const peak = (cx, top) => { for (let y = top; y < bot; y++) for (let x = cx - (y - top); x <= cx + (y - top); x++) P(x, y, y - top < 4 ? snow : x > cx ? rockD : rock); };
      peak(wx + 26, wy + 26); peak(wx + 8, wy + 30); peak(wx + 18, wy + 22);
      for (let x = wx; x < wx + ww; x++) for (let y = bot - 3 - Math.floor(hash(x, 2) * 2); y < bot; y++) P(x, y, S.hill); // etekler
    } else if (view === 'deniz') {
      const sea = ['#141c44', '#3a2448', '#2e5a98'][sh], glint = ['#3a4a8a', '#e09a6a', '#9ccaf0'][sh], hz = wy + 36;
      for (let y = hz; y < bot; y++) for (let x = wx; x < wx + ww; x++) P(x, y, sea);
      for (let k = 0; k < 9; k++) { const x0 = wx + 1 + Math.floor(hash(k, 14) * 28), y = hz + 2 + Math.floor(hash(k, 16) * 11); for (let x = x0; x < x0 + 3; x++) P(x, y, glint); }
      for (let y = bot - 6; y < bot; y++) for (let x = wx + 22 - (y - bot + 6); x < wx + ww; x++) P(x, y, S.hill); // kayalık
      const lx = wx + 27; // kırmızı-beyaz deniz feneri (ışığı dinamik yanıp söner)
      for (let y = hz - 8; y < bot - 5; y++) { P(lx, y, (y >> 1) % 2 ? '#e8e0d8' : '#c04a4a'); P(lx + 1, y, (y >> 1) % 2 ? '#c8c0b8' : '#9a3a3a'); }
      P(lx, hz - 10, '#3a3444'); P(lx + 1, hz - 10, '#3a3444'); P(lx, hz - 9, '#ffe08a'); P(lx + 1, hz - 9, '#ffe08a');
    } else { // uzak kale silüeti
      for (let x = wx; x < wx + ww; x++) {
        const hgt = 4 + Math.floor(hash(x, 3) * 3) + ((x > 20 && x < 24) ? 8 : 0) + ((x > 32 && x < 35) ? 6 : 0);
        for (let y = wy + wh - hgt; y < wy + wh; y++) if (inArch(x, y, wx, wy, ww, wh)) px(c, x, y, 1, 1, S.hill);
      }
      px(c, 21, wy + wh - 14, 4, 2, S.hill); px(c, 22, wy + wh - 16, 2, 2, S.hill);
      if (phase !== 'day') { px(c, 22, wy + wh - 9, 1, 1, '#ffd46b'); px(c, 33, wy + wh - 7, 1, 1, '#ffd46b'); }
    }
    // Pencere kayıtları ve pervaz
    px(c, wx + ww / 2 - 1, wy, 2, wh, '#6b4a2f');
    px(c, wx, wy + 30, ww, 2, '#6b4a2f');
    px(c, wx - 4, wy + wh + 1, ww + 8, 3, '#7a5636');
    px(c, wx - 4, wy + wh + 1, ww + 8, 1, sea === 'winter' ? '#eef4ff' : '#8f6a45'); // kışın pervazda kar
    if (sea === 'pumpkin') { // pervazda balkabağı
      const bx = wx + ww - 9, by = wy + wh - 5;
      px(c, bx + 1, by, 6, 6, '#e07a2a'); px(c, bx, by + 1, 8, 4, '#e07a2a');
      px(c, bx + 3, by, 1, 6, '#b85a1a'); px(c, bx + 5, by + 1, 1, 4, '#b85a1a');
      px(c, bx + 3, by - 2, 2, 2, '#4a7a3a');
    }

    // Yıldızlar (kayıtlara ve aya denk gelmeyenler)
    stars = [];
    for (let i = 0; i < 40 && stars.length < 14; i++) {
      const x = wx + 1 + Math.floor(hash(i, 11) * (ww - 2));
      const y = wy + 1 + Math.floor(hash(i, 23) * 26);
      if (!inArch(x, y, wx, wy, ww, wh)) continue;
      if (Math.abs(x - (wx + ww / 2)) < 2 || y >= wy + 29) continue;
      if ((x - 36) ** 2 + (y - 26) ** 2 < 49) continue;
      stars.push({ x, y, p: hash(i, 5) * 6 });
    }

    // Bina sancağı
    px(c, 70, 5, 20, 2, '#8a6a3a');
    px(c, 72, 7, 16, 33, house.a);
    px(c, 72, 7, 1, 33, house.b); px(c, 87, 7, 1, 33, house.b);
    for (let k = 0; k < 6; k++) {
      px(c, 72, 40 + k, 7 - k, 1, house.a);
      px(c, 81 + k, 40 + k, 7 - k, 1, house.a);
    }
    // Arma: küçük kalkan
    px(c, 76, 16, 8, 8, house.b);
    px(c, 77, 24, 6, 2, house.b); px(c, 78, 26, 4, 1, house.b);
    px(c, 77, 17, 6, 6, house.a);
    px(c, 79, 18, 2, 5, house.b); px(c, 78, 19, 4, 1, house.b);

    // Kitaplık
    const bx = 114, by = 26;
    px(c, bx, by, 38, 66, '#5a3a24');
    px(c, bx + 2, by + 2, 34, 62, '#24170e');
    // Kitaplar senin çalışmanla dolar: her 2 saat odak bir kitap; her 10. kitap altın sırtlı, her 25. kitap ışıldar.
    // Raflar yukarıdan aşağı, soldan sağa dolar; dolunca fazlası kitaplığın üstüne yığılır.
    const bookCols = ['#7a2a2a', '#2a4a7a', '#2a6a4a', '#7a6a2a', '#5a2a6a', '#8a4a2a', '#3a3a5a'];
    let n = 0;
    bookGlows = [];
    for (let s = 0; s < 4; s++) {
      const floorY = by + 2 + 15 * s + 13;
      let x = bx + 3;
      let i = 0;
      while (x < bx + 34 && n < books) {
        const r = hash(s * 31 + i, 9);
        const bw = 2 + Math.floor(r * 3);
        const bh = 8 + Math.floor(hash(i, s + 2) * 5);
        if (x + bw > bx + 35) break;
        if (hash(i + 3, s * 7) < 0.1) { x += 3; i++; continue; } // boşluk
        n++;
        const gold = n % 10 === 0, glow = n % 25 === 0;
        px(c, x, floorY - bh, bw, bh, glow ? '#5a3e9a' : gold ? '#c9a24a' : bookCols[Math.floor(hash(i, s * 13) * bookCols.length)]);
        px(c, x, floorY - bh + 2, bw, 1, glow ? '#c8b8ff' : gold ? '#fff0a0' : '#c9a24a');
        if (gold && !glow) px(c, x, floorY - bh + bh - 3, bw, 1, '#fff0a0');
        if (glow) bookGlows.push([x + (bw >> 1), floorY - bh]);
        x += bw + (r > 0.85 ? 1 : 0);
        i++;
      }
      px(c, bx, floorY, 38, 2, '#6a452b');
    }
    for (let k = 0; k < Math.min(3, books - n); k++) { // raflar dolunca üstte, baykuşun öbür yanında yatay kitap yığını
      const w = 12 - (k % 2) * 2, x = bx + 22 + (k % 2), y = by - 3 - k * 3;
      px(c, x, y, w, 3, bookCols[(k * 3) % bookCols.length]); px(c, x + 2, y + 1, w - 4, 1, '#c9a24a');
    }
    if (books < 3) { // daha yeni başlayan kitaplıkta köşede örümcek ağı
      const cx = bx + 2, cy = by + 2;
      for (let k = 0; k < 7; k++) { px(c, cx + k, cy, 1, 1, '#5a5266'); px(c, cx, cy + k, 1, 1, '#5a5266'); px(c, cx + k, cy + k, 1, 1, '#4a4456'); }
      for (let k = 0; k < 5; k++) { px(c, cx + 4, cy + k, 1, 1, '#4a4456'); px(c, cx + k, cy + 4, 1, 1, '#4a4456'); }
    }

    // 5. sınıf ödülü: çerçeveli yıldız haritası (takımyıldız çizgileriyle)
    if (chart) {
      px(c, 93, 27, 18, 16, '#8a6a3a'); px(c, 94, 28, 16, 14, '#1c2450');
      px(c, 93, 27, 18, 1, '#a8845f');
      const st = [[96, 31], [100, 33], [104, 30], [107, 35], [103, 38], [98, 39]];
      for (let i = 0; i < st.length - 1; i++) {
        const [x0, y0] = st[i], [x1, y1] = st[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let k = 1; k < n; k++) px(c, Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), 1, 1, '#4a5a9a');
      }
      for (const [x, y] of st) px(c, x, y, 1, 1, '#fff6c0');
      px(c, 108, 29, 1, 1, '#9fb0e8'); px(c, 95, 36, 1, 1, '#9fb0e8');
    }

    }
    // Zemin
    px(c, 0, 92, W, 28, th.floor);
    for (let y = 92; y < H; y += 6) {
      px(c, 0, y, W, 1, th.fl);
      const off = Math.floor(hash(y, 1) * 30);
      for (let x = off; x < W; x += 40) px(c, x, y, 1, 6, th.fl);
    }
    px(c, 0, 89, W, 3, th.edge);

    if (bare) return;
    // Halı (bina renklerinde)
    px(c, 26, 103, 108, 12, house.b);
    px(c, 24, 105, 112, 8, house.b);
    px(c, 28, 105, 104, 8, house.a);
    px(c, 26, 107, 108, 4, house.a);
    for (let x = 34; x < 128; x += 8) px(c, x, 108, 3, 2, house.b);
    outlineProps(c);
  }

  // Ortak çizim tarzı: pencere, sancak, kitaplık, harita ve halının çevresine karakterlerdeki gibi koyu dış hat.
  // Yalnız duvar ve zeminden oluşan bir kopya ile karşılaştırılıp farklı olan pikseller "eşya" sayılır.
  function outlineProps(c) {
    const base = document.createElement('canvas');
    base.width = W; base.height = H;
    buildBg(base.getContext('2d'), true);
    const b = base.getContext('2d').getImageData(0, 0, W, H).data, img = c.getImageData(0, 0, W, H), d = img.data;
    const mask = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) { const k = i * 4; if (d[k] !== b[k] || d[k + 1] !== b[k + 1] || d[k + 2] !== b[k + 2]) mask[i] = 1; }
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (mask[i]) continue;
      const a = mask[i - W] ? 0.5 : mask[i - 1] || mask[i + 1] ? 0.32 : mask[i + W] ? 0.16 : 0; // alt koyu, üst hafif
      if (!a) continue;
      const k = i * 4;
      d[k] = d[k] * (1 - a) + 30 * a; d[k + 1] = d[k + 1] * (1 - a) + 22 * a; d[k + 2] = d[k + 2] * (1 - a) + 38 * a;
    }
    c.putImageData(img, 0, 0);
  }

  // ---------- Dinamik parçalar ----------
  // Kışın pencerenin ardında kar yağar
  function drawSnow() {
    const { x: wx, y: wy, w: ww, h: wh } = WIN;
    for (let i = 0; i < 16; i++) {
      const x = Math.round(wx + hash(i, 7) * ww + Math.sin(t * 0.9 + i) * 1.5);
      const y = Math.round(wy + ((t * (5 + hash(i, 3) * 4) + hash(i, 9) * wh) % wh));
      if (inArch(x, y, wx, wy, ww, wh) && Math.abs(x - (wx + ww / 2 - 0.5)) > 1 && y !== wy + 30 && y !== wy + 31) px(ctx, x, y, 1, 1, '#f4f8ff');
    }
  }

  // Deniz feneri gece ve akşam yanıp söner; ışıldayan kitaplar pırıldar
  function drawRoomFx() {
    if (view === 'deniz' && !skyKey.startsWith('day') && Math.sin(t * 2.5) > 0) {
      const lx = WIN.x + 27, ly = WIN.y + 27;
      for (let k = 1; k < 9; k++) if (inArch(lx - k, ly, WIN.x, WIN.y, WIN.w, WIN.h)) { ctx.globalAlpha = 0.6 - k * 0.06; px(ctx, lx - k, ly, 1, 1, '#ffe8a0'); }
      ctx.globalAlpha = 1; px(ctx, lx, ly, 2, 1, '#fff8d0');
    }
    for (const [x, y] of bookGlows) if (Math.sin(t * 3 + x) > 0.4) { px(ctx, x, y - 1, 1, 1, '#e8dcff'); px(ctx, x - 1, y - 2, 1, 1, '#b8a8ff'); }
  }

  // Kış Şenliği: duvarın üstünde ışıklı çelenk, sağ köşede süslü küçük ağaç ve dibinde hediyeler
  function drawFestRoom() {
    if (fest !== 'kis') return;
    const LIGHTS = ['#ff6a6a', '#ffd46b', '#7ad0ff', '#9aff8a'];
    for (let x = 0; x < W; x++) {
      const y = 1 + Math.round(Math.abs(Math.sin(x / 20 * Math.PI)) * 4);
      px(ctx, x, y, 1, 2, x % 3 ? '#2e6a3a' : '#3e8a4a');
      if (x % 20 === 10 && Math.sin(t * 3 + x) > -0.2) px(ctx, x, y + 2, 1, 2, LIGHTS[(x / 20 | 0) % 4]);
      if (x % 40 === 0) { px(ctx, x - 2, y - 1, 2, 2, '#c83a3a'); px(ctx, x + 1, y - 1, 2, 2, '#c83a3a'); px(ctx, x, y, 1, 3, '#a02a2a'); }
    }
    const chest = items.includes('chest'), X = chest ? 152 : 150, B = 112; // ağacın ortası ve dibi (sandık varsa köşeye kayar)
    px(ctx, X - 3, B - 5, 6, 5, '#8a3a2a'); px(ctx, X - 3, B - 5, 6, 1, '#c9a24a'); px(ctx, X - 1, B - 8, 2, 3, '#4a3424');
    for (let k = 0; k < 4; k++) {
      const top = B - 34 + k * 6, wdt = 2 + k * 2;
      for (let r = 0; r < 7; r++) {
        const half = Math.min(wdt, 1 + Math.floor(r * wdt / 5));
        px(ctx, X - half - 1, top + r, half * 2 + 2, 1, '#102018');
        px(ctx, X - half, top + r, half * 2, 1, r < 2 ? '#3e7a4a' : '#2a5a3a');
        px(ctx, X - half, top + r, Math.max(1, half - 1), 1, '#4e8a58');
      }
    }
    [[-3, -24, '#c83a3a'], [3, -19, '#e3b23c'], [-5, -14, '#3a6ac8'], [4, -11, '#c83a3a']].forEach(([dx, dy, col]) => px(ctx, X + dx, B + dy, 2, 2, col));
    [[-2, -28], [2, -22], [-4, -17], [5, -15], [0, -12], [-6, -10]].forEach(([dx, dy], i) => {
      if (Math.sin(t * 3 + i * 1.9) > -0.2) px(ctx, X + dx, B + dy, 1, 1, LIGHTS[i % 4]);
    });
    px(ctx, X - 1, B - 38, 2, 4, '#ffe890'); px(ctx, X - 2, B - 37, 4, 2, '#ffe890'); // yıldız
    const gx = chest ? X - 3 : X - 9; // hediyeler (sandık varsa ağacın dibine toplanır)
    px(ctx, gx, B - 4, 5, 4, '#3a6ac8'); px(ctx, gx + 2, B - 4, 1, 4, '#e3b23c'); px(ctx, X + 4, B - 3, 4, 3, '#c83a3a'); px(ctx, X + 5, B - 3, 1, 3, '#e3b23c');
  }

  function drawStars() {
    if (skyKey.startsWith('day') || skyKey.startsWith('dusk')) return; // yıldızlar sadece gece
    for (const s of stars) {
      const v = Math.sin(t * 2 + s.p);
      if (v > -0.3) px(ctx, s.x, s.y, 1, 1, v > 0.6 ? '#ffffff' : '#9fb0e8');
    }
  }

  function drawCandle({ x, y, p }) { // havada süzülen mum: eriyen damla, titrek alev, yumuşak hale
    const yy = y + Math.round(Math.sin(t * 1.5 + p) * 1.5), f = hash(Math.floor(t * 8), Math.floor(p * 10)) > 0.5;
    ctx.fillStyle = 'rgba(255,200,110,0.07)';
    ctx.fillRect(x - 5, yy - 8, 13, 11); ctx.fillRect(x - 3, yy - 10, 9, 15); ctx.fillRect(x - 1, yy - 7, 5, 6);
    px(ctx, x, yy, 3, 7, '#efe6cf'); px(ctx, x + 2, yy, 1, 7, '#cfc3a5'); px(ctx, x, yy + 1, 1, 3, '#fff8e6');
    px(ctx, x - 1, yy, 1, 1, '#efe6cf'); px(ctx, x + 3, yy, 1, 2, '#e4d8bc'); px(ctx, x + 3, yy + 2, 1, 1, '#cfc3a5'); // eriyen mum
    px(ctx, x + 1, yy - 1, 1, 1, '#3a2a1a'); // fitil
    px(ctx, x + 1, yy - 3, 1, 2, '#ffb347'); px(ctx, f ? x : x + 2, yy - 2, 1, 1, '#ff8a3c'); // alev
    px(ctx, x + 1, yy - 2, 1, 1, '#fff2b0'); if (f) px(ctx, x + 1, yy - 4, 1, 1, '#ffe08a');
  }

  // ---------- Kıyafetler ----------
  // pal: karakter paletinin üzerine yazılan renkler, rows: sprite satırı değişimleri,
  // sleeve: masadaki kol rengi, fx: kıyafete özel küçük efekt
  const CAT_BEANIE = {
    0: '..........................',
    1: '..........................',
    2: '..........................',
    3: '....KK..............KK....',
    4: '....KPK............KPK....',
    5: '...KHPHK..........KHPHK...',
    6: '...KHPHHKKKKKKKKKKHHPHK...',
    7: '...KHHHHHHHHHHHHHHHHHHK...',
    8: '..KHHHHhHHHHHHHHHHhHHHHK..',
    9: '..KHHHHHHHHHHHHHHHHHHHHK..',
    10: '..KHHHHHHHHHHHHHHHHHHHHK..',
    11: '..KCcCcCcCcCcCcCcCcCcCcK..',
    12: '..KcCcCcCcCcCcCcCcCcCcCK..',
    13: '...KKKKKKKKKKKKKKKKKKKK...',
  };
  const GOLD_BRIM = { 13: '..KggggggggggggggggggggK..' };
  const OUTFITS = {
    klasik:   {},
    gece:     { pal: { H: '#1f2d66', h: '#3b56a8', O: '#18224f' }, sleeve: '#26357a', fx: 'stars' },
    orman:    { pal: { H: '#2e5a32', h: '#4a8a4a', O: '#23432a' }, sleeve: '#2f5a38' },
    kabak:    { pal: { H: '#e07a20', h: '#f5a547', O: '#3a2a1a' }, sleeve: '#4a3622' },
    kraliyet: { pal: { H: '#4a2a7a', h: '#7a52b8', O: '#3a2060', g: '#e3b23c' }, sleeve: '#4a2c78', rows: GOLD_BRIM },
    kar:      { pal: { H: '#dde6f2', h: '#ffffff', O: '#b8c8e0', K: '#4a5a7a' }, sleeve: '#c8d6ea', fx: 'snow' },
    // Sınıf atlayınca açılanlar (dükkanda satılmaz)
    bilgin:   { pal: { H: '#2a5a5a', h: '#4a8a80', O: '#20463f' }, sleeve: '#2a5650' },
    cicek:    { pal: { H: '#e88aa8', h: '#ffc0d4', O: '#3e7a42' }, sleeve: '#4a8a4a', fx: 'petals' }, // etkinlik ödülleri
    baykus:   { pal: { H: '#5a4030', h: '#8a6a4a', O: '#3a2a20', g: '#e3b23c' }, sleeve: '#4a3626', rows: GOLD_BRIM, fx: 'stars' },
    cadi:     { pal: { H: '#2a1a3a', h: '#5a3a7a', O: '#1e1428', g: '#7ae07a' }, sleeve: '#2e2040', rows: GOLD_BRIM },
    ayaz:     { pal: { H: '#2a6a8a', h: '#5aa8c8', O: '#1e4a62', g: '#e8f4ff' }, sleeve: '#2a5a78', rows: GOLD_BRIM, fx: 'snow' }, // Kış Şenliği
    kidemli:  { pal: { H: '#6a2a3a', h: '#9a4a5a', O: '#4a2030', g: '#e3b23c' }, sleeve: '#5a2632', rows: GOLD_BRIM },
    mezun:    { pal: { H: '#2a2632', h: '#4a4458', O: '#1e1a26', g: '#e3b23c' }, sleeve: '#2a2632', rows: GOLD_BRIM, fx: 'stars' },
    kedi:     { pal: { H: '#efe6d6', h: '#ffffff', P: '#f0a0b0', O: '#6a5a8a' }, sleeve: '#7a6a9a', rows: CAT_BEANIE,
                starSpots: [[7, 9], [12, 8], [17, 9], [10, 10], [15, 10]] },
  };
  const outfit = id => OUTFITS[id] || OUTFITS.klasik;

  function drawCharacter(worn = own.items, outfitId = look.outfit, ox = meX(), lk = look, phase = 0) {
    const of = outfit(outfitId);
    const pal = {
      K: '#1e1726', H: '#2b2540', h: '#453b6b',
      C: HOUSES[lk.house].a, c: HOUSES[lk.house].b,
      R: HAIR[lk.hair], S: SKIN[lk.skin], s: shade(SKIN[lk.skin]),
      E: '#1a1420', B: '#f0a0a0', O: '#221d33', W: '#ffffff', M: '#8a3a3a',
      ...of.pal,
    };
    const blink = state !== 'break' && ((t + phase) % 3.3) < 0.15;
    const closed = !iconMode && (state === 'break' || blink);
    const bob = state === 'focus' && !iconMode ? Math.round(Math.sin((t + phase) * 3) * 0.5 + 0.5) : 0;
    const oy = 46 + bob;
    const short = lk.hairStyle === 'kisa';
    sprite(ctx, CHAR, pal, ox, oy, { ...of.rows, ...(short ? SHORT_HAIR : null), ...(closed ? (short ? EYES_CLOSED_SHORT : EYES_CLOSED) : null) });
    if (of.fx === 'stars') {
      [[13, 4], [11, 7], [16, 9], [6, 12], [19, 12], [4, 31], [21, 30], [15, 32]].forEach(([x, y], i) => {
        if (iconMode || Math.sin(t * 2.5 + i * 2.3) > 0.2) px(ctx, ox + x, oy + y, 1, 1, '#ffe9a0');
      });
    }
    if (of.fx === 'snow' || of.fx === 'petals') {
      for (let i = 0; i < 9; i++) {
        const fy = iconMode ? (i * 11) % 30 : (t * 5 + i * 7.3) % 32;
        const side = i % 3, sx = side === 0 ? 1 + (i % 4) : side === 1 ? 21 + (i % 4) : 9 + (i * 5) % 9; // sol, sağ, şapka
        const fx = sx + Math.round(Math.sin(t * 1.5 + i) * 1.2);
        if (side === 2 && fy > 9) continue; // ortadakiler şapkada erir, yüze düşmez
        ctx.globalAlpha = 0.85;
        px(ctx, ox + fx, oy - 2 + Math.round(fy), 1, 1, of.fx === 'petals' ? (i % 2 ? '#ffb0d0' : '#ffe0ec') : '#ffffff');
      }
      ctx.globalAlpha = 1;
    }
    for (const id of worn) if (ITEMS[id]?.layer === 'char') ITEMS[id].draw(ox, oy, of);
  }

  function outfitIcon(id) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const saved = ctx;
    ctx = c.getContext('2d');
    iconMode = true;
    drawCharacter([], id);
    iconMode = false;
    ctx = saved;
    const out = document.createElement('canvas');
    out.width = 30; out.height = 34;
    out.getContext('2d').drawImage(c, 65, 46, 30, 34, 0, 0, 30, 34);
    return out.toDataURL();
  }

  // ---------- Dükkan eşyaları ----------
  // layer: 'back' = karakterden önce, 'char' = karakterin üstüne, 'front' = masadan sonra
  // box: dükkan ikonunun sahneden kırpılacağı alan [x, y, w, h]
  const PORTRAIT = [
    '......P.....',
    '.....PP.....',
    '....PPPP....',
    '...PPPPPP...',
    '..PPPPPPPP..',
    '.PPPPPPPPPP.',
    '...SSSSSS...',
    '...SESSES...',
    '...SSSSSS...',
    '..WSSWWSSW..',
    '..WWWWWWWW..',
    '...WWWWWW...',
    '..RWWWWWWR..',
    '.RRRWWWWRRR.',
    'RRRRRWWRRRRR',
    'RRRRRRRRRRRR',
  ];
  const CAT = [ // oturan kara kedi: pembe kulak içi, sarı gözler, bina renginde tasma, kıvrık kuyruk
    '.K.....K....',
    '.KK...KK....',
    '.KpK.KpK....',
    '.KKKKKKK....',
    'KKYeKKYeK...',
    'KkKKpKKKK...',
    '.KKKKKKK....',
    '..KccccK....',
    '.KKkKKKKK.KK',
    '.KkKKKKKKK.K',
    '.KKKKKKKKKKK',
    '.KK.KK.KKK..',
  ];
  const CAT_TAIL = { 8: '.KKkKKKKKKK.', 9: '.KkKKKKKKKKK' }; // kuyruk iner
  const DRAGON = [
    '...h..h.........',
    '...Kh.hK...K....',
    '..KGGGGGK.KWK...',
    '.KGEeGGGKKWwWK..',
    'KGGGGGGGKWwKwWK.',
    'KnGGGGGKWwK.KwK.',
    '.KKKGGGKwK...K..',
    '...KGGGGK.......',
    '..KGLLGGGK......',
    '..KGLLLGGGK.....',
    '..KGLLLGGGGK..KK',
    '..KGGLGGGGGKKKGK',
    '..KgGGGGGgKGGKK.',
    '.KggKKKKggKKK...',
    '.KKK....KKK.....',
  ];
  const DRAGON_SLEEP = { 3: '.KGKKGGGKKWwWK..' }; // göz kapalı
  const GHOST = [
    '...GGGGG...',
    '..GGGGGGG..',
    '.GGGGGGGGG.',
    '.GGEGGGEGG.',
    '.GGEGGGEGG.',
    '.GBGGoGGBG.',
    'RRRRRRRRRRR',
    '.RrRrRrRrR.',
    'gGGGGGGGGGg',
    'GgGGGGGGGgG',
    '.GGGGGGGGG.',
    '..GGG.GGG..',
    '...G...G...',
  ];
  const BOOK = [ // kanat çırpan büyü kitabı: koyu bordo cilt, altın köşeler, sararmış sayfalar
    ['C.........C', 'CC.......CC', 'gCCW...WCCg', '.CCWWwWWCC.', '..CCWWWCC..', '...CCgCC...'],
    ['...........', '...........', 'gCCWWwWWCCg', '.CCCWWWCCC.', '..gCCCCCg..', '...........'],
    ['...CCgCC...', '..CCWWWCC..', '.CCWWwWWCC.', 'gCCW...WCCg', 'CC.......CC', 'C.........C'],
  ];
  const EXTRA_CANDLES =[{ x: 8, y: 2, p: 2.2 }, { x: 108, y: 2, p: 5.1 }, { x: 111, y: 30, p: 0.9 }]; // üçüncüsü saat ile kitaplık arasında (karakterin yanında kalabalık etmesin)

  const ITEMS = {
    glasses: {
      layer: 'char', withChar: true, box: [71, 63, 18, 8],
      draw(ox, oy) {
        const g = '#d9b04a';
        for (const lx of [6, 16]) {
          px(ctx, ox + lx, oy + 19, 4, 1, g); px(ctx, ox + lx, oy + 23, 4, 1, g);
          px(ctx, ox + lx, oy + 20, 1, 3, g); px(ctx, ox + lx + 3, oy + 20, 1, 3, g);
        }
        px(ctx, ox + 10, oy + 20, 6, 1, g);
      },
    },
    starhat: {
      layer: 'char', withChar: true, box: [67, 46, 26, 14],
      draw(ox, oy, of = {}) {
        const spots = of.starSpots || [[13, 4], [12, 5], [11, 7], [16, 8], [5, 12], [12, 12], [20, 12]];
        spots.forEach(([x, y], i) => {
          if (Math.sin(t * 3 + i * 1.7) > -0.4) px(ctx, ox + x, oy + y, 1, 1, '#ffe9a0');
        });
      },
    },
    painting: {
      layer: 'back', box: [50, 26, 20, 26],
      draw() {
        px(ctx, 51, 27, 18, 22, '#1e1726');
        px(ctx, 52, 28, 16, 20, '#c9a24a'); px(ctx, 52, 28, 16, 1, '#ffe08a');
        px(ctx, 53, 29, 14, 18, '#8a6a3a');
        px(ctx, 54, 30, 12, 16, '#23382c');
        for (const [cx, cy] of [[51, 27], [67, 27], [51, 47], [67, 47]]) px(ctx, cx, cy, 2, 2, '#ffe08a'); // süslü köşeler
        const blink = (t % 6.5) < 0.2;
        const lookLeft = Math.floor(t / 4) % 3 === 1;
        const eyes = blink ? '...SSSSSS...' : lookLeft ? '...ESSESS...' : null;
        sprite(ctx, PORTRAIT, { P: '#5a3a8a', S: '#e8c4a0', E: '#1a1420', W: '#eeeeee', R: '#3a2a6a' }, 54, 30, eyes ? { 7: eyes } : null);
        px(ctx, 57, 49, 6, 2, '#1e1726'); px(ctx, 57, 49, 6, 1, '#c9a24a'); // isim plakası
      },
    },
    broom: {
      layer: 'back', box: [2, 61, 39, 19],
      draw() {
        // Pencerenin altında, kazanın üstünde hafifçe eğik süzülen uçan süpürge: boğumlu tahta sap, altın bağlı dolgun çalı demeti.
        // Duvarın kenarına değmesin diye biraz içeride; çalıların ucu düz kesik değil, tek tek çöplerle dağınık biter.
        const b = iconMode ? 0 : Math.round(Math.sin(t * 1.6) * 1.2), K = '#1e1726', O = 5; // O: soldan boşluk
        const hy = x => 72 - Math.round((x - O - 12) * 0.16) + b; // sap sağa doğru hafifçe yükselir
        for (let x = O + 12; x <= 37; x++) { // sap
          const y = hy(x) - (x >= 36 ? 1 : 0); // ucu hafif kıvrık
          px(ctx, x, y - 1, 1, 4, K);
          px(ctx, x, y, 1, 1, x % 7 === 3 ? '#8a5a34' : '#c8925a'); px(ctx, x, y + 1, 1, 1, x % 7 === 3 ? '#5a3820' : '#8a5a34');
        }
        const ty = hy(37) - 1; px(ctx, 38, ty - 1, 1, 3, K); px(ctx, 37, ty - 1, 1, 1, K); px(ctx, 37, ty, 1, 1, '#d8a46a'); // yuvarlak sap ucu
        const strand = (yy, x) => { const c = ((yy + x) % 3 + 3) % 3; return c === 0 ? '#8a6a2a' : c === 1 ? '#d8b860' : '#b8923a'; };
        for (let i = 1; i <= 12; i++) { // çalı demeti: bağdan sola doğru açılır, ucu biraz aşağı sarkar
          const x = O + i, k = 12 - i, half = 2 + Math.round(k * 0.45), cy = hy(O + 12) + Math.round(k * 0.18);
          if (k < 9) {
            px(ctx, x, cy - half - 1, 1, half * 2 + 3, K);
            for (let yy = -half; yy <= half; yy++) px(ctx, x, cy + yy, 1, 1, strand(yy, x));
          } else { // en uçtaki üç sıra: her çöp farklı uzunlukta biter, uç dağınık görünür
            for (let yy = -half; yy <= half; yy++) {
              const len = ((yy * 7 + 30) % 4 + 4) % 4; // bu çöp uca kaç sıra daha uzanır (0-3)
              if (k - 9 < len) { px(ctx, x, cy + yy, 1, 1, strand(yy, x)); if (k - 9 === len - 1) px(ctx, x - 1, cy + yy, 1, 1, K); }
              else if (k - 9 === len) px(ctx, x, cy + yy, 1, 1, K);
            }
            px(ctx, x, cy - half - 1, 1, 1, K); px(ctx, x, cy + half + 1, 1, 1, K);
          }
        }
        const cy0 = hy(O + 12) + 2; px(ctx, O - 1, cy0 + 3, 1, 1, '#b8923a'); px(ctx, O - 1, cy0 - 4, 1, 1, '#d8b860'); // tek tük çöpler
        for (const bx of [O + 11, O + 13]) { px(ctx, bx, hy(bx) - 3, 1, 7, K); px(ctx, bx, hy(bx) - 2, 1, 5, '#c9a24a'); } // altın bağlar
        if (!iconMode) { // demetin arkasından dökülen ışıltılar
          for (let i = 0; i < 3; i++) {
            const k = (t * 0.7 + i / 3) % 1;
            ctx.globalAlpha = 1 - k;
            px(ctx, Math.round(O + 2 + i * 3 - k * 2), Math.round(hy(O + 12) + 4 + k * 8), 1, 1, i % 2 ? '#ffe9a0' : '#c7b5ff');
            ctx.globalAlpha = 1;
          }
        }
      },
    },
    cauldron: {
      layer: 'back', box: [2, 78, 26, 30],
      draw() {
        const cx = 5, cy = 91;
        ctx.fillStyle = 'rgba(90,219,106,0.07)';
        ctx.fillRect(cx + 1, cy - 6, 18, 6);
        ctx.fillRect(cx + 4, cy - 10, 12, 10);
        px(ctx, cx + 2, cy - 1, 16, 2, '#5adb6a');
        px(ctx, cx + 4, cy - 1, 4, 1, '#8af09a');
        px(ctx, cx, cy + 1, 20, 2, '#3a3a4a');
        px(ctx, cx, cy + 3, 20, 7, '#1e1e26');
        px(ctx, cx + 1, cy + 10, 18, 2, '#1e1e26');
        px(ctx, cx + 3, cy + 12, 14, 1, '#1e1e26');
        px(ctx, cx + 3, cy + 4, 1, 5, '#3e3e4e');
        px(ctx, cx + 3, cy + 13, 2, 2, '#1e1e26'); px(ctx, cx + 15, cy + 13, 2, 2, '#1e1e26');
        const f = Math.floor(t * 8) % 2;
        px(ctx, cx + 7 + f, cy + 13, 2, 2, '#ff9a3c'); px(ctx, cx + 11 - f, cy + 13, 2, 2, '#ffd46b');
        for (let i = 0; i < 3; i++) {
          const k = (t * 0.7 + i / 3) % 1;
          ctx.globalAlpha = 1 - k;
          px(ctx, cx + 5 + i * 4 + Math.round(Math.sin(t * 4 + i)), cy - 2 - Math.round(k * 10), 2, 2, '#8af09a');
          ctx.globalAlpha = 1;
        }
      },
    },
    candles: {
      layer: 'back', box: [57, 50, 13, 15],
      draw() { if (iconMode) { drawCandle({ x: 59, y: 56, p: 0 }); drawCandle({ x: 65, y: 53, p: 1 }); } else EXTRA_CANDLES.forEach(drawCandle); },
    },
    crystal: {
      layer: 'front', box: [54, 65, 14, 16],
      draw() {
        if (duo()) { ctx.save(); ctx.translate(-16, -9); }
        const pulse = iconMode ? 0.6 : (Math.sin(t * 1.6) + 1) / 2;
        if (!iconMode) { // kürenin çevresinde yuvarlak hale
          ctx.globalAlpha = 0.12 + 0.12 * pulse;
          for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (x * x + y * y <= 34) px(ctx, 61 + x, 72 + y, 1, 1, '#a890ff');
          ctx.globalAlpha = 1;
        }
        // kaide, boyun ve pençeler kürenin ortasına (x = 61) göre simetrik
        px(ctx, 56, 78, 11, 2, '#1e1726'); px(ctx, 57, 78, 9, 1, '#c9a24a'); px(ctx, 57, 79, 9, 1, '#8a6a3a'); // kaide
        px(ctx, 56, 79, 2, 1, '#c9a24a'); px(ctx, 65, 79, 2, 1, '#c9a24a'); px(ctx, 59, 77, 5, 1, '#a8802a'); // pençeler, boyun
        for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
          const dx = x - 4, dy = y - 4, d = dx * dx + dy * dy;
          if (d > 18) continue;
          if (d > 14) { px(ctx, 57 + x, 68 + y, 1, 1, '#2a2440'); continue; } // cam kenarı
          const swirl = Math.sin(t * 2 + x * 0.8 + y * 0.5 + Math.sin(t + y) * 0.8);
          px(ctx, 57 + x, 68 + y, 1, 1, swirl > 0.55 ? '#e0d4ff' : swirl > -0.1 ? '#a890e8' : d < 5 && pulse > 0.5 ? '#c8b8ff' : '#4a6ab0');
        }
        px(ctx, 59, 70, 2, 1, '#ffffff'); px(ctx, 59, 71, 1, 1, '#ffffff'); // parıltı
        if (duo()) ctx.restore();
      },
    },
    plant: {
      layer: 'front', box: [115, 59, 14, 22],
      draw() {
        if (duo()) { ctx.save(); ctx.translate(2, 0); }
        // Lacivert sırlı saksı, altın kenar ve küçük bir rün
        px(ctx, 117, 73, 10, 2, '#1e1726'); px(ctx, 118, 73, 8, 1, '#c9a24a'); px(ctx, 118, 74, 8, 1, '#3a2a20');
        px(ctx, 118, 75, 8, 5, '#1e1726'); px(ctx, 119, 75, 6, 4, '#2a3a6a'); px(ctx, 119, 75, 1, 4, '#3e5290');
        px(ctx, 121, 76, 2, 1, '#8ab8e8'); px(ctx, 121, 77, 1, 1, '#8ab8e8');
        // Kıvrılarak yükselen koyu saplar ve sivri yapraklar
        const s = Math.round(Math.sin(t * 1.1)), s2 = Math.round(Math.sin(t * 1.1 + 1.3));
        const D = '#1f4a2e', M = '#2f6a3a', L = '#4e8a4e';
        for (let k = 0; k < 9; k++) { px(ctx, 121 + Math.round(Math.sin(k * 0.7) * 1.2) + (k > 5 ? s : 0), 72 - k, 1, 1, M); }
        for (let k = 0; k < 6; k++) { px(ctx, 123 + Math.round(Math.sin(k * 0.9 + 1) * 1) + (k > 3 ? s2 : 0), 72 - k, 1, 1, D); }
        [[118, 70, -1], [124, 69, 1], [119, 66, -1], [125, 66, 1]].forEach(([lx, ly, d], i) => {
          const o = i % 2 ? s2 : s;
          px(ctx, lx + o, ly, 2, 1, M); px(ctx, lx + o + (d > 0 ? 2 : -1), ly - 1, 1, 1, L); px(ctx, lx + o + (d > 0 ? 0 : 1), ly + 1, 1, 1, D);
        });
        // Mor ışık tomurcukları: nabız gibi parlar
        [[121 + s, 62, 0], [124 + s2, 65, 1.7], [118 + s, 64, 3.1]].forEach(([bx, by, ph]) => {
          const g = iconMode ? 1 : (Math.sin(t * 2 + ph) + 1) / 2;
          ctx.globalAlpha = 0.25 + 0.35 * g; px(ctx, bx - 1, by - 1, 4, 4, '#b890ff'); ctx.globalAlpha = 1;
          px(ctx, bx, by, 2, 2, g > 0.5 ? '#e8d8ff' : '#b890ff');
        });
        if (duo()) ctx.restore();
      },
    },
    cat: {
      layer: 'front', box: [104, 95, 14, 14],
      draw() {
        const blink = (t % 5) < 0.2, tail = !iconMode && Math.sin(t * 2) > 0;
        const over = { ...(tail ? CAT_TAIL : {}), ...(blink ? { 4: 'KKKKKKKKK...' } : {}) };
        sprite(ctx, CAT, { K: '#221c2c', k: '#3e3450', Y: '#f0d040', e: '#1a1420', p: '#e08aa0', c: HOUSES[look.house].a }, 105, 96, over);
      },
    },

    // Kış Şenliği ödülü: pencere pervazında atkılı kardan adam (atkı bina renginde)
    snowman: {
      layer: 'back', box: [12, 46, 15, 18],
      draw() {
        const cx = 19, sc = HOUSES[look.house];
        for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 10) px(ctx, cx + x, 59 + y, 1, 1, x + y > 2 ? '#c8d8ec' : '#f4f8ff');
        for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 5) px(ctx, cx + x, 53 + y, 1, 1, x + y > 1 ? '#c8d8ec' : '#f4f8ff');
        px(ctx, cx - 1, 52, 1, 1, '#1c1c2a'); px(ctx, cx + 1, 52, 1, 1, '#1c1c2a');
        px(ctx, cx, 53, 2, 1, '#f08a3a');
        px(ctx, cx - 3, 50, 7, 1, '#1c1c2a'); px(ctx, cx - 2, 47, 5, 3, '#1c1c2a'); px(ctx, cx - 2, 49, 5, 1, sc.a);
        px(ctx, cx - 2, 55, 5, 1, sc.a); px(ctx, cx + 1, 56, 2, 3, sc.a); px(ctx, cx + 1, 58, 2, 1, sc.b);
        px(ctx, cx, 58, 1, 1, '#1c1c2a'); px(ctx, cx, 60, 1, 1, '#1c1c2a');
        px(ctx, cx - 4, 56, 1, 1, '#6b4a2f'); px(ctx, cx - 5, 55, 1, 1, '#6b4a2f'); px(ctx, cx - 6, 54, 1, 1, '#6b4a2f'); px(ctx, cx - 6, 56, 1, 1, '#6b4a2f'); // dallı kollar
        px(ctx, cx + 4, 57, 1, 1, '#6b4a2f'); px(ctx, cx + 5, 56, 1, 1, '#6b4a2f'); px(ctx, cx + 6, 55, 1, 1, '#6b4a2f'); px(ctx, cx + 6, 57, 1, 1, '#6b4a2f');
        px(ctx, cx - 1, 54, 1, 1, '#3a3440'); px(ctx, cx, 55, 1, 1, '#3a3440'); px(ctx, cx + 1, 54, 1, 1, '#3a3440'); // kömür gülümseme
        if (!iconMode && Math.sin(t * 0.8) > 0.7) px(ctx, cx + 3, 46, 1, 1, '#ffffff'); // şapkada kar tanesi
      },
    },

    // Bahar Şenliği ödülü: pencere kemerini saran çiçekli sarmaşık
    celenk: {
      layer: 'back', box: [6, 7, 46, 40],
      draw() {
        const pts = [];
        const add = (x, y) => { const l = pts.at(-1); if (!l || l[0] !== x || l[1] !== y) pts.push([x, y]); };
        for (let y = 44; y > 29; y--) add(9, y);
        for (let a = Math.PI; a <= 2 * Math.PI; a += 0.02) add(Math.round(29 + 19.6 * Math.cos(a)), Math.round(29 + 19.6 * Math.sin(a)));
        for (let y = 29; y <= 44; y++) add(49, y);
        const cols = ['#f080b0', '#fff0a0', '#ffffff', '#ffb0d0'];
        pts.forEach(([x, y], i) => {
          px(ctx, x, y, 1, 1, i % 4 ? '#3e7a42' : '#2e5e34');
          if (i % 7 === 3) { px(ctx, x + (i % 2 ? 1 : -1), y + 1, 1, 1, '#6ab06a'); px(ctx, x + (i % 2 ? 2 : -2), y + 1, 1, 1, '#4e9a52'); }
          if (i % 11 === 6) px(ctx, x + (i % 2 ? -1 : 1), y - 1, 1, 1, '#8ac878');
          if (i % 7 === 0) {
            const c = cols[Math.floor(i / 7) % 4], open = iconMode || Math.sin(t * 1.5 + i) > -0.6;
            if (open) { px(ctx, x - 1, y, 3, 1, c); px(ctx, x, y - 1, 1, 3, c); }
            px(ctx, x, y, 1, 1, open ? '#e3b23c' : c);
          }
        });
      },
    },
    // Sınav Maratonu ödülü: duvarda mühürlü altın sertifika
    sertifika: {
      layer: 'back', box: [48, 21, 20, 20],
      draw() {
        const x = iconMode ? 50 : 145, y = iconMode ? 25 : 9; // odada kitaplığın üstündeki köşede (resmin üstüne binmesin)
        px(ctx, x + 5, y - 2, 2, 2, '#9a9aaa');
        px(ctx, x, y, 13, 11, '#c9a24a'); px(ctx, x, y, 13, 1, '#ffe08a');
        px(ctx, x + 1, y + 1, 11, 9, '#f4ecd0');
        px(ctx, x + 3, y + 2, 7, 1, '#8a6a3a');
        for (let k = 0; k < 2; k++) px(ctx, x + 2, y + 4 + k * 2, k ? 5 : 8, 1, '#b8a888');
        px(ctx, x + 9, y + 6, 3, 3, '#c03a3a'); px(ctx, x + 9, y + 9, 1, 2, '#a02a2a'); px(ctx, x + 11, y + 9, 1, 2, '#a02a2a');
        if (iconMode || Math.sin(t * 2) > 0.6) px(ctx, x + 10, y + 7, 1, 1, '#ffd0d0');
      },
    },

    // --- 2. paket: arka katman (tanım sırası = çizim sırası) ---
    shooting: {
      layer: 'back', iconBg: true, box: [10, 10, 38, 38],
      draw() {
        const P = 4.5, n = Math.floor(t / P);
        const ph = iconMode ? 0.45 : (t % P) / 0.9;
        if (ph > 1) return;
        const { x: wx, y: wy, w: ww, h: wh } = WIN;
        const sx = wx + 14 + Math.floor(hash(n, 77) * 16), sy = wy + 3 + Math.floor(hash(n, 78) * 8);
        for (let i = 0; i < 5; i++) {
          const x = Math.round(sx - ph * 12 + i * 1.5), y = Math.round(sy + ph * 8 - i);
          if (!inArch(x, y, wx, wy, ww, wh) || x === 28 || x === 29 || y === 42 || y === 43) continue;
          ctx.globalAlpha = 1 - i * 0.18;
          px(ctx, x, y, 1, 1, i === 0 ? '#ffffff' : '#bcd0ff');
        }
        ctx.globalAlpha = 1;
      },
    },
    clock: {
      layer: 'back', box: [94, 10, 17, 48],
      draw() {
        const wood = '#5a3a24', Y = 20, cx = 102, cy = Y + 7;
        px(ctx, 101, Y - 6, 3, 1, wood); px(ctx, 99, Y - 5, 7, 2, wood); px(ctx, 97, Y - 3, 11, 3, wood);
        px(ctx, 96, Y, 13, 36, wood);
        px(ctx, 96, Y, 1, 36, '#6a452b'); px(ctx, 95, Y + 36, 15, 2, '#6a452b');
        px(ctx, 102, Y - 8, 1, 2, '#c9a24a'); px(ctx, 101, Y - 7, 3, 1, '#c9a24a'); // altın tepelik
        px(ctx, 99, Y - 3, 7, 3, '#1e2a52'); // ay evresi penceresi: gece mavisi, yavaşça kayan ay ve yıldızlar
        px(ctx, 100, Y - 1, 1, 1, '#c8d0ff'); px(ctx, 104, Y - 2, 1, 1, '#c8d0ff');
        px(ctx, 99 + Math.floor((Date.now() / 600000) % 6), Y - 3, 2, 2, '#f4e4a0'); // ay her 10 dakikada bir adım kayar
        for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= 26) px(ctx, cx + dx, cy + dy, 1, 1, d <= 17 ? '#efe6cf' : '#c9a24a');
        }
        const now = new Date();
        const hand = (a, len) => {
          for (let r = 1; r <= len; r++) px(ctx, Math.round(cx + Math.sin(a) * r), Math.round(cy - Math.cos(a) * r), 1, 1, '#1c1c2a');
        };
        hand((now.getMinutes() / 60) * Math.PI * 2, 4);
        hand(((now.getHours() % 12) + now.getMinutes() / 60) / 12 * Math.PI * 2, 2);
        px(ctx, cx, cy, 1, 1, '#8a2a2a');
        px(ctx, 99, Y + 15, 7, 18, '#24170e');
        const a = Math.sin(t * 2.5) * 0.25;
        for (let r = 0; r < 12; r++) px(ctx, Math.round(cx + Math.sin(a) * r), Y + 15 + Math.round(Math.cos(a) * r), 1, 1, '#c9a24a');
        px(ctx, Math.round(cx + Math.sin(a) * 12) - 1, Y + 26, 3, 3, '#e3b23c');
      },
    },
    chest: {
      layer: 'back', box: [129, 88, 20, 20],
      draw() {
        const x = 131, y = 95, K = '#1e1726';
        px(ctx, x - 1, y + 12, 18, 1, 'rgba(0,0,0,0.3)');
        // Kubbeli kapak ve gövde: koyu deri, kenarları pirinç
        px(ctx, x, y - 3, 16, 15, K); px(ctx, x + 1, y - 4, 14, 1, K);
        px(ctx, x + 1, y - 3, 14, 4, '#6a4430'); px(ctx, x + 1, y - 3, 14, 1, '#8a5e40'); px(ctx, x + 2, y - 4, 12, 1, '#7a5038');
        px(ctx, x + 1, y + 1, 14, 1, '#c9a24a'); // kapak çizgisi
        px(ctx, x + 1, y + 2, 14, 9, '#4e3022'); px(ctx, x + 1, y + 2, 14, 1, '#5e3a28'); px(ctx, x + 1, y + 10, 14, 1, '#3a2218');
        for (const [cx, cy] of [[x + 1, y - 3], [x + 13, y - 3], [x + 1, y + 9], [x + 13, y + 9]]) px(ctx, cx, cy, 2, 2, '#c9a24a'); // pirinç köşeler
        for (const sx of [x + 4, x + 10]) { px(ctx, sx, y - 3, 2, 14, '#2a1a12'); px(ctx, sx, y + 5, 2, 2, '#c9a24a'); } // kayışlar ve tokaları
        px(ctx, x + 7, y + 1, 2, 3, '#e3b23c'); px(ctx, x + 7, y + 3, 2, 1, '#5a3a24'); // kilit
        px(ctx, x + 14, y + 3, 3, 4, '#e8dcb0'); px(ctx, x + 14, y + 3, 1, 1, '#8a7a5a'); // ad etiketi
        if (Math.sin(t * 3) > 0.7 || iconMode) px(ctx, x + 2 + (Math.floor(t * 2) % 11), y - 3, 1, 1, '#fff2b0');
      },
    },
    dragon: {
      layer: 'back', box: [126, 10, 18, 18],
      draw() {
        const x = iconMode ? 127 : 127, y = 12;
        const sleeping = state === 'focus' || (t % 4.5) < 0.2;
        sprite(ctx, DRAGON, { K: '#1e1726', h: '#e8d8a0', G: '#4a9a64', g: '#2f6a48', E: '#ffd040', e: '#1a1420', n: '#2a5a3a', L: '#d8e0a0', W: '#7ab88a', w: '#3e7a56' },
          x, y, sleeping ? DRAGON_SLEEP : null);
        const k = (t * 0.45) % 1; // burnundan tüten duman (uyurken kıvılcım yok)
        if (k < 0.8 && !iconMode) {
          ctx.globalAlpha = 0.55 * (1 - k / 0.8);
          px(ctx, Math.round(x - k * 5), Math.round(y + 4 - k * 10), 2, 2, '#c8c8d8');
          ctx.globalAlpha = 1;
          if (!sleeping && k < 0.15) px(ctx, x - 1, y + 5, 1, 1, '#ffb347');
        }
      },
    },
    ghost: {
      layer: 'back', box: [0, 0, 15, 17],
      draw() {
        const x = iconMode ? 2 : Math.round(80 + 58 * Math.sin(t * 0.13));
        const y = iconMode ? 2 : Math.round(30 + 3 * Math.sin(t * 1.3));
        const right = Math.cos(t * 0.13) >= 0;
        const eyes = right ? '.GGGEGGGEG.' : '.GEGGGEGGG.';
        const wisp = Math.floor(t * 3) % 2;
        ctx.globalAlpha = iconMode ? 0.9 : 0.72; // yarı saydam, inci rengi
        sprite(ctx, GHOST, { G: '#e4ecff', g: '#c4d0f0', E: '#2a2440', B: '#c8d4f4', o: '#2a2440', R: '#ffffff', r: '#c8d0e8' }, x, y,
          { 3: eyes, 4: eyes, 11: wisp ? '..GGG.GGG..' : '...GGGGG...', 12: wisp ? '...G...G...' : '....G.G....' });
        ctx.globalAlpha = 1;
      },
    },

    // --- 2. paket: ön katman ---
    wand: {
      layer: 'front', box: [63, 66, 15, 15],
      draw() {
        ctx.save(); ctx.translate(meX() - 67, 0);
        px(ctx, 76, 79, 1, 1, '#1e1726'); px(ctx, 75, 78, 1, 1, '#3a2418'); px(ctx, 74, 77, 1, 1, '#3a2418'); // oymalı sap
        px(ctx, 73, 76, 1, 1, '#c9a24a'); // halka
        px(ctx, 72, 75, 1, 1, '#5a3a24'); px(ctx, 71, 74, 1, 1, '#6a4428'); px(ctx, 70, 73, 1, 1, '#7a5636'); px(ctx, 69, 72, 1, 1, '#f3ead2'); // gövde ve uç
        if (state === 'focus' || iconMode || Math.sin(t * 2) >= 0.7) {
          const far = Math.sin(t * 5) > 0;
          const c = far ? '#ffe9a0' : '#c7b5ff', d = far ? 2 : 1;
          px(ctx, 69, 72 - d, 1, 1, c); px(ctx, 69 - d, 72, 1, 1, c);
          px(ctx, 69 + d, 72, 1, 1, c); px(ctx, 69, 72 + d, 1, 1, c);
          if (!iconMode && far) px(ctx, 69 - 3, 72 - 3, 1, 1, '#fff6c0');
        }
        ctx.restore();
      },
    },
    fireflies: {
      layer: 'front', box: [0, 0, 16, 16],
      draw() {
        const fixed = [[4, 4], [11, 8], [5, 12]];
        for (let i = 0; i < (iconMode ? 3 : 4); i++) {
          // odanın iki yanında (pencere ve kitaplık tarafı) gezinirler, karakterin önünden geçmezler
          const x = Math.round(iconMode ? fixed[i][0] : (i % 2 ? 24 : 136) + 16 * Math.sin(t * 0.21 * (1 + i * 0.17) + i * 2.1));
          const y = Math.round(iconMode ? fixed[i][1] : 52 + 26 * Math.sin(t * 0.27 * (1 + i * 0.11) + i * 1.3));
          const glow = iconMode ? 1 : (Math.sin(t * 2 + i * 1.7) + 1) / 2;
          if (glow < 0.15) continue;
          const col = i % 2 ? '#a8e0ff' : '#ffe9a0'; // mavi ve altın büyü ışıkları
          if (!iconMode) { ctx.globalAlpha = glow * 0.25; px(ctx, x - Math.sign(Math.cos(t * 0.3 + i)), y + 1, 1, 1, col); } // iz
          ctx.globalAlpha = glow * (iconMode ? 0.7 : 0.3); px(ctx, x - 1, y - 1, 3, 3, col);
          ctx.globalAlpha = glow; px(ctx, x, y, 1, 1, '#ffffff');
        }
        ctx.globalAlpha = 1;
      },
    },
    // Cadılar Gecesi ödülü: tavanın altında uçuşan iki yarasa
    yarasa: {
      layer: 'front', box: [0, 0, 20, 12],
      draw() {
        const UP = ['K.......K', 'KK.K.K.KK', 'KKKKKKKKK', '..KrKrK..', '...KKK...'], DOWN = ['...K.K...', '..KKKKK..', 'KKKrKrKKK', 'KK.KKK.KK', 'K.......K'];
        for (let i = 0; i < 2; i++) {
          const x = iconMode ? 1 + i * 10 : Math.round(76 + 52 * Math.sin(t * 0.3 + i * 2.5));
          const y = iconMode ? 1 + i * 6 : Math.round(8 + 3 * Math.sin(t * 0.9 + i * 1.7) + i * 4); // tavana yakın uçarlar
          sprite(ctx, !iconMode && Math.floor(t * 8 + i * 3) % 2 ? UP : DOWN, { K: '#2a1e36', r: '#ff6a6a' }, x, y);
        }
      },
    },
    book: {
      layer: 'front', box: [0, 0, 15, 11],
      draw() {
        const x = iconMode ? 2 : Math.round(76 + 48 * Math.cos(t * 0.35));
        const y = iconMode ? 3 : Math.round(26 + 6 * Math.sin(t * 0.7)); // şapkanın üstünden geçer
        const f = iconMode ? 0 : [0, 1, 2, 1][Math.floor(t * 6) % 4];
        sprite(ctx, BOOK[f], { C: '#6a2a3a', g: '#e3b23c', W: '#efe3b8', w: '#b8a888' }, x, y);
      },
    },
  };

  function drawItems(layer) {
    for (const id in ITEMS) if (ITEMS[id].layer === layer && items.includes(id)) ITEMS[id].draw();
  }

  let iconMode = false; // dükkan ikonu çizilirken hareketli eşyalar sabit durur
  function icon(id) {
    const it = ITEMS[id];
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const saved = ctx;
    ctx = c.getContext('2d');
    iconMode = true;
    if (it.iconBg) ctx.drawImage(bg, 0, 0);
    if (it.withChar) drawCharacter([id]); else it.draw();
    iconMode = false;
    ctx = saved;
    const [x, y, w, h] = it.box;
    const out = document.createElement('canvas');
    out.width = w; out.height = h;
    out.getContext('2d').drawImage(c, x, y, w, h, 0, 0, w, h);
    return out.toDataURL();
  }

  function shade(hex) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.floor(v * 0.8)).toString(16).padStart(2, '0');
    return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255);
  }

  function drawDesk() {
    px(ctx, 30, 102, 100, 3, 'rgba(0,0,0,0.3)');
    const line = '#2a1e26';
    px(ctx, 31, 80, 98, 3, line); px(ctx, 33, 83, 94, 17, line); px(ctx, 33, 99, 6, 6, line); px(ctx, 121, 99, 6, 6, line);
    px(ctx, 32, 80, 96, 3, '#8a5a34');
    px(ctx, 32, 80, 96, 1, '#a06c40');
    px(ctx, 34, 83, 92, 16, '#5e3b22');
    px(ctx, 38, 86, 40, 10, '#53331d');
    px(ctx, 82, 86, 40, 10, '#53331d');
    px(ctx, 57, 90, 2, 2, '#c9a24a');
    px(ctx, 101, 90, 2, 2, '#c9a24a');
    px(ctx, 34, 99, 4, 5, '#4a2e1a');
    px(ctx, 122, 99, 4, 5, '#4a2e1a');
  }

  function drawDeskItems() {
    const d = duo();
    // Kitap yığını (ikili düzende masanın sol ucuna)
    const bx = d ? -7 : 0;
    px(ctx, 40 + bx, 77, 16, 3, '#7a2a2a'); px(ctx, 55 + bx, 77, 1, 3, '#e8dcb0');
    px(ctx, 42 + bx, 74, 13, 3, '#2a4a7a'); px(ctx, 54 + bx, 74, 1, 3, '#e8dcb0');
    px(ctx, 41 + bx, 71, 14, 3, '#2a6a4a'); px(ctx, 54 + bx, 71, 1, 3, '#e8dcb0');
    px(ctx, 41 + bx, 72, 14, 1, '#c9a24a');

    // Mürekkep hokkası (tek kişilik düzende)
    if (!d) {
      px(ctx, 102, 76, 5, 4, '#1c1c2a'); px(ctx, 103, 75, 3, 1, '#1c1c2a');
      px(ctx, 103, 77, 1, 1, '#4a4a6a');
    }

    // İksir şişesi (fokurdar)
    const po = d ? 3 : 0;
    px(ctx, 112 + po, 70, 2, 3, '#9aa8b8'); px(ctx, 112 + po, 69, 2, 1, '#a07040');
    if (brew) {
      // Demlenen iksir: şişe camı + dolum seviyesi
      const lvl = Math.max(1, Math.round(brew.level * 6));
      px(ctx, 110 + po, 73, 6, 7, '#3a3448'); px(ctx, 110 + po, 80 - lvl, 6, lvl, brew.color);
      px(ctx, 110 + po, 73, 6, 1, '#8a8aa0'); px(ctx, 111 + po, 74, 1, 4, 'rgba(255,255,255,0.35)');
      if (brew.done) {
        ctx.fillStyle = 'rgba(255,240,160,0.18)'; ctx.fillRect(106 + po, 66, 14, 16);
        if (Math.sin(t * 6) > 0) px(ctx, 108 + po + Math.floor(t * 4) % 10, 67 + Math.floor(t * 3) % 4, 1, 1, '#fff2b0');
      }
    } else {
      px(ctx, 110 + po, 73, 6, 7, '#5a2a8a'); px(ctx, 110 + po, 73, 6, 1, '#7a4aaa');
      px(ctx, 111 + po, 74, 1, 2, '#b08ae0');
    }
    const by = 79 - Math.floor((t * 3) % 6);
    px(ctx, 113 + po + (Math.floor(t * 3) % 2), by, 1, 1, brew ? '#ffffff' : '#d8c0ff');

    drawHands(meX(), look, true, 0);
    if (d) drawHands(FRIEND_X, friend.look, false, 1.7);
  }

  // Bir karakterin masadaki parşömeni, elleri, kalemi ve mola çayı
  function drawHands(ox, lk, isMe, ph) {
    const skin = SKIN[lk.skin];
    const sleeve = outfit(lk.outfit).sleeve || '#2f2945';
    const writing = state === 'focus';
    const dx = writing ? Math.round(Math.sin((t + ph) * 7) * 1.5) + 1 : 0;
    const dy = writing && Math.sin((t + ph) * 13) > 0.6 ? -1 : 0;
    px(ctx, ox + 5, 80, 19, 1, '#efe3b8');
    px(ctx, ox + 2, 77, 4, 3, sleeve); px(ctx, ox + 6, 78, 3, 2, skin);
    px(ctx, ox + 18 + dx, 78 + dy, 3, 2, skin); px(ctx, ox + 21 + dx, 77 + dy, 4, 3, sleeve);

    // Tüy kalem: yazarken elde, değilse hokkada
    const quill = '#f3ead2', qs = '#cfc4a8';
    if (writing) {
      const qx = ox + 19 + dx, qy = 78 + dy;
      px(ctx, qx, qy, 1, 1, '#1c1c2a');
      px(ctx, qx + 1, qy - 1, 1, 1, quill); px(ctx, qx + 1, qy - 2, 2, 1, quill);
      px(ctx, qx + 2, qy - 3, 2, 1, quill); px(ctx, qx + 3, qy - 4, 1, 1, qs); px(ctx, qx + 3, qy - 5, 1, 1, quill);
      if (isMe) {
        sparkTimer += 1 / 15;
        if (sparkTimer > 0.35) {
          sparkTimer = 0;
          const cols = ['#ffe9a0', '#c7b5ff', '#a0e8ff'];
          particles.push({ x: qx + 3, y: qy - 5, vx: (Math.random() - 0.5) * 4, vy: -5 - Math.random() * 4, life: 1.4, c: cols[Math.floor(Math.random() * 3)] });
        }
      }
    } else if (!duo()) {
      px(ctx, 105, 74, 1, 1, quill); px(ctx, 106, 73, 1, 1, quill); px(ctx, 106, 72, 1, 1, qs);
      px(ctx, 107, 71, 1, 1, quill); px(ctx, 107, 70, 1, 1, quill);
    }

    // Mola: buharı tüten çay (ikili düzende iki fincan ortada yan yana)
    if (state === 'break') {
      const cx = !duo() ? ox + 28 : isMe ? ox + 26 : ox - 3;
      const hx = !duo() || isMe ? cx + 5 : cx - 1;
      px(ctx, cx, 76, 5, 4, '#e8e8f0'); px(ctx, cx, 76, 5, 1, '#8a5a34');
      px(ctx, hx, 77, 1, 2, '#e8e8f0');
      for (let i = 0; i < 3; i++) {
        const sy = 74 - ((t * 4 + i * 2 + ph) % 6);
        const sx = cx + 1 + i + Math.round(Math.sin(t * 3 + i + ph) * 1);
        px(ctx, sx, sy, 1, 1, 'rgba(255,255,255,0.5)');
      }
    }
  }

  // İlmiye: gri sultan papağanı (geriye yatık sarı tepelik, sarı yüz, turuncu yanak, inci desenli kanat, uzun kuyruk).
  // Pencerenin kenarında oturur; odakta uyur, molada sallanıp şarkı söyler, tıklanınca tepeliğini kabartıp zıplar.
  const ILMIYE = [
    '..y.......',
    '..yy......',
    '...yyy....',
    '...KyyYK..',
    '..KGGYYYK.',
    '..KGYYEYBK',
    '..KGYOOBBK',
    '..KGYOOYK.',
    '.KGGGYYK..',
    '.KGGWwGK..',
    'KGGWwWGK..',
    'KGGwWwgK..',
    'KgGWwggK..',
    '.KggggK...',
    '.TgK.FF...',
    'TTK.......',
    'TK........',
  ];
  const ILMIYE_PAL = { K: '#2e2a36', y: '#e0c04a', Y: '#f4dc6a', O: '#e8743a', E: '#141018', B: '#7a7a8a', G: '#9a98a2', g: '#76747e', W: '#ece2b8', w: '#b8b4a8', T: '#5e5c66', F: '#c89a8a' };
  const ILMIYE_SLEEP = { 0: '..........', 1: '..........', 2: '..yyy.....', 3: '..yKyyYK..', 5: '..KGYYKYBK' }; // tepelik yatık, göz kapalı
  const ILMIYE_BLINK = { 5: '..KGYYKYBK' };
  const ILMIYE_UP = { 0: '...y.y....', 1: '...yy.y...', 2: '...yyyy...' }; // tepelik dimdik
  // Cüneyt: beyaz muhabbet kuşu (mavi burun, sarı gaga, kanatlarında hafif gri çizgiler, pembe ayaklar)
  const CUNEYT = [ // pervazda duruyor: pembe parmaklar pervazın üstünde, kuyruk gövdenin arkasından sol aşağı iner
    '.....KKKK...',
    '....KWWWWK..',
    '...KWWWWWWK.',
    '...KWWWWEWK.',
    '...KWWWWWcC.', // mavi burun (ceri): sol üstü açık mavi; önünde koyu hat yok
    '...KWWWWWBB.', // küçük, net sarı gaga; önünde koyu hat yok
    '....KWWWWW..', // gaga boyunun üstünden hafifçe öne taşar, boyun yumuşakça göğse iner
    '...KWWgWWWK.',
    '..KWWgwgWWK.',
    '..KWgwgwWbK.',
    '..KWWgwWbbK.',
    '..KTWWWbbK..',
    '.KTtKFFKFF..',
    'KTtK........',
    'KtK.........',
    'KK..........',
  ];
  const CUNEYT_PAL = { K: '#3a3a4a', W: '#f6f6f8', w: '#dcdce4', g: '#9a9aaa', b: '#c4d0e8', C: '#6a6ad0', B: '#f0c030', E: '#141018', F: '#e8a8b0', T: '#d4d8e4', t: '#a8b0c4', Y: '#c8961e', c: '#a0a0f0' };
  const CUNEYT_SLEEP = { 3: '...KWWWWKWK.' }, CUNEYT_BLINK = { 3: '...KWWWWKWK.' };
  const BIRD_PAL = { ilmiye: { ...ILMIYE_PAL, W: '#ece2b8' }, cuneyt: CUNEYT_PAL, // omuzdaki/daldaki küçük çizimlerin renkleri (map.js BIRD_FLY)
    baykus: { a: '#7a5a40', A: '#9a7454', W: '#f4e6c8', w: '#dcc8a0', E: '#1a1010', P: '#e8a030', d: '#e8a030' },
    anka: { Y: '#fff0a0', R: '#ffb030', r: '#ff7a20', A: '#e8603a', a: '#c0402a', h: '#ff9058', W: '#ffd890', E: '#1a0a08', P: '#e3b23c' } };
  // Kuşlar da yumurtadan çıkan evcil hayvan türü: yavrusu küçük, büyüyünce pervazdaki çizimin aynısı
  PET_SPR.sultan = [['...y....', '..yy....', '..yKKK..', '.KGYYYK.', '.KGYYEYB', '.KGYOOK.', 'KGGGGK..', 'KgGWgK..', '.KFKF...'], ILMIYE];
  PET_SPR.muhabbet = [['..KKKK..', '.KWWWWK.', '.KWWWEWK', '.KWWWWcC', '..KWWWB.', '.KWgwWK.', '.KWgwWK.', '..KFKF..'], CUNEYT];
  PET_PAL.sultan = ILMIYE_PAL; PET_PAL.muhabbet = CUNEYT_PAL;
  let companion = null; // yanındaki hayvan tünekleyen türse pervazda oturur (BIRD_SPECIES çizimi), değilse null
  const ILMIYE_X = 36, ILMIYE_Y = 47;
  let ilmiyeHop = -9;
  function drawIlmiye() {
    if (!companion) return;
    if (pet.stage < 2 || (companion !== 'ilmiye' && companion !== 'cuneyt')) return drawPet(ctx, ILMIYE_X + 5, ILMIYE_Y + 15, pet, t); // yavru kuş, baykuş, anka pervazda
    if (companion === 'cuneyt') return drawCuneyt();
    const hop = t - ilmiyeHop < 1.2, sleep = state === 'focus' && !hop;
    const bob = hop ? -Math.round(Math.abs(Math.sin((t - ilmiyeHop) * 9)) * 3) : state === 'break' && Math.sin(t * 5) > 0.3 ? -1 : 0;
    const over = sleep ? ILMIYE_SLEEP : hop || state === 'break' ? { ...ILMIYE_UP, ...((t % 3.3) < 0.15 ? ILMIYE_BLINK : {}) } : (t % 3.3) < 0.15 ? ILMIYE_BLINK : null;
    px(ctx, ILMIYE_X + 1, ILMIYE_Y + 15, 7, 1, 'rgba(0,0,0,0.25)'); // pervazdaki gölgesi
    sprite(ctx, ILMIYE, ILMIYE_PAL, ILMIYE_X, ILMIYE_Y + bob, over);
    if (state === 'break' || hop) for (let i = 0; i < 2; i++) { // şarkı notaları
      const k = (t * 0.5 + i * 0.5) % 1;
      if (!hop && Math.sin(t * 0.8) < 0.2) break; // arada susar
      ctx.globalAlpha = 1 - k;
      const nx = Math.round(ILMIYE_X + 10 + k * 5 + Math.sin(k * 6) * 1.5), ny = Math.round(ILMIYE_Y + 2 - k * 12);
      px(ctx, nx, ny, 1, 3, '#f4dc6a'); px(ctx, nx - 2, ny + 2, 2, 2, '#f4dc6a'); px(ctx, nx + 1, ny, 1, 1, '#f4dc6a');
      ctx.globalAlpha = 1;
    }
    if (sleep && !iconMode) { // uykuda minik "z"
      const k = (t * 0.4) % 1;
      ctx.globalAlpha = 1 - k;
      px(ctx, Math.round(ILMIYE_X + 9 + k * 3), Math.round(ILMIYE_Y + 1 - k * 6), 2, 1, '#d8d0ff');
      ctx.globalAlpha = 1;
    }
  }

  function drawCuneyt() { // pervazda Cüneyt: odakta uyur, molada sallanıp öter, tıklanınca zıplar
    const hop = t - ilmiyeHop < 1.2, sleep = state === 'focus' && !hop;
    const bob = hop ? -Math.round(Math.abs(Math.sin((t - ilmiyeHop) * 10)) * 3) : state === 'break' && Math.sin(t * 6) > 0.3 ? -1 : 0;
    const over = sleep ? CUNEYT_SLEEP : (t % 2.9) < 0.15 ? CUNEYT_BLINK : null;
    px(ctx, ILMIYE_X + 1, ILMIYE_Y + 15, 7, 1, 'rgba(0,0,0,0.25)');
    sprite(ctx, CUNEYT, CUNEYT_PAL, ILMIYE_X - 2, ILMIYE_Y + 2 + bob, over); // parmakları (12. satır) pervazın üstünde, kuyruğu sol aşağı iner
    if (state === 'break' || hop) for (let i = 0; i < 2; i++) { // cıvıltı notaları
      if (!hop && Math.sin(t * 0.9) < 0.2) break;
      const k = (t * 0.6 + i * 0.5) % 1;
      ctx.globalAlpha = 1 - k;
      const nx = Math.round(ILMIYE_X + 10 + k * 5), ny = Math.round(ILMIYE_Y + 2 - k * 12);
      px(ctx, nx, ny, 1, 3, '#c8d8ff'); px(ctx, nx - 2, ny + 2, 2, 2, '#c8d8ff');
      ctx.globalAlpha = 1;
    }
    if (sleep && !iconMode) { const k = (t * 0.4) % 1; ctx.globalAlpha = 1 - k; px(ctx, Math.round(ILMIYE_X + 9 + k * 3), Math.round(ILMIYE_Y + 1 - k * 6), 2, 1, '#d8d0ff'); ctx.globalAlpha = 1; }
  }

  function drawOwl() {
    const blink = (t % 4.2) < 0.18;
    sprite(ctx, OWL, OWL_PAL, 118, 17, blink ? OWL_BLINK : null);
  }

  function drawZzz(ox = meX(), ph = 0) {
    if (state !== 'break') return;
    for (let i = 0; i < 2; i++) {
      const k = (t * 0.6 + i * 0.5 + ph) % 1;
      const x = Math.round(ox + 27 + k * 6), y = Math.round(52 - k * 14);
      ctx.globalAlpha = 1 - k;
      px(ctx, x, y, 4, 1, '#d8d0ff'); px(ctx, x + 2, y + 1, 1, 1, '#d8d0ff');
      px(ctx, x + 1, y + 2, 1, 1, '#d8d0ff'); px(ctx, x, y + 3, 4, 1, '#d8d0ff');
      ctx.globalAlpha = 1;
    }
  }

  function drawParticles(dt) {
    particles = particles.filter(p => (p.life -= dt) > 0);
    for (const p of particles) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = Math.min(1, p.life);
      px(ctx, Math.round(p.x), Math.round(p.y), 1, 1, p.c);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000 || 0);
    last = now; acc += dt;
    if (acc >= 1 / 15) {
      t += acc;
      ctx.drawImage(bg, 0, 0);
      drawStars();
      drawRoomFx();
      drawFestRoom();
      if (skyKey.endsWith('winter')) drawSnow();
      CANDLES.forEach(drawCandle);
      drawItems('back');
      drawOwl();
      drawIlmiye();
      drawCharacter();
      if (duo()) drawCharacter(friend.items, friend.look.outfit, FRIEND_X, friend.look, 1.7);
      drawDesk();
      drawDeskItems();
      drawItems('front');
      if (!iconMode && !companion) drawPet(ctx, 15, 117, pet, t, false, true); // tünekleyen türse pervazda oturur
      drawParticles(acc);
      drawZzz();
      if (duo()) drawZzz(FRIEND_X, 0.3);
      acc = 0;
    }
    requestAnimationFrame(frame);
  }

  return {
    HOUSES, HAIR, SKIN, OUTFITS, outfitIcon,
    init(canvas, initialLook) {
      ctx = canvas.getContext('2d');
      bg = document.createElement('canvas');
      bg.width = W; bg.height = H;
      if (initialLook) look = { ...look, ...initialLook };
      buildBg();
      requestAnimationFrame(frame);
      // Saat ilerledikçe pencere gökyüzü değişsin
      setInterval(() => { if (skyPhase() + season() !== skyKey) buildBg(); }, 60000);
    },
    skyPhase, season,
    setLook(l) { look = { ...look, ...l }; buildBg(); },
    setItems(list) { own.items = list; applyRoom(); },
    setTheme(id) { if (THEMES[id]) { own.theme = id; applyRoom(); } },
    // Dükkan ikonu: temanın duvarından ve zemininden küçük bir kesit
    themeIcon(id) {
      const saved = theme, full = document.createElement('canvas');
      full.width = W; full.height = H;
      theme = id; buildBg(full.getContext('2d')); theme = saved;
      const out = document.createElement('canvas');
      out.width = 24; out.height = 50;
      out.getContext('2d').drawImage(full, 89, 52, 24, 50, 0, 0, 24, 50);
      return out.toDataURL();
    },
    setView(id) { own.view = id; applyRoom(); },
    setBooks(n) { own.books = n; applyRoom(); }, // init'ten önce gelirse ilk çizimde kullanılır
    // Dükkan ikonu: pencere, o manzarayla
    viewIcon(id) {
      const saved = view, full = document.createElement('canvas');
      full.width = W; full.height = H;
      view = id; buildBg(full.getContext('2d')); view = saved;
      const out = document.createElement('canvas');
      out.width = 38; out.height = 54;
      out.getContext('2d').drawImage(full, WIN.x - 2, WIN.y - 2, 38, 54, 0, 0, 38, 54);
      return out.toDataURL();
    },
    setFest(id) { fest = id; },
    setBrew(b) { own.brew = b; applyRoom(); },
    setPet(p) { own.pet = p; applyRoom(); },
    setChart(v) { own.chart = !!v; applyRoom(); }, // 5. sınıf ödülü: duvarda yıldız haritası
    // Ortak odada oda sahibi olarak misafirlere gönderilen oda düzeni (giyilen gözlük/şapka hariç)
    ownRoom() {
      const p = own.pet;
      return {
        items: own.items.filter(id => ITEMS[id] && ITEMS[id].layer !== 'char'), theme: own.theme, view: own.view, books: own.books, chart: own.chart,
        brew: own.brew ? { level: Math.round(own.brew.level * 100) / 100, color: own.brew.color, done: !!own.brew.done } : null,
        pet: p ? { species: p.species || null, stage: p.stage || 0, sleepy: !!p.sleepy, sad: !!p.sad, ...(p.cape && { cape: p.cape }) } : null,
      };
    },
    // Ortak odada misafirken oda sahibinin odası (ağdan geldiği için burada doğrulanır); null = kendi odam
    setHostRoom(r) {
      if (!r) { hostRoom = null; return applyRoom(); }
      const hex = v => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : null);
      const n = (v, lo, hi) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, Math.floor(+v))) : lo);
      const b = r.brew, p = r.pet;
      hostRoom = {
        items: (Array.isArray(r.items) ? r.items : []).filter(id => ITEMS[id] && ITEMS[id].layer !== 'char'),
        theme: THEMES[r.theme] ? r.theme : 'tas',
        view: ['kale', 'gol', 'orman', 'dag', 'deniz'].includes(r.view) ? r.view : 'kale',
        books: n(r.books, 0, 999), chart: !!r.chart,
        brew: b && hex(b.color) ? { level: Math.min(1, Math.max(0, +b.level || 0)), color: hex(b.color), done: !!b.done } : null,
        pet: p && (p.stage === 0 || PET_SPR[p.species]) ? { species: PET_SPR[p.species] ? p.species : null, stage: n(p.stage, 0, 3), sleepy: !!p.sleepy, sad: !!p.sad, ...(hex(p.cape) && { cape: hex(p.cape) }) } : null,
      };
      if (!hostRoom.pet?.species) hostRoom.pet = hostRoom.pet && { stage: 0 };
      applyRoom();
    },
    drawPet,
    // Arkadaşın görünüşü ağdan geldiği için burada doğrulanır; null = tek kişilik düzen
    setFriend(f) {
      if (!f) { friend = null; return; }
      const l = f.look || {};
      friend = {
        look: {
          house: HOUSES[l.house] ? l.house : 'kizil',
          hair: HAIR[l.hair] ? l.hair : 'kahve',
          skin: SKIN[l.skin] ? l.skin : 1,
          outfit: OUTFITS[l.outfit] ? l.outfit : 'klasik',
          hairStyle: l.hairStyle === 'kisa' ? 'kisa' : 'uzun',
        },
        items: (Array.isArray(f.items) ? f.items : []).filter(id => id === 'glasses' || id === 'starhat'),
      };
    },
    FRIEND_HEAD: { x: (FRIEND_X + 13) / W, y: 44 / H }, // isim etiketi için oran
    icon,
    ilmiyeHop() { ilmiyeHop = t; },
    ILMIYE, ILMIYE_PAL, BIRD_PAL, BIRD_SPECIES, petMove,
    companion: () => companion,
    setState(s) { if (s !== state) { state = s; if (s !== 'focus') particles = []; } },
  };
})();
