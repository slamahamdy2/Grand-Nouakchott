// ثلاث لغات: النص العربي هو المفتاح، والترجمة تُطبَّق على ما يظهر في الصفحة
export const LANGS = ['ar', 'fr', 'en']
const saved = localStorage.getItem('gn-lang') ?? navigator.language?.slice(0, 2)
export const lang = LANGS.includes(saved) ? saved : 'ar'
export function setLang(next) { localStorage.setItem('gn-lang', next); location.reload() }

// [العربية، الفرنسية، الإنجليزية]
const TEXT = [
  // صفحة البداية
  ['الرئيسية', 'Accueil', 'Home'], ['المميزات', 'Atouts', 'Features'], ['المشاهد', 'Scènes', 'Gallery'], ['الترتيب', 'Classement', 'Leaderboard'], ['صوّت لنا', 'Votez', 'Vote for us'], ['صوّت', 'Voter', 'Vote'],
  ['الصوت', 'Son', 'Sound'], ['الإعدادات', 'Réglages', 'Settings'], ['إغلاق', 'Fermer', 'Close'], ['حركة الكاميرا', 'Mouvement de caméra', 'Camera motion'], ['انزل', 'Descendre', 'Scroll down'], ['اللغة', 'Langue', 'Language'],
  ['گراند', 'Grand', 'Grand'], ['نواكشوط', 'Nouakchott', 'Nouakchott'], ['يومك في نواكشوط، مغامرة بلا حدود.', 'Votre journée à Nouakchott. Une aventure sans limites.', 'Your day in Nouakchott. An adventure without limits.'],
  ['ابدأ مغامرتك', "Commencer l'aventure", 'Start your adventure'], ['استكشف اللعبة', 'Explorer le jeu', 'Explore the game'], ['العب', 'Jouer', 'Play'], ['نبني المدينة...', 'Construction de la ville...', 'Building the city...'],
  ['جهازك لا يدعم العرض ثلاثي الأبعاد، لكن بقية الصفحة تعمل.', "Votre appareil ne gère pas la 3D, mais le reste de la page fonctionne.", "Your device can't show 3D, but the rest of the page works."],
  ['مدينة تعيشها، لا تشاهدها', 'Une ville à vivre, pas à regarder', "A city you live in, not just watch"],
  ['عالم مفتوح', 'Monde ouvert', 'Open world'], ['تجوّل في نواكشوط من المنزل إلى المعهد.', "Parcourez Nouakchott, de la maison à l'institut.", 'Roam Nouakchott from home to campus.'],
  ['أماكن تعرفها', 'Des lieux familiers', 'Places you know'], ['SupNum والمدارس والبنوك والمجمعات.', 'SupNum, les écoles, les banques et les centres commerciaux.', 'SupNum, schools, banks and malls.'],
  ['شخصيات حيّة', 'Personnages vivants', 'Living characters'], ['مارة وباعة ولاعبون حقيقيون معك.', 'Passants, vendeurs et vrais joueurs avec vous.', 'Passers-by, vendors and real players with you.'],
  ['مهمات يومية', 'Missions du jour', 'Daily missions'], ['البيس، المحاضرة، السوق، والأتاي.', 'Le bus, le cours, le marché et le thé.', 'The bus, the lecture, the market and the tea.'],
  ['هوية موريتانية', 'Identité mauritanienne', 'Mauritanian identity'], ['الدراعة والملحفة والخيمة.', 'La daraa, la melhfa et la khaïma.', 'The daraa, the melhfa and the tent.'],
  ['استكشاف', 'Exploration', 'Exploration'], ['خريطة ورادار وزوايا لم ترها.', 'Carte, radar et recoins inédits.', 'Map, radar and unseen corners.'],
  ['غرفة الفوضى', 'La chambre en désordre', 'The messy room'], ['جبل من الملابس، وأنت والهاتف.', 'Une montagne de linge, vous et le téléphone.', 'A mountain of clothes, you and your phone.'],
  ['ستة منبهات فائتة', 'Six alarmes ratées', 'Six missed alarms'], ['اضغط المنبه لتشغّله أو توقفه.', 'Touchez une alarme pour l’activer ou la couper.', 'Tap an alarm to turn it on or off.'],
  ['مراجعة بالدموع', 'Réviser en pleurant', 'Studying in tears'], ['دفتر وآلة حاسبة وامتحان غداً.', 'Cahier, calculatrice et examen demain.', 'Notebook, calculator, exam tomorrow.'],
  ['قاوم النعاس', 'Résistez au sommeil', 'Fight the sleep'], ['المحاضرة طويلة وعيناك أثقل.', 'Le cours est long, vos paupières plus lourdes.', 'The lecture is long, your eyes heavier.'],
  ['البيس المزدحم', 'Le bus bondé', 'The crowded bus'], ['تمسّك جيداً.', 'Tenez-vous bien.', 'Hold on tight.'],
  ['المنزل', 'La maison', 'Home'], ['سرير وتسريحة وطاولة.', 'Un lit, une coiffeuse et une table.', 'A bed, a dresser and a table.'],
  ['المعهد العالي للرقمنة', 'Institut Supérieur du Numérique', 'Higher Institute of Digital Technology'], ['SupNum كما تعرفه.', 'SupNum tel que vous le connaissez.', 'SupNum as you know it.'],
  ['سوق العاصمة', 'Le marché de la capitale', 'The capital market'], ['فاوض قبل أن تدفع.', 'Négociez avant de payer.', 'Haggle before you pay.'],
  ['المدينة', 'La ville', 'The city'], ['سيارات وعربات ومارة.', 'Voitures, charrettes et passants.', 'Cars, carts and people.'],
  ['نواكشوط ليلاً', 'Nouakchott la nuit', 'Nouakchott by night'], ['أضواء الشارع والسماء.', 'Les lampadaires et le ciel.', 'Street lights and the sky.'],
  ['أفضل الأيام', 'Les meilleures journées', 'Best days'], ['نتائج حقيقية مباشرة من Supabase.', 'Résultats réels, en direct de Supabase.', 'Real results, live from Supabase.'],
  ['جارٍ التحميل...', 'Chargement...', 'Loading...'], ['الترتيب غير متاح الآن.', 'Classement indisponible pour le moment.', 'Leaderboard unavailable right now.'],
  ['لا توجد نتائج بعد. كن أول من يكمل يومه.', 'Aucun résultat. Soyez le premier à finir sa journée.', 'No results yet. Be the first to finish a day.'],
  ['صوتك يجعل هذه المغامرة حقيقة.', 'Votre vote peut faire naître cette aventure.', 'Your Vote Can Make This Adventure Real.'],
  ['اكتشف نواكشوط من زاوية أخرى، وادعم مشروعاً يحوّل الحياة الموريتانية اليومية إلى تجربة ثلاثية الأبعاد.', 'Découvrez Nouakchott autrement et soutenez un projet qui transforme le quotidien mauritanien en expérience 3D interactive.', 'Discover Nouakchott through a different perspective. Support a project that transforms everyday Mauritanian life into an interactive 3D experience.'],
  ['صوّت للمشروع', 'Voter pour le projet', 'Vote for the project'], ['رابط التصويت يُضاف حين يعلنه المنظمون.', "Le lien de vote sera ajouté dès son annonce par les organisateurs.", 'The voting link will be added once the organisers announce it.'], ['نراكم في شوارع نواكشوط.', 'Rendez-vous dans les rues de Nouakchott.', 'See you in the streets of Nouakchott.'],
  // اللعبة
  ['گراند نواكشوط', 'Grand Nouakchott', 'Grand Nouakchott'], ['يوم طالب في العاصمة. المحاضرة تبدأ', 'Une journée d’étudiant. Le cours commence à', "A student's day. The lecture starts at"],
  ['امرأة', 'Femme', 'Woman'], ['رجل', 'Homme', 'Man'], ['لون الدراعة', 'Couleur de la daraa', 'Daraa colour'], ['لون الملحفة', 'Couleur de la melhfa', 'Melhfa colour'], ['الصبغة', 'Motif', 'Pattern'],
  ['أبيض', 'Blanc', 'White'], ['أزرق فاتح', 'Bleu clair', 'Light blue'], ['أزرق', 'Bleu', 'Blue'], ['أزرق غامق', 'Bleu foncé', 'Dark blue'], ['سماوي', 'Ciel', 'Sky'], ['وردي', 'Rose', 'Pink'], ['خوخي', 'Pêche', 'Peach'], ['نعناعي', 'Menthe', 'Mint'], ['ليلكي', 'Lilas', 'Lilac'], ['ليموني', 'Citron', 'Lemon'],
  ['سادة', 'Uni', 'Plain'], ['خنط دوائر', 'Cercles', 'Circles'], ['خنط أمواج', 'Vagues', 'Waves'],
  ['اسمك', 'Votre nom', 'Your name'], ['ابدأ اليوم', 'Commencer la journée', 'Start the day'], ['ترتيب اللاعبين', 'Classement des joueurs', 'Player leaderboard'], ['اخرج من المنزل', 'Sortir de la maison', 'Leave the house'],
  ['تمت المهمة', 'Mission accomplie', 'Mission complete'], ['مهمة جديدة', 'Nouvelle mission', 'New mission'], ['استيقظ', 'Réveillez-vous', 'Wake up'], ['شيء ما ليس على ما يرام...', 'Quelque chose cloche...', 'Something is not right...'],
  ['يا ويلي! فاتتني كل المنبهات', 'Oh non ! J’ai raté toutes les alarmes', 'Oh no! I slept through every alarm'], ['المحاضرة 08:15', 'Cours à 08:15', 'Lecture at 08:15'], ['أوصل أختك ثم الحق بالبيس', 'Déposez votre sœur, puis attrapez le bus', 'Drop off your sister, then catch the bus'],
  ['مقعد في البيس', 'Une place dans le bus', 'A seat on the bus'], ['واقف في الزحام', 'Debout dans la foule', 'Standing in the crowd'], ['استرح قليلاً', 'Reposez-vous un peu', 'Rest a little'], ['تمسّك جيداً', 'Tenez-vous bien', 'Hold on tight'],
  ['المحاضرة', 'Le cours', 'The lecture'], ['لا تنم أمام الأستاذ', 'Ne dormez pas devant le prof', "Don't doze off in class"], ['النعاس يغلبك...', 'Le sommeil vous gagne...', 'Sleep is winning...'],
  ['اضغط لتبقى مستيقظاً حتى تنتهي المحاضرة.', 'Appuyez pour rester éveillé jusqu’à la fin du cours.', 'Tap to stay awake until the lecture ends.'], ['استيقظ!', 'Réveillez-vous !', 'Wake up!'],
  ['ما قاعدة البيانات داخل Supabase؟', 'Quelle base de données est dans Supabase ?', 'Which database is inside Supabase?'], ['ماذا يحمي صفوف الجدول من العبث؟', 'Qu’est-ce qui protège les lignes d’une table ?', 'What protects the rows of a table?'], ['كيف يرى اللاعبون بعضهم مباشرة؟', 'Comment les joueurs se voient-ils en direct ?', 'How do players see each other live?'], ['الطابعة', 'L’imprimante', 'The printer'], ['البريد', 'La poste', 'The mail'],
  ['راجع قبل النوم', 'Révisez avant de dormir', 'Review before bed'], ['وصلت إلى المنزل', 'Vous êtes rentré', 'You are home'], ['راجع دروسك قبل النوم', 'Révisez vos cours avant de dormir', 'Review your lessons before bed'], ['المراجعة', 'Révision', 'Study time'], ['ثلاثة أسئلة ثم النوم', 'Trois questions, puis au lit', 'Three questions, then bed'], ['إجابة صحيحة', 'Bonne réponse', 'Correct'], ['ليلة سعيدة', 'Bonne nuit', 'Good night'], ['لا تنس المنبه هذه المرة', 'N’oubliez pas le réveil cette fois', "Don't forget the alarm this time"],
  ['أوصل أختك الصغيرة إلى المدرسة', 'Emmenez votre petite sœur à l’école', 'Take your little sister to school'], ['توجّه إلى موقف البيس', 'Allez à l’arrêt de bus', 'Go to the bus stop'], ['ادخل المعهد قبل 08:15', 'Entrez à l’institut avant 08:15', 'Get inside before 08:15'], ['اشترِ لوازم الأتاي من السوق', 'Achetez de quoi faire le thé au marché', 'Buy tea supplies at the market'], ['أعدّ الأتاي لضيوف العائلة', 'Préparez le thé pour les invités', 'Make tea for the family guests'], ['عُد إلى المنزل للمراجعة', 'Rentrez réviser', 'Head home to study'],
  ['دخلت أختك المدرسة', 'Votre sœur est à l’école', 'Your sister is at school'], ['الآن إلى موقف البيس', 'Maintenant, l’arrêt de bus', 'Now to the bus stop'], ['كيف تذهب إلى المعهد؟', 'Comment aller à l’institut ?', 'How will you get there?'],
  ['البيس', 'Bus', 'Bus'], ['رخيص، لكن المقاعد قليلة', 'Pas cher, mais peu de places', 'Cheap, but few seats'], ['تاكسي', 'Taxi', 'Taxi'], ['مقعد مضمون وبلا انتظار', 'Place assurée, sans attente', 'Guaranteed seat, no waiting'],
  ['البيس يقترب', 'Le bus arrive', 'The bus is coming'], ['اضغط حالما يظهر الزر الأخضر لتسبق إلى المقعد.', 'Appuyez dès que le bouton devient vert pour avoir une place.', 'Tap as soon as the button turns green to grab a seat.'], ['انتظر', 'Attendez', 'Wait'], ['اقفز إلى المقعد', 'Foncez sur la place', 'Grab the seat'],
  ['جلست', 'Assis', 'Seated'], ['وقفت', 'Debout', 'Stood'], ['بقيت واقفاً', 'Vous restez debout', 'You are standing'], ['مقعد قرب النافذة', 'Une place près de la fenêtre', 'A window seat'], ['وصلت في الوقت', 'À l’heure', 'On time'], ['وصلت متأخراً', 'En retard', 'Late'],
  ['غضب البائع', 'Le vendeur s’est fâché', 'The seller got angry'], ['تم الشراء', 'Achat conclu', 'Purchased'], ['سكر وأتاي ونعناع', 'Sucre, thé et menthe', 'Sugar, tea and mint'], ['أوقية', 'MRU', 'MRU'], ['أشتري بسعره', 'Acheter à ce prix', 'Buy at this price'],
  ['«لا والله، هذا لا يأتي برأس المال.»', '« Non, ça ne couvre même pas mon prix. »', '"No way, that does not even cover my cost."'], ['«خلاص، نقصت لك شيئاً.»', '« D’accord, je baisse un peu. »', '"Fine, I will lower it a bit."'], ['«هذا أحسن أتاي في السوق.»', '« C’est le meilleur thé du marché. »', '"The best tea in the market."'],
  ['صبّ حين يمر المؤشر في الوسط لتصنع رغوة جيدة.', 'Versez quand le curseur passe au centre pour une belle mousse.', 'Pour when the marker is in the middle for good foam.'], ['صبّ', 'Verser', 'Pour'], ['رغوة ممتازة', 'Mousse parfaite', 'Perfect foam'], ['مقبول', 'Correct', 'Not bad'], ['انسكب الأتاي', 'Le thé a débordé', 'You spilled the tea'], ['الأتاي', 'Le thé', 'Tea'],
  ['انتهى يومك', 'Votre journée est finie', 'Your day is over'], ['نقطة', 'points', 'points'], ['الوصول إلى المعهد', 'Arrivée à l’institut', 'Arrival'], ['المقعد', 'Place', 'Seat'], ['الباقي في الجيب', 'Reste en poche', 'Money left'], ['الدراسة والمراجعة', 'Études et révision', 'Study'],
  ['لم تُحفظ النتيجة. تحقق من الاتصال.', 'Résultat non enregistré. Vérifiez la connexion.', 'Score not saved. Check your connection.'], ['تحدَّ أصدقاءك', 'Défiez vos amis', 'Challenge your friends'], ['يوم جديد', 'Nouvelle journée', 'New day'], ['لا توجد نتائج بعد. كن الأول.', 'Aucun résultat. Soyez le premier.', 'No results yet. Be the first.'], ['رجوع', 'Retour', 'Back'],
  ['تخرج الآن ويضيع يومك. متأكد؟', 'Quitter maintenant fait perdre votre journée. Continuer ?', 'Leaving now loses your day. Are you sure?'],
  ['الساعة', 'Heure', 'Time'], ['الجيب', 'Poche', 'Wallet'], ['الحاضرون', 'En ligne', 'Online'], ['الخريطة', 'Carte', 'Map'], ['تقريب', 'Zoom avant', 'Zoom in'], ['تبعيد', 'Zoom arrière', 'Zoom out'],
]

