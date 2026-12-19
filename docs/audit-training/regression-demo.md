# Учебная регрессия Lighthouse-аудита

Этот документ — часть учебного сценария `training-regression`. Он не описывает реальный дефект приложения.

- Учебная находка: `training-banner-contrast` — «Training banner contrast is too low», `score: 0`, `scoreDisplayMode: binary`.
- Исходная учебная задача была закрыта этим исправляющим PR.
- Подготовленный учебный отчёт `.github/audit/training-regression.report.json` имитирует повторное появление находки после исправления.
- Воркфлоу `opencode-audit` в сценарии `training-regression` должен создать issue-регрессию со ссылкой на прежнюю задачу и этот PR, явно пометив её как учебную.
