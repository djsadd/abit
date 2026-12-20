// Данные собраны с tau-edu.kz (декабрь 2026).
// grant — проходной балл на грант для выпускников школ (таблица 2025–2026),
// paid — минимальный балл для платного обучения.

const FIELDS = {
  business:   { color: '#FFC531' },
  law:        { color: '#8E9BFF' },
  it:         { color: '#3FB8E8' },
  creative:   { color: '#FF7A63' },
  humanities: { color: '#9BD36A' },
  service:    { color: '#F59BD0' },
  education:  { color: '#C9B8FF' }
};

const N = (ru, kk, en) => ({ ru, kk, en });

const PROGRAMS = {
  bachelor: [
    { code: '6B04101', f: 'business', name: N('Экономика', 'Экономика', 'Economics'), price: 1300000, grant: 118, paid: 55 },
    { code: '6B04102', f: 'business', name: N('Менеджмент', 'Менеджмент', 'Management'), price: 1300000, grant: 118, paid: 55 },
    { code: '6B04103', f: 'business', name: N('Учёт и аудит', 'Есеп және аудит', 'Accounting and Audit'), price: 1300000, grant: 120, paid: 55 },
    { code: '6B04104', f: 'business', name: N('Финансы', 'Қаржы', 'Finance'), price: 1300000, grant: 117, paid: 55 },
    { code: '6B04108', f: 'business', name: N('Маркетинг', 'Маркетинг', 'Marketing'), price: 1300000, grant: 114, paid: 55 },
    { code: '6B04201', f: 'law', name: N('Юриспруденция', 'Құқықтану', 'Law'), price: 1600000, grant: 119, paid: 75 },
    { code: '6B04202', f: 'law', name: N('Международное право', 'Халықаралық құқық', 'International Law'), price: 1400000, grant: 119, paid: 75 },
    { code: '6B04203', f: 'law', name: N('Цифровая юриспруденция', 'Цифрлық құқықтану', 'Digital Law'), price: 1400000, grant: 119, paid: 75 },
    { code: '6B04204', f: 'law', name: N('Правовое регулирование экономики', 'Экономиканы құқықтық реттеу', 'Legal Regulation of the Economy'), price: 1400000, grant: null, paid: 75 },
    { code: '6B06101', f: 'it', name: N('Информационные системы', 'Ақпараттық жүйелер', 'Information Systems'), price: 1400000, grant: 99, paid: 55 },
    { code: '6B06102', f: 'it', name: N('Вычислительная техника и программное обеспечение', 'Есептеу техникасы және бағдарламалық қамтамасыз ету', 'Computer Engineering and Software'), price: 1400000, grant: 99, paid: 55 },
    { code: '6B06103', f: 'it', name: N('Цифровой маркетинг', 'Цифрлық маркетинг', 'Digital Marketing'), price: 1400000, grant: 99, paid: 55 },
    { code: '6B02101', f: 'creative', name: N('Дизайн', 'Дизайн', 'Design'), price: 1400000, grant: 124, paid: 55 },
    { code: '6B02102', f: 'creative', name: N('Декоративное искусство и этнодизайн', 'Сәндік өнер және этнодизайн', 'Decorative Arts and Ethnodesign'), price: 1400000, grant: 124, paid: 55 },
    { code: '6B02103', f: 'creative', name: N('Режиссура', 'Режиссура', 'Directing'), price: 1400000, grant: 118, paid: 55 },
    { code: null, f: 'creative', name: N('Дизайн среды и интерьера', 'Орта және интерьер дизайны', 'Environmental and Interior Design'), price: 1400000, grant: 124, paid: 55 },
    { code: '6B02301', f: 'humanities', name: N('Переводческое дело', 'Аударма ісі', 'Translation Studies'), price: 1600000, grant: 126, paid: 55 },
    { code: '6B02302', f: 'humanities', name: N('Филология', 'Филология', 'Philology'), price: 1400000, grant: 120, paid: 55 },
    { code: '6B03101', f: 'humanities', name: N('Психология', 'Психология', 'Psychology'), price: 1600000, grant: 99, paid: 55 },
    { code: '6B11101', f: 'service', name: N('Туризм', 'Туризм', 'Tourism'), price: 1400000, grant: 115, paid: 55 },
    { code: '6B11102', f: 'service', name: N('Ресторанный и гостиничный бизнес', 'Мейрамхана және қонақ үй бизнесі', 'Restaurant and Hotel Business'), price: 1400000, grant: 110, paid: 55 }
  ],
  master: [
    { code: '7M01101 · 7M01102', f: 'education', name: N('Педагогика и психология', 'Педагогика және психология', 'Pedagogy and Psychology') },
    { code: '7M01104', f: 'education', name: N('Менеджмент в образовании', 'Білім берудегі менеджмент', 'Educational Management') },
    { code: '7M01702', f: 'humanities', name: N('Казахский язык и литература', 'Қазақ тілі мен әдебиеті', 'Kazakh Language and Literature') },
    { code: '7M04101 · 7M04111', f: 'business', name: N('Экономика', 'Экономика', 'Economics') },
    { code: '7M04102 · 7M04112', f: 'business', name: N('Менеджмент', 'Менеджмент', 'Management') },
    { code: '7M04103 · 7M04113', f: 'business', name: N('Учёт и аудит', 'Есеп және аудит', 'Accounting and Audit') },
    { code: '7M04104 · 7M04114', f: 'business', name: N('Финансы', 'Қаржы', 'Finance') },
    { code: '7M04105 · 7M04115', f: 'business', name: N('Государственное и местное управление', 'Мемлекеттік және жергілікті басқару', 'Public and Local Administration') },
    { code: '7M04108 · 7M04109', f: 'business', name: N('HR-менеджмент', 'HR-менеджмент', 'HR Management') },
    { code: '7M04109', f: 'business', name: N('Проектный менеджмент', 'Жобалық менеджмент', 'Project Management') },
    { code: '7M04201', f: 'law', name: N('Юриспруденция', 'Құқықтану', 'Law') },
    { code: '7M04203 · 7M04204', f: 'law', name: N('Комплаенс-служба', 'Комплаенс қызметі', 'Compliance') },
    { code: '7M06101 · 7M06102', f: 'it', name: N('Информационные системы', 'Ақпараттық жүйелер', 'Information Systems') },
    { code: '7M11101 · 7M11102', f: 'service', name: N('Туризм', 'Туризм', 'Tourism') },
    { code: '7M11103 · 7M11104', f: 'service', name: N('Ресторанный и гостиничный бизнес', 'Мейрамхана және қонақ үй бизнесі', 'Restaurant and Hotel Business') }
  ],
  phd: [
    { code: '8D04101', f: 'business', name: N('Экономика', 'Экономика', 'Economics') },
    { code: null, f: 'business', name: N('Финансы', 'Қаржы', 'Finance') },
    { code: '8D04102', f: 'business', name: N('Менеджмент', 'Менеджмент', 'Management') }
  ],
  mba: [
    { code: '7M04118', f: 'business', name: N('Business Management', 'Business Management', 'Business Management') }
  ]
};

