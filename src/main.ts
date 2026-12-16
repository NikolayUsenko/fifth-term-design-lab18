import './styles/main.scss';

import {
    ApiError,
    getCharacters,
    getCharacterById,
    getLocations,
    getLocationById,
    getCharactersByIds,
} from './api/client';

import type {
    Character,
    Location,
} from './types/api';

import {
    escapeHtml,
    characterCard,
    locationCard,
    messageBlock,
} from './ui/render';

type View =
    | 'home'
    | 'characters'
    | 'locations'
    | 'character-detail'
    | 'location-detail'
    | 'favorites'
    | 'settings';

type LoadStatus =
    | 'loading'
    | 'error'
    | 'empty'
    | 'success';

const root = document.querySelector<HTMLDivElement>('#app');

if (!root) {
    throw new Error('Элемент #app не найден');
}

const FAVORITES_KEY = 'rm-favorites';

function readFavorites(): number[] {
    try {
        const data: unknown = JSON.parse(
            localStorage.getItem(FAVORITES_KEY) ?? '[]'
        );

        if (!Array.isArray(data)) {
            return [];
        }

        return data.filter(
            (id): id is number =>
                typeof id === 'number' && Number.isInteger(id)
        );
    } catch {
        return [];
    }
}

const state = {
    view: 'home' as View,

    characters: [] as Character[],
    characterPage: 1,
    characterPages: 1,
    characterCount: 0,
    characterQuery: '',
    characterStatus: '',
    characterLoad: 'loading' as LoadStatus,
    characterError: '',

    locations: [] as Location[],
    locationPage: 1,
    locationPages: 1,
    locationCount: 0,
    locationQuery: '',
    locationLoad: 'loading' as LoadStatus,
    locationError: '',

    favoriteIds: readFavorites(),
    favoriteCharacters: [] as Character[],
    favoriteLoad: 'success' as LoadStatus,

    selectedCharacter: null as Character | null,
    selectedLocation: null as Location | null,
    detailLoad: 'success' as LoadStatus,

    profileName: localStorage.getItem('rm-profile-name') ?? '',
    reduceMotion:
        localStorage.getItem('rm-reduce-motion') === 'true',

    settingsSaved: false,
};

const navigation = [
    { id: 'home', title: 'Главная' },
    { id: 'characters', title: 'Персонажи' },
    { id: 'locations', title: 'Локации' },
    { id: 'favorites', title: 'Избранное' },
    { id: 'settings', title: 'Настройки' },
] as const;

function activeNavigation(): string {
    if (state.view === 'character-detail') return 'characters';
    if (state.view === 'location-detail') return 'locations';

    return state.view;
}

function renderHeader(): string {
    const active = activeNavigation();

    return `
    <header class="header">
      <div class="container header__inner">

        <button class="logo" data-view="home">
          <span class="logo__icon">✦</span>
          Rick & Morty
        </button>

        <nav class="navigation" aria-label="Основная навигация">
          ${navigation.map((item) => `
            <button
              class="navigation__item ${active === item.id ? 'is-active' : ''
        }"
              data-view="${item.id}"
              ${active === item.id ? 'aria-current="page"' : ''}
            >
              ${item.title}

              ${item.id === 'favorites'
            ? `<span class="navigation__counter">
                      ${state.favoriteIds.length}
                    </span>`
            : ''
        }
            </button>
          `).join('')}
        </nav>

      </div>
    </header>
  `;
}

