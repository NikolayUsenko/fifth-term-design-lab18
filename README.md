# Финальный проект: дизайн и верстка веб-приложения

Rick & Morty Explorer — мульт-портал для изучения персонажей
и локаций вселенной мультсериала Rick and Morty.

Приложение позволяет искать персонажей, просматривать
их характеристики, изучать локации и сохранять любимых
персонажей в избранное.

## Демо

- **GitHub Pages:** [Ссылка на GitHub Pages](https://nikolayusenko.github.io/fifth-term-design-lab18/)
- **Figma:** [Ссылка на Figma](https://www.figma.com/design/spTC5KedDX75Rs4eXtXrvY/%D0%9B%D0%A018?node-id=0-1&t=pEMYDHhUbq3sOAdM-1)
- **GitHub:** [Ссылка на GitHub](https://github.com/NikolayUsenko/fifth-term-design-lab18)

## Функциональность

- Просмотр каталога персонажей.
- Поиск персонажей по имени.
- Фильтрация по статусу.
- Подробная информация о персонажах.
- Просмотр каталога локаций.
- Поиск локаций.
- Страницы подробной информации о локациях.
- Добавление персонажей в избранное.
- Сохранение избранного в localStorage.
- Настройки пользователя.
- Адаптивный интерфейс.
- Анимации и поддержка prefers-reduced-motion.

## Используемые технологии

- HTML5
- SCSS
- TypeScript
- Vite
- Fetch API
- Rick and Morty REST API
- localStorage

## Установка и запуск

Клонировать репозиторий:

```bash
git clone <ссылка на репозиторий>
```

Перейти в папку:

```bash
cd <папка проекта>
```

Установить зависимости:

```bash
npm install
```

Запустить приложение:

```bash
npm run dev
```

Собрать production-версию:

```bash
npm run build
```

## Скриншоты

### Desktop

![Главная страница](./screenshots/desktop.png)

### Mobile

![Мобильная версия](./screenshots/mobile.png)

## Результаты Lighthouse

### Desktop

![Главная страница](./screenshots/lighthouse-desktop.png)

### Mobile

![Мобильная версия](./screenshots/lighthouse-mobile.png)

## Оценка контрастности

| Цвет текста | Цвет фона | Контрастность |
|:---:|:---:|:---:|
| `#F8FAFC` | `#0B1020` | 18.09:1 |
| `#B6C2D6` | `#0B1020` | 10.52:1 |
| `#65E6D3` | `#0B1020` | 12.45:1 |
| `#F8FAFC` | `#151D33` | 15.98:1 |

---
Проект выполнен в рамках дисциплины "UX/UI дизайн"