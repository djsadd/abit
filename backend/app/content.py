"""Контент для абитуриентов. Источник: tau-edu.kz (декабрь 2026).

Все тексты — на трёх языках: ru, kk, en. Чтобы обновить цены, сроки или
проходные баллы, правьте только этот файл.
"""

import re


def L(ru: str, kk: str, en: str) -> dict[str, str]:
    return {"ru": ru, "kk": kk, "en": en}


# Направления: ключ -> цвет и название
FIELDS = {
    "business": {"color": "#FFC531", "name": L("Бизнес и экономика", "Бизнес және экономика", "Business & economics")},
    "law": {"color": "#8E9BFF", "name": L("Право", "Құқық", "Law")},
    "it": {"color": "#3FB8E8", "name": L("IT и цифровые", "IT және цифрлық", "IT & digital")},
    "creative": {"color": "#FF7A63", "name": L("Дизайн и искусство", "Дизайн және өнер", "Design & arts")},
    "humanities": {"color": "#9BD36A", "name": L("Языки и психология", "Тілдер және психология", "Languages & psychology")},
    "service": {"color": "#F59BD0", "name": L("Туризм и сервис", "Туризм және сервис", "Tourism & hospitality")},
    "education": {"color": "#C9B8FF", "name": L("Образование", "Білім беру", "Education")},
}


def _slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def P(code, field, name, price=None, grant=None, paid=None):
    return {"slug": _slug(name["en"]), "code": code, "field": field, "name": name, "price": price, "grant": grant, "paid": paid}


