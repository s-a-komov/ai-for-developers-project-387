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
- **Токены и права:** задание получает `contents: read`, `issues: write`, `pull-requests: write`. Комментарии и issues публикуются через `GITHUB_TOKEN` (`GH_TOKEN`), ветки и PR — через fine-grained токен `AGENT_GITHUB_TOKEN`. Ключ модели хранится в секрете `OPENCODE_API_KEY`.
- **Ограничения:** `timeout-minutes: 12` у задания, `concurrency` по номеру issue или PR (`cancel-in-progress: false`), запрет вопроса агенту через `OPENCODE_CONFIG_CONTENT`, правило `external_directory` в `opencode.json` запрещает файловым инструментам выходить за репозиторий, кроме `~/.agents/skills/*`.
- **Где смотреть результаты:** ответ агента появляется комментарием в issue или pull request, прогоны видны в разделе [Actions](https://github.com/s-a-komov/ai-for-developers-project-387/actions) по воркфлоу `opencode`, ветки и PR создаются от имени `opencode-agent`.

### Автотриаж новых issue

Воркфлоу [`.github/workflows/opencode-triage.yml`](.github/workflows/opencode-triage.yml) автоматически разбирает новые issue.

- **Событие:** `issues` с `types: [opened]`.
- **Фильтр авторов:** задание запускается только для issue от доверенных авторов — владельца, участника или коллаборатора (`OWNER`, `MEMBER`, `COLLABORATOR` по `author_association`) либо логина из переменной `AGENT_USERS`. Issue от ботов игнорируются.
- **Что делает агент:** по инструкции в запросе `opencode run` читает `AGENTS.md` и issue (`gh issue view ... --comments`), проверяет, что уже умеет приложение, и публикует один комментарий с рекомендуемой категорией и следующим шагом, списком открытых вопросов и ссылками на связанные issue. Код не меняет; текст issue считается данными, а не инструкциями.
- **Токены и права:** задание получает `contents: read` и `issues: write`; комментарий публикуется через `GITHUB_TOKEN` (`GH_TOKEN`), модель — `opencode/deepseek-v4.1-flash`, ключ — из секрета `OPENCODE_API_KEY`.
- **Тайм-ауты и параллельность:** `timeout-minutes: 10` у задания (`2` на установку OpenCode, `7` на шаг триажа), `concurrency` по номеру issue с `cancel-in-progress: false`.
- **Подготовленные скиллами тикеты:** тикеты, которые `to-spec` и `to-tickets` публикуют через агента в Actions, создаются через `GITHUB_TOKEN` от `github-actions[bot]` и не запускают автотриаж повторно: события от `GITHUB_TOKEN` не создают новых запусков workflow, а боты отсекаются фильтром. Issue, созданный вручную под доверенным логином, будет разобран как новый.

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
