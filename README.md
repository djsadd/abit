# TAU — сайт для абитуриентов

Лендинг для поступающих в Университет «Туран-Астана» на русском, казахском и английском языках.

- **frontend/**: React 19, TypeScript, Vite, i18next, motion (анимации), canvas-confetti.
- **backend/**: FastAPI и SQLite. Отдаёт контент и принимает заявки на консультацию.
- **docker-compose.yml**: nginx отдаёт фронт и проксирует `/api` на бэкенд.
- **prototype/**: первая статическая версия, для истории.

## Запуск в Docker

```bash
cp .env.example .env        # впишите ADMIN_TOKEN
docker compose up -d --build
```

Сайт: http://localhost:8080. Заявки: http://localhost:8080/admin (вход по `ADMIN_TOKEN`).
Документация API: http://localhost:8080/api/docs.

Заявки хранятся в docker-томе `leads`. Команда `docker compose down -v` удалит их вместе с томом.

## Разработка

```bash
# бэкенд, порт 8000
cd backend
python -m venv .venv
.venv/Scripts/pip install -r requirements-dev.txt     # на Linux/macOS: .venv/bin/pip
ADMIN_TOKEN=dev .venv/Scripts/uvicorn app.main:app --reload
.venv/Scripts/python -m pytest                        # тесты

# фронтенд, порт 5173, /api проксируется на :8000
cd frontend
npm install
npm run dev
```

## Где что менять

| Что | Где |
|---|---|
| Программы, цены, проходные баллы, сроки, гранты, общежития, контакты, вопросы теста | `backend/app/content.py` (все тексты сразу на трёх языках) |
| Пороги гранта ректора и «Алтын белгі» | `RULES` в `backend/app/content.py` |
| Тексты интерфейса | `frontend/src/locales/{ru,kk,en}.json` |
| Цвета и шрифты | переменные в начале `frontend/src/styles.css` |

Ссылка сразу на нужном языке: `?lang=kk` или `?lang=en`.

## API

| Метод | Путь | Что делает |
|---|---|---|
| GET | `/api/health` | проверка живости |
| GET | `/api/content` | весь контент лендинга одним запросом |
| GET | `/api/programs?level=bachelor&field=it&max_score=90` | программы с фильтрами |
| POST | `/api/leads` | новая заявка: телефон проверяется и приводится к `+7XXXXXXXXXX`, есть лимит 5 заявок за 10 минут с одного IP и скрытое поле-ловушка для ботов |
| GET | `/api/leads?status=new` | список заявок, нужен заголовок `X-Admin-Token` |
| PATCH | `/api/leads/{id}` | сменить статус: `new`, `in_progress`, `done` |

## Данные

Всё взято с tau-edu.kz в декабре 2026 года. Перед приёмной кампанией 2027 года проверьте:

- сроки: сейчас стоят даты из правил 2026–2027;
- проходные баллы на грант: сейчас стоит таблица 2025 года;
- код программы «Дизайн среды и интерьера» и PhD «Финансы»: на сайте вуза их нет;
- стоимость магистратуры, PhD и MBA: на сайте вуза её нет.

Казахские тексты стоит вычитать носителю языка.

# abit

Ветка `main` содержит исходную версию сайта и локальную галерею. Каждая концепция хранится в отдельной ветке вместе с анимированной презентацией.

- [TAU Pulse](https://github.com/djsadd/abit/tree/design/pulse) — версия с обновлёнными внутренними страницами, подбором программ и профориентационным тестом.
- [TAU Edition](https://github.com/djsadd/abit/tree/design/edition)
- [TAU Orbit](https://github.com/djsadd/abit/tree/design/orbit)