# grant — проходной балл на грант для выпускников школ (таблица 2025–2026),
# paid — минимальный балл ЕНТ для платного обучения, price — ₸ в год (2026–2027).
PROGRAMS = {
    "bachelor": [
        P("6B04101", "business", L("Экономика", "Экономика", "Economics"), 1_300_000, 118, 55),
        P("6B04102", "business", L("Менеджмент", "Менеджмент", "Management"), 1_300_000, 118, 55),
        P("6B04103", "business", L("Учёт и аудит", "Есеп және аудит", "Accounting and Audit"), 1_300_000, 120, 55),
        P("6B04104", "business", L("Финансы", "Қаржы", "Finance"), 1_300_000, 117, 55),
        P("6B04108", "business", L("Маркетинг", "Маркетинг", "Marketing"), 1_300_000, 114, 55),
        P("6B04201", "law", L("Юриспруденция", "Құқықтану", "Law"), 1_600_000, 119, 75),
        P("6B04202", "law", L("Международное право", "Халықаралық құқық", "International Law"), 1_400_000, 119, 75),
        P("6B04203", "law", L("Цифровая юриспруденция", "Цифрлық құқықтану", "Digital Law"), 1_400_000, 119, 75),
        P("6B04204", "law", L("Правовое регулирование экономики", "Экономиканы құқықтық реттеу", "Legal Regulation of the Economy"), 1_400_000, None, 75),
        P("6B06101", "it", L("Информационные системы", "Ақпараттық жүйелер", "Information Systems"), 1_400_000, 99, 55),
        P("6B06102", "it", L("Вычислительная техника и программное обеспечение", "Есептеу техникасы және бағдарламалық қамтамасыз ету", "Computer Engineering and Software"), 1_400_000, 99, 55),
        P("6B06103", "it", L("Цифровой маркетинг", "Цифрлық маркетинг", "Digital Marketing"), 1_400_000, 99, 55),
        P("6B02101", "creative", L("Дизайн", "Дизайн", "Design"), 1_400_000, 124, 55),
        P("6B02102", "creative", L("Декоративное искусство и этнодизайн", "Сәндік өнер және этнодизайн", "Decorative Arts and Ethnodesign"), 1_400_000, 124, 55),
        P("6B02103", "creative", L("Режиссура", "Режиссура", "Directing"), 1_400_000, 118, 55),
        P(None, "creative", L("Дизайн среды и интерьера", "Орта және интерьер дизайны", "Environmental and Interior Design"), 1_400_000, 124, 55),
        P("6B02301", "humanities", L("Переводческое дело", "Аударма ісі", "Translation Studies"), 1_600_000, 126, 55),
        P("6B02302", "humanities", L("Филология", "Филология", "Philology"), 1_400_000, 120, 55),
        P("6B03101", "humanities", L("Психология", "Психология", "Psychology"), 1_600_000, 99, 55),
        P("6B11101", "service", L("Туризм", "Туризм", "Tourism"), 1_400_000, 115, 55),
        P("6B11102", "service", L("Ресторанный и гостиничный бизнес", "Мейрамхана және қонақ үй бизнесі", "Restaurant and Hotel Business"), 1_400_000, 110, 55),
    ],
    "master": [
        P("7M01101 / 7M01102", "education", L("Педагогика и психология", "Педагогика және психология", "Pedagogy and Psychology")),
        P("7M01104", "education", L("Менеджмент в образовании", "Білім берудегі менеджмент", "Educational Management")),
        P("7M01702", "humanities", L("Казахский язык и литература", "Қазақ тілі мен әдебиеті", "Kazakh Language and Literature")),
        P("7M04101 / 7M04111", "business", L("Экономика", "Экономика", "Economics")),
        P("7M04102 / 7M04112", "business", L("Менеджмент", "Менеджмент", "Management")),
        P("7M04103 / 7M04113", "business", L("Учёт и аудит", "Есеп және аудит", "Accounting and Audit")),
        P("7M04104 / 7M04114", "business", L("Финансы", "Қаржы", "Finance")),
        P("7M04105 / 7M04115", "business", L("Государственное и местное управление", "Мемлекеттік және жергілікті басқару", "Public and Local Administration")),
        P("7M04108 / 7M04109", "business", L("HR-менеджмент", "HR-менеджмент", "HR Management")),
        P("7M04109", "business", L("Проектный менеджмент", "Жобалық менеджмент", "Project Management")),
        P("7M04201", "law", L("Юриспруденция", "Құқықтану", "Law")),
        P("7M04203 / 7M04204", "law", L("Комплаенс-служба", "Комплаенс қызметі", "Compliance")),
        P("7M06101 / 7M06102", "it", L("Информационные системы", "Ақпараттық жүйелер", "Information Systems")),
        P("7M11101 / 7M11102", "service", L("Туризм", "Туризм", "Tourism")),
        P("7M11103 / 7M11104", "service", L("Ресторанный и гостиничный бизнес", "Мейрамхана және қонақ үй бизнесі", "Restaurant and Hotel Business")),
    ],
    "phd": [
        P("8D04101", "business", L("Экономика", "Экономика", "Economics")),
        P(None, "business", L("Финансы", "Қаржы", "Finance")),
        P("8D04102", "business", L("Менеджмент", "Менеджмент", "Management")),
    ],
    "mba": [
        P("7M04118", "business", L("Business Management", "Business Management", "Business Management")),
    ],
}

# Правила гранта ректора и скидок (tau-edu.kz/content/granty-universiteta-turan-astana)
RULES = {
    "rector_min": 110,
    "altyn_min": 100,
    "paid_min": 55,
    "paid_min_law": 75,
    "max_score": 140,
}