const col = lang === 'fr' ? 1 : 2
const WORDS = new Map(TEXT.map((row) => [row[0], row[col]]))
const L = (fr, en) => (lang === 'fr' ? fr : en)

// النصوص التي تتغيّر أرقامها وأسماؤها
const PATTERNS = [
  [/^(\d+) أوقية$/, (m) => `${m[1]} MRU`],
  [/^(\d+) من (\d+)$/, (m) => `${m[1]} / ${m[2]}`],
  [/^رصيدك (\d+) من (\d+)$/, (m) => L(`Votre score : ${m[1]} / ${m[2]}`, `Your score: ${m[1]} / ${m[2]}`)],
  [/^تركيزك (\d+) من (\d+)$/, (m) => L(`Concentration : ${m[1]} / ${m[2]}`, `Focus: ${m[1]} / ${m[2]}`)],
  [/^الصحيح: (.+)$/, (m) => L(`Réponse : ${tr(m[1])}`, `Answer: ${tr(m[1])}`)],
  [/^الزحام أخّرك (\d+) دقائق$/, (m) => L(`La foule vous a retardé de ${m[1]} minutes`, `The crowd cost you ${m[1]} minutes`)],
  [/^الساعة (.+)\. بعد المحاضرة: إلى السوق$/, (m) => L(`Il est ${m[1]}. Après le cours : le marché`, `It is ${m[1]}. After class: the market`)],
  [/^سكر وأتاي ونعناع بـ (\d+) أوقية$/, (m) => L(`Sucre, thé et menthe pour ${m[1]} MRU`, `Sugar, tea and mint for ${m[1]} MRU`)],
  [/^الكأس (الأول|الثاني|الثالث)$/, (m) => { const i = ['الأول', 'الثاني', 'الثالث'].indexOf(m[1]); return L(`Verre ${i + 1}`, `Glass ${i + 1}`) }],
  [/^يومك يا (.*)$/, (m) => L(`Votre journée, ${m[1]}`, `Your day, ${m[1]}`)],
  [/^منبه (.+)$/, (m) => L(`Alarme ${m[1]}`, `Alarm ${m[1]}`)],
]

