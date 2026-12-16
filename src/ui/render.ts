import type { Character, Location } from '../types/api';

export function escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => {
        const entities: Record<string, string> = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;',
        };

        return entities[char];
    });
}

export function characterCard(
    character: Character,
    favorites: number[]
): string {
    const isFavorite = favorites.includes(character.id);

    const statusClass = character.status.toLowerCase();

    return `
    <article class="card character-card">
      <button
        class="character-card__open"
        data-character-id="${character.id}"
        aria-label="Подробнее о персонаже ${escapeHtml(character.name)}"
      >
        <img
          class="character-card__image"
          src="${escapeHtml(character.image)}"
          alt="Персонаж ${escapeHtml(character.name)}"
          loading="lazy"
        >

        <div class="character-card__content">
          <h3>${escapeHtml(character.name)}</h3>
          <p>${escapeHtml(character.species)}</p>
        </div>
      </button>

      <div class="character-card__footer">
        <span class="badge badge--${escapeHtml(statusClass)}">
          ${escapeHtml(character.status)}
        </span>

        <button
          class="favorite-button ${isFavorite ? 'is-active' : ''}"
          data-favorite-id="${character.id}"
          aria-pressed="${isFavorite}"
          aria-label="${isFavorite ? 'Удалить из' : 'Добавить в'} избранное: ${escapeHtml(character.name)}"
        >
          ${isFavorite ? '♥' : '♡'}
        </button>
      </div>
    </article>
  `;
}

export function locationCard(location: Location): string {
    return `
    <article class="card location-card">
      <button
        class="location-card__open"
        data-location-id="${location.id}"
        aria-label="Подробнее о локации ${escapeHtml(location.name)}"
      >
        <span class="location-card__icon" aria-hidden="true">✦</span>

        <h3>${escapeHtml(location.name)}</h3>

        <p>${escapeHtml(location.type)}</p>

        <span class="badge">
          ${escapeHtml(location.dimension)}
        </span>

        <p class="location-card__residents">
          Жителей: ${location.residents.length}
        </p>
      </button>
    </article>
  `;
}

export function messageBlock(
    title: string,
    description: string,
    type: string = ''
): string {
    return `
    <div class="message-block ${type}" role="status">
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(description)}</p>
    </div>
  `;
}