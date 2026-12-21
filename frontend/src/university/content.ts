export const services = [
  ['https://tau.c-platonus.kz/', 'uni.platonus', 'screen'],
  ['https://tau-edu.kz/content/grafiki-raspisania', 'uni.schedule', 'clock'],
  ['https://tau-edu.kz/content/akademiceskij-kalendar', 'uni.calendar', 'calendar'],
  ['https://lib.tau-edu.kz/', 'uni.library', 'book'],
] as const

export const resources = {
  about: [
    ['https://tau-edu.kz/about', 'uni.history'],
    ['https://tau-edu.kz/management', 'uni.management'],
    ['https://tau-edu.kz/content/struktura-tau', 'uni.structure'],
    ['https://tau-edu.kz/content/normativnye-dokumenty-universiteta', 'uni.documents'],
    ['https://tau-edu.kz/content/akkreditacia-i-rejtingi', 'uni.ranking'],
  ],
  students: [
    ...services,
    ['https://mooc.tau-edu.kz/', 'uni.courses'],
    ['https://tau-edu.kz/content/kluby-po-interesam', 'uni.clubs'],
    ['/campus', 'nav.campus'],
    ['/campus#dorm', 'nav.dorm'],
  ],
  science: [
    ['https://tau-edu.kz/content/napravlenia-naucnoj-deatelnosti', 'uni.areas'],
    ['https://tau-edu.kz/content/naucnye-centry-i-laboratorii', 'uni.labs'],
    ['https://tau-edu.kz/content/naucno-issledovatelskaa-rabota-studentov', 'uni.research'],
    ['https://tau-edu.kz/content/molodym-ucenym', 'uni.young'],
  ],
  international: [
    ['https://tau-edu.kz/content/akademiceskaa-mobilnost-studentov-tau', 'uni.mobility'],
    ['https://tau-edu.kz/content/mezdunarodnye-stipendii', 'uni.scholarships'],
    ['https://tau-edu.kz/content/proekty-erasmus', 'uni.erasmus'],
  ],
} as const

export const stories = [
  {
    date: '2026-12-18', title: 'uni.integrity', photo: 'lecture',
    slug: 'chistaya-sessiya-akademicheskaya-chestnost-v-kontekste-printsipa-zakon-i-poryadok',
  },
  {
    date: '2026-12-15', title: 'uni.concert', photo: 'concert',
    slug: 'v-universitete-turan-astana-sostoyalsya-prazdnichnyy-kontsert-posvyashchennyy-35-letiyu-nezavisimosti-respubliki-kazakhstan',
  },
  {
    date: '2026-12-14', title: 'uni.tourism', photo: 'roundtable',
    slug: 'dialog-obrazovaniya-i-biznesa-uchenyye-i-praktiki-obsudili-perspektivy-razvitiya-obrazovatel-nykh-programm-v-sfere-turizma-i-gostepriimstva',
  },
] as const