export function tr(text) {
  if (lang === 'ar') return text
  const key = text.trim()
  if (!/[ء-ي]/.test(key)) return text
  const dot = key.endsWith('.') && !WORDS.has(key)
  let out = WORDS.get(dot ? key.slice(0, -1) : key)
  if (out && dot) out += '.'
  if (!out) for (const [re, make] of PATTERNS) { const m = key.match(re); if (m) { out = make(m); break } }
  return out ? text.replace(key, () => out) : text
}

const ATTRS = ['placeholder', 'aria-label']
function apply(node) {
  if (node.nodeType === 3) { const next = tr(node.nodeValue); if (next !== node.nodeValue) node.nodeValue = next; return }
  if (node.nodeType !== 1) return
  for (const a of ATTRS) { const v = node.getAttribute(a); if (v) { const next = tr(v); if (next !== v) node.setAttribute(a, next) } }
  node.childNodes.forEach(apply)
}

document.documentElement.lang = lang
document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
if (lang !== 'ar') {
  document.title = 'Grand Nouakchott'
  apply(document.body)
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(apply)
      else apply(m.target)
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS })
}

export function languageButtons(parent) {
  const box = document.createElement('div')
  box.className = 'langs'
  for (const code of LANGS) {
    const b = document.createElement('button')
    b.type = 'button'; b.textContent = code === 'ar' ? 'ع' : code.toUpperCase()
    b.setAttribute('aria-pressed', String(code === lang))
    b.onclick = () => setLang(code)
    box.appendChild(b)
  }
  parent.appendChild(box)
  return box
}