STEPS = [
    {"date": L("1 апреля – 25 августа", "1 сәуір – 25 тамыз", "1 April – 25 August"),
     "title": L("Приём документов", "Құжат қабылдау", "Document submission"),
     "text": L("Подай документы в приёмную комиссию лично или через онлайн-приёмную в Zoom.",
               "Құжаттарды қабылдау комиссиясына өзің немесе Zoom арқылы онлайн тапсыр.",
               "Submit documents in person or through the online admissions office on Zoom.")},
    {"date": L("до 5 июля", "5 шілдеге дейін", "By 5 July"),
     "title": L("Сертификаты SAT, ACT, IB", "SAT, ACT, IB сертификаттары", "SAT, ACT, IB certificates"),
     "text": L("Подай их, чтобы участвовать в конкурсе на грант.",
               "Грант конкурсына қатысу үшін оларды тапсыр.",
               "Submit them to compete for a grant.")},
    {"date": L("13 – 20 июля", "13 – 20 шілде", "13 – 20 July"),
     "title": L("Государственный грант", "Мемлекеттік грант", "State grant"),
     "text": L("Подай заявление на конкурс. Код TAU — 184.",
               "Конкурсқа өтініш бер. TAU коды — 184.",
               "Apply for the competition. TAU’s code is 184.")},
    {"date": L("до 20 июля", "20 шілдеге дейін", "By 20 July"),
     "title": L("IELTS 6.0 и выше", "IELTS 6.0 және жоғары", "IELTS 6.0 or higher"),
     "text": L("Освобождает от экзамена по английскому и приравнивается к 50 баллам ЕНТ.",
               "Ағылшын тілі емтиханынан босатады және ҰБТ-ның 50 балына теңестіріледі.",
               "Exempts you from the English exam and counts as 50 UNT points.")},
    {"date": L("10 – 25 августа", "10 – 25 тамыз", "10 – 25 August"),
     "title": L("Зачисление по гранту ректора", "Ректор гранты бойынша қабылдау", "Rector’s grant enrolment"),
     "text": L("Нужны договор, пакет документов и предоплата 30%. Заявку подай до 23 августа.",
               "Келісімшарт, құжаттар топтамасы және 30% алдын ала төлем қажет. Өтінімді 23 тамызға дейін бер.",
               "You need a contract, your documents and a 30% prepayment. Apply by 23 August.")},
    {"date": L("с 30 августа", "30 тамыздан бастап", "From 30 August"),
     "title": L("Заселение в общежитие", "Жатақханаға орналасу", "Dorm move-in"),
     "text": L("Приоритет у студентов на госгранте и иногородних первокурсников.",
               "Мемлекеттік грант иегерлері мен басқа қаладан келген бірінші курс студенттеріне басымдық.",
               "Priority goes to state-grant students and first-years from other cities.")},
]

GRANTS = [
    {"value": L("100%", "100%", "100%"),
     "title": L("«Алтын белгі» и ЕНТ от 100", "«Алтын белгі» және ҰБТ 100-ден бастап", "Altyn Belgi and UNT 100+"),
     "text": L("Скидка на все 4 года обучения.", "Барлық 4 оқу жылына жеңілдік.", "Discount for all 4 years of study.")},
    {"value": L("10–100%", "10–100%", "10–100%"),
     "title": L("Грант ректора, ЕНТ от 110", "Ректор гранты, ҰБТ 110-нан бастап", "Rector’s grant, UNT 110+"),
     "text": L("Скидка на первый год. На «Переводческое дело» — по IELTS от 7.0. Укажи TAU первым при подаче.",
               "Бірінші жылға жеңілдік. «Аударма ісіне» — IELTS 7.0-ден бастап. Өтінімде TAU-ды бірінші көрсет.",
               "Discount for the first year. Translation Studies requires IELTS 7.0+. List TAU first when you apply.")},
    {"value": L("100 / 50 / 30%", "100 / 50 / 30%", "100 / 50 / 30%"),
     "title": L("Призёрам олимпиад", "Олимпиада жүлдегерлеріне", "Olympiad winners"),
     "text": L("1–3 место — 100%, 4–6 место — 50%, 7–10 место — 30% на первый год.",
               "1–3 орын — 100%, 4–6 орын — 50%, 7–10 орын — 30%, бірінші жылға.",
               "1st–3rd place: 100%, 4th–6th: 50%, 7th–10th: 30% for the first year.")},
    {"value": L("Госгрант", "Мемгрант", "State"),
     "title": L("Государственный грант", "Мемлекеттік грант", "State grant"),
     "text": L("Конкурс по баллам ЕНТ, заявления — с 13 по 20 июля.",
               "ҰБТ балы бойынша конкурс, өтініштер 13–20 шілде аралығында.",
               "Competition by UNT score; applications 13–20 July.")},
]

