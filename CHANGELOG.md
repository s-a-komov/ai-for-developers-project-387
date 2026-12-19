# Changelog

## [1.2.0](https://github.com/s-a-komov/ai-for-developers-project-387/compare/v1.1.0...v1.2.0) (2026-12-19)


### Features

* **ci:** add scheduled lighthouse audit workflow ([d2a8319](https://github.com/s-a-komov/ai-for-developers-project-387/commit/d2a8319c58c906cf6d4d9bd1d2d7bf2c825d9bf9)), refs [#24](https://github.com/s-a-komov/ai-for-developers-project-387/issues/24)
* **ci:** add training scenarios and no-data handling to audit ([2b79a28](https://github.com/s-a-komov/ai-for-developers-project-387/commit/2b79a28af1e078f5c83233cd1347293af2a735d6)), refs [#27](https://github.com/s-a-komov/ai-for-developers-project-387/issues/27)

## [1.1.0](https://github.com/s-a-komov/ai-for-developers-project-387/compare/v1.0.0...v1.1.0) (2026-12-19)


### Features

* **booking:** add conversation topic to bookings ([c8bd2f1](https://github.com/s-a-komov/ai-for-developers-project-387/commit/c8bd2f14461f21384f1adb762b39bd385cb48fb5))
* **booking:** add conversation topic to bookings ([dfc07c5](https://github.com/s-a-komov/ai-for-developers-project-387/commit/dfc07c50fa77c4abd068d37f3b775b6ea2f98317)), refs [#8](https://github.com/s-a-komov/ai-for-developers-project-387/issues/8) [#9](https://github.com/s-a-komov/ai-for-developers-project-387/issues/9) [#7](https://github.com/s-a-komov/ai-for-developers-project-387/issues/7)
* **owner:** replace owner name with ivan ivanov ([444b5f8](https://github.com/s-a-komov/ai-for-developers-project-387/commit/444b5f8438f928aebfba965a3514adedca093ca3))
* **owner:** replace owner name with ivan ivanov ([71bd9f2](https://github.com/s-a-komov/ai-for-developers-project-387/commit/71bd9f2a35cf6c06375e612fb6ea55d8e0d0fc2f)), refs [#13](https://github.com/s-a-komov/ai-for-developers-project-387/issues/13)


### Bug Fixes

* **booking:** shorten demo topic copy ([ac455ea](https://github.com/s-a-komov/ai-for-developers-project-387/commit/ac455ea5eacf93770a2b898a89b44e1a191b53fc)), refs [#7](https://github.com/s-a-komov/ai-for-developers-project-387/issues/7)
* **review:** document rollout fallback and cover it with a test ([81e190c](https://github.com/s-a-komov/ai-for-developers-project-387/commit/81e190ccc7067c6771c906de7dd9719cb3e1f68a)), refs [#15](https://github.com/s-a-komov/ai-for-developers-project-387/issues/15)
* **review:** fall back to inline extractor before base rollout ([1cbdb7d](https://github.com/s-a-komov/ai-for-developers-project-387/commit/1cbdb7d36f82ac6a6dc386ffee2bfc58cf4ca7a8)), refs [#15](https://github.com/s-a-komov/ai-for-developers-project-387/issues/15)
* **review:** harden permissions and report budget failures ([5705fd5](https://github.com/s-a-komov/ai-for-developers-project-387/commit/5705fd5f5fb7b8c5574858c6eb0cf66eb53caa04)), refs [#15](https://github.com/s-a-komov/ai-for-developers-project-387/issues/15)
* **review:** parse marked review output from opencode ([def7c66](https://github.com/s-a-komov/ai-for-developers-project-387/commit/def7c66e9d53c54373944893ba4bffc143e7c24b)), refs [#15](https://github.com/s-a-komov/ai-for-developers-project-387/issues/15)
* **review:** prevent false reports and cover workflow logic ([f097a65](https://github.com/s-a-komov/ai-for-developers-project-387/commit/f097a651c82467abf5c4eb1088f9b98afeb0d6fa))
* **review:** prevent false reports and cover workflow logic ([6725385](https://github.com/s-a-komov/ai-for-developers-project-387/commit/6725385022393f558b2020ba1ad11f8464b6f22c)), refs [#15](https://github.com/s-a-komov/ai-for-developers-project-387/issues/15)
* **review:** run helper scripts from trusted checkouts ([73b9a97](https://github.com/s-a-komov/ai-for-developers-project-387/commit/73b9a97de6a3e84a361736eb1ab78c7e9a8d27c4)), refs [#15](https://github.com/s-a-komov/ai-for-developers-project-387/issues/15)
* **verify:** embed metadata step and test failure paths ([920fe29](https://github.com/s-a-komov/ai-for-developers-project-387/commit/920fe29f5a2492be49d19abfaea19f2deed5a693)), refs [#22](https://github.com/s-a-komov/ai-for-developers-project-387/issues/22)
* **verify:** make browser artifact rerunnable and tested ([5b1789a](https://github.com/s-a-komov/ai-for-developers-project-387/commit/5b1789a0bb02a66f32697bf018f9e85ea02babaf)), refs [#22](https://github.com/s-a-komov/ai-for-developers-project-387/issues/22)

## 1.0.0 (2026-12-11)


### Features

* add service landing and booking stub ([04a442b](https://github.com/s-a-komov/ai-for-developers-project-386/commit/04a442b3bf4424a09a8cce7945c8c0a9bde8350e))
* **api:** add Fastify foundation and meeting type list ([79e2aef](https://github.com/s-a-komov/ai-for-developers-project-386/commit/79e2aeff45211e3e399f5f3b0353befd0b55f79c)), closes [#14](https://github.com/s-a-komov/ai-for-developers-project-386/issues/14)
* **booking:** add availability API and calendar slots ([afed073](https://github.com/s-a-komov/ai-for-developers-project-386/commit/afed073ecc849a8a4d0f3960320508743a7395a8)), closes [#16](https://github.com/s-a-komov/ai-for-developers-project-386/issues/16)
* **booking:** add booking form, confirmation and atomic slot booking ([7261977](https://github.com/s-a-komov/ai-for-developers-project-386/commit/72619776a900391ba4a0840f42ba78fb187ee1e7)), closes [#17](https://github.com/s-a-komov/ai-for-developers-project-386/issues/17)
* **client:** call the API through the generated SDK ([c897c6d](https://github.com/s-a-komov/ai-for-developers-project-386/commit/c897c6ddfe2e76e80d9cf416485425e5ffcec3f1)), closes [#22](https://github.com/s-a-komov/ai-for-developers-project-386/issues/22)
* **owner:** add meeting type creation ([c19ac26](https://github.com/s-a-komov/ai-for-developers-project-386/commit/c19ac269e302badaf8edc6cbeb5c321c1a2a4332)), closes [#15](https://github.com/s-a-komov/ai-for-developers-project-386/issues/15)
* **owner:** expose upcoming meetings API ([2279d5f](https://github.com/s-a-komov/ai-for-developers-project-386/commit/2279d5f33968666c4fd13c5c0c31637021f2e43d)), closes [#18](https://github.com/s-a-komov/ai-for-developers-project-386/issues/18)
* **owner:** replace mock cabinet with development stub ([6ffbb6c](https://github.com/s-a-komov/ai-for-developers-project-386/commit/6ffbb6c7ad0ca156dfdd14387c4aad29d5dd23f2))
* **owner:** show upcoming meetings in owner cabinet ([90c4812](https://github.com/s-a-komov/ai-for-developers-project-386/commit/90c4812413df336b461380a79e69cb26ea0a86d5)), closes [#18](https://github.com/s-a-komov/ai-for-developers-project-386/issues/18)
* scaffold Vite + TypeScript app with shadcn/ui and Vitest smoke test ([fbc0377](https://github.com/s-a-komov/ai-for-developers-project-386/commit/fbc0377c8c5b3b499e5a18bcc2127d96ebe088b8))
* **seed:** seed three demo bookings at server startup ([bfe3e40](https://github.com/s-a-komov/ai-for-developers-project-386/commit/bfe3e404ff52588fd91142dc004299b8b3f7904c)), closes [#19](https://github.com/s-a-komov/ai-for-developers-project-386/issues/19)


### Bug Fixes

* **booking:** keep the clicked slot day after a conflict ([902d2bd](https://github.com/s-a-komov/ai-for-developers-project-386/commit/902d2bda8f6b8bffeac11ea0b142d257ce86b385)), closes [#20](https://github.com/s-a-komov/ai-for-developers-project-386/issues/20)
* **ci:** terminate Playwright webServer processes ([9db66b8](https://github.com/s-a-komov/ai-for-developers-project-386/commit/9db66b8d1dc734085d25590f74ec4f7f6cae7993)), closes [#23](https://github.com/s-a-komov/ai-for-developers-project-386/issues/23)