function renderHome(): string {
    const featured = state.characters.slice(0, 4);

    return `
    <section class="hero">
      <div class="hero__content">

        <span class="eyebrow">
          ПОРТАЛ В МУЛЬТИВСЕЛЕННУЮ
        </span>

        <h1>
          Исследуй
          <span>бесконечность</span>
        </h1>

        <p>
          Открывай новых персонажей, изучай необычные
          локации и путешествуй по вселенной Rick and Morty.
        </p>

        <div class="hero__actions">
          <button
            class="button button--primary"
            data-view="characters"
          >
            Найти персонажей
          </button>

          <button
            class="button button--secondary"
            data-view="locations"
          >
            Изучить локации
          </button>
        </div>

      </div>

      <div class="hero__visual" aria-hidden="true">
        <div class="hero__planet hero__planet--one"></div>
        <div class="hero__planet hero__planet--two"></div>
        <div class="hero__orbit"></div>

        ${featured[0]
            ? `<img
                class="hero__character"
                src="${escapeHtml(featured[0].image)}"
                alt=""
              >`
            : ''
        }
      </div>
    </section>

    <section class="stats">
      <article class="stat-card">
        <span>Персонажей</span>
        <strong>${state.characterCount || '—'}</strong>
      </article>

      <article class="stat-card">
        <span>Локаций</span>
        <strong>${state.locationCount || '—'}</strong>
      </article>

      <article class="stat-card">
        <span>В избранном</span>
        <strong>${state.favoriteIds.length}</strong>
      </article>
    </section>

    <section class="section">
      <div class="section__heading">
        <div>
          <span class="eyebrow">ЗНАКОМСТВО</span>
          <h2>Популярные персонажи</h2>
        </div>

        <button class="text-button" data-view="characters">
          Весь каталог →
        </button>
      </div>

      ${featured.length
            ? `<div class="grid">
              ${featured.map((item) =>
                characterCard(item, state.favoriteIds)
            ).join('')}
            </div>`
            : messageBlock(
                'Загрузка персонажей',
                'Получаем информацию из API...'
            )
        }
    </section>

    <section class="section">
      <div class="section__heading">
        <div>
          <span class="eyebrow">ГЕОГРАФИЯ</span>
          <h2>Места вселенной</h2>
        </div>

        <button class="text-button" data-view="locations">
          Все локации →
        </button>
      </div>

      ${state.locations.length
            ? `<div class="grid grid--locations">
              ${state.locations.slice(0, 3).map(locationCard).join('')}
            </div>`
            : messageBlock(
                'Локации загружаются',
                'Подготавливаем каталог мест...'
            )
        }
    </section>
  `;
}

function renderPagination(
    currentPage: number,
    totalPages: number
): string {
    if (totalPages <= 1) return '';

    return `
    <div class="pagination" aria-label="Страницы каталога">

      <button
        class="button button--secondary"
        data-page="${currentPage - 1}"
        ${currentPage <= 1 ? 'disabled' : ''}
      >
        ← Назад
      </button>

      <span>
        Страница ${currentPage} из ${totalPages}
      </span>

      <button
        class="button button--secondary"
        data-page="${currentPage + 1}"
        ${currentPage >= totalPages ? 'disabled' : ''}
      >
        Далее →
      </button>

    </div>
  `;
}

function renderCharacterCatalog(): string {
    let content = '';

    if (state.characterLoad === 'loading') {
        content = messageBlock(
            'Загрузка персонажей',
            'Портал получает информацию из API...'
        );
    } else if (state.characterLoad === 'error') {
        content = `
      ${messageBlock(
            'Не удалось загрузить персонажей',
            state.characterError,
            'message-block--error'
        )}
      <button data-retry="characters" class="button button--primary">
        Повторить запрос
      </button>
    `;
    } else if (state.characterLoad === 'empty') {
        content = messageBlock(
            'Ничего не найдено',
            'Измени поисковый запрос или параметры фильтра.'
        );
    } else {
        content = `
      <div class="grid">
        ${state.characters.map((item) =>
            characterCard(item, state.favoriteIds)
        ).join('')}
      </div>

      ${renderPagination(
            state.characterPage,
            state.characterPages
        )}
    `;
    }

    return `
    <section class="section catalog">

      <span class="eyebrow">КАТАЛОГ</span>
      <h1>Персонажи</h1>

      <p class="section__description">
        Изучай героев, находи любимых персонажей
        и открывай информацию о них.
      </p>

      <form class="filter-form" id="character-filter">

        <div class="form-field">
          <label for="character-search">Поиск по имени</label>

          <input
            id="character-search"
            name="name"
            type="search"
            placeholder="Например, Rick"
            value="${escapeHtml(state.characterQuery)}"
          >
        </div>

        <div class="form-field">
          <label for="character-status">Статус</label>

          <select id="character-status" name="status">
            <option value="" ${state.characterStatus === '' ? 'selected' : ''
        }>Все статусы</option>

            <option value="alive" ${state.characterStatus === 'alive' ? 'selected' : ''
        }>Жив</option>

            <option value="dead" ${state.characterStatus === 'dead' ? 'selected' : ''
        }>Мёртв</option>

            <option value="unknown" ${state.characterStatus === 'unknown' ? 'selected' : ''
        }>Неизвестен</option>
          </select>
        </div>

        <button class="button button--primary" type="submit">
          Найти
        </button>

      </form>

      <p class="catalog__count">
        Найдено: ${state.characterCount} персонажей
      </p>

      ${content}

    </section>
  `;
}