DOCS = {
    "grant": [
        {"id": "edu", "text": L("Документ об образовании (оригинал и копия)", "Білімі туралы құжат (түпнұсқа және көшірме)", "School certificate (original and copy)")},
        {"id": "ent", "text": L("Сертификат ЕНТ", "ҰБТ сертификаты", "UNT certificate")},
        {"id": "id", "text": L("Копия удостоверения личности", "Жеке куәлік көшірмесі", "Copy of ID card")},
    ],
    "enroll": [
        {"id": "edu", "text": L("Документ об образовании (оригинал и копия)", "Білімі туралы құжат (түпнұсқа және көшірме)", "School certificate (original and copy)")},
        {"id": "ent", "text": L("Сертификат ЕНТ", "ҰБТ сертификаты", "UNT certificate")},
        {"id": "med", "text": L("Медицинская справка 075 и флюорография", "075 медициналық анықтама және флюорография", "Medical certificate 075 and chest X-ray")},
        {"id": "grantcert", "text": L("Свидетельство о гранте, если есть", "Грант куәлігі, бар болса", "Grant certificate, if you have one")},
        {"id": "photo", "text": L("8 фотографий 3×4", "3×4 өлшемді 8 фотосурет", "8 photos, 3×4 cm")},
        {"id": "id", "text": L("Копия удостоверения личности", "Жеке куәлік көшірмесі", "Copy of ID card")},
        {"id": "parent", "text": L("До 18 лет: копия удостоверения родителя или свидетельства о рождении", "18 жасқа дейін: ата-ананың жеке куәлігінің немесе туу туралы куәліктің көшірмесі", "Under 18: copy of a parent’s ID or your birth certificate")},
        {"id": "vacc", "text": L("Копия прививочной карты 063", "063 екпе картасының көшірмесі", "Copy of vaccination card 063")},
        {"id": "military", "text": L("Для юношей: копия приписного свидетельства или военного билета", "Ер балаларға: тіркеу куәлігінің немесе әскери билеттің көшірмесі", "Young men: copy of military registration certificate or military ID")},
    ],
    "rules_url": "https://tau-edu.kz/media/docs/6a357aa05dde53.40492642.pdf",
}

DORMS = [
    {"price": "45 000", "share": 64, "phone": "+7 702 314 65 85",
     "title": L("Студенческое общежитие", "Студенттік жатақхана", "Student dormitory"),
     "text": L("5 минут пешком. 3–6 человек в комнате. Иногородним первокурсникам — в приоритете.",
               "Жаяу 5 минут. Бөлмеде 3–6 адам. Басқа қаладан келген бірінші курс студенттеріне басымдық.",
               "5 minutes’ walk. 3–6 people per room. Priority for first-years from other cities.")},
    {"price": "45 000", "share": 64, "phone": "+7 702 314 65 85",
     "title": L("На территории университета", "Университет аумағында", "On campus"),
     "text": L("Комнаты на 2–4 человека, общий санузел.", "2–4 адамдық бөлмелер, ортақ санитарлық торап.", "Rooms for 2–4, shared bathroom.")},
    {"price": "35–40 000", "share": 54, "phone": "+7 702 314 65 85",
     "title": L("Только для девушек", "Тек қыздарға", "Women only"),
     "text": L("3 минуты пешком. Комнаты на 4 человека, свой санузел.", "Жаяу 3 минут. 4 адамдық бөлмелер, жеке санитарлық торап.", "3 minutes’ walk. Rooms for 4 with a private bathroom.")},
    {"price": "55–70 000", "share": 100, "phone": "+7 702 799 70 30",
     "title": L("Кампус TAU HOUSE", "TAU HOUSE кампусы", "TAU HOUSE campus"),
     "text": L("Ул. Степана Разина, 26/1, правый берег. 2–4 человека, в каждой комнате санузел и холодильник.",
               "Степан Разин к-сі, 26/1, оң жағалау. 2–4 адам, әр бөлмеде санитарлық торап пен тоңазытқыш бар.",
               "26/1 Stepan Razin St, right bank. 2–4 per room, each with its own bathroom and fridge.")},
]

