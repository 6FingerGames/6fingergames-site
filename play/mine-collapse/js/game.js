/* MINE COLLAPSE - 6 Finger Games
 * One finger: TAP = jump, HOLD = dash. The mine collapses behind you, the air runs out, the floor crumbles.
 * Gold fills a bag (heavier = slower). Lanterns bank it. Oxygen tanks keep you breathing.
 * Cables over chasms: jump, grab them with both hands and slide.
 *
 * Ad hooks live in ONE place: see revive() and the Ads.configure line near the bottom.
 * Sound is in audio.js (global Snd).
 */
(() => {
'use strict';
if (!Lock.ok()) { Lock.block(); return; }

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const IS_MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 820);
const store = {
  get(k, d) { try { const v = localStorage.getItem('mc_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('mc_' + k, JSON.stringify(v)); } catch (e) {} }
};
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

/* ====================================================== texts */
const TXT = {
  en: {
    start: 'Start', settings: 'Settings', info: 'How to play', best: 'Best', dist: 'Distance', gold: 'Banked', score: 'Score',
    paused: 'Paused', resume: 'Resume', menu: 'Menu', gameover: 'Caved in!', suffocated: 'Out of air!', again: 'Play again', cont: 'Continue (ad)', newbest: 'New best!',
    volume: 'Volume', music: 'Music', effects: 'Effects', language: 'Language', back: 'Back', howTitle: 'How to play',
    how1: 'TAP to jump. HOLD to dash: smash crates and outrun the collapse, but dashing drains stamina and air. Jump up to a cable over a chasm to grab it and slide across. On PC: right click or Space to jump (hold to dash), Shift to dash, left click or F to throw the pickaxe: it smashes rocks, crates, carts and stalactites, even while they fall. Pick up more pickaxes on the way.',
    how2: 'The mine is collapsing behind you! Gold fills your bag, but a heavy bag makes you slower. Cracked floors break up right behind your heels: with a heavy bag, dash. Fall into a hole and you grab the edge and climb out, but gold spills from the bag and the collapse gains on you. Miss the cable over a chasm and you fall. Grab oxygen tanks, or you suffocate.',
    how3: 'On a rubble hill, tap right at the lip for a big jump; he lands in a roll and keeps his speed. Jump into an empty cart to ride it, and jump out before the track ends. When a boulder rolls out of the collapse after you, jump as it reaches you. Glittering rocks hold gold: break them with the pickaxe. Run past a lantern to bank your gold. Stay close to the collapse for a bonus multiplier, but if it catches you, the gold in your bag is lost.',
    by: 'Made by', credit: 'This game was made by {a} and is the property of {s}.', aboutTitle: 'About', hintTap: 'TAP = JUMP', hintHold: 'HOLD = DASH', hintTapPC: 'RIGHT CLICK / SPACE = JUMP (HOLD = DASH), SHIFT = DASH', hintPick: 'LEFT CLICK / F = THROW PICKAXE', pickAx: 'PICKAXE', jumpBtn: 'JUMP', dashBtn: 'DASH', slowBtn: 'SLOW',
    lost: 'Lost in bag', collapse: 'COLLAPSE!', banked: 'BANKED', close: 'CLOSE', full: 'BAG FULL', streak: 'STREAK', near: 'NEAR MISS', smash: 'SMASH!', toastNoAd: 'No ad is available right now.', pushHintPC: 'SHIFT to push the cart and smash the iron gate! Or hit its lock with the pickaxe (F).', trestleHintPC: 'SPACE: the cart jumps! SHIFT: push it faster. Hit the lever with the pickaxe (F) to stay on the top track.', waterHint: 'TAP: swim up. HOLD: dive. Breathe at the surface: under water the air runs out!', waterHintPC: 'W: swim up, S: dive, SHIFT: faster. Breathe at the surface: under water the air runs out!', trestleHint: 'TAP: the cart jumps! HOLD: push it faster. Hit the lever with the pickaxe to stay on the top track.', pushHint: 'HOLD to push the cart and smash the iron gate! Or hit its lock with the pickaxe.',
    air: 'AIR', record: 'RECORD', newrecord: 'NEW RECORD!', tomark: 'to your record', lowair: 'FIND AIR!', fell: 'Fell into the abyss!', lavaT: 'Into the lava!'
  },
  ka: {
    start: 'დაწყება', settings: 'პარამეტრები', info: 'როგორ ვითამაშოთ', best: 'რეკორდი', dist: 'მანძილი', gold: 'შენახული', score: 'ქულა',
    paused: 'პაუზა', resume: 'გაგრძელება', menu: 'მენიუ', gameover: 'მაღარო ჩამოინგრა!', suffocated: 'ჰაერი გაგითავდა!', again: 'თავიდან', cont: 'გაგრძელება (რეკლამა)', newbest: 'ახალი რეკორდი!',
    volume: 'ხმა', music: 'მუსიკა', effects: 'ეფექტები', language: 'ენა', back: 'უკან', howTitle: 'როგორ ვითამაშოთ',
    how1: 'შეხება: ხტომა. დაჭერა: აჩქარება. ყუთებს ამსხვრევ და ნგრევას გაურბიხარ, მაგრამ აჩქარება გამძლეობასა და ჰაერს ხარჯავს. ხრამზე გადაკიდებულ საბაგიროს ხტომით ჩაეჭიდე და გაასრიალდი. კომპიუტერზე: მარჯვენა ღილაკი ან Space ხტომაა (დაჭერით აჩქარება), Shift აჩქარებაა, მარცხენა ღილაკი ან F წერაქვს ისვრის: ის ამსხვრევს ქვებს, ყუთებს, ვაგონებს და სტალაქტიტებს, ჩამოვარდნისასაც. გზაზე ახალ წერაქვებს აიღებ.',
    how2: 'მაღარო შენს უკან ინგრევა! ოქრო ჩანთას ავსებს, მძიმე ჩანთა კი ნელს გხდის. დაბზარული იატაკი ზურგს უკან გენგრევა: მძიმე ჩანთით აჩქარდი. ორმოში თუ ჩავარდები, კიდეს ჩაეჭიდები და ამოძვრები, მაგრამ ჩანთიდან ოქრო ცვივა და ნგრევა გიახლოვდება. ხრამზე საბაგიროს თუ ვერ ჩაეჭიდე, ჩავარდები. აიღე ჟანგბადის ბალონები, თორემ დაიხრჩობი.',
    how3: 'ნანგრევის გორაზე ხტომას ზუსტად კიდეზე დააჭირე და დიდ ნახტომს გააკეთებ. დაეშვება თავზე გადატრიალებით და სისწრაფეს არ დაკარგავს. ცარიელ ვაგონში ჩახტი და იმგზავრე, ლიანდაგის დასრულებამდე კი გადმოხტი. ნგრევიდან ლოდი თუ გამოგეკიდა, როცა დაგეწევა, გადაახტი. ბრჭყვიალა ქვებში ოქროა: წერაქვით დაამსხვრიე. ფარანთან გავლისას ოქრო უსაფრთხოდ ინახება. ნგრევასთან ახლოს ბონუს მამრავლს იღებ, მაგრამ თუ დაგეწია, ჩანთაში მყოფი ოქრო იკარგება.',
    by: 'შექმნა', credit: 'ეს თამაში შექმნილია {a}-ს მიერ და წარმოადგენს {s}-ის საკუთრებას.', aboutTitle: 'შესახებ', hintTap: 'შეხება = ხტომა', hintHold: 'დაჭერა = აჩქარება', hintTapPC: 'მარჯვენა ღილაკი / SPACE = ხტომა (დაჭერა = აჩქარება), SHIFT = აჩქარება', hintPick: 'მარცხენა ღილაკი / F = წერაქვის სროლა', pickAx: 'წერაქვი', jumpBtn: 'ხტომა', dashBtn: 'აჩქარება', slowBtn: 'შენელება',
    lost: 'დაკარგული', collapse: 'ნგრევა!', banked: 'შენახულია', close: 'ახლოს', full: 'ჩანთა სავსეა', streak: 'სერია', near: 'ბეწვზე', smash: 'დამსხვრევა!', toastNoAd: 'რეკლამა ახლა მიუწვდომელია.', pushHintPC: 'SHIFT: ვაგონი აჩქარდება და რკინის კარს გაარღვევს! ან ბოქლომს წერაქვი ესროლე (F).', trestleHintPC: 'SPACE: ვაგონი ხტება! SHIFT: აჩქარებ. ბერკეტს წერაქვი ესროლე (F) და ზედა ხაზზე დარჩები.', waterHint: 'შეხება: ამოცურვა. დაჭერა: ჩაყვინთვა. ზედაპირზე ისუნთქე, წყალქვეშ ჰაერი გელევა!', waterHintPC: 'W: ამოცურვა, S: ჩაყვინთვა, SHIFT: აჩქარება. ზედაპირზე ისუნთქე, წყალქვეშ ჰაერი გელევა!', trestleHint: 'შეხება: ვაგონი ხტება! დაჭერა: აჩქარებ. ბერკეტს წერაქვი ესროლე და ზედა ხაზზე დარჩები.', pushHint: 'თითი დააჭირე: ვაგონი აჩქარდება და რკინის კარს გაარღვევს! ან ბოქლომს წერაქვი ესროლე.',
    air: 'ჰაერი', record: 'რეკორდი', newrecord: 'ახალი რეკორდი!', tomark: 'რეკორდამდე', lowair: 'ჰაერი!', fell: 'უფსკრულში ჩავარდი!', lavaT: 'ლავაში ჩავარდი!'
  },
  ru: {
    start: 'Играть', settings: 'Настройки', info: 'Как играть', best: 'Рекорд', dist: 'Дистанция', gold: 'В сейфе', score: 'Счёт',
    paused: 'Пауза', resume: 'Продолжить', menu: 'Меню', gameover: 'Шахту завалило!', suffocated: 'Кончился воздух!', again: 'Ещё раз', cont: 'Продолжить (реклама)', newbest: 'Новый рекорд!',
    volume: 'Громкость', music: 'Музыка', effects: 'Эффекты', language: 'Язык', back: 'Назад', howTitle: 'Как играть',
    how1: 'ТАП — прыжок. УДЕРЖИВАЙ — рывок: разбивает ящики и уводит от обвала, но тратит силы и воздух. Подпрыгни к тросу над пропастью, чтобы схватиться и скользить. На ПК: правая кнопка или пробел — прыжок (удерживай для рывка), Shift — рывок, левая кнопка или F — бросок кирки: она разбивает камни, ящики, вагонетки и сталактиты, даже в падении. Новые кирки лежат по пути.',
    how2: 'Шахта рушится за спиной! Золото наполняет мешок, а тяжёлый мешок замедляет. Треснувший пол обваливается прямо за пятками: с тяжёлым мешком делай рывок. Упадёшь в яму — зацепишься за край и выберешься, но золото высыплется, а обвал догонит. Промахнёшься мимо троса над пропастью — сорвёшься. Бери баллоны с кислородом, иначе задохнёшься.',
    how3: 'На каменной горке нажми прыжок у самого края, и будет большой прыжок; приземлишься кувырком и не потеряешь скорость. Запрыгни в пустую вагонетку и катись, но выпрыгни, пока рельсы не кончились. Если из обвала за тобой катится валун, прыгай, когда он догонит. В блестящих камнях есть золото: разбей их киркой. Пробеги мимо фонаря, чтобы сохранить золото. Чем ближе обвал, тем выше множитель, но если он догонит, золото из мешка пропадёт.',
    by: 'Автор', credit: 'Эта игра создана {a} и является собственностью {s}.', aboutTitle: 'Об игре', hintTap: 'ТАП = ПРЫЖОК', hintHold: 'УДЕРЖИВАЙ = РЫВОК', hintTapPC: 'ПРАВАЯ КНОПКА / ПРОБЕЛ = ПРЫЖОК (УДЕРЖИВАЙ = РЫВОК), SHIFT = РЫВОК', hintPick: 'ЛЕВАЯ КНОПКА / F = БРОСИТЬ КИРКУ', pickAx: 'КИРКА', jumpBtn: 'ПРЫЖОК', dashBtn: 'РЫВОК', slowBtn: 'ТОРМОЗ',
    lost: 'Потеряно', collapse: 'ОБВАЛ!', banked: 'В СЕЙФЕ', close: 'БЛИЗКО', full: 'МЕШОК ПОЛОН', streak: 'СЕРИЯ', near: 'ВПРИТЫК', smash: 'ВДРЕБЕЗГИ!', toastNoAd: 'Сейчас нет доступной рекламы.', pushHintPC: 'SHIFT: разгони вагонетку и пробей железные ворота! Или сбей замок киркой (F).', trestleHintPC: 'ПРОБЕЛ: вагонетка прыгает! SHIFT: разгоняешь. Попади киркой (F) в рычаг, чтобы остаться на верхнем пути.', waterHint: 'ТАП: всплыть. УДЕРЖИВАЙ: нырнуть. Дыши у поверхности: под водой воздух кончается!', waterHintPC: 'W: вверх, S: нырнуть, SHIFT: быстрее. Дыши у поверхности: под водой воздух кончается!', trestleHint: 'ТАП: вагонетка прыгает! УДЕРЖИВАЙ: разгоняешь. Попади киркой в рычаг, чтобы остаться на верхнем пути.', pushHint: 'УДЕРЖИВАЙ: разгони вагонетку и пробей железные ворота! Или сбей замок киркой.',
    air: 'ВОЗДУХ', record: 'РЕКОРД', newrecord: 'НОВЫЙ РЕКОРД!', tomark: 'до рекорда', lowair: 'ВОЗДУХ!', fell: 'Сорвался в пропасть!', lavaT: 'Сгорел в лаве!'
  },
  zh: {
    start: '开始', settings: '设置', info: '玩法', best: '最佳', dist: '距离', gold: '已存', score: '分数',
    paused: '已暂停', resume: '继续', menu: '菜单', gameover: '矿井塌了！', suffocated: '没氧气了！', again: '再来一次', cont: '继续（广告）', newbest: '新纪录！',
    volume: '音量', music: '音乐', effects: '音效', language: '语言', back: '返回', howTitle: '玩法',
    how1: '点按跳跃，按住冲刺：可撞碎木箱、甩开塌方，但会消耗体力和氧气。跳起抓住深渊上的缆绳即可滑过去。电脑上：右键或空格跳跃（按住冲刺），Shift 冲刺，左键或 F 扔镐：可砸碎岩石、木箱、矿车和钟乳石，下落中的也行。路上能捡到新的镐。',
    how2: '矿井正在你身后坍塌！金子装满背包，但背包越重跑得越慢。裂开的地面会在你脚后崩塌：背包重时要冲刺。掉进坑里会抓住边缘爬上来，但金子会撒出来，塌方也会逼近。没抓住深渊上的缆绳就会坠落。捡起氧气瓶，否则会窒息。',
    how3: '在碎石坡顶边缘点击跳跃即可大跳；落地时会自动翻滚并保持速度。跳进空矿车就能乘坐，铁轨尽头前要跳出来。塌方里滚出巨石追你时，等它靠近再跳过去。闪光的岩石里有金子：用镐砸开。跑过灯笼即可存下金子。离塌方越近，倍率越高；被追上则背包里的金子全部丢失。',
    by: '制作', credit: '本游戏由 {a} 制作，归 {s} 所有。', aboutTitle: '关于', hintTap: '点按 = 跳跃', hintHold: '按住 = 冲刺', hintTapPC: '右键 / 空格 = 跳跃（按住 = 冲刺），Shift = 冲刺', hintPick: '左键 / F = 扔镐', pickAx: '镐', jumpBtn: '跳', dashBtn: '冲刺', slowBtn: '减速',
    lost: '丢失', collapse: '塌方！', banked: '已存', close: '好险', full: '背包已满', streak: '连击', near: '险过', smash: '撞碎！', toastNoAd: '暂时没有可用的广告。', pushHintPC: '按 SHIFT 给矿车加速，撞开铁门！或者用镐（F）砸开门锁。', trestleHintPC: '空格：矿车跳跃！SHIFT：加速。用镐（F）击中拉杆，留在上层轨道。', waterHint: '点按：向上游。按住：下潜。在水面换气，水下氧气会耗尽！', waterHintPC: 'W：向上，S：下潜，SHIFT：加速。在水面换气，水下氧气会耗尽！', trestleHint: '点按：矿车跳跃！按住：加速。用镐击中拉杆，留在上层轨道。', pushHint: '按住：给矿车加速，撞开铁门！或者用镐砸开门锁。',
    air: '氧气', record: '纪录', newrecord: '新纪录！', tomark: '距纪录还有 {n}', lowair: '找氧气！', fell: '坠入深渊！', lavaT: '掉进了岩浆！'
  },
  es: {
    start: 'Jugar',
    settings: 'Ajustes',
    info: 'Cómo jugar',
    best: 'Récord',
    dist: 'Distancia',
    gold: 'Guardado',
    score: 'Puntos',
    paused: 'Pausa',
    resume: 'Continuar',
    menu: 'Menú',
    gameover: '¡Derrumbe!',
    suffocated: '¡Sin aire!',
    again: 'Otra vez',
    cont: 'Continuar (anuncio)',
    newbest: '¡Nuevo récord!',
    volume: 'Volumen',
    music: 'Música',
    effects: 'Efectos',
    language: 'Idioma',
    back: 'Atrás',
    howTitle: 'Cómo jugar',
    how1: 'TOCA para saltar. MANTÉN para esprintar: rompe cajas y escapa del derrumbe, pero esprintar gasta aguante y aire. Salta hacia un cable sobre un abismo para agarrarlo y deslizarte al otro lado. En PC: clic derecho o Espacio para saltar (mantén para esprintar), Shift para esprintar, clic izquierdo o F para lanzar el pico: rompe rocas, cajas, vagonetas y estalactitas, incluso mientras caen. Recoge más picos por el camino.',
    how2: '¡La mina se derrumba detrás de ti! El oro llena tu bolsa, pero una bolsa pesada te hace más lento. Los suelos agrietados se hunden justo detrás de tus talones: con la bolsa pesada, esprinta. Si caes en un agujero, te agarras al borde y subes, pero se te cae oro de la bolsa y el derrumbe se acerca. Si fallas el cable sobre un abismo, caes. Coge bombonas de oxígeno o te asfixiarás.',
    how3: 'En una colina de escombros, toca justo en el borde para dar un gran salto; aterrizas rodando y mantienes la velocidad. Salta dentro de una vagoneta vacía para montarla y salta fuera antes de que acaben las vías. Cuando una roca gigante salga del derrumbe tras de ti, salta justo cuando te alcance. Las rocas brillantes tienen oro: rómpelas con el pico. Pasa junto a un farol para guardar tu oro. Quédate cerca del derrumbe para ganar un multiplicador, pero si te atrapa, pierdes el oro de la bolsa.',
    by: 'Creado por', credit: 'Este juego fue creado por {a} y es propiedad de {s}.', aboutTitle: 'Acerca de',
    hintTap: 'TOCA = SALTAR',
    hintHold: 'MANTÉN = ESPRINTAR',
    hintTapPC: 'CLIC DERECHO / ESPACIO = SALTAR (MANTÉN = ESPRINTAR), SHIFT = ESPRINTAR',
    hintPick: 'CLIC IZQUIERDO / F = LANZAR EL PICO',
    pickAx: 'PICO',
    jumpBtn: 'SALTAR',
    dashBtn: 'ESPRINT', slowBtn: 'FRENAR',
    lost: 'Perdido',
    collapse: '¡DERRUMBE!',
    banked: 'GUARDADO',
    close: 'CERCA',
    full: 'BOLSA LLENA',
    streak: 'RACHA',
    near: '¡POR POCO!',
    smash: '¡ZAS!',
    toastNoAd: 'No hay ningún anuncio disponible ahora mismo.',
    pushHintPC: '¡SHIFT para empujar la vagoneta y romper la puerta de hierro! O dale al candado con el pico (F).', trestleHintPC: 'ESPACIO: ¡la vagoneta salta! SHIFT: empújala más rápido. Dale a la palanca con el pico (F) para seguir por la vía de arriba.', waterHint: 'TOCA: sube. MANTÉN: bucea. ¡Respira en la superficie: bajo el agua se acaba el aire!', waterHintPC: 'W: subir, S: bucear, SHIFT: más rápido. ¡Respira en la superficie: bajo el agua se acaba el aire!', trestleHint: 'TOCA: ¡la vagoneta salta! MANTÉN: empújala más rápido. Dale a la palanca con el pico para seguir por la vía de arriba.',
    pushHint: '¡MANTÉN para empujar la vagoneta y romper la puerta de hierro! O dale al candado con el pico.',
    air: 'AIRE',
    record: 'RÉCORD',
    newrecord: '¡NUEVO RÉCORD!',
    tomark: 'hasta tu récord',
    lowair: '¡BUSCA AIRE!',
    fell: '¡Caíste al abismo!',
    lavaT: '¡A la lava!'
  },
  pt: {
    start: 'Jogar',
    settings: 'Configurações',
    info: 'Como jogar',
    best: 'Recorde',
    dist: 'Distância',
    gold: 'Guardado',
    score: 'Pontos',
    paused: 'Pausado',
    resume: 'Continuar',
    menu: 'Menu',
    gameover: 'Desabou!',
    suffocated: 'Sem ar!',
    again: 'Jogar de novo',
    cont: 'Continuar (anúncio)',
    newbest: 'Novo recorde!',
    volume: 'Volume',
    music: 'Música',
    effects: 'Efeitos',
    language: 'Idioma',
    back: 'Voltar',
    howTitle: 'Como jogar',
    how1: 'TOQUE para pular. SEGURE para correr: quebre caixas e fuja do desabamento, mas correr gasta fôlego e ar. Pule até um cabo sobre um abismo para agarrá-lo e deslizar até o outro lado. No PC: botão direito ou Espaço para pular (segure para correr), Shift para correr, botão esquerdo ou F para jogar a picareta: ela quebra pedras, caixas, vagonetes e estalactites, até enquanto caem. Pegue mais picaretas pelo caminho.',
    how2: 'A mina está desabando atrás de você! O ouro enche sua bolsa, mas uma bolsa pesada deixa você mais lento. Pisos rachados desmoronam logo atrás dos seus calcanhares: com a bolsa pesada, corra. Se cair num buraco, você se agarra na borda e sobe, mas o ouro cai da bolsa e o desabamento se aproxima. Se errar o cabo sobre um abismo, você cai. Pegue cilindros de oxigênio, senão vai sufocar.',
    how3: 'Num monte de entulho, toque bem na beirada para um grande salto; você aterrissa rolando e mantém a velocidade. Pule num vagonete vazio para andar nele e pule fora antes do fim dos trilhos. Quando uma pedra enorme rolar do desabamento atrás de você, pule quando ela chegar. Pedras brilhantes têm ouro: quebre-as com a picareta. Passe por uma lanterna para guardar seu ouro. Fique perto do desabamento para ganhar um multiplicador, mas se ele te pegar, o ouro da bolsa se perde.',
    by: 'Feito por', credit: 'Este jogo foi feito por {a} e é propriedade da {s}.', aboutTitle: 'Sobre',
    hintTap: 'TOQUE = PULAR',
    hintHold: 'SEGURE = CORRER',
    hintTapPC: 'BOTÃO DIREITO / ESPAÇO = PULAR (SEGURE = CORRER), SHIFT = CORRER',
    hintPick: 'BOTÃO ESQUERDO / F = JOGAR A PICARETA',
    pickAx: 'PICARETA',
    jumpBtn: 'PULAR',
    dashBtn: 'CORRER', slowBtn: 'FREAR',
    lost: 'Perdido',
    collapse: 'DESABAMENTO!',
    banked: 'GUARDADO',
    close: 'PERTO',
    full: 'BOLSA CHEIA',
    streak: 'SEQUÊNCIA',
    near: 'POR POUCO!',
    smash: 'PÁ!',
    toastNoAd: 'Nenhum anúncio disponível agora.',
    pushHintPC: 'SHIFT para empurrar o vagonete e arrebentar o portão de ferro! Ou acerte o cadeado com a picareta (F).', trestleHintPC: 'ESPAÇO: o vagonete pula! SHIFT: empurre mais rápido. Acerte a alavanca com a picareta (F) para ficar no trilho de cima.', waterHint: 'TOQUE: suba. SEGURE: mergulhe. Respire na superfície: debaixo d\'água o ar acaba!', waterHintPC: 'W: subir, S: mergulhar, SHIFT: mais rápido. Respire na superfície: debaixo d\'água o ar acaba!', trestleHint: 'TOQUE: o vagonete pula! SEGURE: empurre mais rápido. Acerte a alavanca com a picareta para ficar no trilho de cima.',
    pushHint: 'SEGURE para empurrar o vagonete e arrebentar o portão de ferro! Ou acerte o cadeado com a picareta.',
    air: 'AR',
    record: 'RECORDE',
    newrecord: 'NOVO RECORDE!',
    tomark: 'até o seu recorde',
    lowair: 'ACHE AR!',
    fell: 'Caiu no abismo!',
    lavaT: 'Na lava!'
  },
  fr: {
    start: 'Jouer',
    settings: 'Paramètres',
    info: 'Comment jouer',
    best: 'Record',
    dist: 'Distance',
    gold: 'En sûreté',
    score: 'Score',
    paused: 'Pause',
    resume: 'Reprendre',
    menu: 'Menu',
    gameover: 'Éboulement !',
    suffocated: 'Plus d\'air !',
    again: 'Rejouer',
    cont: 'Continuer (pub)',
    newbest: 'Nouveau record !',
    volume: 'Volume',
    music: 'Musique',
    effects: 'Effets',
    language: 'Langue',
    back: 'Retour',
    howTitle: 'Comment jouer',
    how1: 'TOUCHE pour sauter. MAINTIENS pour sprinter : casse les caisses et distance l\'éboulement, mais le sprint use ton endurance et ton air. Saute vers un câble au-dessus d\'un gouffre pour l\'attraper et glisser de l\'autre côté. Sur PC : clic droit ou Espace pour sauter (maintenir pour sprinter), Maj pour sprinter, clic gauche ou F pour lancer la pioche : elle brise rochers, caisses, wagonnets et stalactites, même en pleine chute. Ramasse d\'autres pioches en chemin.',
    how2: 'La mine s\'effondre derrière toi ! L\'or remplit ton sac, mais un sac lourd te ralentit. Les sols fissurés s\'écroulent juste derrière tes talons : avec un sac lourd, sprinte. Si tu tombes dans un trou, tu t\'accroches au bord et tu remontes, mais de l\'or tombe du sac et l\'éboulement se rapproche. Si tu rates le câble au-dessus d\'un gouffre, tu tombes. Ramasse des bouteilles d\'oxygène, sinon tu suffoques.',
    how3: 'Sur une butte de gravats, touche pile au bord pour un grand saut ; tu atterris en roulade et gardes ta vitesse. Saute dans un wagonnet vide pour le prendre, et saute dehors avant la fin des rails. Quand un rocher jaillit de l\'éboulement derrière toi, saute au moment où il t\'atteint. Les roches scintillantes contiennent de l\'or : brise-les avec la pioche. Passe devant une lanterne pour mettre ton or en sûreté. Reste près de l\'éboulement pour un multiplicateur bonus, mais s\'il te rattrape, l\'or de ton sac est perdu.',
    by: 'Créé par', credit: 'Ce jeu a été créé par {a} et appartient à {s}.', aboutTitle: 'À propos',
    hintTap: 'TOUCHER = SAUTER',
    hintHold: 'MAINTENIR = SPRINT',
    hintTapPC: 'CLIC DROIT / ESPACE = SAUTER (MAINTENIR = SPRINT), MAJ = SPRINT',
    hintPick: 'CLIC GAUCHE / F = LANCER LA PIOCHE',
    pickAx: 'PIOCHE',
    jumpBtn: 'SAUT',
    dashBtn: 'SPRINT', slowBtn: 'FREIN',
    lost: 'Perdu',
    collapse: 'ÉBOULEMENT !',
    banked: 'EN SÛRETÉ',
    close: 'DE PRÈS',
    full: 'SAC PLEIN',
    streak: 'SÉRIE',
    near: 'DE JUSTESSE',
    smash: 'BAM !',
    toastNoAd: 'Aucune pub disponible pour le moment.',
    pushHintPC: 'MAJ pour pousser le wagonnet et enfoncer la grille de fer ! Ou frappe son cadenas avec la pioche (F).', trestleHintPC: 'ESPACE : le wagonnet saute ! MAJ : pousse-le plus vite. Frappe le levier avec la pioche (F) pour rester sur la voie du haut.', waterHint: 'TOUCHE : remonte. MAINTIENS : plonge. Respire à la surface : sous l\'eau l\'air s\'épuise !', waterHintPC: 'W : remonter, S : plonger, MAJ : plus vite. Respire à la surface : sous l\'eau l\'air s\'épuise !', trestleHint: 'TOUCHE : le wagonnet saute ! MAINTIENS : pousse-le plus vite. Frappe le levier avec la pioche pour rester sur la voie du haut.',
    pushHint: 'MAINTIENS pour pousser le wagonnet et enfoncer la grille de fer ! Ou frappe son cadenas avec la pioche.',
    air: 'AIR',
    record: 'RECORD',
    newrecord: 'NOUVEAU RECORD !',
    tomark: 'avant ton record',
    lowair: 'DE L\'AIR !',
    fell: 'Tombé dans le gouffre !',
    lavaT: 'Dans la lave !'
  },
  de: {
    start: 'Spielen',
    settings: 'Einstellungen',
    info: 'Anleitung',
    best: 'Rekord',
    dist: 'Strecke',
    gold: 'Gesichert',
    score: 'Punkte',
    paused: 'Pause',
    resume: 'Weiter',
    menu: 'Menü',
    gameover: 'Verschüttet!',
    suffocated: 'Keine Luft mehr!',
    again: 'Nochmal',
    cont: 'Weiter (Werbung)',
    newbest: 'Neuer Rekord!',
    volume: 'Lautstärke',
    music: 'Musik',
    effects: 'Effekte',
    language: 'Sprache',
    back: 'Zurück',
    howTitle: 'Anleitung',
    how1: 'TIPPEN zum Springen. HALTEN zum Sprinten: Zertrümmere Kisten und lass den Einsturz hinter dir, aber Sprinten kostet Ausdauer und Luft. Spring zu einem Seil über einer Schlucht, halt dich fest und rutsch hinüber. Am PC: Rechtsklick oder Leertaste zum Springen (halten zum Sprinten), Umschalt zum Sprinten, Linksklick oder F wirft die Spitzhacke: Sie zertrümmert Felsen, Kisten, Loren und Stalaktiten, sogar im Fallen. Unterwegs findest du weitere Spitzhacken.',
    how2: 'Hinter dir stürzt die Mine ein! Gold füllt deinen Beutel, aber ein schwerer Beutel macht dich langsamer. Rissige Böden brechen direkt hinter deinen Fersen weg: Mit schwerem Beutel sprinte. Fällst du in ein Loch, hältst du dich am Rand fest und kletterst heraus, doch Gold fällt aus dem Beutel und der Einsturz holt auf. Verfehlst du das Seil über einer Schlucht, stürzt du ab. Sammle Sauerstoffflaschen, sonst erstickst du.',
    how3: 'Auf einem Geröllhügel tippe genau an der Kante für einen großen Sprung; du landest mit einer Rolle und behältst dein Tempo. Spring in eine leere Lore, um mitzufahren, und spring raus, bevor die Gleise enden. Rollt ein Felsbrocken aus dem Einsturz hinter dir her, spring, wenn er dich erreicht. Glitzernde Felsen enthalten Gold: Zerschlag sie mit der Spitzhacke. Lauf an einer Laterne vorbei, um dein Gold zu sichern. Bleib nah am Einsturz für einen Bonus-Multiplikator, doch erwischt er dich, ist das Gold im Beutel verloren.',
    by: 'Von', credit: 'Dieses Spiel wurde von {a} entwickelt und ist Eigentum von {s}.', aboutTitle: 'Über das Spiel',
    hintTap: 'TIPPEN = SPRINGEN',
    hintHold: 'HALTEN = SPRINTEN',
    hintTapPC: 'RECHTSKLICK / LEERTASTE = SPRINGEN (HALTEN = SPRINTEN), UMSCHALT = SPRINTEN',
    hintPick: 'LINKSKLICK / F = SPITZHACKE WERFEN',
    pickAx: 'HACKE',
    jumpBtn: 'SPRUNG',
    dashBtn: 'SPRINT', slowBtn: 'BREMSEN',
    lost: 'Verloren',
    collapse: 'EINSTURZ!',
    banked: 'GESICHERT',
    close: 'KNAPP',
    full: 'BEUTEL VOLL',
    streak: 'SERIE',
    near: 'HAARSCHARF',
    smash: 'KRACH!',
    toastNoAd: 'Gerade ist keine Werbung verfügbar.',
    pushHintPC: 'UMSCHALT: Schieb die Lore an und durchbrich das Eisentor! Oder triff das Schloss mit der Spitzhacke (F).', trestleHintPC: 'LEERTASTE: Die Lore springt! UMSCHALT: Schieb sie schneller an. Triff den Hebel mit der Spitzhacke (F), um auf dem oberen Gleis zu bleiben.', waterHint: 'TIPPEN: nach oben schwimmen. HALTEN: tauchen. Atme an der Oberfläche: unter Wasser geht die Luft aus!', waterHintPC: 'W: nach oben, S: tauchen, UMSCHALT: schneller. Atme an der Oberfläche: unter Wasser geht die Luft aus!', trestleHint: 'TIPPEN: Die Lore springt! HALTEN: Schieb sie schneller an. Triff den Hebel mit der Spitzhacke, um auf dem oberen Gleis zu bleiben.',
    pushHint: 'HALTEN, um die Lore anzuschieben und das Eisentor zu durchbrechen! Oder triff das Schloss mit der Spitzhacke.',
    air: 'LUFT',
    record: 'REKORD',
    newrecord: 'NEUER REKORD!',
    tomark: 'bis zum Rekord',
    lowair: 'LUFT SUCHEN!',
    fell: 'In die Tiefe gestürzt!',
    lavaT: 'In die Lava!'
  },
  it: {
    start: 'Gioca',
    settings: 'Impostazioni',
    info: 'Come si gioca',
    best: 'Record',
    dist: 'Distanza',
    gold: 'Al sicuro',
    score: 'Punti',
    paused: 'Pausa',
    resume: 'Riprendi',
    menu: 'Menu',
    gameover: 'Crollo!',
    suffocated: 'Senz\'aria!',
    again: 'Rigioca',
    cont: 'Continua (pubblicità)',
    newbest: 'Nuovo record!',
    volume: 'Volume',
    music: 'Musica',
    effects: 'Effetti',
    language: 'Lingua',
    back: 'Indietro',
    howTitle: 'Come si gioca',
    how1: 'TOCCA per saltare. TIENI PREMUTO per scattare: sfondi le casse e sfuggi al crollo, ma lo scatto consuma resistenza e aria. Salta verso un cavo sopra un baratro per afferrarlo e scivolare dall\'altra parte. Su PC: clic destro o Spazio per saltare (tieni premuto per scattare), Maiusc per scattare, clic sinistro o F per lanciare il piccone: spacca rocce, casse, carrelli e stalattiti, anche mentre cadono. Raccogli altri picconi lungo la strada.',
    how2: 'La miniera crolla alle tue spalle! L\'oro riempie la sacca, ma una sacca pesante ti rallenta. I pavimenti crepati cedono proprio dietro i tuoi talloni: con la sacca pesante, scatta. Se cadi in una buca ti aggrappi al bordo e risali, ma l\'oro cade dalla sacca e il crollo si avvicina. Se manchi il cavo sopra un baratro, precipiti. Prendi le bombole d\'ossigeno o soffochi.',
    how3: 'Su una collinetta di detriti, tocca proprio sul bordo per un grande salto; atterri con una capriola e mantieni la velocità. Salta in un carrello vuoto per salirci e salta giù prima che finiscano i binari. Quando un masso rotola fuori dal crollo dietro di te, salta quando ti raggiunge. Le rocce scintillanti contengono oro: spaccale con il piccone. Passa accanto a una lanterna per mettere al sicuro l\'oro. Resta vicino al crollo per un moltiplicatore bonus, ma se ti prende, perdi l\'oro nella sacca.',
    by: 'Creato da', credit: 'Questo gioco è stato creato da {a} ed è di proprietà di {s}.', aboutTitle: 'Informazioni',
    hintTap: 'TOCCA = SALTO',
    hintHold: 'TIENI = SCATTO',
    hintTapPC: 'CLIC DESTRO / SPAZIO = SALTO (TIENI = SCATTO), MAIUSC = SCATTO',
    hintPick: 'CLIC SINISTRO / F = LANCIA IL PICCONE',
    pickAx: 'PICCONE',
    jumpBtn: 'SALTO',
    dashBtn: 'SCATTO', slowBtn: 'FRENA',
    lost: 'Perso',
    collapse: 'CROLLO!',
    banked: 'AL SICURO',
    close: 'VICINO',
    full: 'SACCA PIENA',
    streak: 'SERIE',
    near: 'PER UN PELO',
    smash: 'CRASH!',
    toastNoAd: 'Nessuna pubblicità disponibile al momento.',
    pushHintPC: 'MAIUSC per spingere il carrello e sfondare il cancello di ferro! Oppure colpisci il lucchetto con il piccone (F).', trestleHintPC: 'SPAZIO: il carrello salta! MAIUSC: spingilo più veloce. Colpisci la leva con il piccone (F) per restare sul binario di sopra.', waterHint: 'TOCCA: risali. TIENI PREMUTO: immergiti. Respira in superficie: sott\'acqua l\'aria finisce!', waterHintPC: 'W: risali, S: immergiti, MAIUSC: più veloce. Respira in superficie: sott\'acqua l\'aria finisce!', trestleHint: 'TOCCA: il carrello salta! TIENI PREMUTO: spingilo più veloce. Colpisci la leva con il piccone per restare sul binario di sopra.',
    pushHint: 'TIENI PREMUTO per spingere il carrello e sfondare il cancello di ferro! Oppure colpisci il lucchetto con il piccone.',
    air: 'ARIA',
    record: 'RECORD',
    newrecord: 'NUOVO RECORD!',
    tomark: 'al tuo record',
    lowair: 'CERCA ARIA!',
    fell: 'Precipitato nel baratro!',
    lavaT: 'Nella lava!'
  },
  tr: {
    start: 'Başla',
    settings: 'Ayarlar',
    info: 'Nasıl oynanır',
    best: 'Rekor',
    dist: 'Mesafe',
    gold: 'Kasada',
    score: 'Puan',
    paused: 'Duraklatıldı',
    resume: 'Devam',
    menu: 'Menü',
    gameover: 'Göçük!',
    suffocated: 'Hava bitti!',
    again: 'Tekrar oyna',
    cont: 'Devam et (reklam)',
    newbest: 'Yeni rekor!',
    volume: 'Ses',
    music: 'Müzik',
    effects: 'Efektler',
    language: 'Dil',
    back: 'Geri',
    howTitle: 'Nasıl oynanır',
    how1: 'Zıplamak için DOKUN. Koşmak için BASILI TUT: sandıkları kır ve göçükten kaç, ama koşmak dayanıklılığını ve havanı tüketir. Uçurumun üstündeki halata zıplayıp tutun ve karşıya kay. PC\'de: zıplamak için sağ tık veya Boşluk (koşmak için basılı tut), koşmak için Shift, kazmayı fırlatmak için sol tık veya F: kayaları, sandıkları, vagonları ve sarkıtları düşerken bile kırar. Yolda yeni kazmalar topla.',
    how2: 'Maden arkanda çöküyor! Altın çantanı doldurur, ama ağır çanta seni yavaşlatır. Çatlak zeminler tam topuklarının arkasında çöker: çanta ağırsa koş. Bir çukura düşersen kenarına tutunup çıkarsın, ama çantadan altın dökülür ve göçük yaklaşır. Uçurumun üstündeki halatı kaçırırsan düşersin. Oksijen tüplerini topla, yoksa boğulursun.',
    how3: 'Moloz tepesinde tam kenarda dokunursan büyük bir atlayış yaparsın; yuvarlanarak iner ve hızını korursun. Boş bir vagona atlayıp bin, raylar bitmeden dışarı atla. Göçükten bir kaya arkandan yuvarlanırsa, sana ulaştığı an zıpla. Parıldayan kayalarda altın var: kazmayla kır. Altınını kasaya koymak için bir fenerin yanından geç. Bonus çarpanı için göçüğe yakın kal, ama seni yakalarsa çantadaki altın kaybolur.',
    by: 'Yapımcı', credit: "Bu oyun {a} tarafından yapıldı ve {s}'e aittir.", aboutTitle: 'Hakkında',
    hintTap: 'DOKUN = ZIPLA',
    hintHold: 'BASILI TUT = KOŞ',
    hintTapPC: 'SAĞ TIK / BOŞLUK = ZIPLA (BASILI TUT = KOŞ), SHIFT = KOŞ',
    hintPick: 'SOL TIK / F = KAZMA FIRLAT',
    pickAx: 'KAZMA',
    jumpBtn: 'ZIPLA',
    dashBtn: 'KOŞ', slowBtn: 'YAVAŞ',
    lost: 'Kaybedilen',
    collapse: 'GÖÇÜK!',
    banked: 'KASADA',
    close: 'YAKIN',
    full: 'ÇANTA DOLU',
    streak: 'SERİ',
    near: 'KIL PAYI',
    smash: 'PAT!',
    toastNoAd: 'Şu anda reklam yok.',
    pushHintPC: 'SHIFT: vagonu it ve demir kapıyı kır! Ya da kilidi kazmayla vur (F).', trestleHintPC: 'BOŞLUK: vagon zıplar! SHIFT: daha hızlı it. Üst rayda kalmak için kolu kazmayla (F) vur.', waterHint: 'DOKUN: yukarı yüz. BASILI TUT: dal. Yüzeyde nefes al: su altında hava biter!', waterHintPC: 'W: yukarı, S: dal, SHIFT: daha hızlı. Yüzeyde nefes al: su altında hava biter!', trestleHint: 'DOKUN: vagon zıplar! BASILI TUT: daha hızlı it. Üst rayda kalmak için kolu kazmayla vur.',
    pushHint: 'Vagonu itip demir kapıyı kırmak için BASILI TUT! Ya da kilidi kazmayla vur.',
    air: 'HAVA',
    record: 'REKOR',
    newrecord: 'YENİ REKOR!',
    tomark: 'rekora kaldı',
    lowair: 'HAVA BUL!',
    fell: 'Uçuruma düştün!',
    lavaT: 'Lavın içine!'
  },
  ja: {
    start: 'スタート',
    settings: '設定',
    info: '遊び方',
    best: 'ベスト',
    dist: '距離',
    gold: '預けた金',
    score: 'スコア',
    paused: '一時停止',
    resume: '再開',
    menu: 'メニュー',
    gameover: '落盤した！',
    suffocated: '酸素切れ！',
    again: 'もう一度',
    cont: '続ける（広告）',
    newbest: '自己ベスト！',
    volume: '音量',
    music: '音楽',
    effects: '効果音',
    language: '言語',
    back: '戻る',
    howTitle: '遊び方',
    how1: 'タップでジャンプ。長押しでダッシュ：木箱を壊して落盤から逃げられるが、ダッシュはスタミナと酸素を消費する。谷の上のケーブルにジャンプしてつかまれば、向こう側へ滑っていける。PC：右クリックかスペースでジャンプ（長押しでダッシュ）、Shiftでダッシュ、左クリックかFでつるはしを投げる：岩、木箱、トロッコ、つらら石を落下中でも壊せる。道中でつるはしを拾おう。',
    how2: '背後で鉱山が崩れている！金で袋がいっぱいになるが、重い袋は足を遅くする。ひび割れた床はかかとのすぐ後ろで崩れる：袋が重いならダッシュ。穴に落ちても縁につかまって登れるが、袋から金がこぼれて落盤が迫る。谷の上のケーブルをつかみ損ねると落下する。酸素ボンベを取らないと窒息する。',
    how3: 'がれきの丘では縁ぎりぎりでタップすると大ジャンプ。着地は自動で転がり、スピードを保てる。空のトロッコに飛び乗れば乗って進めるが、線路が終わる前に飛び降りよう。落盤から大岩が転がってきたら、追いつかれる瞬間にジャンプ。光る岩には金が入っている：つるはしで割ろう。ランタンの横を通ると金を預けられる。落盤の近くにいるとボーナス倍率が上がるが、捕まると袋の金は失われる。',
    by: '制作', credit: 'このゲームは {a} が制作し、{s} が所有しています。', aboutTitle: 'このゲームについて',
    hintTap: 'タップ = ジャンプ',
    hintHold: '長押し = ダッシュ',
    hintTapPC: '右クリック / スペース = ジャンプ（長押し = ダッシュ）、SHIFT = ダッシュ',
    hintPick: '左クリック / F = つるはしを投げる',
    pickAx: 'つるはし',
    jumpBtn: 'ジャンプ',
    dashBtn: 'ダッシュ', slowBtn: 'スロー',
    lost: '失った金',
    collapse: '落盤！',
    banked: '預けた！',
    close: '接近',
    full: '袋がいっぱい',
    streak: '連続',
    near: 'ギリギリ',
    smash: '粉砕！',
    toastNoAd: '今は広告がありません。',
    pushHintPC: 'SHIFTでトロッコを加速して鉄の扉を突き破れ！または、つるはし（F）で錠前を壊そう。', trestleHintPC: 'スペース：トロッコがジャンプ！SHIFT：さらに加速。つるはし（F）でレバーを打てば上の線路に残れる。', waterHint: 'タップ：浮上。長押し：潜る。水面で息をしよう。水中では酸素が減っていく！', waterHintPC: 'W：浮上、S：潜る、SHIFT：速く。水面で息をしよう。水中では酸素が減っていく！', trestleHint: 'タップ：トロッコがジャンプ！長押し：さらに加速。つるはしでレバーを打てば上の線路に残れる。',
    pushHint: '長押しでトロッコを加速して鉄の扉を突き破れ！または、つるはしで錠前を壊そう。',
    air: '酸素',
    record: '記録',
    newrecord: '新記録！',
    tomark: '記録まであと {n}',
    lowair: '酸素を探せ！',
    fell: '奈落に落ちた！',
    lavaT: '溶岩に落ちた！'
  },
  ko: {
    start: '시작',
    settings: '설정',
    info: '게임 방법',
    best: '최고 기록',
    dist: '거리',
    gold: '보관한 금',
    score: '점수',
    paused: '일시 정지',
    resume: '계속하기',
    menu: '메뉴',
    gameover: '갱도가 무너졌다!',
    suffocated: '산소가 바닥났다!',
    again: '다시 하기',
    cont: '계속하기 (광고)',
    newbest: '최고 기록 갱신!',
    volume: '음량',
    music: '음악',
    effects: '효과음',
    language: '언어',
    back: '뒤로',
    howTitle: '게임 방법',
    how1: '탭하면 점프. 길게 누르면 대시: 상자를 부수고 붕괴를 따돌릴 수 있지만, 대시는 체력과 산소를 소모한다. 협곡 위의 케이블로 점프해 붙잡으면 건너편으로 미끄러져 간다. PC: 오른쪽 클릭이나 스페이스로 점프(누르고 있으면 대시), Shift로 대시, 왼쪽 클릭이나 F로 곡괭이 던지기: 바위, 상자, 광차, 종유석을 떨어지는 중에도 부순다. 가는 길에 곡괭이를 더 주워라.',
    how2: '뒤에서 광산이 무너지고 있다! 금이 가방을 채우지만, 가방이 무거우면 느려진다. 금 간 바닥은 발뒤꿈치 바로 뒤에서 무너진다: 가방이 무거우면 대시하라. 구멍에 빠지면 가장자리를 붙잡고 올라오지만, 가방에서 금이 쏟아지고 붕괴가 다가온다. 협곡 위 케이블을 놓치면 추락한다. 산소통을 챙기지 않으면 질식한다.',
    how3: '잔해 언덕에서는 끝자락에서 딱 맞춰 탭하면 큰 점프. 착지할 때 저절로 구르며 속도를 유지한다. 빈 광차에 뛰어들면 타고 갈 수 있고, 선로가 끝나기 전에 뛰어내려라. 붕괴 속에서 큰 바위가 굴러오면 따라잡히는 순간 점프하라. 반짝이는 바위에는 금이 있다: 곡괭이로 깨라. 랜턴 옆을 지나가면 금이 보관된다. 붕괴 가까이 있으면 보너스 배율이 붙지만, 붙잡히면 가방 속 금은 사라진다.',
    by: '제작', credit: '이 게임은 {a}이(가) 제작했으며 {s}의 소유입니다.', aboutTitle: '게임 정보',
    hintTap: '탭 = 점프',
    hintHold: '길게 누르기 = 대시',
    hintTapPC: '오른쪽 클릭 / 스페이스 = 점프 (길게 = 대시), SHIFT = 대시',
    hintPick: '왼쪽 클릭 / F = 곡괭이 던지기',
    pickAx: '곡괭이',
    jumpBtn: '점프',
    dashBtn: '대시', slowBtn: '감속',
    lost: '잃은 금',
    collapse: '붕괴!',
    banked: '보관 완료',
    close: '근접',
    full: '가방 가득',
    streak: '연속',
    near: '아슬아슬',
    smash: '박살!',
    toastNoAd: '지금은 볼 수 있는 광고가 없습니다.',
    pushHintPC: 'SHIFT로 광차를 밀어 철문을 부숴라! 아니면 곡괭이(F)로 자물쇠를 맞혀라.', trestleHintPC: '스페이스: 광차가 점프! SHIFT: 더 빠르게 밀기. 곡괭이(F)로 레버를 맞히면 위쪽 선로에 남는다.', waterHint: '탭: 위로 헤엄. 길게 누르기: 잠수. 수면에서 숨을 쉬어라. 물속에서는 산소가 줄어든다!', waterHintPC: 'W: 위로, S: 잠수, SHIFT: 더 빠르게. 수면에서 숨을 쉬어라. 물속에서는 산소가 줄어든다!', trestleHint: '탭: 광차가 점프! 길게 누르기: 더 빠르게 밀기. 곡괭이로 레버를 맞히면 위쪽 선로에 남는다.',
    pushHint: '길게 눌러 광차를 밀어 철문을 부숴라! 아니면 곡괭이로 자물쇠를 맞혀라.',
    air: '산소',
    record: '기록',
    newrecord: '신기록!',
    tomark: '기록까지 {n}',
    lowair: '산소를 찾아라!',
    fell: '심연으로 추락했다!',
    lavaT: '용암에 빠졌다!'
  }
};
// the leaderboard's own words ({n} = a place, {name} = a name)
const LB_TXT = {
  en: ['Leaderboard', 'Your place: {n}', 'Write your name', 'This name already exists and holds place {n}. Choose another one.', 'This name already exists. Choose another one.', 'This name cannot be used.', '3 to 14 characters.', 'Only letters, digits, spaces, - and _.', 'Everyone will see this name. Do not write your real name.', 'This week', 'All time', 'Skip', 'What a run! It will be on the board once it has been checked.', 'The leaderboard cannot be reached right now.', 'This result was not accepted.', 'Nobody yet'],
  ka: ['ლიდერბორდი', 'შენი ადგილი: {n}', 'ჩაწერე შენი სახელი', 'ეს სახელი უკვე არსებობს და {n} ადგილზეა. აირჩიე სხვა.', 'ეს სახელი უკვე არსებობს. აირჩიე სხვა.', 'ამ სახელს ვერ გამოიყენებ.', 'სახელი 3-დან 14 სიმბოლომდე უნდა იყოს.', 'მხოლოდ ასოები, ციფრები, გამოტოვება, - და _.', 'ამ სახელს ყველა დაინახავს. ნამდვილ სახელს ნუ დაწერ.', 'ეს კვირა', 'სამუდამო', 'გამოტოვება', 'რა გარბენია! ცხრილში შემოწმების შემდეგ გამოჩნდება.', 'ლიდერბორდთან დაკავშირება ახლა ვერ ხერხდება.', 'ეს შედეგი არ ჩაითვალა.', 'ჯერ არავინაა'],
  es: ['Clasificación', 'Tu puesto: {n}', 'Escribe tu nombre', 'Este nombre ya existe y ocupa el puesto {n}. Elige otro.', 'Este nombre ya existe. Elige otro.', 'Este nombre no se puede usar.', 'De 3 a 14 caracteres.', 'Solo letras, números, espacios, - y _.', 'Todos verán este nombre. No escribas tu nombre real.', 'Esta semana', 'Histórico', 'Omitir', '¡Menuda carrera! Aparecerá en la tabla cuando se revise.', 'Ahora no se puede conectar con la clasificación.', 'Este resultado no se ha aceptado.', 'Nadie todavía'],
  pt: ['Classificação', 'Seu lugar: {n}', 'Escreva seu nome', 'Este nome já existe e está em {n}º lugar. Escolha outro.', 'Este nome já existe. Escolha outro.', 'Este nome não pode ser usado.', 'De 3 a 14 caracteres.', 'Só letras, números, espaços, - e _.', 'Todos verão este nome. Não escreva seu nome verdadeiro.', 'Esta semana', 'Geral', 'Pular', 'Que corrida! Vai aparecer na tabela depois de ser verificada.', 'Não foi possível acessar a classificação agora.', 'Este resultado não foi aceito.', 'Ninguém ainda'],
  fr: ['Classement', 'Ta place : {n}', 'Écris ton nom', 'Ce nom existe déjà et occupe la place {n}. Choisis-en un autre.', 'Ce nom existe déjà. Choisis-en un autre.', 'Ce nom ne peut pas être utilisé.', 'De 3 à 14 caractères.', 'Seulement des lettres, chiffres, espaces, - et _.', "Tout le monde verra ce nom. N'écris pas ton vrai nom.", 'Cette semaine', 'Depuis toujours', 'Passer', 'Quelle course ! Elle apparaîtra au classement après vérification.', 'Le classement est injoignable pour le moment.', "Ce résultat n'a pas été accepté.", 'Personne encore'],
  de: ['Bestenliste', 'Dein Platz: {n}', 'Schreib deinen Namen', 'Diesen Namen gibt es schon, er steht auf Platz {n}. Wähle einen anderen.', 'Diesen Namen gibt es schon. Wähle einen anderen.', 'Dieser Name kann nicht verwendet werden.', '3 bis 14 Zeichen.', 'Nur Buchstaben, Ziffern, Leerzeichen, - und _.', 'Alle werden diesen Namen sehen. Schreib nicht deinen echten Namen.', 'Diese Woche', 'Insgesamt', 'Überspringen', 'Was für ein Lauf! Er erscheint nach der Prüfung in der Liste.', 'Die Bestenliste ist gerade nicht erreichbar.', 'Dieses Ergebnis wurde nicht angenommen.', 'Noch niemand'],
  it: ['Classifica', 'Il tuo posto: {n}', 'Scrivi il tuo nome', 'Questo nome esiste già ed è al posto {n}. Scegline un altro.', 'Questo nome esiste già. Scegline un altro.', 'Questo nome non si può usare.', 'Da 3 a 14 caratteri.', 'Solo lettere, cifre, spazi, - e _.', 'Tutti vedranno questo nome. Non scrivere il tuo vero nome.', 'Questa settimana', 'Di sempre', 'Salta', 'Che corsa! Apparirà in classifica dopo il controllo.', 'La classifica non è raggiungibile in questo momento.', 'Questo risultato non è stato accettato.', 'Ancora nessuno'],
  ru: ['Таблица лидеров', 'Твоё место: {n}', 'Напиши своё имя', 'Это имя уже существует и занимает {n} место. Выбери другое.', 'Это имя уже существует. Выбери другое.', 'Это имя нельзя использовать.', 'От 3 до 14 символов.', 'Только буквы, цифры, пробелы, - и _.', 'Это имя увидят все. Не пиши настоящее имя.', 'Эта неделя', 'За всё время', 'Пропустить', 'Вот это забег! Он появится в таблице после проверки.', 'Сейчас таблица лидеров недоступна.', 'Этот результат не принят.', 'Пока никого'],
  tr: ['Sıralama', 'Sıran: {n}', 'Adını yaz', 'Bu ad zaten var ve {n}. sırada. Başka bir ad seç.', 'Bu ad zaten var. Başka bir ad seç.', 'Bu ad kullanılamaz.', '3 ile 14 karakter arası.', 'Yalnızca harf, rakam, boşluk, - ve _.', 'Bu adı herkes görecek. Gerçek adını yazma.', 'Bu hafta', 'Tüm zamanlar', 'Geç', 'Ne koşu! Kontrol edildikten sonra listede görünecek.', 'Sıralamaya şu anda ulaşılamıyor.', 'Bu sonuç kabul edilmedi.', 'Henüz kimse yok'],
  ja: ['ランキング', 'あなたの順位：{n}位', '名前を入力', 'この名前はすでに使われていて、{n}位です。別の名前にしてください。', 'この名前はすでに使われています。別の名前にしてください。', 'この名前は使えません。', '3〜14文字で入力してください。', '文字、数字、スペース、- と _ だけ使えます。', 'この名前は全員に表示されます。本名は書かないでください。', '今週', '全期間', 'スキップ', 'すごい記録！確認後にランキングに表示されます。', '今はランキングに接続できません。', 'この結果は受け付けられませんでした。', 'まだ誰もいません'],
  ko: ['순위표', '내 순위: {n}위', '이름을 입력하세요', '이 이름은 이미 있으며 {n}위입니다. 다른 이름을 고르세요.', '이 이름은 이미 있습니다. 다른 이름을 고르세요.', '사용할 수 없는 이름입니다.', '3~14자로 입력하세요.', '글자, 숫자, 공백, -, _ 만 쓸 수 있습니다.', '이 이름은 모두에게 보입니다. 실명은 쓰지 마세요.', '이번 주', '전체', '건너뛰기', '대단한 기록! 확인 후 순위표에 표시됩니다.', '지금은 순위표에 연결할 수 없습니다.', '이 결과는 인정되지 않았습니다.', '아직 아무도 없음'],
  zh: ['排行榜', '你的名次：{n}', '写下你的名字', '这个名字已存在，排在第 {n} 位。请换一个。', '这个名字已存在。请换一个。', '这个名字不能使用。', '3 到 14 个字符。', '只能用文字、数字、空格、- 和 _。', '所有人都会看到这个名字。请不要写真名。', '本周', '历史', '跳过', '好厉害！审核后会出现在排行榜上。', '现在无法连接排行榜。', '这个成绩未被接受。', '还没有人']
};
for (const l in LB_TXT) ['lbTitle', 'lbPlace', 'lbAsk', 'lbTaken', 'lbTaken0', 'lbBad', 'lbShort', 'lbChars', 'lbNote', 'lbWeek', 'lbAll', 'lbSkip', 'lbHeld', 'lbErr', 'lbNo', 'lbNobody'].forEach((k, i) => { if (TXT[l]) TXT[l][k] = LB_TXT[l][i]; });
const LANG_NAMES = { en: 'English', ka: 'ქართული', es: 'Español', pt: 'Português', fr: 'Français', de: 'Deutsch', it: 'Italiano', ru: 'Русский', tr: 'Türkçe', ja: '日本語', ko: '한국어', zh: '中文' };
let lang = store.get('lang', '');
if (!TXT[lang]) { const n = (navigator.language || 'en').slice(0, 2).toLowerCase(); lang = TXT[n] ? n : 'en'; }
const T = (k) => (TXT[lang] && TXT[lang][k]) || TXT.en[k];
function fitCont() {                             // Continue (ad): a word too long for the middle of the button gets smaller, not over its arrow
  const B = $('btnContinue'), b = B && B.querySelector('b'); if (!b || B.classList.contains('hidden')) return;
  b.style.fontSize = ''; const room = B.offsetWidth * 0.42, w = b.offsetWidth;   // (layout sizes: the pulse scales the button, not these)
  if (w > room && room > 0) b.style.fontSize = Math.max(16, parseFloat(getComputedStyle(b).fontSize) * room / w).toFixed(1) + 'px';
}
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = T(el.dataset.t); });
  // Continue (ad): the word big, what it costs (the ad) small under it
  const cs = document.querySelector('#btnContinue [data-t="cont"]');
  if (cs) { const t = cs.textContent, i = t.search(/[（(]/); if (i > 0) cs.innerHTML = '<b>' + t.slice(0, i).trim() + '</b><small>' + t.slice(i) + '</small>'; }
  document.querySelectorAll('#langs button').forEach((b) => b.classList.toggle('on', b.dataset.l === lang));
  const a = CFG.about;
  // About: who made it, then his contacts and pages as buttons (each opens in a new tab; an empty link in CFG is left out)
  const link = (href, name, what) => href ? '<a class="btn ghost" href="' + href + '" target="_blank" rel="noopener"><b>' + name + '</b><span>' + what + '</span></a>' : '';
  $('about').innerHTML = '<span class="aboutBy">' + T('credit').replace('{a}', a.author || a.studio).replace('{s}', a.studio.replace(/ /g, '\u00a0')) + '</span>' +
    '<span class="aboutLinks">' + link(a.email && 'mailto:' + a.email, 'E-mail', a.email) + link(a.youtube, 'YouTube', '@6FingerGames') + link(a.tiktok, 'TikTok', '@6fingergames') +
    link(a.itch, 'itch.io', a.itch && a.itch.replace(/^https?:\/\//, '').replace(/\/$/, '')) + link(a.fab, 'Fab', a.fab && decodeURIComponent(a.fab.split('/').pop())) + link(a.site, '6fingergames.com', '') + '</span>';
}

/* ====================================================== canvas / layout */
const cv = $('c'), ctx = cv.getContext('2d');
const stage = $('stage');
let dpr = 1, sc = 1, VW = 800, VH = 600, GY = 420, cssW = 800, cssH = 600;
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.5 : 2);
  const r = stage.getBoundingClientRect();
  cssW = Math.max(200, r.width); cssH = Math.max(200, r.height);
  sc = Math.min(cssH / 600, cssW / 700);
  VW = cssW / sc; VH = cssH / sc;
  GY = VH * (VW > VH ? 0.70 : 0.62);
  cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
}

/* ====================================================== pre-rendered soft sprites (dust, glows) */
const SPR = {};
function mkSprite(sz, stops) {
  const c = document.createElement('canvas'); c.width = c.height = sz;
  const g = c.getContext('2d'), r = g.createRadialGradient(sz / 2, sz / 2, 1, sz / 2, sz / 2, sz / 2);
  stops.forEach((s) => r.addColorStop(s[0], s[1]));
  g.fillStyle = r; g.fillRect(0, 0, sz, sz);
  return c;
}
SPR.dust = mkSprite(96, [[0, 'rgba(165,140,112,0.6)'], [0.5, 'rgba(130,108,86,0.3)'], [1, 'rgba(100,80,62,0)']]);
SPR.dark = mkSprite(96, [[0, 'rgba(34,26,21,0.85)'], [0.55, 'rgba(34,26,21,0.4)'], [1, 'rgba(34,26,21,0)']]);
SPR.shade = mkSprite(64, [[0, 'rgba(0,0,0,0.72)'], [0.45, 'rgba(0,0,0,0.55)'], [0.75, 'rgba(0,0,0,0.22)'], [1, 'rgba(0,0,0,0)']]);   // his contact shadow: soft all the way out (the user: no sharp edge)
SPR.fog = mkSprite(128, [[0, 'rgba(120,112,104,0.5)'], [0.6, 'rgba(120,112,104,0.18)'], [1, 'rgba(120,112,104,0)']]);
SPR.gold = mkSprite(64, [[0, 'rgba(255,205,80,0.95)'], [0.35, 'rgba(255,170,40,0.35)'], [1, 'rgba(255,150,20,0)']]);
SPR.cyan = mkSprite(64, [[0, 'rgba(160,245,255,0.95)'], [0.35, 'rgba(80,210,255,0.35)'], [1, 'rgba(60,180,255,0)']]);
SPR.green = mkSprite(64, [[0, 'rgba(170,255,200,0.95)'], [0.35, 'rgba(70,255,150,0.38)'], [1, 'rgba(40,255,120,0)']]);
SPR.haze = mkSprite(128, [[0, 'rgba(62,55,48,0.92)'], [0.55, 'rgba(56,50,43,0.5)'], [1, 'rgba(50,44,38,0)']]);   // the collapse's dust cloud
SPR.foot = mkSprite(128, [[0, 'rgba(54,47,40,0.97)'], [0.5, 'rgba(50,43,37,0.66)'], [1, 'rgba(46,40,34,0)']]);   // the dense dust rolling at its foot
SPR.red = mkSprite(64, [[0, 'rgba(255,70,50,0.95)'], [0.4, 'rgba(255,40,30,0.4)'], [1, 'rgba(255,20,10,0)']]);   // a nugget that does not fit in the full bag blinks red
SPR.fire = mkSprite(96, [[0, 'rgba(255,170,70,0.9)'], [0.4, 'rgba(255,100,30,0.4)'], [1, 'rgba(255,60,10,0)']]);

/* ====================================================== art (img/*.png, made from the user's pictures in Art by _tools/make_img.ps1 and make_canyon.ps1) */
const IMG = {};
['underwater.png', 'float_barrel.png', 'float_box.png', 'gate_timL.png', 'gate_timR.png', 'gate_frameB.png', 'gate_frameF.png', 'gate_gateB.png', 'gate_gateF.png', 'gate_leafL.png', 'gate_leafR.png', 'gate_lock.png', 'rock10.png', 'beam1.png', 'beam2.png', 'back.jpg', 'cart1.png', 'cart2.png', 'cart3.png', 'cart4.png', 'cart3b.png', 'cart3f.png', 'crate.png', 'barrels.png', 'stalFall.png', 'stalTriple.png', 'tank.png', 'gold.png', 'pulley.png', 'lantern.png', 'lava_splash.png', 'chainlong.png', 'bd_head.png', 'bd_mid.png', 'bd_mid2.png', 'bd_tail.png', 'ground1.png', 'ground2.png', 'ground3.png', 'chasmL.png', 'chasmR.png', 'm_head.png', 'm_coatL.png', 'm_coatR.png', 'm_uarmF.png', 'm_farmF.png', 'm_uarmN.png', 'm_farmN.png', 'm_farmNP.png', 'm_thighF.png', 'm_shinF.png', 'm_thighN.png', 'm_shinN.png', 'm_pick.png', 'm_face2.png', 'm_face3.png', 'm_face4.png', 'm_face5.png', 'm_face6.png', 'm_face7.png', 'rocks.png', 'loot.png', 'rail.png', 'canyon_bg.jpg', 'tower1.png', 'tower2.png', 'column.png', 'stalac.png', 'stalag.png', 'woodpile.png', 'ramp1.png', 'ramp2.png', 'chain.png', 'rails_broken.png', 'crystal_bg.jpg', 'crystals.png', 'pin1.png', 'pin2.png', 'pin3.png', 'ice_bg.webp', 'ice_arch.webp', 'ice_beams.webp', 'ice_cave.webp', 'ice_lake.webp', 'ice_fg.webp', 'ice_track.png', 'ice_column.webp', 'ice_gate.webp', 'ice_ic2.webp', 'ice_ic3.webp', 'ice_ic4.webp', 'ice_ic5.webp'].forEach((f) => {
  const i = new Image(); i.src = 'img/' + f; IMG[f.replace(/\.\w+$/, '')] = i;
});
function im(k) { const i = IMG[k]; return i && i.complete && i.naturalWidth ? i : null; }
// (the user 2026-12-12: "some sprites came in late") the loading screen: the menu shows only once every picture, the font and
// every sound file are here (a file that fails counts as done, so one bad file cannot hold the game back)
(() => {
  const el = document.getElementById('boot'); if (!el) return;
  const wait = (i) => (i.complete && i.naturalWidth ? Promise.resolve() : new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }));
  const css = [];   // the pictures the style sheet uses (HUD icons, buttons): asked for now, not when first shown
  try { for (const sh of document.styleSheets) for (const r of sh.cssRules) for (const m of r.cssText.matchAll(/url\("?([^")]+)"?\)/g)) { const i = new Image(); i.src = new URL(m[1], sh.href || location.href).href; css.push(i); } } catch (e) {}
  const jobs = [...Object.values(IMG), ...document.querySelectorAll('img'), ...css].map(wait);
  if (document.fonts && document.fonts.load) jobs.push(document.fonts.load('700 20px "Russo One"').catch(() => {}));
  jobs.push(...Snd.prefetch());
  const bar = el.querySelector('i'); let n = 0;
  jobs.forEach((p) => p.then(() => { n++; bar.style.width = (n / jobs.length * 100).toFixed(1) + '%'; }));
  Promise.all(jobs).then(() => { el.classList.add('gone'); setTimeout(() => el.remove(), 450); });
})();
const booting = () => !!document.getElementById('boot');
// warm-up (the performance test, 2026-12-06): the first time a big picture is drawn the browser decodes it and sends it to the graphics
// card, and the pieces made once (bubbles, shards, the collapse's heap...) are made then: the ice hall's first frame took 170 ms, the
// first crystal to burst 60. So while the main menu shows, one of them is done each frame (out of sight: drawn so only its corner
// pixel falls on the screen's corner, which the scene covers right after)
const WARM = { q: null, done: false };
function warmStep() {
  if (WARM.done) return;
  if (!WARM.q) {
    const ks = Object.keys(IMG); if (ks.some((k) => !IMG[k].complete)) return;   // (all loaded first)
    WARM.q = ks.map((k) => () => { const i = im(k); if (!i) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(i, 1 - i.naturalWidth, 1 - i.naturalHeight); ctx.restore(); });
    WARM.q.push(() => [RAD_AMB, RAD_POOL, RAD_TR, RAD_LAVA, RAD_WALL].forEach(radSpr), () => bubSprites(), () => slidePile(), () => deepDark(), () => iceLight(), () => { const b = im('ice_beams'); if (b) iceDust(b); });
    CRY.forEach((_, ci) => WARM.q.push(() => cryShards(ci)));
    for (let v = 0; IMG['cart' + (v + 1)]; v++) WARM.q.push(() => cartShards(v));
  }
  const f = WARM.q.shift(); if (f) f(); else WARM.done = true;
}
let lanternDone = null;   // green-tinted copy of the lantern (banked)
function lanternTinted() {
  if (lanternDone) return lanternDone;
  const i = im('lantern'); if (!i) return null;
  const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight;
  const g = c.getContext('2d'); g.drawImage(i, 0, 0);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(60,255,130,0.55)'; g.fillRect(0, 0, c.width, c.height);
  return (lanternDone = c);
}

let barrelsD = null;      // darkened barrels for the background plane
function barrelsDark() {
  if (barrelsD) return barrelsD;
  const i = im('barrels'); if (!i) return null;
  const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight;
  const g = c.getContext('2d'); g.drawImage(i, 0, 0);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(8,5,3,0.5)'; g.fillRect(0, 0, c.width, c.height);
  return (barrelsD = c);
}

/* ====================================================== tuning */
const PPM = 40;                 // pixels per metre
const GRAV = 2100, JUMP_V = 700;
const CEIL = 340;               // tunnel height
const CAP = 44;                 // bag capacity (weight units)
const START_X = 0;
const DASH_MULT = 1.5, DASH_DRAIN = 50, STAM_REGEN = 24, STAM_DELAY = 0.45;
const HOLD_DASH = 0.16;         // seconds of holding before a tap turns into a dash
const WALL_RATIO = 0.86;        // collapse speed as a share of run speed
const WALL_PULL = 0.6;          // extra wall speed per px of gap beyond GAP_EQ (rubber band)
// how much faster it gets with the difficulty, and the quake's surge at the start and late in a run (the user, 2026-12-02: at 2074 m it
// came on so fast that no running or dashing could get away; was +0.06 and +0.45 all along). In an object so the tests can try others
// (the user, 2026-12-04, after a run of 5557 m without a death: too easy now; set it halfway between: 0.04 and +38%)
const TUNE = { wallLate: 0.04, surge: 0.45, surgeLate: 0.38 };   // (measured 2026-12-02: with 0.02 / 0.30 late in a run 79% of the bot's runs got past 1000 m, 40% with 0.06 / 0.45)
const GAP_EQ = 340;
const AIR_DRAIN = 2.5, AIR_DASH = 3, TANK_AIR = 45, SUFFOCATE_T = 3.2;   // oxygen
const PS = 1.25;                // the miner is drawn this much bigger than the 75-unit base figure (hit boxes stay the same)
const HANDS = 118;              // height of the hands above the feet when hanging on a cable
const PICK_MAX = 5;             // pickaxes you can carry
const HANG = 62;               // the cable itself is drawn this far above the grip: pulley wheels on top, rope below, handle in the hands
const LEDGE_D = 100, LEDGE_DX = 10;   // fell into a hole: hanging from its far edge, feet this far below the floor, body this far before the edge
const LEDGE_T = [0.12, 0.12, 0.46];   // ledge: drop and catch, hang, pull himself up (seconds)
const CUT_K = 0.9, SLAB = 30;         // crumbling floor: it breaks up behind you at this share of the run speed, in slabs this wide
const RIDE_K = 1.75, RIDE_CRUISE = 1.4, RIDE_FLOOR = 12; // riding a cart: its top speed when pushed and the speed it rolls at on its own (shares of the run speed); the miner's feet stand this high inside it
const PUMP_ACC = 170, RIDE_DRAG = 90;    // pushing the cart (hold): how fast it speeds up; left alone it slows back to cruising speed (px/s per s)
const GATE_IRON_K = 1.6, GATE_WOOD_K = 1.15, GATE_W = 64, GATE_H = 196;   // a cart breaks through an iron gate from 1.6x the run speed, a wooden one from 1.15x; the gate's size
const BIG_HOLE = 260;
// heaps of timber on the rails (the user, 2026-12-01: late in a run the collapse cannot be outrun): from PILE_FROM metres on, about every
// PILE_EVERY metres. Jump it, and the collapse jams on it for PILE_HOLD seconds before it breaks through; run into it, smash it or shoot
// it and it holds nothing back
const PILE_FROM = 3000, PILE_EVERY = 120, PILE_HOLD = 0.35, PILE_W = 100;   // (PILE_W: the drawn width of his picture)
const ROLL_T = 0.44;                  // the landing roll after a big jump
// big jump off a rubble hill: where you tap before the lip (px) decides the takeoff (perfect / good / weak); the gap behind needs a real jump
const LEAP_PERFECT = [-12, 28], LEAP_GOOD = [-40, 60], LEAP_WEAK = 95;
const LEAP_G = 700;                   // gravity in the big jump: a long, flat flight across the lava
const LAVA_D = 95;                    // the lava lies this far below the floor in a lava chasm
/* ---- the crystal hall (the user's request 2026-12-02; his pictures: the hall bg_cave_crystal_v2, his crystals, his rock spires).
   The mine track runs along a rock shelf through a great cave of glowing crystals. Where the shelf is broken, a crystal stands in the
   gap on a rock spire rising out of the deep, each one higher than the last. Land on one and it rings: tap as he touches down (when
   the ring closes, as on the big jump) and it throws him up onto the next one; the last one throws him out across the hall in slow
   motion. Miss and he comes down onto the shelf and runs on (the slower way: the collapse stays closer). The collapse comes along the
   shelf as anywhere else and shatters the crystals behind him. ---- */
// img/crystals.png (_tools/make_crystal.js): per cluster [x, y, w, h, the row its solid foot ends on, the middle of the foot]
const CRY = [[1164, 0, 211, 239, 238, 94], [587, 0, 106, 253, 252, 55], [188, 0, 211, 286, 284, 86], [403, 0, 180, 263, 260, 83], [697, 0, 177, 250, 247, 89], [878, 0, 166, 248, 247, 103], [0, 0, 184, 289, 287, 98], [1379, 0, 205, 229, 227, 100], [1588, 0, 144, 228, 224, 69], [303, 293, 142, 146, 145, 66], [157, 293, 142, 181, 180, 52], [0, 293, 153, 211, 209, 71], [1904, 0, 116, 212, 209, 57], [1048, 0, 112, 247, 245, 51], [1736, 0, 164, 220, 218, 81]];
// img/pin1..3.png: the spires (size, where the tip is, how wide each is 1/10 .. 10/10 of its height below the tip, in shares of its height)
const PIN = [{ w: 607, h: 505, peak: 252, wd: [0.168, 0.347, 0.44, 0.501, 0.62, 0.747, 0.855, 0.943, 1.121, 0.281] }, { w: 747, h: 512, peak: 393, wd: [0.244, 0.348, 0.482, 0.637, 0.756, 0.838, 1.01, 1.211, 1.387, 0] }, { w: 607, h: 648, peak: 353, wd: [0.165, 0.25, 0.338, 0.424, 0.512, 0.586, 0.651, 0.756, 0.852, 0] }];
const CRY_PADS = [0, 2, 3, 4, 5, 6, 7, 14, 11], CRY_CROWN = [6, 2, 0], CRY_WIDE = [0, 7, 2];   // bushy clusters to land on; the biggest for the last one of a row; the widest for the first
const CRY_G = 1250;                   // the pull on a bounce from crystal to crystal: a long, light flight
const CRY_PITCH = 440, CRY_GAP = 200, CRY_GAP2 = 140, CRY_STEP = 90, CRY_LOW = 55;   // the broken shelf: gaps this far apart; the first of a row this wide (its crystal near the far edge: an ordinary jump comes down on it), the others as wide as an ordinary hole (the way along the shelf is ordinary jumps); each crystal this much higher than the last; the first one's top above the rails
const CRY_WIN = 0.2, CRY_LATE = 0.08; // a tap up to this long before he touches down, or this long after, throws him on
const CRY_FLY = 1.0, CRY_LAND = 950;  // the last crystal's throw across the hall: game seconds (in slow motion), how far ahead he comes down
const CRY_ZOOM = 0.66;                // the camera pulls back in the hall
// the ice hall, the boss stage (the user's design, 2026-12-03): no side-scrolling in it, he runs wall to wall and back on the frozen
// lake. (the user, 2026-12-04, with his picture: "the scene must look like this, no more, no less, neat, no extra rubbish".) So the
// camera shows nearly his whole picture (2560x1080; PAN: the share of its width in view) and moves only a little, with him from one
// end of the lake to the other ("the camera must move a little": he cut the layers for the parallax): his six layers (Art/icicles)
// each where it sits in his picture (x, y in its pixels, measured on his Desktop/Referance.jpg, _tools/make_ice.js), each at its own
// speed (f: 1 = the ice he runs on, less = further back, more = in front). The camera never goes past the picture's edges, and the
// rocks in front (fastest) still cover them (iceRange); checked: no pixel empty, no cut edge in view. On a screen of
// another shape the rest is dark like his picture's edges (EDGE; its outer columns are 0..12). On each side, past the picture, his Rock
// Column (COL, in the hall's colours; gap from the picture's edge and its top, in his picture's pixels): he comes in from the tunnel
// behind the left one and leaves behind the right one; the tunnel ends at a column's middle. STUB: the end of his hanging track
// sticking out of the dark at the right edge, where he drew it (s = his pixels per track pixel). K: world units per picture pixel.
// In picture pixels: he runs on row FLOOR and turns at TL and TR (the lake's ends: he runs from one edge to the other, the user). ACC:
// how hard he stops and runs off again at a turn (he turns round at once, no squash); SLOW: his speed while holding "slow"
const ICE = { K: 0.8, W: 2560, H: 1080, FLOOR: 792, TL: 450, TR: 2100, ACC: 4000, SLOW: 0.5, PAN: 0.9, FGF: 1.25,
  L: [['ice_bg', 355, 0, 0.35], ['ice_arch', 370, 0, 0.6], ['ice_beams', 1059, 0, 0.6], ['ice_cave', 0, 0, 0.85], ['ice_lake', 19, 442, 1]], FG: [['ice_fg', 0, 558, 1.25]],
  EDGE: '#010206', COL: { gap: 10, top: -90, w: 582, h: 1251 }, STUB: { show: 110, y: 523, s: 0.4288 },
  GATE: { sx: 0.8, sy: 1.25, by: -330, cx: 768, in: -70, IC: [['ice_ic5', 200, 0.52, 443], ['ice_ic2', 305, 0.66, 577]] },   // (sizes and places read off his Photoshop picture: [name, x from the rock's middle, scale, top height])
  CUT_OUT: 0.12, CUT_IN: 0.3, WATER: [620, 868, 1880, 1080] };
// (the user, 2026-12-04, with a frame of the way in: the tunnel's empty roof as the camera pulled back, a black hole beside the column,
// a straight cut edge of his rocks: bad.) Now the way in is a change of scene behind his Rock Column, which stands in the tunnel at
// its normal size (xc): the tunnel and its camera stay as they are up to it; when he is behind its middle the view dips to black
// (CUT_OUT s), the camera is set on his picture and he is put just left of its edge, and it comes back (CUT_IN s) as he walks in.
// The tunnel goes on RUN past the column (never seen) before the hall. WATER: where the water under the ice is (his picture's px)

/* ====================================================== state */
let st = 'menu';                // menu | play | dying | over | pause
let demo = true;
const P = { x: 0, y: 0, vy: 0, grounded: true, coyote: 0, buffer: 0, stam: 100, stamT: 0, air: 100, dashing: false, stumble: 0, inv: 0, ph: 0, jumpHeld: false, zip: null, zipCool: 0, stepN: 0, picks: 2, throwCd: 0, throwT: 0, relT: 0, landT: 0, landD: 0.2, landHard: false, gsp: 0, ledge: null, ride: null, rideOff: 0, mom: 0, leap: null, roll: 0, onRamp: null, pump: false, pumpWas: false, pumpK: 0, rideTap: 0 };
const W = { x: -400 };
const inp = { down: false, downT: 0, pressed: false, jumpOnly: false, btnDash: false, throwReq: false, pc: false };   // pc: the button held came from a keyboard or a mouse
let lastInput = IS_MOBILE ? 'touch' : 'pc';         // which hints to show: one-finger (touch) or keys (PC)
let G = null;
let obs = [], items = [], lanterns = [], zips = [], parts = [], shots = [];
let camX = 0, camLead = 0, shake = 0, hitstop = 0, timeScale = 1, flashRed = 0, flashWhite = 0, lampFlick = 1, camZ = 1;   // camZ < 1: the camera has pulled back (the trestle)
let conts = 0, AUTO = false;
const MAX_CONT = 3;              // continues for an ad per run (the user: also after the second and the third death); always voluntary
let accum = 0, last = 0, rafId = 0, paused = false;
const MOUTH = { dx: 0, dy: 0, t: -9 };   // where his mouth was drawn, from P (world units): the bubbles come out of it
const LAMP = { x: 0, y: 0 };    // screen position of the helmet lamp (for lighting)

function newGame(isDemo) {
  demo = !!isDemo;
  G = {
    t: 0, dist: 0, banked: 0, bagV: 0, bagW: 0, streak: 0, runSpeed: 340, gap: 400, heat: 1, rec: store.get('bestDist', 0), recPassed: false,
    genX: START_X + 700, nextTank: 2800, nextPick: 1500, surge: 0, surgeLeft: 0, warnLeft: 0, seg: null, events: 0, lastEvent: '', nextPile: PILE_FROM * PPM, rainT: 0, rumbleT: 0, settleT: 0,
    chain: 0, chainT: 0, deadT: 0, drown: null, cause: 'wall', suffT: 0, lowAirMsg: 0, boulder: null, boulderT: 0,
    bots: { jumpHold: 0 }, fullMsgT: 0, stats: { banks: 0, hits: 0, smashes: 0, near: 0, tanks: 0, zips: 0, ledges: 0, rides: 0, rideEnd: '', boulders: 0, boulderHits: 0, ores: 0, leaps: 0, rolls: 0, leapQ: '', gates: '', tr: '' }
  };
  Object.assign(P, { x: START_X, y: 0, vy: 0, grounded: true, coyote: 0, buffer: 0, stam: 100, stamT: 0, air: 100, dashing: false, stumble: 0, inv: 0, ph: 0, jumpHeld: false, zip: null, zipCool: 0, stepN: 0, picks: 2, throwCd: 0, throwT: 0, relT: 0, landT: 0, landD: 0.2, landHard: false, gsp: 0, ledge: null, ride: null, rideOff: 0, mom: 0, leap: null, roll: 0, onRamp: null, pump: false, pumpWas: false, pumpK: 0, rideTap: 0 });
  timeScale = 1; Snd.setSlow(0); Snd.duck(false); P.fling = null; P.dive = null; P.swim = null; P.flop = null; P.headIn = null; P.tilt = 0; P.hop = null; P.cry = null; P.cryTap = null; P.cryLast = null;
  P.ice = null; P.iceT = null; P.iceHang = null; P.onIci = null; P.pin = null; P.kick = null; G.iceOut = 0; P.dir = 1; P.vx = 0; P.fx = 1; iceFade = 0; G.xSkip = 0; document.body.classList.remove('iceHall');   // the ice hall: running left or right, his speed along, which way he faces (-1..1, turning)
  if (!isDemo && TEST_KIND[TEST_START]) { G.testStart = TEST_START; G.dOff = TEST_D * 1600; if (TEST_START === 'pile') G.nextPile = START_X + 900; }
  W.x = P.x - 520;
  obs = []; items = []; lanterns = []; zips = []; parts = []; shots = []; zones = []; debris = []; wallFx = []; flyers = []; floorBases = []; toeFx = [];
  camX = P.x - VW * 0.3; camLead = 0; camZ = 1; camGyR = 0; canyonK = 0; shake = 0; hitstop = 0; timeScale = 1; flashRed = 0; flashWhite = 0;
  inp.down = false; inp.downT = 0; inp.pressed = false; inp.jumpOnly = false; inp.btnDash = false; inp.throwReq = false;
  conts = 0;
  Snd.zipOn(false); Snd.cart(0);
  generate();
}
function difficulty() { return Math.min(1, (G.dist + (G.dOff || 0)) / 1600); }
// test starts, only in the local test copy (TEST STARTS/*.bat): ?start=<set piece> begins every run a few seconds before it (Play again
// starts there again), &d=0..1 makes it feel that far into the game (iron gates, wider gaps). On the real site this does nothing.
const TQ = CFG.lock.allowLocalhost ? new URLSearchParams(location.search) : null;
const TEST_START = TQ ? (TQ.get('start') || '').toLowerCase() : '', TEST_D = TQ ? clamp(parseFloat(TQ.get('d')) || 0, 0, 1) : 0;
const TEST_LATE = TQ ? clamp(parseFloat(TQ.get('late')) || 0, 0, 200) : 0;   // &late=15: the ice hall starts 15 s before its stairs come
const TEST_KIND = { cavein: 'cavein', quake: 'quake', leap: 'leap', ride: 'ride', 'gate-iron': 'ride', 'gate-wood': 'ride', boulder: 'boulder', gauntlet: 'gauntlet', train: 'train', trestle: 'trestle', water: 'water', pile: 'train', crystal: 'crystal', ice: 'ice' };

/* ====================================================== level generation */
function addRock(x) { const o = { t: 'rock', x, w: 42 + ((Math.random() * 18) | 0), h: 34 + ((Math.random() * 10) | 0), seed: Math.random() }; obs.push(o); return o; }
function addPile(x) { const o = { t: 'pile', x, w: 62, h: 50, s: 0, hold: 0, k: 0, seed: Math.random() }; obs.push(o); return o; }   // s: 0 ahead of him, 1 he has jumped it, 2 the collapse is jammed on it
function addCrate(x) { const o = { t: 'crate', x, w: 50, h: 44, dead: false }; obs.push(o); return o; }
function addPit(x, w) { const o = { t: 'pit', x, w, big: w > 260 }; obs.push(o); return o; }
// crumbling floor: cracked from end to end; once you are on it, it breaks up behind your heels slab by slab and chases you to its end.
// s: 0 waiting, 1 breaking (everything before o.slab is gone), 2 all gone. If it catches you, you fall in and hang from its edge.
function addCrumble(x, w) { const o = { t: 'crumble', x, w, s: 0, cut: x, slab: x, wait: 0, seed: Math.random() }; obs.push(o); return o; }
// a rock with veins of gold in it: jump it like any rock, or break it with the pickaxe and the gold spills out ahead of you
function addOre(x) { const o = { t: 'rock', ore: true, x, w: 54, h: 42, seed: 0.8 + Math.random() * 0.2 }; obs.push(o); return o; }
// an empty cart standing on the rails: jump into it and it rolls off with you, faster than you can run
function addRideCart(x) {   // an empty cart (3 or 4) that is cut in halves, so the miner sits inside it
  const vs = [2, 3].filter(hasHalves), v = vs.length ? vs[(Math.random() * vs.length) | 0] : 2 + ((Math.random() * 2) | 0), o = { t: 'cart', ride: true, x: x + 8, w: CART_W[v] - 16, h: CART_H[v], v, mv: false, grp: { go: false }, rot: 0, rv: 0, fall: null, seed: Math.random() }; obs.push(o); return o; }
// where a hole ends right now (a crumbling floor grows as it breaks up); null = no hole (yet)
function holeEnd(o) {
  if (o.t === 'pit') return o.x + o.w;
  if (o.t !== 'crumble' || o.s === 0) return null;
  return o.s === 2 ? o.x + o.w : (o.slab > o.x + 2 ? o.slab : null);
}
// a big stalactite: hangs from the ceiling rock, breaks off when you come close, falls well ahead of you and sticks into the floor as a tall spike
// (jump it or smash it with the pickaxe). tip = height of its point above the floor.
const STAL_LEN = 125, STAL_BURY = 36;   // landed it still stands ~89 high: you can just jump it, smashing it is easier
function addStal(x) { const o = { t: 'stal', x, w: 34, h: STAL_LEN - STAL_BURY - 2, s: 0, tip: CEIL + 22 - STAL_LEN, v: 0, tilt: (Math.random() - 0.5) * 0.26, seed: Math.random() }; obs.push(o); return o; }
// A train of n coupled mine carts (sprites cart1..cart4: 1,2 loaded with coal, 3,4 empty). Each cart is its own solid box,
// the boxes touch, so the player can run along the roofs. A moving train shares one "go" flag.
const CART_W = [85, 89, 89, 84], CART_H = [70, 76, 59, 59];   // sprite width (world units), solid height: a cart reaches about the miner's chest
function addCart(x, moving, n) {
  n = n || 1;
  const grp = { go: false }, vs = [];
  for (let i = 0; i < n; i++) { let v = (Math.random() * 4) | 0; if (i && v === vs[i - 1] && Math.random() < 0.6) v = (v + 1 + ((Math.random() * 3) | 0)) % 4; vs.push(v); }
  let sxp = x, first = null, lastO = null;
  for (let i = 0; i < n; i++) {
    const v = vs[i], last = i === n - 1;
    const pitch = last ? CART_W[v] : (CART_W[v] + CART_W[vs[i + 1]]) / 2 - 8;
    const o = { t: 'cart', x: sxp + 8, w: last ? CART_W[v] - 16 : pitch, h: CART_H[v], v, mv: !!moving, grp, rot: 0, seed: Math.random() };   // sprite is drawn from o.x - 8
    obs.push(o); if (!first) first = o; lastO = o;
    sxp += pitch;
  }
  return { x: first.x, w: lastO.x + lastO.w - first.x };
}
function addItem(x, y, k) { items.push({ x, y, k, got: false }); }
function coinLine(x, n, y, k) { for (let i = 0; i < n; i++) addItem(x + i * 34, y, k || 'c'); return x + n * 34; }
function coinArc(cx, n, peak, k) { for (let i = 0; i < n; i++) { const u = n === 1 ? 0.5 : i / (n - 1); addItem(cx + (i - (n - 1) / 2) * 34, 22 + Math.sin(u * Math.PI) * peak, k && i === (n >> 1) ? k : 'c'); } }
function jumpSpan() { return Math.max(270, G.runSpeed * 0.69 + 50); }   // minimum space between two jumps
function zipY(z, x) { const u = clamp((x - z.x1) / (z.x2 - z.x1), 0, 1); return lerp(z.y1, z.y2, u) - 18 * Math.sin(Math.PI * u); }

const PATTERNS = [
  // [name, minDifficulty, weight, fn(x) -> end x]
  ['goldLine', 0, 3, (x) => { const n = 5 + ((Math.random() * 4) | 0); const e = coinLine(x, n, 22); if (n > 6 && Math.random() < 0.5) items[items.length - 4].k = 'n'; return e; }],
  ['rockArc', 0, 4, (x) => { const r = addRock(x + 120); coinArc(r.x + r.w / 2, 5, 88); return r.x + r.w + 80; }],
  ['crate', 0, 3, (x) => { const c = addCrate(x + 100); coinLine(c.x + 90, 5, 22); return c.x + 90 + 5 * 34; }],
  ['pit', 0, 3, (x) => { const w = 105 + Math.random() * 45; const p = addPit(x + 140, w); coinArc(p.x + w / 2, 5, 96, 'n'); return p.x + w + 90; }],
  ['cart', 0.04, 3, (x) => { const c = addCart(x + 130, false, Math.random() < 0.4 ? 2 : 1); coinArc(c.x + c.w / 2, 5, 92); return c.x + c.w + 90; }],
  ['crumble', 0.06, 3, (x) => { const w = 330 + Math.random() * 150; const c = addCrumble(x + 160, w); coinLine(c.x + 80, 5, 22, null); return c.x + w + 90; }],
  ['ore', 0.05, 2, (x) => { const r = addOre(x + 140); coinArc(r.x + r.w / 2, 3, 92); return r.x + r.w + 300; }],
  ['doubleRock', 0.1, 3, (x) => { const g = jumpSpan(); const a = addRock(x + 120); const b = addRock(a.x + g); coinArc(a.x + a.w / 2, 3, 80); coinArc(b.x + b.w / 2, 3, 80); return b.x + b.w + 80; }],
  ['chasm', 0.1, 3, (x) => {
    const w = 380 + Math.random() * 90, p = addPit(x + 300, w);
    const z = { x1: p.x - 80, x2: p.x + w + 80, y1: 216, y2: 136, pit: p }; zips.push(z);
    for (let i = 0; i < 6; i++) { const cx = lerp(z.x1 + 90, z.x2 - 90, i / 5); addItem(cx, zipY(z, cx) - 40, i === 2 || i === 3 ? 'n' : 'c'); }
    return z.x2 + 110;
  }],
  ['crateRock', 0.1, 2, (x) => { const c = addCrate(x + 100); const g = jumpSpan(); const r = addRock(c.x + g); coinArc(r.x + r.w / 2, 5, 90); return r.x + r.w + 80; }],
  ['stalZone', 0.15, 3, (x) => { const a = addStal(x + 200); coinLine(a.x + 70, 4, 22, 'n'); const b = addStal(a.x + 70 + 4 * 34 + 120); return b.x + 110; }],
  ['crumbleRock', 0.2, 2, (x) => { const w = 520 + Math.random() * 120; const c = addCrumble(x + 160, w); const r = addRock(c.x + w * 0.52); coinArc(r.x + r.w / 2, 3, 86, 'n'); return c.x + w + 90; }],
  ['smashRun', 0.2, 2, (x) => { let cx = x + 100; for (let i = 0; i < 3; i++) { const c = addCrate(cx); addItem(c.x + 22, 70, 'c'); cx += 150; } return coinLine(cx, 4, 22, 'n') + 20; }],
  ['cartRoll', 0.25, 3, (x) => { const c = addCart(x + 620, true, 2 + (Math.random() < 0.5 ? 1 : 0)); coinArc(c.x + c.w / 2, 3, 96); return c.x + 300; }],
  ['pitRock', 0.25, 3, (x) => { const w = 110 + Math.random() * 40; const p = addPit(x + 140, w); coinArc(p.x + w / 2, 3, 96); const r = addRock(p.x + w + jumpSpan() - 60); coinArc(r.x + r.w / 2, 3, 84, 'n'); return r.x + r.w + 80; }],
  ['gemRisk', 0.3, 2, (x) => { const r = addRock(x + 120); const s = addStal(r.x + r.w + jumpSpan() - 30); addItem(r.x + r.w + 60, 118, 'g'); coinLine(r.x + r.w + 100, 3, 108); return s.x + 110; }],
  ['triplePit', 0.45, 2, (x) => { const g = jumpSpan() + 20; let cx = x + 120; for (let i = 0; i < 3; i++) { const w = 105 + Math.random() * 40; const p = addPit(cx, w); coinArc(p.x + w / 2, 3, 96, i === 1 ? 'n' : null); cx = p.x + w + g; } return cx - g + 90; }],
  ['crumbleCrate', 0.35, 2, (x) => { const w = 480 + Math.random() * 100; const c = addCrumble(x + 160, w); coinLine(c.x + 60, 4, 22); addCrate(c.x + w * 0.58); return c.x + w + 90; }],
  ['oreStal', 0.3, 1, (x) => { const r = addOre(x + 140); const s = addStal(r.x + r.w + jumpSpan() + 40); return s.x + 260; }]
];
function pickPattern() {
  const d = difficulty(); let tot = 0;
  const ok = PATTERNS.filter((p) => d >= p[1]);
  ok.forEach((p) => { tot += p[2]; });
  let r = Math.random() * tot;
  for (const p of ok) { r -= p[2]; if (r <= 0) return p; }
  return ok[0];
}
// an oxygen tank: usually on the path, sometimes as a reward for a risky jump
function placeTank(x) {
  const r = Math.random();
  if (r < 0.7) { addItem(x + 90, 30, 't'); return x + 200; }
  if (r < 0.88) { const p = addPit(x + 140, 125); addItem(p.x + p.w / 2, 104, 't'); coinArc(p.x + p.w / 2, 3, 96); return p.x + p.w + 110; }
  const rk = addRock(x + 120); addItem(rk.x + rk.w / 2, 100, 't'); return rk.x + rk.w + 90;
}
/* ---- pacing: the tunnel is laid out in a repeating cycle so the run breathes instead of ticking along at one rate:
     run (starts loose, gets denser) -> set piece -> run -> rest at a lantern (a breather, the collapse falls back a little) -> run ...
   A set piece is one scripted moment with its own build-up: the roof caving in ahead, an earthquake that sends the collapse surging,
   a runaway train of carts, the floor giving way under your feet into a chasm. Zones remember where each part is, so the game can react. ---- */
let zones = [];
function zoneAt(x) { for (let i = zones.length - 1; i >= 0; i--) { const z = zones[i]; if (x >= z.x0 && x < z.x1) return z; } return null; }
function nextEventKind() {
  const d = difficulty(), n = G.events;
  if (G.forceEvent) return G.forceEvent;        // (tests)
  if (G.testStart && n === 0) return TEST_KIND[G.testStart];
  if (n === 0) return 'cavein';                  // the first ones always come in this order, each teaches one thing
  if (n === 1) return 'quake';
  if (n === 2) return 'leap';
  if (n === 3) return 'ride';
  if (n === 4) return 'boulder';
  if (n === 5) return 'trestle';
  if (n === 6) return 'water';
  if (n === 7) return 'crystal';
  if (n === 9) return 'ice';                   // the ice hall, the last of the fixed ones (the user, 2026-12-08): one random stage after the crystal hall, not straight after it
  const pool = ['cavein', 'quake', 'train', 'ride', 'boulder', 'leap'].concat(d >= 0.25 ? ['gauntlet', 'gauntlet'] : []).concat(d >= 0.2 ? ['trestle', 'water', 'crystal'] : []).filter((k) => k !== G.lastEvent);
  return pool[(Math.random() * pool.length) | 0];
}
function buildEvent(x, kind) {                    // lays out a set piece starting at x, returns its end and when it triggers
  const d = difficulty();
  if (kind === 'cavein') {                       // the roof comes down ahead: stalactites break off one after another
    addItem(x + 80, 30, 'p');                    // a pickaxe right before it
    const n = d < 0.2 ? 2 : 3, g = jumpSpan() + 70;
    let cx = x + 620;
    for (let i = 0; i < n; i++) { const s = addStal(cx); if (i < n - 1) coinLine(s.x + 80, 3, 22, i === 1 ? 'n' : null); cx += g; }
    return { end: cx + 120, trig: 260 };
  }
  if (kind === 'quake') {                        // open ground, then the earth roars and the collapse surges: run for it
    coinLine(x + 260, 6, 22); coinLine(x + 700, 6, 22, null); coinLine(x + 1140, 5, 22);
    items[items.length - 3].k = 'n';
    return { end: x + 1450, trig: 160 };
  }
  if (kind === 'train') {                        // a runaway train of carts rolls at you: jump on and run over the roofs
    coinLine(x + 160, 4, 22);
    const n = d < 0.4 ? 3 : 4, c = addCart(x + 820, true, n);
    coinArc(c.x + c.w / 2, 5, Math.max(...obs.slice(-n).map((o) => o.h)) + 70);
    return { end: c.x + c.w + 160, trig: 120 };
  }
  if (kind === 'ride') {                         // an empty cart on the rails: jump in and it carries you off. Stalactites come down on the track
    addItem(x + 100, 30, 'p');                   // (smash them or jump out), and the track ends at a hole: jump out before the cart goes over
    coinLine(x + 240, 4, 22);
    const cart = addRideCart(x + 640), t0 = cart.x + cart.w + 260, L = 2400 + 400 * d;
    // most rides have a gate across the track: wooden (the cart smashes it) or iron (push the cart up to speed, or break the lock)
    const tg = G.events === 0 && G.testStart === 'gate-iron' ? { iron: true } : G.events === 0 && G.testStart === 'gate-wood' ? { iron: false } : null;
    const gate = tg || (Math.random() < 0.75 ? { iron: true } : null)   // one gate for all now (the user, 2026-12-11: the wooden one looked and broke the same);
    for (let k = 0; k < 3; k++) { const ax = t0 + L * (0.12 + k * 0.33); coinArc(ax, 5, 150, k === 1 ? 'g' : 'n'); if (!(gate && k === 1)) coinLine(ax + 220, 4, 46); }
    addStal(t0 + L * 0.3);
    if (gate) addGate(t0 + L * 0.62, gate.iron);
    else if (d >= 0.15) addStal(t0 + L * 0.68);
    const p = addPit(t0 + L, 190); p.rideEnd = true;
    return { end: p.x + p.w + 220, trig: 300 };
  }
  if (kind === 'ice') {                          // the ice hall (ICE): the tunnel comes in at its mouth (m0), the collapse seals it behind him
    const K = ICE.K, w = ICE.W * K, cw = ICE.COL.w * K, gap = ICE.COL.gap * K, xc = x + 640;   // his rock (ICE.GATE, his Photoshop picture 2026-12-04) in the tunnel: behind its middle the scene changes
    const X0 = xc + ICE.GATE.in, m0 = X0;          // his picture starts right behind his rock (the user, 2026-12-04: past it the ice cave, not the tunnel)
    const c0 = X0 + w + gap;                       // the right column's left side; the tunnel goes on from its middle (m1)
    const z = { t: 'ice', x: X0, w, x0: X0, x1: X0 + w, m0, m1: c0 + cw / 2, xc, cL: xc - ICE.GATE.cx * ICE.GATE.sx, c0, tl: X0 + ICE.TL * K, tr: X0 + ICE.TR * K, cut: 0, ct: 0 };
    obs.push(z);
    return { end: c0 + cw + 600, trig: 300 };
  }
  if (kind === 'crystal') {                      // the crystal hall: a broken shelf, crystals in the gaps, each higher (see CRY_*)
    coinLine(x + 140, 4, 22); addItem(x + 380, 30, 't');   // a breath of air before it
    const m0 = x + 640, z = { t: 'hall', x: m0, w: 9000, m0, m1: m0 + 9000, x1: m0 + 9000, cr: [], seed: Math.random() };
    obs.push(z);
    coinLine(m0 + 180, 5, 22);
    const vx = (340 + 130 * Math.min(1, difficulty() + 0.03)) * 1.15;                // a bounce's speed along (fixed when it is laid out, so the gold hangs in its path)
    const row = (x0, n) => {                     // n gaps in a row, a crystal in each, each one higher; returns where the last one throws him to
      let prev = null;
      for (let k = 0; k < n; k++) {
        // the first one stands where an ordinary jump over its gap comes down (a quick tap or a long press, at this speed), the gap ending
        // a little past it; the others in the middle of an ordinary hole
        const d0 = clamp(0.4 * vx / 1.15, 120, 200), gw = k === 0 ? d0 + 60 : CRY_GAP2, gx = x0 + k * CRY_PITCH + (CRY_GAP - gw) / 2, p = addPit(gx, gw); p.hall = z;
        const last = k === n - 1, top = CRY_LOW + k * CRY_STEP, cx = gx + (k === 0 ? d0 : gw / 2);
        const ci = last ? CRY_CROWN[(Math.random() * CRY_CROWN.length) | 0] : k === 0 ? CRY_WIDE[(Math.random() * CRY_WIDE.length) | 0] : CRY_PADS[(Math.random() * CRY_PADS.length) | 0];
        const ch = last ? 210 : k === 0 ? 190 : 150 + 11 * k, pad = ch * (k === 0 ? 0.36 : 0.3);
        const c = { t: 'crystal', x: cx - pad, w: pad * 2, cx, top, pad, ch, ci, k, n, last, s: 0, ring: 0, hitT: -9, pin: (Math.random() * 3) | 0, flip: Math.random() < 0.5, hall: z, seed: Math.random() };
        obs.push(c); z.cr.push(c);
        if (prev) {                              // gold in the bounce from the one before (a nugget at the top, a crystal before the last)
          prev.next = c; const T = (cx - prev.cx) / vx, vy = (top - prev.top + 0.5 * CRY_G * T * T) / T; prev.T = T;
          for (const u of [0.32, 0.5, 0.68]) { const t = T * u; addItem(prev.cx + vx * t, prev.top + vy * t - 0.5 * CRY_G * t * t + 34, u === 0.5 ? (last ? 'g' : 'n') : 'c'); }
        }
        prev = c;
        if (!last) coinLine(gx + gw + 70, 3, 22);   // on the shelf between two gaps (the slower way)
      }
      const cr = prev, X1 = cr.cx + CRY_LAND, g = FLING_G, T = CRY_FLY, vy = (0.5 * g * T * T - cr.top) / T, v = (X1 - cr.cx) / T;
      cr.land = X1;
      for (let i = 1; i <= 7; i++) { const t = T * (0.06 + i * 0.1), y = cr.top + vy * t - 0.5 * g * t * t; addItem(cr.cx + v * t, y + 34, i === 2 ? 'g' : i === 4 || i === 6 ? 'n' : 'c'); }   // and in the throw across the hall
      return X1;
    };
    const landA = row(m0 + 600, 3);
    addItem(landA + 200, 30, 't');               // air half way (both ways come past it)
    const rk = addRock(landA + 520); coinArc(rk.x + rk.w / 2, 3, 88, 'n');
    const landB = row(rk.x + rk.w + 520, 5);
    coinLine(landB + 220, 5, 22);
    z.m1 = z.x1 = landB + 760; z.w = z.m1 - m0;
    return { end: z.m1 + 440, trig: 200 };
  }
  if (kind === 'water') {                        // a flooded shaft: dive in head first, swim through, climb out on the far side
    coinLine(x + 140, 4, 22); addItem(x + 330, 30, 't');   // a breath of air before it
    const w0 = x + 640, ws = WT.WS, wb = WT.WB, z = { t: 'water', x: w0, ws, wb, logs: [], ceil: [], rocks: [], cur: [], bub: [], mist: [], pops: [], spl: [], drops: [], sink: [], seed: Math.random() };
    const fk = Math.random() < 0.5 ? ['barrel', 'box'] : ['box', 'barrel'];
    z.logs.push(floater(w0 + 430, fk[0]), floater(w0 + 720, fk[1]));   // floating barrel and crate (the user's, 2026-12-11; they were logs): dive under them
    const p1a = w0 + 980, p1b = waterRock(z, p1a, ws - 150, 0.7 + 0.05 * d);   // a flooded passage: his rock (Rock_10) comes down into the water
    const r0 = p1b + 320;
    if (0) for (let i = 0; i < 3; i++) { const rr = 38 + rnd(0, 28); z.rocks.push({ x: r0 + i * 160 + rnd(-20, 20), y: wb + rr * 0.75, r: rr, seed: Math.random() }); }
    for (let i = 0; i < 4; i++) addItem(r0 + 80 + i * 80, wb + 110, i === 2 ? 'g' : 'n');   // gold down between the rocks: worth the breath
    const c0 = r0 + 560, c1 = c0 + 380; z.cur.push([c0, c1, -130]);   // a current along the surface pushes you back; deeper it is calm
    const p2a = c1 + 180, p2b = waterRock(z, p2a, ws - 190, 0.84 + 0.06 * d);   // the long passage (an air pocket before it), an air tank half way
    addItem((p2a + p2b) / 2, ws - 250, 't');
    coinLine(w0 + 60, 4, ws - 10); coinLine(p1b + 50, 4, ws - 10); coinLine(p2b + 90, 5, ws - 10);   // gold along the surface
    // (the user 2026-12-11: no dip, no shelf, no roof slabs: a level pool under his picture.) A long tunnel of his rocks
    // (Rock_10, one after another, no gap to come up in) that no one can swim through on one breath: the tanks inside it are the way
    // (each +45 air); with both there is plenty, with one it is just enough, with none he runs out. Its length goes with the speed
    z.ry = ws - 135; z.roof = []; z.posts = []; z.carts = []; z.lamps = []; z.crys = []; z.rail = [];
    const t0 = p2b + 520, sw = (340 + 130 * d) * WT.SWIM_K, TT = 20 - d, tl = TT * sw * 1.12;
    let tx = t0; const tun = [];
    const nR = Math.max(2, Math.round((tl - 70) / (RK10.w * 0.975 * 0.86 - 70))), kR = ((tl - 70) / nR + 70) / (RK10.w * 0.975);   // whole rocks, sized so the tunnel is just that long (its length decides the air)
    for (let r = 0; r < nR; r++) { const lo = ws - 160 - rnd(0, 40); const e = waterRock(z, tx, lo, kR); tun.push([tx, e, lo]); tx = e - 70; }
    const tEnd = tx + 70; z.tun = { a: t0, b: tEnd };
    for (const f of [0.36, 0.68]) { const xx = t0 + (tEnd - t0) * f, c = tun.find((q) => xx >= q[0] && xx <= q[1]); addItem(xx, (c ? c[2] : ws - 180) - 70, 't'); }
    for (let q = 0; q < 4; q++) coinLine(t0 + (tEnd - t0) * (0.12 + q * 0.22), 4, ws - 300 - (q % 2) * 50);
    coinLine(t0 - 360, 4, ws - 10); coinLine(tEnd + 140, 5, ws - 10);
    const sB = tEnd;
    { const kk = () => (Math.random() < 0.5 ? 'barrel' : 'box');   // (the user 2026-12-13) more of them where you come up between the rocks; wide gaps left between them to breathe, clear of the gold and of the rush of air
      z.logs.push(floater(p1b + 430, kk()), floater(p1b + 720, kk()), floater(tEnd + 470, kk())); }
    const gx = sB + 700; z.gey = { x: gx, a: gx - 90 };  // the rush of air
    z.x1 = gx + 300; z.w = z.x1 - w0;
    z.vents = []; for (let vx = w0 + 160 + rnd(0, 200); vx < gx - 260; vx += 380 + rnd(0, 420)) z.vents.push({ x: vx, c: Math.random(), next: rnd(0, 2), y: wb + rnd(6, 40) });   // (the user) plants on the bottom giving off air: little streams of bubbles here and there
    obs.push(z);
    return { end: z.x1 + GEY_LAND + 380, trig: 300 };
  }
  if (kind === 'trestle') {                      // timber trestles over a lava canyon: a roller-coaster ride, seen from far (see updateCoaster)
    addItem(x + 270, 30, 'p'); addItem(x + 340, 30, 'p');   // pickaxes for the lever (and a spare)
    addItem(x + 430, 30, 't');                   // and air: the ride over the canyon is long
    coinLine(x + 500, 4, 22);
    const cart = addRideCart(x + 700), a0 = cart.x + cart.w + 180;
    // the profile: up the lift to the first crest, a steep drop into the flat valley of the big loop (the user's gag, see updateLoop),
    // up to crest A, down, crest B, down, crest C (the switch), down, crest D, down onto the far ground. The loop comes before anything
    // that can drop you onto the deck, so every ride goes through it
    const kn = [[a0, 0]], seq = [[300, 30], [120, 30], [270, 30], [100, 20], [320, 20], [150, 30], [250, 30]];
    let kx = a0 + TR_LIFT;
    kn.push([kx, 340 + rnd(-15, 15)]);
    const xe = kx + 560 + TR_LOOP_R + 60;          // the loop's foot (where it starts and ends), in the middle of the flat valley
    kn.push([xe - TR_LOOP_R - 60, TR_LOOP_H], [xe + TR_LOOP_R + 60, TR_LOOP_H]);
    kx = xe + TR_LOOP_R + 60 + rnd(560, 620);
    for (const [h, j] of seq) { kn.push([kx, h + rnd(-j, j)]); kx += rnd(570, 650); }
    kn.push([kn[kn.length - 1][0] + 660, 0]);
    const u = { a: a0, b: kn[kn.length - 1][0], kn, gaps: [], sag: [], fork: null, loop: { x: xe, h: TR_LOOP_H, R: TR_LOOP_R } };
    // the top road comes down onto the deck; the deck runs on to a buffer stop; one last gap, then the far cliff (its top = the floor beyond)
    const T0 = a0 + 240, stopX = u.b + 320, T1 = stopX + TR_GAP;
    const z = { t: 'trestle', x: T0, w: T1 - T0, x1: T1, up: u, junk: [], stopX, seed: Math.random() };
    obs.push(z);
    Object.assign(cart, { coaster: z, lvl: 'G', y: 0, vy: 0, ang: 0 });
    u.arc = trArcTable(z);
    z.m0 = u.a - 900; z.m1 = z.x1 + 620;           // where the tunnel opens into the canyon and closes again (drawMouths): nothing to do or pick up there, the rock in front hides him for a moment
    const K = (i) => kn[i + 3][0], gw = () => 150 + 80 * d + rnd(0, 30);   // (crest A is knot 4: the lift's crest and the loop's valley come first)
    const g1 = K(1) + 40; u.gaps.push([g1, g1 + gw()]);   // just past crest A: a drop onto the slope below
    const sL = 260 + 140 * d, s0 = K(3) + 40; u.sag.push({ a: s0, b: s0 + sL, s: 0, t: 0, d: 1 });   // on the way down from crest B: push and you get across
    const fx = K(5); u.fork = { x: fx, flip: false, lx: fx - 90, flipT: -9 };   // the switch on crest C
    const g2 = K(7) + 30; u.gaps.push([g2, g2 + gw()]);   // past crest D
    z.junk.push({ x: K(2) + 150, w: 46, h: 42, dead: false });   // a crate in the first valley: smash it, or the cart knocks it off and loses speed
    // gold: up the lift, an arc over each gap (a good jump takes it), the top road's reward after the switch, a line in the next valley
    for (let i = 0; i < 5; i++) { const xx = a0 + 220 + i * 60; addItem(xx, trRaw(z, xx) + 46, 'c'); }
    for (const [ga, gb] of u.gaps) { const cx = (ga + gb) / 2, hh = trRaw(z, cx); for (let i = 0; i < 5; i++) addItem(cx + (i - 2) * 38, hh + 62 + 46 * (1 - Math.pow((i - 2) / 2.4, 2)), i === 2 ? 'n' : 'c'); }
    { const xx = fx + 190; addItem(xx, trRaw(z, xx) + 52, 'g'); for (let i = 1; i <= 4; i++) addItem(xx + i * 40, trRaw(z, xx + i * 40) + 46, 'n'); }
    for (let i = 0; i < 5; i++) { const xx = K(6) - 80 + i * 40; addItem(xx, trRaw(z, xx) + 46, 'c'); }
    // the deck far below the top road (the harder road): holes to jump (on foot you can still catch their edge) and a crate,
    // kept clear of where carts drop in
    const clear = [[u.a, T0 + 320], [xe - TR_LOOP_R - 100, xe + TR_LOOP_R + 200], [g1, g1 + 420], [s0, s0 + sL + 420], [fx, fx + TR_DOWN + 200], [g2, g2 + 420], [u.b - 300, T1 + 400]], spots = [];
    const free = (a, b) => clear.every((c) => b < c[0] || a > c[1]);
    for (let k = 0; k < 80 && spots.length < 2 + (d > 0.4 ? 1 : 0); k++) { const w = 110 + 50 * d + rnd(0, 25), px = rnd(T0 + 320, T1 - 400); if (!free(px - 130, px + w + 130)) continue; spots.push([px, w]); clear.push([px - 130, px + w + 130]); }
    for (let k = 0; k < 60; k++) { const px = rnd(T0 + 320, T1 - 400); if (!free(px - 100, px + 150)) continue; spots.push([px, 0]); break; }
    spots.sort((p, q) => p[0] - q[0]).forEach(([px, w]) => { if (w) { const p = addPit(px, w); p.deck = true; coinArc(px + w / 2, 3, 96); } else addCrate(px); });
    const last = addPit(stopX + 6, TR_GAP - 6); last.deck = true;   // on foot it is a jump (miss it and you still catch the edge)
    addItem(T1 + 860, 30, 't'); G.nextTank = Math.max(G.nextTank, T1 + 860 + rnd(3100, 3700));   // the tank that used to come right after the ride: the stretch to the far mouth is longer now
    return { end: T1 + 1100, trig: 300 };
  }
  if (kind === 'leap') {                         // a hill of old rubble with a gap behind it: run up, jump off the lip in slow motion, land and roll
    coinLine(x + 120, 4, 22);
    // (its shape: the user's Ramp-01; it starts exactly where a floor tile ends, so his picture carries the floor on: the user, 2026-11-29)
    const prof = rampProf(RAMP1), RW = RAMP1.lip * RAMP_K, H = prof[prof.length - 1][1], r = { t: 'ramp', x: tileEndAfter(x + 200), w: RW, h: H, prof };
    obs.push(r);
    for (let k = 0; k < 5; k++) { const cx = r.x + 150 + k * 70; addItem(cx, rampH(r, cx) + 22, k === 4 ? 'n' : 'c'); }
    // the chasm opens where the rock under the rails ends (its rails run on over a timber overhang to the broken lip); the far side is
    // as far from the lip as the weakest take-off still clears (gw)
    const lip = r.x + RW, gw = 590 + 75 * d, face = r.x + RAMP1.face * RAMP_K, p = addPit(face, lip + gw - face); p.leap = true; p.lava = true; p.big = false;   // a wide chasm, lava at the bottom
    const lp = rampProf(RAMP2); obs.push({ t: 'ramp', land: true, x: lip + gw, w: lp[lp.length - 1][0], h: lp[0][1], prof: lp, end: lip + gw + (RAMP2.w - RAMP2.edge) * RAMP_K }); { const tg = tileGeo(), e = lip + gw + (RAMP2.w - RAMP2.edge) * RAMP_K; floorBases.push({ x: e, base: e - (tg.tw - tg.st) }); }   // the far side, level with the floor (Ramp-02); the floor tiles start again at its end
    r.pit = p;
    // gold strung along a perfect takeoff's flight; the crystal at its top only a perfect takeoff reaches
    const v = leapVx('perfect'), x0 = lip - 10, y0 = rampH(r, x0), ta = 380 / LEAP_G;
    for (let k = 1; k <= 9; k++) { const tt = k * 0.13; addItem(x0 + v * tt, y0 + 380 * tt - 0.5 * LEAP_G * tt * tt + (Math.abs(tt - ta) < 0.07 ? 44 : 30), Math.abs(tt - ta) < 0.07 ? 'g' : 'c'); }
    coinLine(lip + gw + 560, 5, 22);
    return { end: lip + gw + 950, trig: 200 };
  }
  if (kind === 'boulder') {                      // the collapse spits out a boulder: it rolls after you, faster than you run. Jump when it comes
    coinLine(x + 300, 5, 22); coinLine(x + 820, 5, 22);
    addOre(x + 1240);
    return { end: x + 1600, trig: 120 };
  }
  // gauntlet: the floor gives way behind your heels all the way to a chasm with a cable
  const len = 760 + Math.random() * 180, c = addCrumble(x + 200, len);
  coinLine(c.x + 60, 4, 22);
  const r = addRock(c.x + len * 0.4); coinArc(r.x + r.w / 2, 3, 88, 'n');
  addCrate(c.x + len * 0.74);
  const w = 380 + Math.random() * 80, p = addPit(c.x + len + 120, w);
  const z = { x1: p.x - 80, x2: p.x + w + 80, y1: 216, y2: 136, pit: p }; zips.push(z);
  for (let i = 0; i < 6; i++) { const zx = lerp(z.x1 + 90, z.x2 - 90, i / 5); addItem(zx, zipY(z, zx) - 40, i === 2 || i === 3 ? 'n' : 'c'); }
  return { end: z.x2 + 160, trig: 160 };
}
function startSegment() {
  const s = G.seg, d = difficulty(), x0 = G.genX;
  let seg;
  if (!s || s.type === 'rest') seg = { type: 'run', n: 1, x0, x1: x0 + (s ? rnd(1500, 2100) + 500 * d : G.testStart ? (G.testStart === 'pile' ? 6000 : 300) : 1700) };
  else if (s.type === 'run' && s.n === 1) {
    const kind = nextEventKind(), r = buildEvent(x0, kind);
    seg = { type: 'event', kind, x0, x1: r.end, trig: r.trig }; G.events++; G.lastEvent = kind;
  } else if (s.type === 'event') seg = { type: 'run', n: 2, x0, x1: x0 + rnd(1100, 1600) + 300 * d };
  else {                                         // rest: the lantern, a few calm seconds of just running and picking up gold
    lanterns.push({ x: x0 + 160, done: false, glow: 0 });
    coinLine(x0 + 560, 7, 22);
    seg = { type: 'rest', x0, x1: x0 + 1250 };
  }
  G.seg = seg; zones.push(seg);
  if (seg.type !== 'run') G.genX = seg.x1;
}
function generate() {
  const horizon = P.x + Math.max(VW, 900) + 1500;
  while (G.genX < horizon) {
    if (!G.seg || G.genX >= G.seg.x1) { startSegment(); continue; }
    const s = G.seg;
    if (G.genX >= G.nextTank) {
      const e = placeTank(G.genX);
      G.nextTank = G.genX + rnd(3700, 4700) + 600 * difficulty();
      G.genX = e + jumpSpan() * 0.9 + rnd(0, 120);
      continue;
    }
    if (G.genX >= G.nextPick) {   // a pickaxe lying on the floor
      addItem(G.genX + 100, 30, 'p'); G.nextPick = G.genX + rnd(1500, 2400); G.genX += 260;
      continue;
    }
    if (G.genX >= G.nextPile && s.type === 'run') {
      const o = addPile(G.genX + 140), c = o.x + o.w / 2; addItem(c - 38, 94, 'c'); addItem(c, 112, 'n'); addItem(c + 38, 94, 'c');   // gold in the jump over it, none inside it
      G.nextPile = Math.max(G.nextPile + (G.testStart === 'pile' ? 45 : PILE_EVERY) * PPM * rnd(0.8, 1.2), G.genX + 1800);
      G.genX = o.x + o.w + 80 + jumpSpan() * 0.8; continue;
    }
    const u = clamp((G.genX - s.x0) / (s.x1 - s.x0), 0, 1);   // through the run: room to breathe first, then it closes up
    const p = pickPattern();
    const e = p[3](G.genX);
    G.genX = e + jumpSpan() * lerp(1.5, 0.82, u) + rnd(0, 160) * (1 - difficulty() * 0.6) * (1 - u * 0.5);
  }
  while (zones.length > 1 && zones[0].x1 < P.x - 1200) zones.shift();
  while (obs.length && obs[0].x + (obs[0].w || 60) < P.x - 1100) obs.shift();
  while (items.length && items[0].x < P.x - 1000) items.shift();
  while (lanterns.length && lanterns[0].x < P.x - 1100) lanterns.shift();
  while (zips.length && zips[0].x2 < P.x - 1100) zips.shift();
}

/* ====================================================== particles / popups */
const PCAP = IS_MOBILE ? 140 : 300;
// hard bits flying off. o.k picks what they are: 'rock' / 'wood' = pieces of the painted rock sheet, 'nug' = gold nuggets,
// 'spark' = hot streaks, 'glint' = sparkles of light (these two give light, so they are drawn over the darkness); otherwise small drops
function puff(x, y, n, o) {
  for (let i = 0; i < n && parts.length < PCAP; i++) {
    const a = rnd(-Math.PI, 0) + (o.up ? 0 : Math.PI * 0.5);
    const sp = rnd(o.s0 || 40, o.s1 || 220);
    const life = rnd(0.4, o.life || 0.9);
    const p = { x, y, vx: Math.cos(a) * sp + (o.vx || 0), vy: Math.sin(a) * sp * -1 + (o.vy || 0), life, max: life, g: o.g === undefined ? 900 : o.g, c: o.c || '#a88', r: rnd(o.r0 || 2, o.r1 || 5), nb: !!o.nb };
    if (o.k === 'rock' || o.k === 'wood' || o.k === 'nug') { p.rk = o.k; p.ri = (Math.random() * 14) | 0; p.rot = rnd(0, 6.3); p.vr = rnd(-14, 14); }
    else if (o.k === 'spark') { p.spark = true; p.r = rnd(1, 1.8); p.c = o.c || '#ffe6a8'; }
    else if (o.k === 'glint') p.gl = o.c || '#ffd35c';
    parts.push(p);
  }
}
function dust(x, y, n, o) {   // soft billowing dust clouds
  o = o || {};
  for (let i = 0; i < n && parts.length < PCAP; i++) {
    const life = rnd(0.7, o.life || 1.8);
    parts.push({ x: x + rnd(-(o.spread || 14), o.spread || 14), y: y + rnd(0, 8), vx: rnd(-1, 1) * (o.vx || 60) + (o.dx || 0), vy: rnd(0.3, 1) * (o.vy || 50), life, max: life, g: -(o.rise || 20), spr: o.dark ? SPR.dark : SPR.dust, r: rnd(o.r0 || 16, o.r1 || 34), grow: o.grow || 40, a: o.a || 0.8, nb: true });
  }
}
// (no floating text: what happens is shown by the world itself, the HUD bars and sound)

/* ====================================================== game logic */
function solid(o) { return !o.gone && (o.t === 'rock' || o.t === 'pile' || (o.t === 'cart' && !o.fall && o !== P.ride && !o.done) || (o.t === 'crate' && !o.dead) || (o.t === 'stal' && o.s === 2) || (o.t === 'gate' && !o.open)); }
function isHole(o) { return holeEnd(o) !== null; }
function floorAt(x) {
  let f = 0;
  for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t === 'ramp') { if (x >= o.x && x <= o.x + o.w) f = Math.max(f, rampH(o, x)); continue; } if (solid(o) && x >= o.x && x <= o.x + o.w) f = Math.max(f, o.h); }
  return f;
}
// a rubble hill: it rises slowly at first and steeper towards its lip, like a kicker; behind the lip a gap you have to jump
function rampH(o, x) {
  if (o.prof) {                                    // measured off the user's picture: [distance from its start, height] in world units
    const d = x - o.x, P = o.prof; if (d <= P[0][0]) return P[0][1]; if (d >= P[P.length - 1][0]) return P[P.length - 1][1];
    let i = 1; while (P[i][0] < d) i++;
    const a = P[i - 1], b = P[i], u = (d - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (u * u * (3 - 2 * u));
  }
  const u = clamp((x - o.x) / o.w, 0, 1); return o.h * Math.pow(u, 1.5);
}
// the big jump's ground from the user's pictures (Ramp-01: the take-off, Ramp-02: the far side), measured on them in picture pixels at
// the floor's scale (GSC): where their rails run, so that his feet are on the drawn rails
// (2026-11-29, his redrawn pictures: traced along the near rail's bright top edge, the feet one row under it as on the floor pictures;
// Ramp-01: lip = the end of the broken rail, face = where the rock under it ends; Ramp-02: edge = where the rock begins, its rails level)
// (RAMP_K, by GSC further down, turns these picture pixels into world units)
const RAMP1 = { feet: 148, lip: 546, face: 392, prof: [[0, 0], [44, 2], [84, 4], [124, 7], [164, 11], [204, 16], [244, 21], [284, 28], [324, 37], [364, 48], [404, 56], [444, 66], [474, 69], [494, 70], [524, 67], [546, 65]] };
const RAMP2 = { feet: 59, edge: 258, w: 636, prof: [[0, 0], [378, 0]] };
const rampProf = (R) => R.prof.map(([x, h]) => [x * RAMP_K, h * RAMP_K]);
function rampAt(x) { for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t === 'ramp' && x >= o.x - 2 && x <= o.x + o.w + 2) return o; } return null; }
function inPit(x) {             // the hole under x (a pit, or the part of a crumbling floor that has already fallen)
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i], e = holeEnd(o); if (e === null) continue;
    if (o.t === 'pit' ? x >= o.x + 10 && x <= e - 10 : x >= o.x + 4 && x <= e - 4) return o;
  }
  return null;
}
function nearHole(x, w) {
  for (let i = 0; i < obs.length; i++) { const o = obs[i]; if ((o.t === 'pit' || o.t === 'crumble') && x + w > o.x - 20 && x - w < o.x + o.w + 20) return true; }
  return false;
}
const STUMBLE_T = 0.55;
function iceKey(w) {                               // the ice hall's A / D by his way (the user, 2026-12-06): the key his way = faster (w 1), the other = slower (w -1)
  if (!P.ice) return false; const fwd = P.dir < 0 ? inp.iceA : inp.iceD, back = P.dir < 0 ? inp.iceD : inp.iceA;
  return w > 0 ? fwd && !back : back;
}
function speedNow() {
  if (P.ride) return P.ride.rv;                    // in a cart: as fast as the cart
  if (P.hop) return P.mom;                         // bouncing from crystal to crystal: aimed at the next one's top
  const run = G.runSpeed;
  const wf = 1 - 0.28 * (G.bagW / CAP);
  let sp = run * wf;
  if (P.dashing) sp *= DASH_MULT;
  else if (P.ice && (inp.sDown || inp.btnSlow || iceKey(-1))) sp *= ICE.SLOW;   // the ice hall: S / arrow down / A or D against his way / the SLOW button
  if (P.stumble > 0) sp *= 0.38;
  if (P.air <= 0) sp *= 0.65;
  return Math.max(sp, P.mom);                      // jumped out of a cart: the speed carries on for a moment
}
const BIG_HIT = { cart: 1, boulder: 1, crash: 1, gate: 1, stal_fall: 1 };   // a loud shout; anything else (rock, crate, a spike stuck in the floor) = a short grunt
function hurt(kind) {
  if (P.inv > 0 || (st !== 'play' && !G.sim)) return;
  P.kick = null; P.stumble = STUMBLE_T; P.inv = 1.3; shake = Math.max(shake, 16); hitstop = 0.07; flashRed = 0.5;
  const lost = Math.round(G.bagV * 0.3), lw = G.bagW * 0.3;
  G.bagV -= lost; G.bagW -= lw; G.streak = 0; G.stats.hits++; G.stats.hk = (G.stats.hk || '') + ({ crate: 'k', cart: 'c', rock: 'r', stal: 's', boulder: 'b', crash: 'x', gate: 'G', stal_fall: 'S' }[kind] || '?');
  P.stam = Math.max(0, P.stam - 20);
  if (G.sim) { const z = zoneAt(P.x); (G.stats.hlog = G.stats.hlog || []).push(kind + ' z=' + (z ? z.kind || z.type : '-') + ' y=' + Math.round(P.y) + ' g=' + (P.grounded ? 1 : 0) + ' d=' + (P.dashing ? 1 : 0) + ' near=' + obs.filter((o) => !o.gone && Math.abs(o.x - P.x) < 140).map((o) => o.t + (o.ride ? 'R' : '') + (o.mv ? 'M' : '') + (o.grp && o.grp.go ? 'g' : '') + (o.dead ? 'X' : '') + Math.round(o.x - P.x) + '/' + Math.round(o.w) + 'h' + o.h).join(',')); }
  if (lost > 0) { puff(P.x, P.y + 50, clamp(Math.round(lost / 3), 3, 10), { k: 'nug', s0: 100, s1: 300, up: true, g: 1300, r0: 3, r1: 5, life: 1.3 }); flashEl($('bag')); }   // gold spills out of the bag
  puff(P.x, P.y + 20, 8, { k: 'rock', s0: 60, s1: 260, up: true, r0: 2, r1: 4.5 });
  dust(P.x, P.y + 10, 5, { vx: 120, vy: 80, r0: 18, r1: 36 });
  Snd.hit(); Snd.hurtVoice(!!BIG_HIT[kind]); if (kind === 'cart') Snd.sfx('cart_crash', { v: 0.8 });
}
function bankNow(l) {
  l.done = true; l.glow = 1;
  const mult = Math.min(4, 1 + 0.5 * G.streak);
  const gain = Math.round(G.bagV * mult);
  G.banked += gain; G.bagV = 0; G.bagW = 0; G.streak++; G.stats.banks++;
  P.stam = Math.min(100, P.stam + 35); flashEl($('stam'));
  Snd.bank(); flashWhite = 0.1; shake = Math.max(shake, 3);
  puff(l.x, 205, 16, { k: 'glint', s0: 40, s1: 200, up: true, g: 120, life: 1.2 });   // the lantern flares up and turns green: that is the whole message
  flashEl($('bag')); popScore();
}
function flashEl(el) { el.classList.remove('boost'); void el.offsetWidth; el.classList.add('boost'); }
/* ---- whatever he picks up flies to its place on the HUD along a little arc (gold and crystals to the bag's number, an air tank to the
   air bar, a pickaxe to the pickaxe count) and that place pops when it lands; the bag counts the gold when it gets there (the user,
   2026-11-29). Drawn over everything in the view's units, in real time (it freezes while paused) ---- */
let flyers = [];
function flyTarget(k) { return k === 't' ? 'air' : k === 'p' ? (document.body.classList.contains('touch') ? 'tPick' : 'pickRow') : 'bagTxt'; }
function flyToHud(it, v, w) {
  if (demo || G.sim) return false;
  if (flyers.length > 24) landFlyer(flyers.shift());
  flyers.push({ k: it.k, wx: it.x, wy: it.y, x0: null, y0: null, t: 0, T: 0.55 + Math.random() * 0.1, tgt: flyTarget(it.k), v: v || 0, w: w || 0, spin: rnd(-7, 7) });
  return true;
}
function flyPending() { let v = 0, w = 0; for (let i = 0; i < flyers.length; i++) { v += flyers[i].v; w += flyers[i].w; } return [v, w]; }
function landFlyer(f) {
  const el = $(f.tgt === 'bagTxt' ? 'bag' : f.tgt === 'air' ? 'airRow' : f.tgt); if (!el) return;
  el.classList.remove('hudPop'); void el.offsetWidth; el.classList.add('hudPop');
  if (f.k === 't') flashEl($('air')); else if (f.k === 'p') { flashEl($('tPick')); flashEl($('pickRow')); } else flashEl($('bag'));
}
function drawFlyers(dt) {
  if (!flyers.length) return;
  const r = cv.getBoundingClientRect(), L = im('loot'), box = {}; if (!r.width) return;   // (box: each target's place read once a frame, not once per flyer)
  for (let i = flyers.length - 1; i >= 0; i--) {
    const f = flyers[i], el = $(f.tgt); if (!el) { flyers.splice(i, 1); continue; }
    if (f.x0 === null) { f.x0 = sx(f.wx); f.y0 = sy(f.wy); }
    f.t += dt;
    const b = box[f.tgt] || (box[f.tgt] = el.getBoundingClientRect()), tx = (b.left + b.width / 2 - r.left) / r.width * VW, ty = (b.top + b.height / 2 - r.top) / r.height * VH;
    const u = clamp(f.t / f.T, 0, 1), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;   // eases out of the world, then whooshes in
    const cx = lerp(f.x0, tx, 0.25), cy = Math.min(f.y0, ty) - 70;                               // the arc lifts it up first
    const at = (q) => [(1 - q) * (1 - q) * f.x0 + 2 * (1 - q) * q * cx + q * q * tx, (1 - q) * (1 - q) * f.y0 + 2 * (1 - q) * q * cy + q * q * ty];
    const [x, y] = at(e), s = 1 + 0.65 * Math.sin(Math.PI * e) - 0.25 * e, rot = f.spin * f.t * 0.25;   // it swells on the way and arrives a little smaller
    // a soft glow round it and a short comet tail of light behind it
    const gl = f.k === 'g' || f.k === 't' ? SPR.cyan : SPR.gold;
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 1; k <= 4; k++) { const p = at(Math.max(0, e - k * 0.045)); glow(gl, p[0], p[1], (13 - k * 2) * s, 0.32 * (1 - k / 5)); }
    glow(gl, x, y, 24 * s, 0.4);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    if (L && (f.k === 'c' || f.k === 'n' || f.k === 'g')) sprPiece(ctx, L, LOOT[f.k === 'c' ? 0 : f.k === 'n' ? 1 : 2], x, y, (f.k === 'c' ? 21 : 31) * s, rot);
    else if (f.k === 't' && im('tank')) { const g = im('tank'), w = 15 * s * 1.3, h = w * g.naturalHeight / g.naturalWidth; ctx.drawImage(g, x - w / 2, y - h / 2, w, h); }
    else if (f.k === 'p') { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.7 + rot); drawPickImg(1.05 * s); ctx.restore(); }
    if (u >= 1) { landFlyer(f); flyers.splice(i, 1); }
  }
}
function collect(it) {
  if (it.k === 'p') {
    if (P.picks >= PICK_MAX) return false;
    it.got = true; P.picks++; Snd.gem(); if (!flyToHud(it)) { flashEl($('tPick')); flashEl($('pickRow')); }
    puff(it.x, it.y, 5, { k: 'glint', c: '#e8f0ff', s0: 40, s1: 160, up: true, g: 200, life: 0.7 });
    return true;
  }
  if (it.k === 't') {
    it.got = true; P.air = Math.min(100, P.air + TANK_AIR); G.suffT = 0; G.stats.tanks++;
    Snd.tank(); if (!flyToHud(it)) flashEl($('air')); flashWhite = Math.max(flashWhite, 0.06);
    dust(it.x, it.y, 4, { r0: 12, r1: 26, vx: 90, vy: 30, a: 0.6 });
    return true;
  }
  const w = it.k === 'g' ? 3 : it.k === 'n' ? 2 : 1;
  if (G.bagW + w > CAP) {
    if (!(G.t - (it.noAt ?? -9) < 0.7)) it.noAt = G.t;   // that nugget blinks red: it does not fit (the user, 2026-12-09)
    if (G.fullMsgT <= 0) { G.fullMsgT = 1.2; Snd.full(); const b = $('bag'); b.classList.remove('full'); void b.offsetWidth; b.classList.add('full'); }   // the bag bar shakes red
    return false;
  }
  it.got = true;
  const base = it.k === 'g' ? 10 : it.k === 'n' ? 3 : 1;
  const v = Math.max(1, Math.round(base * G.heat));
  G.bagV += v; G.bagW += w; flyToHud(it, v, w);
  G.chain = Math.min(G.chain + 1, 24); G.chainT = 0.7;
  if (it.k === 'g') Snd.gem(); else Snd.coin(G.chain);
  puff(it.x, it.y, it.k === 'g' ? 7 : it.k === 'n' ? 4 : 2, { k: 'glint', c: it.k === 'g' ? '#9af4ff' : '#ffd35c', s0: 30, s1: 140, up: true, g: 150, life: 0.6 });
  return true;
}
let scoreEl = null;
function popScore() { if (!scoreEl) return; scoreEl.classList.add('pop'); setTimeout(() => scoreEl.classList.remove('pop'), 180); }

/* ---- thrown pickaxes: smash rocks, crates, carts and stalactites; the pickaxe is used up on every hit ---- */
function smashObs(o, s) {
  if (o.t === 'pile') { breakPile(o, 'hit'); puff(s.x, s.y, 9, { k: 'spark', s0: 120, s1: 420, up: true, g: 700, life: 0.35 }); hitstop = Math.max(hitstop, 0.06); flashWhite = Math.max(flashWhite, 0.05); return; }
  o.gone = true; G.stats.smashes++;
  const cx = o.x + o.w / 2, wood = o.t === 'crate' || o.t === 'cart' || (o.t === 'gate' && !o.iron);
  Snd.smash(o.t); shake = Math.max(shake, 9); hitstop = Math.max(hitstop, 0.06); flashWhite = Math.max(flashWhite, 0.05);
  const hy = o.t === 'stal' ? (o.s === 1 ? o.tip + STAL_LEN * 0.5 : o.h * 0.55) : Math.min(o.h || 40, 50) * 0.6;
  puff(cx, hy, 12, { k: wood ? 'wood' : 'rock', s0: 80, s1: 340, up: true, g: 900, r0: 2.5, r1: 5 });
  puff(s.x, s.y, 9, { k: 'spark', s0: 120, s1: 420, up: true, g: 700, life: 0.35 });
  // the thing really breaks apart: heavy pieces fly forward, bounce and kick up dust where they land
  for (let k = 0; k < 10 && parts.length < PCAP; k++) {
    const l = rnd(0.9, 1.5), kind = o.t === 'cart' ? (k % 2 ? 'wood' : 'rock') : wood ? 'wood' : 'rock';
    parts.push({ x: cx + rnd(-o.w / 2, o.w / 2), y: hy + rnd(-16, 16), vx: rnd(-80, 300), vy: rnd(120, 440), life: l, max: l, g: 1300, r: rnd(4, 9), chunk: true, rk: kind, ri: k, rot: rnd(0, 6.3), vr: rnd(-12, 12) });
  }
  dust(cx, 14, 7, { vx: 120, vy: 70, r0: 18, r1: 40, spread: (o.w || 40) / 2 });
  addDebris(cx, o.t, o.w || 40);
  if (o.ore) oreBurst(o);
}
// a gold-bearing rock bursts: nuggets fly out forward and land on the floor ahead (they are real pickups)
function oreBurst(o) {
  G.stats.ores++;
  const cx = o.x + o.w / 2, n = 7 + ((Math.random() * 3) | 0);
  for (let i = 0; i < n; i++) {
    const k = i === 0 && Math.random() < 0.35 ? 'g' : i < 3 ? 'n' : 'c';
    const it = { x: cx + rnd(-12, 12), y: 30 + rnd(0, 20), k, got: false, fly: true, vx: rnd(70, 360), vy: rnd(280, 560) };
    let j = items.length; while (j > 0 && items[j - 1].x > it.x) j--; items.splice(j, 0, it);
  }
  puff(cx, 30, 16, { k: 'glint', s0: 60, s1: 300, up: true, g: 400, life: 0.9 });
  flashWhite = Math.max(flashWhite, 0.08); Snd.gem();
}
function updateItems(dt) {   // nuggets thrown out of an ore rock: arc, bounce once, settle on the floor
  for (let i = 0; i < items.length; i++) {
    const it = items[i]; if (!it.fly) continue;
    it.vy -= 1500 * dt; it.x += it.vx * dt; it.y += it.vy * dt;
    if (it.y <= 20 && it.vy < 0) { it.y = 20; if (it.vy < -260) { it.vy *= -0.32; it.vx *= 0.5; } else it.fly = false; }
  }
}

/* ---- the floor breaking up, one step: grit, and whatever stood there (the pieces of the floor themselves: updateFrag / drawFrag) ---- */
function dropSlab(o, x0, w) {
  puff(x0 + w / 2, 4, 3, { k: 'rock', s0: 20, s1: 120, up: true, g: 1200, r0: 2, r1: 5, life: 1, nb: true });
  // whatever stood on that slab goes down with it
  for (let k = 0; k < obs.length; k++) {
    const q = obs[k]; if (q.gone || q === o || !(q.t === 'rock' || q.t === 'crate' || q.t === 'stal')) continue;
    if (q.t === 'crate' && q.dead) continue;
    const c = q.x + q.w / 2; if (c < x0 || c >= x0 + w) continue;
    q.gone = true;
    if (parts.length < PCAP + 40) parts.push({ x: c, y: (q.h || 40) * 0.5, vx: rnd(-10, 30), vy: 20, life: 1.2, max: 1.2, g: 1500, nb: true, chunk: true, rk: q.t === 'crate' ? 'wood' : 'rock', ri: (Math.random() * 14) | 0, r: Math.min(q.w, 60) / 2.8, rot: 0, vr: rnd(-3, 3) });
  }
}

/* ---- falling into a hole: you throw your arms out, catch the far edge (or the edge of the floor that is still standing),
   hang for a moment while gold spills out of the bag into the dark, then pull yourself up. Costs gold and about a second.
   A chasm is too wide for that: falling into it is the end. ---- */
/* ---- the big jump off a rubble hill: tap at the lip; while he rises time slows right down (the sound goes deep and muffled, the music
   slows with the game), he spreads his arms and legs; past the top it speeds up again, the arms windmill, and he comes down hard.
   A ring closing on the landing spot shows when to tap again: on time he rolls and keeps his speed, otherwise he slams in and staggers. ---- */
function bigLaunch(d) {
  const q = d >= LEAP_PERFECT[0] && d <= LEAP_PERFECT[1] ? 'perfect' : d >= LEAP_GOOD[0] && d <= LEAP_GOOD[1] ? 'good' : 'weak';
  const vy = q === 'perfect' ? 380 : q === 'good' ? 360 : 330;
  P.mom = leapVx(q) + Math.max(0, speedNow() - G.runSpeed) * 0.5;   // running up at a dash carries you further
  P.vy = vy; P.grounded = false; P.coyote = 0; P.buffer = 0; P.jumpHeld = false; P.dashing = false;
  P.leap = { q, phase: 'up', t: 0, tried: false, ok: false };
  G.stats.leaps++; G.stats.leapQ += q[0];
  Snd.jump(); Snd.leap(q === 'perfect');
  dust(P.x, P.y + 2, 5, { vx: 90, vy: 40, r0: 12, r1: 26, a: 0.6 });
  puff(P.x, P.y + 2, 8, { k: 'rock', s0: 40, s1: 200, up: true, g: 1200, r0: 1.5, r1: 4 });
  if (q === 'perfect') { flashWhite = Math.max(flashWhite, 0.12); puff(P.x, P.y + 40, 14, { k: 'glint', s0: 40, s1: 220, up: true, g: 60, life: 1.4 }); }
}
function leapVx(q) { return (q === 'perfect' ? 900 : q === 'good' ? 800 : 680) + (G.runSpeed - 340) * 0.6; }
const LEAP_SLOW = 0.22;   // how fast time runs during the big jump's flight (was 0.36; the user wanted it slower, more Hollywood)
function leapLandIn() {                            // seconds (game time) until he touches the floor again
  const L = floorAt(P.x + P.mom * 0.25), g = LEAP_G; return (P.vy + Math.sqrt(Math.max(0, P.vy * P.vy + 2 * g * (P.y - L)))) / g;   // (the far side may rise a little)
}
function leapInput() {
  const L = P.leap;
  if (P.buffer <= 0) return;
  P.buffer = 0;                                    // rising in slow motion the button does nothing; coming down it is the roll
  if (L.phase === 'down' && !L.tried) { L.tried = true; L.ok = leapLandIn() <= 0.22; L.tapT = G.t; }
}
function updateLeap(dt) {
  const L = P.leap; if (!L) return;
  L.t += dt;
  if (L.phase === 'up' && P.vy <= 0) L.phase = 'down';
  const tf = (P.vy + Math.sqrt(Math.max(0, P.vy * P.vy + 2 * LEAP_G * Math.max(0, P.y)))) / LEAP_G, xl = P.x + speedNow() * tf, short = obs.some((o) => o.lava && xl > o.x && xl < o.x + o.w);   // where he comes back to floor level: over the hole = he falls short
  const slow = !short && leapLandIn() > 0.36;      // nearly the whole flight in slow motion; real speed again for the landing; none when he falls short (no slow fall into the lava: the user, 2026-12-10)
  if (!slow && !L.fast) { L.fast = true; Snd.leapFast(); }
  const target = slow ? LEAP_SLOW : 1;
  timeScale += (target - timeScale) * Math.min(1, dt * (slow ? 16 : 12));
  Snd.setSlow((1 - timeScale) / (1 - LEAP_SLOW));
  if (!demo && P.vy <= 0) { const T = leapLandIn(); Snd.leapRiser(Math.max(0, T - 0.36) / Math.max(LEAP_SLOW * 0.8, timeScale) + Math.min(T, 0.36) / 0.75); }   // real seconds left: the slow part at the slow speed, the last 0.36 s while time speeds back up
  L.hb = (L.hb || 0) + dt / Math.max(0.2, timeScale);   // a slow, heavy heartbeat while time stands still
  if (slow && L.hb > 0.62) { L.hb = 0; if (!demo) Snd.heart(); }
}
function endLeap() { if (P.leap) { P.leap = null; timeScale = 1; Snd.setSlow(0); Snd.leapStop(0.05); } }
function leapLand() {
  const L = P.leap; endLeap(); P.onRamp = null;
  shake = Math.max(shake, 9);
  dust(P.x, 2, 6, { vx: 150, vy: 50, r0: 16, r1: 38 });
  puff(P.x, 4, 10, { k: 'rock', s0: 60, s1: 260, up: true, g: 1200, r0: 2, r1: 4.5 });
  P.roll = ROLL_T; G.stats.rolls++; P.inv = Math.max(P.inv, 0.5); Snd.roll();   // always a roll, no tap needed (the user, 2026-12-10; before: a tap on the ring or a slam): the speed carries on
}
function startLedge(hole) {
  endLeap();
  const edge = holeEnd(hole);
  P.ledge = { edge, hole, t: 0, x0: P.x, y0: Math.min(0, P.y) }; P.hop = null; P.cry = null; P.cryTap = null;
  P.vy = 0; P.grounded = false; P.dashing = false; P.mom = 0; P.stumble = 0; P.kick = null; P.throwT = 0; P.relT = 0;
  G.stats.ledges++; G.streak = 0; G.stats.lk = (G.stats.lk || '') + (hole.rideEnd ? 'r' : hole.t[0]);
  const lost = Math.round(G.bagV * 0.3); G.bagV -= lost; G.bagW -= G.bagW * 0.3;
  if (lost > 0) { puff(edge - LEDGE_DX, 10, clamp(Math.round(lost / 3), 3, 10), { k: 'nug', s0: 40, s1: 160, up: true, g: 1300, r0: 3, r1: 5, life: 1.4, nb: true }); flashEl($('bag')); }
  shake = Math.max(shake, 10); flashRed = Math.max(flashRed, 0.35); hitstop = 0.05;
  Snd.hit(); Snd.voice('v_ledge', { force: true });
}
function updateLedge(dt) {
  const L = P.ledge, D = LEDGE_T[0], Hd = LEDGE_T[1], C = LEDGE_T[2];
  L.t += dt;
  if (L.t < D) {                                   // dropping, arms flung at the edge
    const u = ease(L.t / D); P.x = lerp(L.x0, L.edge - LEDGE_DX, u); P.y = lerp(L.y0, -LEDGE_D, u);
    if (L.t + dt >= D) { Snd.land(true); puff(L.edge, 2, 5, { k: 'rock', s0: 20, s1: 100, up: true, g: 1200, r0: 1.5, r1: 3.5, nb: true }); }
  } else if (L.t < D + Hd) { P.x = L.edge - LEDGE_DX; P.y = -LEDGE_D - 4 * Math.sin(Math.PI * (L.t - D) / Hd); }
  else {                                           // pulling up: the body rises past the hands, a knee goes onto the edge, he stands up
    const c = ease((L.t - D - Hd) / C);
    P.y = lerp(-LEDGE_D, 0, c); P.x = lerp(L.edge - LEDGE_DX, L.edge + 14, ease(clamp((c - 0.35) / 0.65, 0, 1)));
  }
  P.vy = 0; P.grounded = false;
  if (L.t >= D + Hd + C) {
    P.ledge = null; P.y = 0; P.grounded = true; P.inv = Math.max(P.inv, 0.6); P.landT = P.landD = 0.2; P.landHard = false;
    if (L.hole && L.hole.t === 'crumble') L.hole.wait = 0.4;   // the floor holds a moment longer, then keeps breaking
    Snd.land();
  }
}
function falls(hole) {
  if (st !== 'play' && !demo) return;
  if (hole.lava) { die('lava'); return; }
  if (hole.t === 'pit' && hole.w > BIG_HOLE && !hole.leap) { die('fall'); return; }
  startLedge(hole);
}

/* ---- the crystal hall: landing on a crystal and bouncing on (see CRY_*). P.hop: flying from one crystal to the next (its pull is
   CRY_G, its speed along fixed in P.mom, aimed at the next one's top); P.cry: the moment he stands on one, waiting for a late tap;
   P.cryTap: the tap made on the way down to one (too early = no throw) ---- */
function cryAhead() {                              // the crystal he will come down on if nothing changes, and in how many seconds
  const g = P.hop ? CRY_G : GRAV, sp = speedNow(); let best = null;
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i]; if (o.t !== 'crystal' || o.s || o === P.cryLast || o.x - P.x > 1000 || o.x + o.w < P.x - 30) continue;
    const d = P.vy * P.vy + 2 * g * (P.y - o.top); if (d < 0) continue;
    const t = (P.vy + Math.sqrt(d)) / g; if (t < 0) continue;
    if (Math.abs(P.x + sp * t - o.cx) > o.pad) continue;
    if (!best || t < best.t) best = { o, t };
  }
  return best;
}
function cryTouchAt(prevY) {                       // came down onto the top of a crystal this frame?
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i]; if (o.t !== 'crystal' || o.s || o === P.cryLast) continue;
    if (prevY >= o.top - 2 && P.y <= o.top && Math.abs(P.x - o.cx) <= o.pad + 4) return o;
  }
  return null;
}
function cryTouch(c) {
  const tap = P.cryTap && P.cryTap.o === c ? P.cryTap : null;
  P.cryTap = null; P.hop = null; P.y = c.top; P.vy = 0; P.grounded = false; P.mom = 0; P.dashing = false;
  c.ring = 1; c.hitT = G.t;
  if (tap) { cryLaunch(c, tap.ok); return; }      // tapped on the way down: on time it throws him on, too early it does not
  P.cry = { o: c, t: 0 };                           // not yet: a moment on it, a tap now still counts
}
function cryStep(dt) {                             // standing on it for that moment: it gives under him a little
  const C = P.cry, c = C.o; C.t += dt;
  P.y = c.top - 5 * Math.sin(Math.PI * Math.min(1, C.t / CRY_LATE)); P.vy = 0; P.grounded = false;
  P.x += G.runSpeed * 0.3 * dt;
  if (C.t >= CRY_LATE) cryLaunch(c, false);
}
function cryLaunch(c, ok) {
  P.cry = null; P.cryTap = null; P.cryLast = c; P.grounded = false; P.coyote = 0; P.buffer = 0; P.jumpHeld = false; P.dashing = false;
  c.ring = 1; c.hitT = G.t; c.used = ok ? 2 : 1;
  G.stats.cry = (G.stats.cry || '') + (ok ? (c.last ? 'C' : 'p') : 'm');
  const cx = c.cx, cy = c.top;
  if (!demo && !G.sim) Snd.crystal(c.k, ok);
  if (ok && c.next) {                              // up onto the next one: its top at the end of a flight of c.T seconds
    const T = c.T, dx = c.next.cx - P.x, dh = c.next.top - P.y;
    P.mom = dx / T; P.vy = (dh + 0.5 * CRY_G * T * T) / T; P.hop = { to: c.next };
  } else if (ok) {                                 // the last and highest: out across the hall in slow motion, down onto the shelf, a roll
    P.hop = null; flingTo(c.land, CRY_FLY, FLING_G);
    flashWhite = Math.max(flashWhite, 0.14); shake = Math.max(shake, 6);
  } else { P.hop = null; P.mom = 0; P.vy = 430; }   // missed: a little hop off it, down onto the shelf
  if (G.sim) return;
  puff(cx, cy - 6, ok ? 16 : 7, { k: 'glint', c: '#9af4ff', s0: 40, s1: ok ? 260 : 140, up: true, g: 120, life: ok ? 1.1 : 0.7 });
  if (ok) { flashWhite = Math.max(flashWhite, 0.06); shake = Math.max(shake, 3); }
}
function flingTo(x1, T, g, from) {                 // thrown in slow motion from where he is to x1 on the floor, landing in a roll (updateFling); from: his height when not on a floor (out of the water)
  const x0 = P.x, y0 = from !== undefined ? from : Math.max(0, P.y);
  P.fling = { t: 0, T, x0, y0, g, vx: (x1 - x0) / T, vy: (0.5 * g * T * T - y0) / T };
  P.grounded = false; P.dashing = false; P.jumpHeld = false; P.mom = 0; P.tilt = 0; P.vy = P.fling.vy;
  if (!demo) Snd.leap(true);
}
function cryShatter(c) {                           // the collapse has come to it: it bursts into pieces of itself, ringing
  c.s = 2; c.shT = G.t;
  if (G.sim) return;
  const k = c.ch / CRY[c.ci][3], S = cryShards(c.ci);
  if (S) S.forEach((q, i) => { const l = rnd(0.9, 1.5); parts.push({ x: c.cx + (c.flip ? -q.cx : q.cx) * k, y: c.top - c.ch * 0.72 - q.cy * k, vx: rnd(120, 460), vy: rnd(80, 420), life: l, max: l, g: 1300, cs: c.ci, pi: i, ck: k, cf: c.flip, rot: 0, vr: rnd(-9, 9), nb: true }); });
  puff(c.cx, c.top - c.ch * 0.3, 18, { k: 'glint', c: '#9af4ff', s0: 80, s1: 360, up: true, g: 500, life: 1.2 });
  if (!demo && c.x - P.x > -900) Snd.shatter();
}
// the pieces a crystal breaks into: its own picture cut along slanting lines (crystals break across their length), made once per cluster
function cryShards(ci) {
  const key = 'cshard' + ci; if (BAKED[key]) return BAKED[key];
  const img = im('crystals'); if (!img) return null;
  const [ax, ay, w, h, base, fx] = CRY[ci], out = [], NX = 3, NY = 4;
  const pt = (i, j) => [i / NX * w + (i > 0 && i < NX ? (hash(ci * 7.1 + i * 3.3 + j) - 0.5) * w * 0.18 : 0), j / NY * h + (j > 0 && j < NY ? (hash(ci * 5.3 + i * 1.7 + j * 9.1) - 0.5) * h * 0.14 + (i - NX / 2) * h * 0.05 : 0)];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (const tri of [[pt(i, j), pt(i + 1, j), pt(i + 1, j + 1)], [pt(i, j), pt(i + 1, j + 1), pt(i, j + 1)]]) {
    const xs = tri.map((p) => p[0]), ys = tri.map((p) => p[1]), x0 = Math.floor(Math.min(...xs)), y0 = Math.floor(Math.min(...ys)), cw = Math.ceil(Math.max(...xs)) - x0 + 1, chh = Math.ceil(Math.max(...ys)) - y0 + 1;
    const cv2 = document.createElement('canvas'); cv2.width = cw; cv2.height = chh; const g = cv2.getContext('2d');
    g.beginPath(); tri.forEach((p, n) => (n ? g.lineTo(p[0] - x0, p[1] - y0) : g.moveTo(p[0] - x0, p[1] - y0))); g.closePath(); g.clip();
    g.drawImage(img, ax + x0, ay + y0, cw, chh, 0, 0, cw, chh);
    const d = g.getImageData(0, 0, cw, chh).data; let solid = 0; for (let q = 3; q < d.length; q += 16) if (d[q] > 120) solid++;
    if (solid < 6) continue;                       // (empty corners of the picture make no piece)
    const mx = (xs[0] + xs[1] + xs[2]) / 3, my = (ys[0] + ys[1] + ys[2]) / 3;
    out.push({ k: cv2, dx: x0 - mx, dy: y0 - my, w: cw, h: chh, cx: mx - fx, cy: my - base });
  }
  return (BAKED[key] = out);
}

/* ---- riding a cart ---- */
/* ---- the ice hall (ICE): inside it he runs to one wall, turns, runs to the other and back (the user's zigzag); his only ways to dodge
   are slowing down and speeding up. Stage 1 (the user, 2026-12-03): the hall and his running; stage 2 (2026-12-05): the icicles fall (ICI, no damage yet) ---- */
function iceAt(x) { for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t === 'ice' && x >= o.x0 && x <= o.x1) return o; } return null; }
function iceEnter(z) { P.ice = z; P.dir = 1; P.vx = speedNow(); P.fx = 1; document.body.classList.add('iceHall'); }
function iceTurn(d) {
  P.dir = d;
  if (P.grounded) puff(P.x - d * 10, 3, 5, { c: '#dff6ff', s0: 40, s1: 170, up: true, g: 800, r1: 2.2, life: 0.45, nb: true });   // a little ice sprayed up where he plants his foot
}
function iceRun(dt, sp) {                          // returns his speed for the legs
  const z = P.ice, v = P.vx, stop = v * v / (2 * ICE.ACC);   // he brakes into each turn so he stops at the wall, then runs off the other way
  const up = z.stairs && P.dir > 0 && (P.onIci || !P.grounded) && P.x > z.x0 + (z.stairs.base + ICI.STAIR.dx[0] - 200) * ICE.K;   // up the stairs (on them or between them): no braking, no turning
  if (!up && v > 0 && P.dir > 0 && P.x + stop >= z.tr) iceTurn(-1);
  else if (v < 0 && P.dir < 0 && P.x - stop <= z.tl) iceTurn(1);
  const want = P.dir * sp, dv = want - v, a = ICE.ACC * dt;
  P.vx = Math.abs(dv) <= a ? want : v + Math.sign(dv) * a;
  const hi = up ? iceStubEnd(z) + 60 : Math.max(z.tr + 30, Math.min(P.x, iceStubEnd(z)));   // (past the wall only in the air off the stairs; come down there, he runs back)
  const ox = P.x; P.x = clamp(P.x + P.vx * dt, Math.min(z.tl - 30, P.x), hi);   // (coming in from the mouth he is still left of TL: no jump)
  if (!P.grounded && z.ici) for (const c of z.ici) {   // the stairs' icicles: a jump into one's side stops him (running he passes them: no collision on the ice, the user)
    if (!c.stair || c.st !== 'stuck') continue;
    const [cx, hw, cy] = iciCap(c), r = hw + 12; if (P.y >= cy - 4) continue;
    if (ox <= cx - r && P.x > cx - r) { P.x = cx - r; P.vx = 0; } else if (ox >= cx + r && P.x < cx + r) { P.x = cx + r; P.vx = 0; }
  }
  P.fx = P.vx > 0 ? 1 : P.vx < 0 ? -1 : P.dir;     // he faces the way he moves: stopped at the wall he turns round at once
  return Math.abs(P.vx);
}
function iceView() {                               // [zoom, floor line]: PAN of his picture's width in view (or its whole height, on a very wide screen), the picture in the middle
  const Vpx = Math.min(ICE.PAN * ICE.W, ICE.H * VW / VH), z = VW / (Vpx * ICE.K);
  return [z, ((VH - ICE.H * ICE.K * z) / 2 + ICE.FLOOR * ICE.K * z) / VH];
}
function iceRange(vw) {                            // how far the camera may move each way from the picture's middle (picture pixels) for a view vw wide: the
  const h = (ICE.W - vw / ICE.K) / 2 / ICE.FGF;    // rocks in front (they move fastest) must still reach past the view's edges
  return h > 0 ? [-h, h] : [0, 0];
}
function iceCam() {                                // the camera in the hall (null elsewhere): from his picture's left end to its right end as he runs
  // from one end of the lake to the other. From the left column's middle on (he is hidden behind it), so the tunnel is out of sight
  let z = P.ice;
  if (!z) for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t === 'ice' && o.cut >= 2 && P.x < o.x1) { z = o; break; } }
  if (!z) return null;
  const vw = VW / camZ, [lo, hi] = iceRange(vw), u = lerp(lo, hi, clamp((P.x - z.tl) / (z.tr - z.tl), 0, 1));
  return z.x0 + (ICE.W / 2 + u) * ICE.K - vw / 2;
}
let iceFade = 0;                                   // black over the view while the scene changes at the ice hall's way in (0..1)
function iceCutStep(dt) {                          // the way in: behind his left Rock Column the view dips to black, the camera is set on his
  if (G.iceOut > 0) { G.iceOut = Math.max(0, G.iceOut - dt); iceFade = G.iceOut / ICE_HANG.IN2; }   // (the way out: the view comes back in the tunnel)
  for (let i = 0; i < obs.length; i++) {           // picture, he is put just left of its edge, and the view comes back as he walks in
    const z = obs[i]; if (z.t !== 'ice' || z.cut === 3) continue;
    if (!z.cut) { if (P.x < z.xc) continue; z.cut = 1; z.ct = 0; }
    z.ct += dt;
    if (z.cut === 1) { iceFade = Math.min(1, z.ct / ICE.CUT_OUT); if (z.ct >= ICE.CUT_OUT) iceJump(z); }
    else { iceFade = Math.max(0, 1 - z.ct / ICE.CUT_IN); if (z.ct >= ICE.CUT_IN) { z.cut = 3; iceFade = 0; } }
  }
}
function iceJump(z) {                              // (the distance counts only what he ran: the stretch skipped is kept in G.xSkip)
  const nx = z.x0 - 60; G.xSkip = (G.xSkip || 0) + nx - P.x; P.x = nx;
  const v = iceView(); camZ = v[0]; camGyR = v[1]; canyonK = 0;
  const c = iceCam(); if (c !== null) camX = c;
  z.cut = 2; z.ct = 0;
}
function boardCart(o) {
  P.ride = o; o.grp.go = true; o.rv = Math.max(o.rv, speedNow(), G.runSpeed);
  P.rideOff = clamp(P.x - o.x, 10, o.w - 10); P.grounded = true; P.vy = 0; P.dashing = false; P.mom = 0; P.jumpHeld = false;
  if (!o.boarded) { o.boarded = true; G.stats.rides++; }
  if (!Snd.sfx('cart_board')) Snd.land(true); shake = Math.max(shake, 6); flashWhite = Math.max(flashWhite, 0.05);
  puff(o.x + o.w / 2, o.h, 5, { k: 'spark', s0: 60, s1: 220, up: true, g: 600, life: 0.3 });
}
function leaveCart(vy) {                           // out of the cart (jumped, thrown): the cart's speed goes with you
  const o = P.ride; if (!o) return;
  P.ride = null; P.rideTap = 0; P.pump = false; P.mom = o.rv; P.vy = vy; P.grounded = false; P.y = Math.max(P.y, RIDE_FLOOR + 4);
}
function cartJumpOut(held) { P.jumpHeld = held; G.stats.rideEnd += 'j'; leaveCart(JUMP_V); Snd.jump(); }
/* ---- gates across the track (iron or wooden). Never a dead end: a fast cart bursts through and rolls on; a slow one smashes on it and
   throws you out over it, but the gate gives way all the same; the pickaxe breaks the lock and it swings open (the gold behind it stays);
   on foot you burst through it (with a dash, or it hurts) ---- */
function addGate(x, iron) {
  const o = { t: 'gate', x, w: GATE_W, h: CEIL, iron, open: false, openT: 0, gold: [] };
  obs.push(o);
  for (let i = 0; i < 5; i++) { addItem(x + GATE_W + 60 + i * 34, 46, 'n'); o.gold.push(items[items.length - 1]); }   // the reward for opening it cleanly
  return o;
}
function openGate(o, sh) {                         // the pickaxe broke the lock: the gate swings open
  o.open = true; o.openT = G.t; G.stats.gates += 'o'; o.brk = G.t;   // (his gate picture: the leaves burst open, see drawGateArt)
  puff(sh.x, sh.y, 10, { k: 'spark', s0: 120, s1: 420, up: true, g: 700, life: 0.4 });
  shake = Math.max(shake, 5); hitstop = Math.max(hitstop, 0.04);
  if (!Snd.sfx('lock_break') && !Snd.sfx('hit_floor', { v: 1, rate: 1.25 })) Snd.smash();   // recorded gate sounds when they exist, stand-ins until then
  if (!Snd.sfx('gate_swing', { delay: 0.06 })) Snd.sfx('cable_creak', { delay: 0.08, rate: 1.3, v: 1.2 });
}
const GATE_HITS = 3, GATE_KNOCK = 70;                // on foot: knocks to break the gate; how far each one throws him back
function gateHold(o) {                             // a knock it takes (run into it in the air): he bounces off, the leaves rattle on their hinges
  P.x = o.x - 11 - GATE_KNOCK; P.dashing = false; P.stumble = STUMBLE_T; gateFx(o, 50);
}
function gateFx(o, y) {
  o.hitT = G.t; shake = Math.max(shake, 8); hitstop = Math.max(hitstop, 0.05);
  puff(o.x + 20, y, 6, { k: 'spark', s0: 80, s1: 260, up: true, g: 800, life: 0.35 });
  dust(o.x + KICK_AT + 6, 10, 2, { vx: 40, vy: 30, r0: 10, r1: 18 });   // (at the leaves, not over his leg)
  if (!Snd.sfx('gate_iron_smash', { v: 0.55, rate: 1.15 })) Snd.thud(); Snd.hurtVoice(false);
}
/* ---- on foot he kicks the gate open (the user, 2026-12-11: a real kick, not a bump): he brakes into a planted stance, pulls the
   knee up, snaps the leg out and drives the sole flat into the leaves, leaning back against it. If it holds, the blow throws him back
   in a small hop and he runs at it again; the last kick bursts it and he runs on through. KICK_T long, it lands at KICK_HIT ---- */
const KICK_T = 0.55, KICK_HIT = 0.5, KICK_BRAKE = 0.25, KICK_BACK = 30, KICK_AT = 28;   // KICK_AT: where the sole meets the leaves, from o.x
function kickReach() { return (RIG.hipN[0] + 0.9 * LEG_LEN - RIG.ox) * PS * RIG.k; }   // the sole, leg out straight, ahead of P.x
function kickStart(o, sp) {
  const xs = o.x + KICK_AT - kickReach();
  P.kick = { o, t: 0, xs, B: Math.max(4, xs - P.x), dashed: P.dashing, hit: false, held: false };
  P.dashing = false;
}
function kickStep(dt) {
  const K = P.kick; K.t += dt; const u = K.t / KICK_T, tb = KICK_BRAKE;
  P.y = 0; P.vy = 0; P.grounded = true; P.gsp = 0;
  if (u < tb) { const e = u / tb; P.x = K.xs - K.B * (1 - e) * (1 - e); }   // braking into the stance
  else if (!K.hit || K.held) P.x = K.xs;
  if (!K.hit && u >= KICK_HIT) {
    K.hit = true; const o = K.o;
    if (solid(o) && !o.gone) {
      if (K.dashed) P.stam = Math.max(0, P.stam - 12);
      o.hp = (o.hp === undefined ? GATE_HITS : o.hp) - (K.dashed ? 2 : 1); G.stats.gates += K.dashed ? 'd' : 'b';
      if (o.hp > 0) { K.held = true; gateFx(o, 30); if (K.dashed) shake = Math.max(shake, 12); }
      else bustGate(o, true);
    }
  }
  if (K.hit && K.held) {                           // thrown back off it: a small hop backwards
    const v = clamp((u - KICK_HIT) / 0.28, 0, 1);
    P.x = K.xs - KICK_BACK * (1 - (1 - v) * (1 - v)); P.y = 9 * Math.sin(Math.PI * v); P.grounded = v >= 1;
  } else if (K.hit) { P.x += speedNow() * clamp((u - KICK_HIT) / 0.12, 0, 1) * dt; if (u > 0.62) P.kick = null; }   // through: he runs on
  if (P.kick && u >= 1) { P.kick = null; P.y = 0; P.grounded = true; }
}
function kickPose(A) {
  const K = P.kick, u = clamp(K.t / KICK_T, 0, 1), Lr = LEG_LEN, thru = K.hit && !K.held;
  const h = keyAt([[0, 0.86], [0.25, 0.79], [0.42, 0.87], [0.5, 0.85], [0.62, 0.83], [0.8, 0.82], [1, 0.86]], u)[0] * Lr;
  const gN = RIG.hipN[1] + h, gF = gN - FAR_UP;
  // the kicking leg (the near one): trailing, knee pulled high with the boot tucked under it, snapped out level, held, pulled back, set down
  const kn = thru ? [[0, -0.25, 0.2], [0.25, 0.02, 0.3], [0.42, 0.22, 0.6], [0.5, 0.9, 0.5], [0.56, 1.0, 0.42], [0.62, 0.7, 0.25], [1, 0.4, 0]]
                  : [[0, -0.25, 0.2], [0.25, 0.02, 0.3], [0.42, 0.22, 0.6], [0.5, 0.9, 0.5], [0.56, 0.84, 0.52], [0.72, 0.3, 0.42], [0.88, 0.2, 0.12], [1, 0.15, 0]];
  const fN = keyAt(kn, u), fF = keyAt([[0, 0.3, 0.12], [0.18, 0.1, 0], [1, 0.08, 0]], u);   // the other one: planted under him
  [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + fN[0] * Lr, gN - fN[1] * Lr);
  [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] + fF[0] * Lr, gF - fF[1] * Lr);
  A.gy = gN;
  // leans back against the kick (and further as the blow comes back up the leg), arms out for balance: the near one flung back
  const back = K.held ? -0.12 * Math.exp(-Math.pow((u - 0.57) / 0.05, 2)) : 0;
  A.lean = keyAt([[0, 0.22], [0.25, 0.04], [0.42, -0.16], [0.5, -0.3], [0.6, -0.26], [0.82, -0.02], [1, 0.18]], u)[0] + back - (K.dashed ? 0.06 : 0) * Math.sin(Math.PI * clamp((u - 0.3) / 0.4, 0, 1));
  const ar = keyAt([[0, 0.5, 0.9, 0.3, 0.9], [0.25, 0.25, 1.1, 0.9, 1.0], [0.42, 0.7, 1.4, 1.15, 1.25], [0.5, -0.75, 0.45, 1.55, 0.4], [0.6, -0.55, 0.6, 1.35, 0.55], [0.85, 0.3, 0.9, 0.6, 0.9], [1, 0.45, 0.85, 0.3, 0.9]], u);
  if (A.pick === 'carry') { A.sN = lerp(ar[0], 0.3, 0.5); A.eN = 0.7; } else { A.sN = ar[0]; A.eN = ar[1]; }
  A.sF = ar[2]; A.eF = ar[3];
  A.head = -0.55 * A.lean + 0.06 * Math.exp(-Math.pow((u - 0.52) / 0.04, 2));   // eyes on the gate; a jolt at the blow
  A.sq = 0.06 * Math.exp(-Math.pow((u - 0.53) / 0.04, 2)) - 0.03 * Math.exp(-Math.pow((u - 0.45) / 0.05, 2));
  A.key = 'kick'; A.blend = 0.09;
}
function bustGate(o, foot) {                             // burst through: it flies apart and the gold behind it is thrown up over your head
  if (im('gate_frameB')) {                          // his gate picture (iron and wooden alike): the frame stands, the leaves burst open (drawGateArt), no planks
    o.open = true; o.brk = G.t; G.stats.smashes++;
    shake = Math.max(shake, 9); hitstop = Math.max(hitstop, 0.06); flashWhite = Math.max(flashWhite, 0.05);
    dust(o.x + o.w / 2, 14, 6, { vx: 120, vy: 70, r0: 18, r1: 40, spread: o.w / 2 });
  } else smashObs(o, { x: o.x, y: 60 });
  if (o.iron || im('gate_frameB')) { puff(o.x + o.w / 2, 70, 14, { k: 'spark', s0: 150, s1: 520, up: true, g: 800, life: 0.45 }); if (!Snd.sfx('gate_iron_smash')) Snd.sfx('cart_crash', { v: 0.9 }); }
  else if (!Snd.sfx('gate_wood_smash')) Snd.sfx('hit_cart');
  for (let i = 0; i < o.gold.length; i++) { const it = o.gold[i]; if (foot && i % 2 === 0) continue; if (!it.got && !it.fly) { it.fly = true; it.vx = rnd(-240, -70); it.vy = rnd(420, 680); } }   // back over your head: it lands behind you (on foot only every other one goes: the rest is still there to pick up)
}
function gateHint(o) {                             // the first few times an iron gate comes up while you ride: how to get through
  if (demo || G.sim) return;
  for (let k = 0; k < obs.length; k++) {
    const q = obs[k]; if (q.t !== 'gate' || !q.iron || q.open || q.gone || q.hinted) continue;
    const dx = q.x - o.x; if (dx < 0 || dx > o.rv * 1.9) continue;
    q.hinted = true; const n = store.get('gateHints', 0); if (n < 3) { store.set('gateHints', n + 1); toast(T(lastInput === 'touch' ? 'pushHint' : 'pushHintPC')); }
  }
}
/* ---- water: see buildEvent('water'). P.dive = in the air on the way in (P.y = feet, as on foot); P.swim = in the water (P.y = the
   middle of his body, which drawPlayer lays flat). ---- */
const GEY_LAND = 650, GEY_T = 1.15, GEY_G = 1550;   // the rush of air at the end of the water: how far past the far edge he comes down, the flight (game seconds), its pull
const WT = { SLOPE: 220, ZOOM_D: 0.62, WS: -40, WB: -430, SWIM_K: 0.62, BOOST: 1.45, UP: 1250, DOWN: 1150, SINK: 55, STROKE: 240, DRAG: 2.6, AIR_UNDER: 6.3, AIR_UP: 40, ZOOM: 0.72, GYK: 0.42 };
function waterAt(x) { for (let i = 0; i < obs.length; i++) { const z = obs[i]; if (z.t === 'water' && x > z.x - 6 && x < z.x1) return z; } return null; }
/* the rock he swims under is the user's picture (Rock_10, img/rock10.png, _tools/make_rock10.js; 2026-12-01: the packed stones that were
   there were ugly): one copy a passage, hung from the roof at scale k, never stretched. What he bumps against is its own underside:
   bot = the lowest solid row of 36 columns, as a share of the height; hull = the same with the notches between the stones filled */
const RK10 = { w: 867, h: 831, bot: [0.845, 0.935, 0.949, 0.963, 0.969, 0.981, 0.989, 0.988, 0.977, 0.969, 0.958, 0.959, 0.971, 0.98, 0.989, 0.999, 0.999, 0.988, 0.968, 0.957, 0.93, 0.953, 0.959, 0.959, 0.959, 0.953, 0.939, 0.93, 0.923, 0.919, 0.935, 0.935, 0.934, 0.94, 0.94, 0.94] };
RK10.hull = (() => {
  const N = RK10.bot.length, at = (A, i) => A[clamp(i, 0, N - 1)], win = (A, f) => A.map((_, i) => f(at(A, i - 3), at(A, i - 2), at(A, i - 1), at(A, i), at(A, i + 1), at(A, i + 2), at(A, i + 3)));
  const c = win(win(RK10.bot, Math.max), Math.min), m = c.map((_, i) => (at(c, i - 2) + at(c, i - 1) + at(c, i) + at(c, i + 1) + at(c, i + 2)) / 5);
  return m.map((v, i) => (i < 2 ? RK10.bot[i] : Math.max(v, c[i])));
})();
function waterRock(z, a, y, k) {                   // one rock in the pool z: its left end at a, its lowest point at y; returns where it ends
  const c = { a, b: a + RK10.w * k * 0.975, y, k, x0: a - RK10.w * k * 0.015, top: y + RK10.h * k }; z.ceil.push(c); return c.b;
}
function rockUnder(c, x, hull) {                   // the underside of the rock c over x (world height), or Infinity beside it
  const A = hull ? RK10.hull : RK10.bot, N = A.length, u = (x - c.x0) / (RK10.w * c.k); if (u < 0.005 || u > 0.995) return Infinity;
  const f = clamp(u * N - 0.5, 0, N - 1), i = Math.min(N - 2, Math.floor(f));
  return c.top - lerp(A[i], A[i + 1], f - i) * RK10.h * c.k;
}
function rockLid(z, x) {                           // the highest the middle of his body can be under a rock at x (his length of body counts)
  let t = Infinity; for (const c of z.ceil) if (x > c.a - 60 && x < c.b + 60) for (const dx of [-24, -8, 8, 22, 34]) t = Math.min(t, rockUnder(c, x + dx, true) - 22);
  if (z.roof) for (const dx of [-24, 8, 34]) t = Math.min(t, roofUnder(z, x + dx) - 22);   // the sunken mine's roof
  return t;
}
// the sunken mine (buildEvent): its roof's underside over x (world height), Infinity where it is open (a pocket of air); its ends slope up
// to above the surface, so swimming into one he is eased down under it, not stopped
const ROOF_X = 40, ROOF_R = 90;
function roofUnder(z, x) {
  let t = Infinity; if (!z.roof) return t;
  for (const r of z.roof) { if (x < r.a - ROOF_X || x > r.b + ROOF_X) continue; t = Math.min(t, lerp(z.ws + 30, z.ry, ease(Math.min(x - r.a + ROOF_X, r.b + ROOF_X - x) / ROOF_R))); }
  return t;
}
function bedAt(z, x) { const d = z.deep; if (!d || x < d.a || x > d.b) return z.wb; return lerp(z.wb, d.y, ease(Math.min(x - d.a, d.b - x) / WT.SLOPE)); }   // the bottom: deeper under the shelf
function shelfAt(z, x) {                           // [top, bottom] of the shelf of rock at x (nose and tail rounded to a point), or null
  const s = z.shelf; if (!s || x < s.a - 20 || x > s.b + 20) return null;
  const m = (s.top + s.bot) / 2, k = Math.sqrt(ease(Math.min(x - s.a + 20, s.b + 20 - x) / 90)); return [m + (s.top - m) * k, m - (m - s.bot) * k];
}
function capOver(z, x, y) {                        // the underside of what is over a bubble at (x, y): the roof, the shelf, or the surface
  let u = Math.min(z.ws + waveAt(z, x), roofUnder(z, x)); const s = shelfAt(z, x); if (s && y < s[1] + 4) u = Math.min(u, s[1]); return u;
}
// a floating barrel or crate (his pictures): w wide, d of it under the water (it floats a little over half out)
const FLOAT = { barrel: { img: 'float_barrel', w: 112, under: 0.45 }, box: { img: 'float_box', w: 100, under: 0.42 } };
function floater(x, k) { const F = FLOAT[k], i = IMG[F.img], ar = i && i.naturalWidth ? i.naturalHeight / i.naturalWidth : (k === 'box' ? 163 / 184 : 185 / 203); return { x, w: F.w, k, h: F.w * ar, d: F.w * ar * F.under }; }
function waterTopFree(z, x) { let t = z.ws - 16 + waveAt(z, x); for (const l of z.logs) if (x > l.x - 34 && x < l.x + l.w + 30) t = Math.min(t, z.ws - l.d - 23); return t; }   // the surface, or under a log
function waterTop(z, x) { return Math.min(waterTopFree(z, x), rockLid(z, x)); }   // the highest the middle of his body can be at x: the surface, under a log or under a rock
function waterCurrent(z, x, y) { let v = 0; for (const c of z.cur) if (x > c[0] && x < c[1]) v += c[2] * clamp((y - (z.ws - 170)) / 140, 0, 1); return v; }
function waterHint() { if (demo || G.sim) return; const n = store.get('waterHints', 0); if (n < 3) { store.set('waterHints', n + 1); toast(T(lastInput === 'touch' ? 'waterHint' : 'waterHintPC')); } }
function startDive(z, fromGround) {                // off the ledge, head first, in slow motion (or a jump that comes down over the water)
  P.dive = { z, t: 0, ang: fromGround ? 0.3 : 0.9, vx: Math.max(speedNow(), G.runSpeed) * 0.9 };
  if (fromGround) { P.vy = 380; P.grounded = false; P.coyote = 0; }
  P.dashing = false; P.mom = 0; P.jumpHeld = false; P.buffer = 0; G.stats.wt = (G.stats.wt || '') + 'D';
  if (!demo) { Snd.jump(); Snd.voice('v_leap', { force: true }); }
  waterHint();
}
function updateDive(dt) {
  const D = P.dive, z = D.z; D.t += dt;
  P.x += D.vx * dt; P.vy -= GRAV * 0.75 * dt; P.y += P.vy * dt;
  D.ang += (Math.atan2(D.vx, P.vy) - D.ang) * Math.min(1, dt * 10);   // head first, along the way it flies
  timeScale += (0.38 - timeScale) * Math.min(1, dt * 12); Snd.setSlow((1 - timeScale) * 0.45);   // (only a little in the air: the deafness comes at once in the water)
  if (P.y > z.ws + 30) return;
  // into the water: a splash, and he swims
  P.dive = null; timeScale = 1; if (!demo && Snd.slowNow) Snd.slowNow(0.8);   // into the water: the world goes deaf in one instant (the user), then settles (updateSwim)
  P.swim = { z, vy: Math.max(-300, P.vy * 0.35), ang: 2.0, ph: 0, atSurf: false, under: 0 };
  P.y = z.ws - 34; P.vy = 0; P.grounded = false;
  shake = Math.max(shake, 6); flashWhite = Math.max(flashWhite, 0.06);
  waterSplash(z, P.x, 1, D.vx >= 0 ? 1 : -1);    // a real splash (the user)
  if (!Snd.sfx('lava_splash', { rate: 1.7, v: 0.45 })) Snd.thud(); Snd.sfx('drip', { rate: 0.55, v: 1.6 });
}
function updateSwim(dt) {
  const S = P.swim, z = S.z;
  if (z.gey && (S.gey || P.x > z.gey.a)) { geyRise(S, z, dt); return; }
  // forward: the swimming speed, faster with Shift / DASH (it costs stamina like a dash), the current
  const boost = inp.btnDash && P.stam > 1;
  if (boost) { P.stam = Math.max(0, P.stam - DASH_DRAIN * 0.8 * dt); P.stamT = STAM_DELAY; }
  const vx = G.runSpeed * WT.SWIM_K * (boost ? WT.BOOST : 1) * (P.stumble > 0 ? 0.55 : 1) + waterCurrent(z, P.x, P.y);
  P.x += vx * dt; P.gsp = vx;
  // up and down: W (or Space, up, right click, the jump button) swims up, S (or down, a held finger) dives; left alone he sinks slowly,
  // faster with a heavy bag. A tap on the screen is one stroke up
  const up = inp.down && (inp.pc || inp.jumpOnly), down = inp.sDown || (inp.down && !inp.pc && !inp.jumpOnly && inp.downT > HOLD_DASH);
  if (P.buffer > 0) { P.buffer = 0; if (!inp.pc && !inp.jumpOnly) S.vy = Math.max(S.vy, 0) + WT.STROKE; }
  let ay = -(WT.SINK + 75 * G.bagW / CAP);
  if (up) ay += WT.UP; if (down) ay -= WT.DOWN;
  S.vy += ay * dt; S.vy *= Math.exp(-WT.DRAG * dt); S.vy = clamp(S.vy, -320, 320);
  P.y += S.vy * dt;
  // the surface, the bottom; logs and flooded roofs stop you coming up (swim into one at the surface and it hurts)
  const top = waterTopFree(z, P.x), lid = rockLid(z, P.x);
  for (const l of z.logs) if (!l.hit && P.x + 30 > l.x && P.x - 30 < l.x + l.w && P.y > z.ws - l.d - 17) { l.hit = true; trBonk(z, 'log'); }
  if (P.y > top) { P.y = top; if (S.vy > 0) S.vy = 0; }
  if (P.y > lid) {                                 // against the rock: its underside keeps him down; head on into its side it hurts, stops him and pushes him under (he used to jump down to its underside in one frame)
    const pen = P.y - lid, c = z.ceil.find((q) => P.x > q.a - 60 && P.x < q.b + 60);
    if (c && !c.hit && P.x < c.a + 60 && P.y > c.y + 60) { c.hit = true; trBonk(z, 'roof'); }
    P.y -= Math.min(pen, 460 * dt); if (S.vy > 0) S.vy = 0;
    if (P.y > lid + 8 && rockLid(z, P.x - 40) > lid) P.x -= Math.max(0, vx) * dt;
  }
  { const lx = z.x + lipAt(z, z.ws - P.y) + 34; if (P.x < lx) P.x += Math.min(lx - P.x, 500 * dt); }
  if (!(P.swim && P.swim.gey)) { const rx = z.x1 - farAt(z, z.ws - P.y) - 34; if (P.y < z.ws - 70 && P.x > rx) P.x -= Math.min(P.x - rx, 500 * dt); }   // and off the far one   // off the bulging rock of the near side
  const bed = bedAt(z, P.x); if (P.y < bed + 22) { P.y = Math.min(P.y + 600 * dt, bed + 22); S.vy = Math.max(0, S.vy); }
  const sh = shelfAt(z, P.x);                      // the shelf: over it or under it, whichever side of its middle he is on (no hurt, it just eases him off)
  if (sh && P.y < sh[0] + 24 && P.y > sh[1] - 24) { if (P.y >= (sh[0] + sh[1]) / 2) { P.y = Math.min(sh[0] + 24, P.y + 560 * dt); S.vy = Math.max(0, S.vy); } else { P.y = Math.max(sh[1] - 24, P.y - 560 * dt); S.vy = Math.min(0, S.vy); } }
  // rocks on the bottom
  for (const r of z.rocks) {
    const dx = P.x - r.x, dy = P.y - r.y, dd = Math.hypot(dx, dy), m = r.r + 18;
    if (dd < m) { const k = (m - dd) / Math.max(1, dd); P.x += dx * k * 0.5; P.y += dy * k; S.vy = Math.max(S.vy, 80); if (P.inv <= 0) { hurt('rock'); G.stats.wt += 'r'; } }
  }
  // breathing: the head is out of the water at the surface (not under a log or a roof)
  const was = S.atSurf, wh = waveAt(z, P.x); S.atSurf = P.y >= z.ws - 22 + wh && Math.min(top, lid) >= z.ws - 18 + wh;
  if (S.atSurf && !was && S.under > 1.2 && !demo) { Snd.voice('v_relief', { p: P.air < 55 ? 1 : 0.4 }); G.stats.wt += 'S'; }
  S.under = S.atSurf ? 0 : S.under + dt;
  if (!demo) Snd.setSlow(S.atSurf ? 0 : S.under < 0.45 ? 0.8 : 0.55 + 0.2 * clamp((z.ws - P.y) / 700, 0, 1));   // under water the world goes muffled (deaf at once going in, deeper down deafer still)
  // body angle (flat, nose up when rising), the kick, bubbles
  S.ang += ((Math.PI / 2 - 0.1 - clamp(S.vy / 320, -1, 1) * 0.35) - S.ang) * Math.min(1, dt * 6);
  S.ph += dt * (boost ? 10 : 6.5);
  if (!G.sim) breathe(S, z, dt, boost);
  // the far side: out over the edge near the surface; deeper down the wall stops you
  if (P.x >= z.x1 - 34) {
    if (P.y >= z.ws - 70) {
      P.swim = null; Snd.setSlow(0); G.stats.wt += 'E'; outBreath();
      P.ledge = { edge: z.x1, hole: null, t: LEDGE_T[0], x0: P.x, y0: P.y, pick: false };   // hands on the edge, pull up, run on
      P.x = z.x1 - LEDGE_DX; P.y = -LEDGE_D;
      puff(P.x, z.ws, 8, { c: '#a8d4e6', s0: 40, s1: 180, up: true, g: 900, r1: 2.5, life: 0.6, nb: true });
      if (!demo) Snd.sfx('drip', { rate: 0.7, v: 1.4 });
    } else P.x = z.x1 - 34;
  }
}
/* ---- the rush of air at the end (the user's favourite, 2026-12-08): a crack in the bottom pours out air all the time; swim into it and it
   takes him, shoots him up through the water and out in a fountain, and he flies far out over the floor in slow motion (flingTo), head
   over heels, down into a roll. It reaches from the bottom to the surface: nobody can miss it ---- */
function ventBub(z, x, y, r, vx, vy) { if (z.bub.length < BUB_MAX + 250) z.bub.push({ x, y, y0: y, r, r0: r, vx, vy, p: Math.random() * 6.3, w: rnd(4, 7), t: 0, s: 0, life: rnd(0.5, 1.8), brk: rnd(0.5, 1.6), bk: false, vent: 1 }); }   // (its own room: the splash of the dive fills the rest)
function ventStep(z, dt) {                         // the plants' bubbles: a slow trickle, now and then a little burst
  for (const v of z.vents) {
    const x = sx(v.x); if (x < -120 || x > VW + 120) continue;
    for (v.c += dt * 4; v.c >= 1; v.c--) ventBub(z, v.x + rnd(-6, 6), v.y, rnd(2, 4), rnd(-8, 8), rnd(40, 90));
    v.next -= dt; if (v.next <= 0) { v.next = rnd(0.8, 2.5); const n = 5 + Math.floor(Math.random() * 6); for (let i = 0; i < n; i++) ventBub(z, v.x + rnd(-10, 10), v.y + rnd(-4, 10), Math.random() < 0.35 ? rnd(5, 8) : rnd(2.5, 5), rnd(-20, 20), rnd(60, 140)); }
  }
}
function geyStep(z, dt) {                          // the column of air, rising all the time while it is in sight
  const g = z.gey, x = sx(g.x); if (G.sim || x < -300 || x > VW + 300) return;
  for (g.c = (g.c || 0) + dt * 55; g.c >= 1; g.c--) { bubAdd(z, g.x + rnd(-38, 38), z.wb + 14, Math.random() < 0.3 ? rnd(4.6, 8) : rnd(1, 3.6), rnd(-25, 25), rnd(160, 320)); const b = z.bub[z.bub.length - 1]; if (b) b.f = 2.6; }
}
function outBreath() { P.air = Math.max(P.air, 60); G.suffT = 0; }   // out of the water: a big gulp of air
function geyRise(S, z, dt) {
  const g = z.gey;
  if (!S.gey) {                                    // it takes him
    S.gey = 0.001; S.vy = Math.max(S.vy, 200); shake = Math.max(shake, 5); G.stats.wt += 'G';
    if (!demo) { Snd.sfx('lava_splash', { rate: 0.45, v: 0.7 }) || Snd.thud(); Snd.voice('v_leap', { force: true }); }
  }
  // (the user 2026-12-11: he was in the water one frame and high up the next) the column lifts him: under water fast, and out
  // of it he comes up through the boiling top in a moment you can see, the speed building, slow motion setting in, before the throw
  S.gey += dt; S.vy = Math.min(P.y < z.ws - 40 ? 1300 : 820, S.vy + (P.y < z.ws - 40 ? 3400 : 1500) * dt);
  P.x += (g.x + 20 - P.x) * Math.min(1, dt * 5) + 60 * dt; P.y += S.vy * dt; P.gsp = 60;
  if (P.y > z.ws - 40) { timeScale += (0.55 - timeScale) * Math.min(1, dt * 8); if (!G.sim && Math.random() < dt * 40) z.drops.push({ x: P.x + rnd(-26, 26), y: z.ws, vx: rnd(-60, 120), vy: rnd(500, 900), r: rnd(3, 6), w: 0 }); }
  S.ang += (0.45 - S.ang) * Math.min(1, dt * 7); S.ph += dt * 14; S.atSurf = false;
  if (!G.sim) for (let i = 0; i < 5; i++) bubAdd(z, P.x + rnd(-40, 40), P.y + rnd(-50, 30), bubSize(), rnd(-40, 40), S.vy * rnd(0.6, 1));
  if (P.y < z.ws + 40 || S.gey < 0.42) return;
  // out of the water: the fountain, and the flight
  P.swim = null; Snd.setSlow(0); outBreath();   // out in the air: he breathes (he used to fly out still choking and die upside down in the air, the user 2026-12-11)
  waterSplash(z, P.x, 1.5, 1);
  if (!G.sim) for (let i = 0; i < 110; i++) z.drops.push({ x: P.x + rnd(-30, 30), y: z.ws, vx: rnd(-90, 160), vy: rnd(700, 1350), r: rnd(3, 8), w: i * 0.004 });   // the fountain itself, higher than him
  shake = Math.max(shake, 10); flashWhite = Math.max(flashWhite, 0.12);
  if (!demo) { Snd.sfx('lava_splash', { rate: 1.2, v: 0.8 }); Snd.sfx('drip', { rate: 0.5, v: 1.6 }); }
  flingTo(z.x1 + GEY_LAND, GEY_T, GEY_G, P.y); P.fling.ez = 1;   // (ez: it starts slowly sideways and gathers way)
}
/* ---- a splash where he goes in (the user: a real dive, water thrown up). A crown of drops flung up and out all round the hole he
   punches in the surface, then the water closing over it shoots back up in a column and falls apart into drops; rings spread over
   the surface, white water and foam where he went in fade away, spray hangs in the air a moment, and bubbles go down with him ---- */
function waterSplash(z, x, k, dir) {
  const D = z.drops;
  for (let i = 0; i < 80 * k; i++) {             // the crown
    const a = rnd(-1, 1), c = 1 - Math.abs(a);
    D.push({ x: x + a * 26, y: z.ws + 2, vx: a * rnd(150, 340) * k + dir * 60, vy: rnd(280, 600) * k * (0.6 + 0.5 * c), r: rnd(2.4, 6.2), w: 0 });
  }
  for (let i = 0; i < 46 * k; i++) D.push({ x: x + rnd(-9, 9), y: z.ws, vx: rnd(-45, 45) + dir * 18, vy: rnd(520, 820) * k, r: rnd(3.6, 7.5), w: 0.12 + i * 0.005 });   // the column, a moment later
  z.spl.push({ x, t: 0, k });
  if (!G.sim) {                                    // the air he takes down with him: a boiling cloud of bubbles
    for (let i = 0; i < 90; i++) { const a = rnd(-1, 1), d = Math.pow(Math.random(), 1.5); bubAdd(z, x + a * (16 + 34 * d) + dir * 30 * d, z.ws - 6 - 105 * d, bubSize(), a * 60 + dir * 70, -rnd(60, 260) * (1 - d * 0.5)); }
    for (let i = 0; i < 7; i++) z.mist.push({ x: x + rnd(-26, 40), y: z.ws - rnd(12, 80), r: rnd(20, 38), t: 0, vy: rnd(10, 26) });
  }
}
function updateSplash(z, dt) {
  for (let i = z.spl.length - 1; i >= 0; i--) { z.spl[i].t += dt; if (z.spl[i].t > 1.8) z.spl.splice(i, 1); }
  for (let i = z.drops.length - 1; i >= 0; i--) {
    const d = z.drops[i];
    if (d.w > 0) { d.w -= dt; continue; }        // (still waiting to be thrown up)
    d.vy -= 1500 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.vy < 0 && d.y < z.ws) z.drops.splice(i, 1);   // back into the water
  }
}
/* ---- the collapse at the flooded shaft (the user, 2026-12-02: while he dived in slow motion the heap behind him stopped dead in one
   place). It comes on to the edge, slowing as it gets there, and pours over: stones and big pieces of rock go into the water, each one
   with its own splash, then sinks, trailing bubbles, and lies on the bottom. What falls in pushes the surface down; it springs back
   and sends waves off both ways (WAVE: a damped wave along the surface, cells WAVE.DX apart). A wave runs to a wall (the shaft's
   ends, a rock reaching down into the water), slams into it and throws water up, comes back smaller, and the water calms down ---- */
const WAVE = { DX: 8, C: 240, DAMP: 0.25, VISC: 120, BACK: 2.5, MAX: 34 };   // (MAX: a crest or a trough no bigger than this: past it the wave breaks)   // (BACK: the pull back to the level surface: without it the water thrown down never came back up)
function waveOf(z) {
  if (z.wv) return z.wv;
  const n = Math.ceil((z.x1 - z.x) / WAVE.DX) + 1, wall = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const x = z.x + i * WAVE.DX; for (const c of z.ceil) if (rockUnder(c, x, false) < z.ws + 6) wall[i] = 1; }
  return (z.wv = { n, h: new Float32Array(n), v: new Float32Array(n), wall, act: 0, slam: new Float32Array(n) });
}
function waveAt(z, x) {                            // how far the surface is lifted at x (world units)
  const W = z.wv; if (!W || W.act <= 0) return 0;
  const f = (x - z.x) / WAVE.DX, i = Math.floor(f); if (i < 0 || i >= W.n - 1) return 0;
  return W.h[i] + (W.h[i + 1] - W.h[i]) * (f - i);
}
function waveHit(z, x, A, w) {                     // something falls in at x: the surface there is thrown down
  const W = waveOf(z), i0 = Math.max(0, Math.floor((x - 2 * w - z.x) / WAVE.DX)), i1 = Math.min(W.n - 1, Math.ceil((x + 2 * w - z.x) / WAVE.DX));
  for (let i = i0; i <= i1; i++) if (!W.wall[i]) { const d = (z.x + i * WAVE.DX - x) / w; W.v[i] -= A * Math.exp(-d * d); }
  W.act = 10;
}
function waveSwell(z, x, A, w) {                  // a swell of height A at x, running off away from the wall it starts at
  const W = waveOf(z);
  for (let i = 0; i < W.n; i++) { if (W.wall[i]) continue; const d = (z.x + i * WAVE.DX - x) / w; if (d < -3 || d > 3) continue; const e = A * Math.exp(-d * d); W.h[i] += e; W.v[i] += WAVE.C * e * 2 * d / w; }
  W.act = 10;
}
function waveStep(z, dt) {
  const W = z.wv; if (!W || W.act <= 0) return;
  W.act -= dt;
  const { n, h, v, wall, slam } = W, k = WAVE.C * WAVE.C / (WAVE.DX * WAVE.DX), q = WAVE.VISC / (WAVE.DX * WAVE.DX), damp = WAVE.DAMP * (z.pour !== undefined && G.t - z.pour > 7 ? 3.5 : 1);   // (once nothing more falls in, it settles quickly)
  for (let i = 0; i < n; i++) {
    if (wall[i]) continue;
    const L = i > 0 && !wall[i - 1], R = i < n - 1 && !wall[i + 1];   // at a wall the wave is thrown back (the water piles up against it)
    const hl = L ? h[i - 1] : h[i], hr = R ? h[i + 1] : h[i], vl = L ? v[i - 1] : v[i], vr = R ? v[i + 1] : v[i];
    v[i] += (k * (hl + hr - 2 * h[i]) + q * (vl + vr - 2 * v[i]) - damp * v[i] - WAVE.BACK * h[i]) * dt;
  }
  for (let i = 0; i < n; i++) {
    if (wall[i]) continue;
    h[i] += v[i] * dt;
    if (h[i] > WAVE.MAX || h[i] < -WAVE.MAX) { h[i] = h[i] > 0 ? WAVE.MAX : -WAVE.MAX; v[i] *= 0.4; }   // too steep: it breaks
    if (slam[i] > 0) slam[i] -= dt;
    // against a wall a crest slams into it: water thrown up along the wall
    const atWall = i === 0 || i === n - 1 || wall[i - 1] || wall[i + 1];
    if (atWall && h[i] > 5 && v[i] > 25 && slam[i] <= 0 && !G.sim) {
      slam[i] = 0.45;
      const x = z.x + i * WAVE.DX, dir = i === 0 || wall[i - 1] ? 1 : -1, s = clamp(h[i] / 14, 0.3, 1.6);
      for (let j = 0; j < 44 * s && z.drops.length < 700; j++) z.drops.push({ x: x + rnd(-4, 8) * dir, y: z.ws + h[i] - rnd(0, 10), vx: dir * rnd(10, 170) * s, vy: rnd(260, 680) * Math.sqrt(s), r: rnd(2, 5), w: j * 0.005 });   // up the face of the wall and back
      if (z.spl.length < 24) z.spl.push({ x: x + dir * 30, t: 0, k: 0.45 + 0.3 * Math.min(1, s), soft: true });   // white water at its foot
      if (!demo && x > camX - 100 && x < camX + VW / camZ + 100) Snd.sfx('lava_splash', { rate: rnd(1.6, 2.1), v: 0.18 * s, pan: clamp((x - P.x) / 600, -1, 1) });
    }
  }
  if (W.act <= 0) { let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(h[i])); if (m > 0.4) W.act = 0.5; else { h.fill(0); v.fill(0); } }   // calm again: only then it stops (never cut off while still moving)
}
function rockSplash(z, r) {                        // a stone of the collapse hits the water
  const k = clamp(r.size / 90, 0.12, 1.3), x = r.wx;
  waveHit(z, x, 50 + 170 * k, 16 + 26 * k);
  z.sink.push({ x, y: z.ws - r.size * 0.2, vx: r.vx * 0.35, vy: Math.min(-90, r.vy * 0.3), size: r.size, rot: r.rot, vr: r.vr * 0.5, k: r.k, i: r.i, flip: r.flip, rest: false, t: 0 });
  if (z.sink.length > 140) { const j = z.sink.findIndex((q) => q.rest); z.sink.splice(j < 0 ? 0 : j, 1); }
  if (G.sim) return;
  const D = z.drops;
  for (let i = 0; i < 12 + 36 * k && D.length < 700; i++) { const a = rnd(-1, 1); D.push({ x: x + a * r.size * 0.32, y: z.ws + 2, vx: a * rnd(70, 240) * k + r.vx * 0.12, vy: rnd(170, 470) * Math.sqrt(k) * (1 - 0.4 * Math.abs(a)), r: rnd(1.6, 4.4) * (0.6 + 0.5 * k), w: 0 }); }
  if (k > 0.5) for (let i = 0; i < 12 * k && D.length < 700; i++) D.push({ x: x + rnd(-6, 6), y: z.ws, vx: rnd(-30, 30), vy: rnd(380, 640) * k, r: rnd(2.4, 5.2), w: 0.1 + i * 0.007 });   // a big one: the water shoots back up in a column
  if (r.size > 24 && z.spl.length < 24) z.spl.push({ x, t: 0, k: 0.3 + 0.5 * k, soft: true });
  for (let i = 0; i < 5 + 16 * k; i++) bubAdd(z, x + rnd(-0.3, 0.3) * r.size, z.ws - rnd(4, 26 + 50 * k), bubSize(), rnd(-40, 40), -rnd(40, 170));
  if (!demo && (z.sndT || 0) < G.t && x > camX - 100 && x < camX + VW / camZ + 100) { z.sndT = G.t + (k > 0.5 ? 0.05 : 0.11); Snd.sfx('lava_splash', { rate: rnd(1.5, 2.3) / Math.sqrt(k + 0.4), v: 0.12 + 0.28 * Math.min(1, k), pan: clamp((x - P.x) / 600, -1, 1) }); }
}
function updateSink(z, dt) {                       // the stones in the water: they sink (heavy, slowing in the water), trailing bubbles, and lie on the bottom
  for (const s of z.sink) {
    if (s.rest) continue;
    s.t += dt; s.vy += (-(120 + s.size) - s.vy) * Math.min(1, dt * 2.6); s.vx *= Math.exp(-dt * 2.4); s.vr *= Math.exp(-dt * 1.6);
    s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt;
    if (!G.sim && s.t < 1.4 && Math.random() < dt * (10 + s.size * 0.2)) bubAdd(z, s.x + rnd(-0.3, 0.3) * s.size, s.y + s.size * 0.3, rnd(0.8, 2.6), rnd(-10, 10), rnd(20, 60));
    const bot = z.wb + s.size * 0.28; if (s.y <= bot) { s.y = bot; s.rest = true; }
  }
}
function drawSplash(z) {
  const ys = sy(z.ws);
  for (const s of z.spl) {
    const x = sx(s.x); if (x < -300 || x > VW + 300) continue;
    for (let r = 0; r < 3; r++) {                // rings spreading over the surface
      const t = s.t - r * 0.18; if (t <= 0) continue;
      const rx = 20 + 210 * t * s.k, a = Math.max(0, 0.65 * (1 - t / 1.5));
      ctx.strokeStyle = 'rgba(210,238,248,' + a + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, ys + 2, rx, rx * 0.16, 0, 0, 6.3); ctx.stroke();
    }
    const f = Math.max(0, 1 - s.t / 1.1);           // white water where he went in
    const sk = Math.min(1, s.k), yw = ys - waveAt(z, s.x);
    if (f > 0 && s.soft) { const rx = (44 + 46 * s.t) * sk * 1.3, ry = (9 + 5 * s.t) * sk * 1.6; ctx.globalAlpha = 0.75 * f; ctx.drawImage(SPR.foam || (SPR.foam = mkSprite(64, [[0, 'rgba(240,250,253,0.9)'], [0.45, 'rgba(228,244,250,0.45)'], [1, 'rgba(225,242,250,0)']])), x - rx, yw + 3 - ry, rx * 2, ry * 2); ctx.globalAlpha = 1; }   // a stone's white water: soft, it melts into the water
    else if (f > 0) { ctx.fillStyle = 'rgba(230,245,250,' + (0.6 * f) + ')'; ctx.beginPath(); ctx.ellipse(x, yw + 3, (44 + 46 * s.t) * sk, (9 + 5 * s.t) * sk, 0, 0, 6.3); ctx.fill(); }
    const m = Math.max(0, 1 - s.t / 1.4);           // spray hanging in the air
    if (m > 0) { ctx.globalAlpha = 0.45 * m * sk; ctx.drawImage(SPR.dust, x - 110 * sk, yw - (150 + 50 * s.t) * sk, 220 * sk, 170 * sk); ctx.globalAlpha = 1; }
  }
  ctx.lineCap = 'round';
  for (const d of z.drops) {                       // drops: little streaks along the way they fly
    if (d.w > 0) continue;
    const x = sx(d.x), y = sy(d.y); if (x < -40 || x > VW + 40) continue;
    ctx.strokeStyle = 'rgba(205,235,247,0.85)'; ctx.lineWidth = d.r; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - d.vx * 0.018, y + d.vy * 0.018); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(x, y, d.r * 0.35, 0, 6.3); ctx.fill();
  }
  ctx.lineCap = 'butt';
}
/* ---- bubbles (the user, 2026-12-01: one little ring at a time looked like anything but air breathed out). He holds his breath and lets
   it out in bursts, from his mouth: a few big wobbling caps of air, round ones and a fizz of tiny beads after them in a faint white
   cloud. Each rises at the speed of its size (the big ones overtake), swings from side to side, swells on the way up and may break in
   two; under the rock they gather and creep along its underside, at the surface they pop in a little ring ---- */
const BUB_MAX = 420;
function bubSize() { const h = Math.random(); return h < 0.6 ? rnd(0.7, 1.7) : h < 0.9 ? rnd(1.9, 4) : rnd(4.4, 7.5); }
function bubAdd(z, x, y, r, vx, vy) { if (z.bub.length < BUB_MAX) z.bub.push({ x, y, y0: y, r, r0: r, vx, vy, p: Math.random() * 6.3, w: rnd(4, 7), t: 0, s: 0, life: rnd(0.5, 1.8), brk: rnd(0.5, 1.6), bk: Math.random() < 0.35 }); }
function bubPuff(z, x, y, k, vx) {                 // one mouthful of air
  const n = (a, b) => Math.round(rnd(a, b) * k);
  for (let i = n(1, 2.9); i > 0; i--) bubAdd(z, x + rnd(-4, 6), y + rnd(-2, 5), rnd(4.6, 8.6), vx * rnd(0.5, 0.8), rnd(-10, 40));
  for (let i = n(4, 8); i > 0; i--) bubAdd(z, x + rnd(-6, 7), y + rnd(-6, 6), rnd(1.9, 4.2), vx * rnd(0.35, 0.9), rnd(-30, 40));
  for (let i = n(7, 11); i > 0; i--) bubAdd(z, x + rnd(-9, 9), y + rnd(-9, 8), rnd(0.7, 1.7), vx * rnd(0.2, 1), rnd(-50, 30));
  if (z.mist.length < 40) z.mist.push({ x: x + rnd(-3, 3), y, r: rnd(9, 15) * Math.sqrt(k), t: 0, vy: rnd(40, 70) });
}
function mouthAt() { const a = MOUTH.t > G.t - 0.25 ? MOUTH : { dx: 41, dy: 3 }; return [P.x + a.dx, P.y + a.dy]; }
function breathe(S, z, dt, boost) {
  const q = S.br || (S.br = { w: 0.45, n: 0, t: 0, c: 0, in: 0 }), [mx, my] = mouthAt(), hard = boost || P.air < 35;
  q.in += dt;                                      // the air caught in his clothes and the rig streams off him for a moment after the dive
  if (q.in < 1.5 && Math.random() < dt * 60 * (1 - q.in / 1.5)) bubAdd(z, P.x + rnd(-40, 30), P.y + rnd(-4, 14), bubSize() * 0.8, P.gsp * 0.4, rnd(-20, 20));
  if (S.atSurf) { q.n = 0; q.w = 0.35; return; }
  if (q.n > 0) {
    for (q.c += dt * 58; q.c >= 1; q.c--) bubAdd(z, mx + rnd(-4, 4), my + rnd(-4, 4), Math.random() < 0.75 ? rnd(0.7, 1.6) : rnd(1.8, 3), P.gsp * rnd(0.4, 0.9) + 25, rnd(-30, 25));
    if ((q.t -= dt) <= 0) { bubPuff(z, mx, my, rnd(0.8, 1.15), P.gsp * 0.9 + 35); q.n--; q.t = rnd(0.1, 0.17); if (!demo && Math.random() < 0.6) Snd.sfx('drip', { rate: rnd(1.3, 2.2), v: 0.32 }); if (q.n <= 0) { q.n = 0; q.w = hard ? rnd(0.5, 0.8) : rnd(0.95, 1.5); } }
  } else if ((q.w -= dt) <= 0) { q.n = 4 + Math.floor(Math.random() * 3); q.t = 0; q.c = 0; }
  if (Math.random() < dt * 4) bubAdd(z, mx + rnd(-3, 3), my + rnd(-2, 4), rnd(0.7, 1.5), P.gsp * 0.6, rnd(-10, 20));   // a bead or two slips out in between
  if (boost && Math.random() < dt * 26) bubAdd(z, P.x - 44 + rnd(-8, 8), P.y - 4 + rnd(-10, 8), rnd(0.6, 1.5), P.gsp * 0.25, rnd(-20, 20));   // his feet churn the water when he pushes
}
function updateBubbles(z, dt) {
  for (let i = z.bub.length - 1; i >= 0; i--) {
    const b = z.bub[i], vt = (46 + 17 * Math.min(b.r, 8.5)) * (b.f || 1); b.t += dt;
    b.vx *= Math.exp(-dt * 4.2); b.vy += (vt - b.vy) * Math.min(1, dt * 4.5);
    b.x += (b.vx + Math.cos(b.t * b.w + b.p) * (5 + 4.5 * Math.min(b.r, 7))) * dt; b.y += b.vy * dt;
    b.r = b.r0 * (1 + 0.3 * clamp((b.y - b.y0) / 300, 0, 1));
    if (b.r > 4.4 && b.t > b.brk) { b.brk = 1e9; const n = 1 + Math.floor(Math.random() * 2); for (let k = 0; k < n; k++) bubAdd(z, b.x + rnd(-5, 5), b.y - rnd(0, 5), b.r0 * rnd(0.3, 0.55), rnd(-30, 30), b.vy * 0.8); b.r0 *= 0.8; }
    let gone = b.y > z.ws - 1 + waveAt(z, b.x);
    if (!gone && (z.roof || z.shelf)) { const u = capOver(z, b.x, b.y); if (u < z.ws - 2 && b.y + b.r * 0.8 > u) { b.y = u - b.r * 0.8; b.vy = 0; b.f = 1; b.s += dt; if (b.s > b.life) gone = true; } }   // under the sunken mine's roof or the shelf: they gather there
    if (gone && z.pops.length < 26 && b.r > 1.6) z.pops.push({ x: b.x, r: b.r, t: 0 });
    if (!gone) for (const c of z.ceil) {
      const u = rockUnder(c, b.x, false); if (b.y + b.r * 0.8 <= u) continue;
      b.vx += clamp(rockUnder(c, b.x + 9, false) - rockUnder(c, b.x - 9, false), -14, 14) * dt * 34;   // up along the underside
      b.y = Math.max(u - b.r * 0.8, b.y - 240 * dt); b.vy = 0; b.s += dt; if (b.s > b.life) gone = true;
    }
    if (gone) z.bub.splice(i, 1);
  }
  for (let i = z.mist.length - 1; i >= 0; i--) { const m = z.mist[i]; m.t += dt; m.y += m.vy * dt; m.r += 16 * dt; if (m.t > 1.1 || m.y > z.ws - 4) z.mist.splice(i, 1); }
  for (let i = z.pops.length - 1; i >= 0; i--) { z.pops[i].t += dt; if (z.pops[i].t > 0.4) z.pops.splice(i, 1); }
}
function bubSprites() {                            // painted once: bead, round bubble, cap of air. Lit from above left: a bright rim, a highlight, a glow low on the far side
  if (BAKED.bub) return BAKED.bub;
  const mk = (W, H, fn) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), id = g.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [a, l] = fn((x + 0.5) / W * 2 - 1, (y + 0.5) / H * 2 - 1), o = (y * W + x) * 4; id.data[o] = lerp(120, 242, l); id.data[o + 1] = lerp(178, 252, l); id.data[o + 2] = lerp(200, 255, l); id.data[o + 3] = Math.round(255 * clamp(a, 0, 1)); } g.putImageData(id, 0, 0); return c; };
  const st = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, ga = (x, y, r) => Math.exp(-(x * x + y * y) / (r * r));
  const body = (d, nx, ny, x, y) => {              // d 0 middle .. 1 edge
    const rim = st(0.62, 0.93, d) * (1 - st(0.93, 1, d)), lit = clamp(-(nx * 0.55 + ny * 0.83), -1, 1), hi = ga(x + 0.36, y + 0.42, 0.2), low = ga(x - 0.3, y - 0.42, 0.34);
    return [(d < 1 ? 0.07 : 0) + rim * (0.42 + 0.4 * Math.max(0, lit) + 0.12 * Math.max(0, -lit)) + 0.85 * hi + 0.2 * low * (d < 0.95 ? 1 : 0), clamp(0.25 + 0.6 * lit * rim + hi + 0.5 * low, 0, 1)];
  };
  const bead = mk(12, 12, (x, y) => { const d = Math.hypot(x, y); return [(1 - st(0.45, 1, d)) * 0.7, clamp(0.55 + 0.6 * ga(x + 0.25, y + 0.3, 0.45), 0, 1)]; });
  const ballF = (x, y) => { const d = Math.hypot(x, y) || 1e-3; return body(d / 0.97, x / d, y / d, x, y); }, capF = (x, y) => {              // a mushroom of air: a dome above, an uneven hollow underside
    const q = Math.sqrt(Math.max(0, 1 - x * x)), t = -0.96 * q, b = 0.36 * Math.pow(q, 0.7) + 0.13 * Math.sin(x * 5 + 0.8) * q; if (y < t || y > b) return [0, 0];
    const e = Math.min(y - t, b - y, (1 - Math.abs(x)) * 0.9), d = 1 - clamp(e / 0.62, 0, 1), up = y - t < b - y, L = Math.hypot(x, y) || 1;
    return body(d * 0.97, x / L, up ? y / L : 0.9, x, y * 1.05 + 0.02);
  };
  return (BAKED.bub = [bead, mk(18, 18, ballF), mk(48, 48, ballF), mk(26, 20, capF), mk(64, 48, capF)]);   // (the round one and the cap in two sizes: drawn much smaller than painted they would be all jagged)
}
function drawBubbles(z, bk) {
  const B = bubSprites(), a0 = ctx.globalAlpha, px = dpr * sc * camZ;
  if (!SPR.mist) SPR.mist = mkSprite(64, [[0, 'rgba(206,232,240,0.5)'], [0.5, 'rgba(190,222,234,0.22)'], [1, 'rgba(180,216,230,0)']]);
  if (bk) for (const m of z.mist) { const x = sx(m.x), k = Math.min(1, m.t * 9) * (1 - m.t / 1.1); if (x < -60 || x > VW + 60 || k <= 0) continue; ctx.globalAlpha = a0 * 0.6 * k; ctx.drawImage(SPR.mist, x - m.r * 1.15, sy(m.y) - m.r, m.r * 2.3, m.r * 2); }
  for (const b of z.bub) {
    if (b.bk !== bk) continue; const x = sx(b.x); if (x < -14 || x > VW + 14) continue;
    const cap = b.r > 4.4, wob = b.r > 1.8 ? Math.sin(b.t * (cap ? 11 : 8) + b.p) * (cap ? 0.15 : 0.09) : 0, flat = b.s > 0 ? 0.72 : 1;
    const rx = b.r * (cap ? 1.22 : 1) * (1 + wob) / flat, ry = b.r * (cap ? 0.9 : 1) * (1 - wob) * flat;
    ctx.globalAlpha = a0 * (b.vent ? 0.92 : lerp(0.95, 0.6, clamp((z.ws - b.y) / 390, 0, 1))) * Math.min(1, b.t * 14) * (b.s > 0 ? Math.min(1, (b.life - b.s) * 4) : 1);
    ctx.drawImage(cap ? B[rx * px > 20 ? 4 : 3] : b.r > 1.5 ? B[rx * px > 13 ? 2 : 1] : B[0], x - rx, sy(b.y) - ry, rx * 2, ry * 2);
  }
  if (!bk) for (const q of z.pops) { const u = q.t / 0.4, R = q.r * (1 + 2.6 * u); ctx.globalAlpha = a0 * 0.55 * (1 - u); ctx.strokeStyle = '#d7eef6'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(sx(q.x), sy(z.ws) + 1, R, R * 0.26, 0, 0, 6.3); ctx.stroke(); }
  ctx.globalAlpha = a0;
}
function trBonk(z, what) {                         // swam into a log / a flooded roof at the surface: it hurts and pushes you under
  if (P.inv <= 0) hurt(what === 'log' ? 'crate' : 'rock');
  G.stats.wt += what === 'log' ? 'b' : 'c'; P.swim.vy = -160;
  if (!G.sim) { const [mx, my] = mouthAt(); bubPuff(z, mx, my, 2.4, 60); }   // the knock drives the air out of him
  puff(P.x + 30, P.y + 10, 8, { c: '#a8d4e6', s0: 40, s1: 160, up: true, g: 600, r1: 2.5, life: 0.5, nb: true });
}

/* ---- the trestle (the user's roller-coaster idea): the track climbs onto timber trestles over a chasm. Tap and the cart jumps with you
   (no jumping out up here), hold and you push it. The top track has gaps to jump, a section that gives way under a slow cart, and a
   switch: hit its lever with the pickaxe and you stay up top (gold), miss it and the cart runs down onto the lower deck. Never a dead
   end: whatever goes wrong up top drops you onto the deck below, the harder road (holes to jump, a crate); a hole there still lets you
   catch its edge. Both roads meet beyond the far edge, where the ride ends at a buffer stop that throws you out running.
   Levels of the cart: G on the floor or the deck (y 0), U on the top track, D on the switch's branch down, A in the air. ---- */
const TR_LIFT = 640, TR_DOWN = 640, TR_FLOOR = -430, TR_GAP = 230;   // the lift up to the first crest, the switch's branch down to the deck, the lava far below the deck, the last gap (buffer stop to far cliff)
const TR_JUMP_V = 600, TR_SLOPE_G = 700, TR_SAG_K = 1.6;   // cart jump; how much a slope speeds the cart up or slows it; the speed (x run) that gets over a sagging section
// the big loop (the user's gag): its radius, the height of its flat valley, how much nearer (lower on screen) the track comes out of it
// (the twist of a real loop), how far the camera pulls back for it, the cart's speed over the top
const TR_LOOP_R = 360, TR_LOOP_H = 110, TR_LOOP_D = 22, TR_LOOP_ZOOM = 0.43, TR_LOOP_VTOP = 520;
// the fall: how long he flails his arms at first; then legs up in the cart this long; the flip back onto his feet; how far his feet are
// above his head (head first in the cart, feet up); where in the cart he lands (share of its width)
const FLOP_PANIC = 0.45, TR_HEADIN_T = 1.05, TR_POP_T = 0.34, FLOP_BODY = 90, HEADIN_X = 0.5;
// where on the way up he drops out (the cart is slowing; before the top, as on a real loop), how much of the cart's speed he carries
// along and up as he leaves it, how long he takes to turn head down
const FLOP_TH = Math.PI * 0.8, FLOP_KX = 0.5, FLOP_KY = 0.6, FLOP_TURN = 0.7;
function trRaw(z, x) {                             // height of the top track at x as built (gaps not counted): smooth hills through its knots
  const k = z.up.kn; if (x <= k[0][0] || x >= k[k.length - 1][0]) return 0;
  let i = 1; while (k[i][0] < x) i++;
  const x0 = k[i - 1][0], h0 = k[i - 1][1], x1 = k[i][0], h1 = k[i][1];
  return h0 + (h1 - h0) * (1 - Math.cos(Math.PI * (x - x0) / (x1 - x0))) / 2;
}
function trCut(z, x) {                             // a gap, or a section that has fallen away
  const u = z.up;
  for (let i = 0; i < u.gaps.length; i++) if (x > u.gaps[i][0] && x < u.gaps[i][1]) return true;
  for (let i = 0; i < u.sag.length; i++) { const f = u.sag[i]; if (f.s === 2 && x > f.a && x < f.b) return true; }
  return false;
}
function trUp(z, x) { const u = z.up; return x < u.a || x > u.b || trCut(z, x) ? null : trRaw(z, x); }
function trOff(z, x) {                             // past the loop the track comes out a little nearer (lower on screen), then eases back into line
  const L = z.up.loop; if (!L || x <= L.x) return 0;
  return TR_LOOP_D * (1 - ease((x - (L.x + L.R + 40)) / 420));
}
function trArcTable(z) {                           // distance along the top track, every 8 units (so the rail picture's sleepers stay put in the world)
  const u = z.up, T = [0]; let prev = trRaw(z, u.a);
  for (let x = u.a + 8; x <= u.b + 16; x += 8) { const h = trRaw(z, x); T.push(T[T.length - 1] + Math.hypot(8, h - prev)); prev = h; }
  return T;
}
function trArc(z, x) { const T = z.up.arc; if (!T) return x; const f = clamp((x - z.up.a) / 8, 0, T.length - 1.001), i = Math.floor(f); return z.up.a + T[i] + (T[i + 1] - T[i]) * (f - i); }
function loopPt(L, th) {                           // the loop's rail at angle th: 0 = its foot going in, PI = the top, 2 PI = its foot coming out (nearer: the twist)
  return [L.x + L.R * Math.sin(th), L.h + L.R * (1 - Math.cos(th)) - TR_LOOP_D * th / (Math.PI * 2)];
}
/* ---- the big loop (the user's gag). The cart runs up the inside of the loop, slower and slower. Before the top (FLOP_TH), as on a real
   loop taken too slowly, he comes out of it: he carries on with part of the cart's speed (on along the loop and up a little), arcs
   over and falls, turning head down. Never a still moment in the air (the user): from the first frame he moves like a thrown body,
   one smooth curve. The cart goes on round at its own natural speed (the same speeds as on the way up, nothing hurries or holds it)
   and reaches the loop's foot just as he does: his curve is the one that lands him there at that moment, which at this height comes
   to about real gravity (the game's own gravity is much stronger, for snappy jumps; from this high he could not fall that fast: the
   user). He lands head first in the cart, legs sticking up and kicking, then flips back onto his feet and the ride goes on. Nothing to
   press, nothing can go wrong. The camera pulls back for it (camZone) ---- */
function loopSpeed(Q, th) { return lerp(Q.v0, TR_LOOP_VTOP, (1 - Math.cos(th)) / 2); }   // slower the higher it is, on both sides
function loopTimeLeft(Q, L, th) {                  // how long the cart still needs from th round to the loop's foot (2 PI)
  let T = 0; const n = 240, d = (Math.PI * 2 - th) / n;
  for (let i = 0; i < n; i++) T += L.R * d / loopSpeed(Q, th + (i + 0.5) * d);
  return T;
}
function startLoop(o) {
  const L = o.coaster.up.loop;
  o.loop = { th: clamp((o.x + o.w / 2 - L.x) / L.R, 0, 0.1), v0: Math.max(o.rv, G.runSpeed * 2.4), t: 0, out: false };
  Snd.sfx('cart_start', { v: 0.7, rate: 1.1 }); shake = Math.max(shake, 4);
}
function updateLoop(o, dt) {
  const L = o.coaster.up.loop, Q = o.loop;
  Q.t += dt;
  const v = loopSpeed(Q, Q.th);                    // up the inside slower and slower, over the top, down the other side faster again
  Q.th += v / L.R * dt;
  if (Q.th >= Math.PI * 2) { endLoop(o); return; }
  const [px, ph] = loopPt(L, Q.th);
  o.x = px - o.w / 2; o.y = ph; o.ang = Q.th; o.lvl = 'U'; o.rot += v * dt / 11;
  if (!Q.out && Q.th >= FLOP_TH) { Q.out = true; Q.t = 0; if (P.ride === o) startFlop(o); }   // too slow up here: he comes out of it
  if (Math.random() < dt * 45 && parts.length < PCAP) {   // the wheels throw sparks off the rail, back along it
    const c = Math.cos(Q.th), s = Math.sin(Q.th), k = rnd(80, 280);
    parts.push({ x: px - c * rnd(-30, 30), y: ph - s * rnd(-30, 30), vx: -c * k + rnd(-50, 50), vy: -s * k + rnd(-50, 50), life: 0.3, max: 0.3, g: 700, r: rnd(1, 1.6), nb: true, spark: true });
  }
}
function endLoop(o) {                              // round: back on the track at the loop's foot, fast, on the nearer lane
  const L = o.coaster.up.loop;
  o.loop = null; o.looped = true; o.lvl = 'U'; o.ang = 0;
  o.x = L.x - o.w / 2 + 1; o.y = L.h - TR_LOOP_D;
  o.rv = Math.max(o.rv, G.runSpeed * RIDE_K * 1.1);
  if (P.flop && P.flop.o === o) catchFlop(o);
}
function seatInLoop(o) {                           // riding round the loop: his feet on the cart's floor, turned with it
  const a = o.ang, lx = P.rideOff - o.w / 2, ly = RIDE_FLOOR, c = o.x + o.w / 2;
  P.x = c + lx * Math.cos(a) - ly * Math.sin(a); P.y = o.y + lx * Math.sin(a) + ly * Math.cos(a); P.tilt = a; P.vy = 0; P.grounded = true;
}
function startFlop(o) {                            // near the top of the loop, almost upside down: he comes out of the cart
  seatInLoop(o);
  P.ride = null; P.pump = false; P.rideTap = 0; P.buffer = 0; P.grounded = false;
  const Q = o.loop, L = o.coaster.up.loop, th = Q.th, v = loopSpeed(Q, th), T = loopTimeLeft(Q, L, th);
  // his curve: he leaves with part of the cart's speed (along the loop: on and up), and one constant pull (gravity, and a little
  // sideways) chosen so that he is head first in the cart at the loop's foot when it gets there
  const x0 = P.x, y0 = P.y, vx = Math.cos(th) * v * FLOP_KX, vy = Math.sin(th) * v * FLOP_KY;
  const x1 = L.x - o.w / 2 + 1 + o.w * HEADIN_X, y1 = L.h - TR_LOOP_D + RIDE_FLOOR + FLOP_BODY;
  const ax = 2 * (x1 - x0 - vx * T) / (T * T), g = 2 * (y0 + vy * T - y1) / (T * T);
  P.flop = { o, t: 0, x0, y0, vx, vy, ax, g, y1, T, th0: th, quiet: false };
  G.stats.tr += 'O';
  // the music drops right down and he screams all the way down, one long "aaaaa" (the user); it stops just before he lands in the cart.
  // His own recorded scream when it exists (v_scream), the falling-down-a-shaft scream until then
  if (!demo) { Snd.duck(true); Snd.voice(Snd.has('v_scream') ? 'v_scream' : 'v_fall', { force: true, clear: true, v: 1.15 }); }
}
function updateFlop(dt) {
  const F = P.flop, o = F.o, Q = o.loop;
  if (!Q) return;                                  // (caught: catchFlop has taken over)
  const T = F.T, t = Math.min(Q.t, T);             // the cart's clock: he lands when it arrives
  F.t = t;
  P.x = F.x0 + F.vx * t + 0.5 * F.ax * t * t; P.y = Math.max(F.y1, F.y0 + F.vy * t - 0.5 * F.g * t * t); P.vy = F.vy - F.g * t;
  P.tilt = lerp(F.th0, Math.PI, ease(t / FLOP_TURN)) + Math.sin(t * 7) * 0.05 * ease(t / FLOP_TURN);   // turning over, head down
  P.grounded = false;
  if (!F.quiet && t > T - 0.11) { F.quiet = true; Snd.voiceCut(0.05); }   // the scream stops a beat before he hits the cart
}
function catchFlop(o) {                            // he lands head first in the cart: legs up, kicking
  P.flop = null; P.ride = o; P.headIn = { t: 0, pop: false }; P.rideOff = o.w * 0.4; P.grounded = true; P.vy = 0;
  timeScale = 1; Snd.setSlow(0);
  shake = Math.max(shake, 12); hitstop = Math.max(hitstop, 0.07); flashWhite = Math.max(flashWhite, 0.08);
  if (!Snd.sfx('cart_crash', { v: 0.75 })) Snd.thud(); Snd.sfx('hit_cart', { v: 0.6, rate: 0.9 });
  // a funny "ouch" (the user): his own when it exists (v_ouch), until then the short pained grunt, pitched up a little
  if (!demo) { Snd.voiceCut(0.02); Snd.voice(Snd.has('v_ouch') ? 'v_ouch' : 'v_hurt', { force: true, clear: true, rate: Snd.has('v_ouch') ? 1 : 1.18, delay: 0.04 }); }
  setTimeout(() => Snd.duck(false), 700);          // the music comes back after it
  puff(o.x + o.w / 2, o.y + o.h, 14, { k: 'rock', s0: 60, s1: 300, up: true, g: 1100, r0: 1.5, r1: 3.5, life: 0.9 });   // coal flies out of it
  dust(o.x + o.w / 2, o.y + o.h, 3, { vx: 90, vy: 50, r0: 12, r1: 26 });
  headInStep(o, 0);
}
function headInStep(o, dt) {                       // head first in the cart, legs kicking above the rim; then a flip back onto his feet
  const H = P.headIn; H.t += dt;
  const fy = (o.y || 0) + RIDE_FLOOR, inY = fy + FLOP_BODY;
  P.x = o.x + o.w * lerp(HEADIN_X, 0.4, ease((H.t - TR_HEADIN_T) / TR_POP_T)); P.grounded = true; P.vy = 0;   // (head first: his body in the middle of the cart)
  if (H.t < TR_HEADIN_T) { P.y = inY - 7 * Math.abs(Math.sin(H.t * 9)) * (1 - H.t / TR_HEADIN_T); P.tilt = Math.PI + Math.sin(H.t * 14) * 0.06; return; }
  const u = clamp((H.t - TR_HEADIN_T) / TR_POP_T, 0, 1);
  if (!H.pop) { H.pop = true; Snd.sfx('cart_board', { v: 0.6, rate: 1.2 }); }
  P.tilt = Math.PI * (1 + ease(u)); P.y = lerp(inY, fy, ease(u)) + Math.sin(Math.PI * u) * 60;
  if (u >= 1) { P.headIn = null; P.tilt = 0; P.y = fy; }
}
function trDown(z, x) { const f = z.up.fork; return !f || x < f.x || x > f.x + TR_DOWN ? null : trRaw(z, f.x) * ease(1 - (x - f.x) / TR_DOWN); }
function trSlope(z, x, down) { const h = down ? (q) => trDown(z, q) || 0 : (q) => trRaw(z, q); return (h(x + 4) - h(x - 4)) / 8; }
function trNextCut(z, x) {                         // where the top track next breaks off at or ahead of x (a gap, a fallen section)
  const u = z.up; let best = null;
  for (const g of u.gaps) if (g[1] > x && (best === null || g[0] < best)) best = g[0];
  for (const f of u.sag) if (f.s === 2 && f.b > x && (best === null || f.a < best)) best = f.a;
  return best;
}
function deckPit(x) { const p = inPit(x); return p && p.deck ? p : null; }
function trAim(z, x) {                             // what a pickaxe thrown on the trestle flies at: the lever (until thrown) or a crate up top, the nearest ahead
  let best = null;
  const f = z.up.fork; if (f && !f.flip && f.lx - x > 30 && f.lx - x < 900) best = [f.lx, trRaw(z, f.lx) + 30];
  for (const j of z.junk) { if (j.dead || j.x - x < 30 || j.x - x > 900) continue; if (!best || j.x < best[0]) best = [j.x + j.w / 2, trRaw(z, j.x) + j.h / 2]; }
  return best;
}
function trHint() { if (demo || G.sim) return; const n = store.get('trHints', 0); if (n < 3) { store.set('trHints', n + 1); toast(T(lastInput === 'touch' ? 'trestleHint' : 'trestleHintPC')); } }
function coasterJump(o) {                          // a tap in the trestle cart: the cart jumps, and you with it
  if (!o || o.fall || o.done) return;
  const LP = o.coaster.up.loop;                    // no jumping on the drop into the big loop or in it
  // (the user 2026-12-13: after the loop the jump over the first gap came too late) head first in the cart, legs kicking, the cart jumps all the
  // same: the joke keeps its full length, the jump its timing
  if (o.loop || (LP && !o.looped && o.x + o.w / 2 > LP.x - LP.R - 760)) return;
  // nor on the run-in to the buffer stop: a jump there carried the cart over the buffer onto the far cliff, and the throw then flung
  // him back to the edge (the user saw him bend back, hit the rock and fall back)
  if (o.x + o.w / 2 > o.coaster.up.b - 260) return;
  if (o.lvl === 'A' && !(o.offT < 0.1 && !o.jumped)) return;   // just after rolling off an edge it still counts
  // the jump goes off the track the way the cart is already moving: on a climb it is already rising with the rails (without that, the rails
  // climbed as fast as the jump and caught it again at once: a jump on a climb looked like nothing happened), on a descent it is sinking
  const z = o.coaster, m = o.x + o.w / 2, along = o.lvl === 'U' ? trSlope(z, m) * o.rv : o.lvl === 'D' ? trSlope(z, m, true) * o.rv : o.lvl === 'A' ? Math.max(0, o.vy) : 0;
  o.vy = TR_JUMP_V + along; o.lvl = 'A'; o.jumped = true; o.offT = 0; o.fromY = o.y;
  Snd.jump(); Snd.sfx('cart_board', { v: 0.45, rate: 1.25 });
  puff(o.x + o.w / 2, o.y + 2, 6, { k: 'spark', s0: 60, s1: 220, up: true, g: 700, life: 0.3 });
}
function trLand(o, y, lvl, hard) {
  o.y = y; o.vy = 0; o.lvl = lvl; o.jumped = false;
  shake = Math.max(shake, hard ? 14 : 6);
  if (hard) { o.rv *= 0.8; if (!Snd.sfx('cart_crash', { v: 0.55 })) Snd.slam(); flashWhite = Math.max(flashWhite, 0.06); dust(o.x + o.w / 2, y + 4, 4, { vx: 120, vy: 40, r0: 14, r1: 30 }); }
  else Snd.sfx('cart_board', { v: 0.7 });
  puff(o.x + o.w / 2, y + 2, hard ? 12 : 7, { k: 'spark', s0: 80, s1: 300, up: true, g: 800, life: 0.35 });
}
function trJunkSmash(z, j) {
  j.dead = true; G.stats.smashes++; Snd.smash('crate'); shake = Math.max(shake, 7); hitstop = Math.max(hitstop, 0.04);
  const cx = j.x + j.w / 2, cy = trRaw(z, cx) + j.h / 2;
  puff(cx, cy, 14, { k: 'wood', s0: 80, s1: 340, up: true, g: 900, r0: 2.5, r1: 6 });
  dust(cx, cy, 3, { vx: 100, vy: 40, r0: 14, r1: 28 });
}
function trFlip(z, s) {                            // the pickaxe hit the lever: the switch throws over, the cart stays on the top road
  const f = z.up.fork; f.flip = true; f.flipT = G.t; G.stats.tr += 'L';
  shake = Math.max(shake, 5); hitstop = Math.max(hitstop, 0.04);
  puff(s.x, s.y, 10, { k: 'spark', s0: 100, s1: 380, up: true, g: 700, life: 0.4 });
  if (!Snd.sfx('hit_floor', { v: 1, rate: 1.2 })) Snd.smash(); Snd.sfx('cable_creak', { delay: 0.05, rate: 1.4, v: 1.1 });
}
function trStop(o) {                               // the end of the line: the cart slams into the buffer stop and throws you out, running
  const v = o.rv; o.done = true; o.rv = 0; o.grp.go = false; o.ang = 0;
  shake = Math.max(shake, 12); if (!Snd.sfx('cart_crash', { v: 0.7 })) Snd.thud();
  puff(o.x + o.w, 30, 12, { k: 'spark', s0: 100, s1: 380, up: true, g: 800, life: 0.4 });
  if (P.ride === o) {
    G.stats.tr += 'E'; startFling(o.coaster);
    // (the user, 2026-12-02) the cart goes over the buffer too, by its own speed, a little slower than him and lower (it is heavy): it does
    // not make it, its nose meets the far cliff just under the edge while time is still slowed, and it bursts apart (updateToss)
    const F = P.fling, z = o.coaster;
    if (F) { const vx = F.vx * CART_TOSS_K, tw = Math.max(0.3, (z.x1 - o.x - o.w) / vx); o.toss = { t: 0, vx, vy: (0.5 * FLING_G * tw * tw - 30) / tw, va: -0.9, z }; }
  }
}
// the end of the line: the buffer stop throws him out of the cart, forward over the last gap, in slow motion with the big jump's flight
// (legs pedalling, arms turning). He comes down on top of the far cliff, tucks and rolls over once, and runs on with the speed. (The
// user: he jumps and rolls over; no hitting the rock, no falling back. It used to end with a pickaxe strike under the edge and a hang.)
const FLING_T = 0.9, FLING_G = 1500, FLING_LAND = 120;   // the flight (game seconds), its pull, how far past the far edge he touches down
// (the user, 2026-12-02) he goes over head first: turned forwards about the middle of his body up to FLING_HEAD by the touchdown, arms and
// legs flailing, his hands reaching for the floor at the end; then the roll goes on from there round to his feet (ROLL_FLING_T)
const FLING_HEAD = 1.75, ROLL_FLING_T = 0.5, CART_TOSS_K = 0.88;   // (CART_TOSS_K: the cart's speed along as a share of his)
function startFling(z) {
  const o = P.ride; P.ride = null; P.rideTap = 0; P.pump = false; P.mom = 0; P.grounded = false; P.dashing = false; P.jumpHeld = false; P.tilt = 0;
  const T = FLING_T, g = FLING_G, x0 = Math.min(P.x, z.stopX - 10), y0 = Math.max(P.y, 0), x1 = z.x1 + FLING_LAND;   // (always forward, from this side of the buffer)
  P.x = x0; P.y = y0;
  P.fling = { t: 0, T, x0, y0, g, vx: (x1 - x0) / T, vy: (0.5 * g * T * T - y0) / T };
  if (o) o.ang = 0;
  if (!demo) Snd.leap(false);
}
function updateFling(dt) {
  const F = P.fling; F.t = Math.min(F.T, F.t + dt);
  P.x = F.ez ? F.x0 + F.vx * F.T * (0.45 * (F.t / F.T) + 0.55 * (F.t / F.T) * (F.t / F.T)) : F.x0 + F.vx * F.t; P.y = Math.max(F.y0 < 0 && F.t < F.T * 0.5 ? -1e4 : 0, F.y0 + F.vy * F.t - 0.5 * F.g * F.t * F.t); P.vy = F.vy - F.g * F.t; P.grounded = false;
  const u = F.t / F.T; F.ang = FLING_HEAD * ease(clamp((u - 0.12) / 0.88, 0, 1));   // over he goes, head first
  const left = F.T - F.t, slow = left > 0.3;      // slow motion across the gap, real speed again for the touchdown (as in the big jump)
  if (!slow && !F.fast) { F.fast = true; if (!demo) Snd.leapFast(); }
  timeScale += ((slow ? LEAP_SLOW : 1) - timeScale) * Math.min(1, dt * (slow ? 14 : 12));
  Snd.setSlow((1 - timeScale) / (1 - LEAP_SLOW));
  if (!demo && P.vy <= 0) Snd.leapRiser(Math.max(0, left - 0.3) / Math.max(LEAP_SLOW * 0.8, timeScale) + Math.min(left, 0.3) / 0.75);
  F.hb = (F.hb || 0) + dt / Math.max(0.2, timeScale); if (slow && F.hb > 0.62) { F.hb = 0; if (!demo) Snd.heart(); }
  if (F.t < F.T) return;
  // touchdown on the far cliff: tucked, once over, and on he runs
  P.fling = null; timeScale = 1; Snd.setSlow(0); Snd.leapStop(0.05);
  P.y = 0; P.vy = 0; P.grounded = true; P.coyote = 0; P.buffer = 0;
  P.roll = P.rollT = ROLL_FLING_T; P.rollA0 = F.ang; P.mom = F.vx; P.inv = Math.max(P.inv, 0.5); G.stats.rolls++; G.stats.tr += 'R';   // on his hands, over and round to his feet
  shake = Math.max(shake, 9);
  dust(P.x, 2, 6, { vx: 150, vy: 50, r0: 16, r1: 38 });
  puff(P.x, 4, 10, { k: 'rock', s0: 60, s1: 260, up: true, g: 1200, r0: 2, r1: 4.5 });
  Snd.roll();
}
function updateToss(o, dt) {                       // the cart thrown over the buffer stop: it flies after him, hits the far cliff and bursts apart
  const T = o.toss; T.t += dt;
  T.vy -= FLING_G * dt; o.x += T.vx * dt; o.y += T.vy * dt; o.ang += T.va * dt;
  const front = o.x + o.w + 6, hitWall = front >= T.z.x1 && o.y < 14, hitFloor = o.y <= 0 && T.vy < 0 && o.x + o.w / 2 >= T.z.x1;
  if (hitWall || hitFloor) cartBurst(o, T.vx, T.vy);
  else if (o.y < -500) o.gone = true;
}
// a cart smashed to pieces: its own picture cut into rough planks and parts (cartShards), thrown forward and up, far, spinning; with
// splinters, sparks, dust. The pieces bounce along the floor beyond the edge and drop into the canyon short of it
function cartBurst(o, vx, vy) {
  o.gone = true; o.toss = null;
  const cx = o.x + o.w / 2, cy = Math.max(o.y, -20) + 30;
  shake = Math.max(shake, 16); flashWhite = Math.max(flashWhite, 0.1); hitstop = Math.max(hitstop, 0.05);
  if (!demo) { if (!Snd.sfx('cart_crash', { v: 1 })) Snd.crash(); Snd.sfx('hit_cart', { v: 0.8, rate: 0.85 }); Snd.smash('cart'); }
  if (G.sim) return;
  const S = cartShards(o.v), k = 0.54;
  if (S) S.forEach((q, i) => { const l = rnd(2.2, 3.4), up = -q.cy / 60; parts.push({ x: cx + q.cx * k, y: cy + (-q.cy) * k, vx: vx * rnd(0.6, 1.7) + rnd(-40, 240) + q.cx * 5, vy: rnd(280, 760) + up * 160 + Math.max(0, -vy) * 0.15, life: l, max: l, g: 1300, ct: o.v, pi: i, ck: k, rot: rnd(-0.4, 0.4), vr: rnd(-11, 11), chunk: true }); });
  puff(cx, cy, 30, { k: 'wood', s0: 160, s1: 700, up: true, g: 1100, r0: 3, r1: 8, vx: vx * 0.6, life: 1.6 });
  puff(cx + o.w * 0.4, cy, 18, { k: 'spark', s0: 140, s1: 520, up: true, g: 800, life: 0.5 });
  puff(cx, cy, 8, { k: 'rock', s0: 80, s1: 300, up: true, g: 1200, r0: 2, r1: 5 });
  dust(cx, Math.max(4, cy - 20), 7, { vx: 160, vy: 60, r0: 18, r1: 40, dx: vx * 0.3 });
}
function cartShards(v) {                           // the cart picture cut into ragged four-sided pieces (made once per cart)
  const key = 'cshards' + v; if (BAKED[key]) return BAKED[key];
  const img = im('cart' + (v + 1)); if (!img) return null;
  const w = img.naturalWidth, h = img.naturalHeight, NX = 5, NY = 3, out = [];
  const pt = (i, j) => [i / NX * w + (i > 0 && i < NX ? (hash(v * 7.1 + i * 3.3 + j) - 0.5) * w * 0.16 : 0), j / NY * h + (j > 0 && j < NY ? (hash(v * 5.3 + i * 1.7 + j * 9.1) - 0.5) * h * 0.18 : 0)];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
    const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
    const x0 = Math.floor(Math.min(...xs)), y0 = Math.floor(Math.min(...ys)), cw = Math.ceil(Math.max(...xs)) - x0 + 1, ch = Math.ceil(Math.max(...ys)) - y0 + 1;
    const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
    g.beginPath(); q.forEach((p, n) => (n ? g.lineTo(p[0] - x0, p[1] - y0) : g.moveTo(p[0] - x0, p[1] - y0))); g.closePath(); g.clip(); g.drawImage(img, -x0, -y0);
    const d = g.getImageData(0, 0, cw, ch).data; let n = 0; for (let t = 3; t < d.length; t += 16) if (d[t] > 120) n++;
    if (n < 8) continue;                           // (empty corners of the picture make no piece)
    const mx = (xs[0] + xs[1] + xs[2] + xs[3]) / 4, my = (ys[0] + ys[1] + ys[2] + ys[3]) / 4;
    out.push({ k: c, dx: x0 - mx, dy: y0 - my, w: cw, h: ch, cx: mx - w / 2, cy: my - h / 2 });
  }
  return (BAKED[key] = out);
}
function drawCartShard(p) {
  const S = cartShards(p.ct), q = S && S[p.pi]; if (!q) return;
  ctx.save(); ctx.globalAlpha = clamp(p.life / p.max * 4, 0, 1); ctx.translate(sx(p.x), sy(p.y)); ctx.rotate(p.rot); ctx.scale(p.ck, p.ck);
  ctx.drawImage(q.k, q.dx, q.dy, q.w, q.h); ctx.restore();
}
function updateTrestle(z, dt) {                    // a section that has started to give way counts down, then drops into the chasm
  for (const f of z.up.sag) {
    if (f.s !== 1) continue;
    f.t += dt; if (f.t < f.d) continue;
    f.s = 2; shake = Math.max(shake, 8);
    if (!Snd.sfx('floor_collapse', { v: 0.9 })) Snd.crumble(); Snd.sfx('slab_far', { delay: 0.6 });
    for (let x = f.a; x < f.b; x += 26) puff(x, trRaw(z, x), 2, { k: 'wood', s0: 30, s1: 160, g: 1300, r0: 2.5, r1: 5, life: 1.4, nb: true });
  }
}
function updateCoaster(o, dt) {
  if (o.loop) { updateLoop(o, dt); return; }
  const z = o.coaster, u = z.up, rider = P.ride === o;
  const cruise = G.runSpeed * RIDE_CRUISE, top = G.runSpeed * RIDE_K;
  let m = o.x + o.w / 2;
  const slope = o.lvl === 'U' ? trSlope(z, m) : o.lvl === 'D' ? trSlope(z, m, true) : 0;
  if (o.lvl !== 'A') {                             // pushed it speeds up, left alone it drifts back to cruising speed; downhill it runs, uphill it labours
    if (rider && P.pump) o.rv = Math.min(top, o.rv + PUMP_ACC * dt);
    else if (o.rv < cruise) o.rv = Math.min(cruise, o.rv + 260 * dt);
    else o.rv = Math.max(cruise, o.rv - RIDE_DRAG * dt);
    o.rv = clamp(o.rv - slope * TR_SLOPE_G * dt, G.runSpeed * 1.05, top * 1.15);
  }
  o.fastK = clamp((o.rv / G.runSpeed - RIDE_CRUISE) / (GATE_IRON_K - RIDE_CRUISE), 0, 1);
  o.x += o.rv * dt; o.rot += o.rv * dt / 11; m = o.x + o.w / 2;
  if (o.wasUp && o.x + o.w >= z.stopX - 4) {      // the buffer stop takes the cart whatever it is doing (never past it)
    if (o.lvl === 'A') { o.y = 0; o.vy = 0; o.lvl = 'G'; }
    o.x = z.stopX - 4 - o.w; trStop(o); return;
  }
  const prevY = o.y;
  if (o.lvl === 'G') {
    o.y = 0;
    if (!o.wasUp && m >= u.a && m < u.a + 120) { o.lvl = 'U'; o.wasUp = true; if (rider) trHint(); }
    else if (rideChecks(o)) return;               // holes in the deck, a crate on it
  }
  if (o.lvl === 'U') {
    const f = u.fork;
    if (u.loop && !o.looped && m >= u.loop.x) { startLoop(o); updateLoop(o, 0); return; }   // the foot of the big loop: round it goes
    if (f && !f.flip && !o.forked && m >= f.x && m < f.x + 60) { o.forked = true; o.lvl = 'D'; if (rider) G.stats.tr += 'D'; Snd.sfx('hit_cart', { v: 0.5, rate: 1.3 }); }
    else if (m >= u.b - 4) { o.lvl = 'G'; o.y = 0; }
    else {
      const h = trUp(z, m);
      if (h === null) {                            // the rails end under it: over the edge it goes (a tap right now still jumps)
        if (rider && u.sag.some((q) => q.s === 2 && m > q.a && m < q.b)) G.stats.tr += 'c';
        o.lvl = 'A'; o.vy = slope * o.rv; o.offT = 0; o.jumped = false; o.fromY = o.y;
      } else {
        o.y = h - trOff(z, m);
        for (const q of u.sag) if (q.s === 0 && m >= q.a) { q.s = 1; q.t = 0; q.d = (q.b - q.a) / (G.runSpeed * TR_SAG_K); Snd.sfx('floor_crack', { v: 0.9 }); Snd.sfx('creak_far', { v: 1.2 }); shake = Math.max(shake, 4); }
        for (const j of z.junk) if (!j.dead && o.x + o.w >= j.x && o.x < j.x + j.w) { o.rv *= 0.8; trJunkSmash(z, j); if (rider) G.stats.tr += 'k'; }
      }
    }
  }
  if (o.lvl === 'D') { const h = trDown(z, m); if (!h || h <= 0.5) { o.lvl = 'G'; o.y = 0; } else o.y = h; }
  if (o.lvl === 'A') {
    o.offT += dt; o.vy -= GRAV * dt; o.y += o.vy * dt;
    if (o.vy > 0 && o.offT > 0.05) { const hu = trUp(z, m), hp = trUp(z, m - o.rv * dt); if (hu !== null && hp !== null && o.y <= hu && prevY >= hp - 2) trLand(o, hu, 'U', false); }   // a climb steepening under it: the rails came up to meet it
    if (o.lvl === 'A' && o.vy <= 0) {
      const hu = trUp(z, m), hd = trDown(z, m);
      if (hu !== null && m < u.b - 4 && o.y <= hu && prevY >= hu - 12) { trLand(o, hu, 'U', false); if (rider) G.stats.tr += 'j'; }
      else if (hd && o.y <= hd && prevY >= hd - 12) trLand(o, hd, 'D', false);
      else if (o.y <= 0) {
        if (deckPit(m)) {                          // down a hole in the deck: the cart is gone; you may still catch the edge
          o.y = 0; o.fall = { y: 0, vy: Math.min(o.vy, -60), rot: 0 }; if (!Snd.sfx('cart_fall')) Snd.boom();
          if (rider) { G.stats.tr += 'p'; leaveCart(o.vy * 0.3); }
          return;
        }
        const hard = (o.fromY || 0) > 40;          // dropped from the top track onto the deck: a hard landing, the harder road from here
        trLand(o, 0, 'G', hard); if (rider && hard) G.stats.tr += 'f';
      }
    }
  }
  // it tilts with the track, nose up as it jumps
  const ta = o.lvl === 'U' ? Math.atan(trSlope(z, m)) : o.lvl === 'D' ? Math.atan(trSlope(z, m, true)) : o.lvl === 'A' ? clamp(o.vy / 1500, -0.4, 0.4) : 0;
  o.ang = (o.ang || 0) + (ta - (o.ang || 0)) * Math.min(1, dt * 12);
  // the wheels throw sparks, more the faster it goes
  if (o.lvl !== 'A' && Math.random() < dt * (30 + 60 * o.fastK) && parts.length < PCAP) parts.push({ x: o.x + 8 + Math.random() * (o.w - 16), y: o.y + 3, vx: rnd(-200, -40) * (1 + o.fastK), vy: rnd(20, 110), life: 0.28, max: 0.28, g: 700, r: rnd(1, 1.6), nb: true, spark: true });
}
function updateRideCart(o, dt) {
  if (o.toss) { updateToss(o, dt); return; }
  if (o.fall) {                                    // over the edge: it tips and drops into the dark
    o.fall.vy -= GRAV * dt; o.fall.y += o.fall.vy * dt; o.x += o.rv * 0.75 * dt; o.fall.rot += dt * (1.2 + o.rv / 600);
    if (o.fall.y < -300 && !o.fall.done) { o.fall.done = true; o.gone = true; if (!Snd.has('cart_fall')) Snd.thud(); shake = Math.max(shake, 5); }
    return;
  }
  if (!o.grp.go) return;
  if (o.coaster) { updateTrestle(o.coaster, dt); updateCoaster(o, dt); return; }   // on the trestle: its own physics (heights, jumps)
  // on its own the cart rolls at cruising speed; pushed (hold) it speeds up to its top speed, let go and it slows back down
  const cruise = G.runSpeed * RIDE_CRUISE, top = G.runSpeed * RIDE_K;
  if (P.ride === o && P.pump) o.rv = Math.min(top, o.rv + PUMP_ACC * dt);
  else if (o.rv < cruise) o.rv = Math.min(cruise, o.rv + 380 * dt);
  else o.rv = Math.max(cruise, o.rv - RIDE_DRAG * dt);
  o.fastK = clamp((o.rv / G.runSpeed - RIDE_CRUISE) / (GATE_IRON_K - RIDE_CRUISE), 0, 1);   // 1 = fast enough for an iron gate
  o.x += o.rv * dt; o.rot += o.rv * dt / 11;
  // the wheels throw sparks, more the faster it goes; a shower of them once it is fast enough for an iron gate
  const fk = o.fastK, full = fk >= 1;
  if (Math.random() < dt * (30 + 60 * fk) && parts.length < PCAP) parts.push({ x: o.x + 8 + Math.random() * (o.w - 16), y: 3, vx: rnd(-200, -40) * (1 + fk), vy: rnd(20, 110) * (full ? 1.6 : 1), life: 0.28, max: 0.28, g: 700, r: rnd(1, 1.6) * (full ? 1.4 : 1), nb: true, spark: true });
  if (full && Math.random() < dt * 40 && parts.length < PCAP) parts.push({ x: o.x + o.w * (Math.random() < 0.5 ? 0.25 : 0.75), y: 2, vx: rnd(-320, -120), vy: rnd(60, 200), life: 0.35, max: 0.35, g: 800, r: rnd(1.4, 2.2), nb: true, spark: true });
  if (P.ride === o) gateHint(o);
  rideChecks(o);
}
function rideChecks(o) {                          // the rails under a cart on the floor: a hole ends its ride, anything solid on them gets hit (true = the ride is over)
  // the front wheels run out of rail: it goes over
  const front = o.x + o.w * 0.72, ph = inPit(front);
  if (ph) {
    o.fall = { y: 0, vy: 60, rot: 0 }; if (!Snd.sfx('cart_fall')) Snd.boom();
    if (P.ride === o) { G.stats.rideEnd += 'f'; leaveCart(300); }
    return true;
  }
  // anything solid on the track (a stalactite that came down, a rock): the cart smashes into it and throws you out
  for (let k = 0; k < obs.length; k++) {
    const q = obs[k]; if (q === o || !solid(q) || q.t === 'cart') continue;
    if (q.x <= o.x + o.w + 2 && q.x + q.w > o.x + o.w - 8) {
      if (q.t === 'gate') {                        // a gate across the track: fast enough, the cart bursts through and rolls on
        if (o.rv >= (q.iron ? GATE_IRON_K : GATE_WOOD_K) * G.runSpeed - 1) {
          bustGate(q); o.rv *= q.iron ? 0.8 : 0.88; shake = Math.max(shake, q.iron ? 16 : 11); hitstop = Math.max(hitstop, 0.05);
          if (P.ride === o) G.stats.gates += q.iron ? 'R' : 'r';
          continue;
        }
        // too slow: the gate still gives way, but the cart jumps the rails and smashes, and you are thrown out over it
        bustGate(q); smashObs(o, { x: o.x + o.w, y: 30 }); shake = Math.max(shake, 16); Snd.sfx('cart_crash');
        if (P.ride === o) { G.stats.gates += 'x'; G.stats.rideEnd += 'g'; leaveCart(420); P.inv = 0; hurt('gate'); }
        return true;
      }
      smashObs(q, { x: q.x, y: 30 }); smashObs(o, { x: o.x + o.w, y: 30 }); shake = Math.max(shake, 14);
      if (P.ride === o) { G.stats.rideEnd += 'c'; leaveCart(420); P.inv = 0; hurt('crash'); }
      return true;
    }
  }
  return false;
}

/* ---- a boulder breaks out of the collapse and rolls after you, faster than you can run: jump when it reaches you.
   It rolls on ahead and smashes whatever stands in its way, or drops into the next hole. ---- */
function spawnBoulder() {
  const b = { x: W.x + 40, r: 33, v: Math.max(G.runSpeed * 2.05, speedNow() + 330), rot: 0, y: 0, vy: 0, s: 'roll', hit: false, nm: false, ri: (Math.random() * 7) | 0 };
  G.boulder = b; G.stats.boulders++;
  if (!Snd.sfx('boulder_loose')) Snd.boom(); shake = Math.max(shake, 8);
  puff(b.x, 40, 10, { k: 'rock', s0: 80, s1: 300, up: true, g: 1000, r0: 2, r1: 5 });
}
function updateBoulder(dt) {
  const b = G.boulder; if (!b) return 0;
  if (b.s === 'fall') { b.vy -= GRAV * dt; b.y += b.vy * dt; b.x += b.v * 0.5 * dt; b.rot += dt * 4; if (b.y < -320) { G.boulder = null; Snd.thud(); } return 0; }
  b.x += b.v * dt; b.rot += b.v * dt / b.r;
  if (Math.random() < dt * 40 && parts.length < PCAP) parts.push({ x: b.x - b.r * 0.6, y: rnd(1, 6), vx: rnd(-260, -60), vy: rnd(40, 200), life: 0.3, max: 0.3, g: 800, r: rnd(1, 1.8), nb: true, spark: true });
  if (Math.random() < dt * 6) dust(b.x - b.r, 8, 1, { vx: 40, vy: 30, r0: 14, r1: 28, a: 0.6 });
  if (inPit(b.x)) { b.s = 'fall'; b.vy = 0; return 0; }
  const hill = rampAt(b.x + b.r); if (hill && rampH(hill, b.x + b.r) > 24) { puff(b.x + b.r, b.r, 16, { k: 'rock', s0: 100, s1: 380, up: true, g: 1000, r0: 3, r1: 7 }); shake = Math.max(shake, 10); Snd.thud(); G.boulder = null; return 0; }   // smashes into the rubble hill
  // the miner: it hits you unless you are in the air above it
  const dx = b.x - P.x;
  if (!b.hit && !P.ledge && Math.abs(dx) < b.r + 9 && P.y < b.r * 2 - 14) { b.hit = true; G.stats.boulderHits++; hurt('boulder'); }
  if (!b.nm && !b.hit && dx > 0 && P.y >= b.r * 2 - 14) { b.nm = true; Snd.sfx('boulder_pass'); if (P.y < b.r * 2 + 30) nearMiss(); }
  // ahead of you it crushes whatever stands in its way and breaks apart
  for (let k = 0; k < obs.length; k++) {
    const q = obs[k]; if (!solid(q) || q.x - b.x > b.r || q.x + q.w < b.x - b.r) continue;
    if (q.x + q.w < P.x) continue;
    smashObs(q, { x: b.x + b.r, y: b.r }); shake = Math.max(shake, 10);
    puff(b.x, b.r, 14, { k: 'rock', s0: 100, s1: 380, up: true, g: 1000, r0: 3, r1: 7 });
    G.boulder = null; return 0;
  }
  if (b.x - P.x > 1100) { G.boulder = null; return 0; }
  return clamp(1 - Math.abs(dx) / 700, 0, 1);
}
// what is left on the floor after something breaks (just a picture, you run through it)
let debris = [];
function addDebris(x, t, w) {                     // what is left on the floor: planks of a crate or gate; of a rock or a cart, a little heap of stones
  const wood = t === 'crate' || t === 'gate';
  debris.push({ x, k: wood ? 'w' : 'c', i: wood ? 3 : (Math.random() * 5) | 0, heap: !wood, size: clamp(w * 1.5, 50, 120), flip: Math.random() < 0.5, seed: Math.random() });
  if (debris.length > 12) debris.shift();
}
function drawDebris() {
  for (let i = 0; i < debris.length; i++) {
    const d = debris[i], x = sx(d.x); if (x < -80 || x > VW + 80) continue;
    let dy = 0; if (inPit(d.x)) { if (d.ft === undefined) d.ft = G.t; const ft = G.t - d.ft; if (ft > 0.8) continue; dy = 900 * ft * ft; }
    if (!dy) floorShade(d.x, d.size * (d.heap ? 0.62 : 0.55), 0, 0.85);
    if (d.heap) {                                  // three to five stones of different sizes, the big ones at the back
      for (let j = 0; j < 4; j++) { const h = hash(d.seed * 31 + j * 7.7), sz = d.size * (0.42 - j * 0.06) * (0.8 + 0.4 * h); rockSpr(ctx, 'c', d.i + j, x + (j - 1.5) * d.size * 0.2 + (h - 0.5) * 8, GY + 4 - sz * 0.38 + dy, sz, h * 6.3 + dy * 0.006 * (j - 1.5), (j & 1) === 0); }
      continue;
    }
    const r = ROCKS[d.k][d.i], hgt = d.size * Math.min(1, r[3] / r[2]);
    rockSpr(ctx, d.k, d.i, x, GY + 4 - hgt * 0.45 + dy, d.size, (d.k === 'w' ? 0.15 : 0) + dy * 0.003, d.flip);
  }
}
function updateShots(dt) {
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i];
    s.x += s.vx * dt; s.vy -= 160 * dt; s.y += s.vy * dt; s.rot += dt * 11 * (s.vx < 0 ? -1 : 1); s.life -= dt; s.age += dt;
    let trHit = false;                             // the trestle: its lever, crates on the top track, the top rails
    for (let k = 0; k < obs.length && !trHit; k++) {
      const z = obs[k]; if (z.t !== 'trestle' || s.x < z.up.a - 60 || s.x > z.up.b + 60) continue;
      const f = z.up.fork;
      if (f && !f.flip) { const ly = trRaw(z, f.lx); if (Math.abs(s.x - f.lx) < 22 && s.y > ly - 6 && s.y < ly + 64) { trFlip(z, s); trHit = true; break; } }
      for (const j of z.junk) { if (j.dead) continue; const jy = trRaw(z, j.x); if (s.x + 6 > j.x && s.x - 6 < j.x + j.w && s.y > jy - 6 && s.y < jy + j.h + 10) { trJunkSmash(z, j); trHit = true; break; } }
      if (!trHit) { const hu = trUp(z, s.x); if (hu !== null && hu > 20 && s.vy < 0 && s.y < hu + 2 && s.y > hu - 26) { Snd.sfx('hit_floor', { v: 0.7 }); puff(s.x, hu + 2, 6, { k: 'spark', s0: 80, s1: 260, up: true, g: 700, life: 0.3 }); trHit = true; } }
    }
    if (trHit) { shots.splice(i, 1); continue; }
    if (P.ice && iciShot(P.ice, s)) { shots.splice(i, 1); continue; }   // the ice hall: a stuck icicle hit breaks (not the stairs)
    let hit = null;
    for (let k = 0; k < obs.length && !hit; k++) {
      const o = obs[k];
      if (o.gone || o.t === 'pit' || o.t === 'crumble' || o.x - s.x > 80 || o.x + o.w < s.x - 40) continue;
      if (o.t === 'stal') {
        if (o.s === 1 && Math.abs(s.x - (o.x + 17)) < 26 && s.y > o.tip - 4 && s.y < o.tip + STAL_LEN) hit = o;   // still falling: shot down in the air
        else if (o.s === 2 && s.x > o.x - 4 && s.x < o.x + o.w + 4 && s.y < o.h + 6) hit = o;                   // already a rock
      } else if (solid(o) && s.x + 6 > o.x && s.x - 6 < o.x + o.w && s.y < o.h + 10 && s.y > -8) hit = o;
    }
    if (hit) { if (hit.t === 'gate') openGate(hit, s); else smashObs(hit, s); shots.splice(i, 1); continue; }
    const rp = rampAt(s.x); if (rp && s.y < rampH(rp, s.x) - 6) { Snd.sfx('hit_floor', { v: 0.8 }); puff(s.x, rampH(rp, s.x) + 2, 6, { k: 'spark', s0: 80, s1: 260, up: true, g: 700, life: 0.3 }); shots.splice(i, 1); continue; }   // into the hill
    if (s.y < -6) { Snd.sfx('hit_floor'); puff(s.x, 2, 6, { k: 'spark', s0: 80, s1: 260, up: true, g: 700, life: 0.3 }); puff(s.x, 2, 3, { k: 'rock', s0: 40, s1: 140, up: true, r0: 1.5, r1: 2.5 }); shots.splice(i, 1); continue; }
    if (s.life <= 0 || Math.abs(s.x - P.x) > 760) shots.splice(i, 1);
  }
}
function update(dt) {
  G.t += dt;
  const d = difficulty();
  G.runSpeed = 340 + 130 * d;
  if (G.fullMsgT > 0) G.fullMsgT -= dt;
  lampFlick = 0.9 + 0.1 * Math.sin(G.t * 23) * Math.sin(G.t * 7.3) + (Math.random() < 0.02 ? -0.12 : 0);

  updateWallFx(dt);                                // the collapse's own life (falling roof, stones tumbling down the slope)
  if (st === 'dying') { iceFallStep(dt); updateDying(dt); return; }

  /* ---- input ---- */
  if (demo || AUTO) botControl(dt);
  if (inp.pressed) { P.buffer = 0.13; inp.pressed = false; }
  if (inp.down) inp.downT += dt; else inp.downT = 0;
  P.buffer -= dt;
  if (P.zipCool > 0) P.zipCool -= dt;
  P.throwCd -= dt; P.throwT -= dt; if (P.landT > 0) P.landT -= dt;
  const wantDash = ((inp.down && !inp.jumpOnly && inp.downT > HOLD_DASH) || inp.btnDash || iceKey(1)) && P.stumble <= 0 && !P.kick && P.stam > 0.5 && !P.zip && !P.ride && !P.ledge && !P.leap && !P.swim && !P.dive && P.roll <= 0 && !P.hop && !P.cry && !P.fling;
  if (wantDash && !P.dashing) { Snd.dash(); flashWhite = Math.max(flashWhite, 0.05); dust(P.x - 10, 4, 3, { vx: 90, vy: 25, r0: 10, r1: 22, a: 0.5 }); }
  P.dashing = wantDash;
  if (P.dashing) { P.stam = Math.max(0, P.stam - DASH_DRAIN * dt); P.stamT = STAM_DELAY; }
  else { if (P.stamT > 0) P.stamT -= dt; else P.stam = Math.min(100, P.stam + STAM_REGEN * dt); }
  if (P.stam <= 0.5 && (inp.down || inp.btnDash || iceKey(1))) P.dashing = false;

  /* ---- pickaxe: thrown while running or jumping (never while dashing or hanging on a cable) ---- */
  if (inp.throwReq) {
    inp.throwReq = false;
    if (P.picks <= 0) { if (!demo) { Snd.full(); const r = $('pickRow'); r.classList.remove('full'); void r.offsetWidth; r.classList.add('full'); } }   // the empty pickaxe counter shakes
    else if (!P.dashing && !P.zip && !P.ledge && !P.fling && !P.flop && !P.headIn && !P.kick && !(P.ride && P.ride.loop) && P.stumble <= 0 && P.throwCd <= 0) {
      P.picks--; P.throwCd = THROW_T; P.throwT = THROW_T; P.relT = THROW_REL; if (!demo) Snd.voice('v_throw', { p: 0.5 });   // wind up first, the pickaxe leaves the hand at P.relT = 0
    }
  }
  if (P.relT > 0) {
    P.relT -= dt;
    if (P.relT <= 0) {
      // a real throw speed: ~12 m/s on top of the run, a gentle arc, ~1.7 turns a second. The hit logic flies low (at obstacle height);
      // the picture starts in the hand and eases into that path over ~0.25 s
      const fd = P.ice && P.fx < 0 ? -1 : 1;     // (in the ice hall he may face left)
      const s = { x: P.x + 16 * fd, y: P.y + 40, vx: fd * (Math.abs(P.ice ? P.vx : speedNow()) + 480), vy: 40, rot: 0, life: 1.3, age: 0, hx: 0, hy: 0 };
      const ps = RS.pickS;
      if (ps && G.t - ps.t < 0.15) { s.hx = clamp(ps.wx - s.x, -60, 60); s.hy = clamp(ps.wy - s.y, -80, 80); s.rot = ps.rot; }
      if (P.ride && P.ride.coaster) {
        const tg = trAim(P.ride.coaster, s.x);
        if (tg) { const t = Math.max(0.12, (tg[0] - s.x) / s.vx); s.vy = clamp((tg[1] - s.y + 80 * t * t) / t, -400, 800); }
      }
      shots.push(s);
      if (!demo) Snd.dash();
    }
  }
  updateShots(dt);

  /* ---- oxygen ---- */
  if (P.swim) P.air = P.swim.atSurf ? Math.min(100, P.air + WT.AIR_UP * dt) : Math.max(0, P.air - WT.AIR_UNDER * dt);   // under water it runs out, at the surface it comes back
  else if (!P.ice) P.air = Math.max(0, P.air - (AIR_DRAIN + (P.dashing ? AIR_DASH : 0)) * dt);   // (the ice hall is open to the sky: its air never runs out, the user)
  if (P.air <= 0) { G.suffT += dt; if (G.suffT > SUFFOCATE_T) { die('air'); return; } }
  else G.suffT = Math.max(0, G.suffT - dt * 2);

  /* ---- jump ---- */
  P.coyote = P.grounded ? 0.09 : P.coyote - dt;
  let cryA = null;
  if (P.leap) leapInput(dt);                       // in the big jump the button means: roll when you land
  if (P.ledge || P.fling || P.flop) P.buffer = 0;  // hanging from an edge (or flying at the cliff, or falling down the loop): nothing to do
  else if (P.swim || P.dive) { /* swimming reads the input itself (updateSwim) */ }
  else if (P.cry) { if (P.buffer > 0) { P.buffer = 0; cryLaunch(P.cry.o, true); } }   // standing on a crystal: a tap now throws him on
  else if (P.buffer > 0 && !P.grounded && !P.ride && !P.zip && P.coyote <= 0 && (cryA = cryAhead())) {   // coming down onto a crystal: the tap is for it
    P.buffer = 0; if (P.vy <= 0 && !(P.cryTap && P.cryTap.o === cryA.o)) P.cryTap = { o: cryA.o, ok: cryA.t <= CRY_WIN, t: G.t };   // (on the way up it does nothing)
  }
  else if (P.ride) {                               // in a cart: a quick tap jumps out (if it keeps rolling under you, you land back in).
    // The tap counts when you let go, so that holding can mean "push the cart" instead; the jump button jumps out at once
    const co = P.ride.coaster ? P.ride : null;   // the trestle cart: a tap makes the cart jump (there is no jumping out up there)
    if (P.buffer > 0) { P.buffer = 0; if (inp.jumpOnly || inp.pc || !inp.down) { if (co) coasterJump(co); else cartJumpOut(inp.jumpOnly || inp.pc); } else P.rideTap = 1e-4; }   // PC: at once on the press
    if (P.rideTap > 0) { if (inp.down) { P.rideTap += dt; if (P.rideTap > HOLD_DASH) P.rideTap = 0; } else { P.rideTap = 0; if (co) coasterJump(co); else cartJumpOut(false); } }
  } else if (!P.zip && !P.leap && P.roll <= 0 && P.buffer > 0 && P.coyote > 0 && P.stumble <= 0.25 && !P.kick && P.onRamp && !P.onRamp.land && P.onRamp.x + P.onRamp.w - P.x < LEAP_WEAK) {
    bigLaunch(P.onRamp.x + P.onRamp.w - P.x);     // off the lip of a hill: the big jump
  } else if (!P.zip && !P.leap && P.roll <= 0 && P.buffer > 0 && P.coyote > 0 && P.stumble <= 0.25 && !P.kick) {
    P.vy = JUMP_V; P.grounded = false; P.coyote = 0; P.buffer = 0; P.jumpHeld = true; Snd.jump();
    dust(P.x, 3, 3, { vx: 70, vy: 24, r0: 10, r1: 20, a: 0.55 });
  }
  // holding in the cart pushes it (he throws his weight forward again and again)
  P.pump = !!(P.ride && P.rideTap === 0 && ((inp.down && !inp.jumpOnly && !inp.pc && inp.downT > HOLD_DASH) || inp.btnDash));   // PC pushes with Shift
  P.pumpWas = P.pump;   // (no grunt when he starts pushing: the user's rule, voices only for hits)
  P.pumpK += ((P.pump ? 1 : 0) - P.pumpK) * Math.min(1, dt * 8);
  if (P.jumpHeld && !inp.down && !P.grounded) { if (P.vy > 260) P.vy *= 0.5; P.jumpHeld = false; }
  if (P.grounded) P.jumpHeld = false;

  /* ---- move ---- */
  let sp = speedNow();
  if (P.ledge) { updateLedge(dt); sp = 0; }
  else if (P.iceHang) { iceHangStep(dt); sp = 0; }   // the ice hall's way out: hanging from the track's end
  else if (P.iceT) { iceThrowStep(dt); sp = 0; }     // thrown back by a big icicle
  else if (P.fling) { updateFling(dt); sp = 0; }
  else if (P.cry) { cryStep(dt); sp = 0; }
  else if (P.flop) { updateFlop(dt); sp = 0; }
  else if (P.dive) { updateDive(dt); sp = 0; }
  else if (P.swim) { updateSwim(dt); sp = 0; }
  else if (P.ride) {
    // standing in the cart: it carries you; you settle into it and ride
    const o = P.ride;
    P.rideOff = lerp(P.rideOff, o.w * 0.4, Math.min(1, dt * 6));
    const fy = (o.y || 0) + RIDE_FLOOR;
    if (o.loop) seatInLoop(o);                    // round the loop: turned with the cart
    else if (P.headIn) headInStep(o, dt);         // the gag's landing: head first in the cart, legs kicking, then the flip back up
    else { P.x = o.x + P.rideOff; P.y = o.coaster ? fy : lerp(P.y, fy, Math.min(1, dt * 14)); P.vy = 0; P.grounded = true; P.tilt = 0; }
    P.gsp = sp;
  } else if (P.zip) {
    // hanging on a cable by both hands
    const z = P.zip;
    sp = G.runSpeed * 1.32;
    P.x += sp * dt;
    P.y = zipY(z, P.x) - HANDS; P.vy = 0; P.grounded = false;
    P.ph += sp * dt * 0.02;
    Snd.zipPitch(clamp((sp - 300) / 300, 0, 1));
    if (Math.random() < dt * 40 && parts.length < PCAP) parts.push({ x: P.x + 4, y: zipY(z, P.x) + HANG, vx: rnd(-60, -10) - 60, vy: rnd(10, 90), life: 0.3, max: 0.3, g: 700, r: rnd(1, 1.6), nb: true, spark: true });
    const overHole = z.pit && P.x < z.pit.x + z.pit.w + 10;   // letting go above the chasm would be a fall: the hands hold on
    if (P.buffer > 0 && !overHole) { P.zip = null; P.zipCool = 0.35; P.vy = 480; P.buffer = 0; P.jumpHeld = true; Snd.zipOn(false); Snd.jump(); }
    else if (P.x >= z.x2 - 6) { P.zip = null; P.zipCool = 0.3; P.vy = 0; Snd.zipOn(false); Snd.land(); }
    if (overHole) P.buffer = 0;
  } else {
    iceCutStep(dt);
    if (!P.ice) { const iz = iceAt(P.x); if (iz && !iz.done && P.x > iz.m0 + 40 && P.grounded) iceEnter(iz); }
    if (!P.kick && !P.ice && P.grounded && P.y <= 0.5 && !P.hop && P.roll <= 0) {   // a shut gate just ahead, on foot: he kicks it
      for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t !== 'gate' || o.gone || !solid(o)) continue; const d = o.x + KICK_AT - kickReach() - P.x; if (d >= -6 && d <= sp * KICK_T * KICK_BRAKE / 2) { kickStart(o, sp); break; } }
    }
    const gs = P.kick ? 0 : P.ice ? iceRun(dt, sp) : sp;        // the ice hall: wall to wall and back
    if (P.kick) kickStep(dt); else if (!P.ice) P.x += sp * dt;
    if (P.grounded && P.mom > 0) P.mom = Math.max(0, P.mom - 650 * dt);   // after a cart ride: running off the speed
    P.gsp = P.gsp ? P.gsp + (gs - P.gsp) * Math.min(1, dt * 6) : gs;   // smoothed speed for the legs
    if (P.grounded) P.ph += Math.PI * 2 * gaitFreq(P.gsp) * dt;         // step rate follows the speed (feet never slide); frozen in the air
    const prevY = P.y;
    if (!P.grounded) { P.vy -= (P.leap ? LEAP_G : P.hop ? CRY_G : GRAV) * dt; P.y += P.vy * dt; }
    const cr = !P.grounded && P.vy <= 0 ? cryTouchAt(prevY) : null;   // came down on a crystal
    // dropping into an empty cart (or back into yours after jumping): you ride it
    if (!P.grounded && P.vy <= 0) {
      for (let i = 0; i < obs.length; i++) {
        const o = obs[i]; if (!o.ride || o.gone || o.fall) continue;
        if (P.x > o.x - 8 && P.x < o.x + o.w + 8 && P.y <= o.h + 26 && prevY >= o.h - 12) { boardCart(o); break; }
      }
    }
    const wz = waterAt(P.x);
    if (cr) cryTouch(cr);
    else if (wz && !P.ride && P.x > wz.x - 6 && (P.grounded || P.y < 40)) startDive(wz, P.grounded);   // the edge of the flooded shaft: in he goes
    else if (!P.ride && !(P.ice && iciFeet(prevY))) moveOnFoot(dt, sp, prevY);
    if (P.ice) { iceLastJump(dt); iceTryGrab(); }  // the end of the track, from the stairs' top (the jump to it in slow motion)
  }
  { const sg = (P.grounded || P.ride) && !P.ledge ? overhangSag(P.x) : 0; P.sag = sg >= (P.sag || 0) ? sg : (P.sag || 0) * Math.exp(-dt * 12); }   // out along a narrow hole's broken track
  G.dist = Math.max(G.dist, (P.x - START_X - (G.xSkip || 0)) / PPM);
  for (let i = 0; i < obs.length; i++) if (obs[i].t === 'water') { const z = obs[i]; waveStep(z, dt); if (z.sink.length) updateSink(z, dt); if (z.gey) geyStep(z, dt); if (z.vents && !G.sim) ventStep(z, dt); if (z.bub.length || z.mist.length || z.pops.length) updateBubbles(z, dt); if (z.drops.length || z.spl.length) updateSplash(z, dt); }
  updateLeap(dt);
  if (P.roll > 0) { P.roll -= dt; if (P.roll <= 0) P.rollA0 = P.rollT = 0; }
  if (P.stumble > 0) P.stumble -= dt;
  if (P.inv > 0) P.inv -= dt;
  obstacles(dt, sp);
  if (st !== 'play' && !demo) return;
  afterMove(dt);
}
function moveOnFoot(dt, sp, prevY) {
  {
    const fl = floorAt(P.x);
    if (P.grounded && fl > P.y && fl - P.y < 26) P.y = fl;            // running up a hill
    if (P.grounded && P.y > fl + 0.5) {
      P.grounded = false;
      if (P.onRamp && P.x >= P.onRamp.x + P.onRamp.w - 4) P.vy = Math.max(P.vy, sp * 0.28);   // ran off the lip without jumping: the slope throws you up a little
    }
    if (!P.grounded && P.vy <= 0 && P.y <= fl && prevY >= fl - 6 && P.leap) { P.y = fl; P.grounded = true; P.vy = 0; leapLand(); }
    if (!P.grounded && P.vy <= 0 && P.y <= fl && prevY >= fl - 6) {
      const hard = P.vy < -520;
      P.y = fl; P.grounded = true; P.vy = 0; Snd.land(hard); P.hop = null; P.cryLast = null; P.cryTap = null;
      P.ph = Math.ceil(P.ph / Math.PI - 1e-6) * Math.PI; P.stepN = Math.floor(P.ph / Math.PI + 0.5);   // the leading foot touches down now
      P.landT = P.landD = hard ? 0.26 : 0.18; P.landHard = hard;
      dust(P.x, fl + 2, hard ? 4 : 2, { vx: 80, vy: 25, r0: 10, r1: 22, a: 0.55 });
    }
    if (P.y <= 0 && P.vy <= 0) {
      const pit = inPit(P.x);
      if (pit && fl === 0) falls(pit);
      else { P.y = Math.max(P.y, fl); if (P.y <= fl) { P.grounded = true; P.vy = 0; } }
    }
    if (P.grounded) { P.onRamp = rampAt(P.x); P.hop = null; P.cryLast = null; }         // remembered while in the air, for a late tap just past the lip
    // footsteps on the rails / splashes in puddles
    if (P.grounded && P.stumble <= 0 && P.roll <= 0) {
      const n = Math.floor(P.ph / Math.PI);
      if (n !== P.stepN) { P.stepN = n; if (!demo) Snd.step(clamp(sp / 340, 0.5, 1.4), inPuddle(P.x)); if (inPuddle(P.x)) puff(P.x, 4, 4, { c: '#8fb4d0', s0: 40, s1: 160, up: true, g: 700, r1: 2.4, life: 0.5, nb: true }); }
    }
    // grab a cable?
    if (!P.grounded && P.zipCool <= 0) {
      for (let i = 0; i < zips.length; i++) {
        const z = zips[i];
        if (P.x > z.x1 && P.x < z.x2 - 40) {
          if (Math.abs(P.y + HANDS - zipY(z, P.x)) < 22) {
            P.zip = z; P.vy = 0; P.dashing = false; G.stats.zips++;
            Snd.grab(); Snd.zipOn(true); flashWhite = Math.max(flashWhite, 0.08); shake = Math.max(shake, 4);
            puff(P.x + 6, zipY(z, P.x) + HANG, 8, { k: 'spark', s0: 60, s1: 240, up: true, g: 500, nb: true, life: 0.35 });
            break;
          }
        }
      }
    }
  }
}
function obstacles(dt, sp) {
  /* ---- obstacle interactions ---- */
  let cartNear = 0;
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i];
    if (o.t === 'ramp' && Math.abs(o.x + o.w - P.x) < 900 && Math.random() < dt * 5) puff(o.x + o.w + rnd(-6, 6), o.h - 6, 1, { k: 'rock', s0: 10, s1: 50, up: true, g: 1200, r0: 1.2, r1: 2.6, life: 1.3, nb: true });   // gravel trickling off the lip
    if (o.ride && !o.gone) { updateRideCart(o, dt); if (o.grp.go && !o.fall) { const dc = Math.abs(o.x - P.x); if (dc < 900) cartNear = Math.max(cartNear, P.ride === o ? 1 : 1 - dc / 900); } }
    if (o.gone || o.x - P.x > 900 || o.x + o.w < P.x - 300) continue;
    if (o.t === 'stal') {
      if (o.s === 0 && o.x + 17 - P.x < sp * 1.25 + 60) { o.s = 1; o.v = 0; if (Snd.sfx('stal_crack')) Snd.sfx('stal_fall', { delay: 0.3 }); else Snd.crack(); dust(o.x + 17, CEIL - 10, 4, { dark: true, vx: 40, vy: -30, rise: -60, r0: 10, r1: 20, spread: 18 }); }
      if (o.s === 1) {
        o.v += 2600 * dt; o.tip -= o.v * dt;
        if (o.tip <= -STAL_BURY) {
          o.tip = -STAL_BURY; o.s = 2; shake = Math.max(shake, 9); if (!Snd.sfx('stal_impact')) Snd.thud();
          puff(o.x + 17, 8, 12, { k: 'rock', s0: 60, s1: 280, up: true, g: 900, r0: 2, r1: 5 });
          dust(o.x + 17, 6, 6, { vx: 120, vy: 40, r0: 16, r1: 36 });
          if (Math.abs(P.x - (o.x + 17)) < 30 && P.y < o.h) hurt('stal_fall');
        } else if (Math.abs(P.x - (o.x + 17)) < 26 && P.y < o.tip + STAL_LEN && P.y + 100 > o.tip) hurt('stal_fall');
      }
    }
    if (o.t === 'crumble') {
      // you step onto it and it starts to go: it breaks up behind you at about your running speed. With a heavy bag you are slower
      // than that and have to dash; stumble on it and it takes the floor from under your feet
      if (o.s === 0 && o.x - P.x < 700 && Math.random() < dt * 5) { const px = o.x + Math.random() * o.w; puff(px, 2, 1, { k: 'rock', s0: 20, s1: 70, up: true, g: 900, r0: 1.2, r1: 2.4, life: 0.5 }); if (Math.random() < 0.3) dust(px, 2, 1, { vx: 20, vy: 20, r0: 8, r1: 16, a: 0.4 }); }   // grit jumps on the cracked floor
      if (o.s === 0 && P.x > o.x + 70) { o.s = 1; o.cut = o.slab = o.x; o.wait = 0; if (Snd.sfx('floor_crack')) Snd.sfx('floor_collapse', { delay: 0.35, v: 0.8 }); else Snd.crumble(); shake = Math.max(shake, 7); dust(o.x + 20, 4, 3, { dark: true, vx: 60, vy: 50, r0: 16, r1: 30 }); }
      if (o.s === 1) {
        const held = P.ledge && P.ledge.hole === o;       // while you hang from its edge, the edge holds
        if (o.wait > 0) o.wait -= dt;
        else if (!held) {
          o.cut += G.runSpeed * CUT_K * dt;
          shake = Math.max(shake, 3);
          while (o.slab <= o.cut && o.slab < o.x + o.w) { const w = Math.min(SLAB, o.x + o.w - o.slab); dropSlab(o, o.slab, w); o.slab += w; }
          if (o.slab >= o.x + o.w) { o.s = 2; if (!Snd.sfx('slab_far', { delay: 0.5 })) Snd.thud(); }
        }
        if (Math.random() < dt * 10) puff(o.slab + rnd(0, 60), 2, 1, { k: 'rock', s0: 20, s1: 90, up: true, g: 700, r0: 1.5, r1: 3, life: 0.6 });   // the edge crumbles
      }
    }
    if (o.t === 'cart' && o.mv) {
      if (!o.grp.go && o.x - P.x < 760) { o.grp.go = true; if (!demo) Snd.sfx('cart_start', { pan: 0.5 }); }
      if (o.grp.go) {
        o.x -= 200 * dt; o.rot += dt * 9;
        if (Math.random() < dt * 30 / 2 && parts.length < PCAP) parts.push({ x: o.x + 10 + Math.random() * (o.w - 20), y: 3, vx: rnd(20, 90), vy: rnd(20, 90), life: 0.3, max: 0.3, g: 600, r: rnd(1, 1.6), nb: true, spark: true });
      }
      const dc = Math.abs(o.x + o.w / 2 - P.x); if (o.grp.go && dc < 700) cartNear = Math.max(cartNear, 1 - dc / 700);
    }
    if (o.t === 'pile' && o.s === 0 && !o.gone && P.x - 12 > o.x + o.w) { o.s = 1; G.stats.piles = (G.stats.piles || 0) + 1; }   // over it, untouched: it will hold the collapse up
    if (solid(o)) {
      if (P.x + 11 > o.x && P.x - 11 < o.x + o.w) {
        if (o.t === 'gate') {                       // on foot: you burst through it; without a dash it hurts
          if (P.ride) continue;
          // it holds: GATE_HITS knocks with the shoulder (a dash counts two). Each one throws him back and he stumbles: time lost, the
          // collapse comes closer, nothing worse (the user, 2026-12-11). The last one breaks it, and some of the gold behind it is lost
          const dashed = P.dashing; if (dashed) P.stam = Math.max(0, P.stam - 12);
          o.hp = (o.hp === undefined ? GATE_HITS : o.hp) - (dashed ? 2 : 1); G.stats.gates += dashed ? 'd' : 'b';
          if (o.hp > 0) { gateHold(o); continue; }
          bustGate(o, true); P.stumble = Math.max(P.stumble, STUMBLE_T * 0.5);
          continue;
        }
        if (o.t === 'pile' && P.y < o.h - 5 && !(P.y >= o.h - 24 && (P.grounded || P.vy <= 0))) {   // he did not clear it: it goes to pieces (and holds nothing back); without a dash it hurts
          if (o.s || P.ledge) continue;
          const dashed = P.dashing; breakPile(o, dashed ? 'dash' : 'bump'); if (dashed) { G.stats.smashes++; hitstop = 0.035; } else hurt('crate');
          continue;
        }
        if (o.t === 'crate' && P.dashing && P.y < o.h - 5) {   // run into it, not over it (a dash in the air smashed crates he never touched: the user)
          o.dead = true; G.stats.smashes++; Snd.smash(); shake = Math.max(shake, 5); hitstop = 0.035;
          puff(o.x + 22, 24, 12, { k: 'wood', s0: 80, s1: 320, up: true, g: 900, r0: 2.5, r1: 6 });
          dust(o.x + 22, 20, 4, { vx: 100, vy: 50, r0: 14, r1: 28 });
          addDebris(o.x + 25, 'crate', o.w);
          G.bagV += Math.round(2 * G.heat); G.bagW = Math.min(CAP, G.bagW + 1);
          P.stam = Math.min(100, P.stam + 8);
        } else if (P.y < o.h - 5 && P.y >= o.h - 24 && (P.grounded || P.vy <= 0) && !P.ledge) { P.y = o.h; P.grounded = true; P.vy = 0; }   // a small step up (from one cart roof onto a taller one): just step up
        else if (o.ride && o.grp.go) { /* a rolling cart you just jumped out of: it runs on under you */ }
        else if (P.y < o.h - 5 && P.inv <= 0 && !P.ledge) hurt(o.t);
      }
      if (P.y >= o.h - 5 && P.y < o.h + 16 && P.x > o.x && P.x < o.x + o.w && !o.nm && !P.grounded && P.inv <= 0) { o.nm = true; if (P.y - o.h < 13 && P.y > o.h - 5) nearMiss(o); }
    }
  }
  /* ---- a boulder rolling after you (it starts a moment after the rumble) ---- */
  if (G.boulderT > 0) { G.boulderT -= dt; shake = Math.max(shake, 3); if (G.boulderT <= 0) spawnBoulder(); }
  cartNear = Math.max(cartNear, updateBoulder(dt));
  Snd.cart(demo ? 0 : cartNear);
}
function afterMove(dt) {
  const d = difficulty();
  /* ---- pickups ---- */
  updateItems(dt);
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it.got || it.x > P.x + 60 || it.x < P.x - 60) continue;
    if (P.swim) { if (Math.abs(it.x - P.x) < 44 && Math.abs(it.y - P.y) < 30) collect(it); continue; }   // swimming: lying flat
    const top = P.zip ? HANDS : 64;   // hanging on a cable his body reaches up to his hands: the gold along the cable sits at his chest
    if (Math.abs(it.x - P.x) < 26 && it.y > P.y - 12 && it.y < P.y + top) collect(it);
  }
  if (G.chainT > 0) { G.chainT -= dt; if (G.chainT <= 0) G.chain = 0; }

  /* ---- lanterns + record ---- */
  for (let i = 0; i < lanterns.length; i++) { const l = lanterns[i]; if (!l.done && P.x >= l.x) bankNow(l); if (l.glow > 0) l.glow -= dt * 0.8; }
  if (!G.recPassed && G.rec >= 150 && G.dist > G.rec) { G.recPassed = true; if (!demo) { if (Snd.has('st_record')) Snd.sting('st_record'); else Snd.bank(); flashEl($('recBar')); } }   // the red flag on the floor is the message

  /* ---- set pieces: each one starts when you reach its trigger point ---- */
  const zone = zoneAt(P.x);
  if (zone && zone.type === 'event' && !zone.fired && P.x > zone.x0 + zone.trig) {
    zone.fired = true; G.stats.ev = (G.stats.ev || '') + zone.kind[0];
    if (zone.kind === 'quake') { G.surge = 1; G.warnLeft = 1.0; Snd.warn(); }                                     // the ground roars first, then the collapse surges
    else if (zone.kind === 'cavein') { G.rainT = 2.6; G.rumbleT = 1.2; Snd.boom(); Snd.creak(); }                 // the roof groans and starts to shed rock
    else if (zone.kind === 'train') { G.rumbleT = 0.8; Snd.creak(); }
    else if (zone.kind === 'ride') { Snd.creak(); }                                                                // the cart creaks on the rails ahead
    else if (zone.kind === 'crystal') { if (!demo) Snd.hall(); }
    else if (zone.kind === 'ice') { /* (nothing yet: the hall itself is the event) */ }
    else if (zone.kind === 'boulder') { G.boulderT = 0.9; G.rumbleT = 0.9; Snd.boom(); }                            // something big breaks loose behind you
    else { G.rumbleT = 1; Snd.boom(); }
  }
  if (G.rumbleT > 0) { G.rumbleT -= dt; shake = Math.max(shake, 4); }
  if (G.rainT > 0) {                             // rock raining from the roof ahead (looks only, it never hurts)
    G.rainT -= dt;
    if (Math.random() < dt * 14) { const rx = P.x + rnd(60, 620); puff(rx, CEIL - 16, 1, { k: 'rock', s0: 0, s1: 40, g: 1500, r0: 2, r1: 5.5, life: 1.4 }); if (Math.random() < 0.4) dust(rx, CEIL - 20, 1, { dark: true, vx: 20, vy: -20, rise: -40, r0: 10, r1: 22, a: 0.6 }); }
  }

  /* ---- the collapse ---- */
  const gap = P.x - W.x;
  G.gap = gap;
  if (G.surge === 1) { G.warnLeft -= dt; shake = Math.max(shake, 3.5); if (Math.random() < dt * 10) puff(P.x + rnd(-100, 500), CEIL - 16, 1, { k: 'rock', s0: 0, s1: 30, g: 1500, r0: 1.5, r1: 4, life: 1.3 }); if (G.warnLeft <= 0) { G.surge = 2; G.surgeLeft = 2.2; Snd.boom(); } }
  if (G.surge === 2) { G.surgeLeft -= dt; shake = Math.max(shake, 7); if (G.surgeLeft <= 0) { G.surge = 0; G.settleT = 2.5; } }
  if (G.settleT > 0) G.settleT -= dt;
  let wv = G.runSpeed * (WALL_RATIO + TUNE.wallLate * d) + Math.max(0, gap - GAP_EQ) * WALL_PULL;
  if ((zone && zone.type === 'rest' && G.surge === 0) || G.settleT > 0) wv *= 0.78;   // at the lantern, and right after a surge, you get a few seconds to breathe
  if (G.surge === 2) wv += G.runSpeed * lerp(TUNE.surge, TUNE.surgeLate, d);
  if (zone && zone.kind === 'crystal' && inCanyon(P.x)) wv *= 0.9;   // in the crystal hall it comes on a little slower: the way along the shelf (no throws) must stay open
  if (P.zip) wv = Math.min(wv, G.runSpeed * 1.32 * 0.9);   // hanging on a cable you can never be overtaken by the collapse
  wv = pileHold(wv, dt);
  for (let i = 0; i < obs.length; i++) { const z = obs[i]; if (z.t === 'water' && P.x > z.x - 400 && P.x < z.x1 + 300) { const room = z.x - 24 - W.x; if (P.x > z.x && room > 0) wv = Math.max(wv, Math.min(900, room * 2.4)); if (room < 70) wv = Math.min(wv, Math.max(0, room) * 5); } }   // he has dived: it comes rushing after him to the edge of the shaft (while he is still near it), slows there and stops, pouring over (see rockSplash)
  W.x += wv * dt;
  // a trestle: the collapse comes as far as the cliff edge and pours into the canyon, it does not follow you out over it; past the far
  // side it starts again behind you
  for (let i = 0; i < obs.length; i++) {
    const z = obs[i]; if (z.t !== 'trestle' && z.t !== 'water') continue;
    const za = z.t === 'trestle' ? z.up.a - 200 : z.x - 400, zb = z.t === 'trestle' ? z.stopX + 300 : z.x1 + 300;
    if (P.x > za && P.x < zb) W.x = Math.min(W.x, z.x - (z.t === 'trestle' ? 120 : 24));
    else if (P.x >= zb && W.x < z.x1 && P.x - W.x > 900) W.x = P.x - 900;
  }
  for (let i = 0; i < obs.length; i++) { const z = obs[i]; if (z.t === 'ice' && P.x > z.xc - 500 && P.x < z.x1) W.x = Math.min(W.x, z.xc - (z.cut >= 2 ? 1400 : 40)); }   // (in the hall, out of sight behind the rock)   // the ice hall: it comes as far as his column and seals the way behind him (the user: he is shut in)
  sweepCollapse(dt);
  const heatRaw = clamp((380 - gap) / 330, 0, 1);
  const prevHeat = G.heat;
  G.heat = 1 + 2 * heatRaw;
  if (!demo && G.heat > 1.5 && prevHeat <= 1.5 && P.inv <= 0) Snd.near();
  const danger = clamp(1 - gap / 300, 0, 1);
  if (W.x + 10 >= P.x - 13) { die('wall'); return; }
  let lamp = 0, lampPan = 0;
  for (let i = 0; i < lanterns.length; i++) { const l = lanterns[i]; if (l.torn) continue; const k = 1 - Math.abs(l.x - P.x) / 520; if (k > lamp) { lamp = k; lampPan = (l.x - P.x) / 520; } }
  let lava = 0, lavaPan = 0, crumble = 0;
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i];
    if (o.t === 'pit' && o.lava) { const dx = P.x < o.x ? o.x - P.x : P.x > o.x + o.w ? P.x - o.x - o.w : 0, k = 1 - dx / 700; if (k > lava) { lava = k; lavaPan = clamp((o.x + o.w / 2 - P.x) / 700, -1, 1); } }
    else if (o.t === 'crumble' && o.s === 1) crumble = Math.max(crumble, 1 - Math.abs(o.slab - P.x) / 700);
  }
  const bd = G.boulder && G.boulder.s === 'roll' ? 1 - Math.abs(G.boulder.x - P.x) / 900 : 0;
  if (!demo) Snd.tick(dt, { lava: clamp(lava, 0, 1), lavaPan, crumble: clamp(crumble, 0, 1), boulder: clamp(bd, 0, 1), boulderPan: G.boulder ? clamp((G.boulder.x - P.x) / 700, -1, 1) : 0, ride: !!P.ride, sparks: P.ride ? P.ride.fastK || 0 : 0, rain: G.rainT > 0, danger: Math.max(danger, G.surge === 2 ? 0.5 : 0), speed01: clamp((G.runSpeed - 340) / 130, 0, 1), surge: G.surge === 2, air: P.air, stam: P.stam, dashing: P.dashing, t: G.t, lamp, lampPan });

  /* ---- collapse debris: dust billows, chunks fall from the ceiling and bounce along the floor ---- */
  if (parts.length < PCAP) {
    if (Math.random() < dt * (8 + danger * 22)) {                 // stones shot out of the front
      const h = Math.random() * 0.7;
      puff(W.x + 10 - (SLIDE_PROF[0] - SLIDE_PROF[Math.round(h * 24)]) * SLIDE_W, 6 + h * SLIDE_H, 1, { k: 'rock', s0: 0, s1: 1, vx: rnd(170, 430) * (0.6 + danger), vy: rnd(-60, 200), g: 900, r0: 2, r1: 5.5, life: 1 });
    }
    if (Math.random() < dt * (3 + danger * 9)) dust(W.x + rnd(-30, 110), rnd(10, 150), 1, { dark: Math.random() < 0.4, vx: 40, dx: 140 + danger * 160, vy: 40, r0: 26, r1: 60, grow: 70, life: 2.2, rise: 5, spread: 20, a: 0.9 });
    if (Math.random() < dt * (2 + danger * 5)) {                  // the roof above the front lets go
      const p = { x: W.x + rnd(0, 280), y: CEIL - 12, vx: rnd(-20, 60), vy: 0, life: 1.6, max: 1.6, g: 1500, r: rnd(4, 10), rk: 'rock', ri: (Math.random() * 14) | 0, rot: rnd(0, 6.3), vr: rnd(-6, 6) };
      p.chunk = p.r > 6; parts.push(p);
    }
    if (Math.random() < dt * (4 + danger * 10)) {                 // sparks from rock on steel at the foot of the collapse
      const sx0 = W.x + rnd(0, 140), n = 2 + (Math.random() * 3 | 0);
      for (let k = 0; k < n && parts.length < PCAP; k++) { const l = rnd(0.12, 0.32); parts.push({ x: sx0, y: rnd(2, 16), vx: rnd(160, 520), vy: rnd(60, 280), life: l, max: l, g: 900, r: rnd(1, 1.8), nb: true, spark: true }); }
    }
  }
  // holes shed rubble from their edges, and embers rise from the glow at the bottom
  for (let i = 0; i < obs.length && parts.length < PCAP; i++) {
    const o = obs[i], e = holeEnd(o); if (e === null || o.x - P.x > 700 || e < P.x - 400) continue;
    const a = Math.max(o.x, W.x + 40); if (e - a < 16) continue;   // the part the collapse has already filled is quiet
    if (Math.random() < dt * 1.4) parts.push({ x: Math.random() < 0.5 ? a + 4 : e - 4, y: -2, vx: rnd(-10, 10), vy: 0, life: 1.5, max: 1.5, g: 700, r: rnd(2, 4.5), nb: true, rk: 'rock', ri: (Math.random() * 14) | 0, rot: rnd(0, 6.3), vr: rnd(-4, 4) });
    if (o.lava && Math.random() < dt * 26) { const l = rnd(1.6, 3); parts.push({ x: rnd(a + 8, e - 8), y: -LAVA_D + rnd(0, 10), vx: rnd(-20, 20), vy: rnd(70, 160), life: l, max: l, g: -25, r: rnd(1, 2), nb: true, spark: true, c: Math.random() < 0.5 ? '#ff9a3c' : '#ffd070' }); }
    if (o.hall) { if (Math.random() < dt * (0.6 + (e - a) / 160)) puff(rnd(a + 8, e - 8), -rnd(40, 120), 1, { k: 'glint', c: '#9af4ff', s0: 10, s1: 40, up: true, g: -40, life: 1.6 }); continue; }   // the crystal hall: no fire down there, the glitter of the crystals
    if (Math.random() < dt * (1 + (e - a) / 90)) { const l = rnd(0.9, 1.8); parts.push({ x: rnd(a + 8, e - 8), y: -rnd(30, 90), vx: rnd(-14, 14), vy: rnd(40, 110), life: l, max: l, g: -30, r: rnd(1, 1.7), nb: true, spark: true, c: Math.random() < 0.5 ? '#ff9a3c' : '#ffc46a' }); }
  }
  if (!P.ice) ambientDrips(dt);                    // (the ice hall has no tunnel roof to drip from)
  iceFallStep(dt);                                 // the ice hall's icicles
  generate();
}
// nothing survives inside the collapse: lanterns are torn off their chains and go dark, whatever stands on the floor is smashed and
// buried, cables snap
function sweepCollapse(dt) {
  for (let i = 0; i < lanterns.length; i++) {
    const l = lanterns[i];
    if (!l.torn && W.x + 40 >= l.x) { l.torn = { y: 0, vy: 60, rot: 0, vr: rnd(-4, 4), t: 0 }; if (!demo) Snd.crack(); }
    if (l.torn) { const T = l.torn; T.t += dt; T.vy -= GRAV * 0.8 * dt; T.y += T.vy * dt; T.rot += T.vr * dt; }
  }
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i];
    if (o.gone || o === P.ride || o.x > W.x + 14 || !(o.t === 'rock' || o.t === 'crate' || o.t === 'cart' || o.t === 'stal' || o.t === 'gate') || (o.t === 'crate' && o.dead)) continue;
    if (o.t === 'gate') { gateBury(o); continue; }
    o.gone = true;
    const wood = o.t === 'crate' || o.t === 'cart', cx = o.x + o.w / 2;
    for (let k = 0; k < 6 && parts.length < PCAP; k++) { const l = rnd(0.6, 1.1); parts.push({ x: cx + rnd(-o.w / 2, o.w / 2), y: rnd(10, Math.min(o.h || 40, 60)), vx: rnd(150, 420), vy: rnd(120, 380), life: l, max: l, g: 1300, r: rnd(4, 8), chunk: true, rk: wood && k % 2 ? 'wood' : 'rock', ri: k + 2, rot: rnd(0, 6.3), vr: rnd(-12, 12) }); }
  }
  for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t === 'pile' && !o.gone && W.x > o.x + o.w + 30) o.gone = true; }   // (carried past it, e.g. after a continue)
  for (let i = 0; i < zips.length; i++) if (!zips[i].snap && W.x + 30 >= zips[i].x1) zips[i].snap = true;
  for (let i = 0; i < zips.length; i++) if (zips[i].snap) ropeStep(zips[i], dt);
  for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t === 'crystal' && !o.s && W.x + 24 >= o.cx - o.pad) cryShatter(o); }
}
/* ---- the heaps of timber. The collapse runs up against one he has jumped: for a moment it jams (it creeps, the stones pile up behind
   the timber, the heap shudders, leans and splinters), then it bursts through. The pieces are cut from his picture (pileShards) and
   start where they were in it, so nothing pops ---- */
function pileHold(wv, dt) {
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i]; if (o.t !== 'pile' || o.gone || o.s === 0) continue;
    if (o.s === 1) {
      if (W.x + 22 < o.x || W.x > o.x + o.w) continue;
      o.s = 2; o.hold = PILE_HOLD; o.k = 0; G.stats.holds = (G.stats.holds || 0) + 1; shake = Math.max(shake, 7);
      if (!demo) { Snd.crack(); Snd.sfx('stal_impact', { v: 0.7, rate: 0.8, pan: -0.5 }); }
      puff(o.x + 8, 24, 8, { k: 'wood', s0: 60, s1: 240, up: true, g: 900, r0: 2, r1: 4.5, vx: 60 });
      dust(o.x, 14, 4, { vx: 70, vy: 60, r0: 16, r1: 32, a: 0.6 });
    }
    o.hold -= dt; o.k = clamp(1 - o.hold / PILE_HOLD, 0, 1); wv *= 0.08; shake = Math.max(shake, 4);
    if (Math.random() < dt * 30) puff(o.x + rnd(4, o.w), rnd(10, 50), 1, { k: 'wood', s0: 80, s1: 280, up: true, g: 900, r0: 1.8, r1: 4, vx: 90, life: 0.8 });
    if (Math.random() < dt * 14) puff(o.x - rnd(0, 10), rnd(10, 70), 1, { k: 'rock', s0: 60, s1: 240, up: true, g: 1200, r0: 2, r1: 5, vx: 40 });   // stones knocked up against it
    if (o.hold <= 0) breakPile(o, 'jam');
  }
  return wv;
}
function breakPile(o, how) {                       // it goes to pieces: 'jam' the collapse bursts through, 'bump' he ran into it, 'dash', 'hit' (pickaxe, cart, boulder)
  if (o.gone) return; o.gone = true;
  const jam = how === 'jam', k = PILE_W / PILE_PIC[0], x0 = o.x + o.w / 2 - PILE_W / 2;
  if (!G.sim) for (let i = 0; i < PILE_CUT.length; i++) {
    const c = PILE_CUT[i].c, u = c[0] / PILE_PIC[0], up = 1 - c[1] / PILE_PIC[1], l = rnd(1, 1.6);
    parts.push({ x: x0 + c[0] * k, y: (PILE_PIC[1] - c[1]) * k - 3, vx: jam ? rnd(240, 560) + 180 * u : how === 'bump' ? rnd(60, 240) + 160 * u : rnd(180, 420) + 120 * u, vy: (jam ? rnd(120, 360) : rnd(60, 260)) + 160 * up, life: l, max: l, g: 1250, chunk: true, sh: i, shk: k, top: jam, rot: 0, vr: rnd(-7, 7) });
  }
  const cx = o.x + o.w / 2;
  puff(cx, 30, jam ? 18 : 12, { k: 'wood', s0: 90, s1: 380, up: true, g: 900, r0: 2.2, r1: 5.5, vx: jam ? 120 : 60 });
  dust(cx, 18, jam ? 8 : 5, { vx: 130, vy: 70, r0: 18, r1: 40, spread: 30 });
  if (jam) puff(o.x, 30, 8, { k: 'rock', s0: 100, s1: 340, up: true, g: 1100, r0: 2.5, r1: 6, vx: 140 });
  shake = Math.max(shake, jam ? 9 : 6);
  if (!demo) { Snd.smash('pile'); if (jam) Snd.sfx('floor_collapse', { v: 0.5, rate: 1.25, pan: -0.4 }); }
  if (!jam) addDebris(cx, 'crate', 50);
}
// the pieces it breaks into: outlines along the planks of his picture (Wood Obstacle.png, 388 x 287), each with its middle
const PILE_PIC = [388, 287], PILE_CUT = [
  [[56, 0], [84, 4], [192, 88], [184, 130], [100, 92], [52, 40]], [[140, 78], [150, 62], [222, 0], [250, 26], [204, 92], [160, 88]],
  [[190, 150], [280, 48], [300, 74], [226, 146]], [[40, 130], [80, 70], [140, 84], [180, 128], [172, 152], [90, 118]],
  [[20, 92], [84, 100], [172, 148], [200, 168], [170, 205], [110, 170], [20, 130]], [[172, 150], [240, 176], [326, 226], [312, 272], [280, 266], [170, 205]],
  [[26, 222], [110, 172], [170, 203], [120, 240], [54, 276]], [[196, 150], [226, 146], [318, 82], [348, 112], [240, 176]],
  [[240, 176], [300, 140], [388, 206], [364, 244], [326, 228]], [[0, 166], [60, 150], [110, 172], [40, 214], [8, 224]],
  [[98, 262], [170, 206], [236, 232], [190, 262], [118, 287]], [[300, 140], [346, 136], [372, 170], [366, 190], [310, 170]], [[184, 84], [206, 90], [240, 84], [226, 146], [240, 176], [200, 168], [172, 150], [184, 130]]
].map((p) => ({ p, c: [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length] }));
function pileShards() {
  if (BAKED.pile) return BAKED.pile;
  const img = im('woodpile'); if (!img) return null;
  const R = img.naturalWidth / PILE_PIC[0];
  return (BAKED.pile = PILE_CUT.map(({ p, c }) => {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, k = document.createElement('canvas');
    k.width = Math.ceil(w * R); k.height = Math.ceil(h * R); const g = k.getContext('2d'); g.setTransform(R, 0, 0, R, -x0 * R, -y0 * R);
    g.beginPath(); p.forEach((q, i) => { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.closePath(); g.clip(); g.drawImage(img, 0, 0, PILE_PIC[0], PILE_PIC[1]);
    return { k, dx: x0 - c[0], dy: y0 - c[1], w, h };
  }));
}
function drawPile(o) {                             // his picture; while the collapse is jammed on it, it shudders and leans over forward
  const img = im('woodpile'); if (!img) return;
  const h = PILE_W * img.naturalHeight / img.naturalWidth, x = sx(o.x) + o.w / 2, y = GY + 5, q = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'high';
  if (o.s !== 2) ctx.drawImage(img, x - PILE_W / 2, y - h, PILE_W, h);
  else { const u = o.k; ctx.save(); ctx.translate(x + PILE_W * 0.4 + Math.sin(G.t * 95) * (1 + 1.6 * u), y); ctx.transform(1, 0, -0.05 - 0.2 * u, 1, 0, 0); ctx.scale(1 - 0.07 * u, 1 + 0.02 * Math.sin(G.t * 70)); ctx.drawImage(img, -PILE_W * 0.9 + 3 * u, -h, PILE_W, h); ctx.restore(); }
  ctx.imageSmoothingQuality = q;
}
function drawShard(p) { const S = pileShards(), q = S && S[p.sh]; if (!q) return; ctx.save(); ctx.globalAlpha = clamp(p.life / p.max * 5, 0, 1); ctx.translate(sx(p.x), sy(p.y)); ctx.rotate(p.rot); ctx.scale(p.shk, p.shk); ctx.drawImage(q.k, q.dx, q.dy, q.w, q.h); ctx.restore(); }
function drawPileTop() {
  for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t === 'pile' && o.s === 2 && !o.gone) drawPile(o); }
  for (let i = 0; i < parts.length; i++) { const p = parts[i]; if (!p.top) continue; if (p.x < W.x - 30) p.life = Math.min(p.life, p.max * 0.2); drawShard(p); }   // (one the collapse has rolled over goes under)
}
let pileLim = Infinity;                            // how far the stones at the toe may roll: up to a heap he has jumped (they pile up behind it)
function pileBar(dt) {
  let b = null; for (let i = 0; i < obs.length && !b; i++) { const o = obs[i]; if (o.t === 'pile' && !o.gone && o.s > 0 && o.x > W.x - 20 && o.x < W.x + 300) b = o; }
  if (b) pileLim = b.x + 8; else if (pileLim < W.x + 300) pileLim += 700 * dt; else pileLim = Infinity;   // it has burst: the stones roll on
}
let dripAcc = 0;
function ambientDrips(dt) {   // ceiling drips falling into puddles
  dripAcc += dt;
  if (dripAcc > 0.5 && parts.length < PCAP) {
    dripAcc = 0;
    if (Math.random() < 0.5) parts.push({ x: P.x + rnd(-100, 500), y: CEIL - 14, vx: 0, vy: 0, life: 0.9, max: 0.9, g: 1400, c: '#9fc4dc', r: 1.6, nb: false });
  }
}
function nearMiss(o) {
  G.stats.near++;
  const b = Math.max(2, Math.round(4 * G.heat)); G.bagV += b;
  if (!demo) Snd.near();
  puff(P.x, P.y, 6, { k: 'spark', s0: 60, s1: 220, up: true, g: 400, life: 0.3 });   // boots scraping the edge
}

/* ---- death ---- */
function die(cause) {
  if (st !== 'play' && !demo) return;
  if (demo) { G.cause = cause; newGame(true); return; }
  st = 'dying'; G.deadT = 0; G.cause = cause || 'wall'; lbLook(); timeScale = cause === 'lava' ? 1 : cause === 'fall' ? 0.7 : 0.4; shake = cause === 'air' ? 4 : cause === 'fall' || cause === 'lava' ? 8 : 20; flashRed = cause === 'air' ? 0 : 0.7;
  Snd.zipOn(false); Snd.cart(0);
  if (cause === 'air') {                           // out of air: no slow motion; he chokes for a while, then goes down, and the collapse rolls over him
    timeScale = 1; shake = 0;
    G.choke = { v: P.ride || P.swim || P.dive || P.zip || P.ledge || P.fling || P.flop ? 0 : Math.max(0, speedNow()), bury: chokeOnFloor(), buried: -1, c1: false, c2: false };
    if (!Snd.voice('v_death_choke', { force: true })) Snd.cough();
    if (P.swim) { const sg = Math.random() < 0.5 ? -1 : 1; G.drown = { w: sg * rnd(0.7, 1.1), w1: sg * rnd(0.18, 0.32), vx: Math.max(40, P.gsp * 0.5) }; P.swim.gey = 0; }   // drowned: see drownStep
  }
  else if (cause === 'lava') { if (Snd.leapStop) Snd.leapStop(0.05); Snd.hit(); Snd.voice('v_death_lava', { force: true }); P.vy = Math.min(P.vy, -80); P.ledge = null; G.lavaIn = false; G.lavaFx = { hit: -1, slow: false, smokeT: 0 }; }   // short of the far side: down into the lava (lavaDeath)
  else if (cause === 'fall') { Snd.hit(); Snd.voice('v_fall', { force: true }); P.vy = Math.min(P.vy, -60); P.ledge = null; puff(P.x, 4, 8, { k: 'rock', s0: 40, s1: 200, up: true, g: 1300, r0: 2, r1: 5, nb: true }); }   // over the edge: he drops into the dark
  else if (cause === 'icicle') { Snd.hit(); Snd.voice('v_death_buried', { force: true }); }   // an icicle of the ice hall went through him (its ice burst: iciKill)
  else { Snd.crash(); Snd.voice('v_death_buried', { force: true }); puff(P.x, 30, 20, { k: 'rock', s0: 80, s1: 420, up: true, g: 800, r0: 3, r1: 8, life: 1.4 }); dust(P.x, 20, 10, { vx: 200, vy: 80, r0: 30, r1: 60, dark: true, life: 2.2, a: 1 }); }
  G.lostBag = G.bagV; P.zip = null; P.ride = null; P.mom = 0; P.leap = null; P.roll = 0; Snd.setSlow(G.drown ? 0.6 : 0);
}
/* ---- drowned (the user 2026-12-11: the world used to stop dead, which looked silly; the body must float up slowly, turning
   freely, out to the surface). The water goes on living, the last air leaves his mouth, he rises limp, tumbling slowly, and lies on the
   surface rocking on the waves ---- */
function drownStep(dt) {
  const D = G.drown, S = P.swim, z = S.z, t = G.deadT;
  for (let i = 0; i < obs.length; i++) if (obs[i].t === 'water') { const q = obs[i]; waveStep(q, dt); if (q.gey) geyStep(q, dt); if (q.vents) ventStep(q, dt); if (q.bub.length || q.mist.length || q.pops.length) updateBubbles(q, dt); if (q.drops.length || q.spl.length) updateSplash(q, dt); }
  D.vx *= Math.exp(-dt * 1.2); P.x += D.vx * dt;
  const surf = z.ws - 20 + waveAt(z, P.x), lid = Math.min(rockLid(z, P.x), waterTopFree(z, P.x));
  S.vy += (clamp(70 + 45 * t, 0, 150) - S.vy) * Math.min(1, dt * 3); P.y += S.vy * dt;   // limp, he comes up slowly, a little faster as he goes
  const top = Math.min(surf, lid - 6); if (P.y > top) { P.y += (top - P.y) * Math.min(1, dt * 4); S.vy = Math.min(S.vy, 0); }
  D.w += (D.w1 - D.w) * Math.min(1, dt * 0.5); S.ang += D.w * dt;   // turning over freely, slower and slower
  S.atSurf = false; S.ph = 0;
  if (t < 1.6 && Math.random() < dt * (t < 0.4 ? 30 : 9)) bubAdd(z, P.x + rnd(-6, 6), P.y + 28, Math.random() < 0.3 ? rnd(4, 6) : rnd(1.5, 3.5), rnd(-15, 15), rnd(60, 120));   // the last of his air
  if (t > 5.2) showOver();
}
function drownPose(A, tt) {                     // limp in the water: arms and legs adrift, head hanging
  const Lr = LEG_LEN, f = Math.sin(tt * 1.3), g = Math.sin(tt * 1.05 + 1.2);
  A.gy = RIG.hipN[1] + Lr * 0.96; A.key = 'drown'; A.blend = 0.04; A.pick = 'none';
  [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + (0.08 + 0.06 * f) * Lr, RIG.hipN[1] + 0.9 * Lr);
  [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] + (-0.12 + 0.06 * g) * Lr, RIG.hipF[1] + 0.86 * Lr - FAR_UP);
  A.sN = 2.3 + 0.25 * f; A.eN = 0.7 + 0.2 * g; A.sF = 2.6 + 0.2 * g; A.eF = 0.55 + 0.15 * f; A.lean = 0.12; A.head = 0.55 + 0.1 * g;
  return A;
}
function updateDying(dt) {
  G.deadT += dt;
  if (G.cause === 'fall') { P.vy -= GRAV * 0.75 * dt; P.y += P.vy * dt; P.x += 70 * dt; if (G.deadT > 0.5) W.x += 300 * dt; }
  if (G.cause === 'lava') { lavaDeath(dt); return; }
  if (G.cause === 'icicle' && P.pin) {           // the tip drives him down: his head stays under it until he lies on the ice
    const p = P.pin, [, tipY] = iciWorld(p.c), u = 1 - clamp((tipY - P.y) / 94, 0, 1);
    p.u = Math.max(p.u || 0, u); p.ang = p.fx * Math.acos(1 - p.u) ; P.x = lerp(p.x0, p.x1, p.u);
  }
  if (G.cause === 'wall') { W.x += 380 * dt; shake = Math.max(shake, 10 * (1 - G.deadT / 1.6)); }
  if (G.drown) { drownStep(dt); return; }
  if (G.cause === 'air') { updateChoke(dt); return; }
  if (G.deadT > 0.7) timeScale = lerp(timeScale, 1, 0.05);
  if (G.deadT > 1.7) showOver();
}
/* ---- into the lava (the user, 2026-12-09: "make the fall epic, beautiful, realistic, and him burning"): the last moment before the
   lava time nearly stops and the world goes deaf; then a heavy plunge: a crown of molten lava thrown up around him, glowing drops
   flying in slow arcs and falling back in, sparks, a flash, rings running out over the surface. He sinks slowly, burning: blackening
   above the lava, flames licking up him, thick smoke; one hand last. Then only the boiling spot and the smoke ---- */
const LAVA_SINK = 2.6, LAVA_WAIST = 48, LAVA_FRONT = 45;                             // (game seconds) from the plunge until he is gone under
function lavaDeath(dt) {
  const L = G.lavaFx || (G.lavaFx = { hit: -1, slow: false, smokeT: 0 }), surf = -LAVA_D - LAVA_FRONT;   // (he goes in in front, on the line of the rails he ran on, not at the back wall: the user)
  if (G.deadT > 0.6) W.x += (L.hit < LAVA_SINK + 0.4 ? 60 : 300) * dt;   // the collapse holds back a little: the burning is seen
  if (L.hit < 0) {
    timeScale = 1;   // (no slow motion on the way down: the user, 2026-12-10)
    if (!L.e) {                                    // falling
      P.vy -= GRAV * 0.75 * dt; P.y += P.vy * dt; P.x += 90 * dt;
      if (P.y < surf + 4) { L.e = true; L.vx = 90; G.lavaIn = true; L.pit = obs.find((o) => o.lava && P.x > o.x - 40 && P.x < o.x + o.w + 40) || null; }
    } else {                                       // feet in: the lava is heavy, it brakes him hard; the splash only comes up once he is in to the waist (the user)
      const b = Math.exp(-9 * dt); P.vy = -Math.max(90, -P.vy * b); L.vx *= b; P.y += P.vy * dt; P.x += L.vx * dt;
      if (L.s === undefined && P.y - Math.max(90 / LSPL.fps, -P.vy * (1 - Math.exp(-9 / LSPL.fps)) / 9) <= surf - LAVA_WAIST) { L.s = 0; L.x = P.x; }   // the splash starts one frame before the waist (the user)
      if (L.s !== undefined) L.s += dt;
      if (P.y <= surf - LAVA_WAIST) lavaPlunge(L);
    }
    return;
  }
  L.hit += dt; L.s = (L.s || 0) + dt;
  // in to the waist: the splash comes up and time slows with it, then comes back (the user, 2026-12-10: slow only from the waist)
  timeScale = L.hit < 0.3 ? 0.3 : Math.min(1, 0.3 + (L.hit - 0.3) * 1.3); Snd.setSlow((1 - timeScale) / 0.7);
  // sinking on from the waist: slowly down, tipping back
  P.y = surf - LAVA_WAIST - 10 * (1 - Math.exp(-L.hit * 6)) - 15 * Math.pow(L.hit, 1.3);
  const top = P.y + 100, vis = top - surf, burning = L.hit < LAVA_SINK;   // how much of him is still above the lava
  if (burning && vis > 0) {                        // flames all up him (fewer as he goes under), embers, smoke
    const n = dt * 70 * clamp(vis / 120, 0.3, 1);
    for (let k = 0; k < n && parts.length < PCAP; k++) { const l = rnd(0.35, 0.8), y = surf + rnd(0, Math.min(vis, 100)); parts.push({ x: P.x - 14 + rnd(-16, 16), y, vx: rnd(-25, 25), vy: rnd(40, 120), life: l, max: l, g: -160, r: rnd(8, 17) * (1 - (y - surf) / 200), nb: true, fire: true }); }
    if (Math.random() < dt * 30) puff(P.x - 14 + rnd(-15, 15), surf + rnd(10, Math.min(vis, 120)), 1, { k: 'spark', c: Math.random() < 0.5 ? '#ffb040' : '#fff0a0', s0: 40, s1: 160, up: true, g: -60, life: 1.6 });
  }
  L.smokeT -= dt;
  if (L.smokeT <= 0 && L.hit < 3) { L.smokeT = burning ? 0.06 : 0.14; if (parts.length < PCAP) { const l = rnd(2.2, 3.2); parts.push({ x: L.x - 14 + rnd(-12, 12), y: surf + (burning ? Math.max(15, Math.min(vis * 0.8, 80)) : 6), vx: rnd(-25, 15), vy: rnd(50, 90), life: l, max: l, g: -40, r: rnd(14, 24), grow: 80, a: burning ? 0.8 : 0.5, nb: true, smk: true }); } }
  if (!burning && Math.random() < dt * 5) lavaDrops(L.x + rnd(-25, 25), 2, 0.35, LAVA_FRONT);   // the spot where he went down: still boiling
  if (L.hit > LAVA_SINK + 1.1) showOver();
}
function lavaDrops(x, n, k, dy) {                      // molten drops thrown up out of the lava (drawn over the darkness: they glow, and cool as they fly)
  for (let i = 0; i < n && parts.length < PCAP; i++) {
    const a = rnd(-1, 1), sp = rnd(220, 760) * k, l = 3;
    parts.push({ x: x + rnd(-14, 14), y: -LAVA_D - (dy || 0) + 6, vx: a * sp * 0.45 + rnd(-30, 30), vy: sp * (1 - Math.abs(a) * 0.35), life: l, max: l, g: 1250, r: rnd(2, 5.5) * (0.6 + 0.4 * k), nb: true, mol: true, born: G.t });
  }
}
function lavaPlunge(L) {
  L.hit = 0; if (L.s === undefined) { L.s = 0; L.x = P.x; } P.vy = 0;
  shake = 18; flashWhite = Math.max(flashWhite, 0.35); flashRed = Math.max(flashRed, 0.5);
  if (!demo) { Snd.sfx('lava_splash', { rate: 0.6, v: 1 }) || Snd.crash(); Snd.sfx('lava_splash', { rate: 0.9, v: 0.7 }); if (Snd.burn) Snd.burn(); }
  // (the splash itself is his painted one: drawLavaPlunge; the code drops and the spray of sparks went, the user 2026-12-10)
  puff(P.x, -LAVA_D - LAVA_FRONT + 10, 18, { k: 'spark', c: '#fff0a0', s0: 80, s1: 360, up: true, g: 400, life: 1.6 });
  dust(P.x, -LAVA_D - LAVA_FRONT + 14, 8, { dark: true, vx: 170, vy: 90, r0: 24, r1: 44, rise: 50, life: 2.8, a: 0.7, grow: 80, spread: 34 });
}
// burning in the lava, drawn over the light: the smoke, him (dark against the glow), the lava thrown up round him, the flames on him
function drawLavaBurn() {
  const L = G.lavaFx; if (G.cause !== 'lava' || !L || (L.hit < 0 && !L.e) || (st !== 'dying' && st !== 'over')) return;
  for (let i = 0; i < parts.length; i++) {         // smoke: thick and dark at first, swelling and thinning as it rises
    const p = parts[i]; if (!p.smk) continue;
    const a = clamp(p.life / p.max, 0, 1), r = p.r + (1 - a) * p.grow; ctx.globalAlpha = Math.min(1, (1 - a) * 6) * a * p.a; ctx.drawImage(SPR.dark, sx(p.x) - r, sy(p.y) - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
  drawPlayer(true); drawLavaPlunge();
  ctx.globalCompositeOperation = 'lighter';
  // the light of it in front of the splash, not behind it (the user, 2026-12-10): the plunge's flash, then he burns like a torch; the heat on him
  const surfY = GY + LAVA_D + LAVA_FRONT;
  if (L.hit >= 0 && L.hit < 4) {
    const k = Math.exp(-L.hit * 3) * 1.1 + (L.hit < LAVA_SINK ? 0.3 : 0.3 * Math.max(0, 1 - (L.hit - LAVA_SINK) / 1.5)) * (0.85 + 0.15 * Math.sin(G.t * 23)), r = 260 + 200 * Math.exp(-L.hit * 2);
    ctx.globalAlpha = Math.min(0.65, k); ctx.drawImage(SPR.fire, sx(L.x) - r, surfY - r * 0.9, r * 2, r * 2);   // (at most 0.65: at full strength it washed his splash out to one yellow blot)
  }
  if (L.hit < LAVA_SINK) { ctx.globalAlpha = 0.55 * clamp(1 - Math.max(0, L.hit) / LAVA_SINK, 0.3, 1); ctx.drawImage(SPR.fire, sx(P.x) - 70, surfY - 110, 140, 150); }
  for (let i = 0; i < parts.length; i++) {         // a tongue of flame: swells, rises, goes from yellow to a dull red and out
    const p = parts[i]; if (!p.fire) continue;
    const a = clamp(p.life / p.max, 0, 1), x = sx(p.x), y = sy(p.y), r = p.r * (0.6 + (1 - a) * 0.9);
    ctx.globalAlpha = a * 0.7; ctx.drawImage(SPR.fire, x - r, y - r * 1.5, r * 2, r * 2.6);
    if (a > 0.45) { ctx.globalAlpha = (a - 0.45) * 1.1; ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.3, r * 0.2, r * 0.5, 0, 0, 6.3); ctx.fill(); }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
// the plunge on the lava itself, in front of him: the user's painted splash (Art/lava splash, 8 frames -> img/lava_splash.png, one strip,
// the frames aligned on the bottom of the pool: cell 410 x 595, the pool's bottom at 466), played once at the spot he went in
const LSPL = { n: 8, cw: 410, ch: 595, base: 466, fps: 11, w: 130, dy: 8 };   // (w: the pool about his body's width and a half, the user: it was far too big for him)   // w: the drawn cell width in the world; dy: the pool's bottom under the surface
function drawLavaPlunge() {
  const L = G.lavaFx, img = im('lava_splash'); if (G.cause !== 'lava' || !L || L.s === undefined || !img) return;
  const f = Math.floor(L.s * LSPL.fps); if (f >= LSPL.n) return;
  const k = LSPL.w / LSPL.cw, x = sx(L.x), y = sy(-LAVA_D - LAVA_FRONT) + LSPL.dy;
  ctx.save(); if (L.pit) { ctx.beginPath(); ctx.rect(sx(Math.max(L.pit.x, W.x)), 0, sx(L.pit.x + L.pit.w) - sx(Math.max(L.pit.x, W.x)), VH * 2); ctx.clip(); }   // (only on the lava, not over the cliffs)
  ctx.drawImage(img, f * LSPL.cw, 0, LSPL.cw, LSPL.ch, x - LSPL.w / 2, y - LSPL.base * k, LSPL.w, LSPL.ch * k);
  ctx.restore();
}
/* ---- out of air (the user): he chokes for a while (staggers on a few steps and stops, bent over, hands at his throat, coughing, a knee
   gives and he catches himself), then drops to his knees and falls on his face. The collapse does not stop for him (nothing hangs still
   with its stones churning in place): it keeps coming and rolls right over him once he is down; his lamp goes out under it. Where he
   is not on the floor (swimming, riding, hanging, over a hole) there is nothing to roll over him: he just goes down ---- */
const CHOKE_T = 1.9, CHOKE_DOWN = 0.87, CHOKE_BURY = 0.55, CHOKE_OVER = 1.4;   // the struggle; down on his face; the collapse arrives after that; game over after the burial
function chokeOnFloor() {
  if (P.ride || P.swim || P.dive || P.zip || P.ledge || P.fling || P.flop || inPit(P.x) || inPit(P.x + 60)) return false;
  for (let i = 0; i < obs.length; i++) { const z = obs[i]; if ((z.t === 'trestle' || z.t === 'water') && P.x > z.x - 200 && P.x < z.x1 + 200) return false; }
  return true;
}
function updateChoke(dt) {
  const C = G.choke, t = G.deadT;
  const k = Math.max(0, 1 - t / 0.9);             // a few staggering steps, slowing to a stop
  P.x += C.v * k * k * dt; P.ph += Math.PI * 2 * 2 * k * dt;
  if (P.y > 0 && C.bury) { P.vy -= GRAV * dt; P.y = Math.max(0, P.y + P.vy * dt); if (P.y === 0) P.vy = 0; }
  if (!C.c1 && t > 0.55) { C.c1 = true; if (!Snd.voice('v_cough', { force: true })) Snd.cough(); }   // coughing as he fights for breath
  if (!C.c2 && t > 1.4) { C.c2 = true; if (!Snd.voice('v_cough', { force: true, rate: 0.92 })) Snd.cough(); }
  if (!C.bury) { if (t > CHOKE_T + 1.6) showOver(); return; }
  // the collapse comes on (faster if it is far behind) and is over him a little after he is down
  const wv = G.runSpeed * WALL_RATIO, arrive = CHOKE_T + CHOKE_DOWN + CHOKE_BURY, target = P.x + 110;
  W.x += clamp((target - W.x) / Math.max(0.2, arrive - t), wv * 0.85, 1800) * dt;
  if (C.buried < 0 && W.x + 10 >= P.x + 40) {     // over him: rubble crashing down, dust, his lamp goes out
    C.buried = t; shake = Math.max(shake, 12); flashRed = 0.35;
    Snd.crash(); Snd.sfx('floor_collapse', { v: 0.8 });
    puff(P.x + 30, 30, 18, { k: 'rock', s0: 80, s1: 380, up: true, g: 900, r0: 3, r1: 8, life: 1.3 });
    dust(P.x + 30, 20, 9, { vx: 180, vy: 70, r0: 30, r1: 60, dark: true, life: 2.2, a: 1 });
  }
  if (C.buried >= 0) shake = Math.max(shake, 8 * (1 - (t - C.buried) / 1.2));
  if (C.buried >= 0 && t - C.buried > CHOKE_OVER) showOver();
}

/* ---- autopilot (menu demo + automated tests) ---- */
function botIce() {                               // the bot (menu demo, tests) up the ice hall's stairs: 1 = a jump to the next icicle, 2 = from the top one to the track's end
  const z = P.ice, q = z.stairs; if (!q || q.n < 3 || !P.grounded || P.dir < 0 || !z.ici) return 0;
  const caps = z.ici.filter((c) => c.stair && c.st === 'stuck').map(iciCap).sort((a, b) => a[0] - b[0]);
  if (caps.length < 3) return 0;
  // (a jump: JUMP_V up, GRAV down, at his run speed: off the ice it comes down onto the first top about 160 px on; from one top it reaches the next)
  const J = P.onIci ? [0, 240] : (G.bots.iceJ || [145, 180]), next = caps.find((c) => c[0] - c[1] > P.x + 4);
  if (next) { const dx = next[0] - P.x; return dx >= J[0] && dx <= J[1] ? 1 : 0; }
  const top = caps[caps.length - 1]; return P.x >= top[0] + top[1] * (G.bots.iceT || 0.3) ? 2 : 0;
}
function botControl(dt) {
  const b = G.bots;
  if (!inp.down) inp.jumpOnly = false;
  let want = false, jump = false, long = false;
  const front = P.x + 13, v = Math.max(120, speedNow());
  if (P.zip || P.ledge || P.fling || P.dive || P.flop || P.headIn) { inp.down = false; inp.sDown = false; return; }
  if (P.swim) {
    const z = P.swim.z, ax = P.x + 90; let lane = z.ws - 20;
    for (const l of z.logs) if (ax > l.x - 120 && ax < l.x + l.w + 60) lane = Math.min(lane, z.ws - 105);
    for (const c of z.ceil) if (ax > c.a - 200 && ax < c.b + 40) lane = Math.min(lane, c.y - 62);
    for (const c of z.cur) if (ax > c[0] - 60 && ax < c[1]) lane = Math.min(lane, z.ws - 185);
    const ru = roofUnder(z, ax); if (ru < z.ws) lane = Math.min(lane, ru - 50);   // the sunken mine: under its roof, up in its pockets
    if (z.tun && P.x > z.tun.a - 700 && P.x < z.tun.a - 140 && P.air < 99) lane = z.ws;   // a full breath before the long tunnel
    const sh = z.shelf; if (0 && sh && ax > sh.a - 330 && ax < sh.b + 40) lane = Math.min(lane, (G.botRoute || (G.botRoute = P.air > 60 ? 'low' : 'up')) === 'low' ? z.deep.y + 75 : z.ry - 45);
    if (z.roof && roofUnder(z, P.x + 30) === Infinity && roofUnder(z, P.x - 30) === Infinity && P.air < 96 && z.roof.length && P.x > z.roof[0].a) lane = z.ws;   // in a pocket of air: up for a breath first
    inp.pc = true; inp.jumpOnly = false; inp.down = P.y < lane - 10; inp.sDown = P.y > lane + 10; inp.btnDash = !P.swim.atSurf && P.stam > 25;
    return;
  }
  if (inp.pc && !P.ride) { inp.pc = false; inp.sDown = false; inp.btnDash = false; }
  const look = Math.max(460, v * 1.05);
  let thr = null, best = 1e9;
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i];
    if (o.t === 'pit' ? o.x + o.w < P.x : o.x + o.w < P.x - 12) continue;
    if (o.gone || o.t === 'crumble' || o.t === 'ramp' || o.t === 'trestle' || o.t === 'water' || o.t === 'crystal' || o.t === 'hall' || (o.t === 'crate' && o.dead) || (o.t === 'pit' && o.big) || (o.t === 'gate' && o.open) || o === P.ride || (o.ride && (o.grp.go || o.fall))) continue;
    if (o.x - P.x > look) continue;
    if (o.x < best) { best = o.x; thr = o; }
  }
  let zt = null;
  for (let i = 0; i < zips.length; i++) { const z = zips[i]; if (z.x2 > P.x + 40 && z.x1 - P.x < 520) { zt = z; break; } }
  if (zt && zt.x1 - P.x <= thr_x(thr)) thr = null;
  // a gold-bearing rock ahead and a pickaxe to spare: break it
  if (thr && thr.ore && P.picks >= 2 && P.throwCd <= 0 && !P.dashing && thr.x - P.x < 520 && thr.x - P.x > 200) inp.throwReq = true;
  // the boulder from behind: jump just before it reaches you
  const bo = G.boulder;
  if (bo && bo.s === 'roll' && bo.x < P.x && (P.grounded || P.ride)) { const tt = (P.x - bo.x - bo.r - 8) / Math.max(60, bo.v - v); if (tt < 0.1) { jump = true; long = true; thr = null; } }
  const cra = !P.grounded && !P.ride && P.vy <= 0 ? cryAhead() : null;   // the crystal hall: tap as it comes down onto a crystal (b.cryMiss: the share it gets wrong, for tests)
  if (cra && !(P.cryTap && P.cryTap.o === cra.o) && cra.t < 0.12) { if (cra.o.botOk === undefined) cra.o.botOk = Math.random() >= (b.cryMiss || 0); if (cra.o.botOk) jump = true; }
  if (P.leap) {                                   // the big jump: tap for the roll just before touching down
    if (P.leap.phase === 'down' && !P.leap.tried && leapLandIn() < 0.15) jump = true;
  } else if (P.onRamp && !P.onRamp.land && P.grounded) {   // up the hill at full speed, jump right at the lip
    if (P.stam > 12) want = true;
    if (P.onRamp.x + P.onRamp.w - P.x < 20) jump = true;
  } else if (P.ride && P.ride.coaster) {
    // the trestle: push all the way, jump at the edge of every gap, hit the lever, smash the crate; on the deck jump its holes and the crate
    const o = P.ride, z = o.coaster, u = z.up, fr = o.x + o.w, vv = Math.max(200, o.rv);
    if (!b.noPump) want = true;
    if (o.lvl === 'U' || (o.lvl === 'A' && o.offT < 0.08 && !o.jumped)) {
      const c = trNextCut(z, o.x + o.w * 0.5);
      if (!b.noTrJump && c !== null && c - fr <= vv * 0.04 + 6 && c - fr > -o.w * 0.6) jump = true;
      const f = u.fork;
      if (f && !f.flip && !b.noLever && P.picks > 0 && P.throwCd <= 0 && f.lx - P.x < vv * 0.95 && f.lx - P.x > 70) inp.throwReq = true;
      for (const j of z.junk) if (!j.dead && P.picks > 1 && P.throwCd <= 0 && j.x - P.x < vv * 0.85 && j.x - P.x > 70) inp.throwReq = true;
    } else if (o.lvl === 'G' && thr && (thr.t === 'pit' || solid(thr)) && thr.x - fr <= vv * 0.05 + 8 && thr.x + thr.w > o.x) jump = true;
  } else if (P.ride) {
    // riding: smash what comes down on the track, jump out before the end (or before a crash when there is no pickaxe)
    if (thr && thr.t === 'pit') { if (thr.x - P.x <= v * 0.1 + 40) { jump = true; long = true; } }
    else if (thr && thr.t === 'stal' && thr.s >= 1) {
      if (P.picks > 0) { if (P.throwCd <= 0 && thr.x - P.x < v * 1.1) inp.throwReq = true; }
      else if (thr.s === 2 && thr.x - P.x <= v * 0.14 + 50) { jump = true; long = true; }
    }
    else if (thr && thr.t === 'gate') {             // a gate: break its lock with the pickaxe, or push the cart up to speed
      if (P.picks > 0 && !b.noLock) { if (P.throwCd <= 0 && thr.x - P.x < v * 0.9) inp.throwReq = true; }
      else if (thr.iron && !b.noPump && thr.x - P.x < v * 2.4) want = true;
    }
    if (b.pumpAll) want = true;                     // test: always push (rides at the old full speed)
  } else if (P.grounded) {
    if (zt && zt.x1 - P.x <= v * 0.24 && zt.x1 - P.x > -50) { jump = true; long = true; }
    else if (thr) {
      if (thr.t === 'pit') { const lead = v * 0.06 + 14; if (thr.x - P.x <= lead && P.x < thr.x + thr.w - 20) jump = true; }
      else if (thr.ride) { if (thr.x + thr.w * 0.5 - P.x <= v * 0.56) { jump = true; long = true; } }   // jump so that you come down into the cart
      else if (thr.t === 'stal' && thr.s >= 1 && P.picks > 0 && P.throwCd <= 0 && thr.x - P.x < 620) inp.throwReq = true;
      else if (thr.t === 'crate' && P.stam > 22) want = true;
      else if (thr.t === 'gate') { if (P.stam > 15) want = true; }
      else { const vv = thr.mv && thr.grp.go ? v + 200 : v; const dS = thr.x - front; if (dS <= vv * 0.16 && dS > -14) jump = true; }
    }
  }
  if (P.ice) { const r = botIce(); if (r) { jump = true; long = r === 2; } }   // the ice hall's way out: up the stairs
  // the floor breaking up behind your heels: run for it
  for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t === 'crumble' && o.s === 1 && P.x < o.x + o.w + 30 && P.x - o.slab < 110 && P.stam > 3) want = true; }
  if (b.jumpHold > 0) { b.jumpHold -= dt; want = true; }
  if (jump && b.jumpHold <= 0 && inp.down && !b.rel) { b.rel = true; inp.down = false; return; }   // holding a dash: let go first, tap next frame
  b.rel = false;
  if (jump && b.jumpHold <= 0 && !inp.down) { inp.pressed = true; b.jumpHold = long ? 0.5 : 0.2; inp.down = true; inp.downT = 0; inp.jumpOnly = !!P.ride; want = true; }
  if (b.jumpHold <= 0 && inp.jumpOnly) inp.jumpOnly = false;   // the jump is over: holding on now means pushing (in a cart) or a dash
  const gap = P.x - W.x;
  if ((G.surge === 2 || gap < 190) && P.stam > 3 && b.skillDash !== false) want = true;
  if (want) { if (!inp.down) { inp.down = true; inp.downT = 0; } } else inp.down = false;
}
function thr_x(o) { return o ? o.x - P.x : 1e9; }
function inPuddle(x) { if (im('ground1')) return false; const i = Math.floor(x / 260), h = hash(i * 2.1); if (h < 0.72) return false; const cx = i * 260 + h * 120, w = 60 + h * 40; return Math.abs(x - cx) < w / 2 && !nearHole(cx, w / 2); }

/* ====================================================== rendering */
const sx = (wx) => wx - camX;
const sy = (h) => GY - h;
sy.inv = (y) => GY - y;                            // the world height at screen y

function drawRidge(par, baseY, amp, col, f1, f2) {
  ctx.fillStyle = col; ctx.beginPath();
  const x0 = -20, x1 = VW + 20;
  ctx.moveTo(x0, -10);
  for (let x = x0; x <= x1; x += 24) {
    const wx = x + camX * par;
    ctx.lineTo(x, baseY + amp * (Math.sin(wx * f1) + 0.6 * Math.sin(wx * f2 + 1.3)));
  }
  ctx.lineTo(x1, -10); ctx.closePath(); ctx.fill();
}
function backTall() { const b = im('back'); return !!(b && b.naturalHeight / b.naturalWidth > 0.3); }   // the tall tunnel picture (with rock below its floor) is in
function drawBack() {
  const bimg = im('back');
  if (!bimg) return;
  ctx.fillStyle = '#0a0807'; ctx.fillRect(0, 0, VW, VH);
  // the user's tall tunnel picture: its top 1024 rows are the tunnel (as tall as the tunnel), the rest the rock going down below its
  // floor into the dark, so holes and chasms show rock under the floor line, not the picture's bottom edge (an older, short picture: just the tunnel)
  const tall = bimg.naturalHeight / bimg.naturalWidth > 0.3, topY = GY - CEIL, h = CEIL + 36, hp = tall ? h * bimg.naturalHeight / (bimg.naturalWidth * 0.25) : h;
  const tw = bimg.naturalWidth * (hp / bimg.naturalHeight), y0 = GY + 12 - h;
  let x = -((camX * 0.55) % tw); if (x > 0) x -= tw;
  for (; x < VW; x += tw - 1) ctx.drawImage(bimg, x, y0, tw, hp);
  // drifting haze
  ctx.globalAlpha = 0.28;
  for (let i = 0; i < 4; i++) { const fx = ((i * 330 - camX * 0.3 + G.t * 9) % (VW + 500)) - 250; ctx.drawImage(SPR.fog, fx, GY - 170 + (i % 2) * 40, 520, 170); }
  ctx.globalAlpha = 1;
  // three-pointed stalactites hanging from the ceiling (decoration, they never fall)
  const tri = im('stalTriple');
  if (tri) {
    const cell = 380, i0 = Math.floor(camX / cell) - 1, i1 = Math.floor((camX + VW) / cell) + 1;
    for (let i = i0; i <= i1; i++) {
      const hh = hash(i * 5.3 + 1.7); if (hh < 0.45) continue;
      const wx = i * cell + hh * 260; let clash = false;
      for (let k = 0; k < lanterns.length; k++) if (Math.abs(lanterns[k].x - wx) < 90) { clash = true; break; }
      if (clash || inCanyon(wx)) continue;
      const w = 56 + hh * 26, hgt = w * tri.naturalHeight / tri.naturalWidth;
      ctx.drawImage(tri, sx(wx) - w / 2, topY - 24, w, hgt);   // root hidden in the ceiling rock (12 higher, 2026-12-09: it looked hung in the air, the user)
    }
  }
}
function drawGround() {
  const end = VW + 10;
  const spans = [], deep = [];                     // deep: where the holes really are (a floor breaking up draws the rest of its own span itself, drawFrag)
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i];
    if (o.t === 'trestle' || o.t === 'water') { const a = sx(o.x), b = sx(o.x1); if (b >= -10 && a <= end) spans.push([a, b, o]); continue; }
    if (o.t === 'ice') { const a = sx(o.m0), b = sx(o.m1); if (b >= -10 && a <= end) spans.push([a, b, o]); continue; }   // his frozen lake is the floor there (and the dark past it, up to the column)
    if (o.deck) continue;
    if (o.t === 'crumble' ? o.s === 0 : holeEnd(o) === null) continue;
    const a = sx(holeA(o)), b = sx(o.x + o.w); if (b < -10 || a > end) continue; spans.push([a, b, o]);
    const e = holeEnd(o); if (e !== null && e < o.x + o.w - 1) deep.push([a, sx(e), o]);
  }
  spans.sort((p, q) => p[0] - q[0]);
  spans.forEach((s) => {
    if (s[2].t === 'trestle' || s[2].t === 'water' || s[2].t === 'ice' || s[2].hall) return;   // the canyon / the pool / the crystal hall's deep shows there
    const lg = ctx.createLinearGradient(0, GY, 0, GY + 240 + deepK() * Math.max(0, VH - GY - 300)), tb = backTall(); lg.addColorStop(0, tb ? 'rgba(8,4,3,0.15)' : '#080403'); lg.addColorStop(tb ? 0.45 : 0.5, tb ? 'rgba(74,18,3,0.75)' : '#4a1203'); lg.addColorStop(1, '#ff7a1a');   // (with the tall picture its rock shows at the top of the shaft)
    ctx.fillStyle = lg; ctx.fillRect(s[0], GY, s[1] - s[0], VH - GY + 10);
  });
  drawHallSpires();                              // the crystal hall: its rocks with their crystals rise out of the deep behind the shelf
  const ss = spans.map((q) => deep.find((d) => d[2] === q[2]) || q).concat([[end + 1, end + 2]]);
  // the big jump's ramps carry the floor themselves (his pictures): no floor tiles under them
  const tsp = spans.slice();
  for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t !== 'ramp') continue; const a = sx(o.x), b = sx(o.land ? (o.end || o.x + o.w) : o.x + o.w); if (b >= -10 && a <= end) tsp.push([a, b, o]); }
  tsp.sort((p, q) => p[0] - q[0]);
  drawGroundTiles(tsp.concat([[end + 1, end + 2]])); drawLavaPits(); for (let i = 0; i < obs.length; i++) if (obs[i].t === 'water') drawWaterBack(obs[i]);
  drawChasmCliffs(); drawDeepRock(ss);   // the cliffs stand in front of the lava and of the pool's back wall (it used to be drawn after them, over their overhang); the rock below them
  // a floor about to break up: small stones on it shiver and hop, hardest just ahead of the breaking edge (the user's stones; the drawn
  // cracks, dark and glowing zigzags, were not in the style: the user, 2026-11-29)
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i]; if (o.t !== 'crumble' || o.s === 2) continue;
    const x0 = o.s === 1 ? o.slab : o.x, x1 = o.x + o.w; if (sx(x0) > end || sx(x1) < -10) continue;
    const near = o.s === 1 ? 1 : clamp(1 - (o.x - P.x) / 600, 0.15, 1);
    for (let k = 0, x = o.x + 14 + hash(o.seed * 7) * 20; x < x1 - 6; k++, x += 34 + hash(o.seed * 11 + k * 1.3) * 30) {
      if (x < x0 + 4 || sx(x) < -20 || sx(x) > end + 10) continue;
      const h = hash(o.seed * 19 + k * 2.7), sz = 7 + h * 7, edge = o.s === 1 ? clamp(1 - (x - x0) / 260, 0, 1) : 0, amp = (0.6 + 2.6 * edge) * near;
      const hop = Math.abs(Math.sin(G.t * (18 + h * 9) + k * 1.9)) * amp * (1 + 3 * edge * (Math.sin(G.t * 3 + k) > 0.3 ? 1 : 0));
      floorShade(x, sz * 0.75, hop, 0.7);
      rockSpr(ctx, 'c', k, sx(x) + Math.sin(G.t * 31 + k) * 0.6 * near, GY - sz * 0.32 - hop + 2, sz, h * 6.3 + Math.sin(G.t * 23 + k) * 0.08 * amp, h > 0.5);
    }
  }
}
// ground art: three tileable strips repeated 1,2,3,1,2,3... in world space; the feet / front rail line sits GROUND_ROW px below the image top
const GSC = 0.775, GROUND_ROW = 53, CH_L = 328, CH_R = 172;
const G_OV = 72;   // the ground tiles overlap this many image px: their left ends fade in (baked by make_ground.js, OVERLAP there)
const groundStep = (img) => Math.round((img.naturalWidth - G_OV) * GSC);
// the big jump's ramps (the user's Ramp-01/02): world units per pixel of his pictures. They are drawn at the floor tiles' scale (built at 0.8
// like the floor in make_ground.js, then GSC): before 2026-11-29 they were 1.25 times too big, and their edges were faded into the floor
// (the user: native size, no blend; the take-off starts where a floor tile ends, the floor starts again where the landing ends)
const RAMP_K = 0.8 * GSC, GROUND_PX = 1101;        // (GROUND_PX: the floor tiles' width in img pixels, until they have loaded)
function tileGeo() { const g = im('ground1'), w = g ? g.naturalWidth : GROUND_PX; return { tw: Math.round(w * GSC), st: Math.round((w - G_OV) * GSC) }; }
// where the row of floor tiles starts: the world grid (0), and anew after every big jump's landing (kept for the whole run: worked out from the
// ramps on screen, the whole floor jumped to other tiles the moment a ramp had left the view, the user)
let floorBases = [];
function floorBase(x) { let b = 0; for (let i = 0; i < floorBases.length; i++) if (x >= floorBases[i].x - 1) b = floorBases[i].base; return b; }
function tileEndAfter(x) { const { tw, st } = tileGeo(), b = floorBase(x); return b + Math.ceil((x - b - tw) / st) * st + tw; }   // the first tile end at or after x (tile i: base + i*st .. + tw)
function drawGroundTiles(ss) {
  if (!im('ground1') || !im('ground2') || !im('ground3')) return;   // (the first frames, before the pictures have loaded)
  const gi = [im('ground1'), im('ground2'), im('ground3')], tw = Math.round(gi[0].naturalWidth * GSC), st = groundStep(gi[0]), th = gi[0].naturalHeight * GSC, top = Math.round(GY - GROUND_ROW * GSC);
  let x0 = -10;
  // tiles at base + i*st (base 0: the world grid). Before the big jump's take-off only tiles that end by then (it starts on a tile's end;
  // the next tile would fade in over the join); after its landing the tiles start again from the landing's end (floorBases; the first
  // tile's faded start lies under the landing's end: the clip cuts it off)
  const seg = (a, b, endAl) => {
    if (b - a < 1) return;
    const base = floorBase(camX + a + 2);
    ctx.save(); ctx.beginPath(); ctx.rect(a, top - 4, b - a, VH); ctx.clip();
    let i0 = Math.floor((camX + a - base) / st) - 1, i1 = Math.floor((camX + b - base) / st);   // from the one before: its end lies under this one's fade
    if (endAl) i1 = Math.min(i1, Math.floor((camX + b - base - tw) / st + 1e-6));
    if (base) i0 = Math.max(i0, 0);
    for (let i = i0; i <= i1; i++) { const k = ((i % 3) + 3) % 3; ctx.drawImage(gi[k], Math.floor(base + i * st - camX), top, tw + 1, th); }
    ctx.restore();
  };
  for (const s of ss) {
    const o = s[2], takeOff = !!(o && o.t === 'ramp' && !o.land);
    seg(x0, s[0], takeOff);
    x0 = Math.max(x0, s[1]);
  }
  // the picture fades to black at the bottom; fill what is below it (tall portrait screens)
  const bot = top + th - 1;
  const dk = deepK();
  if (bot < VH && dk < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - dk; let xb0 = -10; for (const q of ss) { if (!q[2] || (q[2].t !== 'trestle' && q[2].t !== 'water' && !q[2].hall)) continue; if (q[0] > xb0) ctx.fillRect(xb0, bot, q[0] - xb0, VH - bot + 2); xb0 = Math.max(xb0, q[1]); } if (xb0 < VW) ctx.fillRect(xb0, bot, VW - xb0 + 10, VH - bot + 2); ctx.globalAlpha = 1; }   // (left open over a trestle's canyon and the pool)
}
// the rock under the floor, below where the ground pictures fade out: a sheet of dim packed stones (like the collapse), made once and
// repeated far apart (it wraps both ways). Faded in from the top over the dark end of the pictures, so their rock face runs
// into the stones with no band. Next to a hole its sides are ragged (they reach out a little over the hole).
const DEEP_W = 2048, DEEP_H = 768, DEEP_Y0 = 30;   // world px; the sheet's top row lies DEEP_Y0 below the floor line
let deepC = null;
function deepK() {                                 // 0 = the view ends inside the pictures (normal), 1 = it reaches well below them
  const g = im('ground1'); if (!g) return 0;
  return clamp((VH - (GY - GROUND_ROW * GSC + g.naturalHeight * GSC) - 20) / 100, 0, 1);
}
function deepSheet() {
  if (deepC) return deepC;
  if (!im('rocks')) return null;
  const c = document.createElement('canvas'); c.width = DEEP_W; c.height = DEEP_H; const g = c.getContext('2d');
  g.fillStyle = '#120f0c'; g.fillRect(0, 0, DEEP_W, DEEP_H);
  const SX = 56, SY = 50;
  for (let iy = 0; iy < DEEP_H / SY; iy++) for (let ix = 0; ix < DEEP_W / SX; ix++) {
    const h = hash(ix * 1.37 + iy * 7.13 + 0.5), h2 = hash(ix * 3.11 + iy * 0.77 + 5.5);
    const x = ix * SX + (iy % 2) * SX * 0.5 + (h2 - 0.5) * 30, y = iy * SY + (h - 0.5) * 24, sz = 72 + h * 54;
    const kind = h < 0.5 ? 'b' : 'c', idx = (ix * 7 + iy * 13) & 255;
    for (const ox of [-DEEP_W, 0, DEEP_W]) for (const oy of [-DEEP_H, 0, DEEP_H]) {   // the copies over the edges: it wraps without a seam
      if (x + ox < -sz || x + ox > DEEP_W + sz || y + oy < -sz || y + oy > DEEP_H + sz) continue;
      rockSpr(g, kind, idx, x + ox, y + oy, sz, h * 6.3, h2 > 0.5);
    }
  }
  g.fillStyle = 'rgba(7,6,5,0.64)'; g.fillRect(0, 0, DEEP_W, DEEP_H);   // dim: deep under the floor, out of the light
  deepC = c; return c;
}
let deepD = null;
function deepDark() {                              // the rock sprites, dimmed like the sheet (for the loose stones along its edges)
  if (deepD) return deepD;
  const img = im('rocks'); if (!img) return null;
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext('2d');
  g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(7,6,5,0.6)'; g.fillRect(0, 0, c.width, c.height);
  deepD = c; return c;
}
function deepStones(x0, y0, x1, y1, seed, alpha) { // dim loose stones along a line (screen units): a ragged edge, never a straight one
  const D = deepDark(); if (!D || alpha <= 0) return;
  const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(len / 30 - 0.2)), nx = -(y1 - y0) / (len || 1), ny = (x1 - x0) / (len || 1);
  const ga = ctx.globalAlpha; ctx.globalAlpha = ga * alpha;
  for (let i = 0; i <= n; i++) {
    const h = hash(i * 1.73 + seed * 0.0131), h2 = hash(i * 2.91 + seed * 0.0217), u = i * 30 / (len || 1), off = (h - 0.45) * 22;
    const L = h2 < 0.55 ? ROCKS.b : ROCKS.c, piece = L[(i * 5 + (seed | 0)) % L.length];
    sprPiece(ctx, D, piece, x0 + (x1 - x0) * u + nx * off, y0 + (y1 - y0) * u + ny * off, 46 + h2 * 44, h * 6.3, h > 0.5);
  }
  ctx.globalAlpha = ga;
}
function stoneRow(xa, xb, y, seed, alpha) {        // the same along a floor, from world x xa to xb (y on the screen): every stone has its own place in the world (the pool's were laid from the screen's edge and slid along with the camera: the user)
  const D = deepDark(); if (!D) return; const ga = ctx.globalAlpha; ctx.globalAlpha = ga * alpha;
  for (let i = Math.ceil(Math.max(xa, camX - 70) / 30), e = Math.floor(Math.min(xb, camX + VW + 70) / 30); i <= e; i++) {
    const h = hash(i * 1.73 + seed * 0.0131), h2 = hash(i * 2.91 + seed * 0.0217), L = h2 < 0.55 ? ROCKS.b : ROCKS.c;
    sprPiece(ctx, D, L[(((i * 5 + seed) % L.length) + L.length) % L.length], sx(i * 30 + (hash(i * 4.37 + seed) - 0.5) * 18), y + (h - 0.45) * 22, 46 + h2 * 44, h * 6.3, h > 0.5);
  }
  ctx.globalAlpha = ga;
}
function deepFill(a, b, yTop, yEnd, alpha, fade) { // the sheet over screen x a..b from yTop (faded in over fade px) down to yEnd
  const D = deepSheet(); if (!D || alpha <= 0) return;
  a = Math.max(a, -10); b = Math.min(b, VW + 10); yEnd = Math.min(yEnd, VH + 10); if (b - a < 1 || yEnd <= yTop) return;
  const y00 = GY + DEEP_Y0, NS = fade > 0 ? 6 : 0, bands = [];
  for (let i = 0; i < NS; i++) bands.push([Math.round(yTop + fade * i / NS), Math.round(yTop + fade * (i + 1) / NS), (i + 0.5) / NS]);
  bands.push([Math.round(yTop + fade), Math.ceil(yEnd), 1]);
  const ga = ctx.globalAlpha;
  for (let n = Math.floor((camX + a) / DEEP_W); n <= Math.floor((camX + b) / DEEP_W); n++) {
    const X = n * DEEP_W - camX, x0 = Math.max(a, X), x1 = Math.min(b, X + DEEP_W); if (x1 - x0 < 0.5) continue;
    for (const [y0, y1, al] of bands) {
      ctx.globalAlpha = ga * alpha * al;
      for (let y = y0; y < y1;) { let r = (((y - y00) % DEEP_H) + DEEP_H) % DEEP_H; if (DEEP_H - r < 0.01) r = 0; const h = Math.max(0.01, Math.min(y1 - y, DEEP_H - r));   // (a rounding error left steps of nothing here: the game froze, on tall screens, as the camera pulled back)
        ctx.drawImage(D, x0 - X, r, x1 - x0, h, x0, y, x1 - x0, h); y += h; }
    }
  }
  ctx.globalAlpha = ga;
}
function drawDeepRock(ss) {
  const k = deepK(), g1 = im('ground1'); if (k <= 0 || !g1 || !deepSheet()) return;
  const top = Math.round(GY - GROUND_ROW * GSC), bot = top + g1.naturalHeight * GSC - 1, yA = top + 150, yE = VH + 40;
  let x0 = -40, holeL = false;
  for (const q of ss) {
    const a = x0, b = q[0], holeR = !!q[2];
    if (b - a > 4) {
      if (bot < VH) { ctx.fillStyle = '#000'; ctx.fillRect(a, bot - 1, b - a, yE - bot + 2); }
      deepFill(a, b, yA, yE, k, 70);
      if (holeL) deepStones(a + 4, yA + 60, a + 4, yE, Math.floor(a + camX), k);   // the side over a hole: ragged
      if (holeR) deepStones(b - 4, yA + 60, b - 4, yE, Math.floor(b + camX), k);
    }
    x0 = Math.max(x0, q[1]); holeL = true;
  }
}
// every hole: left and right cliff (the user's pictures) with the broken track over the edge. A narrow hole (the user, 2026-12-02,
// showing it in his file: his broken rails bent down on both sides looked very unnatural; the track is broken and has gone down on
// ONE side): the far side has his picture of the track broken and bent down over the edge (Art/Destroyed Rails.png ->
// img/rails_broken.png), where he placed it on the right cliff in his file (RAILS_AT, measured on his screenshot, in the cliff
// picture's pixels at the cliffs' scale, 0.8 of his Art), the painted track there taken off along a ragged line just beyond the rock.
// The near side keeps its painted track sticking out over the hole, broken at its end with the rope hanging. So that both have room,
// the hole shows wider than the jump: its near rock face lies OH_W before the edge (holeA), he runs out along that track to its
// broken end and jumps from there, the jump as wide as it always was. The track sags towards its end (OH_SAG): his feet, and a cart
// on it, go down with it (overhangSag)
const RAILS_AT = { x: 104.5, y: 10.6, k: 0.8 };
function cliffBroken() {                           // the far side of a narrow hole
  const key = 'cliffBR'; if (BAKED[key]) return BAKED[key];
  const img = im('chasmR'), rb = im('rails_broken'); if (!img) return null;   // (his rails not loaded yet: the cliff for now, not kept)
  const iw = img.naturalWidth, ih = img.naturalHeight, E = CH_R;
  const c = document.createElement('canvas'); c.width = iw; c.height = ih; c.key = key; const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'destination-out'; g.beginPath();
  const jag = (y) => E - (4 + 5 * hash(Math.floor(y / 9) * 1.7 + 50));
  g.moveTo(-2, -2);
  for (let y = -2; y <= ih + 2; y += 9) g.lineTo(jag(y), y);
  g.lineTo(-2, ih + 2); g.closePath(); g.fill();
  g.globalCompositeOperation = 'source-over'; g.imageSmoothingQuality = 'high';
  if (!rb) return c;
  g.drawImage(rb, RAILS_AT.x, RAILS_AT.y, rb.naturalWidth * RAILS_AT.k, rb.naturalHeight * RAILS_AT.k);
  return (BAKED[key] = c);
}
const OH_PX = 172, OH_W = OH_PX * GSC, NARROW_W = CH_R * GSC / 0.42;   // the near side's painted track: how far it reaches past its rock face (picture px; world units); holes narrower than NARROW_W get his rails on the far side
// how far that track comes down at so far past the rock face (picture px, measured on chasmL: the far rail's top)
const OH_SAG = [[0, 0], [28, 0], [60, 2], [68, 7], [84, 11], [100, 15], [108, 21], [116, 25], [124, 28], [132, 31], [148, 36], [156, 39], [172, 39]];
function lipped(o) { return o.t === 'pit' && !o.deck && !o.leap && o.w < NARROW_W; }
function holeA(o) { return lipped(o) ? o.x - OH_W : o.x; }   // where a hole's near rock face is (to the eye the floor ends there; he can run on along the track to o.x)
function overhangSag(x) {                          // how far the track he is on has come down at x (world units), 0 off any such track
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i]; if (o.t !== 'pit' || x < o.x - OH_W || x > o.x + 12 || !lipped(o)) continue;
    const u = Math.min(OH_PX, (x - o.x + OH_W) / GSC); let k = 1; while (k < OH_SAG.length - 1 && OH_SAG[k][0] < u) k++;
    const p = OH_SAG[k - 1], q = OH_SAG[k]; return lerp(p[1], q[1], clamp((u - p[0]) / (q[0] - p[0]), 0, 1)) * GSC;
  }
  return 0;
}
// (the far ends of the two pictures reach well past the hole over the solid floor: they are there as long as any of the picture is on
// screen. Cut with the hole itself, they popped in and out while still in view and the floor changed at a glance, the user 2026-12-01)
function cliffTrim(pic, side, keepPx) {            // a narrow floor between two holes: each picture only as far as that floor goes, its end faded like the painted one
  const k = Math.round(keepPx / 8), key = 'cliffT' + side + k + '|' + (pic.key || 'p'); if (BAKED[key]) return BAKED[key];
  const w = pic.naturalWidth || pic.width, h = pic.naturalHeight || pic.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.drawImage(pic, 0, 0);
  const x = side === 'L' ? CH_L - k * 8 + 10 : CH_R + k * 8 - 10, f = Math.min(70, k * 8 * 0.5), lg = side === 'L' ? g.createLinearGradient(x, 0, x + f, 0) : g.createLinearGradient(x, 0, x - f, 0);
  lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = lg; g.fillRect(0, 0, w, h);
  return (BAKED[key] = c);
}
function drawChasmCliffs() {
  const L = im('chasmL'), R = im('chasmR'); if (!L || !R) return;
  const top = Math.round(GY - GROUND_ROW * GSC), reachL = CH_L * GSC, reachR = (R.naturalWidth - CH_R) * GSC;
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i], wide = o.t === 'trestle' || o.t === 'water'; if (!(wide || o.t === 'pit' || o.t === 'crumble') || o.deck || (o.leap && im('ramp1') && im('ramp2'))) continue;   // (the big jump's chasm has the user's own two sides, drawRamp)
    const a = sx(wide ? o.x : holeA(o)), b = sx(wide ? o.x1 : o.x + o.w); if (a - reachL > VW + 20 || b + reachR < -20) continue;
    const w = wide ? o.x1 - o.x : o.w, hang = Math.min(w * 0.42, 150) / GSC;   // (in picture pixels: how far each side's track may reach out; a floor that will break up has the sides of the hole it will leave)
    let cl = L, cr = hang >= CH_R ? R : cliffBroken();   // (the near side keeps its painted track: on a narrow hole it reaches out over it and he runs out along it, holeA)
    let roomL = 1e9, roomR = 1e9;
    for (let k = 0; k < obs.length; k++) { const q = obs[k]; if (wide || q === o || !(q.t === 'pit' || q.t === 'crumble') || q.deck) continue; if (q.x >= o.x + w) roomR = Math.min(roomR, holeA(q) - o.x - w); else if (q.x + q.w <= o.x) roomL = Math.min(roomL, holeA(o) - q.x - q.w); }
    if (cl && roomL < reachL) cl = cliffTrim(cl, 'L', roomL / GSC);
    if (cr && roomR < reachR) cr = cliffTrim(cr, 'R', roomR / GSC);
    if (cl) ctx.drawImage(cl, Math.round(a - CH_L * GSC), top, (cl.naturalWidth || cl.width) * GSC, (cl.naturalHeight || cl.height) * GSC);
    if (cr) ctx.drawImage(cr, Math.round(b - CH_R * GSC), top, (cr.naturalWidth || cr.width) * GSC, (cr.naturalHeight || cr.height) * GSC);
    if (o.t === 'crumble') drawFrag(o);
  }
}
/* ---- a floor that breaks up (the user, 2026-12-01: done terribly; the hole's sides used to jump along with the breaking edge, their tracks
   swinging). It is the floor picture itself, broken along ragged cracks into pieces in three layers: the rock underneath drops out first,
   then the floor slab above it with its rails sags, tips over into the hole and falls, with stones, splinters and dust. Every broken face
   is set with the user's stones, so no straight cut and no paper edge shows. Behind it, from the beginning, stand the two sides of
   the hole it leaves (his cliffs), uncovered as the pieces fall away; before it breaks nothing of this is to be seen ---- */
const FR_M = 56, FR_CW = [98, 74, 90], FR_Y = [-GROUND_ROW * GSC, 84, 160, 248], FR_RAIL = [[-23, -14], [-5, 7]];   // margin that melts into the cliffs' floor; piece widths and the layers' heights (below the floor line); the rails' rows
let rockDim = {};
function dimRocks(k) {                             // the rock sheet, darkened: the stones in a broken face are as dark as the rock around them
  const q = Math.round(k * 10); if (rockDim[q]) return rockDim[q]; const img = im('rocks'); if (!img) return null;
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext('2d');
  g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(9,7,6,' + q / 10 + ')'; g.fillRect(0, 0, c.width, c.height);
  return (rockDim[q] = c);
}
function fragBuild(o) {
  if (!im('ground1') || !im('ground2') || !im('ground3') || !im('rocks')) return null;
  const gi = [im('ground1'), im('ground2'), im('ground3')], { st } = tileGeo(), R = 1 / GSC, base = floorBase(o.x + 1), th = gi[0].naturalHeight;
  const F = { seed: (o.seed || 0.5) * 97, w: o.w + FR_M * 2, th: th * GSC, X: [], J: [0, 0, 0], fall: [], pieces: {}, t: 0, tEnd: 0 };
  const c = document.createElement('canvas'); c.width = Math.ceil(F.w * R); c.height = th; const g = c.getContext('2d');
  const x0 = o.x - FR_M; for (let i = Math.floor((x0 - base) / st) - 1; i <= Math.floor((x0 + F.w - base) / st); i++) g.drawImage(gi[((i % 3) + 3) % 3], Math.round((base + i * st - x0) * R), 0);
  g.globalCompositeOperation = 'destination-in';
  const lg = g.createLinearGradient(0, 0, c.width, 0), m = FR_M / F.w; lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(m, '#000'); lg.addColorStop(1 - m, '#000'); lg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = lg; g.fillRect(0, 0, c.width, c.height); F.strip = c;
  for (let r = 0; r < 3; r++) { const n = Math.max(2, Math.round(o.w / FR_CW[r])), xs = [0]; for (let k = 1; k < n; k++) xs.push((k + (hash(F.seed + r * 13.7 + k * 3.1) - 0.5) * 0.42) * o.w / n); xs.push(o.w); F.X.push(xs); }
  return F;
}
const frNoise = (F, a, q) => hash(F.seed + a * 5.7 + q * 1.31) - 0.5;
function frH(F, r, x) { if (r === 0 || r === 3) return FR_Y[r]; const u = x / 15, i = Math.floor(u); return FR_Y[r] + 20 * lerp(frNoise(F, 60 + r, i), frNoise(F, 60 + r, i + 1), u - i); }   // the crack between two layers at x
function frV(F, r, k, y) { const u = y / 11, i = Math.floor(u); return F.X[r][k] + 24 * lerp(frNoise(F, r * 40 + k, i), frNoise(F, r * 40 + k, i + 1), u - i); }   // the crack between two pieces at y
function frVpts(F, r, k, rail) {                   // a side crack from top to bottom; rail -1 / 1: the rails stick out of it to the left / right
  const X = F.X[r][k], y0 = frH(F, r, X), y1 = frH(F, r + 1, X), out = [];
  if (r > 0 || !rail) { for (let y = y0; y < y1; y += 11) out.push([frV(F, r, k, y), y]); out.push([frV(F, r, k, y1), y1]); return out; }
  for (let y = y0; y < FR_RAIL[0][0]; y += 9) out.push([frV(F, r, k, y), y]);
  for (let b = 0; b < 2; b++) {
    const [ra, rb] = FR_RAIL[b], len = 14 + 20 * hash(F.seed + k * 2.3 + b * 7 + rail), bend = 4 * (hash(F.seed + k + b) - 0.3);
    out.push([frV(F, r, k, ra), ra], [frV(F, r, k, ra) + rail * len, ra + bend], [frV(F, r, k, rb) + rail * (len - 4), rb + bend], [frV(F, r, k, rb), rb]);
    for (let y = rb + 6; y < (b === 0 ? FR_RAIL[1][0] - 2 : y1); y += 9) out.push([frV(F, r, k, y), y]);
  }
  out.push([frV(F, r, k, y1), y1]); return out;
}
function frHpts(F, r, xa, xb) { const out = []; if (xb > xa) for (let i = Math.ceil(xa / 15); i * 15 < xb; i++) out.push([i * 15, frH(F, r, i * 15)]); else for (let i = Math.floor(xa / 15); i * 15 > xb; i--) out.push([i * 15, frH(F, r, i * 15)]); return out; }
// his stones set along a broken face (points in the floor's own units), darker further down; dx: how far they stand out of it
function frStones(g, pts, seed, s0, s1, step, y0) {
  if (IS_MOBILE) { step *= 1.3; s0 *= 1.15; s1 *= 1.15; }
  for (let i = 1, acc = step * 0.5; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], len = Math.hypot(bx - ax, by - ay); acc += len;
    if (acc < step) continue; acc = 0;
    if (by < y0) continue;
    const h = hash(seed + i * 1.73), h2 = hash(seed + i * 2.91 + 4), D = dimRocks(clamp(0.22 + by / 260, 0.2, 0.9)); if (!D) return;
    const L = h2 < 0.3 ? ROCKS.b : ROCKS.c, up = by < 14 ? 0.45 : 1;
    sprPiece(g, D, L[(i * 5 + (seed | 0)) % L.length], bx + (h - 0.5) * 6, by + (h2 - 0.5) * 6, lerp(s0, s1, h) * up * (h2 < 0.3 ? 1.25 : 1), h * 6.3, h2 > 0.5);
  }
}
function fragPiece(o, F, r, k) {                   // one piece, cut out of the floor picture along its cracks (made when it is needed)
  const key = r + '_' + k; if (F.pieces[key]) return F.pieces[key];
  const L = frVpts(F, r, k, -1), Rr = frVpts(F, r, k + 1, 1), xa = F.X[r][k], xb = F.X[r][k + 1];
  const B = frHpts(F, r + 1, xa, xb), T = r ? frHpts(F, r, xb, xa) : [], poly = L.concat(B, Rr.slice().reverse(), T);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const M = 24, R = 1 / GSC, c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0 + M * 2) * R); c.height = Math.ceil((y1 - y0 + M * 2) * R);
  const g = c.getContext('2d'); g.setTransform(R, 0, 0, R, (M - x0) * R, (M - y0) * R);
  const path = () => { g.beginPath(); poly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  g.save(); path(); g.clip(); g.drawImage(F.strip, -FR_M, FR_Y[0], F.w, F.th);
  g.strokeStyle = 'rgba(6,4,3,0.4)'; g.lineWidth = 14; g.lineJoin = 'round';   // the broken faces in shadow
  g.beginPath(); const sh = (pts) => pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); sh(L.filter((p) => p[1] > 14)); sh(B); sh(Rr.filter((p) => p[1] > 14)); if (r) sh(T); g.stroke();
  g.restore();
  const sd = F.seed + r * 31 + k * 7.7;
  if (r) frStones(g, T, sd + 3, 18, 32, 15, -99);
  frStones(g, L, sd, 15, 30, 13, 10); frStones(g, Rr, sd + 1, 15, 30, 13, 10); frStones(g, B, sd + 2, 20, 38, 15, -99);
  return (F.pieces[key] = { c, x: x0 - M, y: y0 - M, w: x1 - x0 + M * 2, h: y1 - y0 + M * 2, xa, xb, cx: (xa + xb) / 2, cy: (y0 + y1) / 2 });
}
function fragLet(o, F, r, k, rot) {                // a piece lets go: it drops, with a burst of stones and dust from where it was held
  const p = fragPiece(o, F, r, k), hy = r === 0 ? 4 : FR_Y[r];
  F.fall.push({ p, hx: r === 0 ? p.xb : p.cx, hy: r === 0 ? -6 : p.cy, dx: 0, dy: rot ? 5 : 0, vx: rnd(-26, 8), vy: r === 0 ? 40 : rnd(0, 30), rot: rot || 0, vr: r === 0 ? -rnd(0.35, 0.8) : rnd(-0.6, 0.6), r });
  const wx = o.x + p.cx, wy = -hy, w = p.xb - p.xa;
  for (let j = 0; j < (r === 0 ? 4 : 3) && parts.length < PCAP + 40; j++) {
    const big = r > 0 && Math.random() < 0.35, size = big ? rnd(34, 62) : rnd(9, 24);
    parts.push({ x: wx + rnd(-0.5, 0.5) * w, y: wy - rnd(0, 70), vx: rnd(-50, 50), vy: rnd(-40, 90), life: 1.3, max: 1.3, g: 1700, nb: true, chunk: true, rk: big ? 'rockB' : 'rock', ri: (Math.random() * 9) | 0, r: size / 2.8, rot: rnd(0, 6.3), vr: big ? rnd(-2, 2) : rnd(-8, 8) });
  }
  if (r === 0) for (let j = 0; j < 2 && parts.length < PCAP + 40; j++) parts.push({ x: o.x + p.xb - rnd(0, 30), y: rnd(-6, 8), vx: rnd(-60, 70), vy: rnd(40, 220), life: 1.2, max: 1.2, g: 1500, nb: true, chunk: true, rk: 'wood', ri: (Math.random() * 6) | 0, r: rnd(5, 10), rot: rnd(0, 6.3), vr: rnd(-7, 7) });   // splinters of the sleepers
  dust(wx, wy - 10, r === 0 ? 2 : 1, { dark: Math.random() < 0.6, vx: 60, vy: 60, rise: 34, r0: 22, r1: 44, grow: 60, spread: w * 0.4, a: 0.75, life: 1.7 });
}
function updateFrag(o, dt) {
  const F = o.frag; if (!F || F.done) return;
  if (o.s >= 1) {
    F.t += dt;
    const sl = o.s === 2 ? o.w + 99 : Math.min(o.cut - o.x, o.w);
    while (F.J[2] < F.X[2].length - 1 && sl > F.X[2][F.J[2]] - 34) fragLet(o, F, 2, F.J[2]++);
    while (F.J[1] < F.X[1].length - 1 && sl > F.X[1][F.J[1]] - 8) fragLet(o, F, 1, F.J[1]++);
    while (F.J[0] < F.X[0].length - 1) { const a = F.X[0][F.J[0]], b = F.X[0][F.J[0] + 1], u = (sl - a) / (b - a); if (u < 0.9) break; fragLet(o, F, 0, F.J[0]++, -0.36); }
    if (F.J[0] >= F.X[0].length - 1 && !F.tEnd) F.tEnd = F.t;
  }
  for (let i = F.fall.length - 1; i >= 0; i--) { const q = F.fall[i]; q.vy += 1750 * dt; q.dy += q.vy * dt; q.dx += q.vx * dt; q.rot += q.vr * dt; if (q.dy > 480) F.fall.splice(i, 1); }
  if (F.tEnd && F.t - F.tEnd > 1.2 && !F.fall.length) { o.frag = { done: true }; }
}
function drawFrag(o) {
  if (!o.frag) { if (sx(o.x) > VW + 320 || sx(o.x + o.w) < -320) return; if (o.s === 2) { o.frag = { done: true }; return; } o.frag = fragBuild(o); }
  const F = o.frag; if (!F || F.done) return;
  const X = sx(o.x), top = Math.round(GY - GROUND_ROW * GSC);
  if (o.s === 0) {                                 // still whole: the plain floor over the two sides of the hole-to-be; the pieces are cut one a frame, out of sight
    ctx.drawImage(F.strip, X - FR_M, top, F.w, F.th);
    if (sx(o.x) < VW + 60) { for (let r = 0; r < 3; r++) for (let k = 0; k < F.X[r].length - 1; k++) if (!F.pieces[r + '_' + k]) { fragPiece(o, F, r, k); return; } }
    return;
  }
  if (F.t < 0.3) {                                 // the first moment: the join to the left side melts away under the dust
    ctx.save(); ctx.beginPath(); ctx.rect(X - FR_M, top, FR_M, F.th); ctx.clip(); ctx.globalAlpha = 1 - F.t / 0.3; ctx.drawImage(F.strip, X - FR_M, top, F.w, F.th); ctx.restore();
  }
  const put = (p, hx, hy, dx, dy, rot) => { ctx.save(); ctx.translate(X + hx + dx, GY + hy + dy); ctx.rotate(rot); ctx.drawImage(p.c, p.x - hx, p.y - hy, p.w, p.h); ctx.restore(); };
  for (const q of F.fall) if (q.r > 0) put(q.p, q.hx, q.hy, q.dx, q.dy, q.rot);
  for (const q of F.fall) if (q.r === 0) put(q.p, q.hx, q.hy, q.dx, q.dy, q.rot);
  const n0 = F.X[0].length - 1;
  if (F.J[0] >= n0) {                              // all of it has gone: only the join to the right side is left, melting away
    const a = 1 - (F.t - F.tEnd) / 0.35; if (a > 0) { ctx.save(); ctx.beginPath(); ctx.rect(X + o.w, top, FR_M, F.th); ctx.clip(); ctx.globalAlpha = a; ctx.drawImage(F.strip, X - FR_M, top, F.w, F.th); ctx.restore(); }
    return;
  }
  // the piece that is going: its far end still holds, the near end sinks
  const sl = Math.min(o.cut - o.x, o.w), xa = F.X[0][F.J[0]], xb = F.X[0][F.J[0] + 1], u = clamp((sl - xa + 8) / (xb - xa), 0, 1);
  let j0 = F.J[0];
  if (u > 0) { const p = fragPiece(o, F, 0, j0); put(p, p.xb, -6, 0, 5 * u * u, -0.36 * u * u + Math.sin(G.t * 47) * 0.004); j0++; }
  // the floor that still stands, its broken face set with stones
  const V0 = frVpts(F, 0, j0, -1), V1 = frVpts(F, 1, F.J[1], 0), V2 = frVpts(F, 2, F.J[2], 0), x0 = F.X[0][j0], x1 = F.X[1][F.J[1]], x2 = F.X[2][F.J[2]];
  const H1 = frHpts(F, 1, x0, x1), H2 = frHpts(F, 2, x1, x2);
  ctx.save(); ctx.translate(X, GY); ctx.beginPath();
  V0.concat(H1, V1, H2, V2).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.lineTo(o.w + FR_M, FR_Y[3]); ctx.lineTo(o.w + FR_M, FR_Y[0]); ctx.closePath();
  ctx.save(); ctx.clip(); ctx.drawImage(F.strip, -FR_M, top - GY, F.w, F.th); ctx.restore();
  frStones(ctx, V2, F.seed + F.J[2] * 3.3, 18, 34, 14, -99); frStones(ctx, H2, F.seed + F.J[2] * 5.1 + 2, 20, 36, 14, -99); frStones(ctx, V1, F.seed + F.J[1] * 3.7 + 1, 18, 34, 14, -99);
  frStones(ctx, H1, F.seed + F.J[1] * 4.9 + 5, 20, 36, 14, -99); frStones(ctx, V0, F.seed + j0 * 3.1, 14, 28, 13, 10);
  ctx.restore();
}
// a soft contact shadow on the floor under a thing whose picture has none (the user, 2026-12-06: the stones were made for the collapsing
// wall and lie on the road without one; ambient-occlusion style, soft all the way out). w: half its width; up: how high above the floor
function floorShade(wx, w, up, a, Y) {           // (Y: the screen row of its foot, when that is not the floor line: the loot lies a little in front)
  const fl = floorAt(wx); if (fl === 0 && inPit(wx)) return;
  const k = clamp(1 - (up || 0) / 140, 0, 1); if (k < 0.05) return;
  const ww = w * (0.75 + 0.25 * k), hh = Math.max(4, ww * 0.3);
  ctx.globalAlpha = Math.min(1, (a || 0.8) * k); ctx.drawImage(SPR.shade, sx(wx) - ww, (Y !== undefined ? Y : sy(fl) + 3) - hh, ww * 2, hh * 2); ctx.globalAlpha = 1;
}
function drawRock(o) {                            // a rock to jump: one of the user's stones (2026-11-29), as tall as the rock, standing on the floor
  const img = im('rocks'); if (!img) return;
  const r = ROCKS.c[[3, 1, 4, 0][Math.floor((o.seed || 0) * 3.999)]], hh = o.h * 1.12, ww = hh * r[2] / r[3], cx = sx(o.x) + o.w / 2;
  floorShade(o.x + o.w / 2, ww * 0.78, 0, 0.95);
  ctx.save(); ctx.translate(cx, GY + 4 - hh / 2); if (hash((o.seed || 0) * 91) > 0.5) ctx.scale(-1, 1);
  ctx.drawImage(img, r[0], r[1], r[2], r[3], -ww / 2, -hh / 2, ww, hh); ctx.restore();
  if (o.ore) drawOreVeins(o, false);
}
// gold in the rock: a few seams of bright metal across the stone (lit = the glints drawn over the darkness)
function oreSpots(o) {
  const out = [];
  for (let k = 0; k < 6; k++) { const u = 0.22 + hash(o.seed * 50 + k * 3.1) * 0.6, v = 0.25 + hash(o.seed * 70 + k * 1.7) * 0.55; out.push([sx(o.x) + u * o.w, GY + 3 - o.h * 1.1 * (1 - v) - 2, 2 + hash(k * 9.3 + o.seed) * 2.6, k]); }
  return out;
}
function drawOreVeins(o, lit) {
  const sp = oreSpots(o), t = G.t;
  if (!lit) {
    ctx.strokeStyle = 'rgba(214,160,40,0.75)'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let k = 0; k < sp.length - 1; k += 2) { const a = sp[k], b = sp[k + 1]; ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 6, b[0], b[1]); }
    ctx.stroke();
    for (const s of sp) { ctx.fillStyle = '#b8811c'; ctx.beginPath(); ctx.arc(s[0], s[1], s[2] + 0.8, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffd35c'; ctx.beginPath(); ctx.arc(s[0] - 0.5, s[1] - 0.5, s[2] * 0.6, 0, 6.3); ctx.fill(); }
    return;
  }
  for (const s of sp) {
    const tw = 0.5 + 0.5 * Math.sin(t * (2.2 + s[3] * 0.7) + s[3] * 2.1);
    glow(SPR.gold, s[0], s[1], 9 + s[2] * 2.5, 0.25 + 0.4 * tw);
    if (tw > 0.85) { const r = 4 + s[2] * 1.5; ctx.globalAlpha = (tw - 0.85) * 6; ctx.strokeStyle = '#fff2c0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(s[0] - r, s[1]); ctx.lineTo(s[0] + r, s[1]); ctx.moveTo(s[0], s[1] - r); ctx.lineTo(s[0], s[1] + r); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
}
// the boulder that breaks out of the collapse (a painted boulder from the rock sheet, turning as it rolls)
function drawBoulder(alpha) {
  const b = G.boulder; if (!b) return;
  const x = sx(b.x), y = GY - b.r - b.y + 2; if (x < -120 || x > VW + 120) return;
  if (b.s === 'roll' && alpha === 1) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(x, GY + 2, b.r * 1.05, 4, 0, 0, 6.3); ctx.fill(); }
  ctx.globalAlpha = alpha;
  if (!rockSpr(ctx, 'c', [0, 1, 4][b.ri % 3], x, y, b.r * 2.35, b.rot)) wallRock(ctx, x, y, b.r, 77, b.rot, true);   // (a round one of the user's stones: it rolls fast)
  ctx.globalAlpha = 1;
}
// the rubble hill: a mound of packed stones and broken timber, its surface the path up, its lip a big jutting block over the gap
// the user's ramp pictures, their outer edge faded into the floor picture they stand on (made once)
function drawRamp(o) {
  const x0 = sx(o.x), x1 = sx(o.x + o.w); if (x1 < -400 || x0 > VW + 400) return;
  const pic = im(o.land ? 'ramp2' : 'ramp1');
  if (pic) {                                       // the take-off (its start on the floor, its lip at the chasm) or the far side (its cliff at the chasm), as he painted them
    const R = o.land ? RAMP2 : RAMP1, left = o.land ? o.x - R.edge * RAMP_K : o.x;
    ctx.drawImage(pic, Math.round(sx(left)), Math.round(GY - R.feet * RAMP_K), pic.naturalWidth * GSC, pic.naturalHeight * GSC);
    // his landing picture ends exactly as his floor picture 1 does: the next floor tile's own soft start lies over its end, as over every
    // tile's end (cut off there, warm rock met bluish rock in a straight line)
    const g = im('ground1');
    if (o.land && o.end && g) { const b = floorBase(o.end + 2); if (b > o.end - 80) ctx.drawImage(g, 0, 0, G_OV, g.naturalHeight, Math.floor(b - camX), Math.round(GY - GROUND_ROW * GSC), o.end - b, g.naturalHeight * GSC); }
  }
}
// a lava chasm: far below the floor a slow, heaving sea of lava: bright where the surface breaks, dark crust drifting on it,
// bubbles swelling and bursting. It gives its own light (see drawDarkAndGlow)
function drawLavaPits() {
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i]; if (!o.lava) continue;
    const a = sx(Math.max(o.x, W.x - 160)), b = sx(o.x + o.w); if (b < -20 || a > VW + 20 || b - a < 2) continue;   // (its cut end lies deep under the rubble)
    const top = GY + LAVA_D, t = G.t;
    ctx.save(); ctx.beginPath(); ctx.rect(a, GY - 2, b - a, VH - GY + 20); ctx.clip();
    const surf = (x) => { const wx = x + camX; return top + Math.sin(wx * 0.021 + t * 1.3) * 5 + Math.sin(wx * 0.057 - t * 2.1) * 2.5; };
    // heat rising off it, glowing in the dark between the walls
    // the far wall of the chasm: the same rock as the floor's face, going down into the glow (no flat edge at the floor line)
    const g1 = im('ground1');
    if (g1 && !backTall()) {                     // (the tall tunnel picture already has the rock under the floor)
      const tw = Math.round(g1.naturalWidth * GSC), st = groundStep(g1), sy0 = GROUND_ROW + 70, shh = 200, dh = shh * GSC * 0.85;
      for (let i = Math.floor((camX + a) / st) - 1; i <= Math.floor((camX + b) / st) + 1; i++) {
        const gi = im(['ground1', 'ground2', 'ground3'][((i % 3) + 3) % 3]); if (!gi) continue;
        ctx.drawImage(gi, 0, sy0, gi.naturalWidth, shh, Math.floor(i * st * 0.85 - camX * 0.85 + a * 0.15), GY - 6, tw * 0.85 + 1, dh);   // a touch smaller and slower: further away
      }
      ctx.fillStyle = 'rgba(10,5,3,0.45)'; ctx.fillRect(a, GY - 6, b - a, dh + 10);
      deepStones(a - 30, GY - 2, b + 30, GY - 2, Math.floor(o.x), 1); deepStones(a - 30, GY + dh, b + 30, GY + dh, Math.floor(o.x) + 7, 0.9);   // its top and bottom: loose stones, no straight lines (the user)
    }
    const hg = ctx.createLinearGradient(0, GY + 10, 0, top); hg.addColorStop(0, 'rgba(120,30,8,0)'); hg.addColorStop(1, 'rgba(255,110,30,0.6)');
    ctx.fillStyle = hg; ctx.fillRect(a, GY + 10, b - a, top - GY - 10);
    ctx.beginPath(); ctx.moveTo(a - 10, VH + 20);
    for (let x = a - 10; x <= b + 10; x += 8) ctx.lineTo(x, surf(x));
    ctx.lineTo(b + 10, VH + 20); ctx.closePath();
    const lg = ctx.createLinearGradient(0, top - 8, 0, top + 110);
    lg.addColorStop(0, '#fff3b0'); lg.addColorStop(0.07, '#ffc13a'); lg.addColorStop(0.3, '#f26a1c'); lg.addColorStop(0.7, '#a92a0b'); lg.addColorStop(1, '#5a1206');
    ctx.fillStyle = lg; ctx.fill();
    // dark crust plates floating and turning slowly
    for (let k = 0; k < 9; k++) {
      const h = hash(k * 4.1 + o.x * 0.001), wx = o.x + ((h * o.w + t * (14 + h * 18)) % o.w), x = sx(wx); if (x < a - 40 || x > b + 40) continue;
      const y = surf(x) + 5 + h * 8, rw = 18 + h * 30;
      ctx.fillStyle = 'rgba(60,14,4,0.75)'; ctx.beginPath(); ctx.ellipse(x, y, rw, 3 + h * 3, Math.sin(t * 0.4 + k) * 0.08, 0, 6.3); ctx.fill();
      ctx.strokeStyle = 'rgba(255,200,90,0.5)'; ctx.lineWidth = 1; ctx.stroke();
    }
    // bubbles: swell, burst, gone
    for (let k = 0; k < 7; k++) {
      const per = 1.6 + hash(k * 2.7) * 1.4, ph = ((t + hash(k * 9.1) * per) % per) / per, wx = o.x + 30 + hash(k * 3.3 + Math.floor((t + hash(k * 9.1) * per) / per)) * (o.w - 60), x = sx(wx);
      if (x < a || x > b) continue;
      const y = surf(x), r = 3 + ph * 9;
      if (ph < 0.85) { ctx.fillStyle = 'rgba(255,170,60,0.9)'; ctx.beginPath(); ctx.arc(x, y - r * 0.3, r, Math.PI, 0); ctx.fill(); ctx.fillStyle = 'rgba(255,240,170,0.8)'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.6, r * 0.3, 0, 6.3); ctx.fill(); }
      else { ctx.strokeStyle = 'rgba(255,230,150,' + (1 - (ph - 0.85) / 0.15) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r * 0.5, 0, 0, 6.3); ctx.stroke(); }
    }
    ctx.restore();
  }
}
function drawCrate(o) {
  const x = sx(o.x), y = GY - o.h, w = o.w, h = o.h;
  const img = im('crate');
  if (img) { ctx.drawImage(img, x - 2, y - 2, w + 4, h + 6); return; }
}
// part: undefined = the whole cart; 'back' / 'front' = the two halves of an empty cart someone is riding in (the miner is drawn between
// them, so he sits inside it). The halves are img/cartNb|f.png (make_img.ps1 builds them from Art/cart_N_....png + its '_Back side.png');
// they are loaded with the other art (IMG list above: add cart4b/cart4f there when cart 4 is cut). Without them the whole cart is drawn.
function cartHalf(v, k) { return im('cart' + (v + 1) + k); }
const hasHalves = (v) => !!(cartHalf(v, 'b') && cartHalf(v, 'f'));
function cartBlit(o, pic, w, h, rattle) {        // a cart's picture in its place; on the trestle it rides at a height and tilts with the track
  const lift = o.y || 0, a = o.ang || 0;
  if (!lift && Math.abs(a) < 0.002) { ctx.drawImage(pic, sx(o.x) - 8, GY + 2 - h + rattle, w, h); return; }
  ctx.save(); ctx.translate(sx(o.x) - 8 + w / 2, GY + 2 - lift); ctx.rotate(-a); ctx.drawImage(pic, -w / 2, -h + rattle, w, h); ctx.restore();
}
// the trestle: the user's timber towers down into the chasm, the lower deck at floor level, the top track (hills, the big loop, gaps
// with broken rail ends, the section that gives way), the switch with its branch down and its lever, a heap of planks up top, the
// buffer stop at the end of the line
// the rails: the user's rail picture (one straight piece, img/rail.png) laid along any line in straight slices, each turned to the line's
// direction: gentle curves take long slices, tight ones short ones. The picture's sleepers stay put in the world (s0 = distance along the
// track where the line starts)
const RAIL_K = 0.5, RAIL_ROW = 35;                 // world units per picture pixel; the picture row of the front rail's top (where the wheels run)
function railStrip(pts, s0, g) {                   // pts: screen points along the track, in order; g: where to draw (the screen by default)
  g = g || ctx;
  const img = im('rail'); if (!img || pts.length < 2) return;
  const TW = img.naturalWidth, TH = img.naturalHeight, hh = TH * RAIL_K, top = -RAIL_ROW * RAIL_K, m = g.getTransform();
  let i = 0, s = s0;
  while (i < pts.length - 1) {
    const p = pts[i]; let j = i + 1, len = Math.hypot(pts[j][0] - p[0], pts[j][1] - p[1]);
    const a0 = Math.atan2(pts[j][1] - p[1], pts[j][0] - p[0]);
    while (j < pts.length - 1 && len < 190) {      // one slice as long as the line keeps its direction (up to one length of the picture)
      const q = pts[j], r = pts[j + 1]; let d = Math.atan2(r[1] - q[1], r[0] - q[0]) - a0; d -= Math.PI * 2 * Math.round(d / (Math.PI * 2));
      if (Math.abs(d) > 0.05) break;
      len += Math.hypot(r[0] - q[0], r[1] - q[1]); j++;
    }
    const q = pts[j], an = Math.atan2(q[1] - p[1], q[0] - p[0]), c = Math.cos(an), sn = Math.sin(an);
    g.setTransform(m.a * c + m.c * sn, m.b * c + m.d * sn, m.c * c - m.a * sn, m.d * c - m.b * sn, m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f);
    let u = ((s / RAIL_K) % TW + TW) % TW, need = len / RAIL_K, x = 0;
    while (need > 0.01) { const w = Math.min(need, TW - u); g.drawImage(img, u, 0, w, TH, x * RAIL_K - 0.6, top, w * RAIL_K + 1.2, hh); x += w; need -= w; u = 0; }
    s += len; i = j;
  }
  g.setTransform(m);
}
// the loop never changes: its rails are drawn once into a picture of their own (some 90 slices), then that picture is shown every frame
const LOOP_BAKE_K = 1.3;                           // picture pixels per world unit (sharp at the loop's zoom even on big screens)
function loopBake(z) {
  const L = z.up.loop; if (L.bake) return L.bake;
  if (!im('rail')) return null;
  const pad = 32, x0 = L.x - L.R - pad, yTop = L.h + 2 * L.R + pad, w = 2 * (L.R + pad), h = 2 * L.R + 2 * pad + TR_LOOP_D, k = LOOP_BAKE_K;
  const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
  const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0);
  const pts = []; for (let th = 0; th <= Math.PI * 2 + 1e-6; th += Math.PI / 90) { const p = loopPt(L, th); pts.push([p[0] - x0, yTop - p[1]]); }
  railStrip(pts, trArc(z, L.x), g);
  L.bake = { c, x0, yTop, w, h };
  return L.bake;
}
function drawLoopRails(z) {                        // the big loop: the same rail picture bent all the way round
  const B = loopBake(z);
  if (B) ctx.drawImage(B.c, sx(B.x0), sy(B.yTop), B.w, B.h);
}
function railEnds(g0, g1, h0, h1, s0, s1, left, right) {   // broken ends: the rail picture bent down into the gap on both sides
  const A = [], B = [];
  for (let k = 0; k <= 6; k++) { const t = k / 6; A.push([sx(g0 + t * 28), sy(h0 - 34 * t * t)]); B.push([sx(g1 - 26 + t * 26), sy(h1 - 38 * (1 - t) * (1 - t))]); }
  if (left) railStrip(A, s0); if (right) railStrip(B, s1);
}
// where a track leaves the floor's own rails: no straight cut but two points of rail, like the blades of a switch (the sleepers start further on)
function railTips(x, h, s0) {
  const img = im('rail'); if (!img) return;
  const TW = img.naturalWidth, len = 64, X = sx(x) - len, y = sy(h), top = y - RAIL_ROW * RAIL_K; if (X > VW + 10 || X + len < -10) return;
  ctx.save(); ctx.beginPath();
  for (const [r0, r1] of [[2, 14], [33, 46]]) { ctx.moveTo(X, top + (r0 + r1) / 2 * RAIL_K); ctx.lineTo(X + len + 1, top + r0 * RAIL_K); ctx.lineTo(X + len + 1, top + r1 * RAIL_K); ctx.closePath(); }
  ctx.clip(); const u = (((s0 - len) / RAIL_K) % TW + TW) % TW, w = Math.min(len / RAIL_K + 2, TW - u);
  ctx.drawImage(img, u, 0, w, img.naturalHeight, X, top, w * RAIL_K, img.naturalHeight * RAIL_K);
  if (w * RAIL_K < len) ctx.drawImage(img, 0, 0, (len - w * RAIL_K) / RAIL_K + 2, img.naturalHeight, X + w * RAIL_K, top, len - w * RAIL_K + 1, img.naturalHeight * RAIL_K);
  ctx.restore();
}
function trRails(fn, a, b, cut, jit, arc) {        // the rail picture along a height function from a to b, skipping where cut(x): points on a fixed
  let pts = [], s0 = 0;                            // 8-unit grid in the world, one strip per unbroken run
  const flush = () => { if (pts.length > 1) railStrip(pts, s0); pts = []; };
  for (let x = a; x <= b; x = x < b && Math.floor(x / 8) * 8 + 8 > b ? b : Math.floor(x / 8) * 8 + 8) {
    if (cut && cut(x)) { flush(); if (x >= b) break; continue; }
    if (!pts.length) s0 = arc ? arc(x) : x;
    pts.push([sx(x), sy(fn(x) + (jit ? jit(x) : 0))]);
    if (x >= b) break;
  }
  flush();
}
// the flooded shaft, behind him: its back wall and bottom, the flooded roofs coming down into the water, rocks on the bottom
/* ---- (the user 2026-12-11, from his picture) the top of the water seen a little from above: between the floor's edge and
   the waterline a flat strip of water mirrors the mine over it (upside down, squeezed, shaking on the waves: the posts, the lamps'
   light), darker far off, with light ripples drifting on it; the barrel and the crate float on it ---- */
function surfBand(z, L, R) {
  const a = sx(z.x), b = sx(z.x1), t = G.t, yt = GY + 7, ys = sy(z.ws);   // (6 px under the floor's edge: it came right up to the brim, the user)
  const far = (x) => yt + 1.1 * Math.sin((x + camX) * 0.045 + t * 1.9) + 0.7 * Math.sin((x + camX) * 0.12 - t * 1.3);   // its far edge rises and falls a little too
  const x0 = Math.max(L, a + lipAt(z, 0) - 14), x1 = Math.min(R, b - farAt(z, 0) + 14); if (x1 - x0 < 4) return;
  const m = ctx.getTransform(), k = m.a, H = ys - yt + 6, SRC = 240, ST = 2;   // ST: rows per strip (logical units)
  ctx.save(); ctx.beginPath(); ctx.moveTo(x0, far(x0));   // its own shape: from the waving far edge down to the waving waterline
  for (let x = x0; x < x1; x += 8) ctx.lineTo(x, far(x)); ctx.lineTo(x1, far(x1)); for (let x = x1; x > x0; x -= 12) ctx.lineTo(x, ys - waveAt(z, x + camX) + 2); ctx.lineTo(x0, ys - waveAt(z, x0 + camX) + 2); ctx.closePath(); ctx.clip();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const dx0 = Math.floor(k * x0 + m.e), dw = Math.ceil(k * (x1 - x0)) + 2;
  for (let j = 0; j < H; j += ST) {                // row j of the strip mirrors what stands (j / H) * SRC over the floor
    const u = j / H, srcY = yt - 2 - u * SRC, srcH = ST * SRC / H, off = Math.sin(j * 0.9 - t * 2.4) * (1.2 + 2.4 * u) + Math.sin(j * 0.37 + t * 1.3) * 1.5 * u;
    const sY = k * (srcY - srcH) + m.f; if (sY < 0) continue;
    ctx.drawImage(cv, dx0, sY, dw, k * srcH, dx0 + off * k, k * (yt + j) + m.f, dw, k * ST + 0.6);
  }
  ctx.setTransform(m);
  const g = ctx.createLinearGradient(0, yt, 0, ys); g.addColorStop(0, 'rgba(6,22,28,0.5)'); g.addColorStop(0.55, 'rgba(16,56,66,0.3)'); g.addColorStop(1, 'rgba(50,120,135,0.26)');   // the water's own colour over the mirror: deep far off, lighter near
  ctx.fillStyle = g; ctx.fillRect(x0, yt, x1 - x0, H);
  ctx.lineCap = 'round';                           // ripples drifting on it: short light streaks, thinner and closer together far off
  for (let r = 0; r < 7; r++) {
    const v = (r + 0.5) / 7, y = yt + v * v * (ys - yt) + 1, sp = 18 + 40 * v;
    ctx.strokeStyle = 'rgba(200,238,245,' + (0.1 + 0.3 * v) + ')'; ctx.lineWidth = 0.7 + 1.3 * v; ctx.beginPath();
    const sh = camX * 0.9 + t * (8 + r * 3);   // (each streak has its own place, length and gap: no regular dashes)
    for (let i = Math.floor((camX + x0 - sh * 0 - 60) / sp) - 1; i * sp - camX < x1 + sp; i++) {
      const h = hash(i * 1.37 + r * 13.1); if (h < 0.45) continue; const x = i * sp - camX + (hash(i * 2.7 + r) - 0.5) * sp - (t * (8 + r * 3)) % sp, w = sp * (0.4 + 1.2 * (h - 0.45)), yy = y + Math.sin((x + camX) * 0.05 + t * 1.7 + r) * 0.8 * v;
      ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + w / 2, yy - 0.8 - v, x + w, yy);
    }
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
  ctx.restore();
  ctx.strokeStyle = 'rgba(170,215,225,0.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, far(x0) + 0.5); for (let x = x0; x < x1; x += 8) ctx.lineTo(x, far(x) + 0.5); ctx.stroke();   // where it meets the wall
}
function drawWaterBack(z) {
  const a = sx(z.x), b = sx(z.x1); if (b < -40 || a > VW + 40) return;
  const L = Math.max(-20, a), R = Math.min(VW + 20, b), yb = sy(z.wb), yE = VH + 40;
  const gi = [im('ground1'), im('ground2'), im('ground3')], bot = gi[0] ? Math.round(GY - GROUND_ROW * GSC) + gi[0].naturalHeight * GSC - 1 : GY + 200;
  const sa = Math.floor(z.x), sb = Math.floor(z.x1);
  // the back wall: the rock face of the ground pictures (the part under their floor) carried on below the floor line, running into
  // the stone further down; darker than the ground in front (it is further away) and darker the deeper it goes
  ctx.save(); ctx.beginPath(); ctx.rect(L, GY - 4, R - L, yE - GY + 4); ctx.clip();
  const g = ctx.createLinearGradient(0, GY, 0, yb + 40); g.addColorStop(0, '#1e1813'); g.addColorStop(1, '#0c0b0a');
  ctx.fillStyle = g; ctx.fillRect(L - 40, GY - 4, R - L + 80, yE - GY + 6);
  if (gi[0] && gi[1] && gi[2]) {
    const st = groundStep(gi[0]), tw = Math.round(gi[0].naturalWidth * GSC), s0 = GROUND_ROW + 58, sh = gi[0].naturalHeight - s0, dh = sh * GSC;
    for (let i = Math.floor((camX + L) / st) - 1; i * st - camX < R + st; i++) { const k = ((i % 3) + 3) % 3; ctx.drawImage(gi[k], 0, s0, gi[k].naturalWidth, sh, Math.floor(i * st - camX), GY - 4, tw + 1, dh); }
  }
  deepFill(L - 40, R + 40, GY + 40, yE, 1, 60);
  const dk = ctx.createLinearGradient(0, GY, 0, yb); dk.addColorStop(0, 'rgba(6,5,4,0.1)'); dk.addColorStop(1, 'rgba(5,5,6,0.36)');
  ctx.fillStyle = dk; ctx.fillRect(L - 40, GY - 4, R - L + 80, yE - GY + 6);
  ctx.restore();
  // the floor of the pool and the rock under it: the front rock again, as beside the pool (it joins up with it); its top and the
  // pool's side walls are loose stones (ragged, no straight line)
  if (!z.deep) deepFill(L, R, yb + 2, yE, 1, 0);
  else {                                           // with the deep under the shelf: the bottom follows it down
    const D = z.deep, yd = sy(D.y), dg = ctx.createLinearGradient(0, yb, 0, yd); dg.addColorStop(0, 'rgba(2,4,6,0)'); dg.addColorStop(1, 'rgba(2,4,6,0.5)');
    ctx.fillStyle = dg; ctx.fillRect(Math.max(L, sx(D.a)), yb, Math.min(R, sx(D.b)) - Math.max(L, sx(D.a)), yd - yb + 4);
    ctx.save(); ctx.beginPath(); ctx.moveTo(L, yE); for (let x = L; x < R; x += 14) ctx.lineTo(x, sy(bedAt(z, x + camX)) + 2); ctx.lineTo(R, sy(bedAt(z, R + camX)) + 2); ctx.lineTo(R, yE); ctx.closePath(); ctx.clip();
    deepFill(L, R, Math.min(yb, yd) + 2, yE, 1, 0); ctx.restore();
  }
  underPano(z, L, R);
  { const ip = im('underwater'), K = (z.ws - z.wb) / UW_FL, cut = ip ? (ip.naturalHeight - UW_FL) * K - 6 : 0;   // the rock under the bottom: tinted like the picture's water (it was brown against the blue-green)
    ctx.save(); ctx.beginPath(); ctx.moveTo(L, VH + 60); for (let x = L; x < R; x += 14) ctx.lineTo(x, sy(bedAt(z, x + camX)) + cut); ctx.lineTo(R, sy(bedAt(z, R + camX)) + cut); ctx.lineTo(R, VH + 60); ctx.closePath(); ctx.clip();
    const tg = ctx.createLinearGradient(0, sy(z.wb), 0, VH); tg.addColorStop(0, 'rgba(14,48,56,0.55)'); tg.addColorStop(1, 'rgba(6,22,28,0.7)'); ctx.fillStyle = tg; ctx.fillRect(L, 0, R - L, VH + 60); ctx.restore(); }
  if (a > -60) deepStones(a + 6, GY + 52, a + 6, yb, sa, 1);   // (from below the floor: a stone above it would look like something to jump)
  if (b < VW + 60) deepStones(b - 6, GY + 52, b - 6, yb, sb, 1);
  if (0) for (const r of z.rocks) { const x = sx(r.x); if (x < -100 || x > VW + 100) continue; rockSpr(ctx, 'b', (r.seed * 255) | 0, x, sy(r.y), r.r * 2.3, r.seed * 6, r.seed > 0.5); }
  for (const s of z.sink) { const x = sx(s.x); if (x < -80 || x > VW + 80) continue; rockSpr(ctx, s.k, s.i, x, sy(s.y), s.size, s.rot, s.flip); }   // the collapse's stones that went into the water (behind the water: it tints them)
  if (z.roof) drawSunkBack(z);
  surfBand(z, L, R);
  const rk = im('rock10');
  if (rk) for (const c of z.ceil) {                // the rock he swims under: the user's picture, as it is, hung from the roof (what would stick out above it is left off behind the roof's edge)
    const x = sx(c.x0), w = RK10.w * c.k, off = Math.max(0, c.top - (CEIL + 28)) / c.k; if (x + w < -20 || x > VW + 20) continue;
    const q = ctx.imageSmoothingQuality; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(rk, 0, off, RK10.w, RK10.h - off, x, sy(c.top - off * c.k), w, (RK10.h - off) * c.k); ctx.imageSmoothingQuality = q;
    wetOver(z, x, x + w, sy(z.ws) - 70, sy(c.y) + 6, (g) => g.drawImage(rk, 0, off, RK10.w, RK10.h - off, x, sy(c.top - off * c.k), w, (RK10.h - off) * c.k));   // wet at the waterline
  }
  drawBubbles(z, true);
}
/* ---- the sunken mine (buildEvent 'water', the user 2026-12-08): behind him its posts and cap beams, the old track, overturned carts,
   lanterns still glimmering, the shelf of rock, crystals glowing in the deep, the crack the air pours out of; in front of him its roof
   (drawSunkRoof). Stand-ins drawn from the game's own pictures until the user paints the new ones ---- */
// (2026-12-11) the bottom of the pool packed with big broken rocks (the user: like the big stones of the wall), not the thin row of small ones
// (2026-12-11) the user's underwater picture (Art/Under Water.png -> img/underwater.png) behind the water, from the surface
// down past the bottom: its floor (row UW_FL) lies on the bottom of the pool; mirrored every other repeat so the joins don't show.
// Where the bottom goes down (the deep under the shelf) it slides down with it in narrow strips; above them, its own dark colour
const UW_FL = 275; let uwTop = null;
// (the user 2026-12-11) everything that goes into the water and is not the background is wet: darker at the waterline, its top
// edge ragged (higher here, lower there) and moving with the waves; under water a little darker still. wetFill paints the band on g
// (logical screen units) over screen x xa..xb; wetOver lays it only on the object draw(g) draws (its own shape), over what is there
const WET_C = 'rgba(9,10,10,';
function wetFill(g, z, xa, xb) {
  const ys = sy(z.ws), bot = ys + 700;   // (still: the rock is wet already, the mark does not follow the waves, the user)
  const gr = g.createLinearGradient(0, ys - 60, 0, ys + 80); gr.addColorStop(0, WET_C + '0.42)'); gr.addColorStop(0.35, WET_C + '0.62)'); gr.addColorStop(1, WET_C + '0.5)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(xa, bot);
  for (let x = xa; ; x += 6) { const X = Math.min(x, xb), wx = X + camX, n = 0.5 + 0.3 * Math.sin(wx * 0.031) + 0.2 * Math.sin(wx * 0.093 + 1.7); g.lineTo(X, ys - 12 - 40 * n); if (X >= xb) break; }
  g.lineTo(xb, bot); g.closePath(); g.fill();
}
let wetCv = null, wetG = null;
function wetOver(z, x0, x1, y0, y1, draw, fill) {
  const m = ctx.getTransform(), k = m.a; x0 = Math.max(x0, -20); x1 = Math.min(x1, VW + 20); if (x1 <= x0 || y1 <= y0) return;
  const W = Math.ceil((x1 - x0) * k), H = Math.ceil((y1 - y0) * k); if (W < 1 || H < 1) return;
  if (!wetCv) { wetCv = document.createElement('canvas'); wetG = wetCv.getContext('2d'); }
  if (wetCv.width < W || wetCv.height < H) { wetCv.width = Math.max(wetCv.width, W); wetCv.height = Math.max(wetCv.height, H); }
  const g = wetG; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); draw(g);
  g.globalCompositeOperation = 'source-in'; if (fill) fill(g); else wetFill(g, z, x0, x1); g.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(wetCv, 0, 0, W, H, Math.round(m.a * x0 + m.e), Math.round(m.d * y0 + m.f), W, H); ctx.restore();
}
function underPano(z, L, R) {
  const img = im('underwater'); if (!img) return;
  const IW = img.naturalWidth, IH = img.naturalHeight, K = (z.ws - z.wb) / UW_FL, TW = IW * K;
  if (!uwTop) { try { const c = document.createElement('canvas'); c.width = 64; c.height = 4; const g = c.getContext('2d'); g.drawImage(img, 0, 0, IW, 12, 0, 0, 64, 4); const d = g.getImageData(0, 0, 64, 4).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; uwTop = 'rgb(' + (r / n | 0) + ',' + (gg / n | 0) + ',' + (b / n | 0) + ')'; } catch (e) { uwTop = '#0c1a1d'; } }
  const piece = (ti, s0, s1, dy) => {               // source columns s0..s1 of repeat ti, its floor dy lower than the pool's
    const x0 = sx(z.x + ti * TW), y = sy(z.ws) + dy;
    if (!(ti & 1)) { ctx.drawImage(img, s0, 0, s1 - s0, IH, x0 + s0 * K, y, (s1 - s0) * K + 0.6, IH * K); return; }
    ctx.save(); ctx.translate(x0 + (IW - s0) * K, 0); ctx.scale(-1, 1); ctx.drawImage(img, s0, 0, s1 - s0, IH, -0.3, y, (s1 - s0) * K + 0.6, IH * K); ctx.restore();
  };
  const src = (wx) => { const rel = wx - z.x, ti = Math.floor(rel / TW), u = (rel - ti * TW) / K; return [ti, ti & 1 ? IW - u : u]; };
  const D = z.deep, da = D ? sx(D.a) : 1e9, db = D ? sx(D.b) : -1e9;
  const flat = (a, b) => {                          // whole repeats at the pool's own depth
    a = Math.max(a, L); b = Math.min(b, R); if (b <= a) return;
    for (let ti = Math.floor((a + camX - z.x) / TW); ti * TW + z.x - camX < b; ti++) {
      const t0 = sx(z.x + ti * TW), p = Math.max(a, t0), q = Math.min(b, t0 + TW); if (q <= p) continue;
      let s0 = (p - t0) / K, s1 = (q - t0) / K; if (ti & 1) { const m = s0; s0 = IW - s1; s1 = IW - m; }
      piece(ti, Math.max(0, s0), Math.min(IW, s1), 0);
    }
  };
  flat(L, da); flat(db, R);
  // over the deep: strips following the bottom down (narrow on its slopes, wide where it is flat)
  for (let x = Math.max(L, da), ST; x < Math.min(R, db); x += ST) {
    const wq = x + camX; ST = (wq < D.a + WT.SLOPE + 10 || wq > D.b - WT.SLOPE - 10) ? 2 : Math.min(30, Math.min(R, db) - x);
    const wx = x + camX, dy = sy(bedAt(z, wx)) - sy(z.wb), [ti, s] = src(wx), w = ST / K;
    if (dy > 0) { ctx.fillStyle = uwTop; ctx.fillRect(x, sy(z.ws) - 2, ST + 0.6, dy + 2); }
    if (ti & 1) piece(ti, Math.max(0, s - w), s, dy); else piece(ti, s, Math.min(IW, s + w), dy);
  }
}
function bigBed(z, L, R, off, seed, front) {
  if (!im('rocks')) return; const CW = 70, yE = VH + 60;
  for (let i = Math.floor((camX + L - 140) / CW); i * CW - camX < R + 140; i++) {
    const wx = i * CW; if (wx < z.x + 10 || wx > z.x1 - 10) continue;
    const yt = sy(bedAt(z, wx)) + off;
    for (let r = 0; r < (front ? 1 : 9); r++) {
      const h = hash(i * 2.71 + r * 3.3 + seed * 0.1), h2 = hash(i * 0.91 + r * 7.7 + seed * 0.3), y = yt + r * 72 + (h2 - 0.5) * 22; if (y > yE + 90) break;
      rockSpr(ctx, h2 < 0.6 ? 'b' : 'c', (i * 7 + r * 13 + seed) & 255, sx(wx + (h - 0.5) * 34), y, (front ? 100 : 130) + h2 * 70, h * 6.3, h > 0.5);
    }
  }
}
function bedLine(z, a, b, off, seed) {             // loose stones along the bottom from world x a to b, its slopes included (y off on the screen)
  const d = z.deep, yb = sy(z.wb) + off;
  if (!d) { stoneRow(a, b, yb, seed, 1); return; }
  const ys = sy(d.y) + off, S = WT.SLOPE;
  stoneRow(a, d.a + 20, yb, seed, 1); stoneRow(d.a + S, d.b - S, ys, seed + 3, 1); stoneRow(d.b - 20, b, yb, seed + 5, 1);
  for (const [p, q] of [[d.a, d.a + S], [d.b - S, d.b]]) for (let k = 0; k < 4; k++) { const u = p + (q - p) * k / 4, v = p + (q - p) * (k + 1) / 4; if (sx(v) < -80 || sx(u) > VW + 80) continue; deepStones(sx(u), sy(bedAt(z, u)) + off, sx(v), sy(bedAt(z, v)) + off, seed + k * 11, 1); }
}
function drawSunkBack(z) {
  const L = -60, R = VW + 60, vis = (x, m) => sx(x) > L - (m || 0) && sx(x) < R + (m || 0), th = 20;
  for (const r of z.rail) if (r[1] > camX - 100 && r[0] < camX + VW + 100) trRails(() => r[2] + 14, r[0], r[1]);   // the old track on the bottom
  if (0) for (const p of z.posts) {                       // timber posts up to the roof (broken ones lean and stop short); a cap beam on them
    if (!vis(p.x, 120)) continue;
    const sh = shelfAt(z, p.x), runs = sh ? [[sh[0], z.ry], [bedAt(z, p.x), sh[1]]] : [[bedAt(z, p.x), z.ry]];
    for (const [y0, y1] of runs) {
      const broke = p.k < 0.22, top = broke ? y0 + (y1 - y0) * 0.55 : y1, x0 = sx(p.x), lean = p.lean + (broke ? 0.18 : 0);
      timber(x0, sy(y0) + 6, x0 + (top - y0) * Math.sin(lean), sy(top), th, p.x * 0.013, false, broke);
    }
    if (p.k >= 0.22) timber(sx(p.x) - 70, sy(z.ry) + 8, sx(p.x) + 70, sy(z.ry) + 8, 17, p.x * 0.029, p.k > 0.7, p.k < 0.4);
  }
  for (const c of z.carts) {                       // overturned carts on the bottom
    const img = im('cart' + (c.v + 1)); if (!img || !vis(c.x, 200)) continue;
    const w = img.naturalWidth * c.k, h = img.naturalHeight * c.k, rest = (Math.abs(Math.cos(c.rot)) * h + Math.abs(Math.sin(c.rot)) * w) / 2 * 0.86;
    ctx.save(); ctx.translate(sx(c.x), sy(c.y + rest)); ctx.rotate(c.rot); ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
  }
  const ci = im('crystals');
  if (ci) for (const c of z.crys) {                // crystals in the deep, on the bottom and hanging from the shelf
    if (!vis(c.x, 150)) continue; const [ax, ay, w, h, base, fx] = CRY[c.ci], k = c.h / h;
    ctx.save(); ctx.translate(sx(c.x), sy(c.y)); if (c.up) ctx.scale(1, -1); ctx.drawImage(ci, ax, ay, w, h, -fx * k, -base * k, w * k, h * k); ctx.restore();
  }
  const li = im('lantern');
  if (li) for (const l of z.lamps) {               // lanterns on the cap beams, still glimmering
    if (!vis(l.x, 80)) continue; const wd = 46, ht = li.height * wd / li.width, sw = Math.sin(G.t * 0.9 + l.ph) * 0.05;
    ctx.save(); ctx.translate(sx(l.x), sy(z.ry) + 4); ctx.rotate(sw); ctx.drawImage(li, -0.505 * wd, 0, wd, ht); ctx.restore();
  }
  if (z.gey && vis(z.gey.x, 120)) {                // the crack the air pours out of
    const x = sx(z.gey.x), y = sy(z.wb) + 4;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.32); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 70); g.addColorStop(0, 'rgba(0,0,0,0.95)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(-70, -70, 140, 140); ctx.restore();
    deepStones(x - 90, y - 6, x - 40, y - 10, 41, 1); deepStones(x + 40, y - 10, x + 90, y - 6, 43, 1);
  }
}
function lampFlickOf(l) { return 0.55 + 0.25 * Math.sin(G.t * 7 + l.ph) * Math.sin(G.t * 2.3 + l.ph * 2) + (hash(Math.floor(G.t * 12) + l.ph) < 0.08 ? -0.4 : 0); }
const ROCK_SHADE = 'rgba(9,7,6,0.62)', ROCK_SEA = 'rgba(12,44,58,0.34)';   // the sunken mine's rock in front of him: darker than the wall behind (it is solid), and under water tinted
function drawSunkRoof(z) {                         // the roof over the sunken mine and the shelf, in front of him: the deep rock, its edges ragged stones
  if (!z.roof) return;
  const L = -60, R = VW + 60, vis = (x, m) => sx(x) > L - (m || 0) && sx(x) < R + (m || 0);
  const s = z.shelf;
  if (s && sx(s.b) > L && sx(s.a) < R) {           // the shelf: a slab of the deep rock with ragged stone edges
    ctx.save(); ctx.beginPath();
    for (let x = s.a - 20; x <= s.b + 20; x += 16) { const q = shelfAt(z, Math.min(x, s.b + 19.9)); if (q) ctx.lineTo(sx(x), sy(q[0])); }
    for (let x = s.b + 20; x >= s.a - 20; x -= 16) { const q = shelfAt(z, Math.max(x, s.a - 19.9)); if (q) ctx.lineTo(sx(x), sy(q[1])); }
    ctx.closePath(); ctx.clip(); deepFill(sx(s.a - 20), sx(s.b + 20), sy(s.top) - 4, sy(s.bot) + 4, 1, 0); ctx.fillStyle = ROCK_SHADE; ctx.fillRect(sx(s.a - 20), sy(s.top) - 4, sx(s.b + 20) - sx(s.a - 20), sy(s.bot) - sy(s.top) + 8); ctx.fillStyle = ROCK_SEA; ctx.fillRect(sx(s.a - 20), sy(s.top) - 4, sx(s.b + 20) - sx(s.a - 20), sy(s.bot) - sy(s.top) + 8); ctx.restore();
    stoneRow(s.a + 30, s.b - 30, sy(s.top) + 6, 17, 1); stoneRow(s.a + 30, s.b - 30, sy(s.bot) - 4, 29, 1);   // (world-anchored: stones laid from the screen's edge slid along with the camera, the user)
    for (const e of [s.a, s.b]) if (vis(e, 80)) deepStones(sx(e), sy(s.top) + 10, sx(e), sy(s.bot) - 10, e % 53, 1);
  }

  for (const r of z.roof) {
    const a = r.a - ROOF_X, b = r.b + ROOF_X; if (sx(b) < -40 || sx(a) > VW + 40) continue;
    const p0 = Math.max(a, camX - 60), p1 = Math.min(b, camX + VW + 60);
    ctx.save(); ctx.beginPath(); ctx.moveTo(sx(p0), GY - 6);
    for (let x = p0; x < p1; x += 12) ctx.lineTo(sx(x), sy(roofUnder(z, x)));
    ctx.lineTo(sx(p1), sy(roofUnder(z, p1))); ctx.lineTo(sx(p1), GY - 6); ctx.closePath(); ctx.clip();
    deepFill(sx(p0), sx(p1), GY - 8, sy(z.ry) + 6, 1, 0);
    ctx.fillStyle = ROCK_SHADE; ctx.fillRect(sx(p0), GY - 8, sx(p1) - sx(p0), sy(z.ry) - GY + 16);
    ctx.fillStyle = ROCK_SEA; ctx.fillRect(sx(p0), sy(z.ws), sx(p1) - sx(p0), sy(z.ry) - sy(z.ws) + 8);
    ctx.restore();
    stoneRow(a + 30, b - 30, GY - 2, (Math.floor(r.a) % 71) + 5, 1);   // its top: rubble along the floor line
    stoneRow(r.a + 20, r.b - 20, sy(z.ry) - 2, (Math.floor(r.a) % 61) + 9, 1);   // its underside (world-anchored, not from the screen's edge)
    for (const [u, v] of [[a, r.a + 50], [r.b - 50, b]]) if (sx(v) > -80 && sx(u) < VW + 80) { const f = u === a; deepStones(sx(f ? u + 8 : u), sy(roofUnder(z, f ? u + 8 : u)) - 4, sx(f ? v : v - 8), sy(roofUnder(z, f ? v : v - 8)) - 4, (Math.floor(u) % 37) + 3, 1); }
  }
}
function waterStops(g) { g.addColorStop(0, 'rgba(40,110,130,0.38)'); g.addColorStop(0.4, 'rgba(18,60,80,0.52)'); g.addColorStop(1, 'rgba(4,16,24,0.62)'); }
function waterEnd() {                              // the end of the water at a wall: its colours down the height, fading out sideways (left to right it comes in)
  if (BAKED.waterEnd) return BAKED.waterEnd;
  const W = 84, H = 216, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');   // (8 units above the surface, 390 of water, 34 below the floor line: half size)
  const v = g.createLinearGradient(0, 4, 0, 199); waterStops(v); g.fillStyle = v; g.fillRect(0, 0, W, H);
  const f = g.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, 'rgba(0,0,0,' + ease(i / 8) + ')');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = f; g.fillRect(0, 0, W, H);
  return (BAKED.waterEnd = c);
}
// in front of him: the water itself (he shows through it, bluer and darker the deeper), the moving surface, floating logs, bubbles
/* ---- (the user 2026-12-11) the near side of the pool follows the cave, not a straight upright line: the rock bulges out
   into the water under the surface, goes back in, and comes out again at the bottom. lipAt: how far it reaches past z.x at a depth
   dd under the surface (world units, plus a little roughness); drawn over the water (wet, a little tinted), and he is eased off it ---- */
const LIP = [[0, 80], [22, 118], [64, 114], [120, 76], [180, 44], [250, 34], [320, 40], [372, 84], [410, 150], [560, 215], [900, 235]];   // (never under ~30: the water's own fade into the wall is hidden behind it, its upright line showed)
// the far end the same way (the user 2026-12-11), its own shape: narrow at the top, where he climbs out onto the edge, bulging below
const LIP_FAR = [[0, 22], [55, 26], [110, 92], [170, 122], [240, 84], [300, 62], [360, 104], [430, 165], [900, 195]];
function farAt(z, dd) { return lipAt(z, dd, LIP_FAR, 77); }
function lipAt(z, dd, Q = LIP, sd = 0) {
  let i = 0; while (i < Q.length - 2 && dd > Q[i + 1][0]) i++;
  const [d0, w0] = Q[i], [d1, w1] = Q[i + 1], u = clamp((dd - d0) / (d1 - d0), 0, 1), e = u * u * (3 - 2 * u);
  return Math.max(0, lerp(w0, w1, e) + (Q === LIP || dd > 60 ? 1 : dd / 60) * (9 * Math.sin(dd * 0.083 + z.x * 0.01 + sd) + 5 * Math.sin(dd * 0.21 + 1.3 + sd)));
}
function drawLip(z) {                               // the water layer cut along the cave's shape: past the cut the rock beside the pool goes on, as it is (no stones added: the user)
  const a = sx(z.x), ys = sy(z.ws), yE = VH + 40, ga = ctx.globalAlpha;
  if (a < VW + 20 && a + 280 > -20) for (let k = 5; k >= 0; k--) {                   // a soft edge: the rock fades out over ~18 px into the water, no hard line
    ctx.save(); ctx.beginPath(); ctx.moveTo(a - 30, ys - 3);
    for (let dd = 0; ys + dd < yE; dd += 10) ctx.lineTo(a + lipAt(z, dd) + k * 3.5 - 9, ys + dd);
    ctx.lineTo(a - 30, yE); ctx.closePath(); ctx.clip();
    ctx.globalAlpha = ga * (k === 0 ? 1 : 0.3); deepFill(a - 30, a + 300, ys - 3, yE, 1, 0); ctx.restore();
  }
  const b = sx(z.x1); if (b > -20 && b - 280 < VW + 20) for (let k = 5; k >= 0; k--) {   // the far end, mirrored
    ctx.save(); ctx.beginPath(); ctx.moveTo(b + 30, ys - 3);
    for (let dd = 0; ys + dd < yE; dd += 10) ctx.lineTo(b - farAt(z, dd) - k * 3.5 + 9, ys + dd);
    ctx.lineTo(b + 30, yE); ctx.closePath(); ctx.clip();
    ctx.globalAlpha = ga * (k === 0 ? 1 : 0.3); deepFill(b - 300, b + 30, ys - 3, yE, 1, 0); ctx.restore();
  }
  ctx.globalAlpha = ga;
}
function drawWaterFront(z) {
  const a = sx(z.x), b = sx(z.x1); if (b < -40 || a > VW + 40) return;
  const L = Math.max(-20, a), R = Math.min(VW + 20, b), ys = sy(z.ws), yb = sy(z.wb), t = G.t;
  const surf = (x) => ys - waveAt(z, x + camX) + Math.sin((x + camX) * 0.03 + t * 2.2) * 2.2 + Math.sin((x + camX) * 0.011 - t * 1.3) * 3;
  const g = ctx.createLinearGradient(0, ys, 0, yb); waterStops(g);
  for (const l of z.logs) {                         // the floating barrel and crate, bobbing and rocking on the waves; drawn first, so the water
    const x = sx(l.x), w = l.w, pic = im(FLOAT[l.k] ? FLOAT[l.k].img : 'float_box'); if (!pic || x > VW + 40 || x + w < -40) continue;   // over them tints what is under it
    const bob = Math.sin(t * 1.6 + l.x * 0.01) * 2.5 - waveAt(z, l.x + w / 2), rot = Math.sin(t * 1.1 + l.x) * 0.04 - Math.atan((waveAt(z, l.x + w) - waveAt(z, l.x)) / Math.max(40, w)) * 0.8;
    ctx.save(); ctx.translate(x + w / 2, ys + bob - l.h / 2 + l.d); ctx.rotate(rot); ctx.drawImage(pic, -w / 2, -l.h / 2, w, l.h); ctx.restore();
    const fr = (g) => { g.translate(x + w / 2, ys + bob - l.h / 2 + l.d); g.rotate(rot); };
    wetOver(z, x - 30, x + w + 30, ys - l.h - 30, ys + l.d + 40, (g) => { g.save(); fr(g); g.drawImage(pic, -w / 2, -l.h / 2, w, l.h); g.restore(); },
      (g) => { g.save(); fr(g); const yw = l.h / 2 - l.d, gr = g.createLinearGradient(0, yw - 30, 0, l.h / 2); gr.addColorStop(0, WET_C + '0.45)'); gr.addColorStop(0.4, WET_C + '0.62)'); gr.addColorStop(1, WET_C + '0.55)');   // wet below where it floats, on the thing itself: it rocks with it, the waves do not move it
        g.fillStyle = gr; g.beginPath(); g.moveTo(-w, l.h); for (let xx = -w / 2 - 4; xx <= w / 2 + 4; xx += 5) g.lineTo(xx, yw - 12 - 18 * hash(Math.round(xx / 5) * 1.7 + l.x * 0.01)); g.lineTo(w, l.h); g.closePath(); g.fill(); g.restore(); });   // wet
  }
  // the water body, melting away at both ends into the rock walls (one smooth fade, no steps: they showed as upright lines), down to the
  // stones on the bottom, which are laid over its lower edge (it ended in a straight line)
  const yB = yb + 600, FADE = 84, m = ctx.getTransform(), px = (x) => (Math.round(m.a * x + m.e) - m.e) / m.a, wA = a + 2, wB = b - 2;   // (px: whole screen pixels, or the joins would show as faint lines)
  const body = (x0, x1) => { ctx.beginPath(); ctx.moveTo(x0, yB); for (let x = x0; x < x1; x += 12) ctx.lineTo(x, surf(x)); ctx.lineTo(x1, surf(x1)); ctx.lineTo(x1, yB); ctx.closePath(); };
  { const x0 = px(Math.max(L, wA)), x1 = px(Math.min(R, wB));   // (the near end needs no fade, the cut along the cave covers it; its join showed as an upright line)
    if (x1 > x0) { ctx.fillStyle = g; body(x0, x1); ctx.fill(); } }
  if (z.deep) { const D = z.deep, p = Math.max(L, sx(D.a)), q = Math.min(R, sx(D.b)); if (q > p) {   // the deep under the shelf: darker still
    const dg = ctx.createLinearGradient(0, yB, 0, sy(D.y) + 34); dg.addColorStop(0, 'rgba(4,16,24,0.62)'); dg.addColorStop(1, 'rgba(2,8,14,0.8)');
    ctx.fillStyle = dg; ctx.beginPath(); ctx.moveTo(px(p), yB); for (let x = p; x < q; x += 12) ctx.lineTo(x, sy(bedAt(z, x + camX)) + 34); ctx.lineTo(px(q), sy(bedAt(z, q + camX)) + 34); ctx.lineTo(px(q), yB); ctx.closePath(); ctx.fill(); } }
  const E = waterEnd(), T = ys - 8;
  for (const [x0, fl] of []) {   // (no fade at the far end either, the cut along the cave covers it)
    if (x0 > VW + 10 || x0 + FADE < -10) continue;
    const e0 = fl > 0 ? x0 : px(x0), e1 = fl > 0 ? px(x0 + FADE) : x0 + FADE;
    ctx.save(); body(e0, e1); ctx.clip(); ctx.translate(fl > 0 ? x0 : x0 + FADE, T); ctx.scale(fl, 1); ctx.drawImage(E, 0, 0, FADE, yB - T); ctx.restore();
  }
  { const sg = ctx.createLinearGradient(wA, 0, wA + FADE, 0), eg = ctx.createLinearGradient(wB - FADE, 0, wB, 0); sg.addColorStop(0, 'rgba(170,220,235,0)'); sg.addColorStop(1, 'rgba(170,220,235,0.55)'); eg.addColorStop(0, 'rgba(170,220,235,0.55)'); eg.addColorStop(1, 'rgba(170,220,235,0)');
    ctx.lineWidth = 2;
    for (const [x0, x1, col] of [[wA, wA + FADE, sg], [wA + FADE, wB - FADE, 'rgba(170,220,235,0.55)'], [wB - FADE, wB, eg]]) { const p = Math.max(L, x0), q = Math.min(R, x1); if (q - p < 1) continue; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(p, surf(p)); for (let x = p + 12; x < q; x += 12) ctx.lineTo(x, surf(x)); ctx.lineTo(q, surf(q)); ctx.stroke(); } }
  if (z.wv && z.wv.act > 0) {                     // foam on the crests of the waves
    ctx.lineCap = 'round';
    for (let x = Math.ceil(L / 10) * 10; x < R; x += 10) { const h = waveAt(z, x + camX); if (h < 3) continue; ctx.strokeStyle = 'rgba(236,248,252,' + Math.min(0.8, (h - 3) / 10) + ')'; ctx.lineWidth = 2 + Math.min(5, (h - 3) * 0.4); ctx.beginPath(); ctx.moveTo(x - 5, surf(x - 5) + 1); ctx.lineTo(x + 5, surf(x + 5) + 1); ctx.stroke(); }
    ctx.lineCap = 'butt';
  }
  for (const c of z.cur) {                          // the current: streaks drifting back along the surface
    const ca = sx(c[0]), cb = sx(c[1]); if (cb < 0 || ca > VW) continue;
    ctx.strokeStyle = 'rgba(190,230,240,0.22)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) { const p = ((t * 0.6 + i / 9) % 1), x = cb - p * (cb - ca), y = ys + 14 + (i % 3) * 22; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26, y); ctx.stroke(); }
  }
  drawSunkRoof(z);
  drawBubbles(z, false);
  drawLip(z);
   // the stones of the bottom nearest to us: over the water's lower edge
  drawSplash(z);
}
/* ---- the timber work of a trestle, all of it from the user's two towers (2026-12-01, the user: the stands stood unnaturally under the
   sloping rails, the lower track had nothing under it, it needed far more care). The towers go up to the rails and their posts are cut
   along the rails' shape, under a cap beam that lies along the slope; under the sleepers of both tracks runs a line of beams; braces
   go from the posts up to it. Every main tower carries the lower track too (its own cap at that height); smaller, darker ones stand
   between them under the lower track. The beams are the towers' own cap beams (img/beam1, beam2, _tools/make_trestle.js) ---- */
const TW_W = 150, STR_Y = 24, STR_TH = 19, CAP_Y = 43, CAP_TH = 21;   // a tower's width; below the rail line: the middle of the line of beams and of the cap beams, and their thickness
function timber(x0, y0, x1, y1, th, seed, e0, e1) {   // one beam between two screen points (its middle line); e0 / e1: that end shows its own torn end
  const h = hash(seed * 1.37 + 0.3), name = h < 0.5 ? 'beam1' : 'beam2', sh = hash(seed * 2.71 + 1.1), pic = sh < 0.4 ? im(name) : shadeOf(name, sh < 0.75 ? 0.16 : 0.3, '#0a0503');
  if (!pic) return;
  const pw = pic.naturalWidth || pic.width, ph = pic.naturalHeight || pic.height, len = Math.hypot(x1 - x0, y1 - y0), k = th / ph, need = len / k;
  if (need > pw * 1.5) { const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, o = 6 / len; timber(x0, y0, xm + (x1 - x0) * o, ym + (y1 - y0) * o, th, seed + 0.37, e0, false); timber(xm - (x1 - x0) * o, ym - (y1 - y0) * o, x1, y1, th, seed + 0.71, false, e1); return; }
  const w = Math.min(need, pw), s0 = e0 ? 0 : e1 ? pw - w : (pw - w) * hash(seed * 3.9 + 2.2), c = (x1 - x0) / len, n = (y1 - y0) / len;
  ctx.transform(c, n, -n, c, x0, y0); ctx.drawImage(pic, s0, 0, w, ph, 0, -th / 2, len, th); ctx.transform(c, -n, n, c, -(c * x0 + n * y0), n * x0 - c * y0);   // (turned back: no getTransform)
}
function stringer(fn, a, b, cuts, seed) {          // the line of beams under a track from world x a to b, along height fn, broken at the cuts
  let runs = [[a, b]]; for (const [p, q] of cuts) runs = runs.flatMap(([x, y]) => q <= x || p >= y ? [[x, y]] : [[x, p + 9], [q - 9, y]]).filter(([x, y]) => y - x > 6);
  const JL = 94, L = camX - 120, R = camX + VW + 120;
  for (const [p, q] of runs) {
    if (q < L || p > R) continue;
    const j = (i) => i * JL + (hash(i * 3.3 + seed) - 0.5) * 30;   // where one beam ends and the next begins
    for (let i = Math.floor(Math.max(p, L) / JL) - 1; i * JL < Math.min(q, R) + JL; i++) {
      const x0 = Math.max(p, j(i)), x1 = Math.min(q, j(i + 1)); if (x1 - x0 < 3) continue;
      const jit = (hash(i * 7.7 + seed) - 0.5) * 3;
      timber(sx(x0 - (x0 > p ? 4 : 0)), sy(fn(x0)) + STR_Y + jit, sx(x1 + (x1 < q ? 4 : 0)), sy(fn(x1)) + STR_Y + jit, STR_TH, i * 1.91 + seed, x0 <= p + 0.5, x1 >= q - 0.5);
    }
  }
}
function trTowers(z) {                             // evenly spaced, nearly upright (they used to lean every which way); between them the small ones under the lower track
  if (z.towers) return z.towers;
  const T = [], L = z.up.loop; let k = 0;
  for (let x = z.x + 92; x < z.x1 - 30; k++) {
    const h = (i) => hash(z.seed * 97 + k * 13.1 + i * 1.7), step = 318 + 30 * h(7);
    T.push({ x, lean: (h(1) - 0.5) * 0.028, ws: 0.94 + 0.14 * h(3), shade: h(4), ph: h(5) * 6.3, tall: h(6) < 0.6, k });
    if (x + step * 0.5 < z.x1 - 40) T.push({ x: x + step * (0.47 + 0.06 * h(8)), lean: (h(9) - 0.5) * 0.03, ws: 0.7 + 0.06 * h(2), shade: 0.9, ph: h(5) * 5 + 1, tall: h(6) >= 0.5, low: true, k: k + 500 });
    x += step;
  }
  if (L) for (const q of [-1, 1]) T.push({ x: L.x + q * L.R * 0.69, lean: 0, ws: 0.84, shade: 0.9, ph: q, tall: true, ring: true, k: 900 + q });   // two behind, under the big loop's sides
  return (z.towers = T);
}
// a tower whose posts are cut along a line: cut(dx) = the screen y it ends at, dx from its middle; y1 = its foot
function drawTower(T, x, cut, y1, cartD) {
  const W = TW_W * T.ws; let yTop = 1e9; const pts = [];
  for (let dx = -W / 2 - 16; dx <= W / 2 + 16.01; dx += (W + 32) / 8) { const y = cut(dx); pts.push([x + dx, y]); yTop = Math.min(yTop, y); }
  const H = y1 - yTop + 6; if (H < 10) return;
  const name = T.tall || H > 560 ? 'tower2' : 'tower1', pic = T.shade < 0.33 ? im(name) : shadeOf(name, T.low || T.ring ? 0.46 : T.shade < 0.66 ? 0.16 : 0.28, '#0a0503'); if (!pic) return;
  const iw = pic.naturalWidth || pic.width, ih = pic.naturalHeight || pic.height, st = ih * (name === 'tower2' ? 0.05 : 0.082), kx = W / iw, avail = ih - st, ky = Math.max(kx, H / avail), sh = Math.min(avail, H / ky);   // (st: its own level cap beam is left out; too short: stretched a little)
  const wob = Math.sin(G.t * 1.1 + T.ph) * 0.0025 + (cartD < 300 ? Math.sin(G.t * 26 + T.ph) * 0.006 * (1 - cartD / 300) : 0);
  ctx.save(); ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.lineTo(x + W / 2 + 60, y1 + 80); ctx.lineTo(x - W / 2 - 60, y1 + 80); ctx.closePath(); ctx.clip();
  ctx.translate(x, yTop - 6); ctx.rotate(T.lean + wob); ctx.drawImage(pic, 0, st, iw, sh, -W / 2, 0, W, sh * ky);
  ctx.restore();
}
function drawTrestle(z) {
  const u = z.up, xa = camX - 160, xb = camX + VW + 160;
  if (xb < u.a - 200 || xa > z.stopX + 200) return;
  ctx.imageSmoothingQuality = 'high';               // (small, turned wood: without it its edges turn into saw teeth)
  const fl = sy(TR_FLOOR) + 30, gone = (x) => u.sag.some((f) => f.s === 2 && x > f.a && x < f.b);
  const sag = (x) => { for (const f of u.sag) if (f.s === 1 && x > f.a && x < f.b) { const k = f.t / f.d; return -30 * k * k * Math.sin(Math.PI * (x - f.a) / (f.b - f.a)) + Math.sin(G.t * 70 + x * 0.3) * 2 * k; } return 0; };
  const cart = P.ride && P.ride.coaster === z ? P.ride : null, cm = cart ? cart.x + cart.w / 2 : -1e9, L = u.loop;
  const topH = (x) => trRaw(z, x) - trOff(z, x), topS = (x) => topH(x) + sag(x), has = (x) => x > u.a && x < u.b && !gone(x) && !u.gaps.some((g) => x > g[0] - 4 && x < g[1] + 4);
  const pits = []; for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t === 'pit' && o.deck && o.x < z.x1 && o.x + o.w > z.x) pits.push([o.x, o.x + o.w]); }
  const open = (x, m) => pits.some((p) => x > p[0] - m && x < p[1] + m);
  const T = trTowers(z), onScreen = (t) => t.x > xa - 60 && t.x < xb + 60;
  // 1. behind: the two towers under the loop's sides, then the small ones under the lower track (broken off low under its holes)
  for (const t of T) if (t.ring && onScreen(t)) drawTower(t, sx(t.x), (dx) => { const q = t.x + dx - L.x; return sy(L.h + L.R - Math.sqrt(Math.max(0, L.R * L.R - q * q))) + 20; }, fl + 60, 1e9);
  for (const t of T) {
    if (!t.low || !onScreen(t)) continue;
    const brk = open(t.x, 20);
    drawTower(t, sx(t.x), (dx) => GY + CAP_Y - 4 + (brk ? 70 + 26 * hash(Math.round(dx) * 0.31 + t.k) : 0), fl + 60, Math.abs(cm - t.x));
    if (!brk) { const w = TW_W * t.ws * 0.62; timber(sx(t.x - w), GY + CAP_Y, sx(t.x + w), GY + CAP_Y, CAP_TH * 0.82, t.k * 1.3, true, true); }
  }
  // 2. the main towers, up to the top track where there is one over them, else to the lower one
  for (const t of T) {
    if (t.low || t.ring || !onScreen(t)) continue;
    const X = sx(t.x), hw = TW_W * t.ws / 2, h = t.x > u.a && t.x < u.b ? trRaw(z, t.x) : 0, up = h > 58, ok = up && has(t.x - hw * 0.8) && has(t.x + hw * 0.8) && has(t.x);
    const d = Math.abs(cm - t.x), yr = (x) => sy(topS(x));
    // (the braces first: their feet lie behind the posts)
    if (ok) for (const q of [-1, 1]) { const x1 = t.x + q * (hw * 0.72 + 64); if (has(x1) && topH(x1) > 70) timber(sx(t.x + q * hw * 0.62), yr(t.x + q * hw * 0.62) + 128, sx(x1), yr(x1) + STR_Y + 4, 13, t.k * 2.3 + q, true, false); }
    if (!up || h > 190) for (const q of [-1, 1]) { const x1 = t.x + q * (hw * 0.72 + 66); if (!open(x1, 12) && x1 > z.x + 30 && x1 < z.x1 - 40) timber(sx(t.x + q * hw * 0.62), GY + 130, sx(x1), GY + STR_Y + 4, 13, t.k * 2.9 + q + 40, true, false); }
    const low = !up && open(t.x, 20);
    drawTower(t, X, ok ? (dx) => yr(t.x + dx) + CAP_Y - 4 : up ? (dx) => sy(h) + 62 + 34 * hash(Math.round(dx) * 0.31 + t.k) : (dx) => GY + CAP_Y - 4 + (low ? 64 + 26 * hash(Math.round(dx) * 0.31 + t.k) : 0), fl + 60, d);
    // the cap beam under the top track, along its slope; the one that carries the lower track
    if (ok) { const w = hw * 1.16; timber(sx(t.x - w), yr(t.x - w * 0.9) + CAP_Y, sx(t.x + w), yr(t.x + w * 0.9) + CAP_Y, CAP_TH, t.k * 1.7, true, true); }
    if (!low && !open(t.x, 12) && (!up || h > 120)) { const w = hw * 1.22; timber(sx(t.x - w), GY + CAP_Y, sx(t.x + w), GY + CAP_Y, CAP_TH, t.k * 1.1 + 9, true, true); }
  }
  // 3. the lower track: its line of beams, its rails, both broken off and bent down at its holes
  const d0 = Math.max(xa, z.x - 46), d1 = Math.min(xb, z.x1 - 2);
  if (d1 > d0) {
    stringer(() => 0, z.x - 6, z.x1 - 4, pits, 31);
    trRails(() => 0, d0, d1, (x) => !!deckPit(x));
    railTips(z.x - 46, 0, z.x - 46);
    for (const [p, q] of pits) { if (q < xa || p > xb) continue; railEnds(p + 10, q - 10, 0, 0, p + 10, q - 10, p > z.x + 40, q < z.x1 - 30); }
  }
  // the switch's branch down to the deck (posts under it), its blade and the lever
  const f = u.fork;
  if (f && f.x + TR_DOWN > xa && f.lx - 60 < xb) {
    for (let x = f.x + 80; x < f.x + TR_DOWN - 60; x += 170) {
      const h = trDown(z, x); if (h < 40) continue; const t = { lean: (hash(x * 0.37) - 0.5) * 0.02, ws: 0.6 + 0.1 * hash(x * 0.13), shade: 0.5, ph: hash(x) * 6, tall: false, k: x };
      drawTower(t, sx(x), (dx) => sy(trDown(z, x + dx) || 0) + CAP_Y - 6, GY + 2, 1e9);
      const w = TW_W * t.ws * 0.6; if (h > 64) timber(sx(x - w), sy(trDown(z, x - w) || 0) + CAP_Y - 2, sx(x + w), sy(trDown(z, x + w) || 0) + CAP_Y - 2, 16, x, true, true);
    }
    stringer((x) => trDown(z, x) || 0, f.x + 6, f.x + TR_DOWN - 90, [], 71);
    trRails((x) => trDown(z, x) || 0, f.x, f.x + TR_DOWN);
    const h = trRaw(z, f.x), bl = f.flip ? Math.atan(trSlope(z, f.x)) : Math.atan(trSlope(z, f.x + 30, true)), bx = sx(f.x - 26), by = sy(h);
    ctx.strokeStyle = '#a7adb5'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(bl) * 44, by - Math.sin(bl) * 44); ctx.stroke();
    const lx = sx(f.lx), ly = sy(trRaw(z, f.lx)), k = f.flip ? ease((G.t - f.flipT) / 0.18) : 0, arm = lerp(-0.85, 0.85, k);
    ctx.fillStyle = '#3a2a1c'; ctx.fillRect(lx - 4, ly - 56, 8, 56);
    ctx.fillStyle = '#c9a227'; ctx.fillRect(lx - 11, ly - 34, 22, 12); ctx.fillStyle = '#1a1208'; ctx.fillRect(lx - 7, ly - 34, 4, 12); ctx.fillRect(lx + 3, ly - 34, 4, 12);
    ctx.save(); ctx.translate(lx, ly - 56); ctx.rotate(arm);
    ctx.strokeStyle = '#7d838b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -36); ctx.stroke();
    ctx.fillStyle = f.flip ? '#4cd06a' : '#e0402a'; ctx.beginPath(); ctx.arc(0, -38, 7, 0, 6.3); ctx.fill();
    ctx.restore(); ctx.lineCap = 'butt';
  }
  // the top rails (shaking and sagging where the section is giving way), broken rail ends wherever they stop
  const a0 = Math.max(xa, u.a), b0 = Math.min(xb, u.b), arc = (x) => trArc(z, x), cutF = (x) => trCut(z, x);
  const ends = u.gaps.concat(u.sag.filter((q) => q.s === 2).map((q) => [q.a, q.b])), noStr = ends.concat(L ? [[L.x - 9, L.x + 9]] : []);
  stringer(topS, u.a + 150, u.b - 150, noStr, 53);
  // two chains hold the big loop to the roof
  const ch = im('chainlong');
  if (L && ch) for (const q of [-74, 74]) { const X = sx(L.x + q), y = sy(L.h + L.R + Math.sqrt(L.R * L.R - q * q)) - 6, sc0 = 20 / ch.naturalWidth, len = Math.min(y + 40, ch.naturalHeight * sc0); if (len > 4 && X > -20 && X < VW + 20) ctx.drawImage(ch, 0, ch.naturalHeight - len / sc0, ch.naturalWidth, len / sc0, X - 10, y - len, 20, len); }
  if (L && L.x + L.R + 40 > xa && L.x - L.R - 40 < xb) {   // the lane into the loop, the loop, then the lane out of it in front (nearer)
    if (Math.min(b0, L.x) > a0) trRails(topH, a0, Math.min(b0, L.x), cutF, sag, arc);
    drawLoopRails(z);
    if (b0 > Math.max(a0, L.x)) trRails(topH, Math.max(a0, L.x), b0, cutF, sag, arc);
  } else if (b0 > a0) trRails(topH, a0, b0, cutF, sag, arc);
  railTips(u.a, 0, u.a);
  for (const [g0, g1] of ends) { if (g1 < xa || g0 > xb) continue; railEnds(g0, g1, topH(g0), topH(g1), trArc(z, g0), trArc(z, g1) - 26, true, true); }
  for (const j of z.junk) {                        // junk on the top track: the user's heap of old planks (a crate until it loads)
    if (j.dead || j.x > xb || j.x + j.w < xa) continue;
    const wp = im('woodpile');
    if (wp) { const w = 92, h = w * wp.naturalHeight / wp.naturalWidth, hh = trRaw(z, j.x + j.w / 2) - trOff(z, j.x + j.w / 2); ctx.drawImage(wp, sx(j.x + j.w / 2) - w / 2, sy(hh) - h + 6, w, h); }
  }
  ctx.imageSmoothingQuality = 'low';
  // the buffer stop at the end of the line
  const bx = sx(z.stopX);
  if (bx > -60 && bx < VW + 60) {
    ctx.fillStyle = '#3a2416'; ctx.fillRect(bx + 2, GY - 48, 10, 48); ctx.fillRect(bx + 40, GY - 48, 10, 48);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#d8d2c4' : '#b8321e'; ctx.fillRect(bx - 4 + i * 15, GY - 44, 15, 12); }
    ctx.strokeStyle = '#1a1009'; ctx.lineWidth = 2; ctx.strokeRect(bx - 4, GY - 44, 60, 12);
  }
}
// over a trestle the tunnel opens into a canyon: the tunnel wall fades into the dark, and far cliffs show (two layers, drifting slowly)
function inCanyon(wx) { for (let k = 0; k < obs.length; k++) { const z = obs[k]; if ((z.t === 'trestle' || z.t === 'hall' || z.t === 'ice') && wx > z.m0 && wx < z.m1) return z; } return null; }
// over a trestle: the canyon from the user's pictures (drawCanyonArt). The tunnel ends and the canyon begins at the tunnel's mouth: a
// short change-over fixed in the world, right behind the rock standing there in front of the camera (drawMouths), so running out of the
// tunnel uncovers the canyon like a curtain (the user, 2026-12-01: the other cave used to come skating onto the screen: its picture
// was placed from the run's start, and the camera pulling back threw it across the view)
const MOUTH_R = 60;
function drawCanyon() {
  for (let k = 0; k < obs.length; k++) {
    const z = obs[k]; if (z.t !== 'trestle') continue;
    const A = sx(z.m0) - MOUTH_R, B = sx(z.m1) + MOUTH_R;
    if (B < 0 || A > VW) continue;
    if (canPlace()) drawCanyonArt(z, A, B, MOUTH_R * 2);   // the user's pictures (below)
  }
}
// the lava again, in front of the timber towers standing in it, a little higher: their feet go down into it (the user: no picture
// edge may show at the bottom). Only across the chasm, where the towers stand in the lava
function canyonLavaFront(z) {
  const a = Math.max(-20, sx(z.x)), b = Math.min(VW + 20, sx(z.x1)); if (b <= a) return;
  const lava = sy(TR_FLOOR) - 16, t = G.t, surf = (x) => { const wx = x + camX; return lava + 8 + Math.sin(wx * 0.013 + t * 1.1) * 5 + Math.sin(wx * 0.041 - t * 2) * 2.5; };
  ctx.beginPath(); ctx.moveTo(a, VH + 20);
  for (let x = a; x < b + 18; x += 18) { const xx = Math.min(x, b); ctx.lineTo(xx, surf(xx)); }
  ctx.lineTo(b, VH + 20); ctx.closePath();
  const lv = ctx.createLinearGradient(0, lava, 0, lava + 120); lv.addColorStop(0, '#ffd24a'); lv.addColorStop(0.25, '#ff8a1e'); lv.addColorStop(1, '#a32a08');
  ctx.fillStyle = lv; ctx.fill();
  ctx.fillStyle = 'rgba(80,20,5,0.55)';
  for (let i = Math.floor((camX + a - t * 18) / 160) - 1; i <= Math.floor((camX + b - t * 18) / 160) + 1; i++) { const x = sx(i * 160 + hash(i * 1.3 + 0.5) * 80 + t * 18); if (x < a - 30 || x > b + 30) continue; ctx.beginPath(); ctx.ellipse(x, surf(x) + 10 + hash(i) * 24, 26 + hash(i * 2) * 30, 4, 0, 0, 6.3); ctx.fill(); }
  // both its ends lie behind the loose stones of the rock (it ended in a straight line over them: the user)
  const ya = lava - 70, yb = VH + 40; if (sx(z.x) > -80 && sx(z.x) < VW + 80) deepStones(sx(z.x) + 8, ya, sx(z.x) + 8, yb, Math.floor(z.x) + 3, 1); if (sx(z.x1) > -80 && sx(z.x1) < VW + 80) deepStones(sx(z.x1) - 8, ya, sx(z.x1) - 8, yb, Math.floor(z.x1) + 3, 1);
}
// the lava river far below the trestle: bright, slowly moving, glowing up into the air, dark crust floating on it, embers rising
function canyonLava(c, L, R) {
  const lava = sy(TR_FLOOR), t = G.t;
  const glowG = c.createLinearGradient(0, lava - 220, 0, lava); glowG.addColorStop(0, 'rgba(255,110,30,0)'); glowG.addColorStop(1, 'rgba(255,120,30,0.55)');
  c.fillStyle = glowG; c.fillRect(L, lava - 220, R - L, 220);
  c.beginPath(); c.moveTo(L - 20, VH + 20);
  for (let x = L - 20; x <= R + 20; x += 18) { const wx = x + camX; c.lineTo(x, lava + 8 + Math.sin(wx * 0.013 + t * 1.1) * 5 + Math.sin(wx * 0.041 - t * 2) * 2.5); }
  c.lineTo(R + 20, VH + 20); c.closePath();
  const lv = c.createLinearGradient(0, lava, 0, lava + 120); lv.addColorStop(0, '#ffd24a'); lv.addColorStop(0.25, '#ff8a1e'); lv.addColorStop(1, '#a32a08');
  c.fillStyle = lv; c.fill();
  c.fillStyle = 'rgba(80,20,5,0.55)';
  for (let i = Math.floor((camX + L - t * 18) / 160) - 1; i <= Math.floor((camX + R - t * 18) / 160) + 1; i++) { const x = sx(i * 160 + hash(i * 1.3) * 80 + t * 18); if (x < L - 60 || x > R + 60) continue; c.beginPath(); c.ellipse(x, lava + 18 + hash(i) * 30, 26 + hash(i * 2) * 30, 4, 0, 0, 6.3); c.fill(); }
  c.fillStyle = 'rgba(255,170,70,0.85)';
  for (let i = 0; i < 40; i++) { const h1 = hash(i * 7.7 + 1), life = (t * (0.08 + h1 * 0.08) + h1) % 1, x = L + ((hash(i * 3.1) * (R - L) + Math.sin(t + i) * 20 - camX * 0.2) % (R - L + 1) + (R - L + 1)) % (R - L + 1), y = lava - life * (lava - sy(300)); c.globalAlpha = (1 - life) * 0.9; c.fillRect(x, y, 2.5, 2.5); }
  c.globalAlpha = 1;
}
/* ---- the canyon from the user's pictures. Far behind: a wide cave panorama (two pictures joined; it tiles), as tall as the view.
   Between it and the trestle: rock columns rising out of the lava, a roof edge of stalactites along the top, rocks along the lava.
   Near the camera, in front of everything (drawForeground): big soft (out of focus) dark shapes passing fast, for depth.
   All of it alive: heat shimmer over the far lava, the lavafall pouring (streaks running down, a boiling foot throwing sparks, steam),
   thin lava streams in the blue cave, light falling through its roof with dust drifting in it, smoke drifting across, lanterns
   flickering (in the glow pass, over the darkness), ore buckets running on a cable over the lavafall, a cart crossing the far bridge ---- */
const CAN = { u0: 0.2, u1: 0.7, edge: 0.58, fg: 1.55 };   // the panorama shows its share u0 in the middle of the view at the near mouth and u1 at the far one; parallax of the roof edge and of the shapes in front
// places in the panorama (share of its width, share of its height), measured on the picture
const CAN_LAMPS = [[0.3674, 0.6185], [0.3393, 0.5954], [0.3729, 0.5472], [0.2762, 0.4546], [0.333, 0.4139], [0.3023, 0.662], [0.302, 0.7204], [0.6158, 0.5593], [0.9305, 0.5176]];
const CAN_FALL = { u: 0.7545, du: 0.0072, v0: 0.215, v1: 0.735 };   // the big lavafall
const CAN_DRIPS = [{ u: 0.3149, du: 0.0024, v0: 0.497, v1: 0.625 }, { u: 0.3613, du: 0.002, v0: 0.393, v1: 0.509 }];   // thin streams in the blue cave
const CAN_CABLE = [[0.6113, 0.5185], [0.9355, 0.4722]];            // the bucket cable between the two scaffolds
const CAN_BRIDGE = [[0.3174, 0.6481], [0.382, 0.5556]];             // the far bridge
let canF = null, canFG = null;
function canPlace() {                              // the panorama on screen: as tall as the view, one copy starting at x0, repeating every w
  const img = im('canyon_bg'); if (!img) return null;
  const mid = camX + VW / 2; let z = null, d0 = 1e9;
  for (let k = 0; k < obs.length; k++) { const q = obs[k]; if (q.t !== 'trestle') continue; const d = Math.max(q.m0 - mid, mid - q.m1, 0); if (d < d0) { d0 = d; z = q; } }
  if (!z) return null;
  const h = VH * 1.03, w = img.naturalWidth * h / img.naturalHeight, p = (mid - z.m0) / (z.m1 - z.m0);
  const x0 = VW / 2 - lerp(CAN.u0, CAN.u1, p) * w;   // (about the middle of the view, in shares of the picture: pulling the camera back does not move it)
  return { img, w, h, x0: -((((-x0) % w) + w) % w), y0: -VH * 0.015, edge: (mid - z.m0) * CAN.edge * TR_ZOOM / camZ - VW / 2 };
}
const BAKED = {};
function shadeOf(n, k, col) {                      // a darker copy of a picture (made once)
  const key = n + '|' + k + '|' + col; if (BAKED[key]) return BAKED[key];
  const i = im(n); if (!i) return null;
  const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d');
  g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = k; g.fillStyle = col || '#000'; g.fillRect(0, 0, c.width, c.height);
  return (BAKED[key] = c);
}
function blurOf(n, px, dark) {                     // a soft, out-of-focus and darker copy (made once) for the shapes right in front of the camera
  const key = n + '|b' + px + '|' + dark; if (BAKED[key]) return BAKED[key];
  const i = im(n); if (!i) return null;
  const pad = px * 3, c = document.createElement('canvas'); c.width = i.naturalWidth + pad * 2; c.height = i.naturalHeight + pad * 2;
  const g = c.getContext('2d');
  if ('filter' in g) { g.filter = 'blur(' + px + 'px)'; g.drawImage(i, pad, pad); g.filter = 'none'; }
  else {                                           // (no canvas filter: shrink it and blow it back up, twice)
    let s = i, w = i.naturalWidth, h = i.naturalHeight;
    for (let k = 0; k < 2; k++) { const q = document.createElement('canvas'); q.width = Math.max(1, Math.round(w / (px * 0.7))); q.height = Math.max(1, Math.round(h / (px * 0.7))); q.getContext('2d').drawImage(s, 0, 0, q.width, q.height); s = q; }
    g.drawImage(s, pad, pad, w, h);
  }
  g.globalCompositeOperation = 'source-atop'; g.globalAlpha = dark; g.fillStyle = '#0a0605'; g.fillRect(0, 0, c.width, c.height);
  return (BAKED[key] = c);
}
function drawCanyonArt(z, A, B, r, layers) {     // (layers: what to paint, the trestle's canyon by default)
  const L = Math.max(0, A), R = Math.min(VW, B), fade = A + r > 0 || B - r < VW;
  let g = ctx;
  if (fade) {                                      // at either end it fades in over the tunnel: drawn on a canvas of its own first, then masked
    if (!canF) { canF = document.createElement('canvas'); canFG = canF.getContext('2d'); }
    if (canF.width !== cv.width || canF.height !== cv.height) { canF.width = cv.width; canF.height = cv.height; }
    g = canFG; const k = cv.width / VW;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, canF.width, canF.height);
    g.setTransform(k, 0, 0, k, 0, 0);
  }
  (layers || canyonLayers)(g, L, R);
  if (fade) {
    const k = cv.width / VW, w = B - A, p1 = clamp(r / w, 0, 0.5);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.globalAlpha = 1;
    const m = g.createLinearGradient(A * k, 0, B * k, 0);
    m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(p1, 'rgba(0,0,0,1)'); m.addColorStop(1 - p1, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = m; g.fillRect(0, 0, canF.width, canF.height); g.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(canF, 0, 0); ctx.restore();
  }
}
function canCopies(C, L, R) { const xs = []; for (let x = C.x0; x < R; x += C.w) if (x + C.w > L) xs.push(x); return xs; }
function lavaStream(g, x, C, f, n, k, t, L, R) {   // streaks of brighter lava running down a lavafall in the picture
  const cx = x + f.u * C.w, w = f.du * C.w; if (cx + w * 3 < L || cx - w * 3 > R) return;
  const y0 = C.y0 + f.v0 * C.h, y1 = C.y0 + f.v1 * C.h, len = y1 - y0;
  for (let i = 0; i < n; i++) {
    const h1 = hash(i * 4.3 + f.u * 100), p = (t * (0.32 + 0.18 * h1) + h1) % 1, y = y0 + p * len, sl = len * (0.12 + 0.1 * hash(i * 2.9));
    g.globalAlpha = k * 0.5 * Math.sin(Math.PI * p); g.drawImage(SPR.fire, cx - w * (0.6 + 0.4 * h1) + (hash(i * 7.1) - 0.5) * w, y - sl / 2, w * (1.2 + 0.8 * h1), sl);
  }
  g.globalAlpha = k * (0.16 + 0.06 * Math.sin(t * 9 + f.u * 50)); g.drawImage(SPR.fire, cx - w * 1.4, y0, w * 2.8, len);   // the whole fall flickers
  g.globalAlpha = 1;
}
function canyonLayers(g, L, R) {
  const C = canPlace(), img = C.img, iw = img.naturalWidth, ih = img.naturalHeight, kx = iw / C.w, t = G.t, xs = canCopies(C, L, R);
  const at = (x, u, v) => [x + u * C.w, C.y0 + v * C.h];
  // the panorama (only the part that is on screen)
  for (const x of xs) { const a = Math.max(L, x), b = Math.min(R, x + C.w); g.drawImage(img, (a - x) * kx, 0, (b - a) * kx, ih, a, C.y0, b - a, C.h); }
  // heat shimmer over the far lava: thin bands of the picture redrawn a little to one side, each band waving on its own
  const v0 = 0.72, v1 = 0.98, NB = 12, bv = (v1 - v0) / NB;
  for (let i = 0; i < NB; i++) {
    const dx = Math.sin(t * 2.3 + i * 1.7) * (0.5 + 2.2 * i / NB), sy0 = (v0 + i * bv) * ih, y = C.y0 + (v0 + i * bv) * C.h;
    for (const x of xs) { const a = Math.max(L, x), b = Math.min(R, x + C.w); if (b - a > 2) g.drawImage(img, (a - x) * kx, sy0, (b - a) * kx, bv * ih, a + dx, y, b - a, bv * C.h); }
  }
  g.globalCompositeOperation = 'lighter';
  for (const x of xs) {
    // light falling through the roof of the blue cave: soft beams swaying a little, dust drifting in them
    for (let i = 0; i < 3; i++) {
      const sw = Math.sin(t * 0.21 + i * 2.1) * 0.006, [tx, ty] = at(x, 0.248 + i * 0.016 + sw, 0.03), [bx, by] = at(x, 0.215 + i * 0.016 + sw * 2, 0.64), w0 = 0.006 * C.w, w1 = 0.03 * C.w;
      if (Math.max(tx, bx) + w1 < L || Math.min(tx, bx) - w1 > R) continue;
      const gr = g.createLinearGradient(0, ty, 0, by), al = 0.05 + 0.025 * Math.sin(t * 0.7 + i * 1.3);
      gr.addColorStop(0, 'rgba(150,190,255,' + al + ')'); gr.addColorStop(1, 'rgba(120,160,255,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(tx - w0, ty); g.lineTo(tx + w0, ty); g.lineTo(bx + w1, by); g.lineTo(bx - w1, by); g.closePath(); g.fill();
    }
    g.fillStyle = '#cfe0ff';
    for (let i = 0; i < 26; i++) {
      const h1 = hash(i * 3.7 + 1.3), h2 = hash(i * 5.1 + 2.9), [px, py] = at(x, 0.205 + 0.075 * ((h1 + t * 0.004 * (0.5 + h2)) % 1), 0.08 + 0.52 * ((h2 + t * 0.012 * (0.4 + h1)) % 1));
      if (px < L - 4 || px > R + 4) continue;
      g.globalAlpha = 0.3 + 0.3 * Math.sin(t * 2 + i); g.fillRect(px, py, 2.2, 2.2);
    }
    g.globalAlpha = 1;
    // the lavafalls running, and the big one's foot boiling and throwing sparks
    lavaStream(g, x, C, CAN_FALL, 11, 1, t, L, R);
    for (const d of CAN_DRIPS) lavaStream(g, x, C, d, 4, 0.7, t, L, R);
    const [fx, fy] = at(x, CAN_FALL.u, CAN_FALL.v1 + 0.02);
    if (fx > L - 300 && fx < R + 300) {
      const rr = C.h * (0.05 + 0.008 * Math.sin(t * 5.3));
      g.globalAlpha = 0.45 + 0.15 * Math.sin(t * 7.1); g.drawImage(SPR.fire, fx - rr * 1.6, fy - rr, rr * 3.2, rr * 2);
      g.fillStyle = '#ffc060';
      for (let i = 0; i < 22; i++) {
        const h1 = hash(i * 9.1 + 0.7), p = (t * (0.55 + 0.4 * h1) + h1) % 1, vx = (hash(i * 3.3) - 0.5) * C.h * 0.11, vy = C.h * (0.07 + 0.06 * hash(i * 1.9));
        g.globalAlpha = (1 - p) * 0.9; g.fillRect(fx + vx * p, fy - vy * p + C.h * 0.1 * p * p, 2.4, 2.4);
      }
      for (let i = 0; i < 5; i++) {                // steam rising off it
        const p = (t * 0.06 + i / 5) % 1, s = C.h * (0.06 + 0.12 * p);
        g.globalAlpha = 0.07 * Math.sin(Math.PI * p); g.drawImage(SPR.haze, fx + Math.sin(p * 3 + i) * C.w * 0.012 - s, fy - p * C.h * 0.34 - s, s * 2, s * 2);
      }
      g.globalAlpha = 1;
    }
  }
  g.globalCompositeOperation = 'source-over';
  for (const x of xs) {
    // smoke drifting across the cave
    for (let i = 0; i < 7; i++) {
      const h1 = hash(i * 6.7 + 3.1), [px, py] = at(x, (h1 + t * 0.0035 * (0.6 + h1)) % 1, 0.5 + 0.28 * hash(i * 2.3)), s = C.h * (0.14 + 0.1 * h1);
      if (px + s < L || px - s > R) continue;
      g.globalAlpha = 0.16 + 0.06 * Math.sin(t * 0.4 + i); g.drawImage(SPR.haze, px - s * 1.6, py - s, s * 3.2, s * 2);
    }
    g.globalAlpha = 1;
    // machines still at work: ore buckets on a cable across the lavafall, wheels turning at both ends
    const [ax, ay] = at(x, CAN_CABLE[0][0], CAN_CABLE[0][1]), [bx, by] = at(x, CAN_CABLE[1][0], CAN_CABLE[1][1]);
    if (bx > L - 40 && ax < R + 40) {
      const sag = C.h * 0.03, cy = (s) => lerp(ay, by, s) + sag * 4 * s * (1 - s), wr = C.h * 0.012;
      g.strokeStyle = '#120b07'; g.lineWidth = Math.max(1.2, C.h * 0.0016); g.beginPath();
      for (let s = 0; s <= 1.001; s += 0.05) { const px = lerp(ax, bx, s); if (s === 0) g.moveTo(px, cy(s)); else g.lineTo(px, cy(s)); }
      g.stroke();
      for (const [wx, wy] of [[ax, ay], [bx, by]]) {
        g.lineWidth = Math.max(1.2, C.h * 0.002); g.beginPath(); g.arc(wx, wy, wr, 0, 6.3); g.stroke();
        for (let k = 0; k < 3; k++) { const an = t * 1.4 + k * 2.094; g.beginPath(); g.moveTo(wx - Math.cos(an) * wr, wy - Math.sin(an) * wr); g.lineTo(wx + Math.cos(an) * wr, wy + Math.sin(an) * wr); g.stroke(); }
      }
      for (let i = 0; i < 3; i++) {
        const s = 1 - ((t * 0.016 + i / 3) % 1), px = lerp(ax, bx, s), py = cy(s), bw = C.h * 0.016, hang = C.h * 0.014, sw = Math.sin(t * 1.7 + i) * 0.12;
        const qx = px + Math.sin(sw) * hang, qy = py + Math.cos(sw) * hang;
        g.lineWidth = Math.max(1, C.h * 0.0012); g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy); g.stroke();
        g.fillStyle = '#1a110b'; g.beginPath(); g.moveTo(qx - bw / 2, qy); g.lineTo(qx + bw / 2, qy); g.lineTo(qx + bw * 0.35, qy + bw * 0.7); g.lineTo(qx - bw * 0.35, qy + bw * 0.7); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(255,130,50,0.55)'; g.beginPath(); g.moveTo(qx - bw * 0.35, qy + bw * 0.7); g.lineTo(qx + bw * 0.35, qy + bw * 0.7); g.stroke(); g.strokeStyle = '#120b07';   // lit from the lava below
      }
    }
    // a cart crossing the far bridge and back, its lamp swinging
    const [b0x, b0y] = at(x, CAN_BRIDGE[0][0], CAN_BRIDGE[0][1]), [b1x, b1y] = at(x, CAN_BRIDGE[1][0], CAN_BRIDGE[1][1]);
    if (b1x > L - 40 && b0x < R + 40) {
      const s = 0.5 - 0.5 * Math.cos(t * 0.22), px = lerp(b0x, b1x, s), py = lerp(b0y, b1y, s) - C.h * 0.004, cw = C.h * 0.022, chh = C.h * 0.013;
      g.fillStyle = '#140d09'; g.beginPath(); g.moveTo(px - cw / 2, py - chh); g.lineTo(px + cw / 2, py - chh); g.lineTo(px + cw * 0.38, py); g.lineTo(px - cw * 0.38, py); g.closePath(); g.fill();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.2 * Math.sin(t * 13); g.drawImage(SPR.gold, px + cw * 0.5 - C.h * 0.012, py - chh - C.h * 0.012, C.h * 0.024, C.h * 0.024); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
  }
  // the roof edge along the top and the rocks along the lava (each copy at least a screen wide, so no shape shows twice at once)
  const stc = shadeOf('stalac', 0.2, '#050304'), stg = shadeOf('stalag', 0.15, '#050304');
  if (stc) {
    const s = Math.max(VW * 1.05 / stc.width, VH * 0.17 / stc.height), w = stc.width * s, h = stc.height * s, off = ((C.edge % w) + w) % w;
    for (let x = -off; x < R; x += w - 1) if (x + w > L) g.drawImage(stc, x, -VH * 0.01, w, h);
  }
  if (stg) {
    const s = Math.max(VW * 1.05 / stg.width, VH * 0.12 / stg.height), w = stg.width * s, h = stg.height * s, off = (((C.edge + w * 0.37) % w) + w) % w, yb = sy(TR_FLOOR) + 26;
    if (yb - h < VH) for (let x = -off; x < R; x += w - 1) if (x + w > L) g.drawImage(stg, x, yb - h, w, h);
  }
  canyonLava(g, L, R);
}
// where the canyon shows (0..1) at a screen x: from mouth to mouth of a trestle
function canyonVis(x) {
  let v = 0;
  for (let k = 0; k < obs.length; k++) { const z = obs[k]; if (z.t !== 'trestle') continue; const r = MOUTH_R * 2, A = sx(z.m0) - MOUTH_R, B = sx(z.m1) + MOUTH_R; v = Math.max(v, clamp(Math.min((x - A) / r, (B - x) / r), 0, 1)); }
  return v;
}
// over the darkness: the panorama's lanterns flicker, the lavafall glows
function canyonGlows() {
  const C = canPlace(); if (!C || canyonVis(VW / 2) <= 0 && canyonVis(0) <= 0 && canyonVis(VW) <= 0) return;
  const t = G.t;
  for (const x of canCopies(C, -100, VW + 100)) {
    CAN_LAMPS.forEach(([u, v], i) => { const px = x + u * C.w, py = C.y0 + v * C.h, k = canyonVis(px); if (k <= 0 || px < -60 || px > VW + 60) return; const fl = 0.75 + 0.25 * Math.sin(t * (9 + i) + i * 2.3) * Math.sin(t * 3.1 + i); glow(SPR.gold, px, py, C.h * 0.03, 0.5 * fl * k); });
    const fx = x + CAN_FALL.u * C.w, k = canyonVis(fx);
    if (k > 0 && fx > -C.h * 0.3 && fx < VW + C.h * 0.3) { glow(SPR.fire, fx, C.y0 + 0.47 * C.h, C.h * 0.26, (0.2 + 0.04 * Math.sin(t * 4)) * k); glow(SPR.fire, fx, C.y0 + (CAN_FALL.v1 + 0.02) * C.h, C.h * 0.12, (0.35 + 0.1 * Math.sin(t * 6)) * k); }
  }
  ctx.globalAlpha = 1;
}
// right in front of the camera (the user's idea): big soft dark shapes passing faster than the world (timber towers, rock columns,
// stalactites hanging from the top, rock heaps at the bottom), out of focus. They give the scene depth, sometimes hide him for a moment,
// and cover the panorama's joins now and then; at the moments that need his eye (a gap to jump, the lever, the loop) they fade
// where one background picture hands over to another (the tunnel to the trestle's canyon and back) a big soft shape stands right
// in front of the camera, fixed to that place, so the hand-over is never seen (the user: big, blurred, the right place and speed;
// hiding him for a moment is fine). A timber tower or a rock column from the floor up out of the view, and a chain or a stalactite
// hanging from the roof beside it
// (2026-12-01: the rock stands at the tunnel's mouth, away from the cart and from the landing; a short change-over lies wholly behind it. Around
// it, hanging rock at the top and rocks at the foot, so that it reads as the mouth of a cave)
function fgPiece(kind, i, px, dark) {              // a piece of the roof edge or of the rocks, out of focus, its sides melting away (cut off straight they showed as boxes)
  const key = 'fgp' + kind + (i % 6) + '|' + px; if (BAKED[key]) return BAKED[key];
  const p = blurOf(kind, px, dark); if (!p) return null;
  const sw = Math.round(p.width * 0.24), s0 = Math.round((p.width - sw) * hash((i % 6) * 8.1 + 0.4)), c = document.createElement('canvas'); c.width = sw; c.height = p.height;
  const g = c.getContext('2d'); g.drawImage(p, s0, 0, sw, p.height, 0, 0, sw, p.height);
  const m = g.createLinearGradient(0, 0, sw, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.22, '#000'); m.addColorStop(0.78, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, sw, p.height);
  return (BAKED[key] = c);
}
function mouthRock(q) {                            // the rock at a mouth: packed from his big stones, wider at the roof and at the foot, a little out of focus (made once)
  const tall = VH > VW * 1.2, key = 'mouth' + q + tall; if (BAKED[key]) return BAKED[key]; if (!im('rocks')) return null;
  const W = 560, H = tall ? 2100 : 900, K = tall ? 0.8 : 1.2,   // (tall screens: the same width, taller; stretched it would show)
        c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0);
  const half = (y) => (tall ? 104 : 118) + (tall ? 60 : 92) * Math.pow(Math.abs(y / H * 2 - 1.04), 2.2) + 16 * Math.sin(y * 0.021 + q * 2) + 10 * Math.sin(y * 0.053 + q);
  g.fillStyle = '#100c09'; g.beginPath(); for (let y = -20; y <= H + 20; y += 20) g.lineTo(W / 2 - half(y) + 40, y); for (let y = H + 20; y >= -20; y -= 20) g.lineTo(W / 2 + half(y) - 40, y); g.closePath(); g.fill();
  let n = q * 57; const put = (x, y, size) => { const h = hash(n * 3.17 + 0.5), h2 = hash(n * 7.31 + 0.2); rockSpr(g, h2 < 0.72 ? 'b' : 'c', n * 5 + ((h * 9) | 0), x, y, size, h * 6.283, h2 > 0.4); n++; };
  for (const [cell, s0, s1, inset] of [[84, 120, 175, 46], [56, 78, 120, 34]]) for (let y = -30; y < H + 40; y += cell * 0.74) for (let x = 0; x < W; x += cell) {
    const X = x + (hash(x * 0.37 + y * 0.11 + cell + q) - 0.5) * cell * 0.7, Y = y + (hash(x * 0.53 + y * 0.29 + q) - 0.5) * cell * 0.5; if (Math.abs(X - W / 2) < half(Y) - inset) put(X, Y, lerp(s0, s1, hash(X * 0.7 + Y * 0.3)));
  }
  for (const sd of [-1, 1]) for (let y = -20; y < H + 20; y += 26 + 12 * hash(y + q)) { const size = 46 + 46 * hash(y * 0.91 + sd + q); put(W / 2 + sd * (half(y) - size * 0.36), y, size); }
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const p = o.getContext('2d');
  if ('filter' in p) { p.filter = 'blur(2.2px)'; p.drawImage(c, 0, 0); p.filter = 'none'; } else p.drawImage(c, 0, 0);
  p.globalCompositeOperation = 'source-atop'; const m = p.createLinearGradient(0, 0, o.width, 0);   // dark: it stands with its back to the light; its edges catch some
  m.addColorStop(0.1, 'rgba(8,6,5,0.35)'); m.addColorStop(0.36, 'rgba(8,6,5,0.74)'); m.addColorStop(0.64, 'rgba(8,6,5,0.74)'); m.addColorStop(0.9, 'rgba(8,6,5,0.35)'); p.fillStyle = m; p.fillRect(0, 0, o.width, o.height);
  return (BAKED[key] = o);
}
function drawMouths() {
  for (let i = 0; i < obs.length; i++) {
    const z = obs[i]; if (z.t !== 'trestle' && z.t !== 'hall') continue;   // (the ice hall has his Rock Columns instead)
    [z.m0, z.m1].forEach((mx, q) => {
      const X = sx(mx); if (X < -VH || X > VW + VH) return;
      const main = mouthRock(q), hang = fgPiece('stalac', q * 2 + 1, 5, 0.55), foot = fgPiece('stalag', q * 2, 5, 0.55);
      if (main) { const H = VH * 1.1, W = H * main.width / main.height; ctx.drawImage(main, X - W / 2, VH * 1.05 - H, W, H); }
      if (hang) { const H = Math.min(VH * 0.34, VW * 0.3), W = H * hang.width / hang.height; ctx.drawImage(hang, X - W / 2, -VH * 0.05, W, H); }
      if (foot) { const H = Math.min(VH * 0.24, VW * 0.2), W = H * foot.width / foot.height; ctx.drawImage(foot, X - W / 2, VH * 1.03 - H, W, H); }
    });
  }
}
/* ---- the crystal hall's pictures: his hall far behind (one copy, never repeated: wide enough for the whole view, it moves slowly as he
   crosses the hall and a little down as the camera goes up), his rock spires standing in the gaps of the shelf behind the track, his
   crystals on their tips ---- */
function hallPlace(z) {
  const img = im('crystal_bg'); if (!img) return null;
  const iw = img.naturalWidth, ih = img.naturalHeight, h = Math.max(VH * 1.1, VW * 0.64), w = h * iw / ih;
  const p = clamp((camX + VW / 2 - z.m0) / (z.m1 - z.m0), 0, 1), lift = clamp((GY - VH * (VH > VW ? 0.72 : 0.63)) / (VH * 0.6), 0, 1);
  return { img, w, h, x0: VW / 2 - lerp(0.34, 0.66, p) * w, y0: (VH - h) * (1 - lift) };
}
function drawHall() {
  for (let k = 0; k < obs.length; k++) {
    const z = obs[k]; if (z.t !== 'hall') continue;
    const A = sx(z.m0) - MOUTH_R, B = sx(z.m1) + MOUTH_R; if (B < 0 || A > VW) continue;
    const C = hallPlace(z); if (C) drawCanyonArt(z, A, B, MOUTH_R * 2, (g, L, R) => hallLayers(g, L, R, C));
  }
}
function hallLayers(g, L, R, C) {
  const { img, w, h, x0, y0 } = C, kx = img.naturalWidth / w, t = G.t, a = Math.max(L, x0), b = Math.min(R, x0 + w);
  if (b > a) g.drawImage(img, (a - x0) * kx, 0, (b - a) * kx, img.naturalHeight, a, y0, b - a, h);
  // the light falling through the arch: soft beams swaying a little, specks of dust glittering in them
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const sw = Math.sin(t * 0.17 + i * 1.9) * 0.008, tx = x0 + (0.47 + i * 0.03 + sw) * w, bx = x0 + (0.42 + i * 0.05 + sw * 2) * w, ty = y0, by = y0 + 0.75 * h, w0 = 0.006 * w, w1 = 0.035 * w;
    if (Math.max(tx, bx) + w1 < L || Math.min(tx, bx) - w1 > R) continue;
    const gr = g.createLinearGradient(0, ty, 0, by), al = 0.045 + 0.025 * Math.sin(t * 0.6 + i * 1.7);
    gr.addColorStop(0, 'rgba(170,240,255,' + al + ')'); gr.addColorStop(1, 'rgba(120,220,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(tx - w0, ty); g.lineTo(tx + w0, ty); g.lineTo(bx + w1, by); g.lineTo(bx - w1, by); g.closePath(); g.fill();
  }
  g.fillStyle = '#d8fbff';
  for (let i = 0; i < 40; i++) {
    const h1 = hash(i * 3.7 + 9.3), h2 = hash(i * 5.1 + 4.9), px = x0 + (0.36 + 0.3 * ((h1 + t * 0.003 * (0.5 + h2)) % 1)) * w, py = y0 + (0.05 + 0.75 * ((h2 + t * 0.01 * (0.4 + h1)) % 1)) * h;
    if (px < L - 4 || px > R + 4) continue;
    g.globalAlpha = 0.25 + 0.3 * Math.sin(t * 2.3 + i * 1.3); g.fillRect(px, py, 2, 2);
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
/* ---- the ice hall's pictures: his layers at 100%, each at its own speed (ICE.L behind him, ICE.FG in front of the camera, drawn after
   him); faded in over the tunnel at the mouth, like the halls before it ---- */
function drawIce(front) {
  for (let k = 0; k < obs.length; k++) {
    const z = obs[k]; if (z.t !== 'ice') continue;
    const K = ICE.K, C = ICE.COL, a = sx(z.cL), b = sx(z.c0 + C.w * K); if (a > VW || b < 0) continue;
    if (!front) {                                  // behind: dark like his picture's edges from column to column, above and below it too; then his layers
      const e0 = Math.max(-2, sx(z.m0)), e1 = Math.min(VW + 2, sx(z.m1)); if (e1 > e0) { ctx.fillStyle = ICE.EDGE; ctx.fillRect(e0, -VH, e1 - e0, VH * 3); }
    }
    if (front) iciDraw(z, true);                  // the icicles stuck nearer the screen: over him, under his rocks in front
    iceLayers(z, front ? ICE.FG : ICE.L);
    if (!front) iciDraw(z, false);                       // his icicles falling and stuck, in the lake's plane
    if (!front) continue;
    const g = im('ice_gate'), Gt = ICE.GATE;       // the way in (his Photoshop picture): his rock, brown to the tunnel and blue to the hall, he goes in behind it;
    if (g && z.cut < 2) { const X = sx(z.cL); if (X < VW && X + g.naturalWidth * Gt.sx > 0) ctx.drawImage(g, X, sy(Gt.by + g.naturalHeight * Gt.sy), g.naturalWidth * Gt.sx, g.naturalHeight * Gt.sy); }   // (only seen from the tunnel: once he is in, his picture alone)
    if (z.cut < 2) for (const [n, dx, s, top] of Gt.IC) { const ic = im(n); if (ic) ctx.drawImage(ic, sx(z.xc + dx), sy(top), ic.naturalWidth * s, ic.naturalHeight * s); }   // his icicles hanging over it
    const col = im('ice_column');                  // his Rock Column (in the hall's colours) at the way out: he leaves behind it
    if (col) { const X = sx(z.c0); if (X < VW && X + C.w * K > 0) ctx.drawImage(col, X, sy(ICE.FLOOR * K) + C.top * K, C.w * K, C.h * K); }
  }
}
function iceLayers(z, list) {                      // his layers, each at its own speed (only the part in view)
  const K = ICE.K, [lo, hi] = iceRange(VW), u = clamp((camX + VW / 2 - z.x0) / K - ICE.W / 2, lo, hi), top = sy(ICE.FLOOR * K);   // u: where the camera is (picture pixels from its middle); top: the picture's top edge on screen
  for (const [n, ox, oy, f] of list) {
    const img = im(n); if (!img) continue;
    const iw = img.naturalWidth, ih = img.naturalHeight, x0 = sx(z.x0 + (ox + u * (1 - f)) * K);
    if (n === 'ice_beams') { iceBeams(img, x0, top + oy * K); continue; }
    const a = Math.max(0, Math.floor(-x0 / K)), b = Math.min(iw, Math.ceil((VW - x0) / K)); if (b <= a) continue;
    ctx.drawImage(img, a, 0, b - a, ih, x0 + a * K, top + oy * K, (b - a) * K, ih * K);
  }
  if (list === ICE.L) iceWater(z, top);            // after the lake: the sun's light in the water under the ice (his rocks in front hide its sides)
}
// the sun's beams (the user, 2026-12-04: they must move): his beams sway a little about the hole they come through and breathe (the
// same light laid on again, more or less, as if clouds passed over the hole), and dust glitters in them
function iceBeams(img, X, Y) {
  const K = ICE.K, w = img.naturalWidth * K, h = img.naturalHeight * K, t = G.t;
  const sk = 0.03 * Math.sin(t * 0.21) + 0.012 * Math.sin(t * 0.57 + 1.3);   // the sway: a lean about their top
  ctx.save(); ctx.transform(1, 0, sk, 1, -sk * Y, 0);
  ctx.drawImage(img, X, Y, w, h);
  const br = 0.13 + 0.1 * Math.sin(t * 0.33) + 0.05 * Math.sin(t * 1.07 + 2);
  if (br > 0.01) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = br; ctx.drawImage(img, X, Y, w, h); }
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#eaf8ff';
  for (const d of iceDust(img)) {                  // specks drifting slowly in the light, each catching it now and then
    const px = d[0] + 14 * Math.sin(t * 0.11 * d[3] + d[2] * 6), py = d[1] - ((t * 9 * d[3] + d[2] * 400) % 120) + 60;
    const a = 0.55 * Math.max(0, Math.sin(t * (0.9 + d[3]) + d[2] * 20)); if (a < 0.02) continue;
    ctx.globalAlpha = a; ctx.fillRect(X + px * K, Y + py * K, 2.2, 2.2);
  }
  ctx.restore();
}
function iceDust(img) {                            // places in his beams where the light is (made once): [x, y, seed, speed]
  if (BAKED.iceDust) return BAKED.iceDust;
  const w = img.naturalWidth >> 2, h = img.naturalHeight >> 2, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, out = [];
  for (let i = 0; out.length < 70 && i < 6000; i++) {
    const x = (hash(i * 1.37 + 0.2) * w) | 0, y = (hash(i * 2.71 + 0.9) * h) | 0; if (d[(y * w + x) * 4 + 3] < 70) continue;
    out.push([x * 4, y * 4, hash(i * 5.3 + 0.1), 0.5 + hash(i * 3.9 + 0.7)]);
  }
  return (BAKED.iceDust = out);
}
// the sun's light in the water under the ice (the user, 2026-12-04): soft shafts going down from the ice, drifting and breathing, and
// a ripple of brighter light just under it. In the lake's plane, inside WATER; drawn before his rocks in front
function iceWater(z, top) {
  const K = ICE.K, Wr = ICE.WATER, t = G.t, X = (px) => sx(z.x0 + px * K), Y = (py) => top + py * K, sh = iceShaft();
  if (X(Wr[2]) < 0 || X(Wr[0]) > VW) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const len = (Wr[3] - Wr[1]) * K;                 // (no straight edges anywhere: each shaft and each ripple is soft all round)
  for (let i = 0; i < 9; i++) {
    const h1 = hash(i * 4.1 + 0.3), h2 = hash(i * 7.7 + 1.9), cx = Wr[0] + (i + 0.5) / 9 * (Wr[2] - Wr[0]) + 50 * Math.sin(t * (0.07 + 0.05 * h1) + i * 1.7);
    const a = (0.32 + 0.22 * h2) * (0.5 + 0.5 * Math.sin(t * (0.4 + 0.3 * h1) + i * 2.3)); if (a <= 0.01) continue;
    const w = (60 + 90 * h1) * K, lean = -0.22 - 0.1 * h2;
    ctx.save(); ctx.globalAlpha = a; ctx.transform(1, 0, lean, 1, X(cx) - lean * Y(Wr[1]), 0);   // leaning a little, like his beams
    ctx.drawImage(sh, -w / 2, Y(Wr[1]) - 10 * K, w, len + 10 * K); ctx.restore();
  }
  const gl = SPR.cyan;                             // the ripple of light just under the ice: soft spots of light coming and going
  for (let i = 0; i < 22 && gl; i++) {
    const h1 = hash(i * 9.1 + 0.6), px = Wr[0] + 60 + h1 * (Wr[2] - Wr[0] - 120) + 30 * Math.sin(t * 0.5 + i), py = Wr[1] + 22 + 14 * hash(i * 3.3 + 2.2);
    const a = 0.22 * Math.max(0, Math.sin(t * (1.1 + h1) + i * 2.9)); if (a < 0.01) continue;
    const r = (40 + 50 * hash(i * 6.1)) * K; ctx.globalAlpha = a; ctx.drawImage(gl, X(px) - r * 1.6, Y(py) - r * 0.35, r * 3.2, r * 0.7);
  }
  ctx.restore();
}
function iceShaft() {                              // one soft shaft of light (made once): fading in at the top, out at the bottom and to both sides
  if (BAKED.iceShaft) return BAKED.iceShaft;
  const w = 64, h = 256, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx2 = Math.pow(Math.max(0, 1 - Math.abs(x / (w - 1) * 2 - 1)), 1.6), v = y / (h - 1), sy2 = Math.min(1, v / 0.12) * Math.pow(1 - v, 1.4);
    const o = (y * w + x) * 4; d.data[o] = 200; d.data[o + 1] = 244; d.data[o + 2] = 255; d.data[o + 3] = Math.round(255 * sx2 * sy2 * 0.5);
  }
  g.putImageData(d, 0, 0); return (BAKED.iceShaft = c);
}
// the way out (the user, 2026-12-04): only the end of his hanging track sticking out of the dark at the picture's right edge, where he
// drew it; seen only from the right side of the hall, so the player guesses that is the way on. In the plane he runs in, behind his
// rocks in front (they hide its feet, as in his picture). The icicle stairs up to it come in stage 2
function iceStubX(z, vw) {                        // (the user, 2026-12-04: fixed to the screen's right edge, so on any screen, one monitor or two or a phone,
  const [, hi] = iceRange(vw);                     // it sticks out of it the same way when the camera is at the hall's right end: STUB.show of his picture's px)
  return z.x0 + (ICE.W / 2 + hi) * ICE.K + vw / 2 - ICE.STUB.show * ICE.K;
}
function drawIceStub() {
  const tr = im('ice_track'); if (!tr) return;
  for (let k = 0; k < obs.length; k++) {
    const z = obs[k]; if (z.t !== 'ice') continue;
    const S = ICE.STUB, K = ICE.K, k8 = S.s / 0.8 * K, X = sx(iceStubX(z, VW));   // (ice_track is his track at 0.8)
    if (X > VW || X + tr.naturalWidth * k8 < 0) continue;
    ctx.drawImage(tr, X, sy(ICE.FLOOR * K) + S.y * K, tr.naturalWidth * k8, tr.naturalHeight * k8);
  }
}
/* ---- the ice hall's falling icicles (stage 2; the user, 2026-12-05: "only the falling for now, no damage yet"). His four icicles
   (his spec 2026-12-03): small (Layer 5) shatter on the ice; medium (Layer 4) stick in it without piercing it; large (Layer 2) hit
   hard and pierce it; huge (Layer 3) pierce it and stand (the stairs, later). Stuck in the ice (his rule, 2026-12-05): the part in the
   ice is not seen, nothing shows in the thick ice; a tip that goes below the thick ice shows a little in the water under it. Lit
   like the place they are in (his rule, 2026-12-04: darker in the corners, as his picture is). Each one first trembles at the ceiling
   right above where it lands (the player must read where it falls), then drops straight down. All in his picture's pixels:
   col = x, row = y down from its top; he runs on row ICE.FLOOR.
   K: per kind, his file, its scale, how deep it goes into the ice (px, a range), and in his file its top, its tip's row and column.
   SLAB: every 40 px of his picture, the row where the thick ice ends below (its frosted underside included; traced on his picture).
   UNDER: how much of a tip shows in the water: right under the ice, deeper down, over how many px (FADE: soft in from the ice). The
   rain (MIX, EVERY) is only a test rhythm until the damage and the stairs come; STAND: at most this many stuck at once (then the
   oldest breaks), HUGE: at most this many huge ones */
/* (2026-12-06, his second list) each one its own size (SIZE: times its kind's scale) and its own depth (d), so no two stand alike; the rain
   grows denser to the tour's end (TOUR s; EVERY: the gap between two, at the start and at the end; DRIPS: melt water falling, per second,
   start and end: the ice is melting, that is why they fall); a falling one kills (BODY: how wide it is at its top, his file's px from
   its tip column); a large or huge one landing near him (BLAST: world px) throws him back and down in slow motion; at TOUR the three huge
   ones of the stairs (STAIR: picture px left of the track's end, and how high their tops stand above the ice) come down one by one
   (GAP s apart), and he climbs them to the track's end and hangs on it. CAP: the top of an icicle of the stairs, his file's px (l..r, its top row) */
const ICI = {
  K: { s: { n: 'ice_ic5', s: 0.55, d: [0, 0], top: 55, tip: 261, tx: 47, cap: [26, 85] }, m: { n: 'ice_ic4', s: 0.25, d: [20, 110], top: 97, tip: 801, tx: 100, cap: [13, 157] },
    l: { n: 'ice_ic2', s: 0.4, d: [100, 230], top: 84, tip: 778, tx: 94, cap: [35, 149] }, h: { n: 'ice_ic3', s: 0.6, d: [170, 300], top: 93, tip: 952, tx: 214, cap: [130, 310] } },
  SIZE: [0.72, 1.25], FAR: [-38, -12], NEAR: [-2, 8], TOUR: 80, EVERY: [2.2, 0.55], DRIPS: [5, 16], FREE: 150, BLAST: { l: 110, h: 170 },
  STAIR: { dx: [-790, -544, -298], hpx: [112, 160, 224], GAP: 0.7, CLEAR: 12 },
  MIX: [['s', 0.45], ['m', 0.3], ['l', 0.18], ['h', 0.07]], FIRST: 1.5, SHAKE: 0.8, HANG: 0.3, G: 1500, BLAST_MIN: 250, BACK: 28,   // G: slower than real (2600 was too fast to see, the user); BLAST_MIN: an icicle shorter than this (his px, above its tip) throws nobody; BACK: his back's height lying on the ice (world)
  SLAB: [889, 882, 907, 911, 901, 914, 896, 901, 882, 875, 876, 899, 869, 871, 869, 873, 904, 870, 878, 870, 879, 872, 879, 880, 879, 886, 888, 881, 883, 884, 885, 886, 895, 893, 884, 886, 888, 887, 888, 881, 885, 886, 881, 880, 882, 887, 884, 895, 886, 874, 888, 905, 895, 899, 902, 886, 884, 874, 893, 892, 897, 901, 886, 888, 914],
  UNDER: [0.55, 0.28, 140], FADE: 10, WATER: [70, 170, 215], SHADE: '4,12,26', WARN: { R: { s: 22, m: 36, l: 46, h: 66 }, A: [0.4, 0.85], N: 78 }, LIT: 150, STAND: 6, HUGE: 2 };
function iciSlab(col) { const S = ICI.SLAB, f = clamp(col / 40, 0, S.length - 1), i = Math.min(S.length - 2, Math.floor(f)); return lerp(S[i], S[i + 1], f - i); }
function iceLight() {                              // his picture's light, made once: its layers composed very small (that blurs it), brightness 0..1
  if (BAKED.iceLight) return BAKED.iceLight;
  const imgs = ICE.L.map((l) => im(l[0])); if (imgs.some((i) => !i)) return null;
  const q = 32, w = Math.ceil(ICE.W / q), h = Math.ceil(ICE.H / q), c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = ICE.EDGE; g.fillRect(0, 0, w, h);
  ICE.L.forEach(([, ox, oy], i) => g.drawImage(imgs[i], ox / q, oy / q, imgs[i].naturalWidth / q, imgs[i].naturalHeight / q));
  const d = g.getImageData(0, 0, w, h).data, L = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
  return (BAKED.iceLight = { q, w, h, L });
}
function iceLit(col, row) {                        // how lit an icicle is at this place of his picture (1 = his file as it is), smoothly between the samples
  const m = iceLight(); if (!m) return 1;
  const fx = clamp(col / m.q - 0.5, 0, m.w - 1.001), fy = clamp(row / m.q - 0.5, 0, m.h - 1.001), x = fx | 0, y = fy | 0, u = fx - x, v = fy - y, L = m.L, w = m.w;
  const b = lerp(lerp(L[y * w + x], L[y * w + x + 1], u), lerp(L[(y + 1) * w + x], L[(y + 1) * w + x + 1], u), v);
  return clamp(b * 255 / ICI.LIT, 0.2, 1);
}
function iciPaint(c) {                             // its picture lit like where it is now: the light down its length laid on as shade (only on it)
  const k = ICI.K[c.k], img = im(k.n); if (!img) return null;
  const w = Math.ceil(img.naturalWidth * c.s), h = Math.ceil(img.naturalHeight * c.s);
  let cv = c.cv; if (!cv) { cv = c.cv = document.createElement('canvas'); cv.width = w; cv.height = h; }
  const g = cv.getContext('2d'), row0 = c.ty - k.tip * c.s;
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h);
  for (let i = 0; i <= 5; i++) gr.addColorStop(i / 5, 'rgba(' + ICI.SHADE + ',' + (1 - iceLit(c.col, row0 + h * i / 5)).toFixed(3) + ')');
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  return cv;
}
function iciStick(c) {                             // stuck: painted once more where it stands, then what is in the ice taken away
  const cv = iciPaint(c); if (!cv) return;
  const k = ICI.K[c.k], g = cv.getContext('2d'), w = cv.width, h = cv.height, col0 = c.col - k.tx * c.s, row0 = c.ty - k.tip * c.s;
  const id = g.getImageData(0, 0, w, h), d = id.data, [A0, A1, AL] = ICI.UNDER, Wc = ICI.WATER, F = c.f;
  for (let y = 0; y < h; y++) {
    const row = row0 + y; if (row < F - 2) continue;
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4; if (!d[o + 3]) continue;
      const sb = iciSlab(col0 + x); let a;
      if (row < F + 1) a = (F + 1 - row) / 3;    // soft where it goes into the ice (no hard cut)
      else if (row < sb) a = 0;                  // in the ice: nothing
      else {                                     // under the thick ice, in the water: a little of it, fading deeper, in the water's colour
        const u = row - sb; a = Math.min(1, u / ICI.FADE) * lerp(A0, A1, Math.min(1, u / AL));
        for (let j = 0; j < 3; j++) d[o + j] = Math.round(d[o + j] * 0.6 + Wc[j] * 0.4);
      }
      d[o + 3] = Math.round(d[o + 3] * a);
    }
  }
  g.putImageData(id, 0, 0); c.baked = true;
}
function iciPan(c) { return P.ice ? clamp((P.ice.x0 + c.col * ICE.K - P.x) / (VW / camZ * 0.45), -0.9, 0.9) : 0; }   // where it is, heard: left or right of him
function iciDrop(z, kind, col, o) {                // one icicle at the ceiling above col (his picture's px), trembling before it falls
  o = o || {};
  const k = ICI.K[kind], s = o.s || k.s * rnd(ICI.SIZE[0], ICI.SIZE[1]), body = (k.tip - k.top) * s;
  const f = ICE.FLOOR + (o.f !== undefined ? o.f : kind === 's' ? 0 : Math.random() < 0.5 ? rnd(ICI.FAR[0], ICI.FAR[1]) : rnd(ICI.NEAR[0], ICI.NEAR[1]));   // where it goes into the ice: further back (higher) or nearer the screen
  const c = { k: kind, s, col, f, x0: z.x0, ty: body * (1 - ICI.HANG), st: 'hang', t: 0, v: 0, d: o.d !== undefined ? o.d : rnd(k.d[0], k.d[1]), stair: !!o.stair, cv: null, baked: false };
  (z.ici = z.ici || []).push(c);
  if (!Snd.sfx('stal_crack', { pan: iciPan(c) })) Snd.crack();   // from its side: left or right of him
  return c;
}
function iciHalf(c) { const k = ICI.K[c.k]; return Math.max(k.tx - k.cap[0], k.cap[1] - k.tx) * c.s; }   // how far it reaches either side of its tip (picture px)
function iciPick(z) {                              // where he will be when it lands (bounced off the walls), give or take
  let r = Math.random(), kind = 's';
  for (const [n, p] of ICI.MIX) { if (r < p) { kind = n; break; } r -= p; }
  const list = z.ici || [], stuck = list.filter((c) => c.st === 'stuck'), up = list.filter((c) => c.st !== 'stuck');
  if (kind === 'h' && stuck.filter((c) => c.k === 'h' && !c.stair).length >= ICI.HUGE) kind = 'l';
  const k = ICI.K[kind], gpx = ICI.G / ICE.K, tFall = ICI.SHAKE + Math.sqrt(2 * Math.max(1, ICE.FLOOR - (k.tip - k.top) * k.s * (1 - ICI.HANG)) / gpx);
  const tl = (z.tl - z.x0) / ICE.K, tr = (z.tr - z.x0) / ICE.K;
  const hiCol = z.stairCol ? z.stairCol - ICI.FREE : ICE.TR - 30;   // (from shortly before the stairs come, none falls near them)
  let at = (P.x - z.x0) / ICE.K + P.vx * tFall / ICE.K;
  for (let i = 0; i < 3; i++) { if (at > tr) at = 2 * tr - at; if (at < tl) at = 2 * tl - at; }
  const free = (col, room) => !up.some((c) => Math.abs(c.col - col) < ICI.FREE) && (!room || !stuck.some((c) => Math.abs(c.col - col) < 70 + iciHalf(c)));   // never two coming down on top of each other
  for (let i = 0; i < 10; i++) {
    const col = clamp(at + rnd(-220, 220), ICE.TL + 30, hiCol);
    if (free(col, kind !== 's')) return iciDrop(z, kind, col);
  }
  for (let i = 0; i < 6; i++) { const col = clamp(at + rnd(-260, 260), ICE.TL + 30, hiCol); if (free(col, false)) return iciDrop(z, 's', col); }   // no room to stand: a small one (it shatters)
  return null;
}
function iciWorld(c) { return [c.x0 + c.col * ICE.K, (ICE.FLOOR - c.ty) * ICE.K]; }   // its tip in the world
function iciHits(c) {                              // does it, falling, go through him? (its body: a cone from its tip up to its full width)
  const k = ICI.K[c.k], K = ICE.K, [wx, tipY] = iciWorld(c), len = (k.tip - k.top) * c.s * K, topY = tipY + len;
  const y0 = Math.max(P.y + 6, tipY), y1 = Math.min(P.y + 86, topY); if (y1 <= y0) return false;
  const hw = iciHalf(c) * K * 0.8 * clamp((y1 - tipY) / len, 0.08, 1);
  return Math.abs(P.x - wx) < hw + 11;
}
function iceFallStep(dt) {
  const z = P.ice; if (!z) return;
  const S = ICI.STAIR, K = ICE.K;
  if (z.cut === 3 && st === 'play') {
    z.tt = (z.tt === undefined ? (TEST_LATE ? ICI.TOUR - TEST_LATE : 0) : z.tt) + dt;
    const p = clamp(z.tt / ICI.TOUR, 0, 1);
    if (!z.stairCol && z.tt >= ICI.TOUR - S.CLEAR) z.stairCol = (iceStubX(z, VW / camZ) - z.x0) / K + S.dx[0] - 60;   // the rain keeps off the stairs' place
    if (z.iciT === undefined) z.iciT = ICI.FIRST;
    if ((z.iciT -= dt) <= 0) { iciPick(z); z.iciT = lerp(ICI.EVERY[0], ICI.EVERY[1], p) * rnd(0.75, 1.25); }
    if (z.tt >= ICI.TOUR) iciStairs(z, dt);
    z.dripA = (z.dripA || 0) + dt * lerp(ICI.DRIPS[0], ICI.DRIPS[1], p);
    while (z.dripA >= 1) { z.dripA -= 1; iciDrip(z); }
  }
  const list = z.ici || [];
  for (let i = list.length - 1; i >= 0; i--) {
    const c = list[i], k = ICI.K[c.k]; c.t += dt;
    if (c.st === 'hang') {
      if (Math.random() < dt * 14) { const [wx] = iciWorld(c); puff(wx + rnd(-8, 8) * c.s * 4, ICE.FLOOR * K - 4, 1, { c: '#cfefff', s0: 5, s1: 30, g: 900, r0: 0.8, r1: 1.8, life: 1.2, nb: true }); }   // ice crumbs off the ceiling
      if (c.t >= ICI.SHAKE) { c.st = 'fall'; c.t = 0; c.ty0 = c.ty; Snd.sfx('stal_fall', { pan: iciPan(c) }); }
    } else if (c.st === 'fall') {
      c.v += ICI.G / K * dt; c.ty += c.v * dt;
      if (st === 'play' && P.inv <= 0 && !P.iceHang && iciHits(c)) iciKill(c);
      if (c.ty >= c.f) iciHit(z, c, i);
    }
  }
  if (z.ish) for (let i = z.ish.length - 1; i >= 0; i--) {   // shards of a broken one: thrown up, one bounce on the ice, then gone
    const s = z.ish[i]; s.life -= dt; if (s.life <= 0) { z.ish.splice(i, 1); continue; }
    s.vy -= 1800 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt;
    if (s.y < s.r && s.vy < 0) { s.y = s.r; s.vy = s.b ? 0 : -s.vy * 0.3; s.vx *= s.b ? 0.2 : 0.55; s.vr *= 0.4; s.b = true; }
  }
  if (z.drips) for (let i = z.drips.length - 1; i >= 0; i--) {   // melt water: a drop falls, then a little splash where it meets the ice
    const q = z.drips[i];
    if (q.spl !== undefined) { if ((q.spl += dt) > 0.35) z.drips.splice(i, 1); continue; }
    q.v += 1500 * dt; q.row += q.v * dt / K;
    if (q.row >= q.end) { q.row = q.end; q.spl = 0; if (Math.random() < 0.08) Snd.sfx('drip', { v: 0.25 }); }
  }
}
function iciDrip(z) {                              // one drop from the icicles above, somewhere in view (and a little past its edges)
  const vw = VW / camZ, col = (camX - z.x0) / ICE.K + rnd(-0.05, 1.05) * vw / ICE.K;
  if (col < 0 || col > ICE.W) return;
  (z.drips = z.drips || []).push({ col, row: rnd(60, 330), v: rnd(0, 80), end: ICE.FLOOR + rnd(-26, 20), r: rnd(0.8, 1.4) });
}
function iciKill(c) {                              // a falling icicle hits him: it drives him down and nails him to the ice (the user, 2026-12-06)
  const fx = P.ice && P.fx < 0 ? -1 : 1, [wx] = iciWorld(c);
  c.kill = true; c.d = Math.max(c.d, 18);
  P.pin = { c, fx, x0: P.x, x1: wx - fx * 72, ang: 0 };
  die('icicle');
  shake = Math.max(shake, 16); flashWhite = Math.max(flashWhite, 0.12);
  puff(P.x, P.y + 60, 18, { c: '#e4f7ff', s0: 80, s1: 360, up: true, g: 1100, r0: 1, r1: 2.8, life: 0.8, nb: true });
}
function iciPinned(c, cv, X, Y) {                 // the one that killed him ends in his back: what would be inside him is not drawn (a soft edge, no hard cut)
  const K = ICE.K, p = P.pin, cutY = sy(P.y + Math.max(ICI.BACK, 94 * (1 - (p.u || 0)))), cy = (cutY - Y) / K;   // (his picture's px down the icicle)
  if (cy >= cv.height) { ctx.drawImage(cv, X, Y, cv.width * K, cv.height * K); return; }
  let t = BAKED.iciPin; if (!t) t = BAKED.iciPin = document.createElement('canvas');
  if (t.width !== cv.width || t.height !== cv.height) { t.width = cv.width; t.height = cv.height; }
  const g = t.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, t.width, t.height); g.drawImage(cv, 0, 0);
  const gr = g.createLinearGradient(0, cy - 3, 0, cy + 3); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.fillRect(0, Math.max(0, cy - 3), t.width, t.height); g.globalCompositeOperation = 'source-over';
  ctx.drawImage(t, X, Y, t.width * K, t.height * K);
}
function iciStairs(z, dt) {                        // the three huge ones of the stairs, one after another, where they must stand
  const S = ICI.STAIR, K = ICE.K, k = ICI.K.h;
  if (!z.stairs) z.stairs = { n: 0, t: 0, base: (iceStubX(z, VW / camZ) - z.x0) / K };
  const q = z.stairs; if (q.n >= 3) return;
  if ((q.t -= dt) > 0) return;
  const col = q.base + S.dx[q.n], d = (k.tip - k.top) * k.s - 6 - S.hpx[q.n];   // deep enough that its top stands just so high
  for (let i = (z.ici || []).length - 1; i >= 0; i--) {   // whatever stands in its place breaks
    const o = z.ici[i]; if (o.stair || Math.abs(o.col - col) > 140 + iciHalf(o)) continue;
    if (o.st === 'stuck') { iciPaint(o); iciBreak(z, o); } z.ici.splice(i, 1);
  }
  iciDrop(z, 'h', col, { s: k.s, d, stair: true, f: 0 });   // (in his row: he stands on them)
  q.n++; q.t = S.GAP;
}
function iciCap(c) {                               // the top of a stuck icicle of the stairs: [middle x, half width, height] in the world
  const k = ICI.K[c.k], K = ICE.K, [wx] = iciWorld(c);
  return [wx + ((k.cap[0] + k.cap[1]) / 2 - k.tx) * c.s * K, (k.cap[1] - k.cap[0]) / 2 * c.s * K * 0.9, (ICE.FLOOR - (c.ty - (k.tip - k.top) * c.s + 6)) * K];
}
function iciFeet(prevY) {                          // standing on (or coming down onto) the stairs' icicles: true when it holds him
  const z = P.ice; if (!z || !z.ici) return false;
  for (const c of z.ici) {
    if (!c.stair || c.st !== 'stuck') continue;
    const [cx, hw, cy] = iciCap(c); if (Math.abs(P.x - cx) > hw) continue;
    if (P.grounded && P.onIci === c) { P.y = cy; return true; }
    if (!P.grounded && P.vy <= 0 && P.y <= cy && prevY >= cy - 8) {
      const hard = P.vy < -520;
      P.y = cy; P.grounded = true; P.vy = 0; P.onIci = c; Snd.land(hard); P.landT = P.landD = 0.18; P.landHard = hard;
      P.ph = Math.ceil(P.ph / Math.PI - 1e-6) * Math.PI;
      puff(P.x, cy + 2, 5, { c: '#e4f7ff', s0: 30, s1: 140, up: true, g: 900, r1: 2, life: 0.4, nb: true });
      return true;
    }
  }
  if (P.onIci) { P.onIci = null; if (P.grounded && P.y > 1) { P.grounded = false; P.vy = 0; } }   // walked off its edge: he falls
  return false;
}
function iciHit(z, c, i) {                         // it meets the ice
  const [wx] = iciWorld(c), big = c.k === 'l' || c.k === 'h';
  if (c.k === 's' && !c.kill) { c.ty = c.f; iciPaint(c); iciBreak(z, c); z.ici.splice(i, 1); shake = Math.max(shake, 3); return; }
  c.ty = c.f + c.d; c.st = 'stuck'; c.t = 0; iciStick(c);
  puff(wx, 2, big ? 30 : 10, { c: '#e4f7ff', s0: big ? 120 : 60, s1: big ? 520 : 260, up: true, g: 1000, r0: 1, r1: big ? 3.2 : 2.4, life: big ? 0.9 : 0.6, nb: true });   // ice thrown up where it went in
  if (big) puff(wx, 2, 14, { c: '#bfe8ff', s0: 260, s1: 620, up: true, g: 1400, r0: 1.6, r1: 3.6, life: 0.7, nb: true });
  if (big) iciBurst(wx, c.k === 'h' ? 1 : 0.5);
  shake = Math.max(shake, { m: 6, l: 15, h: 20 }[c.k] * (c.s / ICI.K[c.k].s)); if (big) flashWhite = Math.max(flashWhite, 0.06);
  if (!Snd.sfx('stal_impact')) Snd.thud(); if (big) Snd.thud();
  if (big && st === 'play') {                      // close by, the blow and the flying ice throw him back and down
    const dx = P.x - wx, R = ICI.BLAST[c.k] * Math.min(1, c.s / ICI.K[c.k].s);   // only close by: about 2 m for a large one, 3.5 m for a huge one (he is about 90 px tall); never more for a bigger one (the user, 2026-12-06: a far one does nothing to him)
    if ((ICI.K[c.k].tip - ICI.K[c.k].top) * c.s >= ICI.BLAST_MIN && Math.abs(dx) < R && P.y < 70 && !P.iceT && !P.iceHang && !P.onIci) iceThrow(dx < 0 ? -1 : 1, 1 - Math.abs(dx) / R);
  }
  const stuck = z.ici.filter((o) => o.st === 'stuck' && !o.stair);   // too many standing: the oldest breaks
  if (stuck.length > ICI.STAND) { const o = stuck[0]; iciPaint(o); iciBreak(z, o); z.ici.splice(z.ici.indexOf(o), 1); }
}
function iciShot(z, s) {                           // a thrown pickaxe breaks a stuck icicle (the user, 2026-12-06), never one of the stairs (his way out)
  if (!z.ici) return false;
  const K = ICE.K;
  for (let i = 0; i < z.ici.length; i++) {
    const c = z.ici[i]; if (c.st !== 'stuck' || c.stair) continue;
    const k = ICI.K[c.k], [wx] = iciWorld(c), x0 = wx + (k.cap[0] - k.tx) * c.s * K, x1 = wx + (k.cap[1] - k.tx) * c.s * K;
    const top = (ICE.FLOOR - (c.ty - (k.tip - k.top) * c.s)) * K;   // its top above the ice (the ice: 0)
    if (s.x + 6 < x0 || s.x - 6 > x1 || s.y > top + 6 || s.y < -8) continue;
    iciPaint(c); iciBreak(z, c); z.ici.splice(i, 1);
    if (!Snd.sfx('stal_impact')) Snd.thud();
    puff(s.x, s.y, 9, { k: 'spark', s0: 120, s1: 420, up: true, g: 700, life: 0.35 });
    puff(s.x, s.y, 14, { c: '#e4f7ff', s0: 80, s1: 380, up: true, g: 1000, r0: 1, r1: 2.6, life: 0.7, nb: true });
    shake = Math.max(shake, 6); hitstop = Math.max(hitstop, 0.05); G.stats.smashes++;
    return true;
  }
  return false;
}
function iciBurst(x, k) {                          // a big one going in bursts the ice like a blast (the user, 2026-12-06): fine ice dust and sharp shards
  puff(x, 2, Math.round(90 * k), { c: '#eefaff', s0: 200, s1: 1100, up: true, g: 1300, r0: 1.4, r1: 3.6, life: 1.2, nb: true });   // k: 1 huge, 0.5 large
  for (let i = 0; i < Math.round(44 * k) && parts.length < PCAP; i++) {
    const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), sp = rnd(260, 1150), l = rnd(1.1, 2);
    parts.push({ x: x + rnd(-14, 14), y: 4, vx: Math.cos(a) * sp, vy: -Math.sin(a) * sp, life: l, max: l, g: 1500, r: rnd(4, 13) * (0.6 + 0.4 * k), ice: true, rot: rnd(0, 6.3), vr: rnd(-16, 16) });
  }
}
function iciBreak(z, c) {                          // his icicle as it is lit, broken into ragged pieces along its length that fly off
  const k = ICI.K[c.k], src = c.cv; if (!src) return;
  const w = src.width, h = src.height, y0 = k.top * c.s, row0 = c.ty - k.tip * c.s;
  const bot = Math.min(k.tip * c.s, c.f - row0);   // only what is above the ice breaks off (what is in it stays unseen)
  const n = c.k === 's' ? 5 : 8, cut = [], jag = 5 * (1 + c.s * 3);
  for (let j = 0; j <= n; j++) {                   // jagged cut lines across it
    const yy = y0 + (bot - y0) * j / n, pts = [];
    for (let x = -4; x <= w + 10; x += 7) pts.push([x, j === 0 ? 0 : clamp(yy + rnd(-jag, jag), 0, bot)]);
    cut.push(pts);
  }
  const [wx] = iciWorld(c), ox = wx - k.tx * c.s * ICE.K, K = ICE.K, xl = -4;
  z.ish = z.ish || [];
  for (let j = 0; j < n; j++) {
    const a = cut[j], b = cut[j + 1], top = Math.max(0, Math.min(...a.map((p) => p[1])) - 1), btm = Math.min(h, Math.max(...b.map((p) => p[1])) + 1);
    if (btm - top < 2) continue;
    const pw = w + 8, ph = Math.ceil(btm - top);
    const pc = document.createElement('canvas'); pc.width = pw; pc.height = ph; const g = pc.getContext('2d');
    g.beginPath(); a.forEach((p, m) => (m ? g.lineTo : g.moveTo).call(g, p[0] - xl, p[1] - top)); for (let m = b.length - 1; m >= 0; m--) g.lineTo(b[m][0] - xl, b[m][1] - top);
    g.closePath(); g.save(); g.clip(); g.drawImage(src, -xl, -top); g.restore();
    const cx = ox + (xl + pw / 2) * K, cyRow = row0 + top + ph / 2, cy = Math.max(4, (ICE.FLOOR - cyRow) * K), life = rnd(0.9, 1.5);
    z.ish.push({ cv: pc, w: pw * K, h: ph * K, x: cx, y: cy, vx: (cx - wx) * 3 + rnd(-220, 220), vy: rnd(140, 480) + (1 - j / n) * 120, rot: 0, vr: rnd(-14, 14), life, max: life, r: Math.min(pw, ph) * K * 0.3 });
  }
  puff(wx, 3, 14, { c: '#e8f8ff', s0: 80, s1: 360, up: true, g: 1000, r0: 0.8, r1: 2.2, life: 0.7, nb: true });   // ice dust and glitter
  puff(wx, 6, 5, { k: 'glint', c: '#c8f2ff', s0: 30, s1: 140, up: true, g: 300, life: 0.8 });
  Snd.smash('stal');
}
function iciDraw(z, near) {                        // in the plane he runs in, in front of the lake, behind his rocks in front; near: those stuck nearer the
  const list = z.ici, K = ICE.K, top = sy(ICE.FLOOR * K);   // screen than he runs (and the one that killed him), drawn over him
  if (!near && z.drips && z.drips.length) {                 // melt water: thin falling streaks, a tiny ring of splash where they land
    ctx.save(); ctx.lineCap = 'round';
    for (const q of z.drips) {
      const X = sx(z.x0 + q.col * K), Y = top + q.row * K; if (X < -10 || X > VW + 10) continue;
      if (q.spl === undefined) {
        const L = clamp(q.v * 0.018, 2, 16) * K; ctx.strokeStyle = 'rgba(190,232,255,0.55)'; ctx.lineWidth = 1.6 * q.r;
        ctx.beginPath(); ctx.moveTo(X, Y - L); ctx.lineTo(X, Y); ctx.stroke();
      } else {
        const u = q.spl / 0.35; ctx.strokeStyle = 'rgba(200,238,255,' + (0.5 * (1 - u)).toFixed(3) + ')'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(X, Y, 2 + 7 * u * q.r, 0.6 + 1.6 * u, 0, 0, 6.3); ctx.stroke();
      }
    }
    ctx.restore();
  }
  if (!near && list) for (const c of list) {                // the warning (the user, 2026-12-06): its shadow on the ice where it will land (the main
    if (c.st !== 'hang' && c.st !== 'fall') continue;        // sign: grows darker and tighter as it comes), and a thin trickle of snow from it while it trembles
    const k = ICI.K[c.k], X = sx(z.x0 + c.col * K); if (X < -80 || X > VW + 80) continue;
    const iceY = top + c.f * K, u = c.st === 'hang' ? 0.3 * c.t / ICI.SHAKE : 0.3 + 0.7 * clamp((c.ty - c.ty0) / Math.max(1, c.f - c.ty0), 0, 1);
    const r = ICI.WARN.R[c.k] * (c.s / k.s) * (1.7 - 0.7 * u) * K, a = ICI.WARN.A[0] + (ICI.WARN.A[1] - ICI.WARN.A[0]) * u;
    ctx.save(); ctx.translate(X, iceY); ctx.scale(1, 0.34);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(' + ICI.SHADE + ',' + a.toFixed(3) + ')'); g.addColorStop(0.55, 'rgba(' + ICI.SHADE + ',' + (a * 0.6).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + ICI.SHADE + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fill(); ctx.restore();
    if (c.st === 'hang') {
      const tipY = top + c.ty * K, H = iceY - tipY, on = Math.min(1, c.t / 0.2); ctx.fillStyle = '#dcf3ff';
      for (let i = 0; i < ICI.WARN.N; i++) {
        const q = (i * 0.618 + c.t * (1.1 + (i % 3) * 0.25)) % 1, y = tipY + H * Math.pow(q, 1.4), x = X + Math.sin(i * 12.9898) * 3 * K + Math.sin(c.t * 7 + i) * K;
        ctx.globalAlpha = on * (1 - q * 0.3); const d = (1.4 + (i % 3) * 1.1) * K, L = d * (1 + 3 * q); ctx.fillRect(x - d / 2, y - L, d, L);   // grains stretch as they speed up
        if (q > 0.93) { const u = (q - 0.93) / 0.07; ctx.globalAlpha = on * 0.8 * (1 - u); ctx.fillRect(x - (2 + 9 * u) * K, iceY - (1 + 2 * u) * K, (4 + 18 * u) * K, 1.6 * K); }   // and a little splash where they meet the ice (the user: more of them, the shadow is not always seen)
      }
      ctx.globalAlpha = 1;
    }
  }
  if (list) for (const c of list) {
    if (near !== (c.kill || (c.st === 'stuck' && c.f > ICE.FLOOR - 6))) continue;
    const k = ICI.K[c.k], cv = c.st === 'stuck' && c.baked ? c.cv : iciPaint(c); if (!cv) continue;
    let dx = 0;
    if (c.st === 'hang') dx = Math.sin(c.t * 71) * 1.6 * (0.4 + c.t / ICI.SHAKE);   // trembling, harder just before it lets go
    // stuck ones have no motion of their own: they shake only with the whole view (the user, 2026-12-06: one shake for everything)
    const dy = 0;
    const X = sx(z.x0 + (c.col - k.tx * c.s + dx) * K), Y = top + (c.ty - k.tip * c.s + dy) * K;
    if (X > VW || X + cv.width * K < 0) continue;
    if (c.kill && P.pin && P.pin.c === c) { iciPinned(c, cv, X, Y); continue; }
    ctx.drawImage(cv, X, Y, cv.width * K, cv.height * K);
  }
  if (!near && z.ish) for (const s of z.ish) {
    ctx.save(); ctx.globalAlpha = Math.min(1, s.life / 0.35); ctx.translate(sx(s.x), sy(s.y)); ctx.rotate(s.rot);
    ctx.drawImage(s.cv, -s.w / 2, -s.h / 2, s.w, s.h); ctx.restore();
  }
}
/* ---- thrown back by a big icicle landing near him (the user, 2026-12-06): the blow throws him away from it, high and far, in slow
   motion; he lands on his back, slides, and rolls over onto his feet; then he runs on. Off the walls he bounces back ---- */
const ICE_THROW = { G: 1500, VX: [380, 880], VY: [380, 680], SLIDE: 0.45, UP: 0.5 };
function iceThrow(s, k) {
  const T = ICE_THROW;
  P.iceT = { ph: 'fly', t: 0, s, ang: 0, hb: 0 };
  P.vx = s * lerp(T.VX[0], T.VX[1], k); P.vy = lerp(T.VY[0], T.VY[1], k); P.grounded = false; P.dashing = false;
  P.inv = Math.max(P.inv, 2.4); P.onIci = null;
  if (!demo) Snd.voice(Snd.has('v_ouch') ? 'v_ouch' : 'v_hurt', { force: true, clear: true, rate: Snd.has('v_ouch') ? 1 : 1.18 });   // 'ouch!' (the user)
  flashWhite = Math.max(flashWhite, 0.1); shake = Math.max(shake, 22);
}
function iceThrowStep(dt) {
  const T = P.iceT, z = P.ice, IT = ICE_THROW; T.t += dt;
  if (T.ph === 'fly') {
    P.vy -= IT.G * dt; P.x += P.vx * dt; P.y += P.vy * dt;
    if (P.x < z.tl - 30 || P.x > z.tr + 30) { P.x = clamp(P.x, z.tl - 30, z.tr + 30); P.vx = -P.vx * 0.35; Snd.thud(); shake = Math.max(shake, 8); }   // off the wall
    const s = Math.sign(P.vx) || T.s;
    T.ang += (s * Math.PI * 0.5 - T.ang) * Math.min(1, dt * 3.2);   // tipping over backwards as he flies
    const land = P.vy < 0 && P.y < 70;             // time comes back just before he lands
    timeScale += ((land ? 1 : LEAP_SLOW) - timeScale) * Math.min(1, dt * (land ? 12 : 14));
    Snd.setSlow((1 - timeScale) / (1 - LEAP_SLOW));
    T.hb += dt / Math.max(0.2, timeScale); if (!land && T.hb > 0.62) { T.hb = 0; if (!demo) Snd.heart(); }
    if (P.y <= 0 && P.vy < 0) {
      P.y = 0; P.vy = 0; T.ph = 'slide'; T.t = 0; T.s = s; T.ang = s * Math.PI * 0.5;
      timeScale = 1; Snd.setSlow(0); Snd.land(true); shake = Math.max(shake, 10);
      dust(P.x, 4, 4, { vx: 120, vy: 30, r0: 12, r1: 26, a: 0.55 });
      puff(P.x, 4, 10, { c: '#e4f7ff', s0: 60, s1: 260, up: true, g: 900, r1: 2.4, life: 0.5, nb: true });
    }
  } else if (T.ph === 'slide') {                   // on his back over the ice
    P.vx *= Math.exp(-dt * 3.5); P.x = clamp(P.x + P.vx * dt, z.tl - 30, z.tr + 30);
    if (Math.random() < dt * 30) puff(P.x, 3, 1, { c: '#e4f7ff', s0: 20, s1: 90, up: true, g: 800, r1: 1.8, life: 0.4, nb: true });
    if (T.t >= IT.SLIDE) { T.ph = 'up'; T.t = 0; }
  } else {                                         // over onto his feet
    P.vx *= Math.exp(-dt * 6); P.x = clamp(P.x + P.vx * dt, z.tl - 30, z.tr + 30);
    const u = clamp(T.t / IT.UP, 0, 1); T.ang = T.s * (Math.PI * 0.5 + Math.PI * 1.5 * ease(u));
    if (u >= 1) { P.iceT = null; P.grounded = true; P.vx = 0; P.dir = P.x > (z.tl + z.tr) / 2 ? -1 : 1; }
  }
}
/* ---- the way out (the user's drawing, 2026-12-06): up the stairs of three huge icicles, a jump from the top one, and he hangs from the
   end of his track; he pulls himself up onto it, runs off out of view, the view dips to black and the tunnel goes on ---- */
const ICE_HANG = { REACH: [20, 270], T: [0.15, 0.4, 0.6], RUN: 0.75, OUT: 0.5, BLACK: 0.3, IN2: 0.5 };   // T: catch, hang, pull up (as LEDGE_T)
// his track (ice_track, at ICE.STUB.s): its near rail's left end is 5 px in from the picture's left, its top 30 px down: his hands hold it there, he stands on it
function iceStubEnd(z) { return iceStubX(z, VW / camZ) + 5 * ICE.STUB.s; }
function iceRailY() { return (ICE.FLOOR - ICE.STUB.y) * ICE.K - 30 * ICE.STUB.s; }
function iceLastJump(dt) {                         // the user, 2026-12-06: the jump off the top stair to the track goes in slow motion (as the big jumps)
  const z = P.ice, q = z.stairs; let on = false;
  if (q && z.ici && !P.grounded && !P.iceHang && P.vx > 0) {
    const caps = z.ici.filter((c) => c.stair && c.st === 'stuck').map(iciCap);
    if (caps.length >= 3) { const top = caps.reduce((a, b) => (b[0] > a[0] ? b : a)); on = P.x > top[0] + top[1] * 0.3 && P.y > top[2] - 40; }
  }
  if (!on && !z.lastJ) return;
  z.lastJ = on;
  timeScale += ((on ? LEAP_SLOW : 1) - timeScale) * Math.min(1, dt * (on ? 14 : 12));
  if (!on && timeScale > 0.98) timeScale = 1;
  Snd.setSlow((1 - timeScale) / (1 - LEAP_SLOW));
  z.hb = (z.hb || 0) + dt / Math.max(0.2, timeScale); if (on && z.hb > 0.62) { z.hb = 0; if (!demo) Snd.heart(); }
}
function iceTryGrab() {
  const z = P.ice; if (!z || P.grounded || P.iceHang || P.iceT || st !== 'play') return;
  const x0 = iceStubEnd(z), ey = iceRailY();
  if (P.x < x0 - 45 || P.y < ey - HANDS - 80 || P.y > ey + 50) return;
  P.iceHang = { ph: 'in', t: 0, x0: P.x, y0: P.y, edge: x0, ey, T: ICE_HANG.T, rt: 0 };
  z.lastJ = false; timeScale = 1; Snd.setSlow(0);   // time comes back with the catch
  P.vx = 0; P.vy = 0; P.fx = 1; Snd.land(true); shake = Math.max(shake, 4);
  puff(x0, ey, 5, { k: 'rock', s0: 20, s1: 100, up: true, g: 1200, r0: 1.5, r1: 3.5, nb: true });
}
function iceHangStep(dt) {                         // as out of a hole (updateLedge): the catch, a moment hanging, the pull up, then run into the dark
  const H = P.iceHang, IH = ICE_HANG, [D, Hd, C] = H.T, z = P.ice;
  P.vy = 0; P.grounded = false;
  if (H.ph !== 'run') {
    H.t += dt;
    if (H.t < D) { const u = ease(H.t / D); P.x = lerp(H.x0, H.edge - LEDGE_DX, u); P.y = lerp(H.y0, H.ey - LEDGE_D, u); }
    else if (H.t < D + Hd) { H.ph = 'hold'; P.x = H.edge - LEDGE_DX; P.y = H.ey - LEDGE_D - 4 * Math.sin(Math.PI * (H.t - D) / Hd); }
    else {
      H.ph = 'up'; const c = ease(clamp((H.t - D - Hd) / C, 0, 1));
      P.y = lerp(H.ey - LEDGE_D, H.ey, c); P.x = lerp(H.edge - LEDGE_DX, H.edge + 14, ease(clamp((c - 0.35) / 0.65, 0, 1)));
      if (H.t >= D + Hd + C) { H.ph = 'run'; P.y = H.ey; P.grounded = true; P.landT = P.landD = 0.2; P.landHard = false; Snd.land(); }
    }
    return;
  }
  H.rt += dt; P.y = H.ey; P.grounded = true;       // along the track into the tunnel's dark mouth at the view's right edge
  const sp = G.runSpeed; P.x += sp * dt; P.ph += Math.PI * 2 * gaitFreq(sp) * dt; P.gsp = sp; P.fx = 1; P.vx = sp;
  if (H.rt >= IH.RUN) iceFade = Math.min(1, (H.rt - IH.RUN) / IH.OUT);
  if (H.rt >= IH.RUN + IH.OUT + IH.BLACK) iceLeave(z);   // black a moment, then the reward over the black
}
function iceMouth() {                              // the tunnel's mouth swallows him: the dark comes in from the view's right edge as he runs into it
  const H = P.iceHang; if (!H || H.ph !== 'run') return;
  const k = ease(clamp(H.rt / ICE_HANG.RUN, 0, 1)), w = VW * (0.12 + 0.5 * k), g = ctx.createLinearGradient(VW - w, 0, VW, 0);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.55, 'rgba(0,0,0,' + (0.75 * k) + ')'); g.addColorStop(1, 'rgba(0,0,0,' + Math.min(1, 0.4 + k) + ')');
  ctx.fillStyle = g; ctx.fillRect(VW - w, 0, w, VH);
}
function iceLeave(z) {                             // the cut out of the hall: on to the tunnel past its right column, the view comes back
  const nx = z.m1 + 40; G.xSkip = (G.xSkip || 0) + nx - P.x;
  P.ice = null; P.iceHang = null; P.iceT = null; P.onIci = null; P.x = nx; P.y = 0; P.vy = 0; P.vx = 0; P.grounded = true; P.dir = 1; P.fx = 1;
  z.ici = []; z.ish = []; z.drips = []; z.done = true;
  document.body.classList.remove('iceHall');
  camZ = 1; camGyR = 0; camX = P.x - VW * 0.3; W.x = Math.min(W.x, P.x - 700);
  G.iceOut = ICE_HANG.IN2;
  if (!demo && !G.sim && typeof MineReward !== 'undefined') {   // through the last stage: 1 HS (js/reward.js); the game stands still until its window is done
    paused = true; Snd.suspend();
    MineReward.give(1, () => { paused = false; last = performance.now(); Snd.resume(); pauseGame(); });   // then his pause screen (the user, 2026-12-06: not straight on behind the window): Resume, and the tunnel fades in
  }
}
function cryFoot(c) { return c.top - c.ch * 0.72; }  // the world height of a crystal's foot (it lands on it 72% of the way up)
// (the user, 2026-12-02: the rock stood behind the shelf and its crystal in front of it, and a crystal that big cannot grow out of
// so thin a tip.) Rock and crystal are one thing now, at one depth: both behind the shelf, the crystal drawn straight after its rock.
// The crystal grows out of the rock's upper body: its foot sits CRY_SEAT of its height below the rock's tip, where the rock is
// already one and a half to two times as wide as the crystal's foot; the tip stays hidden behind the crystal
const CRY_SEAT = 0.45;
function cryTip(c) { return cryFoot(c) + c.ch * CRY_SEAT; }
function cryPinH(c) { return Math.max(520, VH * camZ / CRY_ZOOM * 0.42) + cryTip(c); }   // the rock reaches well below the bottom of the view (VH * camZ: the same whatever the zoom)
function drawHallSpires() {                        // behind the track: in each gap the rock out of the deep and its crystal growing out of it
  const img = im('crystals');
  for (let i = 0; i < obs.length; i++) {
    const c = obs[i]; if (c.t !== 'crystal') continue;
    const pic = im('pin' + (c.pin + 1)), P0 = PIN[c.pin]; if (!pic) continue;
    const tip = cryTip(c), H = Math.max(200, cryPinH(c)), k = H / P0.h, W = P0.w * k, x = sx(c.cx);
    if (x + W < -20 || x - W > VW + 20) continue;
    const px = (c.flip ? P0.w - P0.peak : P0.peak) * k;
    ctx.save(); ctx.translate(x - px, sy(tip)); if (c.flip) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    ctx.drawImage(pic, 0, 0, W, H); ctx.restore();
    if (c.s || !img) continue;                     // (shattered: only the rock is left)
    const r = CRY[c.ci], kc = c.ch / r[3], u = G.t - c.hitT, fl = u < 0.6 ? Math.exp(-u * 9) * Math.sin(u * 42) : 0, y = sy(cryFoot(c));
    ctx.save(); ctx.translate(x, y); ctx.scale((c.flip ? -1 : 1) * (1 + 0.05 * fl), 1 - 0.07 * fl);   // one he lands on gives a little
    ctx.drawImage(img, r[0], r[1], r[2], r[3], -r[5] * kc, -r[4] * kc, r[2] * kc, r[3] * kc);
    ctx.restore();
    if (u < 1.2) {                                 // and rings: light runs through it and dies away
      const a = Math.exp(-u * 3.2);
      ctx.globalCompositeOperation = 'lighter'; glow(SPR.cyan, x, y - c.ch * 0.5, c.ch * (0.7 + 0.3 * a), 0.55 * a); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
  }
}
/* ---- the crystal hall's air over everything near (the user, 2026-12-02: the near things and the hall behind looked as if from two
   different pictures). A big soft blob of the hall's colour laid over the scene, heaviest at the bottom where the shelf, the spires and
   the rock below are, thinning out upwards into the hall; its edges very blurred (a small picture drawn over the whole view: soft by
   itself). It comes in softly from each mouth. HALL_FOG: its colour and how it is laid on ---- */
const HALL_FOG = { col: '#2f9fb4', mode: 'soft-light', a: 0.85, haze: 'rgba(90,190,210,0.10)', ramp: 520 };
let hallFogC = null, hallHazeC = null;
function hallFogTex() {
  if (BAKED.hallFog) return BAKED.hallFog;
  const W = 192, H = 108, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  for (let i = 0; i < 16; i++) {                   // overlapping soft blobs along the lower part, their tops at different heights (a ragged, cloudy top edge)
    const x = (i / 15) * W * 1.3 - W * 0.15, y = H * (0.58 + 0.26 * hash(i * 3.1 + 0.4)), r = H * (0.42 + 0.3 * hash(i * 7.3 + 1.1));
    const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(255,255,255,0.5)'); rg.addColorStop(0.6, 'rgba(255,255,255,0.22)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
  }
  const lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, 'rgba(255,255,255,0.12)'); lg.addColorStop(0.45, 'rgba(255,255,255,0.3)'); lg.addColorStop(0.8, 'rgba(255,255,255,0.85)'); lg.addColorStop(1, 'rgba(255,255,255,1)');
  g.fillStyle = lg; g.fillRect(0, 0, W, H);
  if ('filter' in g) { const o = document.createElement('canvas'); o.width = W; o.height = H; const q = o.getContext('2d'); q.filter = 'blur(9px)'; q.drawImage(c, 0, 0); q.drawImage(c, 0, 0); q.filter = 'none'; return (BAKED.hallFog = o); }
  return (BAKED.hallFog = c);
}
function drawHallFog() {
  let z = null; for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t === 'hall' && sx(o.m1) > 0 && sx(o.m0) < VW) { z = o; break; } } if (!z) return;
  const tex = hallFogTex(), W = tex.width, H = tex.height, kx = W / VW;
  if (!hallFogC) { hallFogC = document.createElement('canvas'); hallFogC.width = W; hallFogC.height = H; hallHazeC = document.createElement('canvas'); hallHazeC.width = W; hallHazeC.height = H; }
  // both small pictures are made first, then laid over the view (changing one after it has been drawn costs a wait on the graphics card)
  const a0 = sx(z.m0) * kx, b0 = sx(z.m1) * kx, p = clamp(HALL_FOG.ramp * kx / (b0 - a0), 0, 0.5);   // in from each mouth over HALL_FOG.ramp
  for (const [c, col] of [[hallFogC, HALL_FOG.col], [hallHazeC, HALL_FOG.haze]]) {
    if (!col) continue;
    const g = c.getContext('2d');
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.drawImage(tex, 0, 0);
    const m = g.createLinearGradient(a0, 0, b0, 0);
    m.addColorStop(0, 'rgba(0,0,0,0)'); for (let i = 1; i <= 6; i++) m.addColorStop(p * i / 6, 'rgba(0,0,0,' + ease(i / 6) + ')'); for (let i = 5; i >= 0; i--) m.addColorStop(1 - p * i / 6, 'rgba(0,0,0,' + ease(i / 6) + ')');
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, W, H);
  }
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low';   // (plain smoothing: the blob is soft already; 'high' cost 4 times as much)
  if (HALL_FOG.a > 0) { ctx.globalCompositeOperation = HALL_FOG.mode; ctx.globalAlpha = HALL_FOG.a; ctx.drawImage(hallFogC, 0, 0, VW, VH); }
  if (HALL_FOG.haze) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(hallHazeC, 0, 0, VW, VH); }   // and a little of the hall's light hanging in the air near us
  ctx.restore();
}
function drawCryShard(p) {
  const S = cryShards(p.cs), q = S && S[p.pi]; if (!q) return;
  ctx.save(); ctx.globalAlpha = clamp(p.life / p.max * 4, 0, 1); ctx.translate(sx(p.x), sy(p.y)); ctx.rotate(p.rot); ctx.scale(p.cf ? -p.ck : p.ck, p.ck);
  ctx.drawImage(q.k, q.dx, q.dy, q.w, q.h); ctx.restore();
}
function drawForeground() {
  if (!canPlace()) return;
  const k0 = Math.max(canyonVis(0), canyonVis(VW / 2), canyonVis(VW)); if (k0 <= 0) return;
  const sp = 2600, psx = sx(P.x), critical = fgCritical(), lc = loopCam(), lk = lc ? 1 - 0.88 * lc[1] : 1;   // (round the big loop they keep out of the way)
  for (let k = Math.floor((camX * CAN.fg - VW) / sp); k * sp - camX * CAN.fg < VW * 2; k++) {
    const h1 = hash(k * 5.7 + 0.3); if (h1 < 0.35) continue;
    const kind = hash(k * 2.9 + 1.1) < 0.5 ? 'stalac' : 'stalag', px = k * sp + h1 * 700 - camX * CAN.fg;
    const pic = fgPiece(kind, k & 255, 7, 0.72); if (!pic) continue;
    const H = VH * (kind === 'stalac' ? 0.5 : 0.36), W = H * pic.width / pic.height, x0 = px - W / 2, y0 = kind === 'stalac' ? -VH * 0.04 : VH - H * 0.8;
    if (x0 + W < 0 || x0 > VW) continue;
    const vis = canyonVis(px), over = x0 + W * 0.85 > psx - 120 && x0 + W * 0.15 < psx + 900;   // over him or the stretch just ahead of him
    ctx.globalAlpha = vis * lk * (over && critical ? 0.3 : 1); if (ctx.globalAlpha <= 0.01) continue;
    ctx.drawImage(pic, x0, y0, W, H);
  }
  ctx.globalAlpha = 1;
}
function fgCritical() {                            // the moments he must be seen: a gap or the lever just ahead, the loop gag, any jump
  if (P.flop || P.headIn || (P.ride && P.ride.loop)) return true;
  const o = P.ride; if (!o || !o.coaster) return !P.grounded;
  const z = o.coaster, m = o.x + o.w / 2, c = trNextCut(z, m), f = z.up.fork;
  if (o.lvl === 'A' || (c !== null && c - m < 700)) return true;
  if (f && !f.flip && f.lx - m < 900 && f.lx - m > -100) return true;
  for (const j of z.junk) if (!j.dead && j.x - m < 700 && j.x - m > -60) return true;
  return deckPit(m + 300) || deckPit(m + 150) ? true : false;
}
function drawCart(o, part) {
  const img = im('cart' + (o.v + 1));
  if (img && part) {
    const b = cartHalf(o.v, 'b'), f = cartHalf(o.v, 'f');
    if (!b || !f) { if (part === 'back') return; }
    else {
      const k = 0.54, w = img.naturalWidth * k, h = img.naturalHeight * k, rattle = Math.sin(G.t * 38 + o.seed * 9) * (1.3 + 0.9 * (o.fastK || 0));
      cartBlit(o, part === 'back' ? b : f, w, h, rattle);
      return;
    }
  }
  if (img) {
    const k = 0.54, w = img.naturalWidth * k, h = img.naturalHeight * k;
    const rattle = o.grp.go && !o.fall ? Math.sin(G.t * 38 + o.seed * 9) * (o.ride ? 1.3 + 0.9 * (o.fastK || 0) : 0.8) : 0;
    if (o.toss) {                                   // thrown over the buffer stop: tumbling about its middle
      const cx = sx(o.x) - 8 + w / 2, cy = GY + 2 - h / 2 - o.y;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-o.ang); ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
      return;
    }
    if (o.fall) {                                   // tipping over the edge, nose first, and dropping into the dark
      const cx = sx(o.x) - 8 + w / 2, cy = GY + 2 - h / 2 - o.fall.y;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(o.fall.rot); ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
      return;
    }
    cartBlit(o, img, w, h, rattle);
    return;
  }
}
// a gate across the track (drawn in code until the art comes): two posts up to the roof and a lintel; the leaf is iron bars with a
// padlock, or planks. When the pickaxe breaks the lock it swings away round its left post
/* ---- the iron gate: the user's pictures (Art/Door, 2026-12-11), placed as in his mockups: each piece with the perspective he gave it
   in his Photoshop file (measured from his pictures, pixel by pixel, and baked into img/gate_*.png by the scratch tool bake.js), at
   the size and height of his picture of it in the game. The far (left) post and the gate go behind the miner and behind the roof's
   rock; the near (right) post goes in front of him and in front of the roof. Smashed (pickaxe on the lock, a dash, a cart): the left
   leaf swings open on its hinges, the right one swings out round the near post and drops onto its broken hinge, the padlock flies off
   and lands on the floor. GA: the pieces' boxes in his game picture (its px, 1.605 per world px), REF/GY_ the lane's x where he meets
   the gate and the rail line in it. ---- */
const GA = { k: 1.605, ref: 1354.2, gy: 761.1, up: 120,
  P: { timL: [1260, 160, 37, 383], timR: [1443, 204, 41, 375], frameB: [1255, 406, 191, 316], frameF: [1440, 402, 60, 423], gateB: [1255, 406, 191, 391], gateF: [1442, 402, 58, 427], leafL: [1262, 485, 99, 241], leafR: [1453, 491, 76, 304], lock: [1643, 785, 41, 24] },
  hingeL: 1291.1, shutL: 1364.8, openL: 1357.5, hingeR: 1459.4, shutR: 1365, openR: 1526.2, lockHang: [1361, 657] };
function gaX(o, x20) { return sx(o.x + GATE_W / 2) + (x20 - GA.ref) / GA.k; }
function gaY(y20) { return GY + (y20 - GA.gy) / GA.k; }
function gaDraw(o, n, dy) { const g = im('gate_' + n), b = GA.P[n]; if (!g) return null; const x = gaX(o, b[0]), y = gaY(b[1] - (dy || 0)), w = b[2] / GA.k, h = b[3] / GA.k; ctx.drawImage(g, x, y, w, h); return [x, y, w, h]; }
function gaRattle(o, n) {                         // the shut leaves, shaking for a moment after a knock (gateHold)
  const t = o.hitT !== undefined ? G.t - o.hitT : 9; if (t > 0.45) { gaDraw(o, n); return; }
  const a = Math.exp(-9 * t);
  ctx.save(); ctx.translate(3.2 * a * Math.sin(t * 70), 1.2 * a * Math.abs(Math.sin(t * 55))); gaDraw(o, n); ctx.restore();
}
function gaFrameB(o) {                         // the frame's far side; its post's foot goes on down to the far rail and ends behind it (his mockup)
  const f = im('gate_frameB'); gaDraw(o, 'frameB'); if (!f) return;
  const y0 = gaY(700), y1 = gaY(731), x0 = gaX(o, 1250), x1 = gaX(o, 1293), d = 22 / GA.k;
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); ctx.translate(0, d); gaDraw(o, 'frameB'); ctx.restore();
}
function gaSwing(o, n, hinge, s, dy) {   // a leaf turned on its hinges: foreshortened round the hinge line (s < 0: seen from its back)
  const hx = gaX(o, hinge); ctx.save(); ctx.translate(hx, dy || 0); ctx.scale(s, 1); ctx.translate(-hx, 0); gaDraw(o, n); ctx.restore();
}
/* the collapse reaches the gate: the blow bursts the leaves open (if they still stand), then the slope swallows it from the foot up.
   It is cut along the slope's face (gaClip) and goes only once the rock is over all of it: it never just vanishes (the user, 2026-12-11) */
function gateBury(o) {
  if (!o.crushed) { o.crushed = true; if (o.brk === undefined) { o.open = true; o.brk = G.t; } shake = Math.max(shake, 6); if (!demo) Snd.crack(); }
  if (W.x + wallFrontX(0, 1, 0) > o.x + GATE_W / 2 + 120) o.gone = true;   // the top of the slope is past the near post
}
function gaClip() {                                // keep only what is still in front of the collapse's face
  const ex = sx(W.x) + wallLurch(G.t), t = G.t; if (ex + 30 < -400) return false;
  ctx.beginPath(); ctx.moveTo(VW + 2000, GY + 600); ctx.lineTo(wallFrontX(ex, 0, t), GY + 600);
  for (let i = 0; i <= 24; i++) { const h = i / 24; ctx.lineTo(wallFrontX(ex, h, t), slideY(h)); }
  ctx.lineTo(wallFrontX(ex, 1, t), -2000); ctx.lineTo(VW + 2000, -2000); ctx.closePath(); ctx.clip(); return true;
}
function drawGateArt(o, layer) {
  const near = o.crushed || sx(W.x) + 60 > sx(o.x) - 160;
  if (!near) return drawGateArt0(o, layer);
  ctx.save(); gaClip(); drawGateArt0(o, layer); ctx.restore();
}
function drawGateArt0(o, layer) {
  const cx = sx(o.x + GATE_W / 2); if (cx < -260 || cx > VW + 260) return;
  const T = o.brk !== undefined ? G.t - o.brk : -1;   // seconds since it was smashed
  if (layer === 'back') {
    gaDraw(o, 'timL', GA.up);
    if (T < 0) { gaFrameB(o); gaRattle(o, 'gateB'); return; }
    // the near leaf: swings out round the near post (through edge-on) and drops onto its broken hinge
    const r0 = -(GA.hingeR - GA.shutR) / (GA.openR - GA.hingeR), sr = T < 0.18 ? lerp(r0, 1.12, 1 - Math.pow(1 - T / 0.18, 2)) : 1 + 0.12 * Math.exp(-6 * (T - 0.18)) * Math.cos(14 * (T - 0.18));
    const drop = T < 0.18 ? 0 : 3 * Math.exp(-7 * (T - 0.18)) * Math.abs(Math.sin(16 * (T - 0.18)));
    if (Math.abs(sr) > 0.02) gaSwing(o, 'leafR', GA.hingeR, sr, -drop);
    gaFrameB(o);
    // the far leaf (its hinges sit over the far post, as in his picture): swings open past its rest and bounces back
    const l0 = (GA.shutL - GA.hingeL) / (GA.openL - GA.hingeL), sl = T < 0.12 ? lerp(l0, 0.7, 1 - Math.pow(1 - T / 0.12, 2)) : 1 - 0.3 * Math.exp(-7 * (T - 0.12)) * Math.cos(16 * (T - 0.12));
    gaSwing(o, 'leafL', GA.hingeL, sl);
    return;
  }
  // front: the near post (with the roof timber over it), in front of the miner and the roof
  const tr = gaDraw(o, 'timR', GA.up); if (tr && tr[1] > -40) { ctx.save(); ctx.translate(tr[0] + tr[2] / 2, tr[1]); ctx.scale(1, -1); ctx.drawImage(im('gate_timR'), -tr[2] / 2, 0, tr[2], tr[3]); ctx.restore(); }   // (a tall view: the timber goes on up)
  gaDraw(o, 'frameF');
  if (T < 0) { gaRattle(o, 'gateF'); return; }
  // the padlock: knocked off the chain, flies forward turning, lands on the floor where he put it and rocks once
  const L = im('gate_lock'); if (!L) return;
  const b = GA.P.lock, lx = gaX(o, b[0] + b[2] / 2), ly = gaY(b[1] + b[3] / 2), hx = gaX(o, GA.lockHang[0]), hy = gaY(GA.lockHang[1]), FT = 0.5, u = Math.min(1, T / FT);
  const x = lerp(hx, lx, u), y = lerp(hy, ly, u) - 46 * 4 * u * (1 - u), a = T < FT ? lerp(-Math.PI / 2, 0, u) - 2 * Math.PI * u * (1 - u) : 0.18 * Math.exp(-9 * (T - FT)) * Math.sin(22 * (T - FT));
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.drawImage(L, -b[2] / GA.k / 2, -b[3] / GA.k / 2, b[2] / GA.k, b[3] / GA.k); ctx.restore();
}
function drawGatesFront() { for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t === 'gate' && !o.gone) drawGateArt(o, 'front'); } }
function drawGatesBack() { for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t === 'gate' && !o.gone) drawGateArt(o, 'back'); } }
function drawGate(o) {
  if (im('gate_frameB')) return;                   // his picture, for both gates (the user, 2026-12-11: the wooden one looks the same as the iron one) (drawn before all the other things: a cart going through is in front of the far side)
  const x = sx(o.x), w = o.w, top = GY - GATE_H, roof = GY - CEIL;
  ctx.fillStyle = '#2b1e14'; ctx.fillRect(x - 9, roof, 11, CEIL + 2); ctx.fillRect(x + w - 2, roof, 11, CEIL + 2);
  ctx.fillStyle = '#3a2819'; ctx.fillRect(x - 12, top - 16, w + 24, 16); ctx.strokeStyle = '#140d08'; ctx.lineWidth = 2; ctx.strokeRect(x - 12, top - 16, w + 24, 16);
  const pr = o.open ? ease((G.t - o.openT) / 0.2) : 0, k = Math.max(0.08, 1 - 0.88 * pr);   // it flies open (fast: the cart is right behind the pickaxe)
  ctx.save(); ctx.translate(x, 0); ctx.scale(k, 1); ctx.translate(-x, 0);   // the leaf, foreshortened as it turns away
  ctx.strokeStyle = '#100c09'; ctx.lineWidth = 1.5;
  if (o.iron) {
    ctx.fillStyle = '#3a3e44';
    for (let i = 0; i <= 5; i++) { const bx = x + 2 + i * (w - 9) / 5; ctx.fillRect(bx, top, 5, GATE_H); ctx.strokeRect(bx, top, 5, GATE_H); }
    for (const yy of [top + 6, top + GATE_H * 0.46, GY - 18]) { ctx.fillStyle = '#44494f'; ctx.fillRect(x, yy, w, 9); ctx.strokeRect(x, yy, w, 9); ctx.fillStyle = '#7b8088'; for (let i = 0; i <= 5; i++) ctx.fillRect(x + 3.5 + i * (w - 9) / 5, yy + 3, 2, 2); }
    ctx.fillStyle = 'rgba(130,62,22,0.35)'; ctx.fillRect(x + 6, top + 40, 10, 50); ctx.fillRect(x + w - 20, GY - 70, 12, 46);
    if (!o.open) {                                 // the padlock on the latch, at the height a thrown pickaxe flies
      const lx = x + w * 0.5, ly = GY - 56;
      ctx.strokeStyle = '#8f8a7c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(lx, ly - 9, 6, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#b48a2c'; ctx.fillRect(lx - 9, ly - 9, 18, 16); ctx.strokeStyle = '#3a2a08'; ctx.lineWidth = 1.5; ctx.strokeRect(lx - 9, ly - 9, 18, 16);
      ctx.fillStyle = '#2a1d06'; ctx.fillRect(lx - 1.5, ly - 4, 3, 6);
    }
  } else {
    const n = 4, pw = (w - 2) / n;
    for (let i = 0; i < n; i++) { const y0 = top + (i % 2) * 4; ctx.fillStyle = i % 2 ? '#6a4829' : '#5b3d23'; ctx.fillRect(x + 1 + i * pw, y0, pw - 2, GY - y0); ctx.strokeRect(x + 1 + i * pw, y0, pw - 2, GY - y0); }
    ctx.fillStyle = '#7a5432';
    for (const yy of [top + 26, GY - 46]) { ctx.fillRect(x - 2, yy, w + 4, 12); ctx.strokeRect(x - 2, yy, w + 4, 12); }
    ctx.save(); ctx.translate(x + w / 2, (top + 38 + GY - 46) / 2); ctx.rotate(Math.atan2(GY - 46 - top - 38, w) * -1); ctx.fillRect(-w * 0.62, -5, w * 1.24, 10); ctx.strokeRect(-w * 0.62, -5, w * 1.24, 10); ctx.restore();
    ctx.fillStyle = '#3c3f43'; ctx.fillRect(x + w * 0.5 - 6, GY - 64, 12, 10);   // the latch
  }
  ctx.restore();
}
function drawStal(o) {
  const cx = sx(o.x) + o.w / 2, img = im('stalFall'), Wd = STAL_LEN * 0.81, H = STAL_LEN, tipY = GY - o.tip;
  if (o.s === 0 && o.x - P.x > 1000) return;
  ctx.save();
  if (o.s === 2) {                               // stuck in the floor, a little tilted; the buried point is hidden
    ctx.beginPath(); ctx.rect(cx - 90, tipY - H - 60, 180, GY + 3 - (tipY - H - 60)); ctx.clip();
    ctx.translate(cx, GY + 2); ctx.rotate(o.tilt); ctx.translate(-cx, -(GY + 2));
  } else if (o.s === 0 && o.x - P.x < speedNow() * 1.25 + 300) ctx.translate(Math.sin(G.t * 60 + o.seed * 9) * 1.3, 0);   // trembling just before it breaks off
  if (img) ctx.drawImage(img, cx - Wd / 2, tipY - H, Wd, H + 2);
  ctx.restore();
  if (o.s === 0) { ctx.fillStyle = 'rgba(180,160,140,0.5)'; ctx.fillRect(cx - 1, tipY + 2, 2, 10 + 8 * Math.sin(G.t * 9)); }   // grit trickling from the crack
  if (o.s === 2) { wallRock(ctx, cx - 19, GY - 3, 7, o.seed * 10, 0.4, true); wallRock(ctx, cx + 17, GY - 2, 5, o.seed * 20 + 3, 1.3, true); wallRock(ctx, cx + 5, GY - 1, 4, o.seed * 30 + 7, 2, true); }
}
// the rock ceiling right above the tunnel, in the same plane as the miner: stalactites and lantern chains hang from it
function drawCeiling() {
  // (the code-drawn roof band with its stroked edge line is gone: the user, 2026-11-29, it did not fit the style; only his roof strip)
  const y0 = GY - CEIL, stc = im('stalac');
  if (!stc) return;
  // the user's roof edge (rock, old beams, chains, stalactites) hanging along the roof instead of loose stones stuck in the air (the
  // user, 2026-11-26). Fixed in the world; one copy is wider than the view; 
  const s = 0.5, w = stc.naturalWidth * s, h = stc.naturalHeight * s, top = y0 - h * 0.32, off = ((camX % w) + w) % w;
  // (only in the tunnel: over a trestle the canyon has its own roof; the tunnel's ends behind the rock at its mouth)
  let runs = [[-10, VW + 10]];
  for (let k = 0; k < obs.length; k++) { const z = obs[k]; if (z.t !== 'trestle' && z.t !== 'hall' && z.t !== 'ice') continue; const a = sx(z.m0), b = sx(z.m1); runs = runs.flatMap(([p, q]) => [[p, Math.min(q, a)], [Math.max(p, b), q]]).filter(([p, q]) => q - p > 1); }
  for (const [p, q] of runs) {
    ctx.save(); ctx.beginPath(); ctx.rect(p, top - 10, q - p, h + 20); ctx.clip();
    for (let x = -off; x < q; x += w) if (x + w > p) ctx.drawImage(stc, x, top, w + 0.6, h);
    ctx.restore();
  }
}
// the tunnel lanterns: the user's lantern picture hanging from the roof on his long chain, swinging a little. (2026-11-29: it was far too
// big next to the miner and hung on a dashed line; now about a quarter of his height)
const LAN_W = 66, LAN_Y = 188, LAN_CHW = 11;       // drawn width of the lantern picture (with its painted glow); its flame's height above the floor; the chain's drawn width
function lanternSwing(l) { return Math.sin(G.t * 1.3 + l.x * 0.01) * 0.025; }
function drawLantern(l) {
  const x = sx(l.x), i0 = im('lantern');
  if (x < -120 || x > VW + 120 || !i0) return;
  const wd = LAN_W, ht = i0.height * LAN_W / i0.width, ly = GY - LAN_Y;
  if (l.torn) {                                   // torn off by the collapse: it drops, dark, into the rubble (the rubble covers it)
    const T = l.torn; if (T.t > 1.4) return;
    ctx.save(); ctx.translate(x + T.t * 60, ly - T.y); ctx.rotate(T.rot); ctx.globalAlpha = 0.85;
    ctx.drawImage(i0, -0.505 * wd, -0.58 * ht, wd, ht);
    ctx.restore(); ctx.globalAlpha = 1;
    return;
  }
  const img = l.done ? lanternTinted() : i0, ch = im('chainlong'), roof = GY - CEIL - 30, top = ly - 0.58 * ht + 0.045 * ht;   // (top: where the picture's own short chain begins; roof: the hook, up inside the roof rock, which is drawn over it: the chain used to start in the air below it, the user 2026-12-09)
  ctx.save(); ctx.translate(x, roof); ctx.rotate(lanternSwing(l));   // the whole thing swings about its hook in the roof
  if (ch) { const s = LAN_CHW / ch.naturalWidth, L = Math.min(top - roof + 2, ch.naturalHeight * s); ctx.drawImage(ch, 0, 0, ch.naturalWidth, L / s, -LAN_CHW / 2, 0, LAN_CHW, L); }   // (cut to length, never stretched)
  if (img) ctx.drawImage(img, -0.505 * wd, ly - roof - 0.58 * ht, wd, ht);
  ctx.restore();
}
// a lantern not yet banked at shines a soft cone of warm light down onto the floor, breathing (it replaced a hard yellow bar: the user)
function lanternBeam() {
  if (BAKED.lanBeam) return BAKED.lanBeam;
  const W = 64, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), id = g.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    const v = y / (H - 1), half = lerp(0.14, 0.5, v) * W, fade = Math.min(1, v / 0.12) * Math.min(1, (1 - v) / 0.08) * (0.5 + 0.5 * (1 - v));
    for (let x = 0; x < W; x++) { const u = (x + 0.5 - W / 2) / half, o = (y * W + x) * 4; id.data[o] = 255; id.data[o + 1] = 176; id.data[o + 2] = 64; id.data[o + 3] = Math.round(255 * Math.exp(-u * u * 2.4) * fade); }
  }
  g.putImageData(id, 0, 0);
  return (BAKED.lanBeam = c);
}
function drawSigns() {   // every 100 m a board; and the player's own record
  const gs = 100 * PPM, m0 = Math.max(1, Math.floor(camX / gs));
  for (let m = m0; m <= m0 + Math.ceil(VW / gs) + 1; m++) drawSign(m * gs, m * 100 + ' m', '#6b4a2a', '#e8d2a0');
  if (G.rec >= 150) drawSign(G.rec * PPM, T('record') + ' ' + G.rec + ' m', '#7a1f12', '#ffe0d0', true);
}
function drawSign(wx, txt, bg, fg, rec) {
  let x = sx(wx); if (x < -120 || x > VW + 120 || wx < W.x + 30 || iceAt(wx) || inCanyon(wx)) return;   // swept away by the collapse (none in the ice hall)
  const o = holeUnder(wx);                         // no board stands over a hole: beside a pit it stands before its edge, on a floor that breaks up it goes down with it
  if (o && o.t === 'water') return;                // none over the pool (it stood in the air above the water, in front of the rock)
  if (o && o.t !== 'crumble') { x = sx(holeA(o) - 70); if (holeA(o) - 70 < W.x + 30) return; }
  else if (o && o.s >= 1 && (o.s === 2 || o.cut > wx - 30)) {
    const ft = G.t - (o.signT || (o.signT = G.t)); if (ft > 0.9) return;
    ctx.save(); ctx.translate(x, GY); ctx.rotate(-0.5 * ease(ft / 0.5)); ctx.translate(0, 900 * ft * ft); ctx.translate(-x, -GY); signBoard(x, txt, bg, fg, rec); ctx.restore(); return;
  }
  signBoard(x, txt, bg, fg, rec);
}
function holeUnder(wx) { for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.t === 'water' && wx > o.x - 30 && wx < o.x1 + 30) return o; if ((o.t === 'pit' || o.t === 'crumble') && !o.deck && wx > holeA(o) - 14 && wx < o.x + o.w + 14) return o; } return null; }
function signBoard(x, txt, bg, fg, rec) {
  ctx.fillStyle = '#1c130c'; ctx.fillRect(x - 3, GY - 62, 6, 62);
  const w = rec ? 130 : 78; ctx.fillStyle = bg; ctx.fillRect(x - w / 2, GY - 100, w, 40); ctx.strokeStyle = '#120a05'; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, GY - 100, w, 40);
  ctx.fillStyle = fg; ctx.font = '700 ' + (rec ? 16 : 20) + 'px "Russo One", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(txt, x, GY - 74);
  if (rec) { ctx.fillStyle = '#1c130c'; ctx.fillRect(x - 2, GY - 150, 4, 50); ctx.fillStyle = '#d6361f'; ctx.beginPath(); ctx.moveTo(x + 2, GY - 150); ctx.lineTo(x + 44, GY - 138 + Math.sin(G.t * 5) * 3); ctx.lineTo(x + 2, GY - 124); ctx.closePath(); ctx.fill(); }
}
function drawZip(z) {
  const a = sx(z.x1), b = sx(z.x2);
  if (b < -60 || a > VW + 60) return;
  const topY = GY - CEIL;
  // anchor posts (the cable runs HANG above the grip height)
  const y1 = z.y1 + HANG, y2 = z.y2 + HANG;
  if (z.snap) {                                   // the collapse tore the near anchor out: the cable hangs limp from the far post
    ctx.fillStyle = '#1a110a'; ctx.fillRect(b - 5, GY - y2 - 6, 10, y2 + 6); ctx.fillStyle = '#2b1d12'; ctx.fillRect(b - 12, GY - y2 - 10, 24, 8);
    if (z.rope) drawRope(z);
    return;
  }
  ctx.fillStyle = '#1a110a'; ctx.fillRect(a - 5, GY - y1 - 6, 10, y1 + 6); ctx.fillRect(b - 5, GY - y2 - 6, 10, y2 + 6);
  ctx.fillStyle = '#2b1d12'; ctx.fillRect(a - 12, GY - y1 - 10, 24, 8); ctx.fillRect(b - 12, GY - y2 - 10, 24, 8);
  // the cable (catenary-ish)
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) { const wx = lerp(z.x1, z.x2, i / 24), px = sx(wx), py = GY - zipY(z, wx) - HANG; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
  cableStroke();
  // pulley: rollers sit on top of the cable, the rope hangs below with the handle; it rides with the player, otherwise waits near the start
  const pimg = im('pulley');
  if (pimg) {
    const wx = P.zip === z ? P.x : z.x1 + 90, px = sx(wx), cy = GY - zipY(z, wx) - HANG;
    const k = 0.4, w = pimg.naturalWidth * k, h = pimg.naturalHeight * k, sway = P.zip === z ? 0 : Math.sin(G.t * 1.6 + z.x1) * 1.5;
    ctx.drawImage(pimg, px - w / 2 + sway, cy - 0.11 * h, w, h);
  }
}
/* the snapped cable is a real rope (user, 2026-12-10: the old fixed curve stood like a stick) */
const ROPE_N = 22, ROPE_G = 1500, ROPE_IT = 14, ROPE_STEP = 1 / 120;
// the cable's colour (both the whole and the snapped one): old dark steel, warm in the lamplight, not a bright grey line
function cableStroke() {
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = '#1e1813'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = '#5c5045'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,196,130,0.28)'; ctx.lineWidth = 0.9; ctx.stroke();
}
// a chain of links (world units, y up), pinned at the far post; starts as the taut cable, so it falls and swings from where it was
function ropeStep(z, dt) {
  if (!z.rope) {
    const p = [];
    for (let i = 0; i <= ROPE_N; i++) { const x = lerp(z.x2, z.x1, i / ROPE_N), y = zipY(z, x) + HANG; p.push({ x, y, ox: x, oy: y }); }
    let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
    z.rope = { p, seg: L / ROPE_N, acc: 0 };
  }
  if (z.x2 < camX - 200 || z.x2 - camX > VW / camZ + 900) return;   // off screen: nothing to see (it is stepped again when back)
  const R = z.rope, p = R.p, edge = z.pit.x + z.pit.w;   // the far lip: the rope drapes over it, never through the rock
  R.acc = Math.min(R.acc + dt, 0.1);
  while (R.acc >= ROPE_STEP) {
    R.acc -= ROPE_STEP; const h = ROPE_STEP;
    for (let i = 1; i < p.length; i++) {
      const q = p[i], vx = (q.x - q.ox) * 0.992, vy = (q.y - q.oy) * 0.992;
      q.ox = q.x; q.oy = q.y; q.x += vx; q.y += vy - ROPE_G * h * h;
    }
    for (let k = 0; k < ROPE_IT; k++) {
      p[0].x = z.x2; p[0].y = z.y2 + HANG;
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], c = p[i], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - R.seg) / d;
        if (i === 1) { c.x -= dx * f; c.y -= dy * f; } else { a.x += dx * f * 0.5; a.y += dy * f * 0.5; c.x -= dx * f * 0.5; c.y -= dy * f * 0.5; }
      }
      for (let i = 1; i < p.length; i++) {
        const c = p[i];
        if (c.x > edge && c.y < 2) { if (c.x - edge < 2 - c.y) c.x = edge; else { c.y = 2; c.ox += (c.x - c.ox) * 0.3; } }
      }
    }
  }
}
function drawRope(z) {
  const p = z.rope.p;
  ctx.beginPath();
  ctx.moveTo(sx(p[0].x), GY - p[0].y);
  for (let i = 1; i < p.length - 1; i++) { const mx = (p[i].x + p[i + 1].x) / 2, my = (p[i].y + p[i + 1].y) / 2; ctx.quadraticCurveTo(sx(p[i].x), GY - p[i].y, sx(mx), GY - my); }
  ctx.lineTo(sx(p[p.length - 1].x), GY - p[p.length - 1].y);
  cableStroke();
}
function drawPickImg(sc) {   // the painted pickaxe (same one the miner holds), centred on its centre of mass, head up
  const pk = im('m_pick'); if (!pk) return false;
  const L = RIG.full.pick[1] * PS * RIG.k * sc, W = L * RIG.full.pick[0] / RIG.full.pick[1];
  ctx.drawImage(pk, -W / 2, -RIG.pick.mass * L, W, L);
  return true;
}
// gold and tanks under water are seen through it: tinted blue-green and dimmed like the swimmer (an SVG colour matrix)
function inWater(it) { for (let i = 0; i < obs.length; i++) { const z = obs[i]; if (z.t === 'water' && it.x > z.x && it.x < z.x1 && it.y < z.ws - 6) return z; } return null; }
let uwF = null;
function uwFilter() {
  if (uwF) return uwF;
  const d = document.createElement('div'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><filter id="uwtint" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.5 0.08 0 0 0.02  0.06 0.66 0.06 0 0.07  0.02 0.12 0.62 0 0.09  0 0 0 1 0"/></filter></svg>';
  document.body.appendChild(d); uwF = 'url(#uwtint)'; return uwF;
}
function drawItemShape(it) {
  const x = sx(it.x), y = sy(it.y), t = G.t, L = im('loot');
  { const tk = im('tank'), foot = it.k === 't' && tk ? 15 * tk.naturalHeight / tk.naturalWidth - 23 : ({ c: 7, n: 9, g: 10, p: 14 })[it.k] || 8;
    if (it.y - floorAt(it.x) <= 40) floorShade(it.x, ({ c: 12, n: 17, g: 16, p: 20, t: 11 })[it.k] || 13, 0, 0.85, y + foot + 1); }   // (only those lying on the floor: none under one hanging in the air)
  if (L && (it.k === 'c' || it.k === 'n' || it.k === 'g')) {   // painted gold nuggets and crystals, gently bobbing and turning
    const bob = Math.sin(t * 3 + it.x * 0.07) * 2, tilt = Math.sin(t * 1.7 + it.x * 0.13) * 0.18;
    if (it.k === 'c') sprPiece(ctx, L, LOOT[0], x, y + bob, 21, tilt);
    else if (it.k === 'n') sprPiece(ctx, L, LOOT[1], x, y + bob - 2, 31, tilt * 0.6);
    else sprPiece(ctx, L, LOOT[2], x, y + bob - 3, 30 * (1 + 0.06 * Math.sin(t * 5)), tilt * 0.5);
    return;
  }
  if (it.k === 'p') {   // a pickaxe lying on the floor
    ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + it.x) * 2); ctx.rotate(-0.7);
    drawPickImg(1.05);
    ctx.restore();
  } else if (it.k === 'n' && im('gold')) {
    const g = im('gold'); ctx.drawImage(g, x - 20, y - 14, 40, 40 * g.naturalHeight / g.naturalWidth);
  } else if (it.k === 't' && im('tank')) {
    const g = im('tank'), bob = Math.sin(t * 3 + it.x) * 2;
    ctx.drawImage(g, x - 7.5, y - 23 + bob, 15, 15 * g.naturalHeight / g.naturalWidth);
  }
}
/* ====================================================== jointed miner (parts from Art/Character ready, all positions in the 428x887 art canvas)
   Every limb is its own image rotated about a pivot at its joint: thigh/hip -> shin/knee, upper arm/shoulder -> forearm/elbow, head/neck, torso/pelvis.
   Running uses foot-locked inverse kinematics: a planted foot stays on the floor and moves back at exactly the ground speed, the free foot
   follows a running path (heel kick, knee drive, reach, paw back). The step rate comes from the speed, so the steps always match the distance.
   Draw order = the artist's Photoshop Z-order (back to front). Units below are art pixels unless noted. */
const RIG = {
  k: 0.108,                                   // art unit -> game unit (then multiplied by PS)
  ox: 212,                                    // art x that sits on the player's x
  box: { head: [156, 24], coatL: [157, 147], coatR: [6, 105], uarmF: [237, 226], farmF: [255, 325], uarmN: [79, 214], farmN: [78, 323], farmNP: [78, 323], thighF: [180, 435], shinF: [182, 626], thighN: [118, 448], shinN: [118, 626],
    // facial expressions, fitted onto Head 01 by the helmet: 2 terrified, 3 out of air, 4 exhausted, 5 shouting effort, 6 gritting, 7 pain
    face2: [157, 24.9], face3: [157.2, 25.2], face4: [162.6, 25.2], face5: [160.5, 25.5], face6: [157.2, 26.5], face7: [158.7, 25.5] },
  full: { head: [179, 218], coatL: [191, 421], coatR: [293, 470], uarmF: [91, 152], farmF: [136, 163], uarmN: [119, 180], farmN: [142, 197], farmNP: [300, 230], thighF: [116, 263], shinF: [143, 225], thighN: [123, 286], shinN: [142, 243], pick: [201, 290],
    face2: [164.7, 196.1], face3: [162.1, 206.2], face4: [157.3, 188.5], face5: [159.1, 192.1], face6: [163.3, 196.6], face7: [161.3, 194.1] },
  neck: [222, 214], pelvis: [212, 462],
  // pivots sit in the centres of the round joint caps the artist painted (elbow disc at the bottom of each upper arm, hip disc at the top of each thigh)
  shN: [142, 258], elN: [132, 361], shF: [273, 262], elF: [297, 352],
  hipN: [183, 494], knN: [192, 668], hipF: [238, 482], knF: [250, 658],
  soleN: [195, 860], soleF: [265, 845],       // lowest point of each boot in the standing art (the far boot is drawn higher: it is further away)
  gripN: [165, 470],                          // fist centre in the near forearm image
  gripF: [326, 462],                          // fist centre in the far forearm image (estimated like the near one)
  lamp: [298, 68], mouth: [292, 178],
  pick: { grip: 0.78, mass: 0.38, carry: -1.49 },   // separate pickaxe: grip / centre of mass as a fraction of its length from the head; carry = handle angle vs forearm in the art
};
function mkLeg(h, k, s) { const a = [k[0] - h[0], k[1] - h[1]], b = [s[0] - k[0], s[1] - k[1]]; return { hip: h, kn: k, sole: s, l1: Math.hypot(a[0], a[1]), l2: Math.hypot(b[0], b[1]), a0: Math.atan2(a[1], a[0]), b0: Math.atan2(b[1], b[0]) }; }
const LEG = { N: mkLeg(RIG.hipN, RIG.knN, RIG.soleN), F: mkLeg(RIG.hipF, RIG.knF, RIG.soleF) };
const LEG_LEN = LEG.N.l1 + LEG.N.l2, FAR_UP = RIG.soleN[1] - RIG.soleF[1];
const ARM = { N: mkLeg(RIG.shN, RIG.elN, RIG.gripN), F: mkLeg(RIG.shF, RIG.elF, RIG.gripF) };   // same two-bone chains for the arms
const armSide = { N: 1, F: 1 };                  // which way each elbow bent last frame (so it never flips between the two solutions)
// rig angles [sN, eN] that put the fist of arm L on (tx, ty) in the torso's own frame; the elbow points back, and keeps its side
function armIK(L, key, tx, ty) {
  const dx = tx - L.hip[0], dy = ty - L.hip[1], d0 = Math.hypot(dx, dy) || 1;
  const d = clamp(d0, Math.abs(L.l1 - L.l2) + 1, L.l1 + L.l2 - 0.5);
  const off = Math.acos(clamp((L.l1 * L.l1 + d * d - L.l2 * L.l2) / (2 * L.l1 * d), -1, 1)), base = Math.atan2(dy, dx);
  const elbow = (sg) => [L.hip[0] + Math.cos(base + sg * off) * L.l1, L.hip[1] + Math.sin(base + sg * off) * L.l1];
  let sg = armSide[key]; const a = elbow(sg), b = elbow(-sg);
  if (b[0] < a[0] - 40) sg = -sg;                // the other bend puts the elbow clearly further back: switch
  armSide[key] = sg;
  const e = elbow(sg), ex = L.hip[0] + dx / d0 * d, ey = L.hip[1] + dy / d0 * d;
  const s = L.a0 - (base + sg * off);
  return [s, L.b0 - Math.atan2(ey - e[1], ex - e[0]) - s];
}
// world point -> the torso's art frame for a pose anchored at (A.ox, A.gy) = the player's (x, y)
function toTorso(A, wx, wy) {
  const c = PS * RIG.k, p = [A.ox + (wx - P.x) / c, A.gy - (wy - P.y) / c];
  return rotP(p, RIG.pelvis, -A.lean);
}
const FORE_DIR = Math.atan2(RIG.gripN[1] - RIG.elN[1], RIG.gripN[0] - RIG.elN[0]);
const THROW_T = 0.75, THROW_REL = 0.41;        // throw animation length; the pickaxe leaves the hand this long after the key press (wind-up first)
const rigNames = ['head', 'coatL', 'coatR', 'uarmF', 'farmF', 'uarmN', 'farmN', 'farmNP', 'thighF', 'shinF', 'thighN', 'shinN'];
const RIG_ANG = ['rtN', 'rkN', 'rtF', 'rkF', 'sN', 'eN', 'sF', 'eF', 'lean', 'head', 'pickOff'];
const RS = { key: '', snap: null, bt: 9, bd: 0.1, A: null, t: 0, pickS: null, face: 'head', faceT: 0 };   // rig state: pose blending between states, where the pickaxe in the hand is
function rigReady() { for (let i = 0; i < rigNames.length; i++) if (!im('m_' + rigNames[i])) return false; return true; }
function rotP(p, c, a) { const s = Math.sin(a), co = Math.cos(a), dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * co - dy * s, c[1] + dx * s + dy * co]; }
function rotAbout(p, a) { ctx.translate(p[0], p[1]); ctx.rotate(a); ctx.translate(-p[0], -p[1]); }
function rigPart(n) { const b = RIG.box[n], f = RIG.full[n]; ctx.drawImage(im('m_' + n), b[0], b[1], f[0], f[1]); }
function ease(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
function lerpAng(a, b, w) { let d = b - a; d -= Math.PI * 2 * Math.round(d / (Math.PI * 2)); return a + d * w; }
function gaitFreq(sp) { return 1.25 + 0.00135 * sp; }   // running cycles (two steps) per second: ~3.4 steps/s at run speed, ~4.4 when sprinting
// two-bone IK: rotations of thigh (about the hip) and shin (about the knee) that put the sole on (tx,ty); the knee always bends forward
function legIK(L, tx, ty) {
  const dx = tx - L.hip[0], dy = ty - L.hip[1], d0 = Math.hypot(dx, dy) || 1;
  const d = clamp(d0, Math.abs(L.l1 - L.l2) + 1, L.l1 + L.l2 - 0.5);
  const ca = clamp((L.l1 * L.l1 + d * d - L.l2 * L.l2) / (2 * L.l1 * d), -1, 1);
  const th1 = Math.atan2(dy, dx) - Math.acos(ca);
  const kx = L.hip[0] + Math.cos(th1) * L.l1, ky = L.hip[1] + Math.sin(th1) * L.l1;
  const ex = L.hip[0] + dx / d0 * d, ey = L.hip[1] + dy / d0 * d;
  const r1 = th1 - L.a0;
  return [r1, Math.atan2(ey - ky, ex - kx) - L.b0 - r1];
}
// smooth curve through keys [s, x, y]
function spline(K, s) {
  let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = clamp((s - a[0]) / h, 0, 1);
  const tan = (j, c) => { const p = K[Math.max(0, j - 1)], n = K[Math.min(K.length - 1, j + 1)]; return (n[c] - p[c]) / (n[0] - p[0]) * h; };
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return [h00 * a[1] + h10 * tan(i, 1) + h01 * b[1] + h11 * tan(i + 1, 1), h00 * a[2] + h10 * tan(i, 2) + h01 * b[2] + h11 * tan(i + 1, 2)];
}
// eased key frames [t, v1, v2...] -> [v1, v2...]
function keyAt(K, e) { let i = 0; while (i < K.length - 2 && e > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = ease((e - a[0]) / (b[0] - a[0])); const o = []; for (let j = 1; j < a.length; j++) o.push(lerp(a[j], b[j], u)); return o; }

function runPose(A) {
  const sp = Math.max(80, P.gsp || speedNow()), c = PS * RIG.k, f = gaitFreq(sp), S = sp / c / f;   // S = stride (two steps) in art units
  const q = clamp((sp - 250) / 450, 0, 1), Lr = LEG_LEN;                                          // q: 0 = jog .. 1 = sprint
  const runBase = G.runSpeed * (1 - 0.28 * (G.bagW / CAP)), df = clamp((sp - runBase) / (runBase * 0.45), 0, 1);   // df: 0 = running .. 1 = dashing (smooth)
  const h0 = Lr * (0.875 - 0.04 * q);                                                              // hip height above the floor
  const D = Math.min(2 * Math.sqrt(Math.max(0, Lr * Lr * 0.985 - h0 * h0)), S * 0.45), beta = D / S;   // D = how far a planted foot travels, beta = part of the cycle a foot is planted
  const uN = ((P.ph / (Math.PI * 2)) % 1 + 1) % 1, uF = (uN + 0.5) % 1;                          // 0 = that foot touches down
  // pelvis: sinks while a foot is planted (knee absorbs), rises in the flight between steps
  const w = (uN * 2) % 1, st2 = 2 * beta, hi = 15 + 10 * q, lo = Math.min(18, hi * st2 / Math.max(0.1, 1 - st2));
  const bob = w < st2 ? -lo * Math.sin(Math.PI * w / st2) : hi * Math.sin(Math.PI * (w - st2) / (1 - st2));
  let dip = 0;                                                                                     // landing absorption and stumble sag
  if (P.landT > 0) dip += (P.landHard ? 72 : 44) * Math.sin(Math.PI * (1 - P.landT / P.landD));
  if (P.stumble > 0) { const v = 1 - P.stumble / STUMBLE_T; dip += 36 * Math.sin(Math.PI * clamp((v - 0.15) / 0.7, 0, 1)); }
  const h = h0 + bob - dip;
  const keys = [[0, -0.55 * D, 0], [0.15, -0.55 * D - 0.15 * Lr, (0.3 + 0.1 * q) * Lr], [0.38, -0.38 * Lr, (0.58 + 0.12 * q) * Lr], [0.66, 0.34 * Lr, (0.42 + 0.1 * q) * Lr], [0.86, 0.45 * D + 0.2 * Lr, 0.16 * Lr], [1, 0.45 * D, 0]];   // toe-off, heel kicked up high behind, knee drive, long reach, touch down
  const foot = (u) => u < beta ? [lerp(0.45 * D, -0.55 * D, u / beta), 0] : spline(keys, (u - beta) / (1 - beta));   // [x from the hip, height above the floor]
  const gN = RIG.hipN[1] + h, gF = gN - FAR_UP, fN = foot(uN), fF = foot(uF);
  [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + fN[0], gN - Math.max(0, fN[1]));
  [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] + fF[0], gF - Math.max(0, fF[1]));
  A.gy = gN;
  // arms swing against the legs: the near arm is forward while the near leg pushes back.
  // The elbow works with the shoulder: swinging forward it closes (fist comes up), swinging back it opens.
  // A living body, not a stiff doll (the user asked for a richer run): no two strides quite the same (a slow drift in the swing and
  // the lean), the torso squashes as a foot takes the weight and stretches in the flight between steps, and the loose parts follow
  // a beat late (overlapping action): the forearms after the upper arms, the head after the body, the bag of gold bounces after it
  const TAU = Math.PI * 2, drift = Math.sin(G.t * 1.7) * Math.sin(G.t * 0.63 + 1), drift2 = Math.sin(G.t * 0.9 + 2) * Math.sin(G.t * 0.37);
  const amp = (0.88 + 0.12 * q - 0.1 * df) * (1 + 0.08 * drift), bias = 0.15 + 0.05 * q - 0.05 * df, e0 = 0.64 + 0.06 * q - 0.08 * df, ea = 0.4 - 0.06 * df;   // (the forward lean of a dash already lifts the arms: smaller swing then, so the fist never covers the face)   // panicked running: wide swings, fist thrown forward, open hand flung back
  const cN = Math.cos(TAU * (uN - 0.3)), cF = Math.cos(TAU * (uF - 0.3));
  const cNl = Math.cos(TAU * (uN - 0.3) - 0.55), cFl = Math.cos(TAU * (uF - 0.3) - 0.55);   // the same swing, a beat late: the forearm follows the upper arm
  const elbow = (cc) => e0 + ea * cc + 0.1 * Math.max(0, cc) * cc;     // a little extra fold at the front of the swing
  A.sF = bias + amp * cF; A.eF = elbow(cFl);
  if (A.pick === 'carry') { A.sN = 0.32 + 0.32 * cN; A.eN = 0.6 + 0.3 * cNl; }   // the pickaxe is carried across the body: smaller swing, the elbow still works
  else { A.sN = bias + amp * cN; A.eN = elbow(cNl); }
  // body leans into the run (rocking forward as each foot pushes off); dashing pitches the torso and the head well forward
  A.lean = 0.24 + 0.08 * q + 0.24 * df + (P.air < 35 ? 0.08 : 0) + 0.06 * (G.bagW / CAP) + 0.05 * Math.sin(TAU * w - 0.4) + 0.025 * drift2 + dip * 0.002;
  A.head = -0.25 * A.lean * (1 - df) + 0.05 * df + 0.03 * Math.sin(TAU * w + 1.2) + (0.05 + 0.04 * q) * Math.sin(TAU * w - 2.2);   // the head juts forward with the body, eyes on the way out; it nods a beat after each step
  // squash as the foot takes the weight, stretch in the flight; a landing squashes hard
  A.sq = (w < st2 ? 0.07 * Math.sin(Math.PI * w / st2) : -0.045 * Math.sin(Math.PI * (w - st2) / (1 - st2))) * (0.75 + 0.5 * q) + dip * 0.0013;
  const lagBob = (lag) => { const ww = ((w - lag) % 1 + 1) % 1; return ww < st2 ? -lo * Math.sin(Math.PI * ww / st2) : hi * Math.sin(Math.PI * (ww - st2) / (1 - st2)); };
  A.bagY = -(lagBob(0.16) - bob) * 1.3;            // (art units, down = +): where the body was a moment ago
  A.key = 'run'; A.blend = 0.12;
}
function airPose(A) {
  const Lr = LEG_LEN, a = 1 - (clamp(P.vy / 650, -1, 1) + 1) / 2;          // 0 = rising fast .. 1 = falling fast
  const leadN = !(Math.ceil(P.ph / Math.PI - 1e-6) % 2);                    // the leg that will land first leads (knee up in front)
  const tri = (r, m, f) => a < 0.5 ? [lerp(r[0], m[0], ease(a / 0.5)), lerp(r[1], m[1], ease(a / 0.5))] : [lerp(m[0], f[0], ease((a - 0.5) / 0.5)), lerp(m[1], f[1], ease((a - 0.5) / 0.5))];
  const lead = tri([0.28, 0.5], [0.32, 0.62], [0.3, 0.86]), trail = tri([-0.5, 0.62], [-0.38, 0.6], [-0.08, 0.84]);   // foot offsets from the hip in leg lengths
  const n = leadN ? lead : trail, fr = leadN ? trail : lead;
  A.gy = RIG.hipN[1] + Lr * 0.9;
  [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + n[0] * Lr, RIG.hipN[1] + n[1] * Lr);
  [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] + fr[0] * Lr, RIG.hipF[1] + fr[1] * Lr - FAR_UP);
  // the arm opposite to the leading leg goes forward; falling, both come forward for balance
  if (leadN) { A.sF = lerp(1.35, 0.75, a); A.eF = 1.0; A.sN = lerp(-0.45, 0.45, a); A.eN = 0.85; }
  else { A.sN = lerp(1.3, 0.8, a); A.eN = 1.0; A.sF = lerp(-0.45, 0.35, a); A.eF = 0.85; }
  if (A.pick === 'carry') { A.sN = lerp(0.9, 0.7, a); A.eN = 0.6; }
  A.lean = lerp(0.2, 0.06, a); A.head = -0.4 * A.lean;
  A.sq = -0.05 * clamp(P.vy / 650, 0, 1);         // stretched out as he shoots up
  A.bagY = clamp(P.vy / 650, -1, 1) * 14;          // the bag trails the jump: below him going up, lifting as he comes down
  A.key = 'air'; A.blend = 0.12;
}
function hangPose(A) {                           // both hands on the handle above, legs dangling and swaying
  const sw = Math.sin(G.t * 3 + P.ph);
  A.rtN = -(0.18 + sw * 0.12); A.rkN = 0.35 + Math.max(0, -sw) * 0.3; A.rtF = 0.12 + sw * 0.1; A.rkF = 0.3 + Math.max(0, sw) * 0.3;
  A.sN = 2.95; A.eN = 0.12; A.sF = 3.05; A.eF = 0.1; A.lean = 0.03 + sw * 0.03; A.head = -0.05; A.pick = 'none';
  const gp = rotP(rotP(rotP(RIG.gripN, RIG.elN, -A.eN), RIG.shN, -A.sN), RIG.pelvis, A.lean);
  A.gy = gp[1] + HANDS / (PS * RIG.k); A.ox = gp[0] + 4;
  A.key = 'hang'; A.blend = 0.12;
  return A;
}
// fell into a hole: arms thrown at the edge, catches it, hangs, then a muscle-up: the body rises past the hands, the near knee comes up
// onto the edge, he stands. The hands stay on the edge (arm IK) until he is up.
function ledgePose(A, L = P.ledge) {             // (also the ice hall's way out: L.ey is then the track's top, L.T its timing)
  const T = L.T || LEDGE_T, ey = L.ey || 0, D = T[0], Hd = T[1], C = T[2], Lr = LEG_LEN, c = clamp((L.t - D - Hd) / C, 0, 1), sw = Math.sin(G.t * 4);
  A.pick = 'none'; A.key = 'ledge'; A.blend = 0.08;
  A.gy = RIG.hipN[1] + Lr * 0.92;
  A.lean = L.t < D + Hd ? 0.14 + 0.03 * sw : keyAt([[0, 0.08], [0.45, 0.42], [0.75, 0.55], [1, 0.28]], c)[0];
  A.head = L.t < D + Hd ? -0.62 : keyAt([[0, -0.62], [0.5, -0.1], [1, -0.1]], c)[0];
  // legs: dangling and kicking a little, then the near knee comes up onto the edge and both feet find the floor
  const dang = (k) => [RIG.hipN[0] + 10 + k * 18 * sw, RIG.hipN[1] + Lr * 0.9];
  let fn = dang(1), ff = dang(-1);
  if (c > 0) {
    const cw = PS * RIG.k, edgeY = A.gy - (ey - P.y) / cw, ex = A.ox + (L.edge + 4 - P.x) / cw;   // the edge's top in the art frame
    const k1 = ease(clamp((c - 0.35) / 0.35, 0, 1)), k2 = ease(clamp((c - 0.6) / 0.4, 0, 1));
    fn = [lerp(fn[0], Math.max(ex, RIG.hipN[0] + 40), k1), lerp(fn[1], Math.min(fn[1], edgeY), k1)];
    ff = [lerp(ff[0], RIG.hipF[0] - 20, k2), lerp(ff[1], Math.min(ff[1], edgeY), k2)];
  }
  [A.rtN, A.rkN] = legIK(LEG.N, fn[0], fn[1]);
  [A.rtF, A.rkF] = legIK(LEG.F, ff[0], ff[1] - FAR_UP);
  // arms: reaching for the edge while dropping, then the fists stay on it
  const reach = ease(clamp(L.t / D, 0, 1)), let_go = ease(clamp((c - 0.82) / 0.18, 0, 1));
  const hN = toTorso(A, L.edge + 3, ey + 1), hF = toTorso(A, L.edge + 8, ey + 2);
  let [sN, eN] = armIK(ARM.N, 'N', hN[0], hN[1]), [sF, eF] = armIK(ARM.F, 'F', hF[0], hF[1]);
  if (reach < 1) { sN = lerp(2.2, sN, reach); eN = lerp(0.3, eN, reach); sF = lerp(2.4, sF, reach); eF = lerp(0.3, eF, reach); }
  A.sN = lerpAng(sN, 0.35, let_go); A.eN = lerp(eN, 0.7, let_go); A.sF = lerpAng(sF, 0.2, let_go); A.eF = lerp(eF, 0.7, let_go);
  return A;
}
// riding a cart: crouched inside it, both hands on the front rim, leaning into the speed
function ridePose(A) {
  const o = P.ride, Lr = LEG_LEN, fk = o.fastK || 0, pk = P.pumpK || 0, r = Math.sin(G.t * 38 + o.seed * 9) * (0.015 + 0.02 * fk) + Math.sin(G.t * 11) * 0.01;
  A.pick = 'none'; A.key = 'ride'; A.blend = 0.12;
  A.gy = RIG.hipN[1] + Lr * 0.8;
  [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + 30, A.gy);
  [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] - 45, A.gy - FAR_UP);
  A.lean = 0.34 + r + pk * (0.2 + Math.sin(G.t * 12) * 0.08) - (o.loop ? 0 : o.ang || 0) * 0.6; A.head = -0.2 + pk * 0.12;   // pushing: he throws his weight forward again and again
  if (o.loop) { A.lean = 0.12 + r; A.head = -0.35; }   // round the loop (he turns with the cart): pressed back, staring up
  // the front rim (round the loop: where it would be if the cart stood level, since the whole figure is turned with it)
  const rim = o.loop ? P.y - RIDE_FLOOR + o.h - 3 : (o.y || 0) + o.h - 3, fx = o.loop ? P.x - P.rideOff + o.w - 6 : o.x + o.w - 6;
  const hN = toTorso(A, Math.min(fx, P.x + 26), rim), hF = toTorso(A, Math.min(fx + 4, P.x + 33), rim + 1);
  [A.sN, A.eN] = armIK(ARM.N, 'N', hN[0], hN[1]);
  [A.sF, A.eF] = armIK(ARM.F, 'F', hF[0], hF[1]);
  return A;
}
// the big jump. Rising (slow motion): wide open, front leg reaching far ahead, back leg stretched behind, one arm thrown up and forward,
// the other flung back. Coming down (fast): arms windmilling, legs running in the air, then both feet reach for the floor.
function leapPose(A) { return flightPose(A, P.leap.t, leapLandIn()); }
// (the same flight when the buffer stop at the end of the trestle throws him over the last gap: t = time in the air, tl = time left)
function flightPose(A, t, tl) {
  // the whole flight: legs pedal like on a bicycle (each foot goes round a circle, half a turn apart), arms spin like propellers.
  // It all runs in game time, so in the slow motion it turns slowly and heavily, and speeds up as time comes back for the landing.
  const Lr = LEG_LEN;
  A.gy = RIG.hipN[1] + Lr * 0.9; A.pick = 'none';
  const op = ease(clamp(t / 0.16, 0, 1)), headFirst = !!P.fling, reach = headFirst ? 0 : 1 - clamp((tl - 0.05) / 0.2, 0, 1), hands = headFirst ? 1 - clamp((tl - 0.04) / 0.22, 0, 1) : 0;
  const ph = t * Math.PI * 2 * 1.9, R = 0.3 * Lr * op;
  const pedal = (k) => { const a = ph + k * Math.PI; return [0.14 * Lr + Math.cos(a) * R, 0.6 * Lr + Math.sin(a) * R]; };
  const n = pedal(0), f = pedal(1);
  [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + lerp(n[0], 0.3 * Lr, reach), RIG.hipN[1] + lerp(n[1], 0.86 * Lr, reach));
  [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] + lerp(f[0], 0.12 * Lr, reach), RIG.hipF[1] + lerp(f[1], 0.84 * Lr, reach) - FAR_UP);
  // arms turn the same way as the legs, like a swimmer's crawl: over the top forwards, down and back past the hips (a growing angle
  // would swing them forward at the bottom and back over the head, the wrong way round)
  const w = t * Math.PI * 2 * 2.2;
  A.sN = 1.2 - w; A.sF = 1.2 - w + Math.PI; A.eN = 0.22; A.eF = 0.22;
  if (hands > 0) { A.sN = lerpAng(A.sN, -3.0, ease(hands)); A.sF = lerpAng(A.sF, -3.25, ease(hands)); A.eN = lerp(0.22, 0.1, hands); A.eF = lerp(0.22, 0.1, hands); }   // head first: both hands out ahead of him to take the floor
  A.lean = P.vy > 0 ? lerp(0.12, -0.06, op) : lerp(-0.02, 0.2, clamp(-P.vy / 420, 0, 1));
  A.head = P.vy > 0 ? -0.12 : 0.18;               // up at the roof first, then down at the lava
  A.key = 'leap'; A.blend = 0.12;
  return A;
}
// the loop gag (drawPlayer turns him head down): hanging in the air arms windmilling, then falling with both arms reaching for the cart
// below; stuck head first in it, only the legs show, kicking. The legs pedal all the time
function flopPose(A) {
  const Lr = LEG_LEN, t = G.t, ph = t * Math.PI * 2 * (P.headIn ? 3.4 : 2.2), R = 0.24 * Lr;
  A.gy = RIG.hipN[1] + Lr * 0.95; A.key = 'flop'; A.blend = 0.12; A.pick = 'none';
  [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + 0.1 * Lr + Math.cos(ph) * R, RIG.hipN[1] + 0.7 * Lr + Math.sin(ph) * R);
  [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] + Math.cos(ph + Math.PI) * R, RIG.hipF[1] + 0.68 * Lr + Math.sin(ph + Math.PI) * R - FAR_UP);
  if (P.headIn) {                                  // stuck in the coal: squashed (the hit), arms folded in, chin on the chest; only the legs show
    const k = 1 - clamp(P.headIn.t / 0.25, 0, 1);  // the impact squash eases off a little
    A.sN = 1.0; A.eN = 1.9; A.sF = 0.9; A.eF = 2.0; A.lean = -0.05; A.head = 0.45; A.sq = 0.1 + 0.04 * k;
    return A;
  }
  if (P.flop && P.flop.t < FLOP_PANIC) { const w = t * Math.PI * 2 * 2.6; A.sN = 1.2 - w; A.sF = 1.2 - w + Math.PI; A.eN = 0.3; A.eF = 0.3; }
  else { const g = Math.sin(t * 20) * 0.15; A.sN = -3.0 + g; A.sF = -3.25 - g; A.eN = 0.12; A.eF = 0.12; }
  A.lean = 0.05; A.head = 0.25; A.sq = -0.06;     // stretched out, falling
  return A;
}
// the dive: arms stretched over the head, legs together and straight, head tucked between the arms (drawPlayer turns him head first)
function divePose(A) {
  const Lr = LEG_LEN; A.gy = RIG.hipN[1] + Lr; A.key = 'dive'; A.blend = 0.1; A.pick = 'none';
  A.lean = 0; A.head = 0.12;
  [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] - 0.04 * Lr, RIG.hipN[1] + 0.99 * Lr);
  [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] - 0.08 * Lr, RIG.hipF[1] + 0.98 * Lr - FAR_UP);
  A.sN = -3.1; A.eN = 0.08; A.sF = -3.2; A.eF = 0.08;
  return A;
}
// swimming: breaststroke (the user, 2026-12-09: the arms used to stay stretched out ahead, stiff). One stroke: a short glide with the
// arms out ahead, a pull out and back to the hips, the elbows fold and the hands come in under the chest, then shoot ahead again; the
// legs fold up during the hands' way in and kick back straight as they shoot ahead (a frog kick). The head lifts a little in the pull.
// Faster with the boost (S.ph runs faster)
const SWIM_ARM = [[0, 3.1, 0.08], [0.12, 3.08, 0.12], [0.45, 0.5, 0.35], [0.62, 0.55, 1.95], [0.8, 1.7, 1.3], [1, 3.1, 0.08]];   // [phase, shoulder, elbow]
const SWIM_LEG = [[0, 0, 0.95], [0.45, 0.02, 0.94], [0.7, -0.34, 0.6], [0.86, -0.06, 0.92], [1, 0, 0.95]];            // [phase, foot x, foot y] (x Lr from the hip)
function swimPose(A) {
  const S = P.swim, Lr = LEG_LEN, u = (S.ph * 0.11) % 1, uF = (u + 0.03) % 1;
  A.gy = RIG.hipN[1] + Lr * 0.96; A.key = 'swim'; A.blend = 0.15; A.pick = 'none';
  const pull = Math.sin(Math.PI * clamp((u - 0.12) / 0.5, 0, 1));
  A.lean = -0.04 * pull; A.head = -0.75 - 0.18 * pull;
  const [lx, ly] = keyAt(SWIM_LEG, u), [fx, fy] = keyAt(SWIM_LEG, uF);
  [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + lx * Lr, RIG.hipN[1] + ly * Lr);
  [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] + fx * Lr, RIG.hipF[1] + (fy - 0.02) * Lr - FAR_UP);
  [A.sN, A.eN] = keyAt(SWIM_ARM, u); [A.sF, A.eF] = keyAt(SWIM_ARM, uF); A.sF -= 0.12;
  return A;
}
// the landing roll: tucked into a ball (drawPlayer turns the whole figure once around), then opens back into the run
function rollPose(A) {
  const Lr = LEG_LEN;
  A.gy = RIG.hipN[1] + Lr * 0.42; A.pick = 'none';
  [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + 0.34 * Lr, RIG.hipN[1] + 0.3 * Lr);
  [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] + 0.12 * Lr, RIG.hipF[1] + 0.34 * Lr - FAR_UP);
  A.sN = 1.1; A.eN = 1.9; A.sF = 0.9; A.eF = 2.0; A.lean = 0.95; A.head = 0.6;
  A.key = 'roll'; A.blend = 0.06;
  return A;
}
function coverPose(A, e) {                       // curled up, both hands over his head, knees bent (e: 0 = standing .. 1 = all the way)
  const Lr = LEG_LEN, h = lerp(Lr * 0.88, Lr * 0.62, e);
  A.gy = RIG.hipN[1] + h; A.pick = 'none';
  [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + 70, A.gy);
  [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] - 90, A.gy - FAR_UP);
  A.lean = lerp(0.2, 1.05, e); A.head = lerp(0, 0.35, e);
  A.sN = lerp(0.5, 2.6, e); A.sF = lerp(0.3, 2.9, e); A.eN = 0.45; A.eF = 0.35;
  A.key = 'cover'; A.blend = 0.08;
  return A;
}
function deadPose(A, cause, tt) {
  const Lr = LEG_LEN; A.pick = 'none'; A.key = 'dead'; A.blend = 0.1;
  if (cause === 'icicle') {                      // nailed to the ice face down: legs out straight, arms thrown out ahead
    A.gy = RIG.hipN[1] + Lr * 0.97;
    [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + 6, RIG.hipN[1] + Lr * 0.96);
    [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] - 10, RIG.hipF[1] + Lr * 0.95 - FAR_UP);
    A.sN = 2.75; A.eN = 0.25; A.sF = 2.95; A.eF = 0.2; A.lean = 0.12; A.head = 0.25; A.blend = 0.05;
    return A;
  }
  if (cause === 'fall') {                        // dropping into the abyss: limbs flailing, body turning over backwards
    const f = Math.sin(G.t * 15), g = Math.sin(G.t * 11 + 1);
    A.gy = RIG.hipN[1] + Lr * 0.9;
    [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + 40 + 30 * f, RIG.hipN[1] + Lr * 0.75);
    [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] - 50 - 30 * g, RIG.hipF[1] + Lr * 0.8 - FAR_UP);
    A.sN = 2.5 + 0.5 * f; A.eN = 0.5 + 0.3 * g; A.sF = 2.2 + 0.5 * g; A.eF = 0.6 + 0.3 * f;
    A.lean = -0.1 - tt * 0.9; A.head = -0.3;
    return A;
  }
  if (cause === 'lava') {                        // into the lava: flailing as he drops; in it, arms thrown up, writhing, one hand reaching up last
    const f = Math.sin(G.t * 13), g = Math.sin(G.t * 9.5 + 1), L = G.lavaFx, inL = L && L.hit >= 0, e = inL ? ease(clamp(L.hit / 0.3, 0, 1)) : 0;
    A.gy = RIG.hipN[1] + Lr * 0.9;
    [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + lerp(40 + 30 * f, 30, e), RIG.hipN[1] + Lr * lerp(0.75, 0.7, e));
    [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] + lerp(-50 - 30 * g, -20, e), RIG.hipF[1] + Lr * lerp(0.8, 0.72, e) - FAR_UP);
    A.sN = lerp(2.5 + 0.5 * f, 3.0 + 0.18 * f, e); A.eN = lerp(0.5 + 0.3 * g, 0.35 + 0.25 * g, e);
    A.sF = lerp(2.2 + 0.5 * g, 2.45 + 0.3 * g, e); A.eF = lerp(0.6 + 0.3 * f, 1.1 + 0.4 * f, e);
    A.lean = lerp(-0.1, -0.28, e) + 0.05 * f * e; A.head = lerp(-0.3, -0.55, e);
    return A;
  }
  if (cause !== 'air') {                         // hit by the collapse: thrown forward, knees give way (hidden after 0.45 s)
    const e = ease(tt / 0.4), h = lerp(Lr * 0.88, Lr * 0.62, e);
    A.gy = RIG.hipN[1] + h;
    [A.rtN, A.rkN] = legIK(LEG.N, RIG.hipN[0] + 70, A.gy);
    [A.rtF, A.rkF] = legIK(LEG.F, RIG.hipF[0] - 90, A.gy - FAR_UP);
    A.lean = lerp(0.2, 1.05, e); A.head = lerp(0, 0.35, e);
    A.sN = lerp(0.5, 2.6, e); A.sF = lerp(0.3, 2.9, e); A.eN = 0.45; A.eF = 0.35;
    return A;
  }
  // out of air: chokes for a while (CHOKE_T: staggering to a stop, bent over, both hands at his throat, jerking with each cough, a knee
  // giving way and caught again), then kneels and falls forward onto the floor
  const ground = RIG.hipN[1] + Lr * 0.9;
  A.gy = ground;
  const legsAt = (h, nx, fx) => { const ry = Lr * 0.9 - h; return { ry, n: legIK(LEG.N, RIG.hipN[0] + nx, ground - ry), f: legIK(LEG.F, RIG.hipF[0] + fx, ground - ry - FAR_UP) }; };
  if (tt < CHOKE_T) {
    const a = ease(tt / 0.35), jerk = [0.12, 0.55, 0.95, 1.4].reduce((s, c) => s + Math.exp(-Math.pow((tt - c) / 0.09, 2)), 0);   // a cough: the body jerks forward
    const buckle = Math.exp(-Math.pow((tt - 1.15) / 0.17, 2)), walk = Math.max(0, 1 - tt / 0.9), st = Math.sin(P.ph) * 48 * walk;
    const L = legsAt((lerp(0.9, 0.8, a) - 0.11 * buckle) * Lr, 50 + st, -60 - st);
    A.ry = L.ry; [A.rtN, A.rkN] = L.n; [A.rtF, A.rkF] = L.f;
    A.sN = lerp(0.3, 2.25, a); A.eN = lerp(1.2, 2.35, a); A.sF = lerp(0.3, 2.05, a); A.eF = lerp(1.2, 2.45, a);
    A.lean = lerp(0.1, 0.32, a) + 0.2 * jerk + 0.22 * buckle + 0.03 * Math.sin(tt * 17); A.head = lerp(-0.05, 0.22, a) + 0.3 * jerk - 0.12 * Math.sin(tt * 5.5);
    return A;
  }
  tt = 0.35 + (tt - CHOKE_T);                      // then down: the kneel and the fall below, from the clutching pose
  if (tt < 0.8) {
    const a = ease(tt / 0.35), b = ease((tt - 0.35) / 0.45);
    const h = tt < 0.35 ? lerp(0.9, 0.8, a) * Lr : lerp(0.8, 0.59, b) * Lr;
    const L = legsAt(h, tt < 0.35 ? 50 : lerp(50, -150, b), tt < 0.35 ? -60 : lerp(-60, -185, b));
    A.ry = L.ry; [A.rtN, A.rkN] = L.n; [A.rtF, A.rkF] = L.f;
    if (tt < 0.35) { A.sN = lerp(0.3, 2.25, a); A.eN = lerp(1.2, 2.35, a); A.sF = lerp(0.3, 2.05, a); A.eF = lerp(1.2, 2.45, a); A.lean = lerp(0.1, 0.25, a); A.head = lerp(-0.05, 0.2, a); }
    else { A.sN = lerp(2.25, 0.75, b); A.eN = lerp(2.35, 0.4, b); A.sF = lerp(2.05, 0.6, b); A.eF = lerp(2.45, 0.5, b); A.lean = lerp(0.25, 0.5, b); A.head = lerp(0.2, 0.3, b); }
    return A;
  }
  // falling forward: the thighs pivot about the knees on the floor, the shins stay flat
  const c = clamp((tt - 0.8) / 0.42, 0, 1), g = 1.6 * c * c;
  const K = legsAt(0.59 * Lr, -150, -185);
  const fall = (Lg, rr) => { const th1 = rr[0] + Lg.a0, th2 = rr[1] + rr[0] + Lg.b0, kx = Lg.hip[0] + Math.cos(th1) * Lg.l1, ky = Lg.hip[1] + K.ry + Math.sin(th1) * Lg.l1, t1 = th1 + g; return { kx, ky, t1, rt: t1 - Lg.a0, rk: th2 - Lg.b0 - (t1 - Lg.a0) }; };
  const n = fall(LEG.N, K.n), fr = fall(LEG.F, K.f);
  A.rx = n.kx - Math.cos(n.t1) * LEG.N.l1 - RIG.hipN[0]; A.ry = n.ky - Math.sin(n.t1) * LEG.N.l1 - RIG.hipN[1];
  A.rtN = n.rt; A.rkN = n.rk; A.rtF = fr.rt; A.rkF = fr.rk;
  A.lean = 0.5 + g * 0.66; A.head = lerp(0.3, -0.35, c);
  if (c < 0.6) { const u = ease(c / 0.6); A.sN = lerp(0.75, 1.6, u); A.eN = lerp(0.4, 0.3, u); A.sF = lerp(0.6, 1.4, u); A.eF = lerp(0.5, 0.45, u); }
  else { const u = ease((c - 0.6) / 0.4); A.sN = lerp(1.6, 2.9, u); A.eN = lerp(0.3, 0.35, u); A.sF = lerp(1.4, 2.7, u); A.eF = lerp(0.45, 0.6, u); }
  return A;
}
function stumbleOverlay(A) {                    // hit an obstacle: jolted back, arms thrown up, then pitched forward reaching for balance, then recovers
  const v = 1 - P.stumble / STUMBLE_T, base = A.lean;
  A.lean = v < 0.2 ? lerp(base, -0.3, ease(v / 0.2)) : v < 0.6 ? lerp(-0.3, 0.5, ease((v - 0.2) / 0.4)) : lerp(0.5, base, ease((v - 0.6) / 0.4));
  const up = 1 - ease((v - 0.15) / 0.3);
  const wA = v < 0.12 ? ease(v / 0.12) : v < 0.7 ? 1 : 1 - ease((v - 0.7) / 0.3);
  A.sN = lerp(A.sN, lerp(1.2, 1.85, up), wA); A.sF = lerp(A.sF, lerp(1.5, 2.2, up), wA);
  A.eN = lerp(A.eN, lerp(0.35, 0.25, up), wA); A.eF = lerp(A.eF, lerp(0.35, 0.3, up), wA);
  A.head = -0.4 * A.lean + (v < 0.25 ? 0.3 * Math.sin(Math.PI * v / 0.25) : 0);
}
// overhand throw of a heavy pickaxe, 0.75 s (e = 0..1):
//   0-0.36  wind-up: the arm lifts back and up, the elbow folds so the pickaxe hangs behind the head, the body leans back,
//           the free arm reaches forward at the target
//   0.36-0.45 a short loaded moment
//   0.45-0.6  the whip: shoulder over the top, the elbow snaps straight, the body pitches forward; it lets go at full speed (e 0.53)
//   0.6-1     follow-through down across the body, then back into the run
function throwOverlay(A) {
  const e = clamp(1 - P.throwT / THROW_T, 0, 1), T2 = Math.PI * 2;
  A.sN = keyAt([[0, A.sN], [0.14, -0.8], [0.36, -3.3], [0.45, -3.45], [0.62, -5.0], [0.8, -5.75], [1, A.sN - T2]], e)[0];   // cocked: upper arm up beside the head
  A.eN = keyAt([[0, A.eN], [0.14, 0.9], [0.36, 1.6], [0.45, 1.65], [0.58, 0.2], [0.8, 0.45], [1, A.eN]], e)[0];             // ... elbow bent, the pickaxe over the shoulder
  const f = keyAt([[0, A.sF, A.eF], [0.2, 0.9, 0.7], [0.42, 1.5, 0.45], [0.58, -0.3, 1.2], [0.82, 0.0, 1.1], [1, A.sF, A.eF]], e);
  A.sF = f[0]; A.eF = f[1];
  A.lean += keyAt([[0, 0], [0.36, -0.12], [0.45, -0.14], [0.6, 0.24], [0.8, 0.16], [1, 0]], e)[0];
  A.head = -0.4 * A.lean;
  if (P.relT > 0) { A.pick = 'hand'; A.pickOff = lerp(RIG.pick.carry, 0, ease(e / 0.2)); }
  else A.pick = 'none';
}
function pickFace(dying) {                      // what his face shows right now
  if (dying) return dying === 'air' ? 'face3' : 'face2';
  if (P.leap) return 'face2';                      // over the lava: eyes wide
  if (P.flop || (P.ride && P.ride.loop)) return 'face2';   // round the big loop, and out of the cart at its top
  if (P.headIn) return 'face7';
  if (P.fling) return 'face2';                     // thrown over the last gap: eyes wide, as in the big jump
  if (P.dive) return 'face2';
  if (P.swim) return P.swim.atSurf ? (P.air < 50 ? 'face3' : 'head') : 'face6';   // gritting his teeth under water
  if (P.ledge) return P.ledge.t < LEDGE_T[0] + LEDGE_T[1] ? 'face7' : 'face5';
  if (P.iceHang && P.iceHang.ph !== 'run') return P.iceHang.t < P.iceHang.T[0] + P.iceHang.T[1] ? 'face7' : 'face5';   // the jolt of the catch, then the effort of the climb
  if (P.stumble > 0) return 'face7';
  if (P.kick) return 'face6';                      // teeth gritted: the kick
  if (P.throwT > 0) return 'face5';
  if (P.air < 30) return 'face3';
  if (P.dashing) return 'face6';
  if (P.stam < 22) return 'face4';
  if (P.x - W.x < 430 || G.surge === 2) return 'face2';
  return 'head';
}
function minerPose(ov) {
  ov = ov || {};
  const A = { lean: 0, head: 0, rx: 0, ry: 0, ox: RIG.ox, pick: P.picks > 0 ? 'carry' : 'none', pickOff: 0, sq: 0, bagY: 0 };   // sq: squash (+) / stretch (-) of the torso; bagY: the bag of gold bouncing after him
  const dying = ov.dead || (st === 'dying' ? G.cause : null);
  A.face = ov.face || pickFace(dying);
  if (dying && G.drown && !ov.dead) return drownPose(A, G.deadT);
  if (dying) return deadPose(A, dying, ov.dead ? ov.deadT : G.deadT);
  if (P.flop || P.headIn) return flopPose(A);
  if (P.zip) return hangPose(A);
  if (P.ledge) return ledgePose(A);
  if (P.iceHang && P.iceHang.ph !== 'run') return ledgePose(A, P.iceHang);   // the ice hall's way out: hands on the track's end, then up onto it as out of a hole
  if (P.iceT) { const T = P.iceT; if (T.ph === 'up') return rollPose(A); return coverPose(A, T.ph === 'fly' ? ease(clamp(T.t / 0.15, 0, 1)) : 1); }   // thrown back by a big icicle: curled up, hands over his head (the user), then over onto his feet
  if (P.fling) return flightPose(A, P.fling.t, P.fling.T - P.fling.t);
  if (P.dive) return divePose(A);
  if (P.swim) return swimPose(A);
  if (P.ride) ridePose(A);
  else if (P.kick) kickPose(A);
  else if (P.leap && !P.grounded) leapPose(A);
  else if (P.roll > 0) rollPose(A);
  else if (!P.grounded) airPose(A); else runPose(A);
  if (P.stumble > 0) stumbleOverlay(A);
  if (P.throwT > 0) throwOverlay(A);
  return A;
}
function renderRig(A, m0) {
  const R = RIG;
  ctx.save(); ctx.scale(R.k, R.k); ctx.translate(-A.ox + A.rx, -A.gy + A.ry);
  const sq = clamp(A.sq || 0, -0.12, 0.14);         // squash and stretch along the spine, about the pelvis (the legs keep their length: no sliding feet)
  const torso = () => { rotAbout(R.pelvis, A.lean); if (sq) { ctx.translate(R.pelvis[0], R.pelvis[1]); ctx.scale(1 + sq * 0.6, 1 - sq); ctx.translate(-R.pelvis[0], -R.pelvis[1]); } };
  // the bag of gold hangs behind everything (grows with its weight; bounces after him, heavier the fuller it is)
  const bl = G.bagW / CAP, rr = (5 + bl * 9) / R.k, by = clamp(A.bagY || 0, -40, 40) * (0.6 + 0.6 * bl);
  ctx.save(); torso();
  ctx.fillStyle = '#5e3a1a'; ctx.beginPath(); ctx.ellipse(40 - bl * 30, 505 + by, rr, rr * 1.1 * (1 - by * 0.004), 0, 0, 6.3); ctx.fill();
  ctx.fillStyle = '#8a5527'; ctx.beginPath(); ctx.ellipse(30 - bl * 30, 480 + by * 0.8, rr * 0.7, rr * 0.8, 0, 0, 6.3); ctx.fill();
  if (G.bagV > 0) { ctx.fillStyle = '#ffd35c'; ctx.fillRect(18 - bl * 30, 505 + by - rr * 1.1 - 25, 30, 30); ctx.fillRect(66 - bl * 30, 505 + by - rr * 1.1 - 45, 30, 30); }
  { const kg = Math.round(G.bagW); if (kg > 0) {   // (the user 2026-12-13) its weight written on it, faint: why he slows down. Drawn in the sack's own frame, squashed with it, so it moves exactly as the sack does
    ctx.save(); ctx.translate(40 - bl * 30, 505 + by); ctx.scale(1, 1 - by * 0.004); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(245,215,165,0.42)';
    ctx.font = '700 ' + (rr * 0.78).toFixed(1) + 'px "Russo One", sans-serif'; ctx.fillText(kg, 0, -rr * 0.16);
    ctx.font = '700 ' + (rr * 0.4).toFixed(1) + 'px "Russo One", sans-serif'; ctx.fillText('kg', 0, rr * 0.47); ctx.restore(); } }
  ctx.restore();
  // Z-order: far upper arm + far forearm, far coat, head, far leg, near leg, near coat with the backpack, near arm
  ctx.save(); torso(); rotAbout(R.shF, -A.sF); rigPart('uarmF'); rotAbout(R.elF, -A.eF); rigPart('farmF'); ctx.restore();
  ctx.save(); torso(); rigPart('coatL'); ctx.restore();
  ctx.save(); torso(); rotAbout(R.neck, A.head); rigPart(A.face && im('m_' + A.face) ? A.face : 'head'); const m1 = ctx.getTransform(); ctx.restore();
  ctx.save(); rotAbout(R.hipF, A.rtF); rigPart('thighF'); rotAbout(R.knF, A.rkF); rigPart('shinF'); ctx.restore();
  ctx.save(); rotAbout(R.hipN, A.rtN); rigPart('thighN'); rotAbout(R.knN, A.rkN); rigPart('shinN'); ctx.restore();
  ctx.save(); torso(); rigPart('coatR');
  { const bp = backPts(); if (bp) { const mt = ctx.getTransform(), mi = m0.inverse(); RS.back = bp.map((p) => mi.transformPoint(mt.transformPoint({ x: p[0], y: p[1] }))); RS.backT = G.t; } }   // his back on screen (the speed streaks start there)
  rotAbout(R.shN, -A.sN); rigPart('uarmN'); rotAbout(R.elN, -A.eN);
  const pk = im('m_pick');
  if (A.pick === 'hand' && pk) {                 // the pickaxe about to be thrown: handle in the fist, drawn under the fingers
    const pr = R.pick, w = R.full.pick[0], hh = R.full.pick[1];
    ctx.save(); ctx.translate(R.gripN[0], R.gripN[1]); ctx.rotate(FORE_DIR + A.pickOff + Math.PI / 2);
    ctx.drawImage(pk, -w / 2, -pr.grip * hh, w, hh);
    const mm = ctx.getTransform(), cp = m0.inverse().transformPoint(mm.transformPoint({ x: 0, y: (pr.mass - pr.grip) * hh }));
    RS.pickS = { wx: cp.x + camX, wy: GY - cp.y, rot: Math.atan2(mm.b, mm.a), t: G.t };
    ctx.restore();
  }
  rigPart(A.pick === 'carry' ? 'farmNP' : 'farmN');
  ctx.restore();
  ctx.restore();
  // helmet lamp -> logical screen coordinates (the lighting uses them)
  const inv = m0.inverse().transformPoint(m1.transformPoint({ x: R.lamp[0], y: R.lamp[1] }));
  LAMP.x = inv.x; LAMP.y = inv.y; LAMP.lean = 0; LAMP.ang = A.lean + A.head;   // the beam follows the head
  if (P.swim) { const q = m0.inverse().transformPoint(m1.transformPoint({ x: R.mouth[0], y: R.mouth[1] })); MOUTH.dx = q.x + camX - P.x; MOUTH.dy = GY - q.y - P.y; MOUTH.t = G.t; }
}
function drawRig(m0, ov) {
  if (!rigReady()) return false;
  const A = minerPose(ov);
  let out = A;
  if (!ov) {                                     // blend from the last drawn pose whenever the state changes (run -> jump -> land ...)
    const dt = clamp(G.t - RS.t, 0, 0.1); RS.t = G.t;
    if (A.key !== RS.key) { RS.snap = RS.A; RS.bt = 0; RS.bd = A.blend || 0.1; RS.key = A.key; }
    RS.bt += dt;
    if (RS.snap && RS.bt < RS.bd) {
      const w = ease(RS.bt / RS.bd); out = Object.assign({}, A);
      for (const k in A) if (typeof A[k] === 'number' && typeof RS.snap[k] === 'number') out[k] = RIG_ANG.indexOf(k) >= 0 ? lerpAng(RS.snap[k], A[k], w) : lerp(RS.snap[k], A[k], w);
    }
    RS.A = out;
  }
  if (!ov) {                                     // expressions hold at least 0.25 s, so the face never flickers
    if (out.face !== RS.face && Math.abs(G.t - RS.faceT) > 0.25) { RS.face = out.face; RS.faceT = G.t; }
    out.face = RS.face;
  }
  renderRig(out, m0);
  return true;
}
function drawPlayer(late) {
  if ((st === 'dying' || st === 'over') && ((G.deadT > 0.45 && G.cause === 'wall') || (G.cause === 'lava' && G.lavaIn && (!G.lavaFx || G.lavaFx.hit > LAVA_SINK)) || (G.cause === 'air' && G.choke && G.choke.buried >= 0 && G.deadT - G.choke.buried > 0.3))) return;
  const x = sx(P.x), y = sy(P.y - (P.sag || 0));
  // contact shadow: soft, on whatever floor is under him (the ramp too), smaller and fainter the higher he is above it
  if ((P.grounded || P.zip === null) && !P.ledge && !P.ride && !P.flop && P.y >= 0) {
    const fl = floorAt(P.x), k = clamp(1 - (P.y - fl) / 180, 0.3, 1), w = 22 * PS * k, h = 7.5 * (0.6 + 0.4 * k);
    if (!(fl === 0 && inPit(P.x))) { ctx.globalAlpha = 0.6 + 0.4 * k; ctx.drawImage(SPR.shade, x - w, sy(fl - (P.sag || 0)) + 1 - h, w * 2, h * 2); ctx.globalAlpha = 1; }   // (none over a hole)
  }
  const m00 = ctx.getTransform();
  const lv = G.cause === 'lava' && (st === 'dying' || st === 'over') && G.lavaFx && (G.lavaFx.hit >= 0 || G.lavaFx.e) ? Math.max(0, G.lavaFx.hit) : -1;
  if (lv >= 0 && !late) return;                    // (drawn after the light: drawLavaBurn)
  if (lv >= 0) {                                   // in the lava: only what is above its surface shows, blackening as it burns
    const top = GY + LAVA_D + LAVA_FRONT, t = G.t; ctx.save(); ctx.beginPath(); ctx.moveTo(x - 200, y - 400);
    for (let xx = x - 200; xx <= x + 200; xx += 8) { const wx = xx + camX; ctx.lineTo(xx, top + 2 + Math.sin(wx * 0.021 + t * 1.3) * 5 + Math.sin(wx * 0.057 - t * 2.1) * 2.5); }
    ctx.lineTo(x + 200, y - 400); ctx.closePath(); ctx.clip();
    const c = clamp(lv / 1.1, 0, 1); ctx.filter = 'sepia(' + (0.35 + 0.4 * c).toFixed(3) + ') brightness(' + (0.8 - 0.45 * c).toFixed(3) + ') contrast(' + (1.1 + 0.3 * c).toFixed(3) + ')';
  }
  ctx.save(); ctx.translate(x, y);
  if (lv >= 0) ctx.rotate(-0.12 * clamp(lv / 1.2, 0, 1));
  if (P.tilt) ctx.rotate(-P.tilt);                 // round the big loop (turned with the cart, about his feet), head down out of it
  if (P.swim) { ctx.rotate(P.swim.ang); ctx.translate(0, 46); }   // swimming: P.y is the middle of his body, laid flat
  else if (P.dive) { ctx.translate(0, -46); ctx.rotate(P.dive.ang); ctx.translate(0, 46); }   // the dive: turned round his middle, head first
  if (P.fling && P.fling.ang) { ctx.translate(0, -30); ctx.rotate(P.fling.ang); ctx.translate(0, 30); }   // thrown off the trestle's end: over he goes, head first (the roll after it turns about the same point)
  if (P.pin && (st === 'dying' || st === 'over')) { const a = P.pin.ang; ctx.translate(0, -12 * Math.abs(Math.sin(a))); ctx.rotate(a); }   // nailed to the ice: face down, turned about his feet
  if (P.iceT && P.iceT.ang) { const a = P.iceT.ang; ctx.translate(0, 16 * Math.abs(Math.sin(a))); ctx.translate(0, -30); ctx.rotate(a); ctx.translate(0, 30); }   // thrown back: over onto his back (down onto the ice), then round onto his feet
  if (P.roll > 0 && st !== 'dying') { const RT = P.rollT || ROLL_T, u = 1 - P.roll / RT, a0 = P.rollA0 || 0; ctx.translate(0, -30); ctx.rotate(a0 ? a0 + (Math.PI * 2 - a0) * (1 - (1 - u) * (1 - u)) : Math.PI * 2 * ease(u)); ctx.translate(0, 30); }   // the roll: once around (after the head-first throw it goes on from where he was, fast at first)
  const fx = P.ice ? (Math.abs(P.fx) < 0.06 ? (P.fx < 0 ? -0.06 : 0.06) : P.fx) : 1;   // the ice hall: running left he is drawn mirrored (and squeezed while he turns round)
  ctx.scale(PS * fx, PS);
  drawRig(m00);
  ctx.restore(); ctx.globalAlpha = 1;
  if (lv >= 0) {                                   // the heat on him: glowing from the lava up
    ctx.filter = 'none'; ctx.restore();   // (its glow is drawn in front of the splash: drawLavaBurn)
  }
}
// speed: soft streaks of air and dust smeared out behind him (they fade in and out, never pop; no hard lines). Drawn over the
// darkness, faint, as if the lamp's spill caught the stirred-up dust
// the back of the coat and the backpack (art units, in the torso's space), measured once from the picture: the leftmost solid pixel
// of a few rows from the shoulders down to the hips. The speed streaks start on these points, so they follow his back as he leans
let BACK_PTS = null;
function backPts() {
  if (BACK_PTS) return BACK_PTS;
  const img = im('m_coatR'); if (!img) return null;
  const b = RIG.box.coatR, f = RIG.full.coatR, c = document.createElement('canvas'); c.width = f[0]; c.height = f[1];
  const g = c.getContext('2d'); g.drawImage(img, 0, 0, f[0], f[1]);
  let d; try { d = g.getImageData(0, 0, f[0], f[1]).data; } catch (e) { return null; }
  const pts = [];
  for (let i = 0; i < 6; i++) { const y = Math.round(f[1] * (0.12 + 0.76 * i / 5)); let x = 0; while (x < f[0] && d[(y * f[0] + x) * 4 + 3] < 60) x++; if (x < f[0]) pts.push([b[0] + x + 10, b[1] + y]); }
  return (BACK_PTS = pts.length ? pts : null);
}
function drawSpeedStreaks() {
  const fast = (P.dashing || P.ride || P.mom > G.runSpeed * 1.2) && st === 'play' ? 1 : 0, dtv = clamp(G.t - (SPEEDFX.t || G.t), 0, 0.1);
  SPEEDFX.t = G.t; SPEEDFX.k += (fast - SPEEDFX.k) * Math.min(1, dtv * (fast ? 7 : 4));
  if (SPEEDFX.k < 0.02) return;
  if (!SPR.streak) SPR.streak = mkStreak();
  const t = G.t, k = SPEEDFX.k, x = sx(P.x), y = sy(P.y);
  const bk = RS.back && G.t - RS.backT < 0.2 ? RS.back : null;   // his back as drawn this frame (falls back to a column behind him)
  const n = bk ? bk.length : 6;
  for (let i = 0; i < n; i++) {
    const ph = hash(i * 7.3);
    const l = (80 + 80 * ph + 30 * Math.sin(t * (2.3 + ph) + i)) * (0.6 + 0.4 * k), th = bk ? 5 + ph * 5 : 7 + ph * 8;
    const lf = P.ice && P.fx < 0 ? -1 : 1;         // (the ice hall: running left his back is on his right)
    const x0 = bk ? bk[i].x + 3 * lf : x - (18 + ph * 18) * lf, yy = bk ? bk[i].y + Math.sin(t * 3.1 + i * 2) * 1.2 : y - 18 - i * 15 + Math.sin(t * 3.1 + i * 2) * 4;
    ctx.globalAlpha = k * (0.12 + 0.14 * ph) * (0.75 + 0.25 * Math.sin(t * 5 + i * 1.7));
    if (lf > 0) ctx.drawImage(SPR.streak, x0 - l, yy - th / 2, l, th);   // the bright end touches his back, the tail fades out behind him
    else { ctx.save(); ctx.translate(x0, 0); ctx.scale(-1, 1); ctx.drawImage(SPR.streak, -l, yy - th / 2, l, th); ctx.restore(); }
  }
  ctx.globalAlpha = 1;
}
const SPEEDFX = { k: 0, t: 0 };
const BARS = { k: 0 };
function mkStreak() {                             // a soft, tapered smear: invisible at the tail, a faint warm haze near him, blurred edges
  const W2 = 256, H2 = 24, c = document.createElement('canvas'); c.width = W2; c.height = H2;
  const g = c.getContext('2d'), id = g.createImageData(W2, H2), d = id.data;
  for (let yy = 0; yy < H2; yy++) for (let xx = 0; xx < W2; xx++) {
    const u = xx / (W2 - 1), v = (yy + 0.5 - H2 / 2) / (H2 / 2), o = (yy * W2 + xx) * 4;
    const along = Math.pow(u, 1.8) * (1 - Math.pow(Math.max(0, u - 0.85) / 0.15, 2));
    d[o] = 235; d[o + 1] = 225; d[o + 2] = 210; d[o + 3] = Math.round(255 * along * Math.exp(-v * v * 3.2));
  }
  g.putImageData(id, 0, 0); return c;
}
// camera: the player sits ~30% from the left; when the collapse closes in the camera eases back a little so you can see it coming
const TR_ZOOM = 0.5;                               // over a trestle the camera pulls far back: the whole timber structure and the canyon in view
let camGyR = 0, canyonK = 0;                       // where the floor line sits (share of the view height), how much of the canyon look is on
function camZone() {                               // [zoom, floor line, canyon] for the set piece you are in, or null in the tunnel
  for (let i = 0; i < obs.length; i++) {
    const z = obs[i];
    if (z.t === 'trestle' && P.x > z.up.a - 520 && P.x < z.x1 + 120 && !(P.ledge && P.ledge.t > 0.5)) {
      const L = z.up.loop, ridden = P.ride && P.ride.coaster === z;   // the big loop (in the cart; on foot he only passes under it): further back still, the floor line lower, so all of it is in view
      if (L && (P.flop || P.headIn || (ridden && P.x > L.x - L.R - 800 && P.x < L.x + L.R + 300))) return [TR_LOOP_ZOOM, 0.7, 1];
      return [TR_ZOOM, 0.58, 1];
    }
    if (z.t === 'water' && P.x > z.x - 380 && P.x < z.x1 + 60 && !(P.ledge && P.ledge.t > 0.35)) {
      if (z.deep && P.x > z.deep.a - 560 && P.x < z.deep.b + 260 && !P.fling) return [WT.ZOOM_D, clamp(1 - (z.ws - z.deep.y + 60) * WT.ZOOM_D / VH, 0.06, WT.GYK), 0, 1.4];   // over the deep: further back and down, all of it in view (the gold down there shows from above)
      return [WT.ZOOM, WT.GYK, 0];
    }
    if (z.t === 'ice' && z.cut >= 2 && P.x < z.x1) { const v = iceView(); return [v[0], v[1], 0, 3]; }   // the ice hall: his whole picture in view
    if (z.t === 'hall' && P.x > z.m0 - 300 && P.x < z.m1 + 80) return [CRY_ZOOM, (VH > VW ? 0.72 : 0.63) + cryLift() * CRY_ZOOM / VH, 1, 3];   // the crystal hall: further back; up the crystals the camera goes up with him
  }
  return null;
}
function loopCam() {                              // [x of the big loop's middle, how far the camera centres on it] or null
  const o = P.ride || (P.flop && P.flop.o);
  for (let i = 0; i < obs.length; i++) {
    const z = obs[i]; if (z.t !== 'trestle' || !z.up.loop) continue;
    const L = z.up.loop;
    if (P.flop || (o && o.loop)) return [L.x, 1];  // round it and through the gag: the whole loop in the middle of the view
    if (!o || o.coaster !== z) continue;           // on foot the camera follows him (it used to stay on the loop while he ran out of the picture: the user)
    if (P.x < L.x - L.R - 900 || P.x > L.x + L.R + 900) continue;
    const done = o.looped;  // coming down to it: centre on it more and more; out of it: back to following him
    return [L.x, done ? 1 - ease((P.x - L.x) / 1000) : ease((P.x - (L.x - L.R - 760)) / 520)];
  }
  return null;
}
function keepInView(dt) {                          // whatever the camera is doing, he stays in the picture (round the loop all of the loop is in it)
  const vw = VW / camZ, x = P.x - camX, lo = vw * 0.08, hi = vw * 0.72;
  if (x < lo) camX = P.x - lo; else if (x > hi) camX = P.x - hi;
}
function zoomK() { return canyonK; }
function cryLift() {                              // how high the camera follows him in the crystal hall (world units above the rails)
  const y = P.hop ? Math.max(P.hop.to.top, P.y * 0.6) : P.cry ? P.cry.o.top : P.fling ? P.y : P.grounded ? 0 : P.y * 0.7;
  return Math.max(0, y - 50) * 0.92;
}             // the canyon look over a trestle (less darkness): 0 .. 1
function camStep(dt) {
  const c = camZone(), k = Math.min(1, dt * 1.6), base = GY / VH, ky = Math.min(1, dt * (c && c[3] || 1.6));
  if (!camGyR) camGyR = base;
  camZ += ((c ? c[0] : 1) - camZ) * k; if (Math.abs(camZ - 1) < 0.002) camZ = 1;
  camGyR += ((c ? c[1] : base) - camGyR) * ky;
  canyonK += ((c ? c[2] : 0) - canyonK) * k;
}
function camTargetLead() {
  const base = P.dashing || P.zip || P.ride || P.mom > G.runSpeed * 1.2 ? 0.22 : 0.3, gap = P.x - W.x;
  const want = clamp((gap + 240) / VW, base, 0.46);           // when it is close, show the slide's face, not just its toe (never more than 46% of the view)
  let lead = lerp(base, want, clamp((700 - gap) / 300, 0, 1));   // only while it is close enough to matter
  const b = G.boulder;                                         // a boulder coming from behind: pull back so you can see it coming
  if (b && b.s === 'roll' && b.x < P.x + 20) lead = Math.max(lead, clamp((P.x - b.x + 150) / VW, base, 0.52));
  if (G.boulderT > 0) lead = Math.max(lead, 0.4);
  if (P.leap) lead = 0.42;                          // the big jump: him in the middle, the lava under him
  if (P.fling) lead = 0.36;
  return lead;
}
/* ---- the collapse: a heap packed from the user's rocks (slidePile) moves with the front; his stones (img/rocks.png) pour down its face, roll ahead of the toe and get swallowed. The dust goes behind the lighting; the rock mass is
   drawn on its own canvas, darkened by the same light map and laid OVER everything, so whatever it swallows really disappears. ---- */
let wallC = null, wallG = null;
// rocks.png atlas ([x, y, w, h], built by _tools/make_collapse.js): the user's rocks, lit evenly so they can spin (2026-11-29):
// c = Rock_01..05, small stones (they roll and bounce, spinning fast); b = Rock_06..09, big pieces of broken rock (they roll slowly);
// w = wood splinters from the old sheet (smashed crates and planks only: the old boulders, chunks and rubble piles are gone)
const ROCKS = {"b":[[760,0,258,223],[518,0,240,245],[282,0,234,286],[0,0,280,302]],"c":[[180,304,222,210],[404,304,222,199],[0,304,178,222],[0,528,222,169],[628,304,222,195]],"w":[[542,528,40,58],[584,528,27,29],[224,528,45,144],[271,528,123,117],[470,528,70,67],[396,528,72,81]]};
// loot.png atlas: small nugget, big nugget, blue crystal, amber crystal (cut from the gold pile painting)
const LOOT = [[0, 79, 69, 50], [143, 0, 86, 65], [0, 0, 72, 77], [74, 0, 67, 74]];
// the slide's solid front (loose pebbles ahead of it don't count) as a share of its width, for heights 0 (floor) .. 1 (top) in 24 steps
const SLIDE_PROF = [0.95, 0.95, 0.93, 0.88, 0.87, 0.86, 0.85, 0.83, 0.8, 0.7, 0.65, 0.62, 0.61, 0.6, 0.6, 0.58, 0.53, 0.49, 0.45, 0.43, 0.41, 0.41, 0.4, 0.41, 0.4];
const SLIDE_W = 700, SLIDE_H = 370;              // drawn size (a little narrower than the painting: a steeper face fits the screen better)
function slideX0(ex) { return ex + 18 - SLIDE_PROF[0] * SLIDE_W; }
function slideY(h) { return GY + 6 - h * SLIDE_H; }
function wallFrontX(ex, h, t) {                  // screen x of the front at height h (0 = floor .. 1 = top)
  const f = clamp(h, 0, 1) * 24, i = Math.min(23, Math.floor(f)), u = f - i;
  return slideX0(ex) + lerp(SLIDE_PROF[i], SLIDE_PROF[i + 1], u) * SLIDE_W + (t ? 3 * Math.sin(h * 11 + t * 7) : 0);
}
function sprPiece(c, img, r, x, y, size, rot, flip) {   // one atlas piece centred on x, y; size = its longer side
  const k = size / Math.max(r[2], r[3]), w = r[2] * k, h = r[3] * k;
  // (its own turn undone after, no save / restore: a hundred of these a frame, the performance test 2026-12-06)
  const cs = rot ? Math.cos(rot) : 1, sn = rot ? Math.sin(rot) : 0, fx = flip ? -1 : 1;
  c.transform(cs * fx, sn * fx, -sn, cs, x, y);
  c.drawImage(img, r[0], r[1], r[2], r[3], -w / 2, -h / 2, w, h);
  c.transform(cs * fx, -sn, sn * fx, cs, -(cs * x + sn * y) * fx, sn * x - cs * y);
}
function rockSpr(c, kind, i, x, y, size, rot, flip) {
  const img = im('rocks'); if (!img) return false;
  const L = ROCKS[kind]; sprPiece(c, img, L[((i % L.length) + L.length) % L.length], x, y, size, rot, flip); return true;
}
function wallRock(c, x, y, r, seed, rot, lit) {  // an angular chunk of broken rock: dark body, a pale fresh-fracture facet, dark outline
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath();
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, rr = r * (0.72 + hash(seed * 7.3 + k) * 0.4); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = lit ? '#4b4037' : '#2e2620'; c.fill();
  c.lineWidth = Math.max(1, r * 0.09); c.strokeStyle = '#140f0c'; c.stroke();
  c.beginPath(); c.moveTo(-r * 0.15, -r * 0.62); c.lineTo(r * 0.55, -r * 0.35); c.lineTo(r * 0.38, r * 0.12); c.lineTo(-r * 0.22, -r * 0.05); c.closePath();
  c.fillStyle = lit ? '#857565' : '#4e4339'; c.fill();
  c.restore();
}
/* ---- the collapse is alive, not a picture sliding along: the roof caves in above the slope (sagging rock, a rain of stones and thick
   dust fill the whole tunnel behind the front, so nothing behind it stays visible), stones break off the roof, land on the slope and
   tumble down to the toe, some are thrown out ahead and overrun, the loose rubble heaves, and the mass moves in surges.
   Positions are relative to the toe line W.x (rx), so everything travels with the collapse. ---- */
/* ---- the collapse and the holes (the user, 2026-12-01: its stones rolled on through the air after the miner as if the floor were still
   there; they must fall in, and they can cover the lava). Over a hole nothing rolls: whatever comes to the edge drops. The rubble piles
   up in the hole as a slope of stones that goes down ahead of the toe (FILL_K), and the heap comes on over what it has filled ---- */
const FILL_K = 0.62;                               // the slope of the rubble filling a hole: how far it reaches ahead of the toe for every unit down
function noFloor(wx) {                             // what there is instead of floor at wx (a hole, the canyon, the pool), or null
  for (let i = 0; i < obs.length; i++) { const o = obs[i]; if ((o.t === 'trestle' || o.t === 'water') && wx > o.x + 4 && wx < o.x1 - 4) return o; }
  return inPit(wx);
}
function fillDepth(wx) { const d = (wx - W.x - 18) / FILL_K; return d > 0 ? d : 0; }   // how far below the floor the rubble's surface lies at wx inside a hole
function canFill(o) { return o.t === 'pit' || o.t === 'crumble'; }   // (the canyon and the pool are too big: there the stones just go down)
// the stones along the floor at the toe: 2 big pieces shoved along, 5 small ones hopping ahead of it. Each stands at its own place before the
// toe; over a hole it falls in (it becomes one of wallFx), and once there is floor again the next one rolls out of the mass
let toeFx = [];
function toeStone(i) {
  const t = G.t, f = toeFx[i] || (toeFx[i] = { on: 1, k: 0 });
  if (i < 2) {
    const off = -10 + hash(i * 2.2) * 40 + Math.sin(t * (0.6 + i * 0.3) + i) * 8 - 60 * f.k, size = 92 + hash(i * 6.1) * 40, wx = W.x + off - 30;
    return { k: 'b', i: 3 + i, wx, y: size * 0.38 - 4 + Math.abs(Math.sin(t * (1.4 + i * 0.5) + i)) * 4 - 14 * f.k, size, rot: (wx + 30) / (size * 0.45) * 0.6, flip: i === 1, f };
  }
  const j = i - 2, u = ease(f.on), off = 30 + hash(j * 3.7) * 120 + Math.sin(t * (1.6 + j * 0.45) + j * 2) * 18 - (1 - u) * 170, size = 16 + hash(j * 5.1) * 24, wx = Math.min(W.x + off - 30, pileLim - size * 0.4);
  return { k: 'c', i: j, wx, y: size * 0.36 - 3 + Math.abs(Math.sin(t * (5 + j * 1.3) + j * 1.7)) * (8 + hash(j) * 10) + (wx > W.x + 18 ? rampLift(wx) : 0), size, rot: (wx + 30) / (size * 0.45) * 1.4, flip: (j & 1) === 0, f };
}
function rampLift(wx) { const r = rampAt(wx); return r && wx >= r.x && wx <= r.x + r.w ? rampH(r, wx) : 0; }
function updateToe(dt, wv) {
  const over = !!noFloor(W.x + 34);
  for (let i = 0; i < 7; i++) {
    const q = toeStone(i), f = q.f;
    if (i < 2) { f.k += ((over ? 1 : 0) - f.k) * Math.min(1, dt * 7); continue; }   // the big ones hang back from the edge, half in the mass
    if (f.on < 1) { if (!noFloor(W.x + 40) && !noFloor(W.x + 100)) f.on = Math.min(1, f.on + dt / 0.8); continue; }
    const h = q.wx > W.x + 12 ? noFloor(q.wx) : null;
    if (h) { f.on = 0; wallFx.push({ st: 2, o: h, wx: q.wx, rx: q.wx - W.x, y: q.y, vx: wv * rnd(0.75, 1.05), vy: rnd(0, 60), size: q.size, rot: q.rot, vr: rnd(4, 9) * (q.flip ? -1 : 1), k: q.k, i: q.i, flip: q.flip }); }
  }
}
function fillRock(r, dt) {                         // a stone that has gone into a hole: it falls, lands on the rubble (or in the lava), tumbles on down and is buried
  const o = r.o, fill = o && canFill(o), e = o ? (fill ? (holeEnd(o) || o.x + o.w) : o.x1) : 1e9;
  if (r.st === 2) { r.vy -= 1800 * dt; r.y += r.vy * dt; r.wx += r.vx * dt; r.vx *= 1 - dt * 0.7; r.rot += r.vr * dt; }
  else { r.v = Math.min(r.v + 620 * dt, 420); r.wx += 0.53 * r.v * dt; r.y -= 0.85 * r.v * dt; r.rot += r.v / (r.size * 0.45) * dt; }
  if (r.wx > e - r.size * 0.4 && r.y < r.size * 0.2) { r.wx = e - r.size * 0.4; if (r.vx > 0) { r.vx *= -0.18; r.vr *= -0.5; } }   // against the far wall
  r.rx = r.wx - W.x;
  if (o && o.t === 'water' && r.y < o.ws + r.size * 0.15) { rockSplash(o, r); return false; }   // into the water: a splash, then it sinks (updateSink)
  if (!fill) return r.y > -360;
  const s = -fillDepth(r.wx);
  if (r.st === 2 && r.y < s + r.size * 0.2 && r.y < -2) { r.st = 3; r.v = clamp(-r.vy * 0.4, 60, 300); if (Math.random() < 0.3 && wallFx.length < WFX_CAP + 60) wallFx.push({ puff: true, a: 0.35, rx: r.rx, y: r.y, vx: rnd(-20, 40), vy: rnd(30, 70), r: rnd(18, 32), life: 0.8, max: 0.8 }); }
  if (o.lava && r.y < -LAVA_D - r.size * 0.2 && s < -LAVA_D) {   // into the lava: it spits fire
    for (let k = 0; k < (r.size > 34 ? 7 : 3) && parts.length < PCAP; k++) { const l = rnd(0.4, 0.9); parts.push({ x: r.wx + rnd(-8, 8), y: -LAVA_D, vx: rnd(-90, 90), vy: rnd(90, 320), life: l, max: l, g: 700, r: rnd(1, 2.2), nb: true, spark: true, c: Math.random() < 0.5 ? '#ff9a3c' : '#ffd070' }); }
    return false;
  }
  if (r.st === 3 && s - r.y > r.size * 0.35) { r.fade = (r.fade === undefined ? 1 : r.fade) - dt * 7; if (r.fade <= 0) return false; }   // overtaken by the rubble
  return r.y > -380;
}
let wallFx = [], wallFxT = 0, slabT = 0, streamT = 0;
const WFX_CAP = IS_MOBILE ? 60 : 120;
function slopeH(rx) {                              // height of the slide's surface at rx (px above the floor)
  if (rx >= 18) return 0;
  for (let i = 1; i <= 24; i++) {
    const a = 18 - (SLIDE_PROF[0] - SLIDE_PROF[i - 1]) * SLIDE_W, b = 18 - (SLIDE_PROF[0] - SLIDE_PROF[i]) * SLIDE_W;
    if (rx <= a && rx >= b && a > b) return ((i - 1 + (a - rx) / (a - b)) / 24) * SLIDE_H - 6;
  }
  return SLIDE_H - 6;
}
function wallLurch(t) { return 4 * Math.sin(t * 2.2) + 2.5 * Math.sin(t * 5.3 + 1); }   // the mass comes on in surges
function roofDepth(rx, t) {                        // how far the caving roof hangs down at rx: nothing ahead of the front, a lot further back
  const u = clamp((45 - rx) / 420, 0, 1);
  return u * 165 + (hash(Math.floor((rx + 4000) / 17) * 1.3) * 22 + 5 * Math.sin(t * 3 + rx * 0.05)) * Math.min(1, u * 4);
}
function mkRoofRock(big) {
  const size = big ? rnd(46, 82) : rnd(9, 30), rx = big ? rnd(-160, 30) : rnd(-390, 44);
  return { rx, y: CEIL - roofDepth(rx, G.t) + 4, vx: rnd(-10, 30), vy: rnd(-60, 0), rot: rnd(0, 6.3), vr: rnd(-5, 5), size, k: big ? 'b' : 'c', i: (Math.random() * 9) | 0, st: 0, v: 0, big, spin: 1, flip: Math.random() < 0.5 };
}
function updateWallFx(dt) {
  if (!dt || !G) return;
  if (!G.sim) for (let k = 0; k < obs.length; k++) if (obs[k].t === 'crumble' && obs[k].frag) updateFrag(obs[k], dt);
  const wv = G.runSpeed * WALL_RATIO;
  wallFxT -= dt; slabT -= dt;
  // (no more rocks dropping out of the roof above it: they hung and spun in the dark air over the pile, the user 2026-11-26)
  // the surface of the slope is a stream: stones keep breaking loose on it and tumbling down to the toe
  streamT -= dt;
  let parked = false;   // stopped at the edge of a flooded shaft and settled (it has poured over): its face goes still, so the water can calm
  for (let k = 0; k < obs.length; k++) { const z = obs[k]; if (z.t === 'water' && z.pour !== undefined && G.t - z.pour > 7 && W.x > z.x - 80 && W.x < z.x1) parked = true; }
  if (parked) streamT = Math.max(streamT, 0.01);
  while (streamT <= 0) {
    streamT += IS_MOBILE ? 0.07 : 0.04;
    // (the user's rocks, 2026-11-29: small stones, 01-05, bounce down fast and spin; big pieces of broken rock, 06-09, roll down slowly
    // and heavily, turning slowly)
    if (wallFx.length < WFX_CAP) { const q = mkRoofRock(false), rx = rnd(-330, -30), b = Math.random() < 0.22; Object.assign(q, { rx, st: 1, big: b, v: b ? rnd(6, 26) : rnd(40, 120), size: b ? rnd(62, 118) : rnd(13, 42), spin: b ? rnd(0.45, 0.7) : rnd(1, 1.7), y: slopeH(rx) }); if (b) { q.k = 'b'; q.i = (Math.random() * 4) | 0; } wallFx.push(q); }
  }
  // holes in the floor (pits, broken floor): the mass does not ride over them, it pours down into them
  const toe = W.x + 18;
  pileBar(dt);
  updateToe(dt, wv);
  for (let k = 0; k < obs.length; k++) {
    const o = obs[k], e = o.deck ? null : holeEnd(o); if (e === null || o.x > toe + 170 || e < toe - 30) continue;
    if (toe < o.x) {                               // it is coming: the edge starts to crumble, grit and stones trickle in
      const near = 1 - (o.x - toe) / 170;
      if (Math.random() < dt * (6 + 30 * near) && wallFx.length < WFX_CAP + 40) wallFx.push(mkHoleRock(o, o.x + rnd(-6, 14), rnd(-2, 4), rnd(5, 9 + 16 * near), rnd(-10, 60)));
    } else if (toe < e) {                          // it is over the hole: a torrent of stones and big pieces of rock goes over the edge and down
      for (let n = 0; n < 2; n++) if (Math.random() < dt * 38 && wallFx.length < WFX_CAP + 70) wallFx.push(mkHoleRock(o, toe - rnd(0, 40), rnd(-4, 60), rnd(10, 40), wv * rnd(0.55, 1.15)));
      if (Math.random() < dt * 9 && wallFx.length < WFX_CAP + 70) { const q = mkHoleRock(o, toe - rnd(10, 50), rnd(0, 50), 40, wv * rnd(0.6, 1)); Object.assign(q, { k: 'b', i: (Math.random() * 4) | 0, size: rnd(58, 112), vr: rnd(0.6, 2.2) }); wallFx.push(q); }
      if (Math.random() < dt * 4 && wallFx.length < WFX_CAP + 60) wallFx.push({ puff: true, a: 0.3, rx: 18 + rnd(0, 90), y: rnd(-170, -60), vx: rnd(-70, 0), vy: rnd(40, 90), r: rnd(24, 46), life: 1, max: 1 });
    }
  }
  for (let k = 0; k < obs.length; k++) {           // at the edge of a flooded shaft it pours over into the water, hardest when it gets there, then a trickle
    const z = obs[k]; if (z.t !== 'water' || toe < z.x - 60 || toe > z.x1) continue;
    if (z.pour === undefined) z.pour = G.t;
    const age = G.t - z.pour; if (age > 7) continue;   // it has settled: the water calms down
    if (!z.swell) { z.swell = 1; waveSwell(z, z.x + 90, 32, 80); }   // the front of the mass going in all at once: the water it pushes aside runs off along the shaft as one big swell (it slams into the rock further on and comes back smaller)
    const rate = 18 * Math.exp(-age / 2.2);
    if (Math.random() < dt * rate && wallFx.length < WFX_CAP + 70) wallFx.push(mkHoleRock(z, toe - rnd(0, 40), rnd(-4, 70), rnd(10, 40), wv * rnd(0.45, 1.05)));
    if (Math.random() < dt * rate * 0.2 && wallFx.length < WFX_CAP + 70) { const q = mkHoleRock(z, toe - rnd(10, 50), rnd(0, 60), 40, wv * rnd(0.5, 0.95)); Object.assign(q, { k: 'b', i: (Math.random() * 4) | 0, size: rnd(58, 112), vr: rnd(0.6, 2.2) }); wallFx.push(q); }
    if (Math.random() < dt * rate * 0.12 && wallFx.length < WFX_CAP + 60) wallFx.push({ puff: true, a: 0.3, rx: 18 + rnd(0, 90), y: rnd(-60, 20), vx: rnd(-40, 30), vy: rnd(40, 90), r: rnd(24, 46), life: 1, max: 1 });
  }
  for (let i = wallFx.length - 1; i >= 0; i--) {
    const r = wallFx[i];
    if (r.puff) { r.life -= dt; r.rx += r.vx * dt; r.y += r.vy * dt; if (r.life <= 0) wallFx.splice(i, 1); continue; }
    if (r.st >= 2) { if (!fillRock(r, dt)) wallFx.splice(i, 1); continue; }   // dropping into a hole (it stays where it fell, the collapse moves on)
    if (r.st === 0) {                              // falling from the roof
      r.vy -= 1800 * dt; r.y += r.vy * dt; r.rx += r.vx * dt; r.rot += r.vr * dt;
      const hl = r.rx > 18 ? noFloor(W.x + r.rx) : null; if (hl) { if (r.y < 0) { r.st = 2; r.o = hl; r.wx = W.x + r.rx; } continue; }   // nothing under it: on down into the hole
      const s = slopeH(r.rx) + r.size * 0.32;
      if (r.y <= s) {
        r.y = s; r.st = 1; r.v = rnd(70, 170) + Math.min(220, -r.vy * 0.15);
        if (r.big && wallFx.length < WFX_CAP + 30) for (let k = 0; k < 3; k++) wallFx.push({ puff: true, rx: r.rx + rnd(-20, 20), y: r.y, vx: rnd(-20, 60), vy: rnd(20, 60), r: rnd(30, 55), life: 1.1, max: 1.1 });
      }
    } else {                                       // tumbling down the slope; past the toe it is thrown out ahead, slows down and is overrun
      if (r.rx < 18) r.v = Math.min(r.v + (r.big ? 150 : 400) * dt, r.big ? 200 : 460); else r.v = Math.max(r.v - (r.big ? 1500 : 1000) * dt, -wv);   // (a heavy piece does not get far ahead of the toe)
      r.rx += r.v * dt; r.rot += r.v / (r.size * 0.45) * dt * (r.flip ? -1 : 1) * (r.spin || 1);
      const hl = r.rx > 12 ? noFloor(W.x + r.rx) : null; if (hl) { r.st = 2; r.o = hl; r.wx = W.x + r.rx; r.vx = Math.max(0, r.v + wv) * 0.9; r.vy = rnd(-20, 60); r.vr = clamp(r.vx / (r.size * 0.45) * 0.6, 1, 9) * (r.flip ? -1 : 1); continue; }   // rolled off the edge
      if (W.x + r.rx > pileLim - r.size * 0.35 && W.x + r.rx < pileLim + 24) { r.rx = pileLim - r.size * 0.35 - W.x; if (r.v > 0) r.v *= -0.3; }   // against a heap of timber
      r.y = slopeH(r.rx) + r.size * 0.32 + Math.abs(Math.sin(r.rx * (r.big ? 0.022 : 0.075) + r.size)) * r.size * (r.big ? (r.rx < 18 ? 0.07 : 0.02) : (r.rx < 18 ? 0.26 : 0.09)) + (r.rx > 18 ? rampLift(W.x + r.rx) : 0);   // small ones hop, big ones lurch
      if ((r.v < 0 && r.rx < 10) || r.rx > 230) wallFx.splice(i, 1);
    }
  }
}
function mkHoleRock(o, wx, y, size, vx) {          // a stone going over the edge of a hole
  const b = size > 30 && Math.random() < 0.4;
  return { st: 2, o, wx, rx: wx - W.x, y, vx, vy: rnd(-30, 50), size: b ? size * 1.5 : size, rot: rnd(0, 6.3), vr: b ? rnd(-2, 2) : rnd(-9, 9), k: b ? 'b' : 'c', i: (Math.random() * 9) | 0, flip: Math.random() < 0.5 };
}
function drawWallDust() {                         // dust bank and drifting haze along the sloping front (behind the lighting)
  const ex = sx(W.x) + wallLurch(G.t), t = G.t;
  if (ex < -360) return;
  for (let i = 0; i < 7; i++) {
    const h = i / 7 * 0.9, yy = slideY(h) - 18 + Math.sin(t * 1.5 + i) * 10, xx = wallFrontX(ex, h, 0) + 20 + Math.sin(t * 0.9 + i * 2) * 22, r = 70 + hash(i * 3.3) * 45 + (1 - h) * 30;
    ctx.globalAlpha = 0.7; ctx.drawImage(i % 2 ? SPR.dark : SPR.dust, xx - r, yy - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
}
// thick dust hanging in the caved-in tunnel above the slope: nothing behind it shows through (drawn over the darkness, dim, billowing)
function drawWallHaze() {
  const ex = sx(W.x) + wallLurch(G.t), t = G.t; if (ex < -460) return;
  for (let i = 0; i < 14; i++) {
    const rx = -430 + i * 34 + Math.sin(t * 0.5 + i * 2.3) * 20, lo = slopeH(rx), hi = Math.min(lo + 120, CEIL - 40);   // (low, along the slope)
    const y = lerp(lo + 26, hi, 0.2 + 0.65 * hash(i * 7.1)) + Math.sin(t * 0.8 + i * 1.3) * 16, r = 75 + hash(i * 3.9) * 60;
    ctx.globalAlpha = clamp((10 - rx) / 230, 0, 1) * 0.75; ctx.drawImage(SPR.haze, ex + rx - r, GY - y - r, r * 2, r * 2);
  }
  // dust thrown up where a big block from the roof lands on the slope
  for (let k = 0; k < wallFx.length; k++) {
    const q = wallFx[k]; if (!q.puff) continue;
    const a = q.life / q.max, rr = q.r * (1.7 - a * 0.7); ctx.globalAlpha = (q.a || 0.7) * a; ctx.drawImage(SPR.haze, ex + q.rx - rr, GY - q.y - rr, rr * 2, rr * 2);
  }
  // now and then the collapse breathes out a gust of dust that rolls along the floor ahead of it
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.45 + i / 3) % 1, rx = 10 + ph * 190, r = 40 + ph * 70;
    ctx.globalAlpha = 0.45 * Math.sin(Math.PI * ph); ctx.drawImage(SPR.haze, ex + rx - r, GY - 18 - ph * 30 - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
}
// the foot of the collapse, where the mass grinds along the floor: small stones skitter out of it along the ground and a bank of dust
// rolls over them (the stones are seen through the dust, not on top of it), so the bottom edge of the rock never shows as a line
// sliding over the floor. Only low down, and not too thick.
function drawWallFoot() {
  const ex = sx(W.x) + wallLurch(G.t), t = G.t, toe = ex + 18; if (toe < -120) return;
  const gaps = [];                                 // (over a hole there is no floor for the dust and grit to lie on)
  for (let i = 0; i < obs.length; i++) { const o = obs[i], e = o.t === 'trestle' || o.t === 'water' ? o.x1 : o.deck ? null : holeEnd(o); if (e !== null && sx(e) > -100 && sx(o.x) < VW + 100) gaps.push([sx(o.x), sx(e)]); }
  const onFloor = (x, m) => { let k = 1; for (const g of gaps) k = Math.min(k, clamp(Math.max(g[0] - x, x - g[1]) / m + 0.5, 0, 1)); return k; };
  // grit first: small stones skipping along the floor, thrown out of the bottom of the mass (the dust is drawn over them)
  const nG = IS_MOBILE ? 12 : 20;
  for (let i = 0; i < nG; i++) {
    const per = 0.9 + hash(i * 4.9) * 1.1, cyc = Math.floor(t / per + hash(i * 1.7)), u = (t / per + hash(i * 1.7)) % 1;
    const h1 = hash(i * 6.3 + cyc * 0.37), h2 = hash(i * 9.1 + cyc * 0.53);   // every throw lands somewhere else
    const x = toe - 90 + h1 * 90 + u * (90 + hash(i * 2.2) * 120);
    const hop = Math.abs(Math.sin(u * Math.PI * (1 + (i % 3)))) * (4 + h2 * 18) * (1 - u * 0.6), s = 1.3 + hash(i * 3.3) * 2.4;
    const a = Math.sin(Math.PI * u) * 0.75, lit = 48 + hash(i * 5.1) * 32;
    if (onFloor(x, 2) < 1) continue;
    ctx.globalAlpha = a; ctx.fillStyle = 'rgb(' + (lit + 12 | 0) + ',' + (lit | 0) + ',' + (lit - 10 | 0) + ')';
    ctx.fillRect(x - s / 2, GY + 1 - hop - s, s, s);
  }
  const slots = IS_MOBILE ? 12 : 20, x0 = Math.max(-80, toe - 600), step = (toe + 10 - x0) / slots;
  // a low layer right on the floor line (breathing, never a flat band): this is what hides the bottom edge of the rock
  for (let i = 0; i <= slots; i++) {
    const x = x0 + i * step + Math.sin(t * 1.3 + i * 1.9) * 10, r = 28 + hash(i * 6.7) * 12 + Math.sin(t * 2.1 + i) * 4;
    ctx.globalAlpha = 0.6 * clamp((toe + 20 - x) / 60, 0, 1) * onFloor(x, 44);
    ctx.drawImage(SPR.foot, x - r, GY + 2 - r * 0.5, r * 2, r);
  }
  // the bank: puffs born on the floor, drifting forward and a little up, swelling and fading (thin, it only softens the edge)
  for (let i = 0; i < slots; i++) {
    const per = 2.2 + hash(i * 3.1) * 1.6, u = (t / per + hash(i * 7.7)) % 1;
    const x = x0 + (i + hash(i * 1.3) * 0.8) * step + u * (70 + hash(i * 2.9) * 70);
    const y = GY + 4 - u * (10 + hash(i * 4.4) * 14) + Math.sin(t * 1.7 + i * 2.1) * 3;
    const r = 26 + u * 24 + hash(i * 5.3) * 12;
    ctx.globalAlpha = 0.42 * Math.pow(Math.sin(Math.PI * u), 0.6) * clamp((toe + 60 - x) / 90, 0, 1) * onFloor(x, 44);
    ctx.drawImage(SPR.foot, x - r, y - r * 0.7, r * 2, r * 1.4);   // flattened: it hugs the floor
  }
  // a little dust spilling out ahead of the toe
  for (let i = 0; i < 4; i++) {
    const per = 1.4 + hash(i * 8.1) * 0.9, u = (t / per + hash(i * 2.3)) % 1, x = toe - 20 + u * (90 + hash(i * 3.7) * 60);
    const r = 20 + u * 30, y = GY + 2 - u * 10;
    ctx.globalAlpha = 0.38 * Math.sin(Math.PI * u) * (1 - u * 0.5) * onFloor(x, 50);
    ctx.drawImage(SPR.foot, x - r, y - r * 0.6, r * 2, r * 1.2);
  }
  ctx.globalAlpha = 1;
}
function drawWallMass(mWorld) {
  const ex = sx(W.x) + wallLurch(G.t), t = G.t;
  if (ex < -380) return;
  if (!wallC) { wallC = document.createElement('canvas'); wallG = wallC.getContext('2d'); }
  if (wallC.width !== cv.width || wallC.height !== cv.height) { wallC.width = cv.width; wallC.height = cv.height; }
  const c = wallG, rw = Math.ceil(clamp((ex + Math.max(260, (VH - GY + 60) * FILL_K + 150)) * dpr * sc * camZ, 0, wallC.width));   // only the left strip the slide can reach
  if (rw <= 0) return;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, rw, wallC.height);
  c.setTransform(mWorld);
  const art = slidePile();
  if (art) drawSlideArt(c, art, ex, t);
  // same darkness as the rest of the scene, applied only to the rock (the lamp and the dust light still reach it)
  c.globalCompositeOperation = 'source-atop';
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (lightC) { const k = lightC.width / wallC.width; c.drawImage(lightC, 0, 0, rw * k, lightC.height, 0, 0, rw, wallC.height); }   // only the strip the collapse covers
  for (let i = 0; i < obs.length; i++) { const z = obs[i]; if (z.t !== 'water' || sx(z.x) > ex + 400 || sx(z.x1) < -100) continue;   // where it pours into the water it is wet
    c.setTransform(mWorld); wetFill(c, z, Math.max(-20, sx(z.x) - 40), Math.min(VW + 20, sx(z.x1))); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(wallC, 0, 0, rw, wallC.height, 0, 0, rw, wallC.height); ctx.restore();
}
// the body of the collapse: a still heap packed from the user's rocks in the slide's own shape (SLIDE_PROF: its front for every height),
// made once. (2026-11-29: it replaced the old painted slide, which did not match his rocks: "everything in one style".) The stones that
// move (churning, tumbling down the face, thrown out at the toe) are drawn over it
const PILE_K = IS_MOBILE ? 1.3 : 2;               // picture pixels per unit
function slidePile() {
  if (BAKED.slidePile) return BAKED.slidePile;
  if (!im('rocks')) return null;
  const W = SLIDE_W, H = SLIDE_H, c = document.createElement('canvas'); c.width = Math.ceil(W * PILE_K); c.height = Math.ceil(H * PILE_K);
  const g = c.getContext('2d'); g.setTransform(PILE_K, 0, 0, PILE_K, 0, 0);
  const front = (y) => { const f = clamp(1 - y / H, 0, 1) * 24, i = Math.min(23, Math.floor(f)); return lerp(SLIDE_PROF[i], SLIDE_PROF[i + 1], f - i) * W; };   // (y: 0 top .. H floor)
  const inside = (x, y, m) => y >= m && y <= H + 10 && x <= front(Math.min(H, y)) - m;
  // dark rock behind, well inside the outline (the stones make the outline: no smooth or straight edge shows anywhere)
  g.fillStyle = '#1c1713'; g.beginPath(); g.moveTo(-10, H + 4);
  for (let y = H + 4; y >= 30; y -= 10) g.lineTo(front(Math.min(H, y)) - 30, y);
  g.lineTo(-10, 30); g.closePath(); g.fill();
  let n = 0;
  const put = (kind, x, y, size) => { const h = hash(n * 3.17 + 0.5), h2 = hash(n * 7.31 + 0.2); rockSpr(g, kind, n * 5 + ((h * 9) | 0), x, y, size, h * 6.283, h2 > 0.5); n++; };
  // packed in layers: the big broken rock deep in it, smaller stones nearer the surface (a jittered grid with a fixed seed: the same heap every time)
  for (const [cell, kind, s0, s1, inset] of [[62, 'b', 84, 120, 34], [44, 'b', 56, 84, 22], [32, 'c', 30, 52, 12]]) {
    for (let y = H + cell * 0.2; y > 0; y -= cell * 0.78) for (let x = -cell * 0.4; x < W; x += cell) {
      const X = x + (hash(x * 0.37 + y * 0.11 + cell) - 0.5) * cell * 0.7, Y = y + (hash(x * 0.53 + y * 0.29 + cell * 2) - 0.5) * cell * 0.5;
      if (inside(X, Y, inset)) put(kind, X, Y, lerp(s0, s1, hash(X * 0.7 + Y * 0.3)));
    }
  }
  // its surface: stones along the face and the top, a little inside the line, so their own outlines make the edge
  const edge = []; for (let y = H; y >= 0; y -= 4) edge.push([front(y), y]); for (let x = front(0) - 4; x >= -20; x -= 4) edge.push([x, 0]);
  for (let s = 0, d = 0, i = 1; i < edge.length; i++) {
    d += Math.hypot(edge[i][0] - edge[i - 1][0], edge[i][1] - edge[i - 1][1]); if (d < s) continue;
    const big = hash(i * 1.93) < 0.3, size = big ? 50 + hash(i * 2.71) * 26 : 26 + hash(i * 2.71) * 24, [ex, ey] = edge[i];
    put(big ? 'b' : 'c', ex - size * 0.28, ey + size * 0.3, size); s = d + 18 + hash(i * 5.3) * 10;
  }
  return (BAKED.slidePile = c);
}
// the rubble that fills a hole: the user's stones, small ones and big pieces of rock, packed (the same stone always lies in the same place).
// They roll into place as the slope reaches them, so the stones themselves make its edge; the dark behind them stays well inside (the
// dark ragged shape that used to stand out in front of them over the lava is gone, the user)
function drawHoleFill(c, o, e, lur, xs) {
  const ox = holeA(o), toe = W.x + 18, dEnd = VH - GY + 34, CX = IS_MOBILE ? 36 : 29, CY = IS_MOBILE ? 31 : 25, sk = IS_MOBILE ? 1.28 : 1.06, wl = Math.max(ox, camX - 70), wr = Math.min(e, toe + dEnd * FILL_K); if (wr <= wl) return;
  const X = (wx) => sx(wx) + lur;
  c.fillStyle = '#17120e'; c.beginPath(); c.moveTo(X(wl) + 8, GY + 2);
  let any = false; const rt = [];
  for (let d = 2; d <= dEnd; d += 12) { const n = hash(Math.floor(d / 12) * 1.7 + o.x * 0.01), x = Math.min(toe + d * FILL_K - 42, e - 34) + (n - 0.5) * 14; if (x > wl + 8) any = true; rt.push([Math.max(X(wl) + 8, X(x)), GY + d]); }
  if (any) { for (const p of rt) c.lineTo(p[0], p[1]); for (let d = dEnd; d >= 2; d -= 12) c.lineTo(X(wl) + 8 + (ox >= wl ? (hash(d * 0.37 + o.x) - 0.5) * 8 : 0), GY + d); c.closePath(); c.fill(); }
  const i0 = Math.floor(wl / CX), i1 = Math.ceil(wr / CX);
  for (let pass = 0; pass < 2; pass++) for (let i = i1; i >= i0; i--) for (let j = -1; j * CY < dEnd + 20; j++) {
    const h = hash(i * 3.71 + j * 11.3), h2 = hash(i * 9.13 + j * 2.97), big = j >= 1 && h2 > 0.86; if (big !== (pass === 1)) continue;
    const size = (big ? 66 + h * 48 : 24 + h * 28) * sk, wx = i * CX + (j & 1) * CX * 0.5 + (h2 - 0.5) * 16, d = j * CY + 4 + (h - 0.5) * 12;
    if (wx < ox + (d > 8 ? 2 + size * 0.12 : 6) || wx > e + (d > 8 ? (h - 0.5) * 22 - size * 0.12 : -size * 0.4) || wx < camX - 70) continue;
    const f = toe + Math.max(0, d) * FILL_K - wx - (j < 0 ? 26 : big ? size * 0.3 : 0); if (f <= 0) continue;
    const u = clamp(f / 54, 0, 1), v = 1 - u * (2 - u);   // rolling into place from further up the slope
    rockSpr(c, big || h2 < 0.14 ? 'b' : 'c', (i * 3 + j * 7) & 255, X(wx) - v * 20, GY + d - v * 34, size * (0.6 + 0.4 * Math.min(1, u * 2)), h * 6.3 - v * 3, (i & 1) === 0);
  }
  // deeper and further back it is darker; its face glows where it looks down into the hole (on the stones only)
  c.save(); c.globalCompositeOperation = 'source-atop';
  const xa = X(wl) - 60, wd = X(wr) + 130 - xa, dg = c.createLinearGradient(0, GY + 4, 0, GY + 260);
  dg.addColorStop(0, 'rgba(10,8,6,0.12)'); dg.addColorStop(0.5, 'rgba(10,8,6,0.4)'); dg.addColorStop(1, 'rgba(10,8,6,0.72)');
  c.fillStyle = dg; c.fillRect(xa, GY + 4, wd, VH - GY + 30);
  if (toe < e) {
    const nx = 0.85, ny = -0.527, px = X(toe) + 60 * FILL_K, py = GY + 60, wg = c.createLinearGradient(px + nx * 18, py + ny * 18, px - nx * 120, py - ny * 120);
    wg.addColorStop(0, 'rgba(255,116,34,0.2)'); wg.addColorStop(1, 'rgba(255,116,34,0)'); c.fillStyle = wg; c.fillRect(xa, GY + 4, wd, VH - GY + 30);
  }
  const gb = c.createLinearGradient(xs + 10, 0, xs - 280, 0); gb.addColorStop(0, 'rgba(12,9,7,0)'); gb.addColorStop(1, 'rgba(12,9,7,0.75)');
  c.fillStyle = gb; c.fillRect(xa, GY + 4, wd, VH - GY + 30);
  c.restore();
}
function drawSlideArt(c, art, ex, t) {
  const x0 = slideX0(ex), top = slideY(1), rum = Math.sin(t * 31) * 1.1 + Math.sin(t * 13.7) * 0.9;   // the whole mass shudders
  const X = (rx) => ex + rx, Y = (h) => GY - h, ceilY = GY - CEIL;
  // (no dark fill above the slope and no caving roof hanging over it with stones in the air: the user, 2026-11-26)
  // 3. the main mass: the heap of the user's rocks, whole (cut into moving strips the rocks would tear); it shudders with the mass, and
  //    the stones drawn over it are what moves
  c.drawImage(art, x0, top + rum, SLIDE_W, SLIDE_H);
  // the heap is the deep, packed part of the mass: a little darker, so the loose stones moving over it read as the surface
  c.save(); c.globalCompositeOperation = 'source-atop';
  const dg = c.createLinearGradient(x0 + SLIDE_W * 0.3, 0, x0 + SLIDE_W, 0); dg.addColorStop(0, 'rgba(10,8,6,0.1)'); dg.addColorStop(1, 'rgba(10,8,6,0.38)');
  c.fillStyle = dg; c.fillRect(x0 + SLIDE_W * 0.3, top - 10, SLIDE_W * 0.75, SLIDE_H + 20); c.restore();
  // the body of the mass churns: stones roll over each other inside it, moving forward and turning as they go (like a real rockslide,
  // the material near the floor tumbles towards the toe). Each one travels a stretch, fading in and out so nothing pops
  const NB = IS_MOBILE ? 18 : 34;
  for (let i = 0; i < NB; i++) {
    const per = 3.2 + hash(i * 1.71) * 3.6, u = (t / per + hash(i * 4.3)) % 1, len = 140 + hash(i * 2.9) * 120;
    const rx0 = -650 + hash(i * 6.1) * 600, rx = rx0 + len * u; if (rx > 10) continue;
    const big = hash(i * 5.5) < 0.35, size = big ? 54 + hash(i * 8.3) * 40 : 18 + hash(i * 8.3) * 26, top2 = slopeH(rx) - size * 0.35; if (top2 < size * 0.3) continue;
    const y = Math.min(8 + hash(i * 3.7) * (SLIDE_H - 40), top2) + Math.abs(Math.sin(rx * 0.05 + i)) * 3;
    c.globalAlpha = clamp(Math.sin(Math.PI * u) * 3, 0, 1) * 0.92;
    rockSpr(c, big ? 'b' : 'c', i * 3 + 1, X(rx), Y(y), size, (rx - rx0) / (size * 0.45) + hash(i) * 6, (i & 1) === 0);
  }
  c.globalAlpha = 1;
  // the slow, still-looking part of the mass (the painted pile and the stones churning slowly inside it) a touch darker, most at the
  // back, so the rocks that really move (breaking off the roof, tumbling down the face, bouncing ahead of the toe: drawn after) stand out
  c.save(); c.globalCompositeOperation = 'source-atop';
  const sg = c.createLinearGradient(x0, 0, x0 + SLIDE_W, 0); sg.addColorStop(0, 'rgba(10,8,6,0.34)'); sg.addColorStop(0.45, 'rgba(10,8,6,0.27)'); sg.addColorStop(1, 'rgba(10,8,6,0.2)');
  c.fillStyle = sg; c.fillRect(x0 - 10, top - 10, SLIDE_W + 20, SLIDE_H + 20); c.restore();
  // the heap ends on the left; behind it the mass goes on as packed rubble: stones of every size, placed at random (nothing repeated,
  // nothing mirrored), its left edge buried under big blocks, fading into darkness
  const xs = x0 + 6;
  if (xs > -60) {
    const yTop = top + rum, yBot = GY + 8;
    c.fillStyle = '#1c1713'; c.beginPath(); c.moveTo(xs + 4, yBot);   // behind the stones (its ragged top moves with the mass: no straight edge)
    for (let k = 0, x = xs + 4; ; k++, x -= 26) { c.lineTo(x, yTop + 22 + hash(k * 3.3) * 30); if (x < -60) break; }
    c.lineTo(-90, yBot); c.closePath(); c.fill();
    for (let k = 0; ; k++) {
      const cx = xs + 18 - k * 44; if (cx < -110) break;
      for (let j = 0; j < 8; j++) {
        const h = hash(k * 7.31 + j * 3.77), h2 = hash(k * 2.17 + j * 9.13), h3 = hash(k * 5.9 + j * 1.3);
        const size = (k === 0 ? 70 : 40) + h * 55, y = yTop + 18 + j * ((yBot - yTop - 30) / 7) + (h2 - 0.5) * 34 + Math.sin(t * 0.8 + k + j) * 1.2;
        rockSpr(c, h3 < 0.55 ? 'b' : 'c', (k * 11 + j * 5) & 255, cx + (h2 - 0.5) * 30, y, size, h * 6.3, h2 > 0.5);
      }
    }
  }
  if (xs > -40) {
    // darker further back: on the stones only (source-atop), never as a box over the tunnel (the user saw a dark square there)
    const gd = c.createLinearGradient(xs + 10, 0, xs - 280, 0); gd.addColorStop(0, 'rgba(12,9,7,0.3)'); gd.addColorStop(1, 'rgba(12,9,7,0.8)');
    c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = gd; c.fillRect(-60, top + rum - 140, xs + 70, SLIDE_H + 240); c.restore();
  }
  // 3b. the holes it has come to: filled with its stones, up to the slope that goes down ahead of the toe (over the bottom of the heap)
  for (let k = 0; k < obs.length; k++) {
    const o = obs[k], e = o.deck ? null : holeEnd(o); if (e === null || o.x > W.x + 18 + (VH - GY + 40) * FILL_K || sx(e) < -80) continue;
    drawHoleFill(c, o, e, ex - sx(W.x), xs);
  }
  // 4. dust boiling up in the falling rubble above the slope
  for (let i = 0; i < 9; i++) {
    const rx = -360 + i * 44 + Math.sin(t * 0.7 + i * 1.9) * 22, h0 = slopeH(rx);
    const y = lerp(h0 + 20, Math.min(h0 + 110, CEIL - 40), hash(i * 3.1) * 0.8) + Math.sin(t * 1.1 + i) * 14, r = 55 + hash(i * 5.7) * 45;   // (low, along the slope)
    c.globalAlpha = 0.6 * clamp((20 - rx) / 170, 0, 1); c.drawImage(i % 3 ? SPR.dark : SPR.dust, X(rx) - r, Y(y) - r, r * 2, r * 2);
  }
  c.globalAlpha = 1;
  // 5. stones tumbling down the slope and thrown out ahead of the toe
  for (let k = 0; k < wallFx.length; k++) { const r = wallFx[k]; if (r.puff) continue; if (r.fade !== undefined) c.globalAlpha = r.fade; rockSpr(c, r.k, r.i, X(r.rx), Y(r.y), r.size, r.rot, r.flip); c.globalAlpha = 1; }
  c.globalAlpha = 1;
  // big pieces of broken rock (the user's 06-09) rolling slowly down the face of the mass, turning heavily as they go: they come over
  // its top and are swallowed at the toe (faded in and out right at the two ends, so nothing pops)
  for (let i = 0; i < 3; i++) {
    const s = (hash(i * 4.7 + 2) + t * (0.07 + hash(i * 1.9) * 0.05)) % 1, h = 0.82 * (1 - s), size = 74 + hash(i * 3.1) * 46;
    c.globalAlpha = clamp(Math.min(s, 1 - s) * 7, 0, 1);
    rockSpr(c, 'b', i, wallFrontX(ex, h, 0) - size * 0.3, slideY(h) - size * 0.28, size, s * 520 / (size * 0.45) + i * 2, i === 1);
  }
  c.globalAlpha = 1;
  // along the floor at the toe (turning as they roll: no sliding): two big pieces of rock shoved along slowly and heavily, and small
  // stones skittering out in front of it, hopping and spinning fast
  for (let i = 0; i < 7; i++) { const q = toeStone(i); if (q.f.on > 0) rockSpr(c, q.k, q.i, sx(q.wx), GY - q.y, q.size, q.rot, q.flip); }
}
function drawParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt; if (p.life <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
    p.vy += p.g * dt * -1; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.rot !== undefined) p.rot += p.vr * dt;
    if (p.spr) { p.vx *= 1 - dt * 0.6; }
    else if (!p.nb && !p.ice && p.y < 0 && p.g > 0 && noFloor(p.x)) p.nb = true;   // (ice shards bounce on the hall's ice)
    else if (!p.nb && p.y < 0 && p.g > 0) {
      p.y = 0; p.vy *= -0.35; p.vx *= 0.8; if (p.vr) p.vr *= 0.6;
      if (p.chunk && !p.hit) { p.hit = true; if (parts.length < PCAP) dust(p.x, 3, 1, { dark: true, vx: 40, vy: 30, r0: 14, r1: 26, a: 0.6 }); }
    }
    if (p.mol && p.vy < 0 && p.y < -LAVA_D) { p.life = 0; continue; }   // a molten drop falls back into the lava
    if (p.spark || p.gl || p.mol || p.fire || p.smk) continue;   // these give light: drawn over the darkness (the smoke of the burning: drawLavaBurn)
    const a = clamp(p.life / p.max, 0, 1);
    const x = sx(p.x), y = sy(p.y);
    if (p.spr) {
      const r = p.r + (1 - a) * p.grow; ctx.globalAlpha = Math.min(1, a * 1.6) * a * (p.a || 0.8) + a * 0.1; ctx.drawImage(p.spr, x - r, y - r, r * 2, r * 2);
    } else if (p.cs !== undefined) drawCryShard(p);   // a piece of a crystal
    else if (p.ct !== undefined) drawCartShard(p);   // a piece of a cart that burst apart
    else if (p.ice) {                          // a shard of the ice hall's floor (iciBurst): an angular chip with a lit edge
      const r = p.r; ctx.globalAlpha = clamp(a * 4, 0, 1); ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot);
      ctx.fillStyle = '#cfeeff'; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r); ctx.lineTo(r * 0.6, -r * 0.2); ctx.lineTo(r * 0.2, r * 1.1); ctx.lineTo(-r * 0.7, r * 0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r); ctx.lineTo(r * 0.6, -r * 0.2); ctx.lineTo(0, -r * 0.1); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    else if (p.sh !== undefined) {             // a piece of a heap of timber, cut from his picture
      if (!p.top) drawShard(p);
    } else if (p.rk) {                           // a painted piece: solid until the very end, then it fades
      ctx.globalAlpha = clamp(a * 5, 0, 1);
      if (p.rk === 'nug') { const L = im('loot'); if (L) sprPiece(ctx, L, LOOT[0], x, y, p.r * 3.4, p.rot); }
      else if (!rockSpr(ctx, p.rk === 'wood' ? 'w' : p.rk === 'rockB' ? 'b' : 'c', p.ri, x, y, p.r * 2.8, p.rot)) { ctx.fillStyle = '#5b4a3c'; ctx.fillRect(x - p.r, y - p.r, p.r * 2, p.r * 2); }
    } else {
      ctx.globalAlpha = a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.3); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
function glow(spr, x, y, r, a) { ctx.globalAlpha = a; ctx.drawImage(spr, x - r, y - r, r * 2, r * 2); }
// ---- lighting: a dark overlay with soft holes cut out where light falls (light map at half resolution, upscaled = naturally soft).
//      The cap lamp works like a real one: a cone with a hot centre and soft edges, light fading with distance, a pool where it
//      meets the floor, a faint shaft in the dusty air, warm incandescent colour and glare on the lens. It points where the head points. ----
let lightC = null, lightG = null;
const BEAM = { ang: 0.2, len: 820 };
let beamTex = null;                             // the beam, computed once per pixel: smooth (gaussian) fall-off across, fading with distance
function makeBeamTex() {
  const Wt = 400, Ht = 760, c = document.createElement('canvas'); c.width = Wt; c.height = Ht;
  const g = c.getContext('2d'), id = g.createImageData(Wt, Ht), d = id.data;
  for (let y = 0; y < Ht; y++) for (let x = 0; x < Wt; x++) {
    const dx = x + 0.5, dy = y + 0.5 - Ht / 2, u = Math.hypot(dx, dy) / Wt, th = Math.atan2(dy, dx);
    const across = 0.5 * Math.exp(-Math.pow(th / 0.12, 2)) + 0.35 * Math.exp(-Math.pow(th / 0.32, 2)) + 0.15 * Math.exp(-Math.pow(th / 0.65, 2));   // hot spot, spill, faint wide halo
    const along = 1 / (1 + 1.6 * u * u) * (1 - ease((u - 0.65) / 0.35));
    const core = Math.exp(-Math.pow(th / 0.1, 2)), o = (y * Wt + x) * 4;
    d[o] = 255; d[o + 1] = Math.round(188 + 54 * core); d[o + 2] = Math.round(105 + 105 * core);   // white-hot middle, warmer rim
    d[o + 3] = Math.round(clamp(across * along, 0, 1) * 255);
  }
  g.putImageData(id, 0, 0); return c;
}
function drawBeam(c, lx, ly, ang, len, squeeze, tex) {   // the texture with its apex on the lamp; squeeze < 1 makes a narrower beam; tex: another colour of it
  if (!beamTex) beamTex = makeBeamTex();
  const T = tex || beamTex, s = len / T.width;
  c.save(); c.translate(lx, ly); c.rotate(ang); c.scale(s, s * (squeeze || 1)); c.drawImage(T, 0, -T.height / 2); c.restore();
}
function beamSea() {                               // the beam's light under water: green-blue (the user, 2026-12-08)
  if (BAKED.beamSea) return BAKED.beamSea; if (!beamTex) beamTex = makeBeamTex();
  const c = document.createElement('canvas'); c.width = beamTex.width; c.height = beamTex.height; const g = c.getContext('2d');
  g.drawImage(beamTex, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#5fe0c8'; g.fillRect(0, 0, c.width, c.height);
  return (BAKED.beamSea = c);
}
const UW = { k: 0 };                               // how far under water the lamp is (0 .. 1, eased)
function coneShape(c, half, len) { c.beginPath(); c.moveTo(0, -3); c.lineTo(Math.cos(half) * len, -Math.sin(half) * len); c.arc(0, 0, len, -half, half); c.lineTo(0, 3); c.closePath(); }
function beamLight(px, py, lx, ly, len) {        // 0..1: how strongly the lamp lights a point in the air
  const dx = (px - lx) * (P.ice && P.fx < 0 ? -1 : 1), dy = py - ly, r = Math.hypot(dx, dy);   // (the ice hall: facing left)
  if (r < 20 || r > len) return 0;
  let d = Math.atan2(dy, dx) - BEAM.ang; d -= Math.PI * 2 * Math.round(d / (Math.PI * 2));
  const cone = clamp(1 - Math.abs(d) / 0.42, 0, 1);
  return cone * cone * Math.pow(1 - r / len, 0.8);
}
// the cap lamp's power: buried by the collapse it flickers and dies at once (nothing shines out of the rubble, not the beam, not
// the glare); falling into a chasm it fades as he drops into the dark; out of air he lies on the floor and it stays on
function lampPower() {
  if (st !== 'dying' && st !== 'over') return 1;
  const t = G.deadT;
  if (G.cause === 'wall') return t < 0.1 ? 1 : t < 0.38 ? (Math.random() < 0.55 - t ? 0.7 : 0) : 0;
  if (G.cause === 'fall') return clamp(1 - (t - 0.45) / 0.6, 0, 1);
  if (G.cause === 'lava') return G.lavaIn ? 0 : 1;
  if (G.cause === 'air' && G.choke && G.choke.buried >= 0) { const b = t - G.choke.buried; return b < 0.1 ? 1 : b < 0.38 ? (Math.random() < 0.55 - b ? 0.7 : 0) : 0; }   // buried: out
  return 1;
}
// a soft round hole of light, made once (black, its alpha from the stops [pos, alpha, ...]): the light pass drew a new gradient for each
// of them every frame, a dozen big ones over a trestle (the performance test, 2026-12-06); globalAlpha scales it as the stops did
const RAD_AMB = [0, 0.75, 0.5, 0.35, 1, 0], RAD_POOL = [0, 0.55, 0.5, 0.3, 1, 0], RAD_TR = [0, 0.9, 0.5, 0.45, 1, 0], RAD_LAVA = [0, 0.95, 0.45, 0.6, 1, 0], RAD_WALL = [0, 1, 0.55, 0.6, 1, 0];
function radSpr(S) {
  if (S.c) return S.c;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (let i = 0; i < S.length; i += 2) gr.addColorStop(S[i], 'rgba(0,0,0,' + S[i + 1] + ')');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return (S.c = c);
}
function drawDarkAndGlow() {
  const PW = lampPower() * (P.roll > 0 && st === 'play' ? 0.4 : 1) * (P.headIn && P.headIn.t < TR_HEADIN_T ? 0 : 1);   // rolling over, the lamp sweeps the floor: keep it dim; head first in the cart, it is buried in the coal: out (the user)
  const lowK = P.air < 35 ? (1 - P.air / 35) : 0;
  const lx = LAMP.x || sx(P.x), ly = LAMP.y || sy(P.y + 56);
  const K = (1 - 0.38 * lowK) * lampFlick * clamp(VW / 800, 0.8, 1.25) * (PW > 0 ? 1 : 0);
  // aim: where the head looks (it nods with every step); alive it never drops below ~15 degrees, so you always see ahead
  const head = LAMP.ang == null ? 0.2 : LAMP.ang;
  const target = (st === 'dying' ? clamp(head + 0.05, -0.2, 1.4) : P.ledge ? clamp(head, -0.7, 0.3) : clamp(head + 0.01, -0.12, 0.26)) - (P.tilt || 0) + (P.fling && P.fling.ang ? P.fling.ang : 0);   // hanging from an edge he looks up at it; round the big loop the beam turns with him
  let dA = target - BEAM.ang; dA -= Math.PI * 2 * Math.round(dA / (Math.PI * 2)); BEAM.ang += dA * 0.3;
  const a = BEAM.ang, len = BEAM.len * K, fxL = P.ice ? P.fx : 1, aw = Math.atan2(Math.sin(a), Math.cos(a) * fxL);   // aw: on screen (the ice hall: running left the beam points left)
  const LW = Math.ceil(VW / 2), LH = Math.ceil(VH / 2);
  if (!lightC) { lightC = document.createElement('canvas'); lightG = lightC.getContext('2d'); }
  if (lightC.width !== LW || lightC.height !== LH) { lightC.width = LW; lightC.height = LH; }
  const g = lightG;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, LW, LH);
  g.fillStyle = 'rgba(2,1,3,' + (0.8 - (im('canyon_bg') ? 0.56 : 0.44) * zoomK()) + ')';   // (over the painted canyon a little less: the picture has its own dark) g.fillRect(0, 0, LW, LH);
  g.globalCompositeOperation = 'destination-out';
  g.setTransform(0.5, 0, 0, 0.5, 0, 0);
  let pool = null;
  if (PW > 0) {
  g.globalAlpha = PW;
  // light bounced back from the lit floor ahead: just enough to keep the miner himself readable
  { const r = 150 * K; g.drawImage(radSpr(RAD_AMB), lx - r, ly + 30 - r, r * 2, r * 2); }   // (round light about him: its old fill box held the whole circle)
  // the beam: the light cuts the darkness (twice over in the hot core)
  g.globalAlpha = PW; drawBeam(g, lx, ly, aw, len, 1);
  g.globalAlpha = 0.6 * PW; drawBeam(g, lx, ly, aw, len * 0.8, 0.5);
  g.globalAlpha = PW;
  // where the beam meets the floor the light spreads into a brighter pool
  if (a > 0.04) {
    const d = (GY - ly) / Math.tan(a), dist = Math.hypot(d, GY - ly);
    if (d > 0 && dist < len * 0.95) {
      const f = 1 - dist / len, rx = 90 + dist * 0.45, ry = 22 + dist * 0.04;
      pool = { x: lx + d * fxL, rx, ry, f };
      g.save(); g.translate(pool.x, GY + 12); g.scale(1, ry / rx);
      g.globalAlpha = PW * f; g.drawImage(radSpr(RAD_POOL), -rx, -rx, rx * 2, rx * 2); g.restore(); g.globalAlpha = PW;
    }
  }
  }
  g.globalAlpha = 1;
  // a trestle's canyon: the lava far below lights everything from underneath
  for (let i = 0; i < obs.length; i++) {
    const z = obs[i]; if (z.t !== 'trestle') continue;
    const a = sx(z.x), b = sx(z.x1); if (b < -200 || a > VW + 200) continue;
    for (let x = Math.max(a, -200) + 60; x <= Math.min(b, VW + 200); x += 160) {
      const yy = sy(TR_FLOOR) + 20, rr = 520; g.drawImage(radSpr(RAD_TR), x - rr, yy - rr, rr * 2, rr * 2);
    }
  }
  // lava chasms light themselves and everything above them
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i]; if (!o.lava) continue;
    const a = sx(Math.max(o.x, W.x + 18)), b = sx(o.x + o.w); if (b < -40 || a > VW + 40 || b - a < 2) continue;
    const top = GY + LAVA_D;
    for (let x = a + 40; x <= b - 20; x += 90) {    // soft pools of light along it, no straight edges
      const rr = 230; g.drawImage(radSpr(RAD_LAVA), x - rr, top + 10 - rr, rr * 2, rr * 2);
    }
  }
  // the sunken mine: its crystals and the lanterns still glimmering light the water round them (they show the way in the deep)
  for (let i = 0; i < obs.length; i++) {
    const z = obs[i]; if (z.t !== 'water' || !z.roof || sx(z.x1) < -300 || sx(z.x) > VW + 300) continue;
    for (const c of z.crys) { const x = sx(c.x); if (x < -260 || x > VW + 260) continue; const r = 120 + c.h * 0.9; g.globalAlpha = 0.55 + 0.15 * Math.sin(G.t * 1.7 + c.ph); g.drawImage(radSpr(RAD_AMB), x - r, sy(c.y) + (c.up ? 1 : -1) * c.h * 0.4 - r, r * 2, r * 2); }
    for (const l of z.lamps) { const x = sx(l.x); if (x < -200 || x > VW + 200) continue; const r = 130; g.globalAlpha = clamp(lampFlickOf(l), 0, 1) * 0.7; g.drawImage(radSpr(RAD_AMB), x - r, sy(z.ry) + 30 - r, r * 2, r * 2); }
    g.globalAlpha = 1;
  }
  // the collapse stays readable: its dust and rubble catch light (neutral, no fiery colour), clearer as it closes in
  const exw = sx(W.x);
  if (exw > -320 && exw < VW + 200) {             // two soft pools along the face: the toe and the middle of the slope
    const near = clamp(1 - (P.x - W.x) / 1000, 0.35, 1);
    for (const [h, rad, k] of [[0.18, 250, 0.66], [0.58, 230, 0.48]]) {
      g.save(); g.translate(wallFrontX(exw, h, 0) - 40, slideY(h)); g.scale(1, 1.25);
      g.globalAlpha = k * near; g.drawImage(radSpr(RAD_WALL), -rad, -rad, rad * 2, rad * 2); g.restore(); g.globalAlpha = 1;
    }
  }
  ctx.setTransform(dpr * sc * camZ, 0, 0, dpr * sc * camZ, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.imageSmoothingEnabled = true; ctx.drawImage(lightC, 0, 0, VW, VH);
  ctx.globalCompositeOperation = 'lighter';
  if (PW > 0) {
  // colour of the light where it falls: warm white in the middle, warmer towards the rim (an old incandescent cap lamp)
  UW.k += ((P.swim && !P.swim.atSurf && st === 'play' ? 1 : 0) - UW.k) * 0.2;   // under water the light turns green-blue
  ctx.globalAlpha = 0.24 * PW * (1 - 0.8 * UW.k); drawBeam(ctx, lx, ly, aw, len * 0.95, 1);
  if (UW.k > 0.01) { ctx.globalAlpha = 0.3 * PW * UW.k; drawBeam(ctx, lx, ly, aw, len * 0.95, 1, beamSea()); ctx.globalAlpha = 0.12 * PW * UW.k; drawBeam(ctx, lx, ly, aw, len * 0.75, 0.5, beamSea()); }
  // the shaft through the dusty air: a faint narrow core and a few slowly drifting streaks of lit dust
  ctx.globalAlpha = 0.1 * PW; drawBeam(ctx, lx, ly, aw, len * 0.8, 0.5);
  for (let i = 0; i < 4; i++) {
    const off = (hash(i * 3.1) - 0.5) * 0.36 + Math.sin(G.t * 0.35 + i * 1.7) * 0.025;
    ctx.globalAlpha = (0.035 + 0.025 * Math.sin(G.t * 0.6 + i * 2.3)) * PW; drawBeam(ctx, lx, ly, aw + off * (fxL < 0 ? -1 : 1), len * 0.7, 0.07 + hash(i * 5.3) * 0.06);
  }
  ctx.globalAlpha = 1;
  if (pool) {                                    // warm light on the floor where the beam lands
    ctx.save(); ctx.translate(pool.x, GY + 10); ctx.scale(1, pool.ry / pool.rx);
    const pg = ctx.createRadialGradient(0, 0, 0, 0, 0, pool.rx);
    pg.addColorStop(0, 'rgba(255,205,140,' + (0.2 * pool.f * PW) + ')'); pg.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = pg; ctx.fillRect(-pool.rx, -pool.rx, pool.rx * 2, pool.rx * 2); ctx.restore();
  }
  // glare on the lens: soft halo, a hot white centre and a thin horizontal streak
  glow(SPR.gold, lx, ly, 34, 0.5 * lampFlick * PW);
  ctx.globalAlpha = lampFlick * PW;
  let lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, 8);
  lg.addColorStop(0, 'rgba(255,255,245,0.95)'); lg.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = lg; ctx.fillRect(lx - 8, ly - 8, 16, 16);
  ctx.save(); ctx.translate(lx, ly); ctx.scale(1, 0.05);
  lg = ctx.createRadialGradient(0, 0, 0, 0, 0, 80); lg.addColorStop(0, 'rgba(255,236,200,0.45)'); lg.addColorStop(1, 'rgba(255,220,170,0)');
  ctx.fillStyle = lg; ctx.fillRect(-80, -80, 160, 160); ctx.restore();
  ctx.globalAlpha = 1;
  // dust floating in the tunnel: part of the world, it only shows up where the beam happens to cross it
  const cellW = 110, c0 = Math.floor(camX / cellW) - 1, c1 = Math.floor((camX + VW) / cellW) + 1;
  for (let i = c0; i <= c1; i++) {
    for (let k = 0; k < 4; k++) {
      const h1 = hash(i * 13 + k * 7.1), h2 = hash(i * 5.3 + k * 2.9 + 10);
      const wx = i * cellW + h1 * cellW + Math.sin(G.t * 0.17 * (0.5 + h2) + k * 2) * 16;
      const wy = 22 + h2 * (CEIL - 70) + Math.sin(G.t * 0.23 * (0.6 + h1) + i) * 9 - G.t * 0.6 % 6;
      const px = sx(wx), py = GY - wy, lit = beamLight(px, py, lx, ly, len);
      if (lit <= 0.02) continue;
      ctx.globalAlpha = (lit * (0.45 + 0.35 * Math.sin(G.t * 2.1 + i * 3 + k)) + lit * 0.3) * PW;
      ctx.fillStyle = '#fff0d0'; const r = 0.9 + h1 * 1.6; ctx.fillRect(px - r / 2, py - r / 2, r, r);
    }
  }
  }
  ctx.globalAlpha = 1;
  // in the water: dust and specks drifting, faint everywhere, bright where the beam crosses them; the sunken mine's crystals and lanterns
  for (let i = 0; i < obs.length; i++) {
    const z = obs[i]; if (z.t !== 'water' || sx(z.x1) < 0 || sx(z.x) > VW) continue;
    const cw = 80, c0 = Math.max(Math.floor(z.x / cw), Math.floor(camX / cw)), c1 = Math.min(Math.floor(z.x1 / cw), Math.floor((camX + VW) / cw)), low = z.deep ? z.deep.y : z.wb;
    const r0 = Math.max(0, Math.floor((z.ws - sy.inv(0)) / cw)), r1 = Math.min(Math.floor((z.ws - low) / cw), Math.floor((z.ws - sy.inv(VH)) / cw) + 1);
    ctx.fillStyle = '#c4f2e6';
    for (let ci = c0; ci <= c1; ci++) for (let ri = r0; ri <= r1; ri++) for (let k = 0; k < 2; k++) {
      const h1 = hash(ci * 7.3 + ri * 13.1 + k * 3.7), h2 = hash(ci * 2.9 + ri * 5.7 + k * 9.1 + 4);
      const wx = ci * cw + h1 * cw + Math.sin(G.t * 0.3 * (0.5 + h2) + k * 2 + ri) * 14, wy = z.ws - ri * cw - h2 * cw + Math.sin(G.t * 0.21 * (0.6 + h1) + ci) * 10 + (G.t * 4 * (0.3 + h1)) % 12;
      if (wy > z.ws - 6 || wy < bedAt(z, wx) + 4) continue;
      const px = sx(wx), py = sy(wy); if (px < -4 || px > VW + 4 || py < -4 || py > VH + 4) continue;
      const lit = PW > 0 ? beamLight(px, py, lx, ly, len) : 0, a = 0.07 + lit * (0.55 + 0.3 * Math.sin(G.t * 2 + ci + k));
      if (wy > roofUnder(z, wx)) continue; const sh = shelfAt(z, wx); if (sh && wy < sh[0] && wy > sh[1]) continue;
      ctx.globalAlpha = a; const r = 0.8 + h1 * 1.8; ctx.fillRect(px - r / 2, py - r / 2, r, r);
    }
    if (z.roof) {
      for (const c of z.crys) { const x = sx(c.x); if (x < -200 || x > VW + 200) continue; glow(SPR.cyan, x, sy(c.y) + (c.up ? 1 : -1) * c.h * 0.45, c.h * 1.1, 0.32 + 0.12 * Math.sin(G.t * 1.7 + c.ph)); }
      for (const l of z.lamps) { const x = sx(l.x); if (x < -200 || x > VW + 200) continue; glow(SPR.gold, x, sy(z.ry) + 34, 90, clamp(lampFlickOf(l), 0, 1) * 0.55); }
    }
    ctx.globalAlpha = 1;
  }
  // lanterns
  for (let i = 0; i < lanterns.length; i++) {
    const l = lanterns[i], x = sx(l.x); if (x < -300 || x > VW + 300) continue;
    if (l.torn && (l.torn.t > 0.25 || Math.random() < 0.5)) continue;   // torn off by the collapse: it flickers once and goes dark
    const y = GY - LAN_Y, a = l.done ? 0.35 + Math.max(0, l.glow) * 0.5 : 0.7, sw = l.torn ? 0 : lanternSwing(l), lx = x - Math.sin(sw) * (y - (GY - CEIL + 6));   // (it swings: the light goes with it)
    glow(l.done ? SPR.green : SPR.gold, lx, y, 200, a);
    if (!l.done && !l.torn) { const B = lanternBeam(), bt = y + 12, bw = 96; ctx.globalAlpha = 0.3 + 0.12 * Math.sin(G.t * 6); ctx.drawImage(B, lx - bw / 2, bt, bw, GY + 6 - bt); }
  }
  // lava in the holes
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i], e = holeEnd(o); if (e === null || e < W.x + 30) continue; const a0 = Math.max(o.x, W.x + 18), w = e - a0, x = sx(a0 + w / 2); if (x < -300 || x > VW + 300) continue;   // only the part not yet filled by the collapse glows
    if (o.hall) glow(SPR.cyan, x, GY + 60, 110 + w * 0.5, 0.22); else glow(SPR.fire, x, GY + 24, 130 + w * 0.55, 0.55);
  }
  canyonGlows();                                   // the painted canyon's lanterns and lavafall shine over the darkness
  // the trestle: the chasm glows faintly far below; the switch lever's knob shows from afar (red until the pickaxe throws it, then green)
  for (let i = 0; i < obs.length; i++) {
    const z = obs[i]; if (z.t !== 'trestle') continue;
    for (let x = Math.floor(Math.max(camX - 300, z.x) / 360) * 360 + 180; x < Math.min(camX + VW + 300, z.x1); x += 360) glow(SPR.fire, sx(x), sy(TR_FLOOR) + 30, 520, 0.16);
    const f = z.up.fork;
    if (f && sx(f.lx) > -60 && sx(f.lx) < VW + 60) { const k = f.flip ? clamp((G.t - f.flipT) / 0.18, 0, 1) : 0, arm = lerp(-0.85, 0.85, ease(k)), ly = GY - trRaw(z, f.lx) - 48; glow(f.flip ? SPR.green : SPR.fire, sx(f.lx) + Math.sin(arm) * 32, ly - Math.cos(arm) * 32, 46, f.flip ? 0.5 : 0.55 + 0.25 * Math.sin(G.t * 8)); }
  }
  // the lava glows up at the edge where a floor is breaking
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i]; if (o.t !== 'crumble' || o.s === 2 || o.x - P.x > 900) continue;
    const x0 = o.s === 1 ? o.slab : o.x, x1 = o.x + o.w; if (sx(x0) > VW + 60 || sx(x1) < -60) continue;
    if (o.s === 1) { ctx.globalAlpha = 0.4; ctx.drawImage(SPR.fire, sx(x0) - 190, GY + 20, 330, 330); }   // the breaking edge
  }
  ctx.globalAlpha = 1;
  // the lava's own glow: warm light thrown up the walls and onto whatever flies over it
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i]; if (!o.lava) continue;
    const a = sx(Math.max(o.x, W.x + 18)), b = sx(o.x + o.w); if (b < -40 || a > VW + 40 || b - a < 2) continue;
    const top = GY + LAVA_D, fl = 0.85 + 0.15 * Math.sin(G.t * 3.1) * Math.sin(G.t * 1.7);
    ctx.globalCompositeOperation = 'lighter';
    for (let x = a + 40; x <= b - 20; x += 110) { ctx.globalAlpha = 0.5 * fl; ctx.drawImage(SPR.fire, x - 210, top - 230, 420, 420); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  // gold veins glint in the dark
  for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (!o.ore || o.gone) continue; const x = sx(o.x); if (x < -80 || x > VW + 80) continue; drawOreVeins(o, true); }
  // sparks where the rocks grind on the rails and smash into each other (bright, so they cut through the dark)
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]; if (!p.spark && !p.gl && !p.mol) continue;
    const a = clamp(p.life / p.max, 0, 1), x = sx(p.x), y = sy(p.y);
    if (p.mol) {                                   // a molten drop: white-hot, cooling to orange and dark red as it flies, stretched along its path
      const age = G.t - p.born, c = clamp(age / 1.4, 0, 1), col = c < 0.4 ? '#ffe9a0' : c < 0.75 ? '#ff9a2e' : '#c2380c';
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * (1 - c * 0.6); ctx.drawImage(SPR.fire, x - p.r * 4, y - p.r * 4, p.r * 8, p.r * 8); ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = p.r * 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - p.vx * 0.012, y + p.vy * 0.012); ctx.stroke(); ctx.lineCap = 'butt';
      continue;
    }
    if (p.spark) { ctx.globalAlpha = a; ctx.strokeStyle = p.c || '#ffe6a8'; ctx.lineWidth = p.r; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - p.vx * 0.018, y + p.vy * 0.018); ctx.stroke(); continue; }
    // a glint: a small soft glow with a thin four-pointed twinkle
    const s = (2.5 + p.r) * (0.6 + 0.4 * Math.sin(p.life * 30 + i)) * a;
    glow(p.gl === '#9af4ff' ? SPR.cyan : SPR.gold, x, y, s * 2.6, a * 0.7);
    ctx.globalAlpha = a; ctx.strokeStyle = p.gl; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - s * 1.6, y); ctx.lineTo(x + s * 1.6, y); ctx.moveTo(x, y - s * 1.6); ctx.lineTo(x, y + s * 1.6); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // cool dust haze on the collapse front, so the boulders read as grey stone even far from the lamp
  const ex = sx(W.x);
  if (ex > -300) {
    // (filled over its whole circle: a smaller box cut the glow off in a faint straight line across the rock under the floor, the user)
    const hx = ex - 20, hy = GY - CEIL * 0.36, hz = ctx.createRadialGradient(hx, hy, 0, hx, hy, 300);
    hz.addColorStop(0, 'rgba(150,160,172,0.1)'); hz.addColorStop(1, 'rgba(150,160,172,0)');
    ctx.fillStyle = hz; ctx.fillRect(hx - 302, hy - 302, 604, 604);
  }
  // record sign
  if (G.rec >= 150 && G.rec * PPM > W.x + 30) { const x = sx(G.rec * PPM); if (x > -200 && x < VW + 200) glow(SPR.fire, x, GY - 120, 110, 0.5); }
  ctx.globalAlpha = 1;
  // gold, gems and oxygen tanks stay visible far outside the light
  for (let i = 0; i < items.length; i++) {
    const it = items[i]; if (it.got || it.x < W.x + 20) continue; const x = sx(it.x); if (x < -40 || x > VW + 40) continue;
    const y = sy(it.y);
    glow(it.k === 't' ? SPR.green : it.k === 'g' ? SPR.cyan : SPR.gold, x, y, it.k === 't' ? 46 : it.k === 'c' ? 22 : 30, it.k === 't' ? 0.55 + 0.2 * Math.sin(G.t * 5) : it.k === 'c' ? 0.3 : 0.45);
    if (it.noAt !== undefined && G.t - it.noAt < 0.5) {   // full bag: a short red blink, twice, round the nugget he ran over (the user, 2026-12-09)
      const e = (G.t - it.noAt) / 0.5, a = Math.abs(Math.sin(e * Math.PI * 2)) * (1 - e * 0.5);   // (two blinks)
      if (a > 0) glow(SPR.red, x, y, it.k === 'c' ? 26 : 34, 0.95 * a);
    }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < items.length; i++) { const it = items[i]; if (it.got) continue; const x = sx(it.x); if (x < -40 || x > VW + 40) continue; const wz = inWater(it); if (wz) ctx.filter = uwFilter(); drawItemShape(it); if (wz) ctx.filter = 'none'; }
  // stalactites stay readable in the dark (a dim copy over the darkness; their roots stay hidden in the ceiling rock)
  ctx.save(); ctx.beginPath(); ctx.rect(0, GY - CEIL + 20, VW, CEIL + 40); ctx.clip(); ctx.globalAlpha = 0.5;
  for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.gone || o.t !== 'stal') continue; const x = sx(o.x); if (x < -80 || x > VW + 80) continue; drawStal(o); }
  ctx.restore(); ctx.globalAlpha = 1;
  drawBoulder(0.32);                              // the boulder behind you is out of the lamp's reach: a dim copy keeps it readable
  // a stalactite about to fall gives itself away: grit pours from its crack all the way down and piles up where it will land
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i]; if (o.gone || o.t !== 'stal' || o.s !== 0) continue; const x = sx(o.x) + o.w / 2; if (x < -40 || x > VW + 40 || o.x - P.x > 900) continue;
    const top = GY - o.tip + 4, len = GY - top;
    ctx.fillStyle = '#d8c8b4';
    for (let k = 0; k < 14; k++) { const u = (k / 14 + G.t * 1.6 + o.seed) % 1, gy = top + u * u * len; ctx.globalAlpha = 0.55 * (1 - u * 0.5); ctx.fillRect(x - 0.8 + Math.sin(k * 7 + o.seed * 9) * (1 + u * 3), gy, 1.6, 2.4 + u * 3); }
    ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(x, GY + 1, 12, 3, 0, 0, 6.3); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // cable entry hint: bouncing arrow until the player has used a cable once this run
  if (!demo && G.stats.zips < 1) for (let i = 0; i < zips.length; i++) {
    const z = zips[i]; const x = sx(z.x1); if (x < 40 || x > VW - 40 || z.x1 - P.x > 700 || P.x > z.x1) continue;
    const yy = GY - z.y1 - 36 + Math.sin(G.t * 7) * 5; ctx.fillStyle = 'rgba(255,230,140,0.9)'; ctx.beginPath(); ctx.moveTo(x, yy - 14); ctx.lineTo(x + 11, yy); ctx.lineTo(x - 11, yy); ctx.closePath(); ctx.fill(); ctx.fillRect(x - 4, yy, 8, 12);
  }
  drawSpeedStreaks();
  // the big jump: an arrow on the lip until the first big jump of the run
  if (!demo && G.stats.leaps < 1) for (let i = 0; i < obs.length; i++) {
    const o = obs[i]; if (o.t !== 'ramp') continue; const x = sx(o.x + o.w - 12); if (x < 40 || x > VW - 40 || P.x > o.x + o.w) continue;
    const yy = GY - o.h - 60 + Math.sin(G.t * 7) * 5; ctx.fillStyle = 'rgba(255,230,140,0.9)'; ctx.beginPath(); ctx.moveTo(x, yy - 14); ctx.lineTo(x + 11, yy); ctx.lineTo(x - 11, yy); ctx.closePath(); ctx.fill(); ctx.fillRect(x - 4, yy, 8, 12);
  }
  // ... and coming down, a ring on the floor where he will land: it closes as the floor comes up; tap when it meets the inner ring
  if (false && !demo && P.leap && P.leap.phase === 'down') {   // (off: the roll comes by itself now, the user 2026-12-10)
    const L = P.leap, tl = leapLandIn(), lx2 = sx(P.x + speedNow() * tl), R = Math.min(130, 16 + 230 * tl), R0 = 16 + 230 * 0.22;
    if (tl > 0.75 && !L.tried) { /* too early to show */ } else {
    ctx.save(); ctx.translate(lx2, GY + 4); ctx.scale(1, 0.3);
    ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,225,150,0.55)'; ctx.beginPath(); ctx.arc(0, 0, R0, 0, 6.3); ctx.stroke(); ctx.setLineDash([]);
    const col = L.tried ? (L.ok ? 'rgba(255,255,240,0.95)' : 'rgba(255,110,80,0.6)') : 'rgba(255,205,90,' + (0.45 + 0.5 * clamp(1 - (R - R0) / 120, 0, 1)) + ')';
    ctx.lineWidth = L.tried && L.ok ? 6 : 4; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, 0, Math.max(6, R), 0, 6.3); ctx.stroke();
    ctx.restore();
    }
  }
  // coming down onto a crystal in the crystal hall: the same ring, on its top (tap when it meets the inner one and it throws him on)
  if (!demo && !P.grounded && !P.ride && !P.fling && !P.ledge && (P.cry || P.vy <= 0)) {
    const ca = P.cry ? { o: P.cry.o, t: 0 } : cryAhead();
    if (ca && ca.t < 0.7) {
      const o = ca.o, tap = P.cryTap && P.cryTap.o === o ? P.cryTap : null, R = Math.min(130, 16 + 230 * ca.t), R0 = 16 + 230 * CRY_WIN;
      ctx.save(); ctx.translate(sx(o.cx), sy(o.top) + 2); ctx.scale(1, 0.3);
      ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(210,250,255,0.55)'; ctx.beginPath(); ctx.arc(0, 0, R0, 0, 6.3); ctx.stroke(); ctx.setLineDash([]);
      const col = tap ? (tap.ok ? 'rgba(240,255,255,0.95)' : 'rgba(255,110,80,0.6)') : 'rgba(150,240,255,' + (0.45 + 0.5 * clamp(1 - (R - R0) / 120, 0, 1)) + ')';
      ctx.lineWidth = tap && tap.ok ? 6 : 4; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, 0, Math.max(6, R), 0, 6.3); ctx.stroke();
      ctx.restore();
    }
  }
  // the same kind of arrow over an empty cart, pointing into it, until the player has ridden one this run
  if (!demo && G.stats.rides < 1) for (let i = 0; i < obs.length; i++) {
    const o = obs[i]; if (!o.ride || o.grp.go || o.gone) continue; const x = sx(o.x + o.w / 2); if (x < 40 || x > VW - 40 || o.x - P.x > 700 || P.x > o.x) continue;
    const yy = GY - o.h - 46 + Math.sin(G.t * 7) * 5; ctx.fillStyle = 'rgba(255,230,140,0.9)'; ctx.beginPath(); ctx.moveTo(x, yy + 14); ctx.lineTo(x + 11, yy); ctx.lineTo(x - 11, yy); ctx.closePath(); ctx.fill(); ctx.fillRect(x - 4, yy - 12, 8, 12);
  }
}
function render(dt) {                              // pulled back (camZ < 1) more of the world fits: the view grows in world units and the floor line moves up
  const vw = VW, vh = VH, gy = GY;
  if (Math.abs(camZ - 1) > 0.001 || Math.abs((camGyR || gy / vh) - gy / vh) > 0.002) { VW = vw / camZ; VH = vh / camZ; GY = VH * (camGyR || gy / vh); }   // (also closer in than 1: the ice hall on narrow screens)
  try { renderScene(dt); } finally { VW = vw; VH = vh; GY = gy; }
}
function renderScene(dt) {
  ctx.setTransform(dpr * sc * camZ, 0, 0, dpr * sc * camZ, 0, 0);
  ctx.save();
  if (shake > 0.2) {                                // one shake for everything, in whole screen pixels: a part-pixel shift is rounded one way for his big
    const q = dpr * sc * camZ;                     // pictures and another for the small ones, so the icicles seemed to shake apart from the hall (the user, 2026-12-06)
    ctx.translate(Math.round((Math.random() - 0.5) * shake * q) / q, Math.round((Math.random() - 0.5) * shake * q) / q);
  }
  drawBack(); drawCanyon(); drawHall(); drawIce(false);
  for (let i = 0; i < lanterns.length; i++) drawLantern(lanterns[i]);
  drawGround();
  drawIceStub();                                   // the ice hall's way out
  for (let i = 0; i < obs.length; i++) { if (obs[i].t === 'trestle') { drawTrestle(obs[i]); canyonLavaFront(obs[i]); } }
  drawSigns();
  drawDebris();
  for (let i = 0; i < zips.length; i++) drawZip(zips[i]);
  drawGatesBack();
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i], x = sx(o.x);
    const cs = o.t === 'cart' && !o.coaster && !o.gone ? overhangSag(o.x + o.w / 2) : 0;   // a cart out on a broken track's sagging end goes down with it
    if (o === P.ride && !o.gone) { ctx.save(); ctx.translate(0, cs); drawCart(o, 'back'); ctx.restore(); continue; }   // the back half of the cart he rides in goes behind him
    if (o.gone || (o.t !== 'ramp' && (x > VW + 100 || x + (o.w || 40) < -100))) continue;   // (a ramp picture reaches well past its ends: it culls itself)
    if (cs) { ctx.save(); ctx.translate(0, cs); }
    if (o.t === 'ramp') drawRamp(o); else if (o.t === 'rock') drawRock(o); else if (o.t === 'pile') { if (o.s !== 2) drawPile(o); } else if (o.t === 'crate') { if (!o.dead) drawCrate(o); } else if (o.t === 'stal') drawStal(o); else if (o.t === 'cart') drawCart(o); else if (o.t === 'gate') drawGate(o);
    if (cs) ctx.restore();
  }
  drawBoulder(1);
  drawCeiling();
  drawPlayer();
  if (P.ride && !P.ride.gone) { const cs = P.ride.coaster ? 0 : overhangSag(P.ride.x + P.ride.w / 2); ctx.save(); ctx.translate(0, cs); drawCart(P.ride, 'front'); ctx.restore(); }   // he stands inside it: the front half hides his legs
  for (let i = 0; i < obs.length; i++) if (obs[i].t === 'water') drawWaterFront(obs[i]);
  drawGatesFront();                                // the iron gate's near post: in front of him, his cart and the roof
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i], f = Math.exp(-(s.age || 0) * 9);   // starts where the hand let go, melts into the real path
    ctx.save(); ctx.translate(sx(s.x + (s.hx || 0) * f), sy(s.y + (s.hy || 0) * f)); ctx.rotate(s.rot);
    drawPickImg(1);
    ctx.restore();
  }
  drawParts(dt * timeScale);                       // (in slow motion the flying bits slow down too)
  drawWallDust();
  const mWorld = ctx.getTransform();
  drawDarkAndGlow(); ctx.setTransform(mWorld);
  drawLavaBurn();                                  // burning in the lava: over the light, so he reads as a dark shape against the glow       // (it ends on the plain view: the shake back, or all drawn after it stood still while the rest shook:
  drawWallMass(mWorld);                            // the icicles stuck nearer the screen stood still on a shaking ice, the user 2026-12-06)
  drawWallFoot();
  drawPileTop();                                   // the timber the collapse is jammed on, and its pieces flying off ahead of it
  drawWallHaze();
  drawHallFog();                                   // the crystal hall: its air over everything near, so the near and the far look like one place
  drawIce(true);                                   // the ice hall: his rocks right in front of the camera
  drawForeground();                               // right in front of the camera, over everything in the world
  drawMouths();                                    // and over the places where one background picture hands over to another
  ctx.restore();
  // low air: the world narrows and flickers
  const gap = G.gap, danger = clamp(1 - gap / 300, 0, 1);
  if (P.air < 35 && st !== 'menu') {
    const k = 1 - P.air / 35, pulse = 0.5 + 0.5 * Math.sin(G.t * (6 + k * 8));
    const rv = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * (0.55 - 0.3 * k), VW / 2, VH / 2, Math.max(VW, VH) * 0.7);
    rv.addColorStop(0, 'rgba(0,0,0,0)'); rv.addColorStop(1, 'rgba(0,0,0,' + (0.35 + 0.5 * k * (0.7 + 0.3 * pulse)) + ')');
    ctx.fillStyle = rv; ctx.fillRect(0, 0, VW, VH);
  }
  // dust fog in front of the avalanche drifts over the player
  if (danger > 0.05 && st !== 'menu') { ctx.globalAlpha = danger * 0.25; for (let i = 0; i < 3; i++) { const fx = -120 + i * 120 + Math.sin(G.t * 1.2 + i) * 30; ctx.drawImage(SPR.dust, fx, VH * 0.2, 360, VH * 0.7); } ctx.globalAlpha = 1; }
  const va = clamp(flashRed, 0, 0.7);   // red edge flash only when you are hit (no permanent glow while the collapse is close)
  if (va > 0.02) {
    const rv = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.35, VW / 2, VH / 2, Math.max(VW, VH) * 0.75); rv.addColorStop(0, 'rgba(255,0,0,0)'); rv.addColorStop(1, 'rgba(160,0,0,' + va * 0.7 + ')');
    ctx.fillStyle = rv; ctx.fillRect(0, 0, VW, VH);
  }
  if (flashWhite > 0.01) { ctx.fillStyle = 'rgba(255,255,255,' + flashWhite + ')'; ctx.fillRect(0, 0, VW, VH); }
  iceMouth();
  if (iceFade > 0.002) { ctx.fillStyle = 'rgba(0,0,0,' + iceFade + ')'; ctx.fillRect(0, 0, VW, VH); }   // the ice hall's way in
  // the big jump: black bars slide in at the top and bottom while time is slowed, like in a film
  const slowK = clamp((1 - timeScale) / (1 - LEAP_SLOW), 0, 1); BARS.k += (slowK * (P.leap || P.fling || (P.ice && P.ice.lastJ) ? 1 : 0) - BARS.k) * 0.12;
  if (BARS.k > 0.01) { const bh = VH * 0.09 * ease(BARS.k); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bh); ctx.fillRect(0, VH - bh, VW, bh); }
  ctx.globalAlpha = 1; drawFlyers(dt);                   // pickups flying to the HUD, over everything
}

/* ====================================================== HUD */
const H = { bank: $('bankTxt'), dist: $('distV'), bagFill: $('bagFill'), bagTxt: $('bagTxt'), stam: $('stam'), stamFill: $('stamFill'), air: $('air'), airFill: $('airFill'), recBar: $('recBar'), recFill: $('recFill'), recTxt: $('recTxt') };
scoreEl = $('bank');
let hudCache = {};
function setTxt(el, key, v) { if (hudCache[key] !== v) { hudCache[key] = v; el.textContent = v; } }
function curScore() { return Math.floor(G.dist) + G.banked; }
function updateHud() {
  setTxt($('pickN'), 'pickN', P.picks); setTxt($('tPickN'), 'tPickN', P.picks);
  if (hudCache.pe !== (P.picks <= 0)) { hudCache.pe = P.picks <= 0; $('pickRow').classList.toggle('empty', hudCache.pe); $('tPick').classList.toggle('dim', hudCache.pe); }
  setTxt(H.bank, 'bank', G.banked);                // the gold that is his (banked at the lanterns; it pops there: bankNow)
  setTxt(H.dist, 'dist', Math.floor(G.dist));
  const fp = flyPending();   // (gold still in the air is counted when it lands)
  const bv = Math.max(0, G.bagV - fp[0]); setTxt(H.bagTxt, 'bag', bv); if (hudCache.bz !== (bv === 0)) { hudCache.bz = bv === 0; H.bagTxt.classList.toggle('zero', hudCache.bz); }   // in the bag, not his yet
  const bw = Math.round(clamp((G.bagW - fp[1]) / CAP, 0, 1) * 100);
  if (hudCache.bw !== bw) { hudCache.bw = bw; H.bagFill.style.width = bw + '%'; H.bagFill.classList.toggle('heavy', bw > 65); }
  const sw = Math.round(P.stam);
  if (hudCache.sw !== sw) { hudCache.sw = sw; H.stamFill.style.width = sw + '%'; H.stam.classList.toggle('low', sw < 25); }
  const aw = Math.round(P.air);
  if (hudCache.aw !== aw) { hudCache.aw = aw; H.airFill.style.width = aw + '%'; H.air.classList.toggle('low', aw < 30); }
  // record progress
  const rec = G.rec, pr = rec > 0 ? clamp(G.dist / rec, 0, 1) : 0, isNew = rec > 0 && G.dist > rec;
  const rw = Math.round(pr * 100);
  if (hudCache.rw !== rw) { hudCache.rw = rw; H.recFill.style.width = rw + '%'; }
  if (hudCache.rn !== isNew) { hudCache.rn = isNew; H.recBar.classList.toggle('new', isNew); }
  const tm = T('tomark'), left = (rec - Math.floor(G.dist)) + ' m';
  const rt = rec > 0 ? (isNew ? T('newrecord') : left) : '';   // (in his record box under the trophy: the metres still to go; tomark no longer used)
  setTxt(H.recTxt, 'rt', rt);
}

/* ====================================================== screens / flow */
const screens = ['menu', 'pause', 'over', 'settings', 'info', 'aboutScr', 'lbName', 'lbBoard'];
/* ---- the panels' backdrop (the user's framed panel, Art/Backdrop, made in layers so that it can grow, 2026-11-29). Laid out in his own
   pixels, on whole pixels, in his layer order (03 in front, then 02, then 04, then 01 at the back): his head 01 at the top; the middle 02
   over its bottom; for a taller panel more copies of 03 (the middle with the soft top), each over the bottom of the one before; his
   tail 04 under the last middle. The last middle is cut to length, nothing is stretched. Only the finished picture is scaled to the
   panel (scaling the pieces one by one left thin see-through lines at the joins: the user) ---- */
const BD = { mx: 6, ov1: 11, soft: 14, ov2: 5 };   // his pixels: the middles' x in the frame; 02 over 01's bottom; 03 over the middle above; the last middle over 04's top
function drawBackdrop(card) {
  const hd = im('bd_head'), md = im('bd_mid'), m2 = im('bd_mid2'), tl = im('bd_tail'); if (!hd || !md || !m2 || !tl) return;
  const w = card.offsetWidth, h = card.offsetHeight; if (!w || !h) return;
  const W = hd.naturalWidth, H = Math.round(h * W / w), tTop = H - tl.naturalHeight;   // (his pixels)
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.drawImage(hd, 0, 0);                                               // 01, at the back
  if (tTop > 0) g.drawImage(tl, 0, tTop);                              // 04
  const end = tTop + BD.ov2;                                           // where the middles end (over the tail's top)
  for (let y = hd.naturalHeight - BD.ov1, first = true; y < end; first = false) {   // 02, then 03, 03 ... in front
    const pic = first ? md : m2, ch = Math.min(pic.naturalHeight, end - y);
    if (ch > 0) g.drawImage(pic, 0, 0, pic.naturalWidth, ch, BD.mx, y, pic.naturalWidth, ch);
    y += pic.naturalHeight - BD.soft;
  }
  card.style.background = 'url(' + c.toDataURL() + ') 0 0 / 100% 100% no-repeat';
}
document.querySelectorAll('.card').forEach((card) => { const b = document.createElement('div'); b.className = 'cardBody'; while (card.firstChild) b.appendChild(card.firstChild); card.appendChild(b); });   // (the content scrolls inside the frame)
function drawBackdrops() { document.querySelectorAll('.card').forEach((c) => { if (c.offsetWidth) drawBackdrop(c); }); }
if (window.ResizeObserver) { const ro = new ResizeObserver((es) => es.forEach((e) => drawBackdrop(e.target))); document.querySelectorAll('.card').forEach((c) => ro.observe(c)); }
['bd_head', 'bd_mid', 'bd_mid2', 'bd_tail'].forEach((k) => IMG[k] && IMG[k].addEventListener('load', drawBackdrops));
function show(name) { screens.forEach((s) => $(s).classList.toggle('hidden', s !== name)); if (name === 'menu') fitMenuBeam(); const cd = $(name) && $(name).querySelector('.card'); if (cd) drawBackdrop(cd); }
// the menu's lamp beam (the user's picture): its tip stays on the helmet's lamp, and on a screen wider than the layout it is stretched
// so that it always runs out past the right edge (no end of the picture in view): fully along its length, half as much in height
function fitMenuBeam() {
  const logo = document.querySelector('.mlogo'), beam = document.querySelector('.mbeam'), m = $('menu'); if (!logo || !beam || m.classList.contains('hidden')) return;
  const r = logo.getBoundingClientRect(), u = r.width / 640; if (!u) return;
  const lampX = r.left + 328 * u, edge = m.getBoundingClientRect().right;
  const kx = Math.max(1, (edge - lampX + 40 * u) / ((1019 - 45) * u)), ky = 1 + (kx - 1) * 0.5;
  beam.style.width = (1019 * kx * u) + 'px'; beam.style.height = (406 * ky * u) + 'px';
  beam.style.left = ((328 - 45 * kx) * u) + 'px'; beam.style.top = ((20 - 114 * ky) * u) + 'px';
}
function bestScore() { return store.get('best', 0); }
function refreshMenuStats() { $('menuBest').textContent = bestScore(); $('menuDist').textContent = store.get('bestDist', 0); }

function startGame() {
  if (booting()) return;   // still loading
  goFull();
  Snd.init(); Snd.ui();
  newGame(false); st = 'play'; FGLB.begin(); if (typeof MineReward !== 'undefined') MineReward.begin(); lb = { res: null, done: false, next: null };
  if (G.testStart) toast('TEST: ' + G.testStart + (TEST_D ? '  d=' + TEST_D : ''));
  Snd.setOn(true); Snd.music('run'); Snd.env(1, 1.5);   // the mine's sound fades in as he starts (silent in the menu)
  show(null);
  $('hud').classList.remove('hidden'); $('btnPause').classList.remove('hidden');
  hudCache = {};
  refreshMenuStats();
  const plays = store.get('plays', 0); store.set('plays', plays + 1);
  const hint = $('hint'); hint.classList.add('hidden');
  if (plays < 3) { hint.classList.remove('hidden'); hint.style.animation = 'none'; void hint.offsetWidth; hint.style.animation = ''; }
  last = performance.now();
}
function toMenu() {
  st = 'menu'; Snd.setOn(false); Snd.music(null); Snd.env(0, 0.6);   // the menu is silent (the user, 2026-12-06: no mine sound there; button sounds stay)
  newGame(true);
  show('menu'); $('hud').classList.add('hidden'); $('btnPause').classList.add('hidden');
  refreshMenuStats();
}
function showOver() {
  st = 'over'; Snd.setOn(false, IDLE_QUIET); Snd.env(0, 1.2);   // the game-over screen is silent too (the user, 2026-12-06): the mine fades out, its sting still plays
  const score = curScore();
  const prevBest = bestScore(), nb = score > prevBest;
  Snd.music(null); Snd.sting(nb ? 'st_record' : 'st_gameover');
  if (nb) store.set('best', score);
  if (G.dist > store.get('bestDist', 0)) store.set('bestDist', Math.floor(G.dist));
  $('ovTitle').dataset.t = G.cause === 'air' ? 'suffocated' : G.cause === 'fall' ? 'fell' : G.cause === 'lava' ? 'lavaT' : 'gameover'; $('ovTitle').textContent = T($('ovTitle').dataset.t);
  $('ovScore').textContent = score; $('ovBest').textContent = Math.max(score, prevBest);
  $('ovDist').textContent = Math.floor(G.dist); $('ovGold').textContent = G.banked;
  $('ovNew').classList.toggle('hidden', !nb);
  $('ovLost').textContent = G.lostBag || 0; $('ovLostBox').classList.toggle('hidden', !(G.lostBag > 0));
  $('hud').classList.add('hidden');
  const canRev = conts < MAX_CONT && Ads.available() && G.dist >= 80;
  $('btnContinue').classList.toggle('hidden', !canRev);
  refreshMenuStats();
  $('btnPause').classList.add('hidden');
  if (canRev) { show('over'); fitCont(); } else { show(null); lbGate(() => show('over')); }   // no continue left: the run is really over, so the leaderboard first
}
/* ---- the leaderboard (the user's idea, 2026-12-01; js/lb.js talks to the server). When the run is really over (no continue left, or he
   turns it down) and it is worth a place: the first time he writes his name, after that the game knows him; then the board; then on to
   where he was going. It never makes him wait for a slow connection, and he can always skip it ---- */
let lb = { res: null, done: false, next: null };
const LB_MAX = 100;                                // asked only for a place up to this one
function lbLook() { const L = lb, p = FGLB.place(G.dist).then((r) => { if (L.p === p) L.res = r; }); L.res = null; L.p = p; }   // asked as he dies: the answer is there by the time the panel comes up
function lbWorth() { const r = lb.res, m = Math.floor(G.dist); return !!r && !lb.done && Math.min(r.all, r.week) <= LB_MAX && (!r.name || m > r.best || m > r.bestWeek); }
function lbGate(next) {
  if (lb.done || !FGLB.on || demo) return next();
  const L = lb, go = () => { if (lb !== L || st !== 'over') return; if (!lbWorth()) return next(); L.done = true; L.next = next; if (L.res.name) lbShow(FGLB.submit(G.dist)); else lbAsk(); };
  if (L.res) go(); else Promise.race([L.p || Promise.resolve(), new Promise((r) => setTimeout(r, 1300))]).then(go);
}
function lbLeave() { const n = lb.next; lb.next = null; if (n) n(); }
const lbPut = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]);
function lbMsg(t) { $('lbMsg').textContent = t || ''; $('lbMsg').classList.toggle('hidden', !t); }
function lbAsk() {
  $('lbPlace').textContent = lbPut(T('lbPlace'), { n: Math.min(lb.res.all, lb.res.week) }); $('lbDist').textContent = Math.floor(G.dist);
  const i = $('lbInput'); i.value = i.value || FGLB.nick(); i.disabled = false; $('btnLbOk').disabled = false; $('lbSug').textContent = ''; lbMsg('');
  show('lbName'); if (lastInput !== 'touch') setTimeout(() => { i.focus(); i.select(); }, 60);   // (on a phone the keyboard comes up when he touches the box, not by itself)
}
function lbSend() {
  const i = $('lbInput'), name = i.value.trim().replace(/\s+/g, ' '); if ($('btnLbOk').disabled) return;
  Snd.init(); Snd.ui(); $('lbSug').textContent = '';
  if (name.length < 3) { lbMsg(T('lbShort')); i.focus(); return; }
  $('btnLbOk').disabled = true; i.disabled = true; lbMsg('');
  const L = lb, p = FGLB.submit(G.dist, name);
  p.then((d) => {
    if (lb !== L || !L.next) return;                // he has skipped it meanwhile
    $('btnLbOk').disabled = false; i.disabled = false;
    const say = { taken: d.place ? lbPut(T('lbTaken'), { n: d.place }) : T('lbTaken0'), short: T('lbShort'), chars: T('lbChars'), bad: T('lbBad'), error: T('lbErr') }[d.status];
    if (say === undefined) { i.blur(); lbShow(Promise.resolve(d)); return; }
    lbMsg(say); if (d.status === 'taken' || d.status === 'bad') Snd.full();
    for (const s of d.suggest || []) { const b = document.createElement('button'); b.textContent = s; b.addEventListener('click', () => { Snd.ui(); i.value = s; lbMsg(''); $('lbSug').textContent = ''; }); $('lbSug').appendChild(b); }
    if (lastInput !== 'touch') { i.focus(); i.select(); }
  });
}
let lbTab = 'all';
function lbShow(p) {                               // the board; p = the result being handed in
  const L = lb; $('lbList').textContent = ''; $('lbOwn').textContent = ''; $('lbNews').classList.add('hidden'); lbTab = 'all'; lbTabs(); $('btnLbNext').textContent = T('cont').split(/[（(]/)[0].trim(); show('lbBoard');
  p.then((d) => {
    if (lb !== L || !L.next) return;
    const news = d.status === 'held' ? T('lbHeld') : d.status === 'no' || d.status === 'late' ? T('lbNo') : d.status === 'error' ? T('lbErr') : '';
    $('lbNews').textContent = news; $('lbNews').classList.toggle('hidden', !news);
    if (d.status === 'ok') { Snd.bank(); lbTab = d.all <= 10 || d.all <= d.week ? 'all' : 'week'; }
    lbTabs(); lbFill();
    if (lastInput !== 'touch') setTimeout(() => { if (lb === L && !$('lbBoard').classList.contains('hidden')) $('btnLbNext').focus({ preventScroll: true }); }, 500);   // (Enter goes on; not the same press that sent the name)
  });
}
function lbTabs() { $('lbWeekT').classList.toggle('on', lbTab === 'week'); $('lbAllT').classList.toggle('on', lbTab === 'all'); }
function lbFill() {
  const tab = lbTab, row = (q) => { const r = document.createElement('div'); r.className = 'lbRow' + (q.me ? ' me' : '') + (q.n <= 3 ? ' top' + q.n : ''); [['b', q.n], ['span', q.name], ['i', q.score + ' m']].forEach(([t, v]) => { const e = document.createElement(t); e.textContent = v; r.appendChild(e); }); return r; };   // (textContent: a name is never read as code)
  return FGLB.board(tab).then((d) => {
    if (tab !== lbTab || $('lbBoard').classList.contains('hidden')) return;
    const box = $('lbList'); box.textContent = ''; $('lbOwn').textContent = '';
    if (!d) { $('lbNews').textContent = T('lbErr'); $('lbNews').classList.remove('hidden'); }
    else { d.rows.forEach((q) => box.appendChild(row(q))); if (!d.rows.length) box.textContent = T('lbNobody'); if (d.me && d.me.n > d.rows.length) $('lbOwn').appendChild(row(d.me)); }
    drawBackdrop($('lbBoard').querySelector('.card'));
  });
}
const IDLE_QUIET = 0.55;   // mine ambience on pause and on the game-over screen, against the menu's level (about 5 dB lower)
function pauseGame() { if (st !== 'play' || (typeof MineReward !== 'undefined' && MineReward.open)) return; st = 'pause'; Snd.setOn(false, IDLE_QUIET); show('pause'); }
function resumeGame() { if (st !== 'pause') return; setFrom = 'menu'; st = 'play'; Snd.setOn(true); show(null); last = performance.now(); Snd.resume(); }

/* ---- ads: voluntary continue only ---- */
const REVIVE_T = 1.6, REVIVE_SLOW = 0.3, SAFE_AHEAD = 760;
function safeSpot(x0) {                            // the first place at or after x0 with no hole, crumbling floor, big jump or trestle within SAFE_AHEAD ahead
  const spans = [];
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i];
    if (o.t === 'pit' || o.t === 'crumble') spans.push([o.x, o.x + o.w]);
    else if (o.t === 'ramp') spans.push([o.x, o.x + o.w + 900]);
    else if (o.t === 'trestle') spans.push([o.up.a - 400, o.x1 + 40]);
    else if (o.t === 'water') spans.push([o.x - 400, o.x1 + 40]);
  }
  for (const z of zips) spans.push([z.x1 - 100, z.x2 + 40]);
  let x = x0;
  for (let k = 0; k < 40; k++) {
    const hit = spans.find((q) => q[1] > x - 80 && q[0] < x + SAFE_AHEAD);
    if (!hit) break;
    x = Math.max(x, hit[1] + 90);
  }
  return x;
}
async function revive() {
  if (conts >= MAX_CONT || st !== 'over') return;
  const r = await Ads.reward('continue');
  if (!r.ok) { if (r.reason === 'unavailable') toast(T('toastNoAd')); return; }
  conts++;
  st = 'play'; Snd.setOn(true); Snd.music('run'); Snd.env(1, 1.5); show(null); $('btnPause').classList.remove('hidden'); $('hud').classList.remove('hidden');
  // back on solid floor with nothing to fall into for a good stretch ahead (past the hole, chasm or trestle where it ended)
  P.x = safeSpot(P.x - (G.cause === 'fall' ? 60 : 0));
  W.x = P.x - 560; P.inv = 2.2; P.stumble = 0; P.stam = 100; P.air = Math.max(P.air, 65); G.suffT = 0; G.surge = 0; G.rainT = 0; timeScale = REVIVE_SLOW; G.reviveT = REVIVE_T; shake = 0;   // it starts in slow motion and comes up to speed: time to get your bearings
  P.y = 0; P.vy = 0; P.grounded = true; P.zip = null; P.ledge = null; P.ride = null; P.mom = 0; P.leap = null; P.fling = null; P.dive = null; P.swim = null; P.flop = null; P.headIn = null; P.tilt = 0; P.roll = 0; P.hop = null; P.cry = null; P.cryTap = null; P.cryLast = null; P.iceT = null; P.iceHang = null; P.onIci = null; P.pin = null; if (P.ice && P.ice.ici) P.ice.ici = P.ice.ici.filter((c) => (c.st === 'stuck' && !c.kill) || Math.abs(c.x0 + c.col * ICE.K - P.x) > 400); Snd.setSlow(0); Snd.duck(false); G.boulder = null; G.boulderT = 0; flashWhite = 0.5; Snd.revive();
  inp.down = false; last = performance.now();
}
Ads.configure({ onStart: () => { Snd.suspend(); paused = true; }, onEnd: () => { Snd.resume(); paused = false; last = performance.now(); } });

let toastT = 0;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }

/* ====================================================== input */
function pressDown(src) { lastInput = src === 'touch' ? 'touch' : 'pc'; if (st === 'play') { inp.down = true; inp.downT = 0; inp.pressed = true; inp.jumpOnly = false; inp.pc = src !== 'touch'; } }
function pressUp() { inp.down = false; inp.jumpOnly = false; inp.pc = false; }
function throwNow() { if (st === 'play') inp.throwReq = true; }
let stagePid = -1;
stage.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, a, input, .card')) return;
  if (st !== 'play') return;
  e.preventDefault();
  lastInput = e.pointerType === 'mouse' ? 'pc' : 'touch';
  if (e.pointerType === 'mouse') {               // PC: left button throws the pickaxe, right button jumps (hold it to dash)
    if (e.button === 0) { throwNow(); return; }
    if (e.button !== 2) return;
  }
  stagePid = e.pointerId; pressDown(e.pointerType === 'mouse' ? 'pc' : 'touch');
}, { passive: false });
window.addEventListener('pointerup', (e) => { if (e.pointerId === stagePid) { stagePid = -1; pressUp(); } });
window.addEventListener('pointercancel', (e) => { if (e.pointerId === stagePid) { stagePid = -1; pressUp(); } });
// on-screen buttons (touch devices): JUMP = tap, DASH = hold, PICKAXE = tap; each button tracks its own finger
if (IS_MOBILE || 'ontouchstart' in window) document.body.classList.add('touch');
// (the user 2026-12-12, tested on his phone: "the buttons are far too big, the HUD covers the game") on a phone the HUD and the
// buttons are scaled by the screen's short side: a 360 px tall landscape phone gets about 0.6 of the size, a tablet the full size
function uiScale() {
  const k = document.body.classList.contains('touch') ? Math.max(0.6, Math.min(1, Math.min(innerWidth, innerHeight) / 600)) : 1;
  document.documentElement.style.setProperty('--uiz', k.toFixed(3));
  document.documentElement.style.setProperty('--uiz2', Math.max(0.85, k).toFixed(3));
}
uiScale(); window.addEventListener('resize', uiScale);
// (the same day: "it does not open full screen, the browser's top bar and address field stay") on a phone the game asks for the
// whole screen when a run starts (a browser allows it only on a press). iPhone Safari has no full screen for pages: there it stays as is
function goFull() {
  if (!document.body.classList.contains('touch') || document.fullscreenElement || document.webkitFullscreenElement) return;
  const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen;
  if (!f) return;
  try { const p = f.call(d, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
function holdBtn(el, down, up) {
  let pid = -1;
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); pid = e.pointerId; try { el.setPointerCapture(pid); } catch (_) {} el.classList.add('on'); down(); }, { passive: false });
  const end = (e) => { if (e.pointerId !== pid) return; pid = -1; el.classList.remove('on'); up(); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
}
holdBtn($('tJump'), () => { if (st === 'play') { inp.down = true; inp.downT = 0; inp.pressed = true; inp.jumpOnly = true; } }, () => { inp.down = false; inp.jumpOnly = false; });
holdBtn($('tDash'), () => { if (st === 'play') inp.btnDash = true; }, () => { inp.btnDash = false; });
holdBtn($('tSlow'), () => { if (st === 'play') inp.btnSlow = true; }, () => { inp.btnSlow = false; });   // the ice hall: hold to run slower
holdBtn($('tPick'), throwNow, () => {});
window.addEventListener('blur', () => { pressUp(); inp.iceA = inp.iceD = false; inp.btnDash = false; inp.btnSlow = false; inp.sDown = false; pauseGame(); });
// another tab, a minimised window or a locked phone: pause, and no sound at all until the player is back
document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseGame(); Snd.muffle(st === 'pause', true); Snd.suspend(); } else if (!paused) Snd.resume(); });
const KEYS = { Space: 1, ArrowUp: 1, KeyW: 1, ArrowRight: 1, KeyD: 1, KeyZ: 1 };   // the one finger: tap = jump, hold = dash
const DASH_KEYS = { ShiftLeft: 1, ShiftRight: 1 };
const DOWN_KEYS = { KeyS: 1, ArrowDown: 1 };       // in the water: dive   // Shift only dashes (in the cart: pushes it), like the DASH button on phones
window.addEventListener('keydown', (e) => {
  if (typeof MineReward !== 'undefined' && MineReward.open) return;   // the reward window: only its buttons
  if (e.code === 'Escape' || e.code === 'KeyP') { if (st === 'play') pauseGame(); else if (st === 'pause') resumeGame(); return; }
  if (e.code === 'KeyF' && st === 'play') { e.preventDefault(); if (!e.repeat) throwNow(); return; }
  if (DASH_KEYS[e.code]) { if (st === 'play') { e.preventDefault(); inp.btnDash = true; } return; }
  if ((e.code === 'KeyA' || e.code === 'KeyD') && P.ice && st === 'play') { e.preventDefault(); lastInput = 'pc'; inp[e.code === 'KeyA' ? 'iceA' : 'iceD'] = true; return; }   // the ice hall: A slower, D faster (like S and Shift; the user, 2026-12-06). Elsewhere D jumps
  if (DOWN_KEYS[e.code]) { lastInput = 'pc'; if (st === 'play') { e.preventDefault(); inp.sDown = true; } return; }
  if (KEYS[e.code]) {
    if (st === 'play') { e.preventDefault(); if (!e.repeat) pressDown('pc'); }
    else if (e.code === 'Space' && !e.repeat && (st === 'menu') && !$('menu').classList.contains('hidden')) { e.preventDefault(); startGame(); }
  }
});
window.addEventListener('keyup', (e) => { if (KEYS[e.code]) pressUp(); if (DASH_KEYS[e.code]) inp.btnDash = false; if (DOWN_KEYS[e.code]) inp.sDown = false; if (e.code === 'KeyA') inp.iceA = false; if (e.code === 'KeyD') inp.iceD = false; });
document.addEventListener('contextmenu', (e) => e.preventDefault());

/* ====================================================== loop */
const STEP = 1 / 120;
function frame(now) {
  rafId = requestAnimationFrame(frame);
  let dt = (now - last) / 1000; last = now;
  if (!(dt > 0)) dt = 0.016;
  dt = Math.min(dt, 0.1);
  Snd.hold(st === 'pause' && setFrom !== 'pause');   // pause: all the game's sound stops (the user, 2026-12-06); open again in the settings over it, to set the volume
  Snd.muffle(st === 'pause' && setFrom !== 'pause');   // pause: music and mine sounds muffled (opens again on resume or back to the menu; not while the settings are open over it)
  if (st === 'menu') warmStep();   // (pictures readied while the menu shows)
  if (paused || st === 'pause') { render(0); return; }
  if (st === 'over') { render(0); return; }
  if (G.reviveT > 0 && st === 'play') { G.reviveT -= dt; timeScale = G.reviveT > 0 ? lerp(1, REVIVE_SLOW, ease(G.reviveT / REVIVE_T)) : 1; }
  if (hitstop > 0) { hitstop -= dt; dt = 0; }
  accum += dt * timeScale;
  let steps = 0;
  while (accum >= STEP && steps < 12) { update(STEP); accum -= STEP; steps++; if (st === 'over') break; }
  if (steps >= 12) accum = 0;
  postStep(dt);
}
function postStep(dt) {
  camStep(dt);
  const targetLead = camTargetLead();
  camLead = lerp(camLead || targetLead, targetLead, 1 - Math.pow(0.001, dt));
  let tx = P.x - (VW / camZ) * camLead;
  const lc = loopCam(); if (lc) tx = lerp(tx, lc[0] - (VW / camZ) * 0.5, lc[1]);   // the big loop: it stands in the middle of the view
  const ic = iceCam(); if (ic !== null) tx = ic;   // the ice hall: a little way with him, never past his picture
  camX = lerp(camX, tx, 1 - Math.pow(0.0005, dt)); if (ic === null) keepInView();
  shake = Math.max(0, shake - dt * 28);
  flashRed = Math.max(0, flashRed - dt * 1.6); flashWhite = Math.max(0, flashWhite - dt * 2.5);
  render(dt);
  if (st === 'play' || st === 'dying') updateHud();
  if (st === 'play' && !demo) FGLB.progress(G.dist);   // the leaderboard's ticket and check-ins
}

/* ====================================================== wiring */
$('btnStart').addEventListener('click', startGame);
$('btnAgain').addEventListener('click', () => lbGate(startGame));
$('btnContinue').addEventListener('click', revive);
$('btnOverMenu').addEventListener('click', () => { Snd.init(); Snd.ui(); lbGate(toMenu); });
$('btnLbOk').addEventListener('click', lbSend);
$('btnLbSkip').addEventListener('click', () => { Snd.ui(); lbLeave(); });
$('btnLbNext').addEventListener('click', () => { Snd.ui(); lbLeave(); });
$('lbWeekT').addEventListener('click', () => { Snd.ui(); lbTab = 'week'; lbTabs(); lbFill(); });
$('lbAllT').addEventListener('click', () => { Snd.ui(); lbTab = 'all'; lbTabs(); lbFill(); });
$('lbInput').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); lbSend(); } else if (e.key === 'Escape') { e.preventDefault(); lbLeave(); } e.stopPropagation(); });   // (what he types never reaches the game)
$('lbInput').addEventListener('keyup', (e) => e.stopPropagation());
$('lbInput').addEventListener('input', () => lbMsg(''));
FGLB.init({ game: 'mine-collapse', step: 250 });
$('btnPause').addEventListener('click', () => { Snd.ui(); pauseGame(); });
$('btnResume').addEventListener('click', () => { Snd.ui(); resumeGame(); });
$('btnPauseMenu').addEventListener('click', () => { Snd.ui(); toMenu(); });
// while the settings are open the music plays, so its slider can be heard; back in the menu it stops
let setFrom = 'menu';                              // where the settings were opened: the main menu, or the pause screen (the run is kept)
$('btnSettings').addEventListener('click', () => { Snd.init(); Snd.ui(); setFrom = 'menu'; show('settings'); Snd.music('menu'); });
$('btnPauseSet').addEventListener('click', () => { Snd.ui(); setFrom = 'pause'; show('settings'); });
$('btnSetBack').addEventListener('click', () => { Snd.ui(); if (setFrom === 'pause' && st === 'pause') show('pause'); else { show('menu'); Snd.music(null); } setFrom = 'menu'; });
$('btnInfo').addEventListener('click', () => { Snd.init(); Snd.ui(); show('info'); });
$('btnInfoBack').addEventListener('click', () => { Snd.ui(); show('menu'); });
$('btnAbout').addEventListener('click', () => { Snd.init(); Snd.ui(); show('aboutScr'); });   // who made it (the menu's About button)
$('btnAboutBack').addEventListener('click', () => { Snd.ui(); show('menu'); });
// the menu's stone buttons knock as the mouse comes onto them (the browser lets a page make sound only after the first click or key,
// so the sound is woken on the first one anywhere)
document.querySelectorAll('#menu .mbtn, .btn.pic').forEach((b) => b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') Snd.uiHover(); }));
['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, () => Snd.init(), { once: true }));
const sndSvg = (m) => m
  ? '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>'
  : '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>';
function paintSnd() { $('btnSnd').classList.toggle('muted', !!Snd.muted); }   // (his painted speaker button, img/ui/sound.png; muted: a red slash over it)
$('btnSnd').addEventListener('click', () => { Snd.init(); Snd.muted = !Snd.muted; paintSnd(); });
$('vol').value = Math.round(Snd.vol * 100);
$('vol').addEventListener('input', (e) => { Snd.init(); Snd.vol = e.target.value / 100; });
$('musVol').value = Math.round(Snd.musVol * 100);
$('musVol').addEventListener('input', (e) => { Snd.init(); Snd.musVol = e.target.value / 100; });
$('sfxVol').value = Math.round(Snd.sfxVol * 100);
$('sfxVol').addEventListener('input', (e) => { Snd.init(); Snd.sfxVol = e.target.value / 100; });
$('sfxVol').addEventListener('change', () => Snd.ui());   // let go of the slider: a click at the new level
{
  const box = $('langs');
  Object.keys(LANG_NAMES).forEach((l) => {
    const b = document.createElement('button'); b.textContent = LANG_NAMES[l]; b.dataset.l = l;
    b.addEventListener('click', () => { lang = l; store.set('lang', l); applyLang(); Snd.init(); Snd.ui(); });
    box.appendChild(b);
  });
}
if (location.pathname.indexOf('/play/') === 0) $('btnHome').style.display = 'grid';   // on 6fingergames.com: a way back to the game list

window.addEventListener('resize', resize); window.addEventListener('resize', fitMenuBeam);
document.querySelector('.mlogoimg').addEventListener('load', fitMenuBeam); setTimeout(fitMenuBeam, 0);
resize(); applyLang(); paintSnd(); refreshMenuStats();
newGame(true);
['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, () => Snd.init(), { once: true, capture: true }));
last = performance.now();
rafId = requestAnimationFrame(frame);
setInterval(() => { if (!Lock.ok()) Lock.block(); }, 4000);

/* ====================================================== dev / test API (only when the lock allows localhost) */
if (CFG.lock.allowLocalhost) {
  window.__mine = {
    TUNE,
    HALL_FOG, WAVE, cliffBroken, overhangSag,
    get G() { return G; }, P, W, get obs() { return obs; }, get zones() { return zones; }, get ts() { return timeScale; }, get wallFx() { return wallFx; }, get zips() { return zips; }, get items() { return items; }, get lanterns() { return lanterns; }, get flyers() { return flyers; }, get demo() { return demo; }, get st() { return st; }, inp, TXT,
    ici(k, col) { return P.ice ? iciDrop(P.ice, k, col) : null; }, setShake(v) { shake = v; }, leaveIce() { if (P.ice) iceLeave(P.ice); },   // test: through the hall at once (the reward window)
      // test: one icicle of kind s|m|l|h above col of his picture
    start: startGame, menu: toMenu, draw(dt) { render(dt || 0.016); }, set auto(v) { AUTO = v; }, get cam() { return { camX, camLead, VW: VW / camZ, VH: VH / camZ, camZ, lead: camTargetLead(), px: P.x - camX }; },
    step(n) { for (let i = 0; i < n; i++) update(STEP); },   // fixed steps of the game only (no drawing, no HUD): fast, for measuring
    adv(sec) { const n = Math.round(sec / STEP); for (let i = 0; i < n; i++) { update(STEP); if (i % 2 === 0) postStepLite(STEP * 2); if (st === 'over') break; } postStep(0.016); },
    // headless simulation with the autopilot. opts: {dash:false} = never dashes on its own
    sim(sec, opts) {
      opts = opts || {};
      newGame(true); G.bots.skillDash = opts.dash !== false; G.bots.noLock = !!opts.noLock; G.bots.noPump = !!opts.noPump; G.bots.pumpAll = !!opts.pumpAll; G.bots.noLever = !!opts.noLever; G.bots.noTrJump = !!opts.noTrJump; G.bots.cryMiss = opts.cryMiss || 0; G.forceEvent = opts.force || ''; G.sim = true; if (opts.d) G.dOff = opts.d * 1600; if (opts.late) { G.dOff = 1600; G.events = 7; }
      const out = { t: 0, deaths: 0, banked: 0, dist: 0, hits: 0, minGap: 1e9, maxBag: 0, surges: 0, tanks: 0, zips: 0, minAir: 100 };
      let prevSurge = 0, lastCause = '';
      const keep = (g) => { const s = g.stats; Object.assign(out, { wt: s.wt, minAir: out.minAir, tr: s.tr, ev: s.ev, hits: s.hits, tanks: s.tanks, zips: s.zips, banks: s.banks, ledges: s.ledges, rides: s.rides, rideEnd: s.rideEnd, boulders: s.boulders, boulderHits: s.boulderHits, ores: s.ores, lk: s.lk, hk: s.hk, hlog: s.hlog, leaps: s.leaps, rolls: s.rolls, leapQ: s.leapQ, gates: s.gates, cry: s.cry }); };
      for (let i = 0; i < sec / STEP; i++) {
        const beforeG = G, zb = zoneAt(P.x), cause0 = P.ledge ? 'ledge' : P.ride ? 'ride' : '';
        update(STEP);
        if (G !== beforeG) {
          out.deaths++; (out.dz = out.dz || []).push((zb ? zb.kind || zb.type : '-') + ':' + beforeG.cause + (cause0 ? '/' + cause0 : '') + '@' + Math.round(beforeG.dist));
          out.banked = Math.max(out.banked, beforeG.banked); out.dist = Math.max(out.dist, beforeG.dist); out.t = beforeG.t; keep(beforeG);
          if (opts.stopOnDeath) break; G.bots.skillDash = opts.dash !== false; G.bots.noLock = !!opts.noLock; G.bots.noPump = !!opts.noPump; G.bots.pumpAll = !!opts.pumpAll; G.bots.noLever = !!opts.noLever; G.bots.noTrJump = !!opts.noTrJump; G.bots.cryMiss = opts.cryMiss || 0; G.forceEvent = opts.force || ''; G.sim = true; if (opts.d) G.dOff = opts.d * 1600; if (opts.late) { G.dOff = 1600; G.events = 7; }
        }
        lastCause = '';
        out.minGap = Math.min(out.minGap, G.gap); out.maxBag = Math.max(out.maxBag, G.bagW); out.minAir = Math.min(out.minAir, P.air);
        if (G.surge === 2 && prevSurge !== 2) out.surges++; prevSurge = G.surge;
        out.t = G.t;
      }
      if (!out.deaths) { out.banked = G.banked; out.dist = G.dist; keep(G); }
      return out;
    },
    // pose sheet for checking the miner rig: cells = [{P:{...}, dead, deadT, y, onion, dt}], drawn into a fixed overlay canvas
    rigSheet(cells, o) {
      o = o || {}; const cw = o.cw || 160, ch = o.ch || 200, sc = o.sc || 1.3, cols = o.cols || cells.length, rows = Math.ceil(cells.length / cols);
      const keep = Object.assign({}, P);
      let ov = document.getElementById('rigSheet'); if (ov) ov.remove();
      ov = document.createElement('canvas'); ov.id = 'rigSheet'; ov.width = cols * cw; ov.height = rows * ch;
      ov.style.cssText = 'position:fixed;left:0;top:0;z-index:99;background:#6d737c;width:' + (o.w || cols * cw) + 'px';
      const g = ov.getContext('2d');
      cells.forEach((cell, i) => {
        const frames = cell.onion || 1, dtk = cell.dt || 0.03;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = (i % 2) ? '#7a8089' : '#6d737c'; ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = '#222'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, ch - 24); ctx.lineTo(cw, ch - 24); ctx.stroke();
        for (let k = 0; k < frames; k++) {
          Object.assign(P, keep, { grounded: true, zip: null, dashing: false, stumble: 0, throwT: 0, relT: 0, landT: 0, vy: 0 }, cell.P || {});
          const sp = P.gsp || speedNow(); P.ph += Math.PI * 2 * gaitFreq(sp) * dtk * k;
          ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = frames > 1 ? 0.4 : 1;
          const xo = frames > 1 ? (k - (frames - 1) / 2) * dtk * sp * sc : 0;   // onion skin: every frame moved by the distance run, so a planted foot must stay put
          ctx.translate(cw / 2 + xo, ch - 24 - (cell.y || 0) * sc); ctx.scale(sc * PS, sc * PS);
          drawRig(ctx.getTransform(), { dbg: 1, dead: cell.dead, deadT: cell.deadT, face: cell.face });
        }
        ctx.restore();
        g.drawImage(cv, 0, 0, cw, ch, (i % cols) * cw, ((i / cols) | 0) * ch, cw, ch);
      });
      Object.assign(P, keep); document.body.appendChild(ov); return ov.width + 'x' + ov.height;
    }
  };
  function postStepLite(dt) {
    const targetLead = camTargetLead();
    camLead = lerp(camLead || targetLead, targetLead, 1 - Math.pow(0.001, dt));
    camStep(dt);
    let tx = P.x - (VW / camZ) * camLead; const lc = loopCam(); if (lc) tx = lerp(tx, lc[0] - (VW / camZ) * 0.5, lc[1]);
    const ic = iceCam(); if (ic !== null) tx = ic;   // (as in postStep)
    camX = lerp(camX, tx, 1 - Math.pow(0.0005, dt)); if (ic === null) keepInView();
    shake = Math.max(0, shake - dt * 28);
  }
}
})();

