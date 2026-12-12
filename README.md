# Календарь звонков (продолжение)


[![hexlet-check](https://github.com/s-a-komov/ai-for-developers-project-387/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/s-a-komov/ai-for-developers-project-387/actions)

Интегрируйте работу агентов в GitHub проект

Учебный проект Хекслета: https://ru.hexlet.io/programs/ai-for-developers
Как это должно работать: https://files.hexlet.app/a/2ipc5m

## Демо

Работающий экземпляр приложения: https://booking-calendar-production-48ffaf71.up.railway.app — деплой первого проекта ([`ai-for-developers-project-386`](https://github.com/s-a-komov/ai-for-developers-project-386)) на Railway, собирается тем же `Dockerfile`.

Данные живут в памяти процесса: после перезапуска сервиса всё сбрасывается, при старте заново создаются демо-типы встреч и демо-записи.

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