WHY = [
    {"title": L("Международные аккредитации", "Халықаралық аккредитациялар", "International accreditation"),
     "text": L("ACQUIN (Германия) — до 30 сентября 2029 года. IQAA (EQAR) — до 8 декабря 2028 года.",
               "ACQUIN (Германия) — 2029 жылғы 30 қыркүйекке дейін. IQAA (EQAR) — 2028 жылғы 8 желтоқсанға дейін.",
               "ACQUIN (Germany) until 30 September 2029. IQAA (EQAR) until 8 December 2028.")},
    {"title": L("Учёба за рубежом", "Шетелде оқу", "Study abroad"),
     "text": L("Академическая мобильность в вузы Польши, Испании, Италии, Болгарии, Турции, Венгрии, Румынии и Китая.",
               "Польша, Испания, Италия, Болгария, Түркия, Венгрия, Румыния және Қытай университеттеріне академиялық ұтқырлық.",
               "Exchange programs with universities in Poland, Spain, Italy, Bulgaria, Turkey, Hungary, Romania and China.")},
    {"title": L("Практика и работа", "Тәжірибе және жұмыс", "Internships and jobs"),
     "text": L("Практика и помощь с трудоустройством в национальных компаниях Казахстана.",
               "Қазақстанның ұлттық компанияларында тәжірибе және жұмысқа орналасуға көмек.",
               "Internships and job placement help at Kazakhstan’s national companies.")},
    {"title": L("Свой стартап", "Өз стартабың", "Your own startup"),
     "text": L("Бизнес-инкубатор StartupUniver помогает запустить первый проект.",
               "StartupUniver бизнес-инкубаторы алғашқы жобаңды іске қосуға көмектеседі.",
               "The StartupUniver incubator helps you launch your first project.")},
    {"title": L("Жизнь после пар", "Сабақтан кейінгі өмір", "Life after class"),
     "text": L("Театральная студия, дебатный клуб, КВН и лаборатории.",
               "Театр студиясы, дебат клубы, КВН және зертханалар.",
               "Theatre studio, debate club, KVN comedy league and labs.")},
]

FACTS = [
    {"value": L("1998", "1998", "1998"), "label": L("год основания", "құрылған жылы", "year founded")},
    {"value": L("20 000+", "20 000+", "20 000+"), "label": L("выпускников", "түлек", "graduates")},
    {"value": L("21", "21", "21"), "label": L("программа бакалавриата", "бакалавриат бағдарламасы", "bachelor’s programs")},
    {"value": L("№ 5", "5-орын", "No. 5"),
     "label": L("место среди гуманитарно-экономических вузов Казахстана, 2025",
                "Қазақстанның гуманитарлық-экономикалық ЖОО арасында, 2025",
                "among Kazakhstan’s humanities and economics universities, 2025")},
]

CONTACTS = {
    "address": L("Астана, ул. Ыкылас Дукенулы, 29 (в 2ГИС — 29а), корпус «А»",
                 "Астана қ., Ықылас Дүкенұлы к-сі, 29 (2ГИС-те — 29а), «А» корпусы",
                 "29 Ykylas Dukenuly St (29a in 2GIS), Building A, Astana"),
    "hours": L("Будни 9:00–18:00, обед 13:00–14:00. С 20 июня по 25 августа — ещё и выходные 10:00–15:00.",
               "Жұмыс күндері 9:00–18:00, түскі үзіліс 13:00–14:00. 20 маусым – 25 тамыз аралығында демалыс күндері де 10:00–15:00.",
               "Weekdays 9:00–18:00, lunch 13:00–14:00. From 20 June to 25 August also weekends 10:00–15:00."),
    "email": "admissions@tau-edu.kz",
    "groups": [
        {"title": L("Приёмная комиссия", "Қабылдау комиссиясы", "Admissions office"),
         "phones": ["+7 702 720 73 97", "+7 700 139 51 10", "8 7172 644 310 (1022)"]},
        {"title": L("Бакалавриат", "Бакалавриат", "Bachelor’s"),
         "phones": ["+7 702 912 39 97", "+7 747 911 55 28", "+7 777 038 21 52", "+7 701 158 89 24"]},
        {"title": L("Магистратура и докторантура", "Магистратура және докторантура", "Master’s and PhD"),
         "phones": ["+7 702 912 39 97", "+7 700 139 51 10"]},
    ],
    "links": {
        "telegram": "https://t.me/tau_admission_bot",
        "instagram": "https://instagram.com/tau_edu.kz",
        "youtube": "https://www.youtube.com/channel/UCqnRq2ISMcTG7HF60n0LXdA",
        "facebook": "https://www.facebook.com/turan.astana",
        "zoom": "https://tau-edu.kz/content/virtualnaa-priemnaa-komissia-2",
        "map": "https://2gis.kz/astana/search/%D0%A2%D1%83%D1%80%D0%B0%D0%BD-%D0%90%D1%81%D1%82%D0%B0%D0%BD%D0%B0",
        "site": "https://tau-edu.kz/",
    },
}