const QUIZ = [
  {
    q: N('Как ты проводишь свободное время?', 'Бос уақытыңды қалай өткізесің?', 'How do you spend your free time?'),
    a: [
      { t: N('Рисую, снимаю и монтирую видео', 'Сурет саламын, видео түсіріп, монтаждаймын', 'Drawing, filming and editing videos'), f: ['creative'] },
      { t: N('Копаюсь в гаджетах и коде', 'Гаджеттер мен кодпен айналысамын', 'Tinkering with gadgets and code'), f: ['it'] },
      { t: N('Спорю и отстаиваю своё мнение', 'Пікірталасып, өз ойымды қорғаймын', 'Debating and defending my views'), f: ['law'] },
      { t: N('Путешествую и знакомлюсь с людьми', 'Саяхаттап, адамдармен танысамын', 'Travelling and meeting people'), f: ['service'] }
    ]
  },
  {
    q: N('Любимый предмет в школе?', 'Мектептегі сүйікті пәнің?', 'Favourite school subject?'),
    a: [
      { t: N('Математика', 'Математика', 'Maths'), f: ['business', 'it'] },
      { t: N('Основы права и история', 'Құқық негіздері және тарих', 'Law basics and history'), f: ['law'] },
      { t: N('Языки и литература', 'Тілдер мен әдебиет', 'Languages and literature'), f: ['humanities'] },
      { t: N('Рисование и труд', 'Бейнелеу өнері мен еңбек', 'Art and crafts'), f: ['creative'] }
    ]
  },
  {
    q: N('Какой проект тебе ближе?', 'Қай жоба саған жақын?', 'Which project appeals to you most?'),
    a: [
      { t: N('Открыть своё дело', 'Өз ісімді ашу', 'Starting my own business'), f: ['business'] },
      { t: N('Сделать мобильное приложение', 'Мобильді қосымша жасау', 'Building a mobile app'), f: ['it'] },
      { t: N('Открыть отель или турагентство', 'Қонақ үй немесе туристік агенттік ашу', 'Opening a hotel or travel agency'), f: ['service'] },
      { t: N('Помочь человеку разобраться в себе', 'Адамға өзін түсінуге көмектесу', 'Helping someone understand themselves'), f: ['humanities'] }
    ]
  },
  {
    q: N('Где ты видишь себя через 5 лет?', '5 жылдан кейін өзіңді қайда көресің?', 'Where do you see yourself in 5 years?'),
    a: [
      { t: N('В банке или крупной компании', 'Банкте немесе ірі компанияда', 'At a bank or a big company'), f: ['business'] },
      { t: N('В суде или юридической фирме', 'Сотта немесе заң фирмасында', 'In court or at a law firm'), f: ['law'] },
      { t: N('На съёмочной площадке или в студии', 'Түсірілім алаңында немесе студияда', 'On a film set or in a studio'), f: ['creative'] },
      { t: N('В международной команде, говоря на трёх языках', 'Үш тілде сөйлейтін халықаралық командада', 'On an international team, speaking three languages'), f: ['humanities', 'service'] }
    ]
  },
  {
    q: N('Что для тебя главное в работе?', 'Жұмыста сен үшін ең бастысы не?', 'What matters most to you at work?'),
    a: [
      { t: N('Цифры и порядок', 'Сандар мен тәртіп', 'Numbers and order'), f: ['business'] },
      { t: N('Справедливость', 'Әділдік', 'Fairness'), f: ['law'] },
      { t: N('Свобода творчества', 'Шығармашылық еркіндік', 'Creative freedom'), f: ['creative'] },
      { t: N('Новые технологии', 'Жаңа технологиялар', 'New technology'), f: ['it'] }
    ]
  }
];

const DOCS = {
  grant: ['d.edu', 'd.ent', 'd.id'],
  enroll: ['d.edu', 'd.ent', 'd.med', 'd.grantcert', 'd.photo', 'd.id', 'd.parent', 'd.vacc', 'd.military']
};
