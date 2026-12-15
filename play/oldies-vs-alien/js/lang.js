/* OLDIES vs ALIEN: every word the player reads, in 10 languages (user 2026-12-15).
   {n} = cows needed, {a} = author, {s} = studio. Arrays: one is picked at random.
   Sound words (SPLASH!, BONK!, POOF!, MOO!...) are not here: they stay the same in every language.
   The game's name (OLDIES vs ALIEN) is not translated. Add a language: copy a block, translate, add it to LANGS. */
const LANGS = [['en', 'English'], ['ka', 'ქართული'], ['es', 'Español'], ['pt', 'Português'], ['fr', 'Français'],
  ['de', 'Deutsch'], ['it', 'Italiano'], ['ru', 'Русский'], ['tr', 'Türkçe'], ['ja', '日本語']];
const TXT = {
  en: {
    story: "Steal {n} cows in one run. Grandpa shoots, Grandma throws. You can't hurt them, only put them away for a while: the well, the barrel, the chimney, the nail on the barn, the haystack.",
    keysPC: 'Arrows / WASD: fly · hold SPACE: beam · let go: drop / throw · P: pause',
    keysTouch: 'Left thumb: fly · hold BEAM: lift · let go: drop / throw',
    best: 'Best run: {n} cows', paused: 'PAUSED', menu: 'MENU', stolen: 'COW STOLEN!', cows: 'Cows', down: 'SAUCER DOWN!',
    cowsStolen: 'Cows stolen', cont: 'CONTINUE', ad: 'watch an ad', free: 'no ad available: free',
    freeNote: 'A free continue means this run gives no HARD STEEL COIN.', again: 'TRY AGAIN',
    settings: 'SETTINGS', about: 'ABOUT', sound: 'Sound', music: 'Music', lang: 'Language',
    credit: 'This game was made by {a} and is the property of {s}.',
    beam: 'BEAM', beamDown: 'BEAM DOWN', goal: 'STEAL {n} COWS!', herd: 'THE HERD IS YOURS!', cow1: '+1 COW!',
    noHS: 'free continue used: no HS this run', tPause: 'Pause', tSound: 'Sound', tHome: 'More games', tBack: 'Back',
    gpGrab: ['HEY!!', 'PUT ME DOWN!', 'CONFOUND IT!'], gmGrab: ['OH MY!', 'MY HIP!', 'HELP!'],
    gpTrap: ['HRMPH!', 'YOU VARMINT!', 'WHEN I GET OUT...'], gmTrap: ['OH DEAR!', 'GET ME DOWN!', 'MY GOOD DRESS!']
  },
  ka: {
    story: 'ერთ თამაშში მოიპარე {n} ძროხა. პაპა თოფს ისვრის, ბებია ნივთებს ისვრის. მათ ვერ ავნებ, მხოლოდ ცოტა ხნით მოიშორებ: ჭაში, კასრში, საკვამურში, ამბრის ლურსმანზე, თივის ზვინში.',
    keysPC: 'ისრები / WASD: ფრენა · SPACE-ის დაჭერა: სხივი · აშვება: დაგდება / სროლა · P: პაუზა',
    keysTouch: 'მარცხენა ცერი: ფრენა · „სხივის“ დაჭერა: აწევა · აშვება: დაგდება / სროლა',
    best: 'საუკეთესო თამაში: {n} ძროხა', paused: 'პაუზა', menu: 'მენიუ', stolen: 'ძროხა მოპარულია!', cows: 'ძროხები', down: 'თეფში ჩამოვარდა!',
    cowsStolen: 'მოპარული ძროხები', cont: 'გაგრძელება', ad: 'რეკლამის ნახვით', free: 'რეკლამა არ არის: უფასოდ',
    freeNote: 'უფასო გაგრძელების შემდეგ ეს თამაში HARD STEEL COIN-ს არ იძლევა.', again: 'თავიდან',
    settings: 'პარამეტრები', about: 'შესახებ', sound: 'ხმა', music: 'მუსიკა', lang: 'ენა',
    credit: 'ეს თამაში შექმნილია {a}-ს მიერ და წარმოადგენს {s}-ის საკუთრებას.',
    beam: 'სხივი', beamDown: 'სხივი გაფუჭდა', goal: 'მოიპარე {n} ძროხა!', herd: 'ნახირი შენია!', cow1: '+1 ძროხა!',
    noHS: 'გამოყენებულია უფასო გაგრძელება: ამ თამაშში HS არ არის', tPause: 'პაუზა', tSound: 'ხმა', tHome: 'სხვა თამაშები', tBack: 'უკან',
    gpGrab: ['ჰეი!!', 'დამსვი ძირს!', 'ჯანდაბას!'], gmGrab: ['ვაიმე!', 'ჩემი თეძო!', 'მიშველეთ!'],
    gpTrap: ['ჰმმ!', 'შე არამზადავ!', 'აქედან რომ გამოვალ...'], gmTrap: ['ვაი დედა!', 'ჩამომიყვანეთ!', 'ჩემი კარგი კაბა!']
  },
  es: {
    story: 'Roba {n} vacas en una partida. El abuelo dispara, la abuela lanza cosas. No puedes hacerles daño, solo quitarlos de en medio un rato: el pozo, el barril, la chimenea, el clavo del granero, el pajar.',
    keysPC: 'Flechas / WASD: volar · mantén ESPACIO: rayo · suelta: soltar / lanzar · P: pausa',
    keysTouch: 'Pulgar izquierdo: volar · mantén RAYO: levantar · suelta: soltar / lanzar',
    best: 'Mejor partida: {n} vacas', paused: 'PAUSA', menu: 'MENÚ', stolen: '¡VACA ROBADA!', cows: 'Vacas', down: '¡PLATILLO DERRIBADO!',
    cowsStolen: 'Vacas robadas', cont: 'CONTINUAR', ad: 'ver un anuncio', free: 'sin anuncio: gratis',
    freeNote: 'Si continúas gratis, esta partida no da HARD STEEL COIN.', again: 'OTRA VEZ',
    settings: 'AJUSTES', about: 'ACERCA DE', sound: 'Sonido', music: 'Música', lang: 'Idioma',
    credit: 'Este juego fue creado por {a} y es propiedad de {s}.',
    beam: 'RAYO', beamDown: 'RAYO AVERIADO', goal: '¡ROBA {n} VACAS!', herd: '¡EL REBAÑO ES TUYO!', cow1: '¡+1 VACA!',
    noHS: 'continuación gratis usada: sin HS en esta partida', tPause: 'Pausa', tSound: 'Sonido', tHome: 'Más juegos', tBack: 'Atrás',
    gpGrab: ['¡EH!!', '¡BÁJAME!', '¡RAYOS Y CENTELLAS!'], gmGrab: ['¡AY, MADRE!', '¡MI CADERA!', '¡SOCORRO!'],
    gpTrap: ['¡HMPF!', '¡BRIBÓN!', 'CUANDO SALGA DE AQUÍ...'], gmTrap: ['¡AY, DIOS!', '¡SÁQUENME DE AQUÍ!', '¡MI VESTIDO BUENO!']
  },
  pt: {
    story: 'Roube {n} vacas numa só partida. O vovô atira, a vovó arremessa coisas. Você não pode machucá-los, só tirá-los do caminho por um tempo: o poço, o barril, a chaminé, o prego do celeiro, o monte de feno.',
    keysPC: 'Setas / WASD: voar · segure ESPAÇO: raio · solte: largar / arremessar · P: pausa',
    keysTouch: 'Polegar esquerdo: voar · segure RAIO: levantar · solte: largar / arremessar',
    best: 'Melhor partida: {n} vacas', paused: 'PAUSA', menu: 'MENU', stolen: 'VACA ROUBADA!', cows: 'Vacas', down: 'DISCO ABATIDO!',
    cowsStolen: 'Vacas roubadas', cont: 'CONTINUAR', ad: 'ver um anúncio', free: 'sem anúncio: grátis',
    freeNote: 'Continuando grátis, esta partida não dá HARD STEEL COIN.', again: 'DE NOVO',
    settings: 'AJUSTES', about: 'SOBRE', sound: 'Som', music: 'Música', lang: 'Idioma',
    credit: 'Este jogo foi feito por {a} e é propriedade da {s}.',
    beam: 'RAIO', beamDown: 'RAIO QUEBRADO', goal: 'ROUBE {n} VACAS!', herd: 'O REBANHO É SEU!', cow1: '+1 VACA!',
    noHS: 'continuação grátis usada: sem HS nesta partida', tPause: 'Pausa', tSound: 'Som', tHome: 'Mais jogos', tBack: 'Voltar',
    gpGrab: ['EI!!', 'ME PÕE NO CHÃO!', 'RAIOS!'], gmGrab: ['MINHA NOSSA!', 'MEU QUADRIL!', 'SOCORRO!'],
    gpTrap: ['HMPF!', 'SEU PESTE!', 'QUANDO EU SAIR DAQUI...'], gmTrap: ['AI, MEU DEUS!', 'ME TIREM DAQUI!', 'MEU VESTIDO BOM!']
  },
  fr: {
    story: 'Vole {n} vaches en une partie. Papi tire, Mamie lance des objets. Tu ne peux pas leur faire de mal, seulement les mettre de côté un moment : le puits, le tonneau, la cheminée, le clou de la grange, la meule de foin.',
    keysPC: 'Flèches / WASD : voler · maintiens ESPACE : rayon · relâche : lâcher / lancer · P : pause',
    keysTouch: 'Pouce gauche : voler · maintiens RAYON : soulever · relâche : lâcher / lancer',
    best: 'Meilleure partie : {n} vaches', paused: 'PAUSE', menu: 'MENU', stolen: 'VACHE VOLÉE !', cows: 'Vaches', down: 'SOUCOUPE ABATTUE !',
    cowsStolen: 'Vaches volées', cont: 'CONTINUER', ad: 'regarder une pub', free: 'pas de pub : gratuit',
    freeNote: 'En continuant gratuitement, cette partie ne donne pas de HARD STEEL COIN.', again: 'REJOUER',
    settings: 'RÉGLAGES', about: 'À PROPOS', sound: 'Son', music: 'Musique', lang: 'Langue',
    credit: 'Ce jeu a été créé par {a} et appartient à {s}.',
    beam: 'RAYON', beamDown: 'RAYON EN PANNE', goal: 'VOLE {n} VACHES !', herd: 'LE TROUPEAU EST À TOI !', cow1: '+1 VACHE !',
    noHS: 'continue gratuit utilisé : pas de HS cette partie', tPause: 'Pause', tSound: 'Son', tHome: 'Plus de jeux', tBack: 'Retour',
    gpGrab: ['HÉ !!', 'POSE-MOI !', 'SAPRISTI !'], gmGrab: ['OH LÀ LÀ !', 'MA HANCHE !', 'AU SECOURS !'],
    gpTrap: ['HMPF !', 'SALE GARNEMENT !', 'QUAND JE SORTIRAI...'], gmTrap: ['MON DIEU !', 'DESCENDEZ-MOI !', 'MA BELLE ROBE !']
  },
  de: {
    story: 'Stiehl {n} Kühe in einer Runde. Opa schießt, Oma wirft. Verletzen kannst du sie nicht, nur eine Weile wegsperren: im Brunnen, im Fass, im Schornstein, am Nagel der Scheune, im Heuhaufen.',
    keysPC: 'Pfeile / WASD: fliegen · LEERTASTE halten: Strahl · loslassen: fallen lassen / werfen · P: Pause',
    keysTouch: 'Linker Daumen: fliegen · STRAHL halten: heben · loslassen: fallen lassen / werfen',
    best: 'Beste Runde: {n} Kühe', paused: 'PAUSE', menu: 'MENÜ', stolen: 'KUH GESTOHLEN!', cows: 'Kühe', down: 'UFO ABGESTÜRZT!',
    cowsStolen: 'Gestohlene Kühe', cont: 'WEITER', ad: 'Werbung ansehen', free: 'keine Werbung: gratis',
    freeNote: 'Gratis weiterspielen heißt: diese Runde gibt keine HARD STEEL COIN.', again: 'NOCHMAL',
    settings: 'EINSTELLUNGEN', about: 'INFO', sound: 'Ton', music: 'Musik', lang: 'Sprache',
    credit: 'Dieses Spiel wurde von {a} entwickelt und ist Eigentum von {s}.',
    beam: 'STRAHL', beamDown: 'STRAHL KAPUTT', goal: 'STIEHL {n} KÜHE!', herd: 'DIE HERDE GEHÖRT DIR!', cow1: '+1 KUH!',
    noHS: 'Gratis-Fortsetzung genutzt: kein HS in dieser Runde', tPause: 'Pause', tSound: 'Ton', tHome: 'Mehr Spiele', tBack: 'Zurück',
    gpGrab: ['HEY!!', 'LASS MICH RUNTER!', 'HIMMELDONNERWETTER!'], gmGrab: ['OJE!', 'MEINE HÜFTE!', 'HILFE!'],
    gpTrap: ['HMPF!', 'DU HALUNKE!', 'WENN ICH HIER RAUSKOMME...'], gmTrap: ['DU MEINE GÜTE!', 'HOLT MICH RUNTER!', 'MEIN GUTES KLEID!']
  },
  it: {
    story: "Ruba {n} mucche in una partita. Il nonno spara, la nonna lancia oggetti. Non puoi far loro del male, solo toglierli di mezzo per un po': il pozzo, la botte, il camino, il chiodo del fienile, il pagliaio.",
    keysPC: 'Frecce / WASD: vola · tieni SPAZIO: raggio · rilascia: lascia / lancia · P: pausa',
    keysTouch: 'Pollice sinistro: vola · tieni RAGGIO: solleva · rilascia: lascia / lancia',
    best: 'Miglior partita: {n} mucche', paused: 'PAUSA', menu: 'MENU', stolen: 'MUCCA RUBATA!', cows: 'Mucche', down: 'DISCO ABBATTUTO!',
    cowsStolen: 'Mucche rubate', cont: 'CONTINUA', ad: 'guarda una pubblicità', free: 'nessuna pubblicità: gratis',
    freeNote: 'Continuando gratis, questa partita non dà HARD STEEL COIN.', again: 'RIPROVA',
    settings: 'IMPOSTAZIONI', about: 'INFO', sound: 'Suoni', music: 'Musica', lang: 'Lingua',
    credit: 'Questo gioco è stato creato da {a} ed è di proprietà di {s}.',
    beam: 'RAGGIO', beamDown: 'RAGGIO GUASTO', goal: 'RUBA {n} MUCCHE!', herd: 'LA MANDRIA È TUA!', cow1: '+1 MUCCA!',
    noHS: 'continua gratis usato: niente HS in questa partita', tPause: 'Pausa', tSound: 'Suoni', tHome: 'Altri giochi', tBack: 'Indietro',
    gpGrab: ['EHI!!', 'METTIMI GIÙ!', 'PERBACCO!'], gmGrab: ['MAMMA MIA!', 'IL MIO FIANCO!', 'AIUTO!'],
    gpTrap: ['UFF!', 'FURFANTE!', 'QUANDO ESCO DI QUI...'], gmTrap: ['OH CIELO!', 'TIRATEMI GIÙ!', 'IL MIO VESTITO BUONO!']
  },
  ru: {
    story: 'Укради за один забег коров: {n}. Дед стреляет, бабка кидается вещами. Навредить им нельзя, можно только убрать их ненадолго: в колодец, в бочку, в дымоход, на гвоздь амбара, в стог сена.',
    keysPC: 'Стрелки / WASD: полёт · держи ПРОБЕЛ: луч · отпусти: бросить / метнуть · P: пауза',
    keysTouch: 'Левый палец: полёт · держи ЛУЧ: поднять · отпусти: бросить / метнуть',
    best: 'Лучший забег, коров: {n}', paused: 'ПАУЗА', menu: 'МЕНЮ', stolen: 'КОРОВА УКРАДЕНА!', cows: 'Коровы', down: 'ТАРЕЛКА СБИТА!',
    cowsStolen: 'Украдено коров', cont: 'ПРОДОЛЖИТЬ', ad: 'посмотреть рекламу', free: 'рекламы нет: бесплатно',
    freeNote: 'Бесплатное продолжение: этот забег не даст HARD STEEL COIN.', again: 'ЕЩЁ РАЗ',
    settings: 'НАСТРОЙКИ', about: 'ОБ ИГРЕ', sound: 'Звук', music: 'Музыка', lang: 'Язык',
    credit: 'Эта игра создана {a} и является собственностью {s}.',
    beam: 'ЛУЧ', beamDown: 'ЛУЧ СЛОМАН', goal: 'УКРАДИ КОРОВ: {n}!', herd: 'СТАДО ТВОЁ!', cow1: '+1 КОРОВА!',
    noHS: 'использовано бесплатное продолжение: без HS в этом забеге', tPause: 'Пауза', tSound: 'Звук', tHome: 'Другие игры', tBack: 'Назад',
    gpGrab: ['ЭЙ!!', 'ПОСТАВЬ НА МЕСТО!', 'ЧЁРТ ПОБЕРИ!'], gmGrab: ['БАТЮШКИ!', 'МОЁ БЕДРО!', 'ПОМОГИТЕ!'],
    gpTrap: ['ХМФ!', 'ПАРШИВЕЦ!', 'ВОТ ВЫБЕРУСЬ...'], gmTrap: ['ОЙ-ОЙ!', 'СНИМИТЕ МЕНЯ!', 'МОЁ ЛУЧШЕЕ ПЛАТЬЕ!']
  },
  tr: {
    story: 'Tek turda {n} inek çal. Dede ateş eder, nine bir şeyler fırlatır. Onlara zarar veremezsin, sadece bir süreliğine başından savabilirsin: kuyu, fıçı, baca, ahırın çivisi, saman yığını.',
    keysPC: 'Oklar / WASD: uç · BOŞLUK basılı: ışın · bırak: düşür / fırlat · P: duraklat',
    keysTouch: 'Sol başparmak: uç · IŞIN basılı: kaldır · bırak: düşür / fırlat',
    best: 'En iyi tur: {n} inek', paused: 'DURAKLATILDI', menu: 'MENÜ', stolen: 'İNEK ÇALINDI!', cows: 'İnekler', down: 'UFO DÜŞTÜ!',
    cowsStolen: 'Çalınan inekler', cont: 'DEVAM', ad: 'reklam izle', free: 'reklam yok: ücretsiz',
    freeNote: 'Ücretsiz devam edersen bu tur HARD STEEL COIN vermez.', again: 'TEKRAR',
    settings: 'AYARLAR', about: 'HAKKINDA', sound: 'Ses', music: 'Müzik', lang: 'Dil',
    credit: "Bu oyun {a} tarafından yapıldı ve {s}'e aittir.",
    beam: 'IŞIN', beamDown: 'IŞIN BOZUK', goal: '{n} İNEK ÇAL!', herd: 'SÜRÜ SENİN!', cow1: '+1 İNEK!',
    noHS: 'ücretsiz devam kullanıldı: bu turda HS yok', tPause: 'Duraklat', tSound: 'Ses', tHome: 'Daha fazla oyun', tBack: 'Geri',
    gpGrab: ['HEY!!', 'İNDİR BENİ!', 'HAY AKSİ!'], gmGrab: ['AMAN TANRIM!', 'KALÇAM!', 'İMDAT!'],
    gpTrap: ['HIH!', 'SENİ SERSERİ!', 'BURADAN ÇIKINCA...'], gmTrap: ['EYVAH!', 'İNDİRİN BENİ!', 'GÜZEL ELBİSEM!']
  },
  ja: {
    story: '1回のプレイで牛を{n}頭盗め。じいちゃんは撃ち、ばあちゃんは物を投げてくる。2人は傷つけられない。しばらく閉じ込めるだけ：井戸、たる、えんとつ、納屋のくぎ、干し草の山。',
    keysPC: '矢印 / WASD：飛ぶ · SPACE長押し：ビーム · 離す：落とす / 投げる · P：ポーズ',
    keysTouch: '左の親指：飛ぶ · ビーム長押し：持ち上げる · 離す：落とす / 投げる',
    best: 'ベスト：{n}頭', paused: 'ポーズ', menu: 'メニュー', stolen: '牛をゲット！', cows: '牛', down: 'UFO墜落！',
    cowsStolen: '盗んだ牛', cont: 'つづける', ad: '広告を見る', free: '広告なし：無料',
    freeNote: '無料でつづけると、このプレイではHARD STEEL COINはもらえません。', again: 'もう一度',
    settings: '設定', about: '情報', sound: '効果音', music: '音楽', lang: '言語',
    credit: 'このゲームは {a} が制作し、{s} が所有しています。',
    beam: 'ビーム', beamDown: 'ビーム故障', goal: '牛を{n}頭盗め！', herd: '牛はぜんぶキミのもの！', cow1: '+1頭！',
    noHS: '無料コンティニュー使用：このプレイはHSなし', tPause: 'ポーズ', tSound: 'サウンド', tHome: 'ほかのゲーム', tBack: '戻る',
    gpGrab: ['おい！！', '降ろせ！', 'なんてこった！'], gmGrab: ['あらまあ！', '腰が！', '助けて！'],
    gpTrap: ['ふん！', 'この悪党め！', '出たら覚えてろ…'], gmTrap: ['まあ大変！', '降ろしてちょうだい！', 'よそ行きの服が！']
  }
};
let LANG = (() => {
  const has = (k) => Object.prototype.hasOwnProperty.call(TXT, k);
  const saved = localStorage.getItem('oldies.lang'); if (has(saved)) return saved;
  for (const l of navigator.languages || [navigator.language || 'en']) { const k = String(l).slice(0, 2).toLowerCase(); if (has(k)) return k; }
  return 'en';
})();
const T = (k) => (TXT[LANG][k] !== undefined ? TXT[LANG][k] : TXT.en[k]);
