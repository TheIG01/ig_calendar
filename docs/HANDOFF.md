# HANDOFF (≤2 КБ). Старый журнал: docs/archive/HANDOFF_OLD.md (только grep).
- Код: версия в js/00-version.js (5.0.0). Архитектура: docs/ARCHITECTURE.md, карта: docs/MAP.md (node tools/map.js).
- Сборка: `node tools/build.js` (вставляет shared/core.js в js/00-core.js и worker.js, версии в index/sw/worker).
- ВАЖНО: в worker.js всё между `/*@@BEGIN parse*/` и `/*@@END parse*/` build ПЕРЕЗАПИСЫВАЕТ. Служебные функции (hx, accs, mkTok…) стоят ВЫШЕ маркера, не переносить внутрь.
- worker.js = задеплоенный у пользователя 4.0.0 (ICS-ссылки, устройства, pinTick и др.), перенесён в сессии 1, отличается только WVER.
- Тесты: `node tests/all.js` (run, proj-goals, merge, worker c мок-KV tests/kv.js, фикстура tests/fixtures/state-v4.0.1.json).
- Упаковка: `node tools/pack.js` -> outputs/ig-calendar_vX.Y_FULL.zip (worker.js в корне).
- Опрос sync: js/00-core.js syDelay (активно 15 с, простой 20/120 с, скрытая вкладка пауза). setInterval(sync,1000) в 31-sound.js это ЗВУК внутри IIFE, не сеть.
- Счётчик запросов: localStorage.igreq (reqCount в api()), показ в «О сервисе».