function renderLocationCatalog(): string {
    let content = '';

    if (state.locationLoad === 'loading') {
        content = messageBlock(
            'Загрузка локаций',
            'Получаем информацию о местах...'
        );
    } else if (state.locationLoad === 'error') {
        content = `
      ${messageBlock(
            'Ошибка загрузки',
            state.locationError,
            'message-block--error'
        )}
      <button data-retry="locations" class="button button--primary">
        Повторить запрос
      </button>
    `;
    } else if (state.locationLoad === 'empty') {
        content = messageBlock(
            'Локации не найдены',
            'Попробуй изменить поисковый запрос.'
        );
    } else {
        content = `
      <div class="grid grid--locations">
        ${state.locations.map(locationCard).join('')}
      </div>

      ${renderPagination(
            state.locationPage,
            state.locationPages
        )}
    `;
    }

    return `
    <section class="section catalog">

      <span class="eyebrow">МУЛЬТИВСЕЛЕННАЯ</span>
      <h1>Локации</h1>

      <p class="section__description">
        Исследуй планеты, измерения, космические станции
        и другие необычные места.
      </p>

      <form class="filter-form" id="location-filter">

        <div class="form-field">
          <label for="location-search">Название локации</label>

          <input
            id="location-search"
            name="name"
            type="search"
            placeholder="Например, Earth"
            value="${escapeHtml(state.locationQuery)}"
          >
        </div>

        <button class="button button--primary" type="submit">
          Найти
        </button>

      </form>

      <p class="catalog__count">
        Найдено: ${state.locationCount} локаций
      </p>

      ${content}

    </section>
  `;
}

function renderCharacterDetail(): string {
    if (state.detailLoad === 'loading') {
        return messageBlock(
            'Загрузка',
            'Получаем информацию о персонаже...'
        );
    }

    if (state.detailLoad === 'error' || !state.selectedCharacter) {
        return `
      ${messageBlock(
            'Не удалось открыть персонажа',
            'Вернись в каталог и попробуй ещё раз.',
            'message-block--error'
        )}
      <button class="button button--secondary" data-view="characters">
        Вернуться к персонажам
      </button>
    `;
    }

    const character = state.selectedCharacter;

    const locationMatch =
        character.location.url.match(/\/location\/(\d+)/);

    const locationButton = locationMatch
        ? `
      <button
        class="button button--secondary"
        data-location-id="${Number(locationMatch[1])}"
      >
        Открыть последнюю локацию
      </button>
    `
        : '';

    const isFavorite = state.favoriteIds.includes(character.id);

    return `
    <section class="detail">

      <button class="text-button" data-view="characters">
        ← Назад к персонажам
      </button>

      <div class="detail__layout">

        <div class="detail__image-wrap">
          <img
            class="detail__image"
            src="${escapeHtml(character.image)}"
            alt="Персонаж ${escapeHtml(character.name)}"
          >
        </div>

        <div class="detail__content">

          <span class="eyebrow">ПЕРСОНАЖ #${character.id}</span>

          <h1>${escapeHtml(character.name)}</h1>

          <span class="badge">
            ${escapeHtml(character.status)}
          </span>

          <div class="detail__properties">

            <div class="property">
              <span>Вид</span>
              <strong>${escapeHtml(character.species)}</strong>
            </div>

            <div class="property">
              <span>Пол</span>
              <strong>${escapeHtml(character.gender)}</strong>
            </div>

            <div class="property">
              <span>Тип</span>
              <strong>${escapeHtml(character.type || 'Не указан')}</strong>
            </div>

            <div class="property">
              <span>Происхождение</span>
              <strong>${escapeHtml(character.origin.name)}</strong>
            </div>

            <div class="property">
              <span>Последняя локация</span>
              <strong>${escapeHtml(character.location.name)}</strong>
            </div>

            <div class="property">
              <span>Количество эпизодов</span>
              <strong>${character.episode.length}</strong>
            </div>

          </div>

          <div class="detail__actions">

            <button
              class="button button--primary"
              data-favorite-id="${character.id}"
              aria-pressed="${isFavorite}"
            >
              ${isFavorite ? '♥ В избранном' : '♡ В избранное'}
            </button>

            ${locationButton}

          </div>

        </div>
      </div>
    </section>
  `;
}