def Q(q, answers):
    return {"q": q, "answers": [{"text": t, "fields": f} for t, f in answers]}


QUIZ = [
    Q(L("Как ты проводишь свободное время?", "Бос уақытыңды қалай өткізесің?", "How do you spend your free time?"), [
        (L("Рисую, снимаю и монтирую видео", "Сурет саламын, видео түсіріп, монтаждаймын", "Drawing, filming and editing videos"), ["creative"]),
        (L("Копаюсь в гаджетах и коде", "Гаджеттер мен кодпен айналысамын", "Tinkering with gadgets and code"), ["it"]),
        (L("Спорю и отстаиваю своё мнение", "Пікірталасып, өз ойымды қорғаймын", "Debating and defending my views"), ["law"]),
        (L("Путешествую и знакомлюсь с людьми", "Саяхаттап, адамдармен танысамын", "Travelling and meeting people"), ["service"]),
    ]),
    Q(L("Любимый предмет в школе?", "Мектептегі сүйікті пәнің?", "Favourite school subject?"), [
        (L("Математика", "Математика", "Maths"), ["business", "it"]),
        (L("Основы права и история", "Құқық негіздері және тарих", "Law basics and history"), ["law"]),
        (L("Языки и литература", "Тілдер мен әдебиет", "Languages and literature"), ["humanities"]),
        (L("Рисование и труд", "Бейнелеу өнері мен еңбек", "Art and crafts"), ["creative"]),
    ]),
    Q(L("Какой проект тебе ближе?", "Қай жоба саған жақын?", "Which project appeals to you most?"), [
        (L("Открыть своё дело", "Өз ісімді ашу", "Starting my own business"), ["business"]),
        (L("Сделать мобильное приложение", "Мобильді қосымша жасау", "Building a mobile app"), ["it"]),
        (L("Открыть отель или турагентство", "Қонақ үй немесе туристік агенттік ашу", "Opening a hotel or travel agency"), ["service"]),
        (L("Помочь человеку разобраться в себе", "Адамға өзін түсінуге көмектесу", "Helping someone understand themselves"), ["humanities"]),
    ]),
    Q(L("Где ты видишь себя через 5 лет?", "5 жылдан кейін өзіңді қайда көресің?", "Where do you see yourself in 5 years?"), [
        (L("В банке или крупной компании", "Банкте немесе ірі компанияда", "At a bank or a big company"), ["business"]),
        (L("В суде или юридической фирме", "Сотта немесе заң фирмасында", "In court or at a law firm"), ["law"]),
        (L("На съёмочной площадке или в студии", "Түсірілім алаңында немесе студияда", "On a film set or in a studio"), ["creative"]),
        (L("В международной команде, говоря на трёх языках", "Үш тілде сөйлейтін халықаралық командада", "On an international team, speaking three languages"), ["humanities", "service"]),
    ]),
    Q(L("Что для тебя главное в работе?", "Жұмыста сен үшін ең бастысы не?", "What matters most to you at work?"), [
        (L("Цифры и порядок", "Сандар мен тәртіп", "Numbers and order"), ["business"]),
        (L("Справедливость", "Әділдік", "Fairness"), ["law"]),
        (L("Свобода творчества", "Шығармашылық еркіндік", "Creative freedom"), ["creative"]),
        (L("Новые технологии", "Жаңа технологиялар", "New technology"), ["it"]),
    ]),
]
