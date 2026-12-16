import type {
    ApiResponse,
    Character,
    Location,
} from '../types/api';

const API_BASE = 'https://rickandmortyapi.com/api';

export class ApiError extends Error {
    status: number;

    constructor(status: number) {
        super(`Ошибка API: ${status}`);

        this.name = 'ApiError';
        this.status = status;
    }
}

async function request<T>(url: string): Promise<T> {
    const response = await fetch(url);

    if (!response.ok) {
        throw new ApiError(response.status);
    }

    return (await response.json()) as T;
}

function buildUrl(
    resource: string,
    params: Record<string, string | number | undefined> = {}
): string {
    const url = new URL(`${API_BASE}/${resource}`);

    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
            url.searchParams.set(key, String(value));
        }
    });

    return url.toString();
}

// Получение списка персонажей
export function getCharacters(params: {
    page?: number;
    name?: string;
    status?: string;
} = {}): Promise<ApiResponse<Character>> {
    return request<ApiResponse<Character>>(
        buildUrl('character', params)
    );
}

// Получение одного персонажа
export function getCharacterById(id: number): Promise<Character> {
    return request<Character>(`${API_BASE}/character/${id}`);
}

// Получение списка локаций
export function getLocations(params: {
    page?: number;
    name?: string;
} = {}): Promise<ApiResponse<Location>> {
    return request<ApiResponse<Location>>(
        buildUrl('location', params)
    );
}

// Получение одной локации
export function getLocationById(id: number): Promise<Location> {
    return request<Location>(`${API_BASE}/location/${id}`);
}

// Получение нескольких персонажей по ID
export async function getCharactersByIds(
    ids: number[]
): Promise<Character[]> {
    if (ids.length === 0) {
        return [];
    }

    const result = await request<Character | Character[]>(
        `${API_BASE}/character/${ids.join(',')}`
    );

    return Array.isArray(result) ? result : [result];
}