function renderLocationDetail(): string {
    if (state.detailLoad === 'loading') {
        return messageBlock(
            'Загрузка',
            'Получаем информацию о локации...'
        );
    }

    if (state.detailLoad === 'error' || !state.selectedLocation) {
        return `
      ${messageBlock(
            'Не удалось открыть локацию',
            'Вернись в каталог локаций.',
            'message-block--error'
        )}
      <button class="button button--secondary" data-view="locations">
        Вернуться к локациям
      </button>
    `;
    }

    const location = state.selectedLocation;

    return `
    <section class="detail">

      <button class="text-button" data-view="locations">
        ← Назад к локациям
      </button>

      <div class="detail__content detail__content--location">

        <span class="eyebrow">ЛОКАЦИЯ #${location.id}</span>

        <h1>${escapeHtml(location.name)}</h1>

        <div class="detail__properties">

          <div class="property">
            <span>Тип</span>
            <strong>${escapeHtml(location.type)}</strong>
          </div>

          <div class="property">
            <span>Измерение</span>
            <strong>${escapeHtml(location.dimension)}</strong>
          </div>

          <div class="property">
            <span>Количество жителей</span>
            <strong>${location.residents.length}</strong>
          </div>

        </div>

      </div>

    </section>
  `;
}

function renderFavorites(): string {
    let content = '';

    if (state.favoriteLoad === 'loading') {
        content = messageBlock(
            'Загрузка избранного',
            'Получаем сохранённых персонажей...'
        );
    } else if (state.favoriteLoad === 'error') {
        content = `
      ${messageBlock(
            'Не удалось загрузить избранное',
            'Попробуй ещё раз.',
            'message-block--error'
        )}
      <button class="button button--primary" data-retry="favorites">
        Повторить
      </button>
    `;
    } else if (state.favoriteCharacters.length === 0) {
        content = messageBlock(
            'Избранное пока пусто',
            'Добавляй понравившихся персонажей с помощью кнопки с сердечком.'
        );
    } else {
        content = `
      <div class="grid">
        ${state.favoriteCharacters.map((item) =>
            characterCard(item, state.favoriteIds)
        ).join('')}
      </div>
    `;
    }

    return `
    <section class="section catalog">
      <span class="eyebrow">ТВОЯ КОЛЛЕКЦИЯ</span>
      <h1>Избранное</h1>
      <p class="section__description">
        Здесь хранятся персонажи, которых ты сохранил.
      </p>
      ${content}
    </section>
  `;
}

