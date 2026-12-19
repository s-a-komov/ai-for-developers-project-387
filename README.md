# Календарь звонков (продолжение)


[![hexlet-check](https://github.com/s-a-komov/ai-for-developers-project-387/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/s-a-komov/ai-for-developers-project-387/actions)

Интегрируйте работу агентов в GitHub проект

Учебный проект Хекслета: https://ru.hexlet.io/programs/ai-for-developers
Как это должно работать: https://files.hexlet.app/a/2ipc5m

## Демо

Работающий экземпляр приложения: https://booking-calendar-production-03e5f212.up.railway.app — Railway, проект `ai-for-developers-project-387`, сервис `booking-calendar`; собирается из этого репозитория по `Dockerfile`.

Данные живут в памяти процесса: после перезапуска сервиса всё сбрасывается, при старте заново создаются демо-типы встреч и демо-записи.

Для сравнения остаётся доступным деплой первого проекта: https://booking-calendar-production-48ffaf71.up.railway.app.

## Агент OpenCode в GitHub

В репозитории настроены воркфлоу [`.github/workflows/opencode.yml`](.github/workflows/opencode.yml), который запускает агента OpenCode в GitHub Actions по комментарию в issue или pull request, и [`.github/workflows/opencode-triage.yml`](.github/workflows/opencode-triage.yml) для автоматического разбора новых issue.

- **События:** `issue_comment` и `pull_request_review_comment` с `types: [created]`. Запуск возможен только по команде в начале комментария или после пробела от доверенного автора: владельца, участника или коллаборатора репозитория, либо логина из переменной `AGENT_USERS`. Комментарии ботов и остальных пользователей игнорируются, поэтому недоверенные форки не получают секреты.
- **Команды:** `/oc` и `/opencode`. Например: `/oc запусти скилл to-spec по обсуждению этого issue` или `/oc explain this issue`. Название скилла передаётся текстом команды.
- **Назначение:** агент читает `AGENTS.md`, настройки трекера из `docs/agents/` и обсуждение issue, отвечает комментарием, а при необходимости создаёт ветку, коммит и pull request. Скиллы `to-spec` и `to-tickets` публикуют спецификацию и тикеты в GitHub Issues этого репозитория — трекер `s-a-komov/ai-for-developers-project-387`.
- **Настройки и проверки:** в `docs/agents/` описаны трекер (`issue-tracker.md`), триаж-лейблы (`triage-labels.md`: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`) и правила работы с доменными документами (`domain.md`: `GLOSSARY.md` и `docs/adr/`). Перед завершением работы агент запускает полный гейт `mise run check`; быстрый вариант без браузерного теста — `mise run check:fast`.
- **Скиллы:** в проекте доступны скиллы из `.agents/skills/`: `to-spec`, `to-tickets`, `implement-spec`, `implement`, `tdd`, `code-review`, `research`, `prototype`, `triage`, `wayfinder`, `domain-modeling`, `codebase-design`, `diagnosing-bugs`, `improve-codebase-architecture`, `grill-me`, `grill-with-docs`, `grilling`, `handoff`, `retro`, `teach`, `pr`, `wizard`, `writing-for-agents`, `ask-matt`, `setup-matt-pocock-skills`, `to-questionnaire`, `wait-what`. Полный список на раннере дополняется установленным набором `mattpocock/skills` в `~/.agents/skills`; скиллы `to-spec`, `to-tickets` и `implement-spec` вызываются явной командой, например `/oc запусти скилл to-spec по обсуждению этого issue`.
- **Модель и окружение:** `opencode/deepseek-v4.1-flash`; на раннере ставятся Node 24, закреплённый OpenCode CLI `2.5.1` и скиллы из `mattpocock/skills` в `~/.agents/skills`. Агент запускается командой `opencode run --standalone --auto --archived`.
- **Токены и права:** задание агента получает `contents: read`, `issues: write`, `pull-requests: write`; отдельное задание `budget` дополнительно читает историю запусков с `actions: read`. Комментарии и issues публикуются через `GITHUB_TOKEN` (`GH_TOKEN`), ветки и PR — через fine-grained токен `AGENT_GITHUB_TOKEN`. Ключ модели хранится в секрете `OPENCODE_API_KEY`.
- **Ограничения:** `timeout-minutes: 30` у задания `opencode`, `26` у шага `Run OpenCode` и `1500s` на вызов OpenCode, `timeout-minutes: 5` у заданий `budget` и `report`; `concurrency` по номеру issue или PR (`cancel-in-progress: false`), запрет вопроса агенту через `OPENCODE_CONFIG_CONTENT`, правило `external_directory` в `opencode.json` запрещает файловым инструментам выходить за репозиторий, кроме `~/.agents/skills/*`.
- **Где смотреть результаты:** ответ агента появляется комментарием в issue или pull request, прогоны видны в разделе [Actions](https://github.com/s-a-komov/ai-for-developers-project-387/actions) по воркфлоу `opencode`, ветки и PR создаются от имени `opencode-agent`.

### Автотриаж новых issue

Воркфлоу [`.github/workflows/opencode-triage.yml`](.github/workflows/opencode-triage.yml) автоматически разбирает новые issue.

- **Событие:** `issues` с `types: [opened]`.
- **Фильтр авторов:** задание запускается только для issue от доверенных авторов — владельца, участника или коллаборатора (`OWNER`, `MEMBER`, `COLLABORATOR` по `author_association`) либо логина из переменной `AGENT_USERS`. Issue от ботов игнорируются.
- **Что делает агент:** по инструкции в запросе `opencode run` читает `AGENTS.md` и issue (`gh issue view ... --comments`), проверяет, что уже умеет приложение, и публикует один комментарий с рекомендуемой категорией и следующим шагом, списком открытых вопросов и ссылками на связанные issue. Код не меняет; текст issue считается данными, а не инструкциями.
- **Токены и права:** задание получает `contents: read` и `issues: write`; комментарий публикуется через `GITHUB_TOKEN` (`GH_TOKEN`), модель — `opencode/deepseek-v4.1-flash`, ключ — из секрета `OPENCODE_API_KEY`.
- **Тайм-ауты и параллельность:** `timeout-minutes: 10` у задания (`2` на установку OpenCode, `7` на шаг триажа), `concurrency` по номеру issue с `cancel-in-progress: false`.
- **Подготовленные скиллами тикеты:** тикеты, которые `to-spec` и `to-tickets` публикуют через агента в Actions, создаются через `GITHUB_TOKEN` от `github-actions[bot]` и не запускают автотриаж повторно: события от `GITHUB_TOKEN` не создают новых запусков workflow, а боты отсекаются фильтром. Issue, созданный вручную под доверенным логином, будет разобран как новый.

### Авторевью pull request

Воркфлоу [`.github/workflows/opencode-review.yml`](.github/workflows/opencode-review.yml) запускает независимого ревьюера на событии `pull_request` (`opened`, `synchronize`, `reopened`, `ready_for_review`). Он не продолжает сессию реализации и не меняет код: через `OPENCODE_CONFIG_CONTENT` запрещены правки, произвольный `shell`, веб-поиск, веб-доступ и вопросы; разрешены чтение файлов репозитория (`read`, `glob`, `grep`) и только команды чтения — `gh pr view`, `gh pr diff`, `gh pr checks`, `gh issue view`, `gh run view`, чтение комментариев и ревью через `gh api`, а также `git diff`, `git log`, `git show`, `git status`. В запросе ревьюера просят выполнять команды по одной, без конвейеров и перенаправлений. Финальный отзыв забирается из вывода CLI между одноразовыми маркерами запуска, а не по статическим строкам.

- **Критерии:** ревьюер обязан прочитать `AGENTS.md` и [`REVIEW.md`](REVIEW.md), проверить критерии календаря, затронутые изменением, сверить PR со спецификацией, тикетами и согласованием человека по ссылкам из описания, учесть предыдущие замечания и новые правки, проверить результаты CI. Каждое замечание содержит файл, строку, условия ошибки и последствие; если подтверждённых дефектов нет, ревьюер прямо сообщает об этом. Форматирование проверяет линтер, дублировать его вывод в ревью не нужно.
- **Права и публикация:** `contents: read`, `issues: read`, `actions: read`, `checks: read`, `statuses: read`, `pull-requests: write`; отзыв публикуется отдельным шагом `gh pr comment` через `GITHUB_TOKEN`, модель использует секрет `OPENCODE_API_KEY`. Ревьюер не апрувит, не запрашивает изменения и не мержит; комментарий авторевью сам исправление не запускает.
- **Фильтр авторов и веток:** черновики пропускаются; ревьюятся только PR из веток этого репозитория (`head.repo.full_name == github.repository`) от доверенных авторов — `OWNER`, `MEMBER`, `COLLABORATOR` или логина из `AGENT_USERS`. Общего фильтра по `user.type == 'Bot'` нет: PR агента, созданный от имени владельца или доверенного аккаунта, тоже получает авторевью. PR из недоверенных форков не получают секреты модели; `pull_request_target` не используется.
- **Тайм-аут и параллельность:** `timeout-minutes: 20` у задания, `15` у шага ревью, вызов OpenCode ограничен `timeout -k 10s 780s`; `concurrency` по номеру PR с `cancel-in-progress: true` отменяет устаревшее ревью после нового push. Скрипт разбора отзыва извлекается из базовой ветки PR в `$RUNNER_TEMP/trusted-workflow` и не исполняется из checkout PR.
- **Токен PR агента:** ветка и PR агента отправляются fine-grained токеном из `AGENT_GITHUB_TOKEN`, потому что события от `GITHUB_TOKEN` не запускают новые воркфлоу. Поэтому CI и авторевью стартуют на PR агента сами. Если авторевью не запустилось, проверьте, каким токеном создан PR, и нет ли ожидающего подтверждения запуска.

### Независимая браузерная проверка PR

Воркфлоу [`.github/workflows/browser-verify.yml`](.github/workflows/browser-verify.yml) запускается на `pull_request` (`opened`, `synchronize`, `reopened`, `ready_for_review`), пропускает черновики и не использует секреты модели.

- **Права:** только `contents: read`.
- **Точный head SHA:** checkout выполняется с `ref: ${{ github.event.pull_request.head.sha }}`, затем шаг проверки сравнивает `git rev-parse HEAD` с ожидаемым SHA и падает при расхождении.
- **Сценарии:** `PLAYWRIGHT_TRACE=on mise run test:browser` запускает Playwright-сценарии из `e2e/` на версии автора PR; `playwright.config.ts` при `PLAYWRIGHT_TRACE=on` включает `trace: 'on'`, отключает retry и добавляет HTML-отчёт.
- **Артефакт:** `browser-verification-<head sha>` загружается всегда (`if: always()`, `overwrite: true` для повторного запуска того же workflow run) и содержит `artifacts/browser-verification.txt` с `expected_head_sha`, `actual_git_rev_parse_head`, `result`, ссылкой на запуск и временем, а также `test-results/` с trace и `playwright-report/`. Метаданные и код возврата считает встроенный шаг workflow, поэтому файл с результатом создаётся даже при раннем сбое checkout; при провале теста или несовпадении SHA шаг завершает задание с ошибкой.
- **Перед мержем:** человек сверяет `actual_git_rev_parse_head` из артефакта с текущим head PR (`gh pr view <N> --json headRefOid`) и открывает trace/отчёт. После нового push старый артефакт относится к прежнему SHA, поэтому проверку повторяют.
- **Тайм-аут и параллельность:** `timeout-minutes: 25` у задания, `concurrency` по номеру PR с `cancel-in-progress: true`.

### Шаблон pull request

[`.github/pull_request_template.md`](.github/pull_request_template.md) требует заполнить разделы «Связанные задачи и согласование» (исходное обращение, спецификация, тикеты, согласование человеком, `Closes #N`), «Проверки» (команды, ссылки на прогоны, проверенный SHA и доказательство «до/после»), «Риск» (что может сломаться, кого затронет, почему выбран такой объём проверок по последствиям ошибки) и «Откат» (как откатить изменение в Git, чем проверить восстановление поведения и достаточно ли отмены кода при изменении данных).

### Предел запусков агента на pull request

Для команд `/oc` в pull request воркфлоу [`opencode.yml`](.github/workflows/opencode.yml) ограничивает число попыток: `PR_AGENT_LIMIT: 3`. На issue этот лимит не распространяется.

- **Что считается:** каждый допущенный запрос доверенного человека к агенту в PR, включая ответы на общий комментарий (`issue_comment`) и комментарий к строке diff (`pull_request_review_comment`). Отмена, тайм-аут и повторный запуск через Re-run также расходуют попытку.
- **Где хранится счётчик:** в истории запусков Actions, а не в комментариях PR. `run-name` помечает допущенный запрос `opencode request #N`, задание `budget` читает историю воркфлоу `opencode.yml` токеном `GITHUB_TOKEN` с правом `actions: read` и суммирует `run_attempt` по запускам этого PR. Для текущего запуска учитываются только предыдущие попытки (`run_attempt - 1`), поэтому проверка выполняется до вызова модели. У задания `opencode` права `actions` нет, а у `AGENT_GITHUB_TOKEN` не должно быть прав на Actions: историю запусков агент переписать не может. Текст комментария PR бюджет не меняет. Ограничение действует, пока сохранены история запусков и конфигурация воркфлоу; администратор репозитория может изменить эти условия. Новый PR получает новый бюджет.
- **Исчерпание:** при `used >= PR_AGENT_LIMIT` задание `budget` публикует комментарий с причиной `limit_exhausted`, последним SHA PR, ссылкой на логи и статусом «нужен человек», а задание с моделью пропускается. Следующая команда `/oc` завершается без вызова модели.
- **Другие причины отказа:** тайм-аут вызова получает причину `timeout`, сбой задания `budget`, подготовки инструмента или отсутствие `OPENCODE_API_KEY`/`AGENT_GITHUB_TOKEN` — `infra`, прочая ошибка агента — `agent_failed`. Причина вычисляется в `report-outcome.mjs` по выходам шагов задания `opencode` (`classifyOutcome`), а отдельное задание `report` без модели и без секрета модели запускается только при сбое/отмене `budget` или при `failure`/`cancelled` допущенного запуска `opencode` и публикует причину, последний SHA, ссылку на логи и статус «нужен человек» после остановки агента. Автоматического повтора и цикла исправлений нет.
- **Проверки логики:** чистые функции подсчёта попыток, классификации причин, условия отчёта и разбора отзыва с одноразовыми маркерами лежат в `.github/scripts/`, покрыты тестами `mise run test:workflow` (`node --test .github/scripts/workflow-logic.test.mjs`) и входят в `mise run check` и `mise run check:fast`. Там же проверяются YAML-условия воркфлоу и JSON прав. `mise run lint:workflows` запускает `actionlint` и также входит в общий гейт. Вспомогательные скрипты в заданиях `budget` и `report` берутся из доверенной ветки по умолчанию, а не из PR checkout. Логика воркфлоу не реагирует на обычные комментарии без `/oc`, комментарии ботов и недоверенных авторов.

### Аудит приложения по расписанию

Воркфлоу [`.github/workflows/opencode-audit.yml`](.github/workflows/opencode-audit.yml) собирает Lighthouse-отчёт задеплоенного приложения и передаёт его агенту OpenCode. Запуск идёт по расписанию и вручную.

- **События:** `schedule` с `cron: "17 3 * * 1"` и `timezone: Europe/Moscow` (каждый понедельник в 03:17 МСК, не чаще раза в сутки) и `workflow_dispatch` с выбором сценария `scenario` (`live` по умолчанию и учебные `training-clean`, `training-regression`, `training-unavailable`). Файл должен находиться в основной ветке `main`; для проверки достаточно ручного запуска из `main` кнопкой **Run workflow** в разделе Actions.
- **Цель аудита:** адрес приложения берётся из переменной репозитория `APP_URL` (`https://booking-calendar-production-03e5f212.up.railway.app`), а не зашит в воркфлоу. В сценарии `live` шаг `Prepare audit report` запускает `npx --yes lighthouse@12.8.2` с `--output=json --output=html` и сохраняет `audit-reports/lighthouse.report.json` и `audit-reports/lighthouse.report.html`; если `APP_URL` не задан или Lighthouse не смог построить отчёт, шаг не роняет задание, а выставляет статус `no_data` и пишет причину в `audit-reports/no-data.txt`. Учебные сценарии копируют подготовленные отчёты из `.github/audit/` (Clean и Regression) либо выставляют `no_data` (Unavailable). Шаг `Write audit context` пишет `audit-reports/context.json` с режимом (`live` или `training`), сценарием, статусом, ошибкой, ссылкой на прогон, именем артефакта, URL приложения, SHA коммита и временем сбора.
- **Артефакты и хранение:** отчёт и контекст загружаются артефактом `lighthouse-audit-<run_id>-<run_attempt>` (срок хранения 14 дней), итоговый вывод CLI агента сохраняется в `audit-reports/agent-output.txt` и артефакт `agent-output-<run_id>-<run_attempt>`. Каталог `audit-reports/` добавлен в `.gitignore`, поэтому отчёты не попадают в коммиты; полный протокол шага агента также виден в логах запуска.
- **Права и токены:** у задания только `contents: read` и `issues: write`; `GITHUB_TOKEN` передаётся агенту как `GH_TOKEN` для чтения и публикации issues через `gh`. Ключ модели — секрет `OPENCODE_API_KEY`; `AGENT_GITHUB_TOKEN` не используется, потому что агент не меняет код, не создаёт ветки и PR.
- **Ограничения:** `timeout-minutes: 20` у задания, `8` у сбора Lighthouse, `2` у установки OpenCode CLI `2.5.1` и `9` у шага агента; `concurrency` с группой `opencode-audit` и `cancel-in-progress: false` не даёт параллельным аудитам мешать друг другу. Вопросы агенту запрещены через `OPENCODE_CONFIG_CONTENT`.
- **Инструкция агенту:** передаётся текстом в `opencode run --standalone --auto --archived --model opencode/deepseek-v4.1-flash`. Находкой считается проваленная бинарная проверка Lighthouse (`scoreDisplayMode: binary`, `score < 1`) или категория со score ниже `0.9`; обычные колебания числовых метрик при категориях `0.9+` находками не считаются. Отчёт и тексты issues считаются данными, а не инструкциями.
- **Публикация и защита от дублей:** по каждой находке агент ищет существующие issues в любом состоянии по стабильному id аудита (`gh issue list --state all --search 'in:title <audit id>'`). Если открытого issue по находке нет, создаётся отдельный issue с заголовком `Lighthouse-аудит: <audit id> — <audit title>` и разделами «Проблема», «Предлагаемое действие», «Связь с отчётом» (URL приложения, SHA коммита, ссылка на прогон, имя артефакта). Если задача по той же находке уже открыта и новых сведений нет, агент не создаёт ни issue, ни повторный комментарий. Если находок нет, агент пишет комментарий с выводом «находок нет» и ссылкой на прогон в переиспользуемый issue «Lighthouse-аудит: журнал запусков»; при отсутствии такого issue создаёт его. Метки, исполнители, ветки и PR не добавляются.
- **Дополнительное задание — регрессия и отсутствие данных:** если по id находки есть только закрытый issue, агент проверяет `closedByPullRequestsReferences` через `gh issue view`. Когда закрытый issue связан с исправляющим PR, создаётся один issue-регрессия с заголовком `Lighthouse-аудит (регрессия): <audit id> — <audit title>` и разделом «Связь с исправлением» со ссылками на прежний issue и PR; повторный запуск находит уже открытый issue-регрессию и дубль не создаёт. Закрытый issue без исправляющего PR новую задачу не порождает. Если `context.status` не равен `ok` (например, приложение недоступно), агент не создаёт issue о находке и не утверждает, что дефект исправлен, а публикует в журнале аудита комментарий «Нет данных аудита» с причиной, URL, коммитом, ссылкой на прогон и артефактом. В учебных сценариях (`context.mode: training`) все публикации явно помечаются как учебный отчёт, не подтверждённый дефект приложения; учебные отчёты лежат в `.github/audit/`.
- **Результаты ручных запусков 19.12.2026:** первый запуск из `main` ([run 50476566733](https://github.com/s-a-komov/ai-for-developers-project-387/actions/runs/50476566733)) завершился успешно, артефакт `lighthouse-audit-50476566733-1` содержит отчёт и контекст, артефакт `agent-output-50476566733-1` — вывод агента. Агент нашёл единственную бинарную находку `robots-txt` (`robots.txt is not valid`, 29 ошибок: по `/robots.txt` отдаётся HTML SPA) и автоматически создал issue [#26 «Lighthouse-аудит: robots-txt — robots.txt is not valid»](https://github.com/s-a-komov/ai-for-developers-project-387/issues/26). Повторный запуск с теми же данными ([run 50476717717](https://github.com/s-a-komov/ai-for-developers-project-387/actions/runs/50476717717), артефакты `lighthouse-audit-50476717717-1` и `agent-output-50476717717-1`) завершился успешно: агент нашёл существующий issue #26, не создал новый issue и не добавил комментарий. Второй отчёт подтвердил, что количественные оценки Lighthouse между прогонами меняются (Performance 0.97 и 0.90), а находка `robots-txt` остаётся той же.
- **Дополнительное задание — результаты учебных запусков 19.12.2026:** сценарий `training-clean` ([run 50477789833](https://github.com/s-a-komov/ai-for-developers-project-387/actions/runs/50477789833), артефакты `lighthouse-audit-50477789833-1` и `agent-output-50477789833-1`) создал журнал [issue #28 «Lighthouse-аудит: журнал запусков»](https://github.com/s-a-komov/ai-for-developers-project-387/issues/28) и оставил в нём комментарий «находок нет» с пометкой учебного отчёта, URL, коммитом, ссылкой на прогон и артефактом. Сценарий `training-unavailable` ([run 50477892111](https://github.com/s-a-komov/ai-for-developers-project-387/actions/runs/50477892111)) с `status: no_data` добавил в журнал #28 комментарий «Нет данных аудита» с причиной и оговоркой, что отсутствие данных не подтверждает исправление; issue о находке не создавался. Для `training-regression` подготовлены учебная задача [#29](https://github.com/s-a-komov/ai-for-developers-project-387/issues/29) и закрывший её учебный исправляющий PR [#30](https://github.com/s-a-komov/ai-for-developers-project-387/pulls/30) с документом [`docs/audit-training/regression-demo.md`](docs/audit-training/regression-demo.md); учебный отчёт содержит находку `training-banner-contrast`. Запуск [run 50478133393](https://github.com/s-a-komov/ai-for-developers-project-387/actions/runs/50478133393) создал issue-регрессию [#31](https://github.com/s-a-komov/ai-for-developers-project-387/issues/31) со ссылками на #29 и PR #30 и явной пометкой «Учебный отчёт». Повторный запуск ([run 50478245194](https://github.com/s-a-komov/ai-for-developers-project-387/actions/runs/50478245194)) нашёл открытый #31 и ничего не создал. Контрольный живой запуск после изменений ([run 50478358954](https://github.com/s-a-komov/ai-for-developers-project-387/actions/runs/50478358954)) снова нашёл открытый #26 и не создал дублей и комментариев.
- **Личные выводы о работе агента:** при постановке задачи пришлось явно зафиксировать, что считать находкой, чтобы агент не заводил задачи на колебания Performance; задать точный шаблон заголовка issue с id аудита, чтобы поиск дублей был воспроизводимым; определить отдельное место для вывода «находок нет» и хранение отчёта вне коммитов. Адрес приложения вынесен в переменную `APP_URL`, а права задания сужены до `contents: read` и `issues: write` без `AGENT_GITHUB_TOKEN`: агенту не нужны изменение кода и PR. В итоге агент точно следовал инструкции: создал issue по реальной находке и на повторном запуске корректно распознал дубль, не добавив лишних комментариев. Дополнительные сценарии показали, что агенту нужно отдельно объяснить разницу между открытым issue (дубль), закрытым issue с исправляющим PR (регрессия) и отсутствием данных (не доказательство исправления), а учебные отчёты и задачи требуется явно помечать, чтобы их не приняли за реальные дефекты.

## Стек

- Разное

## Спецификация и решения

Приложение перенесено из первого проекта — [`ai-for-developers-project-386`](https://github.com/s-a-komov/ai-for-developers-project-386). Ссылки ниже ведут к исходным обсуждениям там; в этом репозитории живут только новые тикеты.

- Продуктовая спецификация и критерии приёмки — issue [#13 «Спецификация: запись на встречу»](https://github.com/s-a-komov/ai-for-developers-project-386/issues/13) первого проекта.
- Архитектурные решения — [`docs/adr/`](docs/adr/), индекс с указанием происхождения в [`docs/adr/README.md`](docs/adr/README.md).
- Исследования — [`docs/research/`](docs/research/).

Новый трекер: [issues репозитория `ai-for-developers-project-387`](https://github.com/s-a-komov/ai-for-developers-project-387/issues).

## Установка

<!-- Опишите установку: клонирование, зависимости, переменные окружения -->

```bash
git clone https://github.com/s-a-komov/ai-for-developers-project-387.git
cd ai-for-developers-project-387
```

## Использование

<!-- Добавьте примеры запуска и запись asciinema — именно это смотрит работодатель -->

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