function renderSettings(): string {
    return `
    <section class="section settings">

      <span class="eyebrow">ПОЛЬЗОВАТЕЛЬ</span>
      <h1>Настройки</h1>

      <p class="section__description">
        Настрой отображение своего мульт-портала.
      </p>

      <form id="settings-form" class="settings-form">

        <div class="form-field">
          <label for="profile-name">Имя пользователя</label>

          <input
            id="profile-name"
            name="name"
            type="text"
            maxlength="40"
            value="${escapeHtml(state.profileName)}"
            placeholder="Введите имя"
          >
        </div>

        <label class="toggle">
          <input
            name="reduceMotion"
            type="checkbox"
            ${state.reduceMotion ? 'checked' : ''}
          >
          <span>
            Уменьшить анимацию интерфейса
          </span>
        </label>

        <button class="button button--primary" type="submit">
          Сохранить настройки
        </button>

        ${state.settingsSaved
            ? '<p class="success-text" role="status">Настройки сохранены!</p>'
            : ''
        }

      </form>

    </section>
  `;
}

function renderContent(): string {
    switch (state.view) {
        case 'home':
            return renderHome();

        case 'characters':
            return renderCharacterCatalog();

        case 'locations':
            return renderLocationCatalog();

        case 'character-detail':
            return renderCharacterDetail();

        case 'location-detail':
            return renderLocationDetail();

        case 'favorites':
            return renderFavorites();

        case 'settings':
            return renderSettings();
    }
}

function render(): void {
    if (!root) return;

    root.innerHTML = `
    <div class="app-shell">

      ${renderHeader()}

      <main class="container">
        ${renderContent()}
      </main>

      <footer class="footer">
        <div class="container">
          Rick & Morty Explorer · Учебный проект
        </div>
      </footer>

    </div>
  `;

    document.documentElement.classList.toggle(
        'reduce-motion',
        state.reduceMotion
    );
}

// Загрузка персонажей
async function loadCharacters(page = 1): Promise<void> {
    state.characterLoad = 'loading';
    state.characterError = '';
    state.characterPage = page;

    render();

    try {
        const data = await getCharacters({
            page,
            name: state.characterQuery,
            status: state.characterStatus,
        });

        state.characters = data.results;
        state.characterPages = data.info.pages;
        state.characterCount = data.info.count;
        state.characterLoad = data.results.length
            ? 'success'
            : 'empty';

    } catch (error) {
        state.characters = [];

        if (error instanceof ApiError && error.status === 404) {
            state.characterPages = 0;
            state.characterCount = 0;
            state.characterLoad = 'empty';
        } else {
            state.characterError = 'Проверь подключение к интернету и попробуй ещё раз.';
            state.characterLoad = 'error';
        }
    }

    render();
}

// Загрузка локаций
async function loadLocations(page = 1): Promise<void> {
    state.locationLoad = 'loading';
    state.locationError = '';
    state.locationPage = page;

    render();

    try {
        const data = await getLocations({
            page,
            name: state.locationQuery,
        });

        state.locations = data.results;
        state.locationPages = data.info.pages;
        state.locationCount = data.info.count;
        state.locationLoad = data.results.length
            ? 'success'
            : 'empty';

    } catch (error) {
        state.locations = [];

        if (error instanceof ApiError && error.status === 404) {
            state.locationPages = 0;
            state.locationCount = 0;
            state.locationLoad = 'empty';
        } else {
            state.locationError = 'Не удалось получить локации. Попробуй ещё раз.';
            state.locationLoad = 'error';
        }
    }

    render();
}

// Загрузка одного персонажа
async function openCharacter(id: number): Promise<void> {
    state.view = 'character-detail';
    state.selectedCharacter = null;
    state.detailLoad = 'loading';

    render();

    try {
        state.selectedCharacter = await getCharacterById(id);
        state.detailLoad = 'success';
    } catch {
        state.detailLoad = 'error';
    }

    render();
}

// Загрузка одной локации
async function openLocation(id: number): Promise<void> {
    state.view = 'location-detail';
    state.selectedLocation = null;
    state.detailLoad = 'loading';

    render();

    try {
        state.selectedLocation = await getLocationById(id);
        state.detailLoad = 'success';
    } catch {
        state.detailLoad = 'error';
    }

    render();
}

// Избранное
function saveFavorites(): void {
    localStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(state.favoriteIds)
    );
}

function toggleFavorite(id: number): void {
    if (state.favoriteIds.includes(id)) {
        state.favoriteIds = state.favoriteIds.filter(
            (item) => item !== id
        );
    } else {
        state.favoriteIds.push(id);
    }

    saveFavorites();

    if (state.view === 'favorites') {
        void loadFavorites();
    } else {
        render();
    }
}

async function loadFavorites(): Promise<void> {
    if (state.favoriteIds.length === 0) {
        state.favoriteCharacters = [];
        state.favoriteLoad = 'success';
        render();
        return;
    }

    state.favoriteLoad = 'loading';
    render();

    try {
        state.favoriteCharacters = await getCharactersByIds(
            state.favoriteIds
        );

        state.favoriteLoad = state.favoriteCharacters.length
            ? 'success'
            : 'empty';

    } catch {
        state.favoriteLoad = 'error';
    }

    render();
}

// Переключение экранов
function navigateTo(view: View): void {
    state.view = view;
    state.settingsSaved = false;

    render();

    if (view === 'favorites') {
        void loadFavorites();
    }

    if (view === 'characters' && state.characterLoad === 'loading') {
        void loadCharacters(state.characterPage);
    }

    if (view === 'locations' && state.locationLoad === 'loading') {
        void loadLocations(state.locationPage);
    }
}

// Обработка нажатий
root.addEventListener('click', (event: MouseEvent) => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const favoriteButton = target.closest<HTMLElement>(
        '[data-favorite-id]'
    );

    if (favoriteButton) {
        toggleFavorite(Number(favoriteButton.dataset.favoriteId));
        return;
    }

    const characterButton = target.closest<HTMLElement>(
        '[data-character-id]'
    );

    if (characterButton) {
        void openCharacter(
            Number(characterButton.dataset.characterId)
        );
        return;
    }

    const locationButton = target.closest<HTMLElement>(
        '[data-location-id]'
    );

    if (locationButton) {
        void openLocation(
            Number(locationButton.dataset.locationId)
        );
        return;
    }

    const pageButton = target.closest<HTMLElement>(
        '[data-page]'
    );

    if (pageButton) {
        const page = Number(pageButton.dataset.page);

        if (state.view === 'characters') {
            void loadCharacters(page);
        } else if (state.view === 'locations') {
            void loadLocations(page);
        }

        return;
    }

    const retryButton = target.closest<HTMLElement>(
        '[data-retry]'
    );

    if (retryButton) {
        const type = retryButton.dataset.retry;

        if (type === 'characters') void loadCharacters();
        if (type === 'locations') void loadLocations();
        if (type === 'favorites') void loadFavorites();

        return;
    }

    const viewButton = target.closest<HTMLElement>(
        '[data-view]'
    );

    if (viewButton) {
        navigateTo(viewButton.dataset.view as View);
    }
});

// Обработка форм
root.addEventListener('submit', (event: SubmitEvent) => {
    const form = event.target;

    if (!(form instanceof HTMLFormElement)) return;

    event.preventDefault();

    const data = new FormData(form);

    if (form.id === 'character-filter') {
        state.characterQuery = String(
            data.get('name') ?? ''
        ).trim();

        state.characterStatus = String(
            data.get('status') ?? ''
        );

        void loadCharacters(1);
    }

    if (form.id === 'location-filter') {
        state.locationQuery = String(
            data.get('name') ?? ''
        ).trim();

        void loadLocations(1);
    }

    if (form.id === 'settings-form') {
        state.profileName = String(
            data.get('name') ?? ''
        ).trim();

        state.reduceMotion =
            data.get('reduceMotion') === 'on';

        localStorage.setItem(
            'rm-profile-name',
            state.profileName
        );

        localStorage.setItem(
            'rm-reduce-motion',
            String(state.reduceMotion)
        );

        state.settingsSaved = true;
        render();
    }
});

// Начальный запуск
render();

void loadCharacters();
void loadLocations